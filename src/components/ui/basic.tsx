import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";
const variants: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-brand-dark shadow-md shadow-brand/25",
  secondary: "bg-white text-brand ring-2 ring-brand hover:bg-cream",
  ghost: "text-ink hover:bg-black/5",
};
const base =
  "inline-flex items-center justify-center gap-2 rounded-pill px-5 py-2.5 font-display font-bold transition active:scale-95 disabled:opacity-50 disabled:pointer-events-none";

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return <button className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`rounded-card bg-white shadow-sm ring-1 ring-black/5 ${className}`} {...props} />;
}

const tones = {
  red: "bg-brand text-white",
  yellow: "bg-accent text-ink",
  gray: "bg-black/5 text-ink/70",
  dark: "bg-ink text-white",
};
export function Badge({ tone = "gray", children, className = "" }: { tone?: keyof typeof tones; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-pill px-2.5 py-0.5 text-xs font-bold ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}
