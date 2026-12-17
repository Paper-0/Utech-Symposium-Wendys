"use client";
import { Presentation } from "lucide-react";
import { useRouter } from "next/navigation";
import { DEMO_COOKIE } from "@/lib/demo-cookie";
import { setDemoCookie } from "./demo-toggle";
import { TOUR_KEY, openNotesWindow } from "./present-sync";

/** Small footer button: turns demo mode on (if needed), starts the presentation and opens the speaker-notes window. */
export default function PresenterButton() {
  const router = useRouter();
  const startPresenting = () => {
    openNotesWindow(); // inside the click, so popup blockers allow it
    if (document.cookie.split("; ").includes(`${DEMO_COOKIE}=1`)) {
      window.dispatchEvent(new CustomEvent("wj-present-start"));
    } else {
      sessionStorage.setItem(TOUR_KEY, JSON.stringify({ active: true, idx: 0, mode: "present", startedAt: Date.now() }));
      setDemoCookie(true);
      router.refresh();
    }
  };
  return (
    <button type="button" onClick={startPresenting} title="Slides + live demo + speaker notes in a second window"
      className="inline-flex items-center gap-1.5 rounded-pill bg-white/10 px-3 py-1 text-xs font-bold text-white/90 ring-1 ring-white/25 transition hover:bg-white/20">
      <Presentation className="size-3.5" /> Presenter mode
    </button>
  );
}
