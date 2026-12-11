"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChefHat, LayoutDashboard, Package, Store } from "lucide-react";
import { useEffect } from "react";

export default function StaffNav({ name, isManager }: { name: string; isManager: boolean }) {
  const path = usePathname();
  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/crew-sw.js", { scope: "/crew" }).catch(() => {});
  }, []);
  const tabs = [
    { href: "/crew", label: "Kitchen", Icon: ChefHat, tour: "nav-kitchen" },
    { href: "/crew/stock", label: "Stock", Icon: Package, tour: "nav-stock" },
    ...(isManager ? [{ href: "/manager", label: "Dashboard", Icon: LayoutDashboard, tour: "nav-manager" }] : []),
  ];
  return (
    <nav className="flex items-center gap-2 border-b border-white/10 bg-stone-950 px-4 py-3 text-white">
      <span className="mr-3 font-display text-xl font-extrabold">Wendy&apos;s <span className="text-brand">Crew</span></span>
      {tabs.map(({ href, label, Icon, tour }) => {
        const on = path === href;
        return (
          <Link key={href} href={href} data-tour={tour}
            className={`flex min-h-12 items-center gap-2 rounded-xl px-4 font-display text-base font-bold transition ${on ? "bg-brand" : "bg-white/5 hover:bg-white/10"}`}>
            <Icon className="size-5" /> {label}
          </Link>
        );
      })}
      <span className="ml-auto hidden text-sm text-white/60 sm:inline">{name}</span>
      <Link href="/" className="flex min-h-12 items-center gap-2 rounded-xl bg-white/5 px-4 text-sm font-bold hover:bg-white/10"><Store className="size-4" /> Site</Link>
    </nav>
  );
}
