"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth";

export type FormState = { error?: string; message?: string } | undefined;
const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function signUp(_: FormState, fd: FormData): Promise<FormState> {
  const sb = await createClient();
  const { data, error } = await sb.auth.signUp({
    email: s(fd, "email"),
    password: s(fd, "password"),
    options: { data: { full_name: s(fd, "full_name"), birthday: s(fd, "birthday"), parish: s(fd, "parish") } },
  });
  if (error) return { error: error.message };
  if (!data.session) return { message: "Almost there! Check your email to confirm, then log in." };
  redirect("/account/preferences");
}

export async function logIn(_: FormState, fd: FormData): Promise<FormState> {
  const sb = await createClient();
  const { error } = await sb.auth.signInWithPassword({ email: s(fd, "email"), password: s(fd, "password") });
  if (error) return { error: error.message };
  const next = s(fd, "next");
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/account");
}

export async function logOut() {
  const sb = await createClient();
  await sb.auth.signOut();
  redirect("/");
}

export async function updateProfile(_: FormState, fd: FormData): Promise<FormState> {
  const session = await getSession();
  if (!session) return { error: "Please log in." };
  const sb = await createClient();
  const { error } = await sb
    .from("profiles")
    .update({ full_name: s(fd, "full_name"), phone: s(fd, "phone") || null, parish: s(fd, "parish") })
    .eq("id", session.user.id);
  return error ? { error: error.message } : { message: "Saved!" };
}

export async function savePreferences(_: FormState, fd: FormData): Promise<FormState> {
  const session = await getSession();
  if (!session) return { error: "Please log in." };
  const sb = await createClient();
  const { error } = await sb.from("preferences").upsert({
    user_id: session.user.id,
    favourite_categories: fd.getAll("favourite_categories").map(String),
    allergens: fd.getAll("allergens").map(String),
    preferred_store_id: s(fd, "preferred_store_id") || null,
    deal_alerts: fd.get("deal_alerts") === "on",
  });
  return error ? { error: error.message } : { message: "Preferences saved! Your menu and deals now fit you." };
}
