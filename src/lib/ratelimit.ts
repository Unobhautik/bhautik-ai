import { pipeline, redis, redisEnabled } from "./redis";

/**
 * Fixed-window counters that keep the site inside free quotas.
 * With Upstash configured they are shared by every server instance (production);
 * otherwise they fall back to per-process memory (development).
 */
const memory = new Map<string, { n: number; until: number }>();

function ipOf(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

async function hit(key: string, windowMs: number, peek = false): Promise<number> {
  const slot = Math.floor(Date.now() / windowMs);
  const k = `rl:${key}:${slot}`;
  if (redisEnabled()) {
    try {
      if (peek) return Number((await redis<string | null>(["GET", k])) ?? 0);
      const [n] = await pipeline([
        ["INCR", k],
        ["EXPIRE", k, Math.ceil(windowMs / 1000) + 60],
      ]);
      return Number(n);
    } catch (e) {
      console.error("[ratelimit]", e);
      // fall through to memory so a Redis hiccup never takes the feature down
    }
  }
  const now = Date.now();
  const cur = memory.get(k);
  const entry = cur && cur.until > now ? cur : { n: 0, until: now + windowMs };
  if (!peek) entry.n += 1;
  memory.set(k, entry);
  if (memory.size > 5000) memory.clear();
  return entry.n;
}

/** Per-visitor limit: true when this request goes over `max` in the window. */
export async function rateLimited(scope: string, request: Request, max: number, windowMs: number) {
  return (await hit(`${scope}:${ipOf(request)}`, windowMs)) > max;
}

const DAY = 24 * 60 * 60 * 1000;

/** Site-wide daily budget: true when today's total goes over `max`. */
export async function overDailyBudget(scope: string, max: number) {
  return (await hit(`${scope}:all`, DAY)) > max;
}

/** How many of today's budget are already used, without spending one. */
export async function dailyUsed(scope: string) {
  return hit(`${scope}:all`, DAY, true);
}
