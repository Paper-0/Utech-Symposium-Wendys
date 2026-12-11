import "server-only";
import { createClient } from "@supabase/supabase-js";

// Bypasses RLS. Server-only work: WhatsApp webhook, chat logging, guest orders.
export function createAdminClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
