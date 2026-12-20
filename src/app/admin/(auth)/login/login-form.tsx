"use client";

import { AdminForm, FormMessage, SubmitButton } from "@/components/admin/admin-form";
import { TextField } from "@/components/admin/fields";
import { login } from "@/lib/actions/admin/auth";

export function LoginForm({ next }: { next: string }) {
  return (
    <AdminForm action={login} className="mt-8 space-y-5">
      <input type="hidden" name="next" value={next} />
      <TextField name="email" label="البريد الإلكتروني" type="email" autoComplete="username" dir="ltr" required autoFocus />
      <TextField name="password" label="كلمة المرور" type="password" autoComplete="current-password" dir="ltr" required />
      <FormMessage />
      <SubmitButton className="w-full" size="lg">
        دخول
      </SubmitButton>
    </AdminForm>
  );
}
