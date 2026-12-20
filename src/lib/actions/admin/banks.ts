"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { RATE_KINDS, RATE_STRUCTURES } from "@/lib/catalog";
import { TAGS } from "@/lib/data/public";
import { logActivity } from "@/lib/admin/activity";
import { bool, fail, int, isoDate, longText, num, oneOf, safeUrl, success, text, type AdminFormState, type FieldErrors } from "@/lib/admin/form";
import { dropIfReplaced, uploadMessage, uploadOne } from "@/lib/admin/media";
import { uniqueSlug } from "@/lib/admin/slug";
import { deleteStoredFile } from "@/lib/storage";

/**
 * Bank rates are maintained by hand. A rate can only be marked "indicative" (shown to
 * visitors as a real, sourced figure) when it has a value, a public source URL and the
 * date it was checked; anything else stays "demo" and is labelled as such on the site.
 */
export async function saveBank(id: string | null, _prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const me = await requireAdmin();
  const e: FieldErrors = {};
  const name_ar = text(fd, "name_ar", 200);
  if (name_ar.length < 2) e.name_ar = "أدخل اسم البنك بالعربية.";
  const rate = num(fd, "annual_rate");
  if (rate != null && (rate < 0 || rate >= 100)) e.annual_rate = "المعدل بين ٠ و ٩٩٫٩٩٩٪.";
  const maxTerm = int(fd, "max_term_years");
  if (maxTerm != null && (maxTerm < 1 || maxTerm > 40)) e.max_term_years = "المدة بين ١ و ٤٠ سنة.";
  const sourceUrl = safeUrl(fd, "source_url");
  if (sourceUrl === undefined) e.source_url = "أدخل رابط https صحيحاً.";
  const verified = isoDate(fd, "last_verified_at");
  if (verified === undefined) e.last_verified_at = "تاريخ غير صحيح.";
  if (verified && Date.parse(verified) > Date.now() + 86_400_000) e.last_verified_at = "تاريخ التحقق لا يمكن أن يكون في المستقبل.";
  const status = oneOf(fd, "rate_status", ["demo", "indicative"] as const, "demo");
  if (status === "indicative") {
    if (rate == null) e.annual_rate = "المعدل الاسترشادي يتطلب قيمة.";
    if (!sourceUrl) e.source_url = "المعدل الاسترشادي يتطلب رابط المصدر العام.";
    if (!verified) e.last_verified_at = "المعدل الاسترشادي يتطلب تاريخ التحقق.";
  }
  if (Object.keys(e).length) return fail(e);

  const [current] = id ? await sql<{ slug: string; logo_url: string | null }[]>`select slug, logo_url from banks where id = ${id}` : [];
  if (id && !current) return { status: "error", message: "البنك غير موجود أو حُذف." };

  let logoUrl = current?.logo_url ?? null;
  try {
    const logo = await uploadOne(fd, "logo_file", "banks", "image");
    if (logo) logoUrl = logo.url;
  } catch (err) {
    return fail({ logo_file: uploadMessage(err) }, uploadMessage(err));
  }
  if (bool(fd, "remove_logo")) logoUrl = null;

  const name_en = text(fd, "name_en", 200);
  const values = {
    slug: await uniqueSlug("banks", text(fd, "slug", 80) || name_en || current?.slug || "", "bank", id ?? undefined),
    name_ar,
    name_en,
    logo_url: logoUrl,
    annual_rate: rate,
    rate_kind: oneOf(fd, "rate_kind", RATE_KINDS, "apr"),
    rate_structure: oneOf(fd, "rate_structure", RATE_STRUCTURES, "fixed"),
    max_term_years: maxTerm,
    notes_ar: longText(fd, "notes_ar", 1000),
    notes_en: longText(fd, "notes_en", 1000),
    source_url: sourceUrl ?? null,
    last_verified_at: verified ?? null,
    rate_status: status,
    is_active: bool(fd, "is_active"),
    sort_order: int(fd, "sort_order") ?? 0,
  };

  let entityId = id;
  if (id) {
    await sql`update banks set ${sql(values)} where id = ${id}`;
    await dropIfReplaced(current!.logo_url, logoUrl);
  } else {
    const [row] = await sql<{ id: string }[]>`insert into banks ${sql(values)} returning id`;
    entityId = row.id;
  }
  const rateText = rate == null ? "بدون معدل" : `${rate}% (${values.rate_kind}, ${status})`;
  await logActivity(me.id, id ? "bank.updated" : "bank.created", "bank", entityId, `${id ? "تعديل" : "إضافة"} بنك: ${name_ar} — ${rateText}`);
  updateTag(TAGS.banks);
  if (!id) redirect(`/admin/banks/${entityId}?saved=1`);
  return success();
}

export async function deleteBank(id: string): Promise<void> {
  const me = await requireAdmin();
  const [row] = await sql<{ name_ar: string; logo_url: string | null }[]>`delete from banks where id = ${id} returning name_ar, logo_url`;
  if (!row) return;
  await deleteStoredFile(row.logo_url);
  await logActivity(me.id, "bank.deleted", "bank", id, `حذف بنك: ${row.name_ar}`);
  updateTag(TAGS.banks);
  redirect("/admin/banks?deleted=1");
}

export async function toggleBankActive(id: string): Promise<void> {
  const me = await requireAdmin();
  const [row] = await sql<{ name_ar: string; is_active: boolean }[]>`
    update banks set is_active = not is_active where id = ${id} returning name_ar, is_active`;
  if (!row) return;
  await logActivity(me.id, "bank.is_active", "bank", id, `${row.is_active ? "تفعيل" : "إيقاف"} بنك: ${row.name_ar}`);
  updateTag(TAGS.banks);
}
