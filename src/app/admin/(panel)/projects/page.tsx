import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { toggleProjectFlag } from "@/lib/actions/admin/projects";
import { ar } from "@/lib/admin/labels";
import { formatNumber, formatPrice } from "@/lib/format";
import { AdminPageHeader, AdminSkeleton, DataTable, EmptyState, Notice } from "@/components/admin/admin-ui";
import { ToggleForm } from "@/components/admin/toggle-form";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";

export const metadata: Metadata = { title: "المشاريع" };

async function ProjectsContent({ searchParams }: PageProps<"/admin/projects">) {
  await requireAdmin();
  const { deleted } = await searchParams;
  const rows = await sql<{
    id: string; name_ar: string; status: string; starting_price: number | null; cover_image: string | null; city: string | null;
    hood: string | null; units: number; available: number; is_published: boolean; is_featured: boolean; is_demo: boolean;
  }[]>`
    select pj.id, pj.name_ar, pj.status, pj.starting_price, pj.cover_image, c.name_ar as city, n.name_ar as hood,
      pj.is_published, pj.is_featured, pj.is_demo,
      (select count(*)::int from properties u where u.project_id = pj.id) as units,
      (select count(*)::int from properties u where u.project_id = pj.id and u.availability = 'available') as available
    from projects pj left join cities c on c.id = pj.city_id left join neighborhoods n on n.id = pj.neighborhood_id
    order by pj.sort_order, pj.created_at desc`;
  return (
    <>
      <AdminPageHeader
        title="المشاريع"
        description={`${formatNumber(rows.length, "ar")} مشروع. الوحدات تُربط بالمشروع من صفحة العقار أو من صفحة المشروع.`}
        actions={<LinkButton href="/admin/projects/new" size="sm">إضافة مشروع</LinkButton>}
      />
      {deleted ? <Notice tone="success" className="mb-6">تم حذف المشروع. بقيت وحداته كعقارات مستقلة.</Notice> : null}
      {rows.length === 0 ? (
        <EmptyState title="لا توجد مشاريع" action={<LinkButton href="/admin/projects/new" size="sm">إضافة مشروع</LinkButton>} />
      ) : (
        <DataTable>
          <thead>
            <tr><th>المشروع</th><th>الموقع</th><th>الحالة</th><th>يبدأ من</th><th>الوحدات</th><th>النشر</th><th>التمييز</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <Link href={`/admin/projects/${r.id}`} className="flex items-center gap-3 hover:underline">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {r.cover_image ? <img src={r.cover_image} alt="" className="h-11 w-16 shrink-0 object-cover" loading="lazy" /> : <span className="h-11 w-16 shrink-0 bg-paper-2" />}
                    <span className="font-medium">{r.name_ar}</span>
                    {r.is_demo ? <Badge tone="warning">تجريبي</Badge> : null}
                  </Link>
                </td>
                <td className="text-muted">{[r.hood, r.city].filter(Boolean).join("، ") || "—"}</td>
                <td>{ar.projectStatus[r.status as keyof typeof ar.projectStatus]}</td>
                <td className="num whitespace-nowrap">{r.starting_price != null ? formatPrice(r.starting_price, "ar") : "—"}</td>
                <td className="num">{formatNumber(r.available, "ar")} / {formatNumber(r.units, "ar")}</td>
                <td><ToggleForm action={toggleProjectFlag.bind(null, r.id, "is_published")} on={r.is_published} kind="published" /></td>
                <td><ToggleForm action={toggleProjectFlag.bind(null, r.id, "is_featured")} on={r.is_featured} kind="featured" /></td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}
    </>
  );
}

export default function ProjectsAdminPage(props: PageProps<"/admin/projects">) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <ProjectsContent {...props} />
    </Suspense>
  );
}
