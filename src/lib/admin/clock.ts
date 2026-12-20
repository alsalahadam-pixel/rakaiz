import "server-only";

/**
 * The current time, for server-rendered admin pages (overdue follow-ups, stale bank rates).
 * A server component renders once per request, so reading the clock there cannot make
 * renders disagree, which is what React's purity rule guards against in client components.
 */
export function requestTime(): number {
  return Date.now();
}
