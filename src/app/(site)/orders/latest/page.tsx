import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ButtonLink, Card } from "@/components/ui/basic";
import { isDemoMode } from "@/lib/demo";
import DemoLatest from "@/components/demo/demo-latest";

// Used by the guided tour: jumps to the signed-in user's most recent order.
async function Latest() {
  if (await isDemoMode()) return <DemoLatest />;
  const s = await getSession();
  if (!s) redirect("/login?next=/orders/latest");
  const sb = await createClient();
  const { data } = await sb.from("orders").select("id").eq("user_id", s.user.id).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (data) redirect(`/orders/${data.id}`);
  return (
    <Card data-tour="tracker" className="p-8 text-center">
      <p className="font-display text-2xl font-extrabold">No orders yet</p>
      <p className="mt-1 text-ink/60">Place an order and it will appear here, tracked live.</p>
      <ButtonLink href="/menu" className="mt-4">Start an order</ButtonLink>
    </Card>
  );
}

export default function Page() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-card bg-cream" />}><Latest /></Suspense>
    </div>
  );
}
