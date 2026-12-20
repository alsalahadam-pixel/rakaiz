"use client";

import type { AdminFormState } from "@/lib/admin/form";
import { PROJECT_STATUSES, PROPERTY_TYPES } from "@/lib/catalog";
import { getDictionary } from "@/lib/i18n";
import { AdminForm, FormMessage, SaveBar, SubmitButton } from "../admin-form";
import { CheckboxField, CheckboxGroup, FileField, FormSection, NumberField, Row, SelectField, TextAreaField, TextField } from "../fields";
import { ImageManager, type ManagedImage } from "../image-manager";
import { LocationSelect, type CityOption } from "../location-select";

const t = getDictionary("ar");
const opts = (values: readonly string[], labels: Record<string, string>) => values.map((v) => ({ value: v, label: labels[v] ?? v }));
const str = (v: number | null | undefined) => (v == null ? "" : String(v));

export interface EditableProject {
  slug: string;
  name_ar: string;
  name_en: string;
  tagline_ar: string;
  tagline_en: string;
  description_ar: string;
  description_en: string;
  city_id: string | null;
  neighborhood_id: string | null;
  address_ar: string;
  address_en: string;
  latitude: number | null;
  longitude: number | null;
  map_url: string | null;
  video_url: string | null;
  video_poster: string | null;
  starting_price: number | null;
  status: string;
  completion_date: string | null;
  completion_percent: number | null;
  property_types: string[];
  features_ar: string[];
  features_en: string[];
  total_units: number | null;
  is_published: boolean;
  is_featured: boolean;
  is_demo: boolean;
  sort_order: number;
}

export function ProjectEditor({ action, project, images, cities }: {
  action: (s: AdminFormState, fd: FormData) => Promise<AdminFormState>;
  project: EditableProject | null;
  images: ManagedImage[];
  cities: CityOption[];
}) {
  const p = project;
  return (
    <AdminForm action={action} className="space-y-10">
      <FormSection title="البيانات الأساسية">
        <Row>
          <TextField name="name_ar" label="اسم المشروع (عربي)" defaultValue={p?.name_ar} required />
          <TextField name="name_en" label="Project name (English)" dir="ltr" defaultValue={p?.name_en} optional />
        </Row>
        <Row>
          <TextField name="tagline_ar" label="سطر تعريفي (عربي)" defaultValue={p?.tagline_ar} optional />
          <TextField name="tagline_en" label="Tagline (English)" dir="ltr" defaultValue={p?.tagline_en} optional />
        </Row>
        <TextAreaField name="description_ar" label="وصف المشروع (عربي)" rows={7} defaultValue={p?.description_ar} optional hint="افصل الفقرات بسطر فارغ." />
        <TextAreaField name="description_en" label="Description (English)" dir="ltr" rows={5} defaultValue={p?.description_en} optional />
        <TextField name="slug" label="الرابط المختصر (slug)" dir="ltr" defaultValue={p?.slug} optional hint="يُولَّد من الاسم الإنجليزي إذا تُرك فارغاً." />
      </FormSection>

      <FormSection title="الحالة والأسعار">
        <Row cols={3}>
          <SelectField name="status" label="حالة المشروع" defaultValue={p?.status ?? "under_construction"} options={opts(PROJECT_STATUSES, t.projectStatus)} />
          <NumberField name="starting_price" label="الأسعار تبدأ من (ر.س)" defaultValue={str(p?.starting_price)} optional />
          <NumberField name="total_units" label="إجمالي الوحدات" defaultValue={str(p?.total_units)} optional hint="اتركه فارغاً إذا لم يُحدَّد." />
        </Row>
        <Row>
          <TextField name="completion_date" label="موعد التسليم المتوقع" type="date" dir="ltr" defaultValue={p?.completion_date ?? ""} optional />
          <NumberField name="completion_percent" label="نسبة الإنجاز (%)" defaultValue={str(p?.completion_percent)} optional />
        </Row>
        <CheckboxGroup name="property_types" label="أنواع الوحدات" options={opts(PROPERTY_TYPES, t.propertyTypes)} defaultValues={p?.property_types ?? []} columns={4} />
      </FormSection>

      <FormSection title="الموقع">
        <LocationSelect cities={cities} cityId={p?.city_id} neighborhoodId={p?.neighborhood_id} />
        <Row>
          <TextField name="address_ar" label="العنوان (عربي)" defaultValue={p?.address_ar} optional />
          <TextField name="address_en" label="Address (English)" dir="ltr" defaultValue={p?.address_en} optional />
        </Row>
        <TextField name="map_url" label="رابط خرائط Google" type="url" dir="ltr" defaultValue={p?.map_url ?? ""} optional hint="لعرض خريطة مضمّنة على الصفحة أدخل الإحداثيات أيضاً." />
        <Row>
          <NumberField name="latitude" label="خط العرض" defaultValue={str(p?.latitude)} optional placeholder="21.5433" />
          <NumberField name="longitude" label="خط الطول" defaultValue={str(p?.longitude)} optional placeholder="39.1728" />
        </Row>
      </FormSection>

      <FormSection title="مزايا المشروع" description="ميزة واحدة في كل سطر.">
        <Row>
          <TextAreaField name="features_ar" label="المزايا (عربي)" rows={7} defaultValue={p?.features_ar.join("\n")} optional />
          <TextAreaField name="features_en" label="Features (English)" dir="ltr" rows={7} defaultValue={p?.features_en.join("\n")} optional />
        </Row>
      </FormSection>

      <FormSection title="الصور والفيديو">
        <ImageManager initial={images} />
        <TextField name="video_url" label="رابط فيديو MP4" dir="ltr" defaultValue={p?.video_url ?? ""} optional />
        <Row>
          <FileField name="video_file" label="رفع فيديو الجولة" accept="video/mp4,video/webm" preview="video" current={p?.video_url} removeName="remove_video" hint="MP4 أو WebM حتى ٥٥ ميجابايت." />
          <FileField name="video_poster_file" label="صورة غلاف الفيديو" accept="image/jpeg,image/png,image/webp" current={p?.video_poster} />
        </Row>
        <input type="hidden" name="video_poster" value={p?.video_poster ?? ""} />
      </FormSection>

      <FormSection title="النشر">
        <CheckboxField name="is_published" label="منشور على الموقع" defaultChecked={p?.is_published ?? true} />
        <CheckboxField name="is_featured" label="مميز في الصفحة الرئيسية" defaultChecked={p?.is_featured ?? false} />
        <CheckboxField name="is_demo" label="بيانات تجريبية" hint="يظهر للزوار وسم «مشروع تجريبي»." defaultChecked={p?.is_demo ?? false} />
        <NumberField name="sort_order" label="ترتيب الظهور" defaultValue={str(p?.sort_order ?? 0)} hint="الأصغر يظهر أولاً." className="sm:max-w-40" />
      </FormSection>

      <SaveBar label={p ? "حفظ التغييرات" : "إضافة المشروع"} />
    </AdminForm>
  );
}

export function DocumentUploadForm({ action }: { action: (s: AdminFormState, fd: FormData) => Promise<AdminFormState> }) {
  return (
    <AdminForm action={action} resetOnSuccess className="grid gap-4 sm:grid-cols-2">
      <TextField name="doc_title_ar" label="عنوان المستند (عربي)" placeholder="بروشور المشروع" required />
      <TextField name="doc_title_en" label="Title (English)" dir="ltr" placeholder="Project brochure" optional />
      <FileField name="doc_file" label="ملف PDF" accept="application/pdf" preview="link" hint="حتى ٢٠ ميجابايت." className="sm:col-span-2" />
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <SubmitButton variant="outline" size="sm">رفع المستند</SubmitButton>
        <FormMessage />
      </div>
    </AdminForm>
  );
}
