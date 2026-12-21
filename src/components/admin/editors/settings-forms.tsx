"use client";

import type { AdminFormState } from "@/lib/admin/form";
import type { CalculatorSettings, CompanySettings, HomeSettings, SocialSettings } from "@/lib/types";
import { AdminForm, SaveBar } from "../admin-form";
import { CheckboxField, FileField, FormSection, NumberField, Row, TextAreaField, TextField } from "../fields";

type Action = (s: AdminFormState, fd: FormData) => Promise<AdminFormState>;
const str = (v: number | null | undefined) => (v == null ? "" : String(v));

export function CompanyForm({ action, value }: { action: Action; value: Partial<CompanySettings> }) {
  const c = value;
  return (
    <AdminForm action={action} className="space-y-10">
      <FormSection title="هوية الشركة">
        <Row>
          <TextField name="name_ar" label="الاسم التجاري (عربي)" defaultValue={c.name_ar} required />
          <TextField name="name_en" label="Brand name (English)" dir="ltr" defaultValue={c.name_en} />
        </Row>
        <Row>
          <TextField name="legal_name_ar" label="الاسم القانوني (عربي)" defaultValue={c.legal_name_ar} optional />
          <TextField name="legal_name_en" label="Legal name (English)" dir="ltr" defaultValue={c.legal_name_en} optional />
        </Row>
        <Row>
          <TextField name="cr_number" label="رقم السجل التجاري" dir="ltr" defaultValue={c.cr_number} optional />
          <TextField name="fal_license" label="رقم رخصة فال" dir="ltr" defaultValue={c.fal_license} optional hint="رخصة الوساطة العقارية من الهيئة العامة للعقار. تظهر في التذييل." />
        </Row>
      </FormSection>
      <FormSection title="التواصل" description="تظهر في التذييل وصفحة اتصل بنا وزر واتساب العائم.">
        <Row cols={3}>
          <TextField name="phone" label="الهاتف" dir="ltr" defaultValue={c.phone} placeholder="+9661XXXXXXXX" optional />
          <TextField name="whatsapp" label="واتساب" dir="ltr" defaultValue={c.whatsapp} placeholder="9665XXXXXXXX" optional hint="بالصيغة الدولية بدون + أو أصفار بادئة." />
          <TextField name="email" label="البريد الإلكتروني" type="email" dir="ltr" defaultValue={c.email} optional />
        </Row>
        <Row>
          <TextField name="address_ar" label="العنوان (عربي)" defaultValue={c.address_ar} optional />
          <TextField name="address_en" label="Address (English)" dir="ltr" defaultValue={c.address_en} optional />
        </Row>
        <Row>
          <TextField name="hours_ar" label="ساعات العمل (عربي)" defaultValue={c.hours_ar} optional />
          <TextField name="hours_en" label="Working hours (English)" dir="ltr" defaultValue={c.hours_en} optional />
        </Row>
        <Row>
          <NumberField name="latitude" label="خط عرض المكتب" defaultValue={str(c.latitude)} optional />
          <NumberField name="longitude" label="خط طول المكتب" defaultValue={str(c.longitude)} optional />
        </Row>
        <CheckboxField name="is_demo" label="بيانات تواصل مؤقتة" hint="حدده ما دامت الأرقام أعلاه غير نهائية؛ يظهر تنبيه في لوحة التحكم." defaultChecked={c.is_demo ?? false} />
      </FormSection>
      <SaveBar />
    </AdminForm>
  );
}

const SOCIAL: [keyof SocialSettings, string][] = [
  ["x", "X (تويتر)"], ["instagram", "إنستغرام"], ["linkedin", "لينكدإن"], ["snapchat", "سناب شات"], ["tiktok", "تيك توك"], ["youtube", "يوتيوب"],
];

export function SocialForm({ action, value }: { action: Action; value: Partial<SocialSettings> }) {
  return (
    <AdminForm action={action} className="space-y-10">
      <FormSection title="حسابات التواصل الاجتماعي" description="الروابط الفارغة لا تظهر في الموقع.">
        <Row>
          {SOCIAL.map(([key, label]) => (
            <TextField key={key} name={key} label={label} type="url" dir="ltr" defaultValue={value[key]} placeholder="https://" optional />
          ))}
        </Row>
      </FormSection>
      <SaveBar />
    </AdminForm>
  );
}

export function HomeForm({ action, value }: { action: Action; value: Partial<HomeSettings> }) {
  const h = value;
  const stats = [0, 1, 2, 3].map((i) => h.stats?.[i]);
  const values = [0, 1, 2].map((i) => h.values?.[i]);
  return (
    <AdminForm action={action} className="space-y-10">
      <FormSection title="الواجهة الرئيسية (Hero)">
        <Row>
          <TextField name="hero_title_ar" label="العنوان الرئيسي (عربي)" defaultValue={h.hero_title_ar} required />
          <TextField name="hero_title_en" label="Headline (English)" dir="ltr" defaultValue={h.hero_title_en} />
        </Row>
        <Row>
          <TextAreaField name="hero_subtitle_ar" label="النص التعريفي (عربي)" rows={3} defaultValue={h.hero_subtitle_ar} />
          <TextAreaField name="hero_subtitle_en" label="Supporting text (English)" dir="ltr" rows={3} defaultValue={h.hero_subtitle_en} />
        </Row>
        <FileField name="hero_image_file" label="صورة الواجهة" accept="image/jpeg,image/png,image/webp" current={h.hero_image || null} hint="صورة أفقية عالية الدقة (٢٤٠٠ بكسل عرضاً على الأقل). تُعرض مع طبقة داكنة لضمان وضوح النص." />
      </FormSection>
      <FormSection title="من نحن (الصفحة الرئيسية)">
        <Row>
          <TextField name="about_title_ar" label="العنوان (عربي)" defaultValue={h.about_title_ar} />
          <TextField name="about_title_en" label="Title (English)" dir="ltr" defaultValue={h.about_title_en} />
        </Row>
        <Row>
          <TextAreaField name="about_body_ar" label="النص (عربي)" rows={5} defaultValue={h.about_body_ar} />
          <TextAreaField name="about_body_en" label="Text (English)" dir="ltr" rows={5} defaultValue={h.about_body_en} />
        </Row>
        <FileField name="about_image_file" label="صورة القسم" accept="image/jpeg,image/png,image/webp" current={h.about_image || null} />
      </FormSection>
      <FormSection title="الأرقام" description="أربعة مؤشرات تظهر في الصفحة الرئيسية وصفحة من نحن. اترك الصف فارغاً لإخفائه. استخدم أرقاماً موثّقة فقط.">
        {stats.map((s, i) => (
          <Row key={i} cols={3}>
            <TextField name={`stat_${i}_value`} label={`الرقم ${i + 1}`} dir="ltr" defaultValue={s?.value} placeholder="12" />
            <TextField name={`stat_${i}_label_ar`} label="الوصف (عربي)" defaultValue={s?.label_ar} />
            <TextField name={`stat_${i}_label_en`} label="Label (English)" dir="ltr" defaultValue={s?.label_en} />
          </Row>
        ))}
      </FormSection>
      <FormSection title="القيم">
        {values.map((v, i) => (
          <div key={i} className="space-y-3 border-b border-line pb-5 last:border-b-0">
            <Row>
              <TextField name={`value_${i}_title_ar`} label={`القيمة ${i + 1} (عربي)`} defaultValue={v?.title_ar} />
              <TextField name={`value_${i}_title_en`} label="Value (English)" dir="ltr" defaultValue={v?.title_en} />
            </Row>
            <Row>
              <TextField name={`value_${i}_body_ar`} label="الوصف (عربي)" defaultValue={v?.body_ar} />
              <TextField name={`value_${i}_body_en`} label="Description (English)" dir="ltr" defaultValue={v?.body_en} />
            </Row>
          </div>
        ))}
        <CheckboxField name="is_demo" label="محتوى مؤقت" hint="حدده إذا كانت الأرقام والنصوص أعلاه أمثلة لم تُعتمد بعد." defaultChecked={h.is_demo ?? false} />
      </FormSection>
      <SaveBar />
    </AdminForm>
  );
}

const CALC: [keyof CalculatorSettings, string, string][] = [
  ["rett_percent", "ضريبة التصرفات العقارية (%)", "تُطبّق على سعر العقار. النسبة النظامية الحالية ٥٪، مع إعفاء المسكن الأول ضمن حدود معينة."],
  ["brokerage_percent", "عمولة السعي (%)", "الحد الأعلى النظامي ٢٫٥٪ من قيمة الصفقة."],
  ["vat_on_brokerage_percent", "ضريبة القيمة المضافة على السعي (%)", ""],
  ["max_dbr_percent", "الحد الأعلى لنسبة الاستقطاع (%)", "نسبة الأقساط من الراتب. تختلف حسب البنك ومستوى الدخل."],
  ["min_down_payment_first_home", "الحد الأدنى للدفعة الأولى — المسكن الأول (%)", ""],
  ["min_down_payment_additional", "الحد الأدنى للدفعة الأولى — مسكن إضافي (%)", ""],
  ["min_down_payment_non_saudi", "الحد الأدنى للدفعة الأولى — غير السعوديين (%)", ""],
  ["max_age_at_maturity", "الحد الأعلى للعمر عند نهاية التمويل", ""],
  ["default_term_years", "المدة الافتراضية (سنة)", ""],
  ["max_term_years", "أقصى مدة في الحاسبة (سنة)", ""],
];

export function CalculatorForm({ action, value }: { action: Action; value: Partial<CalculatorSettings> }) {
  return (
    <AdminForm action={action} className="space-y-10">
      <FormSection
        title="افتراضات حاسبة التمويل"
        description="تُستخدم لحساب التكاليف ومؤشرات الأهلية التقديرية. راجعها دورياً مع الأنظمة وسياسات البنوك؛ الحاسبة تعرض نتائج تقديرية فقط."
      >
        <Row>
          {CALC.map(([key, label, hint]) => (
            <NumberField key={key} name={key} label={label} defaultValue={str(value[key])} hint={hint || undefined} required />
          ))}
        </Row>
      </FormSection>
      <SaveBar />
    </AdminForm>
  );
}

export function FeaturedForm({ action, projects, properties }: {
  action: Action;
  projects: { id: string; name_ar: string; is_featured: boolean }[];
  properties: { id: string; title_ar: string; is_featured: boolean; project: string | null }[];
}) {
  return (
    <AdminForm action={action} className="space-y-10">
      <FormSection title="المشاريع المميزة" description="تظهر في قسم «مشاريعنا» في الصفحة الرئيسية حسب ترتيب الظهور.">
        <div className="grid gap-2 sm:grid-cols-2">
          {projects.map((p) => (
            <label key={p.id} className="flex items-center gap-2.5 border border-line bg-ivory px-3 py-2 text-sm">
              <input type="checkbox" name="featured_projects" value={p.id} defaultChecked={p.is_featured} className="size-4 accent-burgundy" />
              {p.name_ar}
            </label>
          ))}
        </div>
      </FormSection>
      <FormSection title="العقارات المميزة" description="تظهر في قسم «عقارات مختارة» (أحدث ستة مميزة).">
        <div className="grid gap-2 sm:grid-cols-2">
          {properties.map((p) => (
            <label key={p.id} className="flex items-start gap-2.5 border border-line bg-ivory px-3 py-2 text-sm">
              <input type="checkbox" name="featured_properties" value={p.id} defaultChecked={p.is_featured} className="mt-1 size-4 accent-burgundy" />
              <span>
                {p.title_ar}
                {p.project ? <span className="block text-xs text-muted">{p.project}</span> : null}
              </span>
            </label>
          ))}
        </div>
      </FormSection>
      <SaveBar />
    </AdminForm>
  );
}
