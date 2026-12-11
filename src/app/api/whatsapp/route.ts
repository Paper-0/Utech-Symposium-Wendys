import { after, type NextRequest } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { handleIncoming } from "@/lib/whatsapp-bot";
import { sendWhatsApp } from "@/lib/whatsapp";

// GET: Meta webhook verification handshake
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  if (p.get("hub.mode") === "subscribe" && p.get("hub.verify_token") === process.env.WHATSAPP_VERIFY_TOKEN && process.env.WHATSAPP_VERIFY_TOKEN) {
    return new Response(p.get("hub.challenge") ?? "", { status: 200 });
  }
  return new Response("Forbidden", { status: 403 });
}

type WaMessage = { id: string; from: string; type: string; text?: { body: string } };

// POST: incoming messages. Acknowledge at once, then reply in the background (Meta retries slow webhooks).
export async function POST(req: NextRequest) {
  const raw = await req.text();
  // Optional signature check if WHATSAPP_APP_SECRET is set (App settings → Basic → App secret)
  const secret = process.env.WHATSAPP_APP_SECRET;
  if (secret) {
    const sig = req.headers.get("x-hub-signature-256") ?? "";
    const expected = "sha256=" + createHmac("sha256", secret).update(raw).digest("hex");
    if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
      return new Response("Bad signature", { status: 401 });
    }
  }

  let body;
  try { body = JSON.parse(raw); } catch { return new Response("Bad JSON", { status: 400 }); }
  const value = body?.entry?.[0]?.changes?.[0]?.value;
  const messages: WaMessage[] = value?.messages ?? []; // status callbacks have no messages → ignored
  const name: string = value?.contacts?.[0]?.profile?.name ?? "";

  for (const m of messages) {
    after(async () => {
      try {
        if (m.type === "text" && m.text?.body) await handleIncoming(m.from, name, m.text.body, m.id);
        else await sendWhatsApp(m.from, "I can only read text messages for now. Type *menu* to get started!");
      } catch (e) {
        console.error("whatsapp webhook error", e);
      }
    });
  }
  return new Response("OK", { status: 200 });
}
