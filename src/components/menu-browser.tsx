"use client";
import { AnimatePresence, motion } from "motion/react";
import { Search, Flame } from "lucide-react";
import { useMemo, useState } from "react";
import { ALLERGENS, CATEGORIES, jmd, type Category, type MenuItem } from "@/lib/types";
import { Badge, Button, ButtonLink } from "./ui/basic";
import { useCart } from "./cart/cart-provider";
import { Sheet } from "./ui/overlay";
import MenuImage from "./menu-image";

const MAX_CAL = 1000;
const soldOut = (m: MenuItem) => !m.is_available || m.stock <= 0;
const lowStock = (m: MenuItem) => !soldOut(m) && m.stock <= m.low_stock_at;

export default function MenuBrowser({ items, initialAllergens = [] }: { items: MenuItem[]; initialAllergens?: string[] }) {
  const [cat, setCat] = useState<Category | "all">("all");
  const [q, setQ] = useState("");
  const [avoid, setAvoid] = useState<string[]>(initialAllergens);
  const [maxCal, setMaxCal] = useState(MAX_CAL);
  const [open, setOpen] = useState<MenuItem | null>(null);
  const { add } = useCart();

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return items.filter(
      (m) =>
        (cat === "all" ? m.category !== "extras" : m.category === cat) &&
        (!s || m.name.toLowerCase().includes(s) || m.description?.toLowerCase().includes(s)) &&
        !m.allergens.some((a) => avoid.includes(a)) &&
        (maxCal >= MAX_CAL || m.calories <= maxCal),
    );
  }, [items, cat, q, avoid, maxCal]);

  const toggle = (a: string) => setAvoid((v) => (v.includes(a) ? v.filter((x) => x !== a) : [...v, a]));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-display text-4xl font-extrabold">Menu</h1>

      <div data-tour="menu-filters" className="mt-5 space-y-4">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          {[{ id: "all" as const, label: "All" }, ...CATEGORIES].map((c) => (
            <button
              key={c.id}
              onClick={() => setCat(c.id)}
              className={`relative shrink-0 rounded-pill px-4 py-2 font-display text-sm font-bold transition ${
                cat === c.id ? "text-white" : "bg-cream text-ink hover:bg-brand/10"
              }`}
            >
              {cat === c.id && (
                <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-pill bg-brand" transition={{ type: "spring", stiffness: 400, damping: 30 }} />
              )}
              <span className="relative">{c.label}</span>
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <label className="flex items-center gap-2 rounded-pill bg-cream px-4 py-2.5 ring-brand focus-within:ring-2">
            <Search className="size-4 text-ink/50" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search burgers, chills, fries..."
              className="w-full bg-transparent outline-none"
            />
          </label>
          <label className="flex items-center gap-3 rounded-pill bg-cream px-4 py-2.5 text-sm font-bold">
            <Flame className="size-4 text-brand" />
            <span className="w-24 shrink-0">{maxCal >= MAX_CAL ? "Any calories" : `≤ ${maxCal} cal`}</span>
            <input type="range" min={200} max={MAX_CAL} step={50} value={maxCal} onChange={(e) => setMaxCal(+e.target.value)} className="accent-brand" />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-bold text-ink/60">Avoid:</span>
          {ALLERGENS.map((a) => (
            <button
              key={a}
              onClick={() => toggle(a)}
              aria-pressed={avoid.includes(a)}
              className={`rounded-pill px-3 py-1 font-semibold capitalize ring-1 transition ${
                avoid.includes(a) ? "bg-ink text-white ring-ink" : "ring-black/15 hover:ring-brand"
              }`}
            >
              {a}
            </button>
          ))}
          {initialAllergens.length > 0 && <span className="text-xs text-ink/50">Pre-set from your preferences</span>}
        </div>
      </div>

      {items.length === 0 ? (
        <p className="mt-10 text-ink/60">The menu loads from Supabase. Add your keys to .env.local, then run schema.sql and seed.sql.</p>
      ) : (
        <motion.div layout className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {shown.map((m, i) => (
              <motion.button
                layout
                key={m.id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: Math.min(i, 12) * 0.04 } }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -4 }}
                onClick={() => setOpen(m)}
                className="group overflow-hidden rounded-card bg-white text-left shadow-sm ring-1 ring-black/5"
              >
                <div className="relative">
                  <MenuImage slug={m.slug} name={m.name} className={`aspect-[4/3] w-full ${soldOut(m) ? "grayscale" : ""}`} />
                  <div className="absolute left-2 top-2 flex gap-1">
                    {soldOut(m) && <Badge tone="dark">Sold out</Badge>}
                    {lowStock(m) && <Badge tone="yellow">Only {m.stock} left</Badge>}
                  </div>
                </div>
                <div className="p-3">
                  <h3 className="font-display font-bold leading-tight group-hover:text-brand">{m.name}</h3>
                  <div className="mt-1 flex items-center justify-between text-sm">
                    <span className="font-bold text-brand">{jmd(m.price_jmd)}</span>
                    <span className="text-ink/50">{m.calories} cal</span>
                  </div>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
          {shown.length === 0 && <p className="col-span-full py-10 text-center text-ink/60">Nothing matches. Try loosening the filters.</p>}
        </motion.div>
      )}

      <Sheet open={!!open} onClose={() => setOpen(null)} title={open?.name}>
        {open && (
          <div className="space-y-4">
            <MenuImage slug={open.slug} name={open.name} className="aspect-video w-full rounded-card" />
            <p className="text-ink/80">{open.description}</p>
            <div className="flex flex-wrap gap-2">
              <Badge tone="red">{jmd(open.price_jmd)}</Badge>
              <Badge>{open.calories} cal</Badge>
              {soldOut(open) && <Badge tone="dark">Sold out</Badge>}
              {lowStock(open) && <Badge tone="yellow">Only {open.stock} left</Badge>}
            </div>
            <div className="text-sm">
              <span className="font-bold">Allergens: </span>
              {open.allergens.length ? <span className="capitalize">{open.allergens.join(", ")}</span> : "None listed"}
            </div>
            {open.slug === "build-your-own" && !soldOut(open) ? (
              <ButtonLink href="/build" className="w-full">Stack it your way →</ButtonLink>
            ) : (
              <Button
                className="w-full"
                disabled={soldOut(open)}
                data-add-slug={open.slug}
                onClick={(e) => {
                  add({ slug: open.slug, name: open.name, unit_jmd: open.price_jmd, calories: open.calories, extras: [], extraNames: [] }, e.currentTarget);
                  setTimeout(() => setOpen(null), 150);
                }}
              >
                {soldOut(open) ? "Sold out" : `Add to cart · ${jmd(open.price_jmd)}`}
              </Button>
            )}
          </div>
        )}
      </Sheet>
    </div>
  );
}
