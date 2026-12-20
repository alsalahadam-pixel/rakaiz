/**
 * Creates (or resets the password of) an administrator account.
 *
 *   npm run admin:create -- --email owner@company.sa --name "Name" [--password ...] [--role admin|editor]
 *
 * Without --password, ADMIN_PASSWORD from the environment is used; without either,
 * a strong random password is generated and printed once.
 */
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import postgres from "postgres";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set.");
  const email = (arg("email") ?? process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const name = (arg("name") ?? process.env.ADMIN_NAME ?? "Administrator").trim();
  const role = arg("role") === "editor" ? "editor" : "admin";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Pass a valid --email (or set ADMIN_EMAIL).");
  let password = arg("password") ?? process.env.ADMIN_PASSWORD ?? "";
  let generated = false;
  if (!password) {
    password = randomBytes(18).toString("base64url");
    generated = true;
  }
  if (password.length < 12) throw new Error("The password must be at least 12 characters.");

  const sql = postgres(url, { max: 1, prepare: false });
  try {
    const hash = await bcrypt.hash(password, 12);
    const [row] = await sql<{ id: string; inserted: boolean }[]>`
      insert into admin_users (email, name, password_hash, role)
      values (${email}, ${name}, ${hash}, ${role})
      on conflict (lower(email)) do update set password_hash = excluded.password_hash, role = excluded.role,
        name = excluded.name, is_active = true
      returning id, (xmax = 0) as inserted`;
    console.log(`${row.inserted ? "Created" : "Updated"} ${role} account: ${email}`);
    if (generated) console.log(`Generated password (shown once): ${password}`);
  } finally {
    await sql.end();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
