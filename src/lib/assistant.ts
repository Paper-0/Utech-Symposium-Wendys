import "server-only";
import { createClient } from "@supabase/supabase-js";
import { askAI, type AIMessage } from "./ai";
import type { Deal, MenuItem, Store } from "./types";

// Shared by the website chatbot (Phase 5) and the WhatsApp bot (Phase 6).
// Live data every call (no cache) so sold-out toggles reach the bots immediately.

const anon = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false },
  });

export type ShopContext = { items: MenuItem[]; deals: Deal[]; stores: Store[]; text: string };

export async function getShopContext(): Promise<ShopContext> {
  const sb = anon();
  const now = new Date().toISOString();
  const [{ data: menu }, { data: deals }, { data: stores }] = await Promise.all([
    sb.from("menu_items").select("*").eq("is_available", true).gt("stock", 0).order("category"),
    sb.from("deals").select("*").eq("is_active", true).lte("starts_at", now).or(`ends_at.is.null,ends_at.gt.${now}`),
    sb.from("stores").select("*").order("parish"),
  ]);
  const items = (menu ?? []) as MenuItem[];
  const text = [
    "MENU (slug | name | price | calories | allergens):",
    ...items.map((m) =>
      `${m.slug} | ${m.name}${m.category === "extras" ? " (add-on)" : ""} | J$${m.price_jmd} | ${m.calories} | ${m.allergens.join(",") || "none"}`),
    "DEALS (members redeem in the Rewards page):",
    ...((deals ?? []) as Deal[]).map((d) =>
      `- ${d.title}: ${d.description ?? ""}${d.min_tier !== "bronze" ? ` [${d.min_tier} members only]` : ""}${d.birthday_only ? " [birthday month only]" : ""}`),
    "STORES (pickup only, no delivery):",
    ...((stores ?? []) as Store[]).map((s) => `- ${s.name}, ${s.parish}: ${s.hours ?? "hours unknown"}`),
  ].join("\n");
  return { items, deals: (deals ?? []) as Deal[], stores: (stores ?? []) as Store[], text };
}

export function systemPrompt(ctx: ShopContext, opts: { allergens?: string[]; channel: "web" | "whatsapp"; extra?: string }) {
  return [
    `You are the friendly ordering assistant for Wendy's Jamaica (a student concept demo) on ${opts.channel === "web" ? "the website" : "WhatsApp"}.`,
    "Reply in under 80 words: warm, clear English, a light Jamaican touch is fine.",
    "Only help with this menu, deals, stores, ordering and allergens. Politely decline anything else.",
    "Use ONLY the data below. If the answer is not in it (e.g. delivery, ingredients beyond allergens), say you don't know.",
    "Prices are Jamaican dollars. For budget requests, add up prices exactly, stay under budget and show the total.",
    opts.allergens?.length
      ? `This customer avoids: ${opts.allergens.join(", ")}. Never recommend items containing these; warn them if they ask about one.`
      : "",
    opts.extra ?? "",
    "",
    ctx.text,
  ].filter(Boolean).join("\n");
}

export type BotItem = { slug: string; name: string; price_jmd: number; calories: number; qty: number };
const REPLY_SCHEMA = {
  type: "OBJECT",
  properties: {
    reply: { type: "STRING" },
    items: { type: "ARRAY", items: { type: "STRING" }, description: "slugs of recommended MENU items; repeat a slug once per unit" },
  },
  required: ["reply", "items"],
};

/** Website bot: answer + recommended items (validated against live stock and the user's allergens). */
export async function shopAssistant(history: AIMessage[], allergens: string[] = []): Promise<{ reply: string; items: BotItem[] }> {
  const ctx = await getShopContext();
  const raw = await askAI({ system: systemPrompt(ctx, { allergens, channel: "web" }), messages: history, schema: REPLY_SCHEMA });
  let out: { reply?: string; items?: string[] } = {};
  try { out = JSON.parse(raw); } catch { out = { reply: raw, items: [] }; }

  // Never trust model output: only real, in-stock, allergen-safe items become buttons.
  // Repeated slugs mean quantity ("3 burgers" → 3× the slug).
  const qty = new Map<string, number>();
  for (const slug of out.items ?? []) qty.set(slug, Math.min(10, (qty.get(slug) ?? 0) + 1));
  const items = [...qty.entries()]
    .map(([slug, n]) => ({ m: ctx.items.find((x) => x.slug === slug), n }))
    .filter((x): x is { m: MenuItem; n: number } => !!x.m && !x.m.allergens.some((a) => allergens.includes(a)))
    .slice(0, 6)
    .map(({ m, n }) => ({ slug: m.slug, name: m.name, price_jmd: m.price_jmd, calories: m.calories, qty: n }));
  return { reply: (out.reply ?? "").trim() || "Sorry, I didn't catch that. Try asking about the menu or deals!", items };
}
