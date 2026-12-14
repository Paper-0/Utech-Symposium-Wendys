"use client";
import { PlayCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { setDemoCookie } from "./demo-toggle";

/** Turns demo mode on (no login) and starts the guided tour from the home page. */
export default function TryDemo({ className = "bg-accent text-ink hover:brightness-95" }: { className?: string }) {
  const router = useRouter();
  const go = () => {
    setDemoCookie(true);
    sessionStorage.setItem("wj-tour", JSON.stringify({ active: true, idx: 0, present: false })); // picked up when the demo bar mounts
    window.dispatchEvent(new Event("wj-tour-start")); // ...or straight away if it is already showing
    router.push("/");
    router.refresh();
  };
  return (
    <button type="button" onClick={go} data-tour="try-demo"
      className={`inline-flex items-center justify-center gap-2 rounded-pill px-5 py-2.5 font-display font-bold transition active:scale-95 ${className}`}>
      <PlayCircle className="size-5" /> Try the demo
    </button>
  );
}
