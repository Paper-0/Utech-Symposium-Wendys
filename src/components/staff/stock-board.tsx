"use client";
import { motion } from "motion/react";
import { AlertTriangle, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { setAvailable, setStock } from "@/app/actions/crew";
import { CATEGORIES, type MenuItem } from "@/lib/types";

const isLow = (m: MenuItem) => !m.is_available || m.stock <= m.low_stock_at;

// demo: changes stay on this screen (no database writes)
export default function StockBoard({ initial, demo = false }: { initial: MenuItem[]; demo?: boolean }) {
  const [items, setItems] = useState(initial);
  const [err, setErr] = useState<string | null>(null);

  const patch = (id: string, p: Partial<MenuItem>) => setItems((cur) => cur.map((m) => (m.id === id ? { ...m, ...p } : m)));

  const changeStock = async (m: MenuItem, n: number) => {
    const next = Math.max(0, n);
    setErr(null);
    patch(m.id, next === 0 ? { stock: 0, is_available: false } : { stock: next });
    if (demo) return;
    const r = await setStock(m.id, next);
    if (r.error) { setErr(`${m.name}: ${r.error}`); patch(m.id, { stock: m.stock, is_available: m.is_available }); }
  };
  const toggle = async (m: MenuItem) => {
    setErr(null);
    if (demo && !m.is_available && m.stock === 0) return setErr(`${m.name}: Add stock first`);
    patch(m.id, { is_available: !m.is_available });
    if (demo) return;
    const r = await setAvailable(m.id, !m.is_available);
    if (r.error) { setErr(`${m.name}: ${r.error}`); patch(m.id, { is_available: m.is_available }); }
  };

  const alerts = items.filter(isLow).sort((a, b) => a.stock - b.stock);

  return (
    <div className="flex-1 p-4">
      <h1 className="font-display text-2xl font-extrabold">Stock</h1>
      <p className="text-sm text-white/60">Changes reach the menu, the website bot and WhatsApp straight away.</p>
      {err && <p role="alert" className="mt-3 rounded-xl bg-brand/20 px-4 py-2 font-bold text-red-200">{err}</p>}

      <section data-tour="low-stock" className="mt-4 rounded-2xl bg-amber-500/10 p-4 ring-1 ring-amber-400/40">
        <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-amber-300">
          <AlertTriangle className="size-5" /> Low-stock alerts ({alerts.length})
        </h2>
        {alerts.length === 0 ? (
          <p className="mt-1 text-white/60">All good. Nothing running low.</p>
        ) : (
          <div className="mt-2 flex flex-wrap gap-2">
            {alerts.map((m) => (
              <motion.span key={m.id} layout className={`rounded-pill px-3 py-1.5 text-sm font-bold ${m.is_available ? "bg-amber-400 text-ink" : "bg-brand"}`}>
                {m.name}: {m.is_available ? `${m.stock} left` : "SOLD OUT"}
              </motion.span>
            ))}
          </div>
        )}
      </section>

      <div data-tour="stock" className="mt-6 space-y-6">
        {CATEGORIES.map((c) => {
          const list = items.filter((m) => m.category === c.id);
          if (!list.length) return null;
          return (
            <section key={c.id}>
              <h2 className="mb-2 font-display text-lg font-bold text-white/80">{c.label}</h2>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((m) => (
                  <div key={m.id} className={`rounded-xl bg-stone-800 p-4 ring-1 ${isLow(m) ? "ring-amber-400/60" : "ring-white/10"}`}>
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display font-bold leading-tight">{m.name}</p>
                      <button
                        onClick={() => toggle(m)}
                        role="switch"
                        aria-checked={m.is_available}
                        className={`min-h-10 shrink-0 rounded-pill px-3 text-xs font-extrabold ${m.is_available ? "bg-green-600" : "bg-brand"}`}
                      >
                        {m.is_available ? "Available" : "Sold out"}
                      </button>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <button aria-label="Minus 1" onClick={() => changeStock(m, m.stock - 1)} className="grid size-12 place-items-center rounded-xl bg-white/10 active:scale-95"><Minus className="size-5" /></button>
                      <motion.span key={m.stock} initial={{ scale: 1.25 }} animate={{ scale: 1 }} className={`w-16 text-center font-display text-3xl font-extrabold ${isLow(m) ? "text-amber-300" : ""}`}>
                        {m.stock}
                      </motion.span>
                      <button aria-label="Plus 1" onClick={() => changeStock(m, m.stock + 1)} className="grid size-12 place-items-center rounded-xl bg-white/10 active:scale-95"><Plus className="size-5" /></button>
                      <button onClick={() => changeStock(m, m.stock + 10)} className="h-12 rounded-xl bg-white/10 px-3 font-bold active:scale-95">+10</button>
                      <span className="ml-auto text-xs text-white/40">alert ≤ {m.low_stock_at}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
