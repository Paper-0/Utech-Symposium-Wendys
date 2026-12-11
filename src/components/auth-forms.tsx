"use client";
import Link from "next/link";
import { useActionState } from "react";
import { logIn, signUp } from "@/app/actions/auth";
import { PARISHES } from "@/lib/types";
import { Field, Input, Status, Submit, inputCls } from "./ui/form";
import { Card } from "./ui/basic";
import TryDemo from "./demo/try-demo";

function Shell({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <h1 className="font-display text-4xl font-extrabold">{title}</h1>
      <p className="mt-1 text-ink/70">{sub}</p>
      <Card className="mt-6 p-6">{children}</Card>
    </div>
  );
}

const DEMO_ERR: Record<string, string> = {
  missing: "Demo isn't set up yet: add DEMO_EMAIL and DEMO_PASSWORD to the environment.",
  failed: "Couldn't sign in to the demo account. Check DEMO_EMAIL / DEMO_PASSWORD and that demo.sql has run.",
};

export function LoginForm({ next = "", demo = "" }: { next?: string; demo?: string }) {
  const [state, action] = useActionState(logIn, undefined);
  return (
    <Shell title="Welcome back!" sub="Log in to see your points and deals.">
      <form action={action} className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <Field label="Email"><Input name="email" type="email" required autoComplete="email" /></Field>
        <Field label="Password"><Input name="password" type="password" required autoComplete="current-password" /></Field>
        <Status state={state} />
        <Submit className="w-full">Log in</Submit>
      </form>
      <div className="mt-5 flex flex-col items-center gap-2 border-t border-black/5 pt-5">
        <p className="text-sm text-ink/60">Judges & guests: skip sign-up</p>
        <TryDemo className="w-full bg-ink text-white hover:bg-black" />
        {DEMO_ERR[demo] && <p role="alert" className="text-center text-xs font-bold text-brand">{DEMO_ERR[demo]}</p>}
      </div>
      <p className="mt-4 text-center text-sm">
        New here? <Link href="/signup" className="font-bold text-brand">Join and earn points</Link>
      </p>
    </Shell>
  );
}

export function SignupForm() {
  const [state, action] = useActionState(signUp, undefined);
  return (
    <Shell title="Join the fam" sub="Earn points, get birthday treats and deals made for you.">
      <form action={action} className="space-y-4">
        <Field label="Full name"><Input name="full_name" required autoComplete="name" /></Field>
        <Field label="Email"><Input name="email" type="email" required autoComplete="email" /></Field>
        <Field label="Password"><Input name="password" type="password" required minLength={6} autoComplete="new-password" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Birthday"><Input name="birthday" type="date" required /></Field>
          <Field label="Parish">
            <select name="parish" required className={inputCls} defaultValue="">
              <option value="" disabled>Choose...</option>
              {PARISHES.map((p) => <option key={p}>{p}</option>)}
            </select>
          </Field>
        </div>
        <Status state={state} />
        <Submit className="w-full">Create account</Submit>
      </form>
      <p className="mt-4 text-center text-sm">
        Already a member? <Link href="/login" className="font-bold text-brand">Log in</Link>
      </p>
    </Shell>
  );
}
