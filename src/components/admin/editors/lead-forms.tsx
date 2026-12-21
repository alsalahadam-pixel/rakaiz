"use client";

import { useState } from "react";
import type { AdminFormState } from "@/lib/admin/form";
import { AdminForm, FormMessage, SubmitButton } from "../admin-form";
import { TextAreaField, TextField } from "../fields";
import { cn } from "@/lib/cn";

const KINDS = [
  { value: "note", label: "ملاحظة داخلية" },
  { value: "call", label: "تسجيل اتصال" },
  { value: "follow_up", label: "جدولة متابعة" },
] as const;

export function LeadNoteForm({ action }: { action: (s: AdminFormState, fd: FormData) => Promise<AdminFormState> }) {
  const [kind, setKind] = useState<(typeof KINDS)[number]["value"]>("note");
  return (
    <AdminForm action={action} resetOnSuccess className="space-y-4">
      <fieldset>
        <legend className="sr-only">نوع الإدخال</legend>
        <div className="inline-flex border border-line-strong">
          {KINDS.map((k) => (
            <label key={k.value} className={cn("cursor-pointer px-3 py-1.5 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-burgundy/30", kind === k.value ? "bg-burgundy text-paper" : "bg-ivory text-ink-2 hover:bg-paper-2")}>
              <input type="radio" name="kind" value={k.value} checked={kind === k.value} onChange={() => setKind(k.value)} className="sr-only" />
              {k.label}
            </label>
          ))}
        </div>
      </fieldset>
      {kind === "follow_up" ? (
        <TextField name="follow_up_at" label="موعد المتابعة (بتوقيت الرياض)" type="datetime-local" dir="ltr" required className="sm:max-w-xs" />
      ) : null}
      <TextAreaField
        name="body"
        label={kind === "call" ? "ملخص المكالمة" : kind === "follow_up" ? "ماذا ستتابع؟" : "الملاحظة"}
        rows={3}
        optional={kind === "follow_up"}
      />
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton size="sm">حفظ</SubmitButton>
        <FormMessage />
      </div>
    </AdminForm>
  );
}
