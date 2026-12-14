import { Suspense } from "react";
import { getMenu } from "@/lib/data";
import StockBoard from "@/components/staff/stock-board";
import { isDemoMode } from "@/lib/demo";
import { SAMPLE_MENU } from "@/lib/sample-data";

export const metadata = { title: "Stock · Crew" };

async function Stock() {
  if (await isDemoMode()) return <StockBoard initial={[...SAMPLE_MENU].sort((a, b) => b.price_jmd - a.price_jmd)} demo />;
  return <StockBoard initial={await getMenu()} />;
}

export default function Page() {
  return (
    <Suspense fallback={<div className="m-4 flex-1 animate-pulse rounded-2xl bg-white/5" />}>
      <Stock />
    </Suspense>
  );
}
