import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getMyDeals, getMyRedemptions, getPointsHistory } from "@/lib/data";
import { jamaicaToday } from "@/lib/types";
import TierCard from "@/components/rewards/tier-card";
import SpinWheel from "@/components/rewards/spin-wheel";
import MyDeals from "@/components/rewards/my-deals";
import PointsHistory from "@/components/rewards/points-history";
import DemoRewards from "@/components/demo/demo-rewards";
import { isDemoMode } from "@/lib/demo";
import { SAMPLE_DEALS } from "@/lib/sample-data";

export const metadata = { title: "Rewards" };

async function Rewards() {
  if (await isDemoMode()) return <DemoRewards deals={SAMPLE_DEALS} />;
  const s = await getSession();
  if (!s?.profile) redirect("/login");
  const p = s.profile;
  const [deals, history, redeemed] = await Promise.all([getMyDeals(), getPointsHistory(), getMyRedemptions()]);

  return (
    <>
      <TierCard points={p.points} tier={p.tier} name={p.full_name ?? "Member"} memberId={p.id} />
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <MyDeals deals={deals} redeemed={redeemed} />
        <div className="space-y-6">
          <SpinWheel spunToday={p.last_spin_date === jamaicaToday()} />
          <PointsHistory history={history} />
        </div>
      </div>
    </>
  );
}

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 font-display text-4xl font-extrabold">Rewards</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-card bg-cream" />}>
        <Rewards />
      </Suspense>
    </div>
  );
}
