import { Suspense } from "react";
import Link from "next/link";
import Hero from "@/components/hero";
import DealsStrip from "@/components/deals-strip";
import { getFeaturedDeals, getMyDeals } from "@/lib/data";
import { getSession } from "@/lib/auth";

async function Deals() {
  return <DealsStrip deals={await getFeaturedDeals()} />;
}

// Logged-in only: personal deals from get_my_deals()
async function PersonalDeals() {
  const s = await getSession();
  if (!s?.profile) return null;
  const deals = (await getMyDeals()).slice(0, 4);
  if (deals.length === 0) return null;
  return (
    <DealsStrip
      deals={deals}
      tour="personal-deals"
      title={`Picked for you, ${s.profile.full_name?.split(" ")[0] ?? "friend"}`}
      action={<Link href="/rewards" className="shrink-0 font-display text-sm font-bold text-brand hover:underline">All rewards →</Link>}
    />
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Suspense fallback={null}>
        <PersonalDeals />
      </Suspense>
      <Suspense fallback={<div className="mx-auto mt-10 h-48 max-w-6xl animate-pulse rounded-card bg-cream" />}>
        <Deals />
      </Suspense>
    </>
  );
}
