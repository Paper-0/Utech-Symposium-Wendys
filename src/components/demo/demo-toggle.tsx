"use client";
import { MonitorPlay } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { DEMO_COOKIE } from "@/lib/demo-cookie";

/** Sets or clears the demo cookie. Server pages read it to show sample data with no login. */
export function setDemoCookie(on: boolean) {
  document.cookie = `${DEMO_COOKIE}=${on ? "1" : ""}; path=/; max-age=${on ? 60 * 60 * 24 * 30 : 0}; samesite=lax`;
}

/** Fixed switch at the bottom centre of every page (clear of the chat bubble): turns demo mode (every feature, no login) on or off. */
export default function DemoToggle({ on }: { on: boolean }) {
  const router = useRouter();
  const path = usePathname();
  const [optimistic, setOptimistic] = useState(on);
  const [pending, start] = useTransition();
  const checked = pending ? optimistic : on;
  if (path.startsWith("/present")) return null; // speaker-notes window

  const flip = () => {
    const next = !on;
    setOptimistic(next);
    setDemoCookie(next);
    if (!next) sessionStorage.removeItem("wj-tour");
    start(() => {
      if (!next && (path.startsWith("/crew") || path.startsWith("/manager"))) router.push("/");
      router.refresh();
    });
  };

  return (
    <div data-tour="demo-toggle" className="hide-when-presenting fixed bottom-5 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-3 rounded-pill bg-ink py-2 pl-4 pr-2 text-white shadow-xl ring-1 ring-white/10">
      <MonitorPlay className="size-4 text-accent" />
      <span className="font-display text-sm font-bold">Demo mode</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label="Demo mode: try every feature without logging in"
        onClick={flip}
        disabled={pending}
        className={`relative h-7 w-12 rounded-full transition-colors ${checked ? "bg-green-500" : "bg-white/25"}`}
      >
        <span className={`absolute top-0.5 size-6 rounded-full bg-white shadow transition-all ${checked ? "left-[1.375rem]" : "left-0.5"}`} />
      </button>
    </div>
  );
}
