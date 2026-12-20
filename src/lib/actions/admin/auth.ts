"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { endSession, requireAdmin, startSession } from "@/lib/auth";
import { clearRateLimit, isRateLimited, recordRateLimitEvent } from "@/lib/rate-limit";
import { clientIp, hashIp } from "@/lib/request";
import { logActivity } from "@/lib/admin/activity";
import { fail, success, text, type AdminFormState } from "@/lib/admin/form";

// Compared against when the e-mail is unknown, so response time does not reveal which accounts exist.
const DUMMY_HASH = "$2b$12$d0r/kZpVq/WUryOrG8iYeuM59/PaqU0Vff3G3lgKyMrL4wQ2UnB0W";

function safeNext(raw: string): string {
  return /^\/admin(\/[\w\-/?=&%.]*)?$/.test(raw) && !raw.startsWith("/admin/login") ? raw : "/admin";
}

export async function login(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const email = text(fd, "email", 160).toLowerCase();
  const password = typeof fd.get("password") === "string" ? (fd.get("password") as string).slice(0, 200) : "";
  if (!email || !password) return fail({ ...(email ? {} : { email: "أدخل البريد الإلكتروني." }), ...(password ? {} : { password: "أدخل كلمة المرور." }) }, "أدخل بيانات الدخول.");

  const ipKey = hashIp(await clientIp());
  const accountKey = `${ipKey}:${email}`;
  if ((await isRateLimited("login-ip", ipKey, 20, 15 * 60)) || (await isRateLimited("login", accountKey, 5, 15 * 60))) {
    return { status: "error", message: "محاولات كثيرة. انتظر ١٥ دقيقة ثم أعد المحاولة." };
  }

  const [user] = await sql<{ id: string; role: "admin" | "editor"; password_hash: string; is_active: boolean; name: string }[]>`
    select id, role, password_hash, is_active, name from admin_users where lower(email) = ${email}`;
  const ok = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !ok || !user.is_active) {
    await recordRateLimitEvent("login", accountKey);
    await recordRateLimitEvent("login-ip", ipKey);
    return { status: "error", message: "البريد الإلكتروني أو كلمة المرور غير صحيحة." };
  }

  await clearRateLimit("login", accountKey);
  await sql`update admin_users set last_login_at = now() where id = ${user.id}`;
  await logActivity(user.id, "auth.login", "admin_user", user.id, `تسجيل دخول: ${user.name}`);
  await startSession(user);
  redirect(safeNext(text(fd, "next", 300)));
}

export async function logout(): Promise<void> {
  await endSession();
  redirect("/admin/login");
}

export async function changePassword(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const me = await requireAdmin();
  const current = String(fd.get("current_password") ?? "");
  const next = String(fd.get("new_password") ?? "");
  const confirm = String(fd.get("confirm_password") ?? "");
  const errors: Record<string, string> = {};
  if (next.length < 12) errors.new_password = "كلمة المرور الجديدة يجب أن تكون ١٢ حرفاً على الأقل.";
  if (next !== confirm) errors.confirm_password = "كلمتا المرور غير متطابقتين.";
  if (Object.keys(errors).length) return fail(errors);
  const [row] = await sql<{ password_hash: string }[]>`select password_hash from admin_users where id = ${me.id}`;
  if (!row || !(await bcrypt.compare(current, row.password_hash))) return fail({ current_password: "كلمة المرور الحالية غير صحيحة." });
  const hash = await bcrypt.hash(next, 12);
  await sql`update admin_users set password_hash = ${hash} where id = ${me.id}`;
  await logActivity(me.id, "auth.password_changed", "admin_user", me.id, "تغيير كلمة المرور");
  return success("تم تغيير كلمة المرور.");
}
