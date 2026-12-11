import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import StaffGate from "@/components/staff/staff-gate";

export const metadata: Metadata = {
  title: "Crew · Wendy's Jamaica (concept)",
  manifest: "/crew.webmanifest",
  appleWebApp: { capable: true, title: "Crew", statusBarStyle: "black-translucent" },
};
export const viewport: Viewport = { themeColor: "#1d1917" };

export default function CrewLayout({ children }: LayoutProps<"/crew">) {
  return (
    <div className="flex min-h-screen flex-1 flex-col bg-stone-900 text-white">
      <Suspense fallback={<div className="h-16 bg-stone-950" />}>
        <StaffGate need="staff" next="/crew">{children}</StaffGate>
      </Suspense>
    </div>
  );
}
