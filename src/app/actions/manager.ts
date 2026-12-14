"use server";
import { getSession } from "@/lib/auth";
import { getAnalytics, getDemoAnalytics, summarise } from "@/lib/analytics";
import { isDemoMode } from "@/lib/demo";
import { askAI } from "@/lib/ai";

export type Insight = { title: string; detail: string };

export async function getInsights(): Promise<{ insights?: Insight[]; error?: string }> {
  const demo = await isDemoMode();
  if (!demo && (await getSession())?.profile?.role !== "manager") return { error: "Managers only" };
  const numbers = summarise(demo ? getDemoAnalytics() : await getAnalytics()); // aggregated numbers only
  try {
    const raw = await askAI({
      system:
        "You are an operations analyst for a JamWendy Burgers restaurant group (student concept). " +
        "From the numbers given, write exactly 3 specific, practical recommendations to raise productivity or sales, or cut food waste. " +
        "Each: a short title (max 6 words) and one sentence (max 30 words) that cites a number from the data. Never invent numbers, and do not claim causes the data cannot show.",
      messages: [{ role: "user", content: JSON.stringify(numbers) }],
      maxTokens: 400,
      schema: {
        type: "OBJECT",
        properties: { insights: { type: "ARRAY", items: { type: "OBJECT", properties: { title: { type: "STRING" }, detail: { type: "STRING" } }, required: ["title", "detail"] } } },
        required: ["insights"],
      },
    });
    const out = JSON.parse(raw) as { insights?: Insight[] };
    return { insights: (out.insights ?? []).slice(0, 3) };
  } catch (e) {
    console.error("insights error", e);
    return { error: "The AI couldn't respond just now. Try again." };
  }
}
