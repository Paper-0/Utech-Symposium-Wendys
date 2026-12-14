import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getSession, isStaffRole } from "@/lib/auth";
import StaffNav from "./staff-nav";
import { isDemoMode } from "@/lib/demo";

// Page-level gate for /crew (crew+manager) and /manager (manager). RLS still protects the data itself.
export default async function StaffGate({ children, need, next }: { children: ReactNode; need: "staff" | "manager"; next: string }) {
  if (await isDemoMode()) // demo mode: open to everyone, with sample data
    return (
      <>
        <StaffNav name="Demo manager" isManager />
        {children}
      </>
    );
  const s = await getSession();
  if (!s) redirect(`/login?next=${next}`);
  const role = s.profile?.role;
  const ok = need === "manager" ? role === "manager" : isStaffRole(role);
  if (!ok)
    return (
      <div className="grid flex-1 place-items-center p-10 text-center text-white">
        <div>
          <p className="font-display text-3xl font-extrabold">Staff only</p>
          <p className="mt-2 text-white/60">Your account needs the {need === "manager" ? "manager" : "crew or manager"} role.</p>
          <Link href="/" className="mt-6 inline-block rounded-pill bg-brand px-6 py-3 font-bold">Back to the site</Link>
        </div>
      </div>
    );
  return (
    <>
      <StaffNav name={s.profile?.full_name ?? ""} isManager={role === "manager"} />
      {children}
    </>
  );
}
