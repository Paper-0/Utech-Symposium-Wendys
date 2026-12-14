"use server";
import { createClient } from "@/lib/supabase/server";

// Database demo account only (is_demo profile): the tracker asks the "kitchen" to move the order along.
// The no-login demo (bottom "Demo mode" switch) runs in the browser instead: see lib/demo-store.ts.
export async function demoAdvance(orderId: string): Promise<string | null> {
  const sb = await createClient();
  const { data, error } = await sb.rpc("demo_advance_order", { p_order_id: orderId });
  return error ? null : (data as string);
}
