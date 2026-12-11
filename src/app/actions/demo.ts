"use server";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// One-tap entry: signs in with the demo account from env (DEMO_EMAIL / DEMO_PASSWORD).
export async function demoLogin() {
  const email = process.env.DEMO_EMAIL, password = process.env.DEMO_PASSWORD;
  if (!email || !password) redirect("/login?demo=missing");
  const sb = await createClient();
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) redirect("/login?demo=failed");
  redirect("/");
}

export async function resetDemo(): Promise<{ error?: string }> {
  const sb = await createClient();
  const { error } = await sb.rpc("reset_demo");
  if (error) return { error: error.message };
  refresh();
  return {};
}

export async function demoAdvance(orderId: string): Promise<string | null> {
  const sb = await createClient();
  const { data, error } = await sb.rpc("demo_advance_order", { p_order_id: orderId });
  return error ? null : (data as string);
}
