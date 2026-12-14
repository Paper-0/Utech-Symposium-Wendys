"use client";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { spinWheel } from "@/app/actions/rewards";
import { Button, Card } from "../ui/basic";

// Must match daily_spin() in schema.sql
const WHEEL = [5, 10, 15, 20, 25, 30, 40, 50];
const SEG = 360 / WHEEL.length;
const COLORS = ["var(--brand-red)", "#fff", "var(--brand-accent)", "#fff"];

const pt = (deg: number, r = 50) => {
  const a = (deg * Math.PI) / 180;
  return `${50 + r * Math.sin(a)},${50 - r * Math.cos(a)}`;
};

type SpinResult = { data?: number; error?: string };

// onSpin: demo mode passes a browser-only spin; otherwise the server daily_spin() awards the points.
export default function SpinWheel({ spunToday, onSpin }: { spunToday: boolean; onSpin?: () => Promise<SpinResult> }) {
  const router = useRouter();
  const [rot, setRot] = useState(0);
  const [result, setResult] = useState<string | null>(spunToday ? "You've had today's spin. Come back tomorrow!" : null);
  const [won, setWon] = useState<number | null>(null);
  const [busy, start] = useTransition();
  const [spinning, setSpinning] = useState(false);

  const spin = () =>
    start(async () => {
      const r = await (onSpin ?? spinWheel)();
      if (r.error || r.data == null) return setResult(r.error ?? "Something went wrong");
      const idx = WHEEL.indexOf(r.data);
      const target = 360 - (idx * SEG + SEG / 2); // bring segment centre under the pointer
      setSpinning(true);
      setWon(r.data);
      setRot((cur) => cur + 360 * 5 + ((target - (cur % 360)) + 360) % 360);
    });

  const done = () => {
    if (!spinning) return;
    setSpinning(false);
    setResult(`+${won} points! See you tomorrow.`);
    router.refresh();
  };

  const locked = spunToday || result !== null || busy || spinning;

  return (
    <Card data-tour="spin" className="flex flex-col items-center p-6">
      <h2 className="self-start font-display text-xl font-bold">Daily spin</h2>
      <p className="self-start text-sm text-ink/60">One free spin a day. Win 5–50 points.</p>
      <div className="relative mt-5 size-60">
        <div className="absolute left-1/2 top-[-6px] z-10 -translate-x-1/2 border-x-[12px] border-t-[20px] border-x-transparent border-t-ink" />
        <motion.svg
          viewBox="0 0 100 100"
          className="size-full drop-shadow-lg"
          animate={{ rotate: rot }}
          transition={{ duration: 4, ease: [0.15, 0.85, 0.25, 1] }}
          onAnimationComplete={done}
        >
          <circle cx="50" cy="50" r="50" fill="var(--brand-ink)" />
          {WHEEL.map((v, i) => {
            const a0 = i * SEG, a1 = a0 + SEG, mid = a0 + SEG / 2;
            const fill = COLORS[i % COLORS.length];
            return (
              <g key={v}>
                <path d={`M50,50 L${pt(a0, 48)} A48,48 0 0,1 ${pt(a1, 48)} Z`} fill={fill} stroke="var(--brand-ink)" strokeWidth="0.4" />
                <text
                  x="50" y="16" textAnchor="middle" fontSize="7" fontWeight="800"
                  fill={fill === "var(--brand-red)" ? "#fff" : "var(--brand-ink)"}
                  transform={`rotate(${mid} 50 50)`}
                  className="font-display"
                >{v}</text>
              </g>
            );
          })}
          <circle cx="50" cy="50" r="8" fill="#fff" stroke="var(--brand-ink)" strokeWidth="1" />
        </motion.svg>
      </div>
      <Button className="mt-5 w-full max-w-60" onClick={spin} disabled={locked}>
        {busy || spinning ? "Spinning…" : locked ? "Spun today" : "Spin!"}
      </Button>
      {result && (
        <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-3 text-center font-bold text-brand" role="status">
          {result}
        </motion.p>
      )}
    </Card>
  );
}
