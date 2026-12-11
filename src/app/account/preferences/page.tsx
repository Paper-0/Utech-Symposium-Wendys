import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getPreferences, getSession } from "@/lib/auth";
import { getStores } from "@/lib/data";
import { Card } from "@/components/ui/basic";
import { PreferencesForm } from "@/components/account-forms";

export const metadata = { title: "Preferences · Wendy's Jamaica (concept)" };

async function Prefs() {
  if (!(await getSession())) redirect("/login");
  const [prefs, stores] = await Promise.all([getPreferences(), getStores()]);
  return <PreferencesForm prefs={prefs} stores={stores} />;
}

export default function Page() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-display text-4xl font-extrabold">Make it yours</h1>
      <p className="mt-1 text-ink/60">Tell us what you like and we&apos;ll do the rest.</p>
      <Card className="mt-6 p-6">
        <Suspense fallback={<div className="h-72 animate-pulse rounded-card bg-cream" />}>
          <Prefs />
        </Suspense>
      </Card>
    </div>
  );
}
