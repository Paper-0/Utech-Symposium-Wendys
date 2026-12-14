"use client";
import Link from "next/link";
import { ChefHat, Gift, ReceiptText } from "lucide-react";
import { DEMO_USER, tierOf, useDemo } from "@/lib/demo-store";
import { jmd } from "@/lib/types";
import { Badge, ButtonLink, Card } from "../ui/basic";

/** Account page in demo mode (no login): points, tier and this browser's orders. */
export default function DemoAccount() {
  const ds = useDemo();
  if (!ds.ready) return <div className="h-96 animate-pulse rounded-card bg-cream" />;
  const mine = ds.orders.filter((o) => o.user_id === DEMO_USER).reverse();
  return (
    <>
      <h1 className="font-display text-4xl font-extrabold">Hey, Demo!</h1>
      <p className="mt-1 text-ink/60">Demo mode: no login needed. Everything here is sample data saved in this browser.</p>
      <Card className="mt-6 flex items-center justify-between bg-brand p-5 text-white">
        <div>
          <p className="text-sm text-white/80">Points</p>
          <p className="font-display text-4xl font-extrabold">{ds.points.toLocaleString()}</p>
        </div>
        <Badge tone="yellow" className="text-sm capitalize">{tierOf(ds.points)} member</Badge>
      </Card>
      <div className="mt-4 flex flex-wrap gap-3">
        <ButtonLink href="/rewards"><Gift className="size-4" /> Rewards</ButtonLink>
        <ButtonLink href="/crew" variant="secondary"><ChefHat className="size-4" /> Staff app</ButtonLink>
      </div>
      <Card className="mt-6 p-6">
        <h2 className="mb-3 flex items-center gap-2 font-display text-xl font-bold"><ReceiptText className="size-5" /> Your orders</h2>
        <ul className="divide-y divide-black/5">
          {mine.map((o) => (
            <li key={o.id}>
              <Link href={`/orders/${o.id}`} className="flex items-center justify-between py-2 text-sm hover:text-brand">
                <span><b>#{o.order_no}</b> · {o.items.map((l) => `${l.qty}× ${l.name}`).join(", ")}</span>
                <span className="shrink-0 pl-3 capitalize text-ink/60">{o.status} · {jmd(o.total_jmd)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
