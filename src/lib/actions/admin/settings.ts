"use server";

import { updateTag } from "next/cache";
import { sql } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { TAGS } from "@/lib/data/public";
import { logActivity } from "@/lib/admin/activity";
import { bool, fail, longText, num, safeUrl, success, text, type AdminFormState, type FieldErrors } from "@/lib/admin/form";
import { dropIfReplaced, uploadMessage, uploadOne } from "@/lib/admin/media";
import type { CalculatorSettings, CompanySettings, HomeSettings, SocialSettings } from "@/lib/types";

async function readSetting<T>(key: string): Promise<Partial<T>> {
  const [row] = await sql<{ value: Partial<T> }[]>`select value from site_settings where key = ${key}`;
  return row?.value ?? {};
}

async function writeSetting(key: string, value: unknown, actorId: string, summary: string) {
  await sql`insert into site_settings (key, value, updated_at) values (${key}, ${sql.json(value as never)}, now())
    on conflict (key) do update set value = excluded.value, updated_at = now()`;
  await logActivity(actorId, `settings.${key}`, "settings", null, summary);
  updateTag(TAGS.settings);
}

export async function saveCompany(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const me = await requireAdmin("admin");
  const e: FieldErrors = {};
  const name_ar = text(fd, "name_ar", 120);
  if (name_ar.length < 2) e.name_ar = "أدخل اسم الشركة.";
  const phone = text(fd, "phone", 30).replace(/[^\d+]/g, "");
  if (phone && !/^\+?\d{8,15}$/.test(phone)) e.phone = "رقم هاتف غير صحيح.";
  const whatsapp = text(fd, "whatsapp", 30).replace(/\D/g, "");
  if (whatsapp && !/^\d{10,15}$/.test(whatsapp)) e.whatsapp = "اكتب الرقم بالصيغة الدولية بدون + (مثال: 9665XXXXXXXX).";
  const email = text(fd, "email", 200);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "بريد غير صحيح.";
  const lat = num(fd, "latitude");
  const lng = num(fd, "longitude");
  if ((lat == null) !== (lng == null)) e.latitude = "أدخل الإحداثيين معاً أو اتركهما فارغين.";
  if (Object.keys(e).length) return fail(e);

  const value: CompanySettings = {
    name_ar,
    name_en: text(fd, "name_en", 120),
    legal_name_ar: text(fd, "legal_name_ar", 200),
    legal_name_en: text(fd, "legal_name_en", 200),
    phone,
    whatsapp,
    email,
    address_ar: text(fd, "address_ar", 300),
    address_en: text(fd, "address_en", 300),
    hours_ar: text(fd, "hours_ar", 200),
    hours_en: text(fd, "hours_en", 200),
    cr_number: text(fd, "cr_number", 40),
    fal_license: text(fd, "fal_license", 40),
    latitude: lat,
    longitude: lng,
    is_demo: bool(fd, "is_demo"),
  };
  await writeSetting("company", value, me.id, "تحديث بيانات الشركة والتواصل");
  return success();
}

const SOCIAL_KEYS = ["x", "instagram", "linkedin", "snapchat", "tiktok", "youtube"] as const;

export async function saveSocial(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const me = await requireAdmin("admin");
  const e: FieldErrors = {};
  const value = {} as SocialSettings;
  for (const key of SOCIAL_KEYS) {
    const url = safeUrl(fd, key);
    if (url === undefined) e[key] = "أدخل رابط https كاملاً.";
    value[key] = url ?? "";
  }
  if (Object.keys(e).length) return fail(e);
  await writeSetting("social", value, me.id, "تحديث روابط التواصل الاجتماعي");
  return success();
}

export async function saveHome(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const me = await requireAdmin("admin");
  const e: FieldErrors = {};
  const current = await readSetting<HomeSettings>("home");
  const hero_title_ar = text(fd, "hero_title_ar", 160);
  if (hero_title_ar.length < 4) e.hero_title_ar = "أدخل العنوان الرئيسي.";
  if (Object.keys(e).length) return fail(e);

  let heroImage = current.hero_image ?? "";
  let aboutImage = current.about_image ?? "";
  try {
    const hero = await uploadOne(fd, "hero_image_file", "site", "image");
    if (hero) heroImage = hero.url;
    const about = await uploadOne(fd, "about_image_file", "site", "image");
    if (about) aboutImage = about.url;
  } catch (err) {
    return fail({ hero_image_file: uploadMessage(err) }, uploadMessage(err));
  }

  const stats = [0, 1, 2, 3]
    .map((i) => ({
      value: text(fd, `stat_${i}_value`, 20),
      label_ar: text(fd, `stat_${i}_label_ar`, 60),
      label_en: text(fd, `stat_${i}_label_en`, 60),
    }))
    .filter((s) => s.value && s.label_ar);
  const values = [0, 1, 2]
    .map((i) => ({
      title_ar: text(fd, `value_${i}_title_ar`, 60),
      title_en: text(fd, `value_${i}_title_en`, 60),
      body_ar: text(fd, `value_${i}_body_ar`, 240),
      body_en: text(fd, `value_${i}_body_en`, 240),
    }))
    .filter((v) => v.title_ar);

  const value: HomeSettings = {
    hero_title_ar,
    hero_title_en: text(fd, "hero_title_en", 160),
    hero_subtitle_ar: text(fd, "hero_subtitle_ar", 400),
    hero_subtitle_en: text(fd, "hero_subtitle_en", 400),
    hero_image: heroImage,
    about_title_ar: text(fd, "about_title_ar", 160),
    about_title_en: text(fd, "about_title_en", 160),
    about_body_ar: longText(fd, "about_body_ar", 3000),
    about_body_en: longText(fd, "about_body_en", 3000),
    about_image: aboutImage,
    stats,
    values,
    is_demo: bool(fd, "is_demo"),
  };
  await writeSetting("home", value, me.id, "تحديث محتوى الصفحة الرئيسية");
  await dropIfReplaced(current.hero_image, heroImage);
  await dropIfReplaced(current.about_image, aboutImage);
  return success();
}

const CALC_LIMITS: Record<keyof CalculatorSettings, [number, number]> = {
  rett_percent: [0, 20],
  brokerage_percent: [0, 10],
  vat_on_brokerage_percent: [0, 30],
  max_dbr_percent: [10, 100],
  min_down_payment_first_home: [0, 100],
  min_down_payment_additional: [0, 100],
  min_down_payment_non_saudi: [0, 100],
  max_age_at_maturity: [40, 90],
  default_term_years: [1, 40],
  max_term_years: [1, 40],
};

export async function saveCalculator(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const me = await requireAdmin("admin");
  const e: FieldErrors = {};
  const value = {} as CalculatorSettings;
  for (const [key, [min, max]] of Object.entries(CALC_LIMITS) as [keyof CalculatorSettings, [number, number]][]) {
    const n = num(fd, key);
    if (n == null || n < min || n > max) e[key] = `القيمة بين ${min} و ${max}.`;
    else value[key] = n;
  }
  if (!e.default_term_years && !e.max_term_years && value.default_term_years > value.max_term_years) {
    e.default_term_years = "المدة الافتراضية أكبر من الحد الأعلى.";
  }
  if (Object.keys(e).length) return fail(e);
  value.default_term_years = Math.round(value.default_term_years);
  value.max_term_years = Math.round(value.max_term_years);
  await writeSetting("calculator", value, me.id, "تحديث افتراضات حاسبة التمويل");
  return success();
}

/** Sets which published projects and properties appear on the homepage. */
export async function saveFeatured(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const me = await requireAdmin();
  const ids = (name: string) =>
    fd.getAll(name).filter((v): v is string => typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v)).slice(0, 200);
  const projectIds = ids("featured_projects");
  const propertyIds = ids("featured_properties");
  await sql.begin(async (tx) => {
    await tx`update projects set is_featured = (id = any(${projectIds}::uuid[])) where is_featured <> (id = any(${projectIds}::uuid[]))`;
    await tx`update properties set is_featured = (id = any(${propertyIds}::uuid[])) where is_featured <> (id = any(${propertyIds}::uuid[]))`;
  });
  await logActivity(me.id, "settings.featured", "settings", null, `تحديث المميز: ${projectIds.length} مشروع، ${propertyIds.length} عقار`);
  updateTag(TAGS.projects);
  updateTag(TAGS.properties);
  return success("تم تحديث العناصر المميزة.");
}
