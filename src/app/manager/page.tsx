import { Suspense } from "react";
import { connection } from "next/server";
import { getAnalytics, getDemoAnalytics } from "@/lib/analytics";
import Dashboard from "@/components/manager/dashboard";
import { isDemoMode } from "@/lib/demo";

async function Data() {
  await connection(); // the sample data is generated relative to "now": render per request
  return <Dashboard a={(await isDemoMode()) ? getDemoAnalytics() : await getAnalytics()} />;
}

export default function Page() {
  return (
    <Suspense fallback={<div className="m-6 h-96 animate-pulse rounded-card bg-black/5" />}>
      <Data />
    </Suspense>
  );
}
