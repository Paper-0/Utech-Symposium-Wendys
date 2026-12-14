"use client";
import { availableDeals, DEMO_USER, redeemDemo, spinDemo, tierOf, useDemo } from "@/lib/demo-store";
import { jamaicaToday, type Deal } from "@/lib/types";
import TierCard from "../rewards/tier-card";
import SpinWheel from "../rewards/spin-wheel";
import MyDeals from "../rewards/my-deals";
import PointsHistory from "../rewards/points-history";

/** Rewards page in demo mode: same components, data kept in this browser. */
export default function DemoRewards({ deals }: { deals: Deal[] }) {
  const ds = useDemo();
  if (!ds.ready) return <div className="h-96 animate-pulse rounded-card bg-cream" />;
  return (
    <>
      <TierCard points={ds.points} tier={tierOf(ds.points)} name="Demo Customer" memberId={DEMO_USER} />
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <MyDeals deals={availableDeals(ds, deals)} redeemed={ds.redeemed} onRedeem={async (d) => redeemDemo(d)} />
        <div className="space-y-6">
          <SpinWheel spunToday={ds.lastSpin === jamaicaToday()} onSpin={async () => spinDemo()} />
          <PointsHistory history={ds.ledger} />
        </div>
      </div>
    </>
  );
}
