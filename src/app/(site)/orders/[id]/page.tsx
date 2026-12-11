import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getOrder } from "@/lib/data";
import OrderTracker from "@/components/order-tracker";
import { getSession } from "@/lib/auth";

export const metadata = { title: "Track your order · Wendy's Jamaica (concept)" };

async function Tracker({ params }: { params: Promise<{ id: string }> }) {
  const [order, s] = await Promise.all([getOrder((await params).id), getSession()]);
  if (!order) notFound();
  const demo = !!s?.profile?.is_demo && order.user_id === s.user.id;
  return <OrderTracker order={order} demo={demo} />;
}

export default function Page({ params }: PageProps<"/orders/[id]">) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-card bg-cream" />}>
        <Tracker params={params} />
      </Suspense>
    </div>
  );
}
