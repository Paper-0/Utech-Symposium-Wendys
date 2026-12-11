import { Suspense } from "react";
import StaffGate from "@/components/staff/staff-gate";

export const metadata = { title: "Manager dashboard · Wendy's Jamaica (concept)" };

export default function ManagerLayout({ children }: LayoutProps<"/manager">) {
  return (
    <div className="flex min-h-screen flex-1 flex-col bg-stone-900">
      <Suspense fallback={<div className="h-16 bg-stone-950" />}>
        <StaffGate need="manager" next="/manager">
          <div className="flex-1 bg-stone-50 text-ink">{children}</div>
        </StaffGate>
      </Suspense>
    </div>
  );
}
