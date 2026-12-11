"use client";
import { animate, motion } from "motion/react";
import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Crown } from "lucide-react";
import { TIERS, type Tier } from "@/lib/types";
import { Badge, Card } from "../ui/basic";

function CountUp({ to }: { to: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const c = animate(0, to, { duration: 1.2, ease: "easeOut", onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [to]);
  return <>{n.toLocaleString()}</>;
}

export default function TierCard({ points, tier, name, memberId }: { points: number; tier: Tier; name: string; memberId: string }) {
  const i = TIERS.findIndex((t) => t.id === tier);
  const cur = TIERS[i], next = TIERS[i + 1];
  const pct = next ? Math.min(100, ((points - cur.min) / (next.min - cur.min)) * 100) : 100;

  return (
    <div className="grid gap-4 md:grid-cols-[1fr_auto]">
      <Card data-tour="rewards" className="relative overflow-hidden bg-brand p-6 text-white">
        <div className="absolute -right-10 -top-10 size-40 rounded-full bg-white/10" />
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-white/80">Your points</p>
            <p className="font-display text-5xl font-extrabold"><CountUp to={points} /></p>
          </div>
          <Badge tone="yellow" className="text-sm capitalize"><Crown className="mr-1 size-3.5" />{tier}</Badge>
        </div>
        <div className="mt-6 h-3 overflow-hidden rounded-full bg-white/20">
          <motion.div
            className="h-full rounded-full bg-accent"
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
          />
        </div>
        <p className="mt-2 text-sm text-white/85">
          {next
            ? <><b>{(next.min - points).toLocaleString()}</b> points to <span className="capitalize">{next.id}</span>. 1 point per J$100 spent.</>
            : "You're Gold! Top-tier deals unlocked."}
        </p>
      </Card>

      <Card data-tour="member-qr" className="flex items-center gap-4 p-5 md:flex-col md:justify-center">
        <div className="rounded-xl bg-white p-2 ring-1 ring-black/10">
          <QRCodeSVG value={`WJ-MEMBER:${memberId}`} size={112} fgColor="#1d1917" />
        </div>
        <div className="md:text-center">
          <p className="font-display font-bold">{name}</p>
          <p className="text-xs text-ink/60">Scan at the counter to earn points</p>
        </div>
      </Card>
    </div>
  );
}
