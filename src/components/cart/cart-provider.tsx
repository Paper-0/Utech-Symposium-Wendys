"use client";
import { AnimatePresence, motion } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

// Matches the place_order items shape: { slug, qty, extras: [extra slugs] }. Prices shown here
// are for display only; the server recalculates the total.
export type CartLine = {
  key: string;
  slug: string;
  name: string;
  unit_jmd: number;
  calories: number;
  qty: number;
  extras: string[];
  extraNames: string[];
};
type NewLine = Omit<CartLine, "key" | "qty"> & { qty?: number };

type Ctx = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  bump: number;
  add: (l: NewLine, from?: HTMLElement | null) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
};

const CartCtx = createContext<Ctx | null>(null);
const STORE = "wj-cart";
type Flight = { id: number; x: number; y: number; dx: number; dy: number };

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [bump, setBump] = useState(0);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydrate from localStorage
      setLines(JSON.parse(localStorage.getItem(STORE) ?? "[]"));
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(STORE, JSON.stringify(lines));
  }, [lines, loaded]);
  // Guided tour: window.dispatchEvent(new CustomEvent("wj-cart-demo", { detail: line })) fills an EMPTY cart
  useEffect(() => {
    const h = (e: Event) => {
      const l = (e as CustomEvent<NewLine>).detail;
      setLines((cur) => (cur.length ? cur : [{ ...l, key: l.slug + "|", qty: l.qty ?? 1 }]));
    };
    window.addEventListener("wj-cart-demo", h);
    return () => window.removeEventListener("wj-cart-demo", h);
  }, []);

  const add = useCallback((l: NewLine, from?: HTMLElement | null) => {
    const key = l.slug + "|" + [...l.extras].sort().join(",");
    setLines((cur) => {
      const hit = cur.find((c) => c.key === key);
      if (hit) return cur.map((c) => (c.key === key ? { ...c, qty: Math.min(20, c.qty + (l.qty ?? 1)) } : c));
      return [...cur, { ...l, key, qty: l.qty ?? 1 }];
    });
    const target = document.getElementById("cart-icon")?.getBoundingClientRect();
    const src = from?.getBoundingClientRect();
    if (target && src) {
      const x = src.left + src.width / 2, y = src.top + src.height / 2;
      setFlights((f) => [...f, { id: Date.now() + Math.random(), x, y, dx: target.left + target.width / 2 - x, dy: target.top + target.height / 2 - y }]);
    } else setBump((b) => b + 1);
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((cur) => (qty <= 0 ? cur.filter((c) => c.key !== key) : cur.map((c) => (c.key === key ? { ...c, qty: Math.min(20, qty) } : c))));
  }, []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<Ctx>(() => ({
    lines, bump, add, setQty, clear,
    count: lines.reduce((s, l) => s + l.qty, 0),
    subtotal: lines.reduce((s, l) => s + l.qty * l.unit_jmd, 0),
  }), [lines, bump, add, setQty, clear]);

  return (
    <CartCtx.Provider value={value}>
      {children}
      {/* Fly-to-cart dots */}
      <AnimatePresence>
        {flights.map((f) => (
          <motion.div
            key={f.id}
            className="pointer-events-none fixed z-[60] size-5 rounded-full bg-brand shadow-lg ring-2 ring-white"
            style={{ left: f.x - 10, top: f.y - 10 }}
            initial={{ x: 0, y: 0, scale: 1.2 }}
            animate={{ x: [0, f.dx * 0.4, f.dx], y: [0, Math.min(-80, f.dy * 0.2), f.dy], scale: [1.2, 1, 0.5] }}
            transition={{ duration: 0.7, ease: "easeInOut" }}
            onAnimationComplete={() => {
              setFlights((all) => all.filter((x) => x.id !== f.id));
              setBump((b) => b + 1);
            }}
          />
        ))}
      </AnimatePresence>
    </CartCtx.Provider>
  );
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}

/** Item count bubble on the header cart icon. Pops when something lands. */
export function CartBadge() {
  const { count, bump } = useCart();
  if (!count) return null;
  return (
    <motion.span
      key={bump}
      initial={{ scale: 1.6 }}
      animate={{ scale: 1 }}
      className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-extrabold text-ink"
    >
      {count}
    </motion.span>
  );
}
