import { getMenu } from "@/lib/data";
import StockBoard from "@/components/staff/stock-board";

export const metadata = { title: "Stock · Crew" };

export default async function Page() {
  return <StockBoard initial={await getMenu()} />;
}
