"use client";
import { useFormStatus } from "react-dom";
import { PlayCircle } from "lucide-react";
import { demoLogin } from "@/app/actions/demo";

function Btn({ className }: { className: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}
      className={`inline-flex items-center justify-center gap-2 rounded-pill px-5 py-2.5 font-display font-bold transition active:scale-95 disabled:opacity-60 ${className}`}>
      <PlayCircle className="size-5" /> {pending ? "Opening demo…" : "Try the demo"}
    </button>
  );
}

/** One-tap sign-in to the demo account (server action uses DEMO_EMAIL / DEMO_PASSWORD). */
export default function TryDemo({ className = "bg-accent text-ink hover:brightness-95" }: { className?: string }) {
  return (
    <form action={demoLogin} data-tour="try-demo">
      <Btn className={className} />
    </form>
  );
}
