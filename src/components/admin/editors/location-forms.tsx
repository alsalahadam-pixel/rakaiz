"use client";

import type { AdminFormState } from "@/lib/admin/form";
import { AdminForm, FormMessage, SubmitButton } from "../admin-form";
import { TextField } from "../fields";

type Action = (s: AdminFormState, fd: FormData) => Promise<AdminFormState>;
interface Place { name_ar: string; name_en: string; slug: string; sort_order: number }

/** Compact inline editor for a city or a neighbourhood. */
export function PlaceForm({ action, place, cityId, submitLabel, compact = false }: {
  action: Action;
  place?: Place;
  cityId?: string;
  submitLabel: string;
  compact?: boolean;
}) {
  return (
    <AdminForm action={action} resetOnSuccess={!place} className={compact ? "grid items-end gap-3 sm:grid-cols-[1fr_1fr_7rem_auto]" : "grid items-end gap-3 sm:grid-cols-[1fr_1fr_10rem_6rem_auto]"}>
      {cityId ? <input type="hidden" name="city_id" value={cityId} /> : null}
      <TextField name="name_ar" label="الاسم (عربي)" defaultValue={place?.name_ar} required />
      <TextField name="name_en" label="Name (English)" dir="ltr" defaultValue={place?.name_en} />
      {!compact ? <TextField name="slug" label="slug" dir="ltr" defaultValue={place?.slug} /> : null}
      <TextField name="sort_order" label="الترتيب" inputMode="numeric" dir="ltr" defaultValue={String(place?.sort_order ?? 0)} />
      <div className="flex items-center gap-3 pb-1">
        <SubmitButton size="sm" variant={place ? "outline" : "primary"}>{submitLabel}</SubmitButton>
      </div>
      <FormMessage className="sm:col-span-full" />
    </AdminForm>
  );
}
