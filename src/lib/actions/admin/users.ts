"use server";

import bcrypt from "bcryptjs";
import { sql } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { logActivity } from "@/lib/admin/activity";
import { bool, fail, oneOf, success, text, type AdminFormState, type FieldErrors } from "@/lib/admin/form";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function createUser(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const me = await requireAdmin("admin");
  const e: FieldErrors = {};
  const name = text(fd, "name", 120);
  const email = text(fd, "email", 160).toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (name.length < 2) e.name = "أدخل الاسم.";
  if (!EMAIL_RE.test(email)) e.email = "بريد غير صحيح.";
  if (password.length < 12) e.password = "كلمة المرور ١٢ حرفاً على الأقل.";
  if (!e.email) {
    const [taken] = await sql`select 1 from admin_users where lower(email) = ${email}`;
    if (taken) e.email = "يوجد مستخدم بهذا البريد.";
  }
  if (Object.keys(e).length) return fail(e);
  const role = oneOf(fd, "role", ["admin", "editor"] as const, "editor");
  const [row] = await sql<{ id: string }[]>`
    insert into admin_users (email, name, password_hash, role)
    values (${email}, ${name}, ${await bcrypt.hash(password, 12)}, ${role}) returning id`;
  await logActivity(me.id, "user.created", "admin_user", row.id, `إضافة مستخدم: ${name} (${role === "admin" ? "مدير" : "محرر"})`);
  return success("تمت إضافة المستخدم.");
}

export async function updateUser(id: string, _prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const me = await requireAdmin("admin");
  const name = text(fd, "name", 120);
  if (name.length < 2) return fail({ name: "أدخل الاسم." });
  const role = oneOf(fd, "role", ["admin", "editor"] as const, "editor");
  const active = bool(fd, "is_active");
  if (id === me.id && (role !== "admin" || !active)) {
    return { status: "error", message: "لا يمكنك إزالة صلاحية المدير أو تعطيل حسابك بنفسك." };
  }
  if (role !== "admin" || !active) {
    const [{ count }] = await sql<{ count: number }[]>`
      select count(*)::int as count from admin_users where role = 'admin' and is_active and id <> ${id}`;
    if (count === 0) return { status: "error", message: "يجب أن يبقى مدير نشط واحد على الأقل." };
  }
  const newPassword = String(fd.get("new_password") ?? "");
  if (newPassword && newPassword.length < 12) return fail({ new_password: "كلمة المرور ١٢ حرفاً على الأقل." });
  const [row] = await sql<{ name: string }[]>`
    update admin_users set name = ${name}, role = ${role}, is_active = ${active}
      ${newPassword ? sql`, password_hash = ${await bcrypt.hash(newPassword, 12)}` : sql``}
    where id = ${id} returning name`;
  if (!row) return { status: "error", message: "المستخدم غير موجود." };
  await logActivity(me.id, "user.updated", "admin_user", id, `تعديل مستخدم: ${name}${newPassword ? " (إعادة تعيين كلمة المرور)" : ""}`);
  return success();
}
