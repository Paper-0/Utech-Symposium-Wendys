import { Suspense } from "react";
import { getPreferences, getSession } from "@/lib/auth";
import { getStores } from "@/lib/data";
import { ButtonLink, Card } from "@/components/ui/basic";
import CheckoutForm from "@/components/cart/checkout-form";
import { isDemoMode } from "@/lib/demo";

export const metadata = { title: "Checkout" };

async function Checkout() {
  if (await isDemoMode()) {
    const stores = await getStores();
    return <CheckoutForm stores={stores} defaultStore={stores[0]?.id ?? ""} demo />;
  }
  const s = await getSession();
  if (!s) {
    return (
      <Card className="mt-6 p-8 text-center">
        <p className="text-ink/70">Log in to order ahead and earn 1 point per J$100.</p>
        <ButtonLink href="/login?next=/checkout" className="mt-4">Log in to check out</ButtonLink>
      </Card>
    );
  }
  const [stores, prefs] = await Promise.all([getStores(), getPreferences()]);
  return <CheckoutForm stores={stores} defaultStore={prefs?.preferred_store_id ?? stores[0]?.id ?? ""} />;
}

export default function Page() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-display text-4xl font-extrabold">Checkout</h1>
      <p className="mt-1 text-ink/60">Order ahead, skip the line.</p>
      <Suspense fallback={<div className="mt-6 h-96 animate-pulse rounded-card bg-cream" />}>
        <Checkout />
      </Suspense>
    </div>
  );
}
