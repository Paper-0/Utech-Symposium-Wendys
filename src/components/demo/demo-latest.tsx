"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { DEMO_USER, useDemo } from "@/lib/demo-store";

/** /orders/latest in demo mode: jump to the newest order placed in this browser. */
export default function DemoLatest() {
  const ds = useDemo();
  const router = useRouter();
  const latest = ds.orders.filter((o) => o.user_id === DEMO_USER).at(-1);
  useEffect(() => {
    if (latest) router.replace(`/orders/${latest.id}`);
  }, [latest, router]);
  return <div data-tour="tracker" className="h-96 animate-pulse rounded-card bg-cream" />;
}
