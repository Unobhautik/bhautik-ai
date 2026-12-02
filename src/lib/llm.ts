/**
 * Tiny free-tier LLM client: Groq first (fast), Google Gemini as a fallback.
 * Every caller asks for JSON and validates it itself.
 */

const GROQ_MODEL = process.env.GROQ_MODEL ?? "openai/gpt-oss-120b";
const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

export const aiEnabled = () => Boolean(process.env.GROQ_API_KEY || process.env.GEMINI_API_KEY);

type Effort = "low" | "medium" | "high";
type Opts = { system: string; user: string; temperature?: number; effort?: Effort; timeoutMs?: number };

async function askGroq({ system, user, temperature = 0.7, effort = "low", timeoutMs = 25_000 }: Opts) {
  const key = process.env.GROQ_API_KEY;
  if (!key) return null;
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: GROQ_MODEL,
      temperature,
      // gpt-oss models reason before answering; effort trades speed for care
      ...(GROQ_MODEL.startsWith("openai/gpt-oss") ? { reasoning_effort: effort } : {}),
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`groq ${res.status}`);
  const j = await res.json();
  return (j.choices?.[0]?.message?.content as string | undefined) ?? null;
}

async function askGemini({ system, user, temperature = 0.7, timeoutMs = 25_000 }: Opts) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
    {
      method: "POST",
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: user }] }],
        generationConfig: { temperature, responseMimeType: "application/json" },
      }),
      signal: AbortSignal.timeout(timeoutMs),
    }
  );
  if (!res.ok) throw new Error(`gemini ${res.status}`);
  const j = await res.json();
  return (j.candidates?.[0]?.content?.parts?.[0]?.text as string | undefined) ?? null;
}

/**
 * Returns the first provider's answer that parses as JSON *and* passes `validate`.
 * Returns null when no provider is configured or none produced a valid answer.
 */
export async function chatJSON<T>(opts: Opts, validate: (raw: unknown) => T | null): Promise<T | null> {
  for (const ask of [askGroq, askGemini]) {
    try {
      const text = await ask(opts);
      if (!text) continue;
      const out = validate(JSON.parse(text));
      if (out) return out;
    } catch (e) {
      console.error("[llm]", e instanceof Error ? e.message : e);
    }
  }
  return null;
}

/** Collapse whitespace, strip tags, enforce a max length. */
export function clean(s: unknown, max: number) {
  if (typeof s !== "string") return null;
  const t = s.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
  return t && t.length <= max ? t : null;
}
