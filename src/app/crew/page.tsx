import { Suspense } from "react";
import { getKitchenOrders, getStores } from "@/lib/data";
import KitchenBoard from "@/components/staff/kitchen-board";
import { isDemoMode } from "@/lib/demo";

export const metadata = { title: "Kitchen · Crew" };

async function Kitchen() {
  if (await isDemoMode()) return <KitchenBoard initial={[]} stores={await getStores()} demo />;
  const [orders, stores] = await Promise.all([getKitchenOrders(), getStores()]);
  return <KitchenBoard initial={orders} stores={stores} />;
}

export default function Page() {
  return (
    <Suspense fallback={<div className="m-4 flex-1 animate-pulse rounded-2xl bg-white/5" />}>
      <Kitchen />
    </Suspense>
  );
}
