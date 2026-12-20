"use client";

import { useState } from "react";
import type { AdminFormState } from "@/lib/admin/form";
import { RATE_KINDS, RATE_STRUCTURES } from "@/lib/catalog";
import { RATE_STRUCTURE_LABEL } from "@/lib/admin/labels";
import { getDictionary } from "@/lib/i18n";
import { AdminForm, SaveBar } from "../admin-form";
import { CheckboxField, FileField, FormSection, NumberField, Row, SelectField, TextAreaField, TextField } from "../fields";

const t = getDictionary("ar");

export interface EditableBank {
  slug: string;
  name_ar: string;
  name_en: string;
  logo_url: string | null;
  annual_rate: number | null;
  rate_kind: string;
  rate_structure: string;
  max_term_years: number | null;
  notes_ar: string;
  notes_en: string;
  source_url: string | null;
  last_verified_at: string | null;
  rate_status: "demo" | "indicative";
  is_active: boolean;
  sort_order: number;
}

export function BankEditor({ action, bank, today }: { action: (s: AdminFormState, fd: FormData) => Promise<AdminFormState>; bank: EditableBank | null; today: string }) {
  const b = bank;
  const [status, setStatus] = useState(b?.rate_status ?? "demo");
  return (
    <AdminForm action={action} className="space-y-10">
      <FormSection title="البنك">
        <Row>
          <TextField name="name_ar" label="اسم البنك (عربي)" defaultValue={b?.name_ar} required />
          <TextField name="name_en" label="Bank name (English)" dir="ltr" defaultValue={b?.name_en} optional />
        </Row>
        <FileField name="logo_file" label="الشعار" accept="image/png,image/webp,image/jpeg" current={b?.logo_url} removeName="remove_logo" hint="يُفضّل PNG بخلفية شفافة. بدون شعار يظهر الحرف الأول من الاسم." />
      </FormSection>

      <FormSection
        title="معدل التمويل"
        description="المعدلات تُدخل يدوياً من المصادر الرسمية للبنك، ولا تُحدَّث تلقائياً. اختر «استرشادي موثّق» فقط بعد التحقق من المصدر."
      >
        <Row cols={3}>
          <NumberField name="annual_rate" label="المعدل السنوي (%)" defaultValue={b?.annual_rate == null ? "" : String(b.annual_rate)} optional placeholder="مثال: 4.25" />
          <SelectField name="rate_kind" label="نوع المعدل" defaultValue={b?.rate_kind ?? "apr"} options={RATE_KINDS.map((k) => ({ value: k, label: t.mortgage.rateKinds[k] }))} />
          <SelectField name="rate_structure" label="هيكل المعدل" defaultValue={b?.rate_structure ?? "fixed"} options={RATE_STRUCTURES.map((k) => ({ value: k, label: RATE_STRUCTURE_LABEL[k] }))} />
        </Row>
        <Row>
          <SelectField
            name="rate_status"
            label="حالة المعدل"
            value={status}
            onChange={(e) => setStatus(e.target.value as "demo" | "indicative")}
            options={[
              { value: "demo", label: "تجريبي — يظهر للزائر بوسم «معدل تجريبي»" },
              { value: "indicative", label: "استرشادي موثّق — من مصدر عام بتاريخ تحقق" },
            ]}
          />
          <NumberField name="max_term_years" label="أقصى مدة تمويل (سنة)" defaultValue={b?.max_term_years == null ? "" : String(b.max_term_years)} optional />
        </Row>
        <TextField
          name="source_url"
          label="رابط المصدر"
          type="url"
          dir="ltr"
          defaultValue={b?.source_url ?? ""}
          optional={status === "demo"}
          hint="صفحة البنك الرسمية التي يظهر فيها المعدل."
        />
        <TextField
          name="last_verified_at"
          label="تاريخ آخر تحقق"
          type="date"
          dir="ltr"
          max={today}
          defaultValue={b?.last_verified_at ?? ""}
          optional={status === "demo"}
          className="sm:max-w-xs"
        />
        <Row>
          <TextAreaField name="notes_ar" label="ملاحظات للعميل (عربي)" rows={3} defaultValue={b?.notes_ar} optional hint="مثال: المعدل يبدأ من، ويختلف حسب جهة العمل والملاءة." />
          <TextAreaField name="notes_en" label="Notes (English)" dir="ltr" rows={3} defaultValue={b?.notes_en} optional />
        </Row>
      </FormSection>

      <FormSection title="العرض">
        <CheckboxField name="is_active" label="ظاهر في حاسبة التمويل" defaultChecked={b?.is_active ?? true} />
        <NumberField name="sort_order" label="ترتيب الظهور" defaultValue={String(b?.sort_order ?? 0)} className="sm:max-w-40" />
      </FormSection>

      <SaveBar label={b ? "حفظ التغييرات" : "إضافة البنك"} />
    </AdminForm>
  );
}
