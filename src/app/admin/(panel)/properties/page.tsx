import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { togglePropertyFlag } from "@/lib/actions/admin/properties";
import { AVAILABILITY } from "@/lib/catalog";
import { ar } from "@/lib/admin/labels";
import { formatNumber, formatPrice } from "@/lib/format";
import { AdminSkeleton, AdminPageHeader, DataTable, EmptyState, Notice } from "@/components/admin/admin-ui";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { ToggleForm } from "@/components/admin/toggle-form";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";

export const metadata: Metadata = { title: "العقارات" };

const PAGE = 25;
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

async function PropertiesAdminPageContent({ searchParams }: PageProps<"/admin/properties">) {
  await requireAdmin();
  const sp = await searchParams;
  const q = one(sp.q)?.trim().slice(0, 100);
  const availability = AVAILABILITY.find((a) => a === one(sp.availability));
  const project = one(sp.project);
  const state = one(sp.state);
  const demo = one(sp.demo) === "1";
  const page = Math.max(1, Number(one(sp.page)) || 1);

  const where = sql`where true
    ${q ? sql`and (p.title_ar ilike ${"%" + q + "%"} or p.title_en ilike ${"%" + q + "%"} or p.reference_code ilike ${"%" + q + "%"})` : sql``}
    ${availability ? sql`and p.availability = ${availability}` : sql``}
    ${project && /^[0-9a-f-]{36}$/.test(project) ? sql`and p.project_id = ${project}` : sql``}
    ${state === "published" ? sql`and p.is_published` : state === "draft" ? sql`and not p.is_published` : state === "featured" ? sql`and p.is_featured` : sql``}
    ${demo ? sql`and p.is_demo` : sql``}`;

  const [rows, [{ total }], projects] = await Promise.all([
    sql<{
      id: string; slug: string; reference_code: string; title_ar: string; price: number; availability: string; property_type: string;
      cover_image: string | null; is_published: boolean; is_featured: boolean; is_demo: boolean; project: string | null; city: string | null;
    }[]>`
      select p.id, p.slug, p.reference_code, p.title_ar, p.price, p.availability, p.property_type, p.cover_image,
        p.is_published, p.is_featured, p.is_demo, pr.name_ar as project, c.name_ar as city
      from properties p left join projects pr on pr.id = p.project_id left join cities c on c.id = p.city_id
      ${where} order by p.created_at desc limit ${PAGE} offset ${(page - 1) * PAGE}`,
    sql<{ total: number }[]>`select count(*)::int as total from properties p ${where}`,
    sql<{ id: string; name_ar: string }[]>`select id, name_ar from projects order by name_ar`,
  ]);

  return (
    <>
      <AdminPageHeader
        title="العقارات"
        description={`${formatNumber(total, "ar")} عقار مطابق.`}
        actions={<LinkButton href="/admin/properties/new" size="sm">إضافة عقار</LinkButton>}
      />
      {one(sp.deleted) ? <Notice tone="success" className="mb-6">تم حذف العقار.</Notice> : null}

      <form className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]" role="search">
        <Input name="q" defaultValue={q} placeholder="بحث بالعنوان أو الرقم المرجعي" aria-label="بحث" />
        <Select name="availability" defaultValue={availability ?? ""} aria-label="التوفر">
          <option value="">كل حالات التوفر</option>
          {AVAILABILITY.map((a) => <option key={a} value={a}>{ar.availability[a]}</option>)}
        </Select>
        <Select name="project" defaultValue={project ?? ""} aria-label="المشروع">
          <option value="">كل المشاريع</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.name_ar}</option>)}
        </Select>
        <Select name="state" defaultValue={state ?? ""} aria-label="حالة النشر">
          <option value="">كل الحالات</option>
          <option value="published">منشور</option>
          <option value="draft">مسودة</option>
          <option value="featured">مميز</option>
        </Select>
        <div className="flex gap-2">
          <button className="h-12 border border-line-strong bg-ivory px-4 text-sm hover:bg-paper-2" type="submit">تصفية</button>
          {q || availability || project || state || demo ? (
            <Link href="/admin/properties" className="grid h-12 place-items-center px-2 text-sm text-muted hover:text-ink">مسح</Link>
          ) : null}
        </div>
      </form>

      {rows.length === 0 ? (
        <EmptyState title="لا توجد عقارات مطابقة" action={<LinkButton href="/admin/properties/new" size="sm">إضافة عقار</LinkButton>} />
      ) : (
        <DataTable>
          <thead>
            <tr>
              <th>العقار</th>
              <th>المشروع / المدينة</th>
              <th>السعر</th>
              <th>التوفر</th>
              <th>النشر</th>
              <th>التمييز</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <Link href={`/admin/properties/${r.id}`} className="flex items-center gap-3 hover:underline">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {r.cover_image ? <img src={r.cover_image} alt="" className="h-11 w-16 shrink-0 object-cover" loading="lazy" /> : <span className="h-11 w-16 shrink-0 bg-paper-2" />}
                    <span className="min-w-0">
                      <span className="block max-w-[18rem] truncate font-medium">{r.title_ar}</span>
                      <span className="flex items-center gap-2 text-xs text-muted">
                        <span dir="ltr">{r.reference_code}</span> · {ar.propertyTypes[r.property_type as keyof typeof ar.propertyTypes]}
                        {r.is_demo ? <Badge tone="warning">تجريبي</Badge> : null}
                      </span>
                    </span>
                  </Link>
                </td>
                <td className="text-muted">
                  <span className="block">{r.project ?? "—"}</span>
                  <span className="text-xs">{r.city ?? ""}</span>
                </td>
                <td className="num whitespace-nowrap">{formatPrice(r.price, "ar")}</td>
                <td><Badge tone={r.availability === "available" ? "success" : r.availability === "sold" ? "neutral" : "warning"}>{ar.availability[r.availability as keyof typeof ar.availability]}</Badge></td>
                <td><ToggleForm action={togglePropertyFlag.bind(null, r.id, "is_published")} on={r.is_published} kind="published" /></td>
                <td><ToggleForm action={togglePropertyFlag.bind(null, r.id, "is_featured")} on={r.is_featured} kind="featured" /></td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}
      <AdminPagination page={page} total={total} size={PAGE} params={{ q, availability, project, state, demo: demo ? "1" : undefined }} />
    </>
  );
}

export default function PropertiesAdminPage(props: PageProps<"/admin/properties">) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <PropertiesAdminPageContent {...props} />
    </Suspense>
  );
}
