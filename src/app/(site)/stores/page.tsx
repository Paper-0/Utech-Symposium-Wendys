import { Suspense } from "react";
import { Clock, MapPin, Navigation } from "lucide-react";
import { getStores } from "@/lib/data";
import { Card } from "@/components/ui/basic";

export const metadata = { title: "Stores · Wendy's Jamaica (concept)" };

async function StoreList() {
  const stores = await getStores();
  if (!stores.length) return <p className="mt-6 text-ink/60">Stores load from Supabase. Run seed.sql.</p>;
  const byParish = stores.reduce<Record<string, typeof stores>>((acc, s) => ((acc[s.parish] ??= []).push(s), acc), {});
  return (
    <div className="mt-6 space-y-8">
      {Object.entries(byParish).map(([parish, list]) => (
        <section key={parish}>
          <h2 className="font-display text-xl font-extrabold text-brand">{parish}</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {list.map((s) => (
              <Card key={s.id} className="p-5">
                <h3 className="font-display text-lg font-bold">{s.name}</h3>
                {s.address && <p className="mt-1 flex items-start gap-2 text-sm text-ink/70"><MapPin className="mt-0.5 size-4 shrink-0" />{s.address}</p>}
                {s.hours && <p className="mt-1 flex items-center gap-2 text-sm text-ink/70"><Clock className="size-4 shrink-0" />{s.hours}</p>}
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-pill bg-brand px-4 py-2 font-display text-sm font-bold text-white hover:bg-brand-dark"
                >
                  <Navigation className="size-4" /> Open in Google Maps
                </a>
              </Card>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default function Page() {
  return (
    <div data-tour="stores" className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-display text-4xl font-extrabold">Find a Wendy&apos;s</h1>
      <p className="mt-1 text-ink/60">Sample locations for the concept demo.</p>
      <Suspense fallback={<div className="mt-6 h-72 animate-pulse rounded-card bg-cream" />}>
        <StoreList />
      </Suspense>
    </div>
  );
}
