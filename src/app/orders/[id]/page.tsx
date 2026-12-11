import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getOrder } from "@/lib/data";
import OrderTracker from "@/components/order-tracker";

export const metadata = { title: "Track your order · Wendy's Jamaica (concept)" };

async function Tracker({ params }: { params: Promise<{ id: string }> }) {
  const order = await getOrder((await params).id);
  if (!order) notFound();
  return <OrderTracker order={order} />;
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
