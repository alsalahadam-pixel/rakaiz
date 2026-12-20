"use client";

import { useState } from "react";
import type { AdminFormState } from "@/lib/admin/form";
import { AMENITIES, AVAILABILITY, FACING, PAYMENT_OPTIONS, PROPERTY_TYPES, PURPOSES } from "@/lib/catalog";
import { getDictionary } from "@/lib/i18n";
import { AdminForm, SaveBar } from "../admin-form";
import { CheckboxField, CheckboxGroup, FileField, FormSection, NumberField, Row, SelectField, TextAreaField, TextField } from "../fields";
import { ImageManager, type ManagedImage } from "../image-manager";
import { LocationSelect, type CityOption } from "../location-select";

const t = getDictionary("ar");
const opts = (values: readonly string[], labels: Record<string, string>) => values.map((v) => ({ value: v, label: labels[v] ?? v }));

export interface EditableProperty {
  slug: string;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  property_type: string;
  purpose: string;
  availability: string;
  price: number;
  city_id: string | null;
  neighborhood_id: string | null;
  project_id: string | null;
  address_ar: string;
  address_en: string;
  latitude: number | null;
  longitude: number | null;
  map_url: string | null;
  video_url: string | null;
  bedrooms: number;
  bathrooms: number;
  area_sqm: number;
  land_area_sqm: number | null;
  floor_number: number | null;
  year_built: number | null;
  parking_spaces: number | null;
  street_width_m: number | null;
  facing: string | null;
  amenities: string[];
  payment_options: string[];
  expected_annual_rent: number | null;
  is_published: boolean;
  is_featured: boolean;
  is_demo: boolean;
}

type ProjectOption = { id: string; name_ar: string; city_id: string | null; neighborhood_id: string | null };

const str = (v: number | null | undefined) => (v == null ? "" : String(v));

export function PropertyEditor({
  action, property, images, cities, projects, defaults,
}: {
  action: (s: AdminFormState, fd: FormData) => Promise<AdminFormState>;
  property: EditableProperty | null;
  images: ManagedImage[];
  cities: CityOption[];
  projects: ProjectOption[];
  defaults?: { project_id?: string };
}) {
  const p = property;
  const initialProject = p?.project_id ?? defaults?.project_id ?? "";
  const [projectId, setProjectId] = useState(initialProject);
  const linked = projects.find((x) => x.id === projectId);
  // New units inherit the project's location; existing records keep their own.
  const cityId = p?.city_id ?? linked?.city_id ?? null;
  const hoodId = p?.neighborhood_id ?? linked?.neighborhood_id ?? null;

  return (
    <AdminForm action={action} className="space-y-10">
      <FormSection title="البيانات الأساسية" description="العنوان العربي إلزامي. الإنجليزي يظهر في النسخة الإنجليزية من الموقع.">
        <Row>
          <TextField name="title_ar" label="عنوان العقار (عربي)" defaultValue={p?.title_ar} required />
          <TextField name="title_en" label="Title (English)" dir="ltr" defaultValue={p?.title_en} optional />
        </Row>
        <Row cols={3}>
          <SelectField name="property_type" label="نوع العقار" defaultValue={p?.property_type ?? "apartment"} options={opts(PROPERTY_TYPES, t.propertyTypes)} />
          <SelectField name="purpose" label="الغرض" defaultValue={p?.purpose ?? "residential"} options={opts(PURPOSES, t.purposes)} />
          <SelectField name="availability" label="التوفر" defaultValue={p?.availability ?? "available"} options={opts(AVAILABILITY, t.availability)} />
        </Row>
        <TextAreaField name="description_ar" label="الوصف (عربي)" rows={6} defaultValue={p?.description_ar} optional hint="افصل الفقرات بسطر فارغ." />
        <TextAreaField name="description_en" label="Description (English)" dir="ltr" rows={5} defaultValue={p?.description_en} optional />
        <TextField
          name="slug"
          label="الرابط المختصر (slug)"
          dir="ltr"
          defaultValue={p?.slug}
          optional
          hint="حروف إنجليزية وأرقام وشرطات. يُولَّد تلقائياً من العنوان الإنجليزي إذا تُرك فارغاً."
        />
      </FormSection>

      <FormSection title="السعر وطرق الدفع">
        <Row>
          <NumberField name="price" label="السعر (ر.س)" defaultValue={str(p?.price)} required />
          <NumberField name="expected_annual_rent" label="الإيجار السنوي المتوقع (ر.س)" defaultValue={str(p?.expected_annual_rent)} optional hint="يُستخدم لتعبئة حاسبة العائد الاستثماري مسبقاً." />
        </Row>
        <CheckboxGroup name="payment_options" label="طرق الدفع المتاحة" options={opts(PAYMENT_OPTIONS, t.paymentOptions)} defaultValues={p?.payment_options ?? ["cash", "bank_financing"]} columns={4} />
      </FormSection>

      <FormSection title="الموقع والمشروع" description="ربط العقار بمشروع يجعله يظهر ضمن وحدات المشروع.">
        <SelectField
          name="project_id"
          label="المشروع"
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          placeholder="— عقار مستقل —"
          options={projects.map((x) => ({ value: x.id, label: x.name_ar }))}
        />
        <LocationSelect key={projectId || "none"} cities={cities} cityId={cityId} neighborhoodId={hoodId} required />
        <Row>
          <TextField name="address_ar" label="العنوان التفصيلي (عربي)" defaultValue={p?.address_ar} optional />
          <TextField name="address_en" label="Address (English)" dir="ltr" defaultValue={p?.address_en} optional />
        </Row>
        <TextField
          name="map_url"
          label="رابط خرائط Google"
          dir="ltr"
          type="url"
          defaultValue={p?.map_url ?? ""}
          optional
          hint="يظهر زر «فتح في خرائط Google». لعرض خريطة مضمّنة أدخل الإحداثيات أيضاً."
        />
        <Row>
          <NumberField name="latitude" label="خط العرض" defaultValue={str(p?.latitude)} optional placeholder="21.5433" />
          <NumberField name="longitude" label="خط الطول" defaultValue={str(p?.longitude)} optional placeholder="39.1728" />
        </Row>
      </FormSection>

      <FormSection title="المواصفات">
        <Row cols={4}>
          <NumberField name="bedrooms" label="الغرف" defaultValue={str(p?.bedrooms ?? 0)} />
          <NumberField name="bathrooms" label="دورات المياه" defaultValue={str(p?.bathrooms ?? 0)} />
          <NumberField name="area_sqm" label="المساحة (م²)" defaultValue={str(p?.area_sqm)} required />
          <NumberField name="land_area_sqm" label="مساحة الأرض (م²)" defaultValue={str(p?.land_area_sqm)} optional />
        </Row>
        <Row cols={4}>
          <NumberField name="floor_number" label="الدور" defaultValue={str(p?.floor_number)} optional />
          <NumberField name="year_built" label="سنة البناء" defaultValue={str(p?.year_built)} optional />
          <NumberField name="parking_spaces" label="المواقف" defaultValue={str(p?.parking_spaces)} optional />
          <NumberField name="street_width_m" label="عرض الشارع (م)" defaultValue={str(p?.street_width_m)} optional />
        </Row>
        <SelectField name="facing" label="الواجهة" defaultValue={p?.facing ?? ""} placeholder="— غير محدد —" options={opts(FACING, t.facing)} className="sm:max-w-xs" />
        <CheckboxGroup name="amenities" label="المزايا" options={opts(AMENITIES, t.amenities)} defaultValues={p?.amenities ?? []} columns={4} />
      </FormSection>

      <FormSection title="الصور والفيديو">
        <ImageManager initial={images} />
        <TextField
          name="video_url"
          label="رابط فيديو MP4"
          dir="ltr"
          defaultValue={p?.video_url ?? ""}
          optional
          hint="رابط https لملف MP4 أو مسار داخلي، أو ارفع ملفاً أدناه."
        />
        <FileField name="video_file" label="رفع فيديو" accept="video/mp4,video/webm" preview="video" current={p?.video_url} removeName="remove_video" hint="MP4 أو WebM حتى ٥٥ ميجابايت." />
      </FormSection>

      <FormSection title="النشر">
        <CheckboxField name="is_published" label="منشور على الموقع" defaultChecked={p?.is_published ?? true} />
        <CheckboxField name="is_featured" label="مميز في الصفحة الرئيسية" defaultChecked={p?.is_featured ?? false} />
        <CheckboxField
          name="is_demo"
          label="بيانات تجريبية"
          hint="يظهر للزوار وسم «عرض تجريبي». ألغِ التحديد عندما يكون العقار حقيقياً وموثّقاً."
          defaultChecked={p?.is_demo ?? false}
        />
      </FormSection>

      <SaveBar label={p ? "حفظ التغييرات" : "إضافة العقار"} />
    </AdminForm>
  );
}
