"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { PROJECT_STATUSES, PROPERTY_TYPES } from "@/lib/catalog";
import { TAGS } from "@/lib/data/public";
import { logActivity } from "@/lib/admin/activity";
import {
  bool, fail, int, isoDate, lines, longText, num, oneOf, pickList, safeUrl, success, text, uuid,
  type AdminFormState, type FieldErrors,
} from "@/lib/admin/form";
import { dropIfReplaced, keptImages, replaceGallery, uploadImages, uploadMessage, uploadOne } from "@/lib/admin/media";
import { uniqueSlug } from "@/lib/admin/slug";
import { deleteStoredFile } from "@/lib/storage";

function bust() {
  updateTag(TAGS.projects);
  updateTag(TAGS.properties);
}

export async function saveProject(id: string | null, _prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const me = await requireAdmin();
  const e: FieldErrors = {};

  const name_ar = text(fd, "name_ar", 200);
  if (name_ar.length < 2) e.name_ar = "أدخل اسم المشروع بالعربية.";
  const cityId = uuid(fd, "city_id");
  let hoodId = uuid(fd, "neighborhood_id");
  if (cityId && hoodId) {
    const [ok] = await sql`select 1 from neighborhoods where id = ${hoodId} and city_id = ${cityId}`;
    if (!ok) hoodId = null;
  } else hoodId = null;
  const startingPrice = num(fd, "starting_price");
  if (startingPrice != null && (startingPrice < 0 || startingPrice > 1e11)) e.starting_price = "سعر غير صحيح.";
  const percent = int(fd, "completion_percent");
  if (percent != null && (percent < 0 || percent > 100)) e.completion_percent = "النسبة بين ٠ و ١٠٠.";
  const totalUnits = int(fd, "total_units");
  if (totalUnits != null && (totalUnits < 0 || totalUnits > 100000)) e.total_units = "عدد غير صحيح.";
  const completionDate = isoDate(fd, "completion_date");
  if (completionDate === undefined) e.completion_date = "تاريخ غير صحيح.";
  const lat = num(fd, "latitude");
  const lng = num(fd, "longitude");
  if ((lat == null) !== (lng == null)) e.latitude = "أدخل خط العرض وخط الطول معاً أو اتركهما فارغين.";
  if (lat != null && (lat < -90 || lat > 90)) e.latitude = "خط العرض غير صحيح.";
  if (lng != null && (lng < -180 || lng > 180)) e.longitude = "خط الطول غير صحيح.";
  const mapUrl = safeUrl(fd, "map_url");
  if (mapUrl === undefined) e.map_url = "أدخل رابط https صحيحاً.";
  let videoUrl = safeUrl(fd, "video_url", { allowRelative: true });
  if (videoUrl === undefined) e.video_url = "أدخل رابط فيديو صحيحاً (https أو مسار داخلي).";
  let videoPoster = safeUrl(fd, "video_poster", { allowRelative: true });
  if (videoPoster === undefined) e.video_poster = "رابط صورة غير صحيح.";
  if (Object.keys(e).length) return fail(e);

  const [current] = id
    ? await sql<{ slug: string; video_url: string | null; video_poster: string | null }[]>`
        select slug, video_url, video_poster from projects where id = ${id}`
    : [];
  if (id && !current) return { status: "error", message: "المشروع غير موجود أو حُذف." };

  let images = keptImages(fd);
  try {
    images = [...images, ...(await uploadImages(fd, "new_images", "projects"))];
    const video = await uploadOne(fd, "video_file", "videos", "video");
    if (video) videoUrl = video.url;
    const poster = await uploadOne(fd, "video_poster_file", "projects", "image");
    if (poster) videoPoster = poster.url;
  } catch (err) {
    return fail({ new_images: uploadMessage(err) }, uploadMessage(err));
  }
  if (bool(fd, "remove_video")) {
    videoUrl = null;
    videoPoster = null;
  }

  const name_en = text(fd, "name_en", 200);
  const slug = await uniqueSlug("projects", text(fd, "slug", 80) || name_en || current?.slug || "", "project", id ?? undefined);
  const values = {
    slug,
    name_ar,
    name_en,
    tagline_ar: text(fd, "tagline_ar", 300),
    tagline_en: text(fd, "tagline_en", 300),
    description_ar: longText(fd, "description_ar"),
    description_en: longText(fd, "description_en"),
    city_id: cityId,
    neighborhood_id: hoodId,
    address_ar: text(fd, "address_ar", 300),
    address_en: text(fd, "address_en", 300),
    latitude: lat,
    longitude: lng,
    map_url: mapUrl ?? null,
    video_url: videoUrl ?? null,
    video_poster: videoPoster ?? null,
    cover_image: images[0]?.url ?? null,
    starting_price: startingPrice,
    status: oneOf(fd, "status", PROJECT_STATUSES, "under_construction"),
    completion_date: completionDate ?? null,
    completion_percent: percent,
    property_types: pickList(fd, "property_types", PROPERTY_TYPES),
    features_ar: lines(fd, "features_ar"),
    features_en: lines(fd, "features_en"),
    total_units: totalUnits,
    is_published: bool(fd, "is_published"),
    is_featured: bool(fd, "is_featured"),
    is_demo: bool(fd, "is_demo"),
    sort_order: int(fd, "sort_order") ?? 0,
  };

  let entityId = id;
  if (id) {
    await sql`update projects set ${sql(values)} where id = ${id}`;
    await dropIfReplaced(current!.video_url, values.video_url);
    await dropIfReplaced(current!.video_poster, values.video_poster);
  } else {
    const [row] = await sql<{ id: string }[]>`insert into projects ${sql(values)} returning id`;
    entityId = row.id;
  }
  await replaceGallery("project_images", "project_id", entityId!, images);
  await logActivity(me.id, id ? "project.updated" : "project.created", "project", entityId, `${id ? "تعديل" : "إضافة"} مشروع: ${name_ar}`);
  bust();
  if (!id) redirect(`/admin/projects/${entityId}?saved=1`);
  return success();
}

export async function deleteProject(id: string): Promise<void> {
  const me = await requireAdmin();
  const [row] = await sql<{ name_ar: string; video_url: string | null; video_poster: string | null }[]>`
    select name_ar, video_url, video_poster from projects where id = ${id}`;
  if (!row) return;
  const files = await sql<{ url: string }[]>`
    select url from project_images where project_id = ${id}
    union all select url from project_documents where project_id = ${id}`;
  // Units stay as standalone properties (project_id is set null by the foreign key).
  await sql`delete from projects where id = ${id}`;
  await Promise.all([...files.map((f) => deleteStoredFile(f.url)), deleteStoredFile(row.video_url), deleteStoredFile(row.video_poster)]);
  await logActivity(me.id, "project.deleted", "project", id, `حذف مشروع: ${row.name_ar}`);
  bust();
  redirect("/admin/projects?deleted=1");
}

export async function toggleProjectFlag(id: string, flag: "is_published" | "is_featured"): Promise<void> {
  const me = await requireAdmin();
  const column = flag === "is_published" ? "is_published" : "is_featured";
  const [row] = await sql<{ name_ar: string; value: boolean }[]>`
    update projects set ${sql(column)} = not ${sql(column)} where id = ${id} returning name_ar, ${sql(column)} as value`;
  if (!row) return;
  await logActivity(me.id, `project.${column}`, "project", id, `${row.value ? "تفعيل" : "إلغاء"} ${column === "is_published" ? "النشر" : "التمييز"}: ${row.name_ar}`);
  bust();
}

export async function addProjectDocument(projectId: string, _prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const me = await requireAdmin();
  const title_ar = text(fd, "doc_title_ar", 200);
  if (title_ar.length < 2) return fail({ doc_title_ar: "أدخل عنوان المستند بالعربية." });
  const [project] = await sql<{ name_ar: string }[]>`select name_ar from projects where id = ${projectId}`;
  if (!project) return { status: "error", message: "المشروع غير موجود." };
  let stored;
  try {
    stored = await uploadOne(fd, "doc_file", "documents", "document");
  } catch (err) {
    return fail({ doc_file: uploadMessage(err) }, uploadMessage(err));
  }
  if (!stored) return fail({ doc_file: "اختر ملف PDF." });
  await sql`
    insert into project_documents (project_id, title_ar, title_en, url, mime_type, size_bytes, sort_order)
    values (${projectId}, ${title_ar}, ${text(fd, "doc_title_en", 200)}, ${stored.url}, ${stored.mime}, ${stored.size},
      (select coalesce(max(sort_order), -1) + 1 from project_documents where project_id = ${projectId}))`;
  await logActivity(me.id, "project.document_added", "project", projectId, `إضافة مستند «${title_ar}» إلى ${project.name_ar}`);
  bust();
  return success("تمت إضافة المستند.");
}

export async function deleteProjectDocument(documentId: string): Promise<void> {
  const me = await requireAdmin();
  const [doc] = await sql<{ project_id: string; title_ar: string; url: string }[]>`
    delete from project_documents where id = ${documentId} returning project_id, title_ar, url`;
  if (!doc) return;
  await deleteStoredFile(doc.url);
  await logActivity(me.id, "project.document_deleted", "project", doc.project_id, `حذف مستند: ${doc.title_ar}`);
  bust();
}

/** Detaches a unit from its project without deleting the property. */
export async function unlinkProjectUnit(propertyId: string): Promise<void> {
  const me = await requireAdmin();
  const [row] = await sql<{ title_ar: string; project_id: string | null }[]>`
    update properties p set project_id = null from (select project_id from properties where id = ${propertyId}) old
    where p.id = ${propertyId} returning p.title_ar, old.project_id`;
  if (!row) return;
  await logActivity(me.id, "project.unit_unlinked", "project", row.project_id, `فصل الوحدة «${row.title_ar}» عن المشروع`);
  bust();
}
