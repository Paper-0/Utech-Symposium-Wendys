"use client";
import { motion } from "motion/react";
import { Bell, ChefHat, ClipboardCheck, PartyPopper, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { orderStatus } from "@/app/actions/orders";
import { demoAdvance } from "@/app/actions/demo";
import { advanceDemoOrder, useDemo } from "@/lib/demo-store";
import { jmd, ORDER_STEPS, type Order, type OrderStatus } from "@/lib/types";
import { Badge, ButtonLink, Card } from "./ui/basic";

const ICONS = [ClipboardCheck, ChefHat, Bell, PartyPopper];

export default function OrderTracker({ order, demo = false }: { order: Order; demo?: boolean }) {
  const [status, setStatus] = useState<OrderStatus>(order.status);

  useEffect(() => {
    // Live updates via Supabase Realtime (RLS: owner or staff)...
    const sb = createClient();
    const ch = sb
      .channel(`order-${order.id}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "orders", filter: `id=eq.${order.id}` },
        (p) => setStatus((p.new as Order).status))
      .subscribe();
    // ...plus a slow poll so guest (WhatsApp) links still update.
    const t = setInterval(async () => {
      const s = await orderStatus(order.id);
      if (s) setStatus(s);
    }, 10_000);
    return () => {
      clearInterval(t);
      sb.removeChannel(ch);
    };
  }, [order.id]);

  // Demo mode: the "kitchen" advances the order every ~8 s (demo_advance_order). Realtime still drives the UI.
  useEffect(() => {
    if (!demo || status === "collected") return;
    const t = setTimeout(async () => {
      const next = await demoAdvance(order.id);
      if (next) setStatus(next as OrderStatus);
    }, 8000);
    return () => clearTimeout(t);
  }, [demo, status, order.id]);

  return <TrackerView order={order} status={status} note={demo ? "Demo: the kitchen moves this order along every 8 seconds." : ""} />;
}

/** Demo mode: the order lives in this browser. The "kitchen" moves it to Ready every 8 s, or move it yourself in the Crew app. */
export function DemoOrderTracker({ id }: { id: string }) {
  const ds = useDemo();
  const order = ds.orders.find((o) => o.id === id);
  const status = order?.status;

  useEffect(() => {
    if (status !== "received" && status !== "grilling") return;
    const t = setTimeout(() => advanceDemoOrder(id, status), 8000);
    return () => clearTimeout(t);
  }, [id, status]);

  if (!ds.ready) return <div className="h-96 animate-pulse rounded-card bg-cream" />;
  if (!order)
    return (
      <Card data-tour="tracker" className="p-8 text-center">
        <p className="font-display text-2xl font-extrabold">Order not found</p>
        <p className="mt-1 text-ink/60">The demo was reset. Place a new order to track it here.</p>
        <ButtonLink href="/menu" className="mt-4">Start an order</ButtonLink>
      </Card>
    );
  return <TrackerView order={order} status={order.status}
    note="Demo: the kitchen moves this order along every 8 seconds, or open Staff → Kitchen and tap it yourself." />;
}

function TrackerView({ order, status, note }: { order: Order; status: OrderStatus; note: string }) {
  const idx = ORDER_STEPS.findIndex((s) => s.id === status);
  const pickup = order.pickup_time
    ? new Date(order.pickup_time).toLocaleTimeString("en-JM", { hour: "numeric", minute: "2-digit", timeZone: "America/Jamaica" })
    : null;

  return (
    <div data-tour="tracker">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="font-display text-4xl font-extrabold">Order #{order.order_no}</h1>
        {order.channel === "whatsapp" && <Badge tone="dark"><MessageCircle className="mr-1 size-3" />WhatsApp</Badge>}
      </div>
      <p className="mt-1 text-ink/60">
        Pickup at <b>{order.stores?.name ?? "your store"}</b>{pickup && <> around <b>{pickup}</b></>}
      </p>

      <Card className="mt-6 p-6">
        <ol className="relative space-y-6">
          <div className="absolute bottom-3 left-5 top-3 w-1 rounded-full bg-black/10" />
          <motion.div
            className="absolute left-5 top-3 w-1 origin-top rounded-full bg-brand"
            initial={false}
            animate={{ height: `calc(${(idx / (ORDER_STEPS.length - 1)) * 100}% - 1.5rem)` }}
            transition={{ duration: 0.6 }}
          />
          {ORDER_STEPS.map((s, i) => {
            const Icon = ICONS[i];
            const done = i <= idx, current = i === idx;
            return (
              <li key={s.id} className="relative flex items-center gap-4">
                <motion.span
                  animate={current ? { scale: [1, 1.15, 1] } : { scale: 1 }}
                  transition={current ? { repeat: Infinity, duration: 1.4 } : {}}
                  className={`relative z-10 grid size-11 place-items-center rounded-full transition-colors ${done ? "bg-brand text-white" : "bg-white text-ink/40 ring-2 ring-black/10"}`}
                >
                  <Icon className="size-5" />
                </motion.span>
                <div>
                  <p className={`font-display text-lg font-bold ${done ? "" : "text-ink/40"}`}>{s.label}</p>
                  {current && (
                    <motion.p initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="text-sm text-brand">
                      {s.id === "received" && "The crew has your order."}
                      {s.id === "grilling" && "Your burger is hitting the grill now."}
                      {s.id === "ready" && "Come grab it at the counter!"}
                      {s.id === "collected" && "Enjoy! Thanks for ordering ahead."}
                    </motion.p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
        <p className="mt-6 text-xs text-ink/50">Updates live. No need to refresh.{note && ` ${note}`}</p>
      </Card>

      <Card className="mt-4 p-5">
        <ul className="space-y-1 text-sm">
          {order.items.map((l, i) => (
            <li key={i} className="flex justify-between gap-4">
              <span>{l.qty}× {l.name}{l.extras.length > 0 && <span className="text-ink/50"> + {l.extras.join(", ")}</span>}</span>
              <span>{jmd(l.line_jmd)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-black/5 pt-3 font-display text-lg font-extrabold">
          <span>Total</span><span>{jmd(order.total_jmd)}</span>
        </div>
        {order.user_id && order.total_jmd >= 100 && (
          <p className="mt-2 text-sm font-bold text-green-700">+{Math.floor(order.total_jmd / 100)} points earned</p>
        )}
      </Card>
      <div className="mt-4 flex gap-3">
        <ButtonLink href="/menu" variant="secondary">Order more</ButtonLink>
        {order.user_id && <ButtonLink href="/rewards" variant="ghost">See my points</ButtonLink>}
      </div>
    </div>
  );
}
