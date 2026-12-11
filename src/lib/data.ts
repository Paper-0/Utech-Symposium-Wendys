import { createClient, hasSupabase } from "@/lib/supabase/server";
import type { Deal, LedgerRow, MenuItem, Order, Redemption, Store } from "@/lib/types";
import { SAMPLE_DEALS, SAMPLE_MENU, SAMPLE_STORES } from "@/lib/sample-data";

// Public pages fall back to the sample seed data until the database is set up (demo safety net).

export async function getMenu(): Promise<MenuItem[]> {
  const sample = [...SAMPLE_MENU].sort((a, b) => b.price_jmd - a.price_jmd);
  if (!hasSupabase()) return sample;
  const sb = await createClient();
  const { data } = await sb.from("menu_items").select("*").order("price_jmd", { ascending: false });
  return (data as MenuItem[])?.length ? (data as MenuItem[]) : sample;
}

// Public deals for the home strip (not birthday / tier-locked)
export async function getFeaturedDeals(): Promise<Deal[]> {
  const sample = SAMPLE_DEALS.filter((d) => !d.birthday_only && d.min_tier === "bronze");
  if (!hasSupabase()) return sample;
  const sb = await createClient();
  const { data } = await sb
    .from("deals")
    .select("*")
    .eq("is_active", true)
    .eq("birthday_only", false)
    .eq("min_tier", "bronze")
    .limit(6);
  return (data as Deal[])?.length ? (data as Deal[]) : sample;
}

export async function getStores(): Promise<Store[]> {
  if (!hasSupabase()) return SAMPLE_STORES;
  const sb = await createClient();
  const { data } = await sb.from("stores").select("*").order("parish");
  return (data as Store[])?.length ? (data as Store[]) : SAMPLE_STORES;
}

// ---- Phase 3: loyalty (call inside <Suspense>, reads cookies) ----
export async function getMyDeals(): Promise<Deal[]> {
  if (!hasSupabase()) return [];
  const sb = await createClient();
  const { data } = await sb.rpc("get_my_deals");
  return (data as Deal[]) ?? [];
}

export async function getPointsHistory(): Promise<LedgerRow[]> {
  if (!hasSupabase()) return [];
  const sb = await createClient();
  const { data } = await sb.from("points_ledger").select("id, delta, reason, created_at").order("created_at", { ascending: false }).limit(20);
  return (data as LedgerRow[]) ?? [];
}

export async function getMyRedemptions(): Promise<Redemption[]> {
  if (!hasSupabase()) return [];
  const sb = await createClient();
  const { data } = await sb.from("deal_redemptions").select("id, code, redeemed_at, deals(title)").order("redeemed_at", { ascending: false });
  return ((data ?? []) as unknown as { id: string; code: string; redeemed_at: string; deals: { title: string } | null }[]).map((r) => ({
    id: r.id, code: r.code, redeemed_at: r.redeemed_at, title: r.deals?.title ?? "Deal",
  }));
}

// ---- Phase 4: orders ----
// Signed-in owners/staff read via RLS. Guest (WhatsApp) orders fall back to the admin client:
// the order UUID in the tracker link acts as the access key.
export async function getOrder(id: string): Promise<Order | null> {
  if (!hasSupabase() || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  const sel = "*, stores(name, address)";
  const sb = await createClient();
  const { data } = await sb.from("orders").select(sel).eq("id", id).maybeSingle();
  if (data) return data as Order;
  if (!process.env.SUPABASE_SECRET_KEY) return null;
  const { createAdminClient } = await import("@/lib/supabase/admin");
  const { data: guest } = await createAdminClient().from("orders").select(sel).eq("id", id).maybeSingle();
  return (guest as Order) ?? null;
}

// ---- Phase 7: crew ----
/** Open orders + anything from the last 24 h (staff RLS). */
export async function getKitchenOrders(): Promise<Order[]> {
  if (!hasSupabase()) return [];
  const sb = await createClient();
  const since = new Date(Date.now() - 24 * 3600_000).toISOString();
  const { data } = await sb.from("orders").select("*")
    .or(`status.neq.collected,created_at.gte.${since}`)
    .order("created_at", { ascending: true }).limit(200);
  return (data as Order[]) ?? [];
}
