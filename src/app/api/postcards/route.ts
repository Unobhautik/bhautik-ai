import { aiEnabled, chatJSON, clean } from "@/lib/llm";
import { dailyUsed, overDailyBudget, rateLimited } from "@/lib/ratelimit";
import {
  MOTIFS,
  PALETTES,
  addPostcard,
  listPostcards,
  type Motif,
  type Palette,
  type Postcard,
} from "@/lib/postcards";

/**
 * GET  /api/postcards            → { cards: Postcard[], open: boolean }
 * POST /api/postcards {message, name?, city?} → { card } | { error }
 *
 * The visitor's words are kept exactly as written. AI only designs the card
 * (illustration, colours, stamp caption) and screens out spam or abuse.
 */

/** Site-wide cap on new cards per day: keeps AI quota, storage and moderation load small. */
const CARDS_PER_DAY = 40;
/** Per visitor. */
const CARDS_PER_HOUR = 3;

export async function GET() {
  try {
    const [cards, used] = await Promise.all([listPostcards(60), dailyUsed("postcards")]);
    return Response.json(
      { cards, open: used < CARDS_PER_DAY },
      // Let Vercel's CDN serve the wall: at most one storage read per 30s however many visitors.
      { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=300" } }
    );
  } catch (e) {
    console.error("[postcards:list]", e);
    return Response.json({ cards: [], open: false });
  }
}

const DESIGN = `You design a small illustrated postcard for a message a visitor left on a portfolio website's guestbook wall, and you moderate it.

Pick:
- "motif": one of ${JSON.stringify(MOTIFS)} that best fits the mood or topic of the message.
- "palette": one of ${JSON.stringify(Object.keys(PALETTES))}.
- "stamp": a tiny caption for the postage stamp, 1 to 3 words, max 18 characters, warm or witty, related to the message. No emoji.
- "ok": false if the message is spam, an ad, contains links, emails or phone numbers, is sexual, hateful, harassing, or otherwise not something a person would happily see on a public wall. Otherwise true. Friendly criticism is fine.
- "reason": if not ok, a short, kind sentence telling the visitor why (max 15 words).

Answer with a single JSON object: {"ok": boolean, "reason": string, "motif": string, "palette": string, "stamp": string}`;

type Design = { ok: boolean; reason: string; motif: Motif; palette: Palette; stamp: string };

const validate = (r: unknown): Design | null => {
  const o = r as Record<string, unknown>;
  if (typeof o?.ok !== "boolean") return null;
  const motif = MOTIFS.includes(o.motif as Motif) ? (o.motif as Motif) : null;
  const palette = (o.palette as string) in PALETTES ? (o.palette as Palette) : null;
  const stamp = clean(o.stamp, 18);
  if (o.ok && (!motif || !palette || !stamp)) return null;
  return {
    ok: o.ok,
    reason: clean(o.reason, 120) ?? "That one can't go on the wall.",
    motif: motif ?? "star",
    palette: palette ?? "ink",
    stamp: stamp ?? "Hello",
  };
};

// Cheap checks before spending any AI quota
const LINKY = /(https?:\/\/|www\.|\.[a-z]{2,}\/|@[a-z0-9-]+\.[a-z]|\+?\d[\d\s-]{8,})/i;

export async function POST(request: Request) {
  let body: Record<string, unknown> = {};
  try {
    body = await request.json();
  } catch {}

  const message = clean(body.message, 140);
  const name = clean(body.name, 30) ?? "Anonymous";
  const city = clean(body.city, 30) ?? "";

  if (!message || message.length < 3) {
    return Response.json({ error: "Write a little something first." }, { status: 400 });
  }
  if (LINKY.test(`${message} ${name} ${city}`)) {
    return Response.json({ error: "No links, emails or numbers on the wall, please." }, { status: 400 });
  }
  if (!aiEnabled()) {
    return Response.json({ error: "The post office is closed (no AI key set)." }, { status: 503 });
  }
  if (await rateLimited("postcards", request, CARDS_PER_HOUR, 60 * 60 * 1000)) {
    return Response.json({ error: "Three cards an hour is the limit. Come back later?" }, { status: 429 });
  }
  if (await overDailyBudget("postcards", CARDS_PER_DAY)) {
    return Response.json({ error: "The wall is full for today. Come back tomorrow?", closed: true }, { status: 429 });
  }

  const design = await chatJSON(
    {
      system: DESIGN,
      user: `Message: """${message}"""\nFrom: """${name}"""${city ? `\nCity: """${city}"""` : ""}`,
      temperature: 0.8,
    },
    validate
  );
  if (!design) {
    return Response.json({ error: "The post office is busy. Try again in a moment." }, { status: 502 });
  }
  if (!design.ok) {
    return Response.json({ error: design.reason }, { status: 422 });
  }

  const card: Postcard = {
    id: crypto.randomUUID(),
    message,
    name,
    city,
    motif: design.motif,
    palette: design.palette,
    stamp: design.stamp,
    createdAt: new Date().toISOString(),
  };

  try {
    await addPostcard(card);
  } catch (e) {
    console.error("[postcards:add]", e);
    return Response.json({ error: "The wall is read-only right now. Try again later." }, { status: 503 });
  }
  return Response.json({ card });
}
