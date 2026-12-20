"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { SERVICE_ICONS } from "@/lib/catalog";
import { TAGS } from "@/lib/data/public";
import { logActivity } from "@/lib/admin/activity";
import { bool, fail, int, lines, longText, oneOf, success, text, type AdminFormState, type FieldErrors } from "@/lib/admin/form";
import { dropIfReplaced, uploadMessage, uploadOne } from "@/lib/admin/media";
import { uniqueSlug } from "@/lib/admin/slug";
import { deleteStoredFile } from "@/lib/storage";

export async function saveService(id: string | null, _prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const me = await requireAdmin();
  const e: FieldErrors = {};
  const title_ar = text(fd, "title_ar", 200);
  if (title_ar.length < 2) e.title_ar = "أدخل عنوان الخدمة بالعربية.";
  const summary_ar = text(fd, "summary_ar", 600);
  if (summary_ar.length < 10) e.summary_ar = "أدخل وصفاً مختصراً (١٠ أحرف على الأقل).";
  if (Object.keys(e).length) return fail(e);

  const [current] = id ? await sql<{ slug: string; image_url: string | null }[]>`select slug, image_url from services where id = ${id}` : [];
  if (id && !current) return { status: "error", message: "الخدمة غير موجودة أو حُذفت." };

  let imageUrl = current?.image_url ?? null;
  try {
    const img = await uploadOne(fd, "image_file", "services", "image");
    if (img) imageUrl = img.url;
  } catch (err) {
    return fail({ image_file: uploadMessage(err) }, uploadMessage(err));
  }
  if (bool(fd, "remove_image")) imageUrl = null;

  const title_en = text(fd, "title_en", 200);
  const values = {
    slug: await uniqueSlug("services", text(fd, "slug", 80) || title_en || current?.slug || "", "service", id ?? undefined),
    title_ar,
    title_en,
    summary_ar,
    summary_en: text(fd, "summary_en", 600),
    body_ar: longText(fd, "body_ar"),
    body_en: longText(fd, "body_en"),
    highlights_ar: lines(fd, "highlights_ar", 12),
    highlights_en: lines(fd, "highlights_en", 12),
    icon: oneOf(fd, "icon", SERVICE_ICONS, "building"),
    image_url: imageUrl,
    is_published: bool(fd, "is_published"),
    sort_order: int(fd, "sort_order") ?? 0,
  };

  let entityId = id;
  if (id) {
    await sql`update services set ${sql(values)} where id = ${id}`;
    await dropIfReplaced(current!.image_url, imageUrl);
  } else {
    const [row] = await sql<{ id: string }[]>`insert into services ${sql(values)} returning id`;
    entityId = row.id;
  }
  await logActivity(me.id, id ? "service.updated" : "service.created", "service", entityId, `${id ? "تعديل" : "إضافة"} خدمة: ${title_ar}`);
  updateTag(TAGS.services);
  if (!id) redirect(`/admin/services/${entityId}?saved=1`);
  return success();
}

export async function deleteService(id: string): Promise<void> {
  const me = await requireAdmin();
  const [row] = await sql<{ title_ar: string; image_url: string | null }[]>`delete from services where id = ${id} returning title_ar, image_url`;
  if (!row) return;
  await deleteStoredFile(row.image_url);
  await logActivity(me.id, "service.deleted", "service", id, `حذف خدمة: ${row.title_ar}`);
  updateTag(TAGS.services);
  redirect("/admin/services?deleted=1");
}

export async function toggleServicePublished(id: string): Promise<void> {
  const me = await requireAdmin();
  const [row] = await sql<{ title_ar: string; is_published: boolean }[]>`
    update services set is_published = not is_published where id = ${id} returning title_ar, is_published`;
  if (!row) return;
  await logActivity(me.id, "service.is_published", "service", id, `${row.is_published ? "نشر" : "إخفاء"} خدمة: ${row.title_ar}`);
  updateTag(TAGS.services);
}
