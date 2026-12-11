import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getMyDeals, getMyRedemptions, getPointsHistory } from "@/lib/data";
import { jamaicaToday } from "@/lib/types";
import { Card } from "@/components/ui/basic";
import TierCard from "@/components/rewards/tier-card";
import SpinWheel from "@/components/rewards/spin-wheel";
import MyDeals from "@/components/rewards/my-deals";

export const metadata = { title: "Rewards · Wendy's Jamaica (concept)" };

async function Rewards() {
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
          <Card className="p-5" data-tour="points-history">
            <h2 className="font-display text-xl font-bold">Points history</h2>
            {history.length === 0 ? (
              <p className="mt-2 text-sm text-ink/60">No points yet. Order or spin to start earning!</p>
            ) : (
              <ul className="mt-3 divide-y divide-black/5">
                {history.map((h) => (
                  <li key={h.id} className="flex items-center justify-between py-2 text-sm">
                    <span>
                      {h.reason ?? "Points"}
                      <span className="block text-xs text-ink/50">{new Date(h.created_at).toLocaleDateString("en-JM", { timeZone: "America/Jamaica" })}</span>
                    </span>
                    <span className={`font-bold ${h.delta >= 0 ? "text-green-700" : "text-brand"}`}>
                      {h.delta >= 0 ? "+" : ""}{h.delta}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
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
