"use server";

import { updateTag } from "next/cache";
import { sql } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { TAGS } from "@/lib/data/public";
import { logActivity } from "@/lib/admin/activity";
import { fail, int, success, text, uuid, type AdminFormState, type FieldErrors } from "@/lib/admin/form";
import { slugify, uniqueSlug } from "@/lib/admin/slug";

function bust() {
  updateTag(TAGS.locations);
  updateTag(TAGS.properties);
  updateTag(TAGS.projects);
}

function readNames(fd: FormData): { e: FieldErrors; name_ar: string; name_en: string } {
  const e: FieldErrors = {};
  const name_ar = text(fd, "name_ar", 120);
  const name_en = text(fd, "name_en", 120);
  if (name_ar.length < 2) e.name_ar = "أدخل الاسم بالعربية.";
  return { e, name_ar, name_en };
}

export async function saveCity(id: string | null, _prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const me = await requireAdmin();
  const { e, name_ar, name_en } = readNames(fd);
  if (Object.keys(e).length) return fail(e);
  const slug = await uniqueSlug("cities", text(fd, "slug", 60) || name_en, "city", id ?? undefined);
  const values = { slug, name_ar, name_en, sort_order: int(fd, "sort_order") ?? 0 };
  if (id) await sql`update cities set ${sql(values)} where id = ${id}`;
  else await sql`insert into cities ${sql(values)}`;
  await logActivity(me.id, id ? "city.updated" : "city.created", "city", id, `${id ? "تعديل" : "إضافة"} مدينة: ${name_ar}`);
  bust();
  return success(id ? "تم حفظ المدينة." : "تمت إضافة المدينة.");
}

export async function deleteCity(id: string): Promise<void> {
  const me = await requireAdmin("admin");
  const [row] = await sql<{ name_ar: string }[]>`delete from cities where id = ${id} returning name_ar`;
  if (!row) return;
  await logActivity(me.id, "city.deleted", "city", id, `حذف مدينة: ${row.name_ar}`);
  bust();
}

export async function saveNeighborhood(id: string | null, _prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const me = await requireAdmin();
  const { e, name_ar, name_en } = readNames(fd);
  const cityId = uuid(fd, "city_id");
  if (!cityId) e.city_id = "اختر المدينة.";
  if (Object.keys(e).length) return fail(e);
  let slug = slugify(text(fd, "slug", 60) || name_en) || `area-${Math.random().toString(36).slice(2, 7)}`;
  for (let i = 2; ; i++) {
    const [taken] = await sql`select 1 from neighborhoods where city_id = ${cityId} and slug = ${slug} ${id ? sql`and id <> ${id}` : sql``}`;
    if (!taken) break;
    slug = `${slug.replace(/-\d+$/, "")}-${i}`;
  }
  const values = { city_id: cityId!, slug, name_ar, name_en, sort_order: int(fd, "sort_order") ?? 0 };
  if (id) await sql`update neighborhoods set ${sql(values)} where id = ${id}`;
  else await sql`insert into neighborhoods ${sql(values)}`;
  await logActivity(me.id, id ? "neighborhood.updated" : "neighborhood.created", "neighborhood", id, `${id ? "تعديل" : "إضافة"} حي: ${name_ar}`);
  bust();
  return success(id ? "تم حفظ الحي." : "تمت إضافة الحي.");
}

export async function deleteNeighborhood(id: string): Promise<void> {
  const me = await requireAdmin();
  const [row] = await sql<{ name_ar: string }[]>`delete from neighborhoods where id = ${id} returning name_ar`;
  if (!row) return;
  await logActivity(me.id, "neighborhood.deleted", "neighborhood", id, `حذف حي: ${row.name_ar}`);
  bust();
}
