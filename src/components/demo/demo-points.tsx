"use client";
import Link from "next/link";
import { Star } from "lucide-react";
import { useDemo } from "@/lib/demo-store";

/** Header chip in demo mode: the demo member's live points. */
export default function DemoPoints() {
  const ds = useDemo();
  return (
    <Link href="/rewards" className="hidden items-center gap-1 rounded-pill bg-accent/30 px-3 py-1.5 font-display text-sm font-bold sm:inline-flex">
      <Star className="size-4 fill-accent text-accent" /> {ds.ready ? ds.points.toLocaleString() : "…"} pts
    </Link>
  );
}
