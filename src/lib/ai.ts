import "server-only";

// The ONE place the app talks to an LLM (Gemini REST, free tier). Model comes from AI_MODEL.
export type AIMessage = { role: "user" | "assistant"; content: string };

type Opts = {
  system: string;
  messages: AIMessage[];
  maxTokens?: number;      // capped reply length keeps cost + latency low
  schema?: object;         // Gemini responseSchema → forces JSON output
  temperature?: number;
  timeoutMs?: number;
};

export async function askAI({ system, messages, maxTokens = 400, schema, temperature = 0.4, timeoutMs = 8000 }: Opts): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  const model = process.env.AI_MODEL || "gemini-3.5-flash-lite";
  if (!key) throw new Error("GEMINI_API_KEY is not set");

  // ~10 messages of history, and Gemini wants the first turn to be the user's
  const hist = messages.slice(-10);
  while (hist.length && hist[0].role !== "user") hist.shift();

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    signal: AbortSignal.timeout(timeoutMs),
    cache: "no-store",
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: hist.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content.slice(0, 1000) }] })),
      generationConfig: {
        maxOutputTokens: maxTokens,
        temperature,
        // Keep "thinking" minimal: faster and cheaper. Gemini 2.x and 3.x use different knobs.
        thinkingConfig: model.startsWith("gemini-2") ? { thinkingBudget: 0 } : { thinkingLevel: "minimal" },
        ...(schema && { responseMimeType: "application/json", responseSchema: schema }),
      },
    }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error?.message ?? `AI request failed (${res.status})`);
  return (json.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? "").join("").trim();
}
