"use client";

import type { AdminFormState } from "@/lib/admin/form";
import { AdminForm, FormMessage, SubmitButton } from "../admin-form";
import { CheckboxField, SelectField, TextField } from "../fields";

type Action = (s: AdminFormState, fd: FormData) => Promise<AdminFormState>;
const ROLES = [
  { value: "editor", label: "محرر — يدير المحتوى والطلبات" },
  { value: "admin", label: "مدير — صلاحيات كاملة تشمل الإعدادات والمستخدمين" },
];

export function NewUserForm({ action }: { action: Action }) {
  return (
    <AdminForm action={action} resetOnSuccess className="grid gap-4 sm:grid-cols-2">
      <TextField name="name" label="الاسم" required />
      <TextField name="email" label="البريد الإلكتروني" type="email" dir="ltr" required />
      <TextField name="password" label="كلمة مرور مؤقتة" type="password" dir="ltr" autoComplete="new-password" hint="١٢ حرفاً على الأقل. اطلب من المستخدم تغييرها بعد أول دخول." required />
      <SelectField name="role" label="الصلاحية" defaultValue="editor" options={ROLES} />
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <SubmitButton size="sm">إضافة المستخدم</SubmitButton>
        <FormMessage />
      </div>
    </AdminForm>
  );
}

export function EditUserForm({ action, user, isSelf }: { action: Action; user: { name: string; role: string; is_active: boolean }; isSelf: boolean }) {
  return (
    <AdminForm action={action} className="grid items-end gap-4 lg:grid-cols-[1fr_1fr_1fr_auto]">
      <TextField name="name" label="الاسم" defaultValue={user.name} />
      <SelectField name="role" label="الصلاحية" defaultValue={user.role} options={ROLES.map((r) => ({ ...r, label: r.label.split(" — ")[0] }))} disabled={isSelf} />
      <TextField name="new_password" label="كلمة مرور جديدة" type="password" dir="ltr" autoComplete="new-password" placeholder="اتركها فارغة للإبقاء" />
      <div className="flex items-center gap-4 pb-2.5">
        {isSelf ? (
          <>
            <input type="hidden" name="role" value={user.role} />
            <input type="hidden" name="is_active" value="on" />
          </>
        ) : (
          <CheckboxField name="is_active" label="نشط" defaultChecked={user.is_active} />
        )}
        <SubmitButton size="sm" variant="outline">حفظ</SubmitButton>
      </div>
      <FormMessage className="lg:col-span-4" />
    </AdminForm>
  );
}

export function ChangePasswordForm({ action }: { action: Action }) {
  return (
    <AdminForm action={action} resetOnSuccess className="max-w-md space-y-4">
      <TextField name="current_password" label="كلمة المرور الحالية" type="password" dir="ltr" autoComplete="current-password" required />
      <TextField name="new_password" label="كلمة المرور الجديدة" type="password" dir="ltr" autoComplete="new-password" hint="١٢ حرفاً على الأقل." required />
      <TextField name="confirm_password" label="تأكيد كلمة المرور" type="password" dir="ltr" autoComplete="new-password" required />
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton>تغيير كلمة المرور</SubmitButton>
        <FormMessage />
      </div>
    </AdminForm>
  );
}
