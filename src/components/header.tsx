import Link from "next/link";
import { Suspense } from "react";
import { ShoppingBag, UserRound } from "lucide-react";
import { getSession } from "@/lib/auth";
import Wordmark from "./wordmark";
import { CartBadge } from "./cart/cart-provider";
import { isDemoMode } from "@/lib/demo";
import DemoPoints from "./demo/demo-points";

const nav: { href: string; label: string; wide?: boolean }[] = [
  { href: "/menu", label: "Menu" },
  { href: "/rewards", label: "Rewards" },
  { href: "/stores", label: "Stores", wide: true },
];

const linkCls = "rounded-pill px-3 py-2 font-display text-sm font-bold hover:bg-cream";

async function AuthLink() {
  if (await isDemoMode())
    return (
      <>
        <Link href="/crew" className={`${linkCls} hidden bg-ink text-white hover:bg-ink/80 sm:inline-flex`}>Staff</Link>
        <DemoPoints />
        <Link href="/account" aria-label="My account" className="rounded-full p-2 hover:bg-cream"><UserRound className="size-5" /></Link>
      </>
    );
  const s = await getSession();
  const staff = s?.profile?.role === "crew" || s?.profile?.role === "manager";
  return s ? (
    <>
      {staff && <Link href="/crew" className={`${linkCls} hidden bg-ink text-white hover:bg-ink/80 sm:inline-flex`}>Staff</Link>}
      <Link href="/account" aria-label="My account" className="rounded-full p-2 hover:bg-cream"><UserRound className="size-5" /></Link>
    </>
  ) : (
    <Link href="/login" className={linkCls}>Log in</Link>
  );
}

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-black/5 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" aria-label="Home"><Wordmark /></Link>
        <nav className="flex items-center gap-1 sm:gap-3">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={`${linkCls} ${n.wide ? "hidden sm:inline-flex" : ""}`}>
              {n.label}
            </Link>
          ))}
          <Suspense fallback={<Link href="/login" className={linkCls}>Log in</Link>}>
            <AuthLink />
          </Suspense>
          <Link
            href="/cart"
            id="cart-icon"
            data-tour="cart"
            aria-label="Cart"
            className="relative rounded-full bg-brand p-2.5 text-white shadow-md shadow-brand/30 transition hover:bg-brand-dark"
          >
            <ShoppingBag className="size-5" />
            <CartBadge />
          </Link>
        </nav>
      </div>
    </header>
  );
}
