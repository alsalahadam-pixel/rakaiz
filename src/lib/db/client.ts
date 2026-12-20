import postgres from "postgres";

/**
 * Shared PostgreSQL client (postgres.js). Works with Supabase, Neon, RDS or a
 * local server. NUMERIC columns are parsed into JS numbers; prices are stored
 * with two decimals so this is lossless for this application's ranges.
 *
 * This module has no `server-only` guard so CLI scripts (migrate/seed) can use
 * it. Application code must import from `@/lib/db` instead.
 */
type Sql = postgres.Sql<Record<string, never>>;

const globalForDb = globalThis as unknown as { __rakaizSql?: Sql };

function createClient(): Sql {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Locally, copy .env.example to .env.local and point it at a PostgreSQL database. " +
        "On a host such as Vercel, add it under Project → Settings → Environment Variables.",
    );
  }
  const isLocal = /@(localhost|127\.0\.0\.1)(:|\/)/.test(url);
  return postgres(url, {
    max: Number(process.env.DATABASE_POOL_MAX ?? 10),
    idle_timeout: 20,
    connect_timeout: 15,
    // Supabase's transaction pooler (port 6543) does not support prepared statements.
    prepare: process.env.DATABASE_PREPARE === "true",
    ssl: isLocal || process.env.DATABASE_SSL === "false" ? false : "require",
    onnotice: () => {},
    types: {
      numeric: {
        to: 1700,
        from: [1700],
        serialize: (value: number) => String(value),
        parse: (value: string) => Number.parseFloat(value),
      },
      // Keep DATE columns as "YYYY-MM-DD" strings to avoid timezone shifts.
      date: {
        to: 1082,
        from: [1082],
        serialize: (value: string) => value,
        parse: (value: string) => value,
      },
    },
  }) as unknown as Sql;
}

export function getSql(): Sql {
  if (!globalForDb.__rakaizSql) {
    globalForDb.__rakaizSql = createClient();
  }
  return globalForDb.__rakaizSql;
}

/** Tagged-template proxy so callers can write sql`select ...` without initialising at import time. */
export const sql = new Proxy(function () {} as unknown as Sql, {
  apply(_target, _thisArg, args) {
    return (getSql() as unknown as (...a: unknown[]) => unknown)(...args);
  },
  get(_target, prop) {
    const client = getSql() as unknown as Record<string | symbol, unknown>;
    const value = client[prop];
    return typeof value === "function" ? (value as (...a: unknown[]) => unknown).bind(client) : value;
  },
}) as Sql;

export type { Sql };
