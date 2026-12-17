"use client";
import { AnimatePresence, motion } from "motion/react";
import { Banknote, CheckCircle2, CreditCard, Loader2, Smartphone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { jmd, type Store } from "@/lib/types";
import { placeOrder } from "@/app/actions/orders";
import { placeDemoOrder } from "@/lib/demo-store";
import { useCart } from "./cart-provider";
import { Button, ButtonLink, Card } from "../ui/basic";
import { Field, inputCls } from "../ui/form";
import { Modal } from "../ui/overlay";

const TIMES = [15, 30, 45, 60];
type Pay = "card" | "lynk" | "cash";
type Stage = "idle" | "paying" | "approved" | "placing";

export default function CheckoutForm({ stores, defaultStore, demo = false }: { stores: Store[]; defaultStore: string; demo?: boolean }) {
  const { lines, subtotal, clear } = useCart();
  const router = useRouter();
  const [store, setStore] = useState(defaultStore);
  const [mins, setMins] = useState(15);
  const [pay, setPay] = useState<Pay>("lynk");
  const [stage, setStage] = useState<Stage>("idle");
  const [err, setErr] = useState<string | null>(null);

  if (!lines.length && stage === "idle")
    return (
      <Card className="mt-6 p-8 text-center">
        <p className="text-ink/70">Your cart is empty.</p>
        <ButtonLink href="/menu" className="mt-4">Browse the menu</ButtonLink>
      </Card>
    );

  // Mock payment: always succeeds after a short delay, then the real order is placed.
  const submit = async () => {
    setErr(null);
    if (pay !== "cash") { // cash at pickup: nothing to authorise, the order goes straight to the kitchen
      setStage("paying");
      await new Promise((r) => setTimeout(r, 1400));
      setStage("approved");
      await new Promise((r) => setTimeout(r, 700));
    }
    setStage("placing");
    if (demo) { // demo mode: order + points saved in this browser, no login or database
      const id = placeDemoOrder(lines, store, mins);
      clear();
      return router.push(`/orders/${id}`);
    }
    const r = await placeOrder(store, lines, mins);
    if (r.error || !r.id) {
      setStage("idle");
      return setErr(`${r.error ?? "Could not place order"}. You were not charged (demo payment).`);
    }
    clear();
    router.push(`/orders/${r.id}`);
  };

  const payBtn = (id: Pay, label: string, Icon: typeof CreditCard, sub: string) => (
    <button
      type="button"
      onClick={() => setPay(id)}
      aria-pressed={pay === id}
      className={`flex flex-1 items-center gap-3 rounded-card p-4 text-left ring-2 transition ${pay === id ? "bg-brand/5 ring-brand" : "ring-black/10 hover:ring-brand/40"}`}
    >
      <Icon className={`size-6 ${pay === id ? "text-brand" : "text-ink/50"}`} />
      <span>
        <span className="block font-display font-bold">{label}</span>
        <span className="text-xs text-ink/60">{sub}</span>
      </span>
    </button>
  );

  return (
    <div data-tour="checkout" className="mt-6 space-y-5">
      <Card className="space-y-4 p-5">
        <Field label="Pickup store">
          <select value={store} onChange={(e) => setStore(e.target.value)} className={inputCls}>
            {stores.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.parish})</option>)}
          </select>
        </Field>
        <div>
          <span className="text-sm font-bold text-ink/70">Pickup in</span>
          <div className="mt-1 flex flex-wrap gap-2">
            {TIMES.map((t) => (
              <button key={t} type="button" onClick={() => setMins(t)} aria-pressed={mins === t}
                className={`rounded-pill px-4 py-2 text-sm font-bold ring-1 transition ${mins === t ? "bg-brand text-white ring-brand" : "ring-black/15"}`}>
                {t === 15 ? "ASAP (~15 min)" : `${t} min`}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <Card className="p-5" data-tour="payment">
        <span className="text-sm font-bold text-ink/70">Payment (demo, no real charge)</span>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          {payBtn("lynk", "Lynk wallet", Smartphone, "Pay from your phone")}
          {payBtn("card", "Card", CreditCard, "Visa / Mastercard")}
          {payBtn("cash", "Cash at pickup", Banknote, "No card or bank account needed")}
        </div>
        <div className="mt-4">
          {pay === "cash" ? (
            <p className="rounded-xl bg-cream px-4 py-3 text-sm text-ink/75">Pay at the counter when you collect. Your order number is your pickup code.</p>
          ) : pay === "lynk" ? (
            <Field label="Lynk handle"><input className={inputCls} defaultValue="@demo.customer" /></Field>
          ) : (
            <Field label="Card number"><input className={inputCls} defaultValue="4242 4242 4242 4242" inputMode="numeric" /></Field>
          )}
        </div>
      </Card>

      <Card className="p-5">
        <ul className="space-y-1 text-sm">
          {lines.map((l) => (
            <li key={l.key} className="flex justify-between"><span>{l.qty}× {l.name}</span><span>{jmd(l.qty * l.unit_jmd)}</span></li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-black/5 pt-3 font-display text-xl font-extrabold">
          <span>Total</span><span>{jmd(subtotal)}</span>
        </div>
        {err && <p role="alert" className="mt-3 rounded-xl bg-brand/10 px-4 py-2 text-sm font-semibold text-brand">{err}</p>}
        <Button className="mt-4 w-full py-3 text-lg" onClick={submit} disabled={stage !== "idle" || !store}>
          {pay === "cash" ? `Place order · pay ${jmd(subtotal)} at pickup` : `Pay ${jmd(subtotal)} with ${pay === "lynk" ? "Lynk" : "card"}`}
        </Button>
      </Card>

      <Modal open={stage !== "idle"} onClose={() => {}} title={pay === "cash" ? "Cash at pickup" : pay === "lynk" ? "Lynk payment" : "Card payment"}>
        <div className="flex flex-col items-center py-6 text-center">
          <AnimatePresence mode="wait">
            {stage === "paying" ? (
              <motion.div key="p" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center">
                <Loader2 className="size-14 animate-spin text-brand" />
                <p className="mt-4 font-bold">{pay === "lynk" ? "Waiting for approval in Lynk…" : "Authorising card…"}</p>
              </motion.div>
            ) : (
              <motion.div key="a" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center">
                <CheckCircle2 className="size-16 text-green-600" />
                <p className="mt-4 font-bold">{stage === "placing" ? "Sending your order to the kitchen…" : "Payment approved!"}</p>
              </motion.div>
            )}
          </AnimatePresence>
          <p className="mt-2 text-xs text-ink/50">Simulated payment for the concept demo</p>
        </div>
      </Modal>
    </div>
  );
}
