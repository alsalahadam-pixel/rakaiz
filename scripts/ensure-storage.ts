/*
 * Makes sure the public Supabase Storage bucket for uploads exists. Run by `npm run db:deploy`.
 * Does nothing when Supabase storage is not configured (local uploads need no setup).
 */
import { supabaseAuthHeaders } from "../src/lib/supabase-auth";

async function main() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || "media";
  if (process.env.STORAGE_DRIVER === "local" || !url || !key) {
    console.log("Supabase storage not configured — skipping bucket check.");
    return;
  }
  const headers = { ...supabaseAuthHeaders(key), "Content-Type": "application/json" };

  const found = await fetch(`${url}/storage/v1/bucket/${encodeURIComponent(bucket)}`, { headers });
  if (found.ok) {
    const info = (await found.json()) as { public?: boolean };
    if (info.public) {
      console.log(`Storage bucket "${bucket}" is ready.`);
    } else {
      console.warn(
        `⚠  Storage bucket "${bucket}" is private, so uploaded images will not display. ` +
          "Make it public in Supabase → Storage → the bucket's settings.",
      );
    }
    return;
  }

  const created = await fetch(`${url}/storage/v1/bucket`, {
    method: "POST",
    headers,
    body: JSON.stringify({ id: bucket, name: bucket, public: true }),
  });
  if (created.ok) {
    console.log(`Storage bucket "${bucket}" created (public).`);
    return;
  }
  const detail = await created.text();
  if (/already exists|duplicate/i.test(detail)) {
    console.log(`Storage bucket "${bucket}" is ready.`);
    return;
  }
  throw new Error(
    `Could not create the storage bucket "${bucket}" (${created.status}). ` +
      "Check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY. " +
      detail.slice(0, 200),
  );
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
