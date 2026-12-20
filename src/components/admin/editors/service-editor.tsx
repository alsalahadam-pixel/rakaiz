"use client";

import type { AdminFormState } from "@/lib/admin/form";
import { SERVICE_ICONS } from "@/lib/catalog";
import { SERVICE_ICON_LABEL } from "@/lib/admin/labels";
import { AdminForm, SaveBar } from "../admin-form";
import { CheckboxField, FileField, FormSection, NumberField, Row, SelectField, TextAreaField, TextField } from "../fields";

export interface EditableService {
  slug: string;
  title_ar: string;
  title_en: string;
  summary_ar: string;
  summary_en: string;
  body_ar: string;
  body_en: string;
  highlights_ar: string[];
  highlights_en: string[];
  icon: string;
  image_url: string | null;
  is_published: boolean;
  sort_order: number;
}

export function ServiceEditor({ action, service }: { action: (s: AdminFormState, fd: FormData) => Promise<AdminFormState>; service: EditableService | null }) {
  const s = service;
  return (
    <AdminForm action={action} className="space-y-10">
      <FormSection title="العنوان والوصف" description="الوصف المختصر يظهر في بطاقة الخدمة، والتفاصيل في صفحة الخدمة.">
        <Row>
          <TextField name="title_ar" label="عنوان الخدمة (عربي)" defaultValue={s?.title_ar} required />
          <TextField name="title_en" label="Title (English)" dir="ltr" defaultValue={s?.title_en} optional />
        </Row>
        <Row>
          <TextAreaField name="summary_ar" label="وصف مختصر (عربي)" rows={3} defaultValue={s?.summary_ar} required />
          <TextAreaField name="summary_en" label="Summary (English)" dir="ltr" rows={3} defaultValue={s?.summary_en} optional />
        </Row>
        <TextAreaField name="body_ar" label="تفاصيل الخدمة (عربي)" rows={8} defaultValue={s?.body_ar} optional hint="افصل الفقرات بسطر فارغ." />
        <TextAreaField name="body_en" label="Details (English)" dir="ltr" rows={6} defaultValue={s?.body_en} optional />
        <Row>
          <TextAreaField name="highlights_ar" label="ما تشمله الخدمة (سطر لكل نقطة)" rows={6} defaultValue={s?.highlights_ar.join("\n")} optional />
          <TextAreaField name="highlights_en" label="What's included (one per line)" dir="ltr" rows={6} defaultValue={s?.highlights_en.join("\n")} optional />
        </Row>
        <TextField name="slug" label="الرابط المختصر (slug)" dir="ltr" defaultValue={s?.slug} optional />
      </FormSection>

      <FormSection title="الأيقونة والصورة">
        <SelectField name="icon" label="الأيقونة" defaultValue={s?.icon ?? "building"} options={SERVICE_ICONS.map((i) => ({ value: i, label: SERVICE_ICON_LABEL[i] ?? i }))} className="sm:max-w-sm" />
        <FileField name="image_file" label="صورة الخدمة" accept="image/jpeg,image/png,image/webp" current={s?.image_url} removeName="remove_image" hint="تظهر في رأس صفحة الخدمة." />
      </FormSection>

      <FormSection title="النشر">
        <CheckboxField name="is_published" label="منشورة على الموقع" defaultChecked={s?.is_published ?? true} />
        <NumberField name="sort_order" label="ترتيب الظهور" defaultValue={String(s?.sort_order ?? 0)} className="sm:max-w-40" />
      </FormSection>

      <SaveBar label={s ? "حفظ التغييرات" : "إضافة الخدمة"} />
    </AdminForm>
  );
}
