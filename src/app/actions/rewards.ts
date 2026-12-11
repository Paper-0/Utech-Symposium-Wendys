"use server";
import { createClient } from "@/lib/supabase/server";

type Result<T> = { data?: T; error?: string };

// Points are awarded inside daily_spin() (security definer): the client never writes points.
export async function spinWheel(): Promise<Result<number>> {
  const sb = await createClient();
  const { data, error } = await sb.rpc("daily_spin");
  return error ? { error: error.message } : { data: data as number };
}

export async function redeemDeal(dealId: string): Promise<Result<string>> {
  const sb = await createClient();
  const { data, error } = await sb.rpc("redeem_deal", { p_deal_id: dealId });
  return error ? { error: error.message } : { data: data as string };
}
