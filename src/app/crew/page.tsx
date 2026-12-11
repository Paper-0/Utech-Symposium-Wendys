import { getKitchenOrders, getStores } from "@/lib/data";
import KitchenBoard from "@/components/staff/kitchen-board";

export const metadata = { title: "Kitchen · Crew" };

export default async function Page() {
  const [orders, stores] = await Promise.all([getKitchenOrders(), getStores()]);
  return <KitchenBoard initial={orders} stores={stores} />;
}
