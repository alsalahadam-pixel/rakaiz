import "server-only";
import { sql } from "@/lib/db";

const TABLES = { properties: "properties", projects: "projects", services: "services", banks: "banks", cities: "cities" } as const;

/** ASCII slug from free text; Arabic-only input yields an empty string (callers fall back to a random suffix). */
export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70)
    .replace(/-+$/g, "");
}

/** Returns a slug unique within the table, appending -2, -3… when needed. */
export async function uniqueSlug(table: keyof typeof TABLES, wanted: string, fallbackPrefix: string, excludeId?: string): Promise<string> {
  const base = slugify(wanted) || `${fallbackPrefix}-${Math.random().toString(36).slice(2, 8)}`;
  const name = TABLES[table];
  for (let i = 1; i < 200; i++) {
    const candidate = i === 1 ? base : `${base}-${i}`;
    const [taken] = await sql`select 1 from ${sql(name)} where slug = ${candidate} ${excludeId ? sql`and id <> ${excludeId}` : sql``}`;
    if (!taken) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}
