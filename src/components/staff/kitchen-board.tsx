"use client";
import { AnimatePresence, motion } from "motion/react";
import { Bell, BellOff, Clock, Globe, MessageCircle, Send } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { advanceOrder } from "@/app/actions/crew";
import { advanceDemoOrder, simulateWhatsAppOrder, useDemo } from "@/lib/demo-store";
import type { Order, OrderStatus, Store } from "@/lib/types";

const COLS: { id: OrderStatus; title: string; head: string; action: string; btn: string }[] = [
  { id: "received", title: "New", head: "bg-sky-600", action: "Start grilling →", btn: "bg-orange-500 hover:bg-orange-400" },
  { id: "grilling", title: "On the grill", head: "bg-orange-600", action: "Mark ready →", btn: "bg-green-600 hover:bg-green-500" },
  { id: "ready", title: "Ready for pickup", head: "bg-green-700", action: "Collected ✓", btn: "bg-white/15 hover:bg-white/25" },
];

function chime(ctx: AudioContext) {
  const t = ctx.currentTime;
  [880, 1320].forEach((f, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t + i * 0.18);
    g.gain.exponentialRampToValueAtTime(0.35, t + i * 0.18 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.18 + 0.35);
    o.connect(g).connect(ctx.destination);
    o.start(t + i * 0.18);
    o.stop(t + i * 0.18 + 0.4);
  });
}

const ago = (iso: string, now: number) => {
  const m = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60_000));
  return m < 1 ? "just now" : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
};

const WA_NAMES = ["Tash (WhatsApp)", "Ricardo (WhatsApp)", "Monique (WhatsApp)", "Damion (WhatsApp)"];

// demo: orders come from this browser's demo data (shared with the site tabs) instead of Supabase Realtime
export default function KitchenBoard({ initial, stores, demo = false }: { initial: Order[]; stores: Store[]; demo?: boolean }) {
  const ds = useDemo();
  const [live, setOrders] = useState<Order[]>(initial);
  const orders = demo ? ds.orders : live;
  const [toast, setToast] = useState<string | null>(null);
  const seen = useRef<Set<string> | null>(null);
  const [store, setStore] = useState("all");
  const [fresh, setFresh] = useState<string[]>([]);
  const [flash, setFlash] = useState<Order | null>(null);
  const [sound, setSound] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [err, setErr] = useState<string | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const storeName = useMemo(() => Object.fromEntries(stores.map((s) => [s.id, s.name])), [stores]);

  useEffect(() => {
    const saved = localStorage.getItem("wj-crew-store");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore this tablet's store
    if (saved) setStore(saved);
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  const announce = (o: Order) => {
    const mine = localStorage.getItem("wj-crew-store");
    if (mine && mine !== "all" && o.store_id !== mine) return;
    setFresh((f) => [...f, o.id]);
    setTimeout(() => setFresh((f) => f.filter((x) => x !== o.id)), 8000);
    setFlash(o);
    setTimeout(() => setFlash(null), 1600);
    if (audio.current) chime(audio.current);
  };

  // Demo: flash + chime for orders that just arrived (placed on the site, or the WhatsApp simulation)
  useEffect(() => {
    if (!demo || !ds.ready) return;
    const first = seen.current === null;
    seen.current ??= new Set();
    for (const o of ds.orders) {
      if (seen.current.has(o.id)) continue;
      seen.current.add(o.id);
      if (o.status === "received" && (!first || Date.now() - new Date(o.created_at).getTime() < 30_000)) announce(o);
    }
  }, [demo, ds]);

  // Live orders (web + WhatsApp) via Supabase Realtime
  useEffect(() => {
    if (demo) return;
    const sb = createClient();
    const ch = sb.channel("kitchen")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "orders" }, (p) => {
        const o = p.new as Order;
        setOrders((cur) => (cur.some((x) => x.id === o.id) ? cur : [...cur, o]));
        announce(o);
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "orders" }, (p) => {
        const o = p.new as Order;
        setOrders((cur) => cur.map((x) => (x.id === o.id ? { ...x, ...o } : x)));
      })
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "orders" }, (p) => {
        setOrders((cur) => cur.filter((x) => x.id !== (p.old as { id: string }).id));
      })
      .subscribe();
    return () => { sb.removeChannel(ch); };
  }, [demo]);

  const toggleSound = () => {
    if (!audio.current) audio.current = new AudioContext();
    if (!sound) chime(audio.current);
    setSound(!sound);
    if (sound) { audio.current.close(); audio.current = null; }
  };

  const advance = async (o: Order) => {
    setErr(null);
    if (demo) {
      const next = advanceDemoOrder(o.id, o.status);
      if (next?.status === "ready") { // automation: the customer is told their order is ready
        const where = next.stores?.name ?? "the counter";
        setToast(next.channel === "whatsapp"
          ? `📱 WhatsApp sent to ${next.customer_name?.replace(" (WhatsApp)", "")}: "Your order #${next.order_no} is ready for pickup at ${where}!"`
          : `🔔 ${next.customer_name ?? "Customer"}'s tracker now says "Ready for pickup" (#${next.order_no}).`);
        setTimeout(() => setToast(null), 6000);
      }
      return;
    }
    const next = COLS[COLS.findIndex((c) => c.id === o.status) + 1]?.id ?? "collected";
    setOrders((cur) => cur.map((x) => (x.id === o.id ? { ...x, status: next } : x))); // optimistic
    const r = await advanceOrder(o.id, o.status);
    if (r.error) {
      setErr(`#${o.order_no}: ${r.error}`);
      setOrders((cur) => cur.map((x) => (x.id === o.id ? { ...x, status: o.status } : x)));
    }
  };

  const shown = orders.filter((o) => store === "all" || o.store_id === store);
  const collectedToday = shown.filter((o) => o.status === "collected").length;

  return (
    <div data-tour="kitchen" className="flex flex-1 flex-col p-4">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-2xl font-extrabold">Kitchen display</h1>
        <span className="flex items-center gap-2 rounded-pill bg-green-500/15 px-3 py-1 text-sm font-bold text-green-400">
          <span className="size-2 animate-pulse rounded-full bg-green-400" /> Live
        </span>
        <span className="text-sm text-white/60">{collectedToday} collected (24 h)</span>
        <select
          value={store}
          onChange={(e) => { setStore(e.target.value); localStorage.setItem("wj-crew-store", e.target.value); }}
          className="ml-auto min-h-12 rounded-xl bg-white/10 px-4 font-bold outline-none"
        >
          <option value="all" className="text-ink">All stores</option>
          {stores.map((s) => <option key={s.id} value={s.id} className="text-ink">{s.name}</option>)}
        </select>
        {demo && (
          <button onClick={() => simulateWhatsAppOrder(WA_NAMES[Math.floor(Math.random() * WA_NAMES.length)])}
            className="flex min-h-12 items-center gap-2 rounded-xl bg-green-600 px-4 font-bold hover:bg-green-500">
            <Send className="size-5" /> Simulate WhatsApp order
          </button>
        )}
        <button onClick={toggleSound} className={`flex min-h-12 items-center gap-2 rounded-xl px-4 font-bold ${sound ? "bg-brand" : "bg-white/10"}`}>
          {sound ? <Bell className="size-5" /> : <BellOff className="size-5" />} Sound {sound ? "on" : "off"}
        </button>
      </div>
      {err && <p role="alert" className="mb-3 rounded-xl bg-brand/20 px-4 py-2 font-bold text-red-200">{err}</p>}

      <div className="grid flex-1 gap-4 md:grid-cols-3">
        {COLS.map((c) => {
          const list = shown.filter((o) => o.status === c.id);
          return (
            <section key={c.id} className="flex min-h-64 flex-col rounded-2xl bg-white/5">
              <header className={`flex items-center justify-between rounded-t-2xl px-4 py-3 ${c.head}`}>
                <h2 className="font-display text-lg font-extrabold">{c.title}</h2>
                <span className="grid size-8 place-items-center rounded-full bg-black/25 font-bold">{list.length}</span>
              </header>
              <div className="flex-1 space-y-3 overflow-y-auto p-3">
                <AnimatePresence initial={false}>
                  {list.map((o) => (
                    <motion.article
                      key={o.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, x: 60 }}
                      className={`rounded-xl bg-stone-800 p-4 shadow-lg ${fresh.includes(o.id) ? "ring-4 ring-accent" : "ring-1 ring-white/10"}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-display text-3xl font-extrabold">#{o.order_no}</p>
                        <span className={`flex items-center gap-1 rounded-pill px-2.5 py-1 text-xs font-bold ${o.channel === "whatsapp" ? "bg-green-600" : "bg-sky-700"}`}>
                          {o.channel === "whatsapp" ? <MessageCircle className="size-3.5" /> : <Globe className="size-3.5" />}
                          {o.channel === "whatsapp" ? "WhatsApp" : "Web"}
                        </span>
                      </div>
                      <p className="text-sm text-white/70">
                        {o.customer_name ?? "Guest"}{store === "all" && o.store_id ? ` · ${storeName[o.store_id] ?? ""}` : ""}
                      </p>
                      <ul className="mt-2 space-y-0.5 text-base">
                        {o.items.map((l, i) => (
                          <li key={i}><b>{l.qty}×</b> {l.name}{l.extras.length > 0 && <span className="text-accent"> + {l.extras.join(", ")}</span>}</li>
                        ))}
                      </ul>
                      <p className="mt-2 flex items-center gap-1 text-xs text-white/50"><Clock className="size-3.5" /> {ago(o.created_at, now)}</p>
                      <button onClick={() => advance(o)} className={`mt-3 min-h-14 w-full rounded-xl font-display text-lg font-extrabold active:scale-[0.98] ${c.btn}`}>
                        {c.action}
                      </button>
                    </motion.article>
                  ))}
                </AnimatePresence>
                {list.length === 0 && <p className="py-8 text-center text-white/30">Nothing here</p>}
              </div>
            </section>
          );
        })}
      </div>

      <AnimatePresence>
        {toast && (
          <motion.p role="status" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}
            className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-xl rounded-2xl bg-green-700 px-5 py-4 text-center font-bold shadow-2xl">
            {toast}
          </motion.p>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {flash && (
          <motion.div
            className="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-brand/40"
            initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0.6, 1] }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}
          >
            <motion.p initial={{ scale: 0.6 }} animate={{ scale: 1 }} className="rounded-2xl bg-stone-950 px-10 py-6 font-display text-5xl font-extrabold shadow-2xl">
              New order #{flash.order_no} {flash.channel === "whatsapp" && "📱"}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
