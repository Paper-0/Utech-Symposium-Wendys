import { Suspense } from "react";
import MenuBrowser from "@/components/menu-browser";
import { getMenu } from "@/lib/data";
import { getPreferences } from "@/lib/auth";

export const metadata = { title: "Menu · Wendy's Jamaica (concept)" };

async function Menu() {
  const [items, prefs] = await Promise.all([getMenu(), getPreferences()]);
  return <MenuBrowser items={items} initialAllergens={prefs?.allergens ?? []} />;
}

export default function MenuPage() {
  return (
    <Suspense fallback={<div className="mx-auto mt-8 h-96 max-w-6xl animate-pulse rounded-card bg-cream" />}>
      <Menu />
    </Suspense>
  );
}
