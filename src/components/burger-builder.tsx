"use client";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { jmd, type MenuItem } from "@/lib/types";
import { useCart } from "./cart/cart-provider";
import { Badge, Button, Card } from "./ui/basic";

const PATTY = "extra-patty";
const MAX_PATTIES = 3;

// Visual style per layer (falls back to a generic topping)
const LAYER: Record<string, string> = {
  "bun-top": "h-14 w-56 rounded-t-[60%] rounded-b-md bg-gradient-to-b from-amber-400 to-amber-600",
  lettuce: "h-3 w-60 rounded-full bg-green-500",
  jalapenos: "h-3 w-52 rounded-full bg-[repeating-linear-gradient(90deg,#3f9b2b_0_14px,transparent_14px_20px)]",
  "extra-bacon": "h-3 w-56 rounded-full bg-[repeating-linear-gradient(90deg,#b4412c_0_10px,#e8a08a_10px_14px)]",
  "extra-cheese": "h-3 w-60 rounded-sm bg-yellow-400",
  patty: "h-8 w-56 rounded-2xl bg-gradient-to-b from-amber-900 to-stone-900",
  "bun-bottom": "h-8 w-56 rounded-b-3xl rounded-t-md bg-gradient-to-b from-amber-500 to-amber-700",
};

export default function BurgerBuilder({ base, extras }: { base: MenuItem | null; extras: MenuItem[] }) {
  const { add } = useCart();
  const [patties, setPatties] = useState(1);
  const [on, setOn] = useState<string[]>([]);
  if (!base) return <p className="mt-6 text-ink/60">Run seed.sql to load the Build-Your-Own burger.</p>;

  const patty = extras.find((e) => e.slug === PATTY);
  const toppings = extras.filter((e) => e.slug !== PATTY);
  const ok = (m?: MenuItem) => !!m && m.is_available && m.stock > 0;
  const chosen = toppings.filter((t) => on.includes(t.slug));
  const extraPatties = patties - 1;
  const price = base.price_jmd + extraPatties * (patty?.price_jmd ?? 0) + chosen.reduce((s, t) => s + t.price_jmd, 0);
  const cal = base.calories + extraPatties * (patty?.calories ?? 0) + chosen.reduce((s, t) => s + t.calories, 0);

  const stack = [
    "bun-top", "lettuce",
    ...chosen.map((t) => t.slug),
    ...Array.from({ length: patties }, (_, i) => `patty-${patties - 1 - i}`),
    "bun-bottom",
  ];
  const toggle = (slug: string) => setOn((v) => (v.includes(slug) ? v.filter((x) => x !== slug) : [...v, slug]));

  const addToCart = (el: HTMLElement) =>
    add({
      slug: base.slug,
      name: base.name,
      unit_jmd: price,
      calories: cal,
      extras: [...Array(extraPatties).fill(PATTY), ...chosen.map((t) => t.slug)],
      extraNames: [...(extraPatties ? [`${patty?.name ?? "Extra patty"} ×${extraPatties}`] : []), ...chosen.map((t) => t.name)],
    }, el);

  return (
    <div data-tour="burger-builder" className="mt-6 grid items-start gap-8 md:grid-cols-2">
      {/* The stack */}
      <Card className="flex min-h-96 flex-col items-center justify-end bg-cream p-8">
        <div className="flex flex-col items-center">
          <AnimatePresence initial={false} mode="popLayout">
            {stack.map((id) => (
              <motion.div
                key={id}
                layout
                initial={{ y: -220, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ x: 140, opacity: 0, rotate: 12 }}
                transition={{ type: "spring", stiffness: 380, damping: 22 }}
                className={`-my-0.5 shadow-sm ${LAYER[id.startsWith("patty") ? "patty" : id] ?? "h-3 w-52 rounded-full bg-orange-300"}`}
              />
            ))}
          </AnimatePresence>
        </div>
        <div className="mt-2 h-3 w-64 rounded-full bg-ink/10 blur-sm" />
      </Card>

      {/* Controls */}
      <div className="space-y-5">
        <div>
          <h2 className="font-display text-lg font-bold">Patties</h2>
          <div className="mt-2 flex items-center gap-4">
            <Button variant="secondary" className="size-11 !p-0" aria-label="Fewer patties" disabled={patties <= 1} onClick={() => setPatties((p) => p - 1)}><Minus className="size-4" /></Button>
            <span className="w-8 text-center font-display text-2xl font-extrabold">{patties}</span>
            <Button variant="secondary" className="size-11 !p-0" aria-label="More patties" disabled={patties >= MAX_PATTIES || !ok(patty)} onClick={() => setPatties((p) => p + 1)}><Plus className="size-4" /></Button>
            {patty && <span className="text-sm text-ink/60">+{jmd(patty.price_jmd)} each extra</span>}
          </div>
        </div>
        <div>
          <h2 className="font-display text-lg font-bold">Toppings</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {toppings.map((t) => (
              <button
                key={t.slug}
                onClick={() => toggle(t.slug)}
                disabled={!ok(t)}
                aria-pressed={on.includes(t.slug)}
                className={`rounded-pill px-4 py-2 text-sm font-bold ring-1 transition disabled:opacity-40 ${on.includes(t.slug) ? "bg-brand text-white ring-brand" : "ring-black/15 hover:ring-brand"}`}
              >
                {t.name} <span className="opacity-70">+{jmd(t.price_jmd)}</span>
                {!ok(t) && " · sold out"}
              </button>
            ))}
          </div>
        </div>
        <Card className="flex items-center justify-between p-5">
          <div>
            <motion.p key={price} initial={{ scale: 1.15 }} animate={{ scale: 1 }} className="font-display text-3xl font-extrabold text-brand">{jmd(price)}</motion.p>
            <p className="text-sm text-ink/60">{cal} cal{base.allergens.length > 0 && ` · contains ${base.allergens.join(", ")}`}</p>
          </div>
          {extraPatties >= 2 && <Badge tone="yellow">Big hunger!</Badge>}
        </Card>
        <Button className="w-full py-3 text-lg" disabled={!ok(base)} onClick={(e) => addToCart(e.currentTarget)}>
          <ShoppingBag className="size-5" /> {ok(base) ? "Add to cart" : "Sold out"}
        </Button>
      </div>
    </div>
  );
}
