import "server-only";
import { sql } from "@/lib/db";

/**
 * Sliding-window limiter backed by PostgreSQL so it works across server
 * instances without extra infrastructure.
 */
export async function isRateLimited(bucket: string, key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const [{ count }] = await sql<{ count: number }[]>`
    select count(*)::int as count from rate_limit_events
    where bucket = ${bucket} and key = ${key} and created_at > now() - make_interval(secs => ${windowSeconds})`;
  return count >= limit;
}

export async function recordRateLimitEvent(bucket: string, key: string): Promise<void> {
  await sql`insert into rate_limit_events (bucket, key) values (${bucket}, ${key})`;
  // Opportunistic cleanup of old rows (~1% of calls).
  if (Math.random() < 0.01) {
    await sql`delete from rate_limit_events where created_at < now() - interval '2 days'`;
  }
}

export async function clearRateLimit(bucket: string, key: string): Promise<void> {
  await sql`delete from rate_limit_events where bucket = ${bucket} and key = ${key}`;
}
