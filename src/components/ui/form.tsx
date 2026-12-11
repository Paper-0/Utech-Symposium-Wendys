"use client";
import { useFormStatus } from "react-dom";
import type { ComponentProps, ReactNode } from "react";
import { Button } from "./basic";
import type { FormState } from "@/app/actions/auth";

export const inputCls =
  "w-full rounded-xl bg-cream px-4 py-2.5 outline-none ring-brand transition focus:ring-2";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-bold text-ink/70">{label}</span>
      {children}
    </label>
  );
}

export const Input = (p: ComponentProps<"input">) => <input className={inputCls} {...p} />;

/** Checkbox styled as a pill. Submits `name=value` when on. */
export function Chip({ name, value, label, defaultChecked }: { name: string; value: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="cursor-pointer">
      <input type="checkbox" name={name} value={value} defaultChecked={defaultChecked} className="peer sr-only" />
      <span className="inline-block rounded-pill px-3 py-1.5 text-sm font-semibold capitalize ring-1 ring-black/15 transition peer-checked:bg-brand peer-checked:text-white peer-checked:ring-brand peer-focus-visible:ring-2">
        {label}
      </span>
    </label>
  );
}

export function Submit({ children, className = "" }: { children: ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className={className}>
      {pending ? "One sec..." : children}
    </Button>
  );
}

export function Status({ state }: { state: FormState }) {
  if (!state) return null;
  return (
    <p role="status" className={`rounded-xl px-4 py-2 text-sm font-semibold ${state.error ? "bg-brand/10 text-brand" : "bg-green-100 text-green-800"}`}>
      {state.error ?? state.message}
    </p>
  );
}
