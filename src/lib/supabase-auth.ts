/**
 * Supabase settings for server-side storage calls. Accepts the names set by hand
 * (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY) and those Vercel's Supabase integration adds
 * (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY). Returns null when not configured.
 */
export function supabaseSettings(): { url: string; key: string; bucket: string } | null {
  const url = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  return { url, key, bucket: process.env.SUPABASE_STORAGE_BUCKET || "media" };
}

/**
 * Auth headers for Supabase's server APIs. A legacy service_role key is a JWT and goes in both
 * headers; a newer secret key (sb_secret_…) is not a JWT and is accepted only as `apikey`.
 */
export function supabaseAuthHeaders(serviceKey: string): Record<string, string> {
  return serviceKey.startsWith("sb_secret_")
    ? { apikey: serviceKey }
    : { Authorization: `Bearer ${serviceKey}`, apikey: serviceKey };
}
