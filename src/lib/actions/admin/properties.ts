"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { AMENITIES, AVAILABILITY, FACING, PAYMENT_OPTIONS, PROPERTY_TYPES, PURPOSES } from "@/lib/catalog";
import { TAGS } from "@/lib/data/public";
import { logActivity } from "@/lib/admin/activity";
import { bool, fail, int, longText, num, oneOf, optText, pickList, safeUrl, success, text, uuid, type AdminFormState, type FieldErrors } from "@/lib/admin/form";
import { dropIfReplaced, keptImages, replaceGallery, uploadImages, uploadMessage, uploadOne } from "@/lib/admin/media";
import { uniqueSlug } from "@/lib/admin/slug";
import { deleteStoredFile } from "@/lib/storage";

function bust() {
  updateTag(TAGS.properties);
  updateTag(TAGS.projects);
}

export async function saveProperty(id: string | null, _prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const me = await requireAdmin();
  const e: FieldErrors = {};

  const title_ar = text(fd, "title_ar", 200);
  const title_en = text(fd, "title_en", 200);
  if (title_ar.length < 3) e.title_ar = "أدخل عنواناً عربياً (٣ أحرف على الأقل).";
  const price = num(fd, "price");
  if (price == null || price < 0 || price > 1e11) e.price = "أدخل سعراً صحيحاً.";
  const area = num(fd, "area_sqm");
  if (area == null || area <= 0 || area > 1e7) e.area_sqm = "أدخل المساحة بالمتر المربع.";
  const cityId = uuid(fd, "city_id");
  if (!cityId) e.city_id = "اختر المدينة.";
  let hoodId = uuid(fd, "neighborhood_id");
  if (cityId && hoodId) {
    const [ok] = await sql`select 1 from neighborhoods where id = ${hoodId} and city_id = ${cityId}`;
    if (!ok) hoodId = null;
  }
  const projectId = uuid(fd, "project_id");
  if (projectId) {
    const [ok] = await sql`select 1 from projects where id = ${projectId}`;
    if (!ok) e.project_id = "المشروع غير موجود.";
  }
  const lat = num(fd, "latitude");
  const lng = num(fd, "longitude");
  if ((lat == null) !== (lng == null)) e.latitude = "أدخل خط العرض وخط الطول معاً أو اتركهما فارغين.";
  if (lat != null && (lat < -90 || lat > 90)) e.latitude = "خط العرض غير صحيح.";
  if (lng != null && (lng < -180 || lng > 180)) e.longitude = "خط الطول غير صحيح.";
  const mapUrl = safeUrl(fd, "map_url");
  if (mapUrl === undefined) e.map_url = "أدخل رابط https صحيحاً.";
  let videoUrl = safeUrl(fd, "video_url", { allowRelative: true });
  if (videoUrl === undefined) e.video_url = "أدخل رابط فيديو صحيحاً (https أو مسار داخلي).";
  const yearBuilt = int(fd, "year_built");
  if (yearBuilt != null && (yearBuilt < 1900 || yearBuilt > 2100)) e.year_built = "سنة غير صحيحة.";
  const counts = { bedrooms: int(fd, "bedrooms") ?? 0, bathrooms: int(fd, "bathrooms") ?? 0 };
  if (counts.bedrooms < 0 || counts.bedrooms > 100) e.bedrooms = "قيمة غير صحيحة.";
  if (counts.bathrooms < 0 || counts.bathrooms > 100) e.bathrooms = "قيمة غير صحيحة.";
  if (Object.keys(e).length) return fail(e);

  const [current] = id
    ? await sql<{ slug: string; video_url: string | null; is_published: boolean; published_at: Date | null }[]>`
        select slug, video_url, is_published, published_at from properties where id = ${id}`
    : [];
  if (id && !current) return { status: "error", message: "العقار غير موجود أو حُذف." };

  // Uploads
  let images = keptImages(fd);
  try {
    images = [...images, ...(await uploadImages(fd, "new_images", "properties"))];
    const video = await uploadOne(fd, "video_file", "videos", "video");
    if (video) videoUrl = video.url;
  } catch (err) {
    return fail({ new_images: uploadMessage(err) }, uploadMessage(err));
  }
  if (bool(fd, "remove_video")) videoUrl = null;

  const slug = await uniqueSlug("properties", text(fd, "slug", 80) || title_en || current?.slug || "", "property", id ?? undefined);
  const isPublished = bool(fd, "is_published");
  const values = {
    slug,
    title_ar,
    title_en,
    description_ar: longText(fd, "description_ar"),
    description_en: longText(fd, "description_en"),
    property_type: oneOf(fd, "property_type", PROPERTY_TYPES, "apartment"),
    purpose: oneOf(fd, "purpose", PURPOSES, "residential"),
    availability: oneOf(fd, "availability", AVAILABILITY, "available"),
    price: price!,
    city_id: cityId,
    neighborhood_id: hoodId,
    project_id: projectId,
    address_ar: text(fd, "address_ar", 300),
    address_en: text(fd, "address_en", 300),
    latitude: lat,
    longitude: lng,
    map_url: mapUrl ?? null,
    video_url: videoUrl ?? null,
    bedrooms: counts.bedrooms,
    bathrooms: counts.bathrooms,
    area_sqm: area!,
    land_area_sqm: num(fd, "land_area_sqm"),
    floor_number: int(fd, "floor_number"),
    year_built: yearBuilt,
    parking_spaces: int(fd, "parking_spaces"),
    street_width_m: int(fd, "street_width_m"),
    facing: (() => {
      const f = text(fd, "facing", 20);
      return (FACING as readonly string[]).includes(f) ? f : null;
    })(),
    amenities: pickList(fd, "amenities", AMENITIES),
    payment_options: pickList(fd, "payment_options", PAYMENT_OPTIONS),
    expected_annual_rent: num(fd, "expected_annual_rent"),
    cover_image: images[0]?.url ?? null,
    is_published: isPublished,
    is_featured: bool(fd, "is_featured"),
    is_demo: bool(fd, "is_demo"),
  };
  if (values.payment_options.length === 0) values.payment_options = ["cash"];

  let entityId = id;
  if (id) {
    await sql`update properties set ${sql(values)},
      published_at = ${isPublished && !current!.published_at ? sql`now()` : sql`published_at`}
      where id = ${id}`;
    await dropIfReplaced(current!.video_url, values.video_url);
  } else {
    const [row] = await sql<{ id: string }[]>`
      insert into properties ${sql({ ...values, published_at: isPublished ? new Date() : null })} returning id`;
    entityId = row.id;
  }
  await replaceGallery("property_images", "property_id", entityId!, images);
  await logActivity(me.id, id ? "property.updated" : "property.created", "property", entityId, `${id ? "تعديل" : "إضافة"} عقار: ${title_ar}`);
  bust();
  if (!id) redirect(`/admin/properties/${entityId}?saved=1`);
  return success();
}

export async function deleteProperty(id: string): Promise<void> {
  const me = await requireAdmin();
  const [row] = await sql<{ title_ar: string; video_url: string | null }[]>`select title_ar, video_url from properties where id = ${id}`;
  if (!row) return;
  const imgs = await sql<{ url: string }[]>`select url from property_images where property_id = ${id}`;
  await sql`delete from properties where id = ${id}`;
  await Promise.all([...imgs.map((i) => deleteStoredFile(i.url)), deleteStoredFile(row.video_url)]);
  await logActivity(me.id, "property.deleted", "property", id, `حذف عقار: ${row.title_ar}`);
  bust();
  redirect("/admin/properties?deleted=1");
}

export async function togglePropertyFlag(id: string, flag: "is_published" | "is_featured"): Promise<void> {
  const me = await requireAdmin();
  const column = flag === "is_published" ? "is_published" : "is_featured";
  const [row] = await sql<{ title_ar: string; value: boolean }[]>`
    update properties set ${sql(column)} = not ${sql(column)},
      published_at = case when ${column === "is_published"} and published_at is null then now() else published_at end
    where id = ${id} returning title_ar, ${sql(column)} as value`;
  if (!row) return;
  await logActivity(me.id, `property.${column}`, "property", id, `${row.value ? "تفعيل" : "إلغاء"} ${column === "is_published" ? "النشر" : "التمييز"}: ${row.title_ar}`);
  bust();
}
