"use client";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { jmd } from "@/lib/types";
import { useCart } from "./cart-provider";
import { Button, ButtonLink, Card } from "../ui/basic";
import MenuImage from "../menu-image";

export default function CartView() {
  const { lines, setQty, subtotal, count } = useCart();
  return (
    <div data-tour="cart-page" className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-display text-4xl font-extrabold">Your cart</h1>
      {lines.length === 0 ? (
        <Card className="mt-6 flex flex-col items-center gap-4 p-10 text-center">
          <ShoppingBag className="size-10 text-brand" />
          <p className="text-ink/70">Your cart is empty. Hungry?</p>
          <div className="flex gap-3">
            <ButtonLink href="/menu">Browse the menu</ButtonLink>
            <ButtonLink href="/build" variant="secondary">Build a burger</ButtonLink>
          </div>
        </Card>
      ) : (
        <>
          <ul className="mt-6 space-y-3">
            <AnimatePresence initial={false}>
              {lines.map((l) => (
                <motion.li key={l.key} layout exit={{ opacity: 0, x: -60 }}>
                  <Card className="flex items-center gap-4 p-3">
                    <MenuImage slug={l.slug} name={l.name} className="size-16 shrink-0 rounded-xl" />
                    <div className="min-w-0 flex-1">
                      <p className="font-display font-bold leading-tight">{l.name}</p>
                      {l.extraNames.length > 0 && <p className="truncate text-xs text-ink/60">+ {l.extraNames.join(", ")}</p>}
                      <p className="text-sm font-bold text-brand">{jmd(l.unit_jmd * l.qty)}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" className="size-9 !p-0" aria-label="Less" onClick={() => setQty(l.key, l.qty - 1)}>
                        {l.qty === 1 ? <Trash2 className="size-4" /> : <Minus className="size-4" />}
                      </Button>
                      <span className="w-6 text-center font-bold">{l.qty}</span>
                      <Button variant="ghost" className="size-9 !p-0" aria-label="More" onClick={() => setQty(l.key, l.qty + 1)}><Plus className="size-4" /></Button>
                    </div>
                  </Card>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <Card className="mt-6 p-5">
            <div className="flex justify-between font-display text-xl font-extrabold">
              <span>Subtotal ({count} item{count > 1 ? "s" : ""})</span>
              <span>{jmd(subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-ink/50">Final price is confirmed by the store when you place the order. Show deal codes at the counter.</p>
            <ButtonLink href="/checkout" className="mt-4 w-full py-3 text-lg">Checkout</ButtonLink>
          </Card>
        </>
      )}
    </div>
  );
}
