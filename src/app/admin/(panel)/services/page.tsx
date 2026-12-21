import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { toggleServicePublished } from "@/lib/actions/admin/services";
import { AdminPageHeader, AdminSkeleton, DataTable, EmptyState, Notice } from "@/components/admin/admin-ui";
import { ToggleForm } from "@/components/admin/toggle-form";
import { ServiceIcon } from "@/components/site/service-icon";
import { LinkButton } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "الخدمات" };

async function ServicesContent({ searchParams }: PageProps<"/admin/services">) {
  await requireAdmin();
  const { deleted } = await searchParams;
  const rows = await sql<{ id: string; title_ar: string; summary_ar: string; icon: string; is_published: boolean; sort_order: number; leads: number }[]>`
    select s.id, s.title_ar, s.summary_ar, s.icon, s.is_published, s.sort_order,
      (select count(*)::int from leads l where l.service_id = s.id) as leads
    from services s order by s.sort_order, s.title_ar`;
  return (
    <>
      <AdminPageHeader title="الخدمات" description="الخدمات المعروضة في صفحة «خدماتنا» والصفحة الرئيسية." actions={<LinkButton href="/admin/services/new" size="sm">إضافة خدمة</LinkButton>} />
      {deleted ? <Notice tone="success" className="mb-6">تم حذف الخدمة.</Notice> : null}
      {rows.length === 0 ? (
        <EmptyState title="لا توجد خدمات" action={<LinkButton href="/admin/services/new" size="sm">إضافة خدمة</LinkButton>} />
      ) : (
        <DataTable>
          <thead><tr><th>الخدمة</th><th>الترتيب</th><th>الطلبات</th><th>النشر</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <Link href={`/admin/services/${r.id}`} className="flex items-start gap-3 hover:underline">
                    <span className="grid size-10 shrink-0 place-items-center bg-paper-2 text-burgundy"><ServiceIcon name={r.icon} className="size-5" /></span>
                    <span className="min-w-0">
                      <span className="block font-medium">{r.title_ar}</span>
                      <span className="block max-w-xl truncate text-xs text-muted">{r.summary_ar}</span>
                    </span>
                  </Link>
                </td>
                <td className="num">{formatNumber(r.sort_order, "ar")}</td>
                <td className="num">{formatNumber(r.leads, "ar")}</td>
                <td><ToggleForm action={toggleServicePublished.bind(null, r.id)} on={r.is_published} kind="published" /></td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}
    </>
  );
}

export default function ServicesAdminPage(props: PageProps<"/admin/services">) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <ServicesContent {...props} />
    </Suspense>
  );
}
