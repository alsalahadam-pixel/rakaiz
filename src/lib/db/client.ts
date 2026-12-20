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

/**
 * Query options that poolers and ORMs add to connection strings (Vercel's Supabase
 * integration adds `supa=` and `pgbouncer=`). postgres.js would send unknown ones to the
 * server as session settings, which the server rejects; SSL is configured below instead.
 */
const CLIENT_ONLY_PARAMS = ["supa", "pgbouncer", "sslmode", "connection_limit", "pool_timeout", "statement_cache_size", "schema"];

/**
 * The connection string: DATABASE_URL, or POSTGRES_URL as set by Vercel's Postgres and
 * Supabase integrations. Returns it with client-only query options removed.
 */
export function databaseUrl(): { url: string; sslDisabled: boolean } {
  const raw = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!raw) {
    throw new Error(
      "DATABASE_URL is not set. Locally, copy .env.example to .env.local and point it at a PostgreSQL database. " +
        "On Vercel, connect a database in the project's Storage tab, or add DATABASE_URL under Settings → Environment Variables.",
    );
  }
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return { url: raw, sslDisabled: false };
  }
  const sslDisabled = parsed.searchParams.get("sslmode") === "disable";
  for (const p of CLIENT_ONLY_PARAMS) parsed.searchParams.delete(p);
  return { url: parsed.toString(), sslDisabled };
}

function createClient(): Sql {
  const { url, sslDisabled } = databaseUrl();
  const isLocal = /@(localhost|127\.0\.0\.1)(:|\/)/.test(url);
  return postgres(url, {
    max: Number(process.env.DATABASE_POOL_MAX ?? 10),
    idle_timeout: 20,
    connect_timeout: 15,
    // Supabase's transaction pooler (port 6543) does not support prepared statements.
    prepare: process.env.DATABASE_PREPARE === "true",
    ssl: isLocal || sslDisabled || process.env.DATABASE_SSL === "false" ? false : "require",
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
