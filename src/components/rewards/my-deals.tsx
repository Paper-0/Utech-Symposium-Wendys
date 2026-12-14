"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { QRCodeSVG } from "qrcode.react";
import { motion } from "motion/react";
import { Cake, Crown, Ticket } from "lucide-react";
import type { Deal, Redemption } from "@/lib/types";
import { redeemDeal } from "@/app/actions/rewards";
import { dealLabel } from "../deals-strip";
import { Badge, Button, Card } from "../ui/basic";
import { Modal } from "../ui/overlay";

type Code = { title: string; code: string };

type RedeemResult = { data?: string; error?: string };

// onRedeem: demo mode passes a browser-only redeem; otherwise the server redeem_deal() issues the code.
export default function MyDeals({ deals, redeemed, onRedeem }: { deals: Deal[]; redeemed: Redemption[]; onRedeem?: (d: Deal) => Promise<RedeemResult> }) {
  const router = useRouter();
  const [show, setShow] = useState<Code | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);

  const redeem = (d: Deal) => {
    setBusyId(d.id);
    setErr(null);
    start(async () => {
      const r = await (onRedeem ? onRedeem(d) : redeemDeal(d.id));
      setBusyId(null);
      if (r.error || !r.data) return setErr(r.error ?? "Could not redeem");
      setShow({ title: d.title, code: r.data });
    });
  };

  const close = () => {
    setShow(null);
    router.refresh(); // redeemed deal moves to "Redeemed"
  };

  return (
    <section data-tour="my-deals">
      <h2 className="font-display text-2xl font-extrabold">Your deals</h2>
      <p className="text-sm text-ink/60">Picked for your tier, favourites and birthday.</p>
      {err && <p className="mt-2 text-sm font-bold text-brand" role="alert">{err}</p>}
      {deals.length === 0 ? (
        <Card className="mt-4 p-5 text-ink/60">No new deals right now. Set your favourites in Preferences to unlock more.</Card>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {deals.map((d, i) => (
            <motion.div key={d.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
              <Card className="flex h-full flex-col p-5">
                <div className="flex flex-wrap gap-2">
                  <Badge tone="red">{dealLabel(d)}</Badge>
                  {d.birthday_only && <Badge tone="yellow"><Cake className="mr-1 size-3" />Birthday</Badge>}
                  {d.min_tier !== "bronze" && <Badge tone="dark" className="capitalize"><Crown className="mr-1 size-3" />{d.min_tier}</Badge>}
                </div>
                <h3 className="mt-3 font-display text-lg font-bold leading-tight">{d.title}</h3>
                <p className="mt-1 flex-1 text-sm text-ink/70">{d.description}</p>
                {d.ends_at && <p className="mt-2 text-xs text-ink/50">Ends {new Date(d.ends_at).toLocaleDateString("en-JM")}</p>}
                <Button className="mt-4" onClick={() => redeem(d)} disabled={pending}>
                  <Ticket className="size-4" /> {busyId === d.id ? "Redeeming…" : "Redeem"}
                </Button>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {redeemed.length > 0 && (
        <div className="mt-6">
          <h3 className="font-display font-bold">Redeemed</h3>
          <ul className="mt-2 divide-y divide-black/5 rounded-card ring-1 ring-black/5">
            {redeemed.map((r) => (
              <li key={r.id}>
                <button onClick={() => setShow({ title: r.title, code: r.code })} className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-cream">
                  <span className="text-sm font-semibold">{r.title}</span>
                  <span className="font-mono text-sm text-brand">{r.code}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Modal open={!!show} onClose={close} title="Show this at the counter">
        {show && (
          <div className="flex flex-col items-center text-center">
            <p className="font-semibold">{show.title}</p>
            <motion.div initial={{ scale: 0.6, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} className="mt-4 rounded-xl p-3 ring-1 ring-black/10">
              <QRCodeSVG value={show.code} size={180} fgColor="#1d1917" />
            </motion.div>
            <p className="mt-4 font-mono text-3xl font-extrabold tracking-widest text-brand">{show.code}</p>
            <Button className="mt-5 w-full" onClick={close}>Done</Button>
          </div>
        )}
      </Modal>
    </section>
  );
}
