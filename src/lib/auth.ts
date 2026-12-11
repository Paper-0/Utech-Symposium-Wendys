import { cache } from "react";
import { createClient, hasSupabase } from "@/lib/supabase/server";
import type { Preferences, Profile } from "@/lib/types";

// Current user + profile, memoised per request. Call inside <Suspense> (reads cookies).
export const getSession = cache(async () => {
  if (!hasSupabase()) return null;
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data } = await sb.from("profiles").select("*").eq("id", user.id).single();
  return { user, profile: data as Profile | null };
});

export const getPreferences = cache(async (): Promise<Preferences | null> => {
  const s = await getSession();
  if (!s) return null;
  const sb = await createClient();
  const { data } = await sb.from("preferences").select("*").eq("user_id", s.user.id).single();
  return data as Preferences | null;
});

export const isStaffRole = (r?: string | null) => r === "crew" || r === "manager";
