import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Settings2, LogOut, Gift } from "lucide-react";
import { getSession } from "@/lib/auth";
import { logOut } from "@/app/actions/auth";
import { Badge, ButtonLink, Card, Button } from "@/components/ui/basic";
import { ProfileForm } from "@/components/account-forms";
import { isDemoMode } from "@/lib/demo";
import DemoAccount from "@/components/demo/demo-account";

export const metadata = { title: "My account" };

async function Account() {
  if (await isDemoMode()) return <DemoAccount />;
  const s = await getSession();
  if (!s?.profile) redirect("/login");
  const p = s.profile;
  return (
    <>
      <h1 className="font-display text-4xl font-extrabold">Hey, {p.full_name?.split(" ")[0] ?? "friend"}!</h1>
      <p className="mt-1 text-ink/60">{s.user.email}</p>
      <Card className="mt-6 flex items-center justify-between bg-brand p-5 text-white">
        <div>
          <p className="text-sm text-white/80">Points</p>
          <p className="font-display text-4xl font-extrabold">{p.points.toLocaleString()}</p>
        </div>
        <Badge tone="yellow" className="text-sm capitalize">{p.tier} member</Badge>
      </Card>
      <div className="mt-4 flex flex-wrap gap-3">
        <ButtonLink href="/rewards"><Gift className="size-4" /> Rewards</ButtonLink>
        <ButtonLink href="/account/preferences" variant="secondary"><Settings2 className="size-4" /> Preferences</ButtonLink>
        <form action={logOut}>
          <Button variant="ghost" type="submit"><LogOut className="size-4" /> Log out</Button>
        </form>
      </div>
      <Card className="mt-6 p-6">
        <h2 className="mb-4 font-display text-xl font-bold">Your details</h2>
        <ProfileForm profile={p} />
        {p.birthday && <p className="mt-4 text-sm text-ink/60">Birthday: {p.birthday} 🎂 (locked, so birthday treats stay fair)</p>}
      </Card>
    </>
  );
}

export default function Page() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-card bg-cream" />}>
        <Account />
      </Suspense>
    </div>
  );
}
