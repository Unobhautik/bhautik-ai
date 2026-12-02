import { promises as fs } from "node:fs";
import path from "node:path";

import type { Postcard } from "./postcard-design";
import { redis, redisEnabled } from "./redis";
export * from "./postcard-design";

const SEED: Postcard[] = [
  {
    id: "seed-1",
    message: "First card on the wall. Write the next one, I read every single one.",
    name: "Bhautik",
    city: "Ahmedabad",
    motif: "sun",
    palette: "tomato",
    stamp: "Day one",
    createdAt: "2026-12-02T09:00:00.000Z",
  },
];

/* ── Storage: Upstash Redis when configured (production), else a local JSON file (dev) ── */

const KEY = "postcards";
const MAX_KEPT = 300;
const FILE = path.join(process.cwd(), ".data", "postcards.json");

async function readFile(): Promise<Postcard[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return SEED;
  }
}

export async function listPostcards(limit = 60): Promise<Postcard[]> {
  if (redisEnabled()) {
    const rows = await redis<string[]>(["LRANGE", KEY, 0, limit - 1]);
    const cards = rows.map((r) => JSON.parse(r) as Postcard);
    return cards.length ? cards : SEED;
  }
  return (await readFile()).slice(0, limit);
}

export async function addPostcard(card: Postcard) {
  if (redisEnabled()) {
    await redis(["LPUSH", KEY, JSON.stringify(card)]);
    await redis(["LTRIM", KEY, 0, MAX_KEPT - 1]);
    return;
  }
  const cards = [card, ...(await readFile())].slice(0, MAX_KEPT);
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(cards, null, 2));
}
