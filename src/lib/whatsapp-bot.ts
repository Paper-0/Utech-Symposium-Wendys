import "server-only";
import { createAdminClient } from "./supabase/admin";
import { askAI, type AIMessage } from "./ai";
import { getShopContext, systemPrompt, type ShopContext } from "./assistant";
import { sendWhatsApp, siteUrl } from "./whatsapp";
import { CATEGORIES, jmd, ORDER_STEPS, type Order } from "./types";

const ORDER_RULES = `You can take PICKUP orders (pay at the counter). An order needs: items with quantities (MENU slugs only; add-ons go in an item's "extras"), a pickup store from STORES, and the customer's name.
Ask for anything missing. Before placing, list the items, the total and the store, and ask them to reply YES to confirm.
Set action to "place_order" ONLY when the customer's latest message confirms that summary; otherwise action is "none". Never say an order is placed yourself; the system confirms it. Never show slugs to the customer; use item names.
WhatsApp style: plain text, *bold* sparingly, short lines. Tip: customers can type "menu", "deals" or "status".`;

const SCHEMA = {
  type: "OBJECT",
  properties: {
    reply: { type: "STRING" },
    action: { type: "STRING", enum: ["none", "place_order"] },
    order: {
      type: "OBJECT",
      properties: {
        store: { type: "STRING" },
        name: { type: "STRING" },
        pickup_minutes: { type: "INTEGER" },
        items: {
          type: "ARRAY",
          items: { type: "OBJECT", properties: { slug: { type: "STRING" }, qty: { type: "INTEGER" }, extras: { type: "ARRAY", items: { type: "STRING" } } }, required: ["slug", "qty"] },
        },
      },
    },
  },
  required: ["reply", "action"],
};
type AIOrder = { store?: string; name?: string; pickup_minutes?: number; items?: { slug: string; qty: number; extras?: string[] }[] };

const statusLabel = (s: string) => ORDER_STEPS.find((x) => x.id === s)?.label ?? s;
const pickupTime = (iso: string | null) =>
  iso ? new Date(iso).toLocaleTimeString("en-JM", { hour: "numeric", minute: "2-digit", timeZone: "America/Jamaica" }) : "soon";

function menuText(ctx: ShopContext) {
  const parts = CATEGORIES.map((c) => {
    const list = ctx.items.filter((m) => m.category === c.id);
    return list.length ? `*${c.label}*\n${list.map((m) => `• ${m.name}: ${jmd(m.price_jmd)}`).join("\n")}` : "";
  }).filter(Boolean);
  return `🍔 *JamWendy Burgers menu* (sold-out items hidden)\n\n${parts.join("\n\n")}\n\nTell me what you'd like and which store, and I'll set up a pickup order.`;
}

function dealsText(ctx: ShopContext) {
  if (!ctx.deals.length) return "No deals running right now. Check back soon!";
  return `🔥 *Deals*\n${ctx.deals.map((d) => `• *${d.title}*: ${d.description ?? ""}${d.min_tier !== "bronze" ? ` (${d.min_tier} members)` : ""}${d.birthday_only ? " (birthday month)" : ""}`).join("\n")}\n\nMembers redeem deals in the Rewards page: ${siteUrl()}/rewards`;
}

async function statusText(phone: string) {
  const { data } = await createAdminClient()
    .from("orders").select("id, order_no, status, pickup_time, stores(name)")
    .eq("customer_phone", phone).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (!data) return "I can't find an order from this number yet. Type *menu* to start one!";
  const o = data as unknown as Order;
  return `Order #${o.order_no}: *${statusLabel(o.status)}*\nPickup at ${o.stores?.name ?? "your store"} around ${pickupTime(o.pickup_time)}.\nTrack it live: ${siteUrl()}/orders/${o.id}`;
}

async function placeOrder(ctx: ShopContext, phone: string, waName: string, o: AIOrder): Promise<string> {
  const q = (o.store ?? "").toLowerCase().trim();
  const store = ctx.stores.find((s) => q && (s.name.toLowerCase().includes(q) || q.includes(s.name.toLowerCase()) || q.includes(s.parish.toLowerCase())));
  if (!store) return `Which store would you like to pick up from? ${ctx.stores.map((s) => s.name).join(", ")}`;
  const items = (o.items ?? []).filter((i) => ctx.items.some((m) => m.slug === i.slug)).map((i) => ({ slug: i.slug, qty: i.qty || 1, extras: i.extras ?? [] }));
  if (!items.length) return "I couldn't match those items to the menu. Could you tell me again what you'd like?";

  const mins = Math.min(120, Math.max(15, o.pickup_minutes ?? 15));
  // Same pricing + stock logic as web checkout (create_order_internal), channel 'whatsapp'
  const { data, error } = await createAdminClient().rpc("create_order_internal", {
    p_user_id: null, p_channel: "whatsapp", p_name: o.name || waName || "WhatsApp customer", p_phone: phone,
    p_store_id: store.id, p_items: items, p_pickup_time: new Date(Date.now() + mins * 60_000).toISOString(),
  });
  if (error) return `Sorry, ${error.message}. Would you like something else instead?`;
  const order = data as Order;
  return [
    `✅ *Order #${order.order_no} confirmed!*`,
    ...order.items.map((l) => `${l.qty}× ${l.name}${l.extras.length ? ` (+ ${l.extras.join(", ")})` : ""}`),
    `*Total: ${jmd(order.total_jmd)}* (pay at the counter)`,
    `Pickup: ${store.name} around ${pickupTime(order.pickup_time)}`,
    `Track it live: ${siteUrl()}/orders/${order.id}`,
    "I'll message you when it's ready 🍟",
  ].join("\n");
}

// LLMs are bad at sums: the quoted total always comes from menu prices, not the model.
function quote(ctx: ShopContext, o: AIOrder) {
  return (o.items ?? []).reduce((sum, i) => {
    const m = ctx.items.find((x) => x.slug === i.slug);
    const extras = (i.extras ?? []).reduce((e, x) => e + (ctx.items.find((y) => y.slug === x)?.price_jmd ?? 0), 0);
    return sum + (m ? (m.price_jmd + extras) * (i.qty || 1) : 0);
  }, 0);
}

async function respond(phone: string, waName: string, text: string): Promise<string> {
  const ctx = await getShopContext();
  const kw = text.trim().toLowerCase();
  if (kw === "menu") return menuText(ctx);
  if (kw === "deals") return dealsText(ctx);
  if (kw === "status") return statusText(phone);

  const { data: rows } = await createAdminClient()
    .from("chat_messages").select("role, content")
    .eq("channel", "whatsapp").eq("session_id", phone).order("created_at", { ascending: false }).limit(10);
  const history = ((rows ?? []) as AIMessage[]).reverse();
  const system = systemPrompt(ctx, { channel: "whatsapp", extra: `${ORDER_RULES}\nCustomer's WhatsApp name: ${waName || "unknown"}.` });
  const raw = await askAI({ system, messages: history, maxTokens: 500, schema: SCHEMA });
  let out: { reply?: string; action?: string; order?: AIOrder } = {};
  try { out = JSON.parse(raw); } catch { out = { reply: raw }; }
  if (out.action === "place_order" && out.order) return placeOrder(ctx, phone, waName, out.order);
  let reply = out.reply?.trim() || "Sorry, I didn't catch that. Type *menu* to see what's cooking.";
  const total = out.order?.items?.length ? quote(ctx, out.order) : 0;
  if (total) {
    const line = `*Total: ${jmd(total)}*`;
    reply = /total[^\n]*J\$\s?[\d,]+\*?/i.test(reply) ? reply.replace(/\*?total[^\n]*J\$\s?[\d,]+\*?/i, line) : `${reply}\n${line}`;
  }
  return reply;
}

/** Handle one incoming WhatsApp text. Duplicate message ids (webhook retries) are ignored. */
export async function handleIncoming(phone: string, waName: string, text: string, msgId: string) {
  const db = createAdminClient();
  const { error } = await db.from("chat_messages").insert({ channel: "whatsapp", session_id: phone, role: "user", content: text.slice(0, 1000), wa_message_id: msgId });
  if (error) {
    if (error.code === "23505") return; // already handled this message id
    throw error;
  }
  let reply: string;
  try {
    reply = await respond(phone, waName, text);
  } catch (e) {
    console.error("whatsapp bot error", e);
    reply = "Sorry, I'm having a moment. Please try again, or type *menu*.";
  }
  await sendWhatsApp(phone, reply);
  await db.from("chat_messages").insert({ channel: "whatsapp", session_id: phone, role: "assistant", content: reply });
}
