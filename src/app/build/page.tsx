import { Suspense } from "react";
import BurgerBuilder from "@/components/burger-builder";
import { getMenu } from "@/lib/data";

export const metadata = { title: "Build your burger · Wendy's Jamaica (concept)" };

async function Builder() {
  const menu = await getMenu();
  const extras = menu.filter((m) => m.category === "extras").sort((a, b) => a.price_jmd - b.price_jmd);
  return <BurgerBuilder base={menu.find((m) => m.slug === "build-your-own") ?? null} extras={extras} />;
}

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-display text-4xl font-extrabold">Build your burger</h1>
      <p className="mt-1 text-ink/60">Stack it high. Price and calories update as you go.</p>
      <Suspense fallback={<div className="mt-6 h-96 animate-pulse rounded-card bg-cream" />}>
        <Builder />
      </Suspense>
    </div>
  );
}
