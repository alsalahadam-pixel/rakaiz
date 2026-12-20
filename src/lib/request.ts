import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";

/** Client IP from the proxy chain (first hop of X-Forwarded-For). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return h.get("x-real-ip") ?? "unknown";
}

/** Salted hash so raw IP addresses are never stored. */
export function hashIp(ip: string): string {
  const salt = process.env.AUTH_SECRET ?? "rakaiz";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

export async function userAgent(): Promise<string> {
  const h = await headers();
  return (h.get("user-agent") ?? "").slice(0, 300);
}
