import "server-only";

// Meta WhatsApp Cloud API (Graph). Test numbers can only message verified recipients.
const GRAPH = "https://graph.facebook.com/v23.0";
export const FAKE_PHONE_PREFIX = "1876555"; // demo.sql sample customers: never actually messaged

export const siteUrl = () =>
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export async function sendWhatsApp(to: string, body: string): Promise<boolean> {
  const token = process.env.WHATSAPP_TOKEN, phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId || !to || to.startsWith(FAKE_PHONE_PREFIX)) return false;
  try {
    const r = await fetch(`${GRAPH}/${phoneId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messaging_product: "whatsapp", to, type: "text", text: { body: body.slice(0, 4000) } }),
      signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) console.error("WhatsApp send failed", r.status, await r.text());
    return r.ok;
  } catch (e) {
    console.error("WhatsApp send error", e);
    return false;
  }
}

/** Automation: tell a WhatsApp customer their order is ready. Called wherever staff change status. */
export async function notifyIfReady(o: { channel: string; status: string; customer_phone: string | null; order_no: number; store?: string | null }) {
  if (o.channel !== "whatsapp" || o.status !== "ready" || !o.customer_phone) return;
  await sendWhatsApp(
    o.customer_phone,
    `🍔 Your order is ready for pickup! Order #${o.order_no}${o.store ? ` at ${o.store}` : ""}. See you at the counter.`,
  );
}
