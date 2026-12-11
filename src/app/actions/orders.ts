"use server";
import { createClient } from "@/lib/supabase/server";
import { getOrder } from "@/lib/data";

type Item = { slug: string; qty: number; extras: string[] };

// place_order() re-prices everything from menu_items and decrements stock (shared with WhatsApp).
export async function placeOrder(storeId: string, items: Item[], pickupMins: number): Promise<{ id?: string; error?: string }> {
  if (!items.length) return { error: "Your cart is empty" };
  const sb = await createClient();
  const pickup = new Date(Date.now() + Math.max(10, pickupMins) * 60_000).toISOString();
  const { data, error } = await sb.rpc("place_order", {
    p_store_id: storeId,
    p_items: items.map(({ slug, qty, extras }) => ({ slug, qty, extras })),
    p_pickup_time: pickup,
  });
  return error ? { error: error.message } : { id: data as string };
}

// Polling fallback for the tracker (guests can't receive Realtime through RLS).
export async function orderStatus(id: string) {
  return (await getOrder(id))?.status ?? null;
}
