"use server";
import { after } from "next/server";
import { getPreferences } from "@/lib/auth";
import { shopAssistant, type BotItem } from "@/lib/assistant";
import type { AIMessage } from "@/lib/ai";

export async function sendChat(sessionId: string, history: AIMessage[]): Promise<{ reply: string; items: BotItem[]; error?: boolean }> {
  const sid = String(sessionId).slice(0, 64);
  const msgs = history.slice(-10).map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: String(m.content).slice(0, 500) }) as AIMessage);
  const last = msgs[msgs.length - 1];
  if (!last || last.role !== "user" || !last.content.trim()) return { reply: "Ask me anything about the menu!", items: [] };

  const prefs = await getPreferences().catch(() => null);
  let result: { reply: string; items: BotItem[]; error?: boolean };
  try {
    result = await shopAssistant(msgs, prefs?.allergens ?? []);
  } catch (e) {
    console.error("chat error", e);
    result = { reply: "Sorry, my brain froze like a Frosty. Please try again in a moment.", items: [], error: true };
  }

  // Log both sides after the response is sent (server-only table, admin client).
  after(async () => {
    if (!process.env.SUPABASE_SECRET_KEY) return;
    const { createAdminClient } = await import("@/lib/supabase/admin");
    const tail = result.items.length ? `\n[items: ${result.items.map((i) => i.slug).join(", ")}]` : "";
    await createAdminClient().from("chat_messages").insert([
      { channel: "web", session_id: sid, role: "user", content: last.content },
      { channel: "web", session_id: sid, role: "assistant", content: result.reply + tail },
    ]);
  });
  return result;
}
