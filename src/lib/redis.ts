/**
 * Tiny Upstash Redis REST client (free tier). Returns null when not configured,
 * so callers can fall back to local/in-memory behaviour in development.
 */
const cfg = () =>
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? { url: process.env.UPSTASH_REDIS_REST_URL, token: process.env.UPSTASH_REDIS_REST_TOKEN }
    : null;

export const redisEnabled = () => cfg() !== null;

export async function redis<T = unknown>(cmd: (string | number)[]): Promise<T> {
  const c = cfg()!;
  const res = await fetch(c.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${c.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`upstash ${res.status}`);
  return (await res.json()).result as T;
}

export async function pipeline(cmds: (string | number)[][]): Promise<unknown[]> {
  const c = cfg()!;
  const res = await fetch(`${c.url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${c.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmds),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`upstash ${res.status}`);
  return ((await res.json()) as { result: unknown }[]).map((r) => r.result);
}
