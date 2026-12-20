/**
 * Auth headers for Supabase's server APIs. A legacy service_role key is a JWT and goes in both
 * headers; a newer secret key (sb_secret_…) is not a JWT and is accepted only as `apikey`.
 */
export function supabaseAuthHeaders(serviceKey: string): Record<string, string> {
  return serviceKey.startsWith("sb_secret_")
    ? { apikey: serviceKey }
    : { Authorization: `Bearer ${serviceKey}`, apikey: serviceKey };
}
