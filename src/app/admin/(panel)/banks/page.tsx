import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { toggleBankActive } from "@/lib/actions/admin/banks";
import { RATE_STATUS_LABEL } from "@/lib/admin/labels";
import { ar } from "@/lib/admin/labels";
import { formatDate, formatPercent } from "@/lib/format";
import { AdminPageHeader, AdminSkeleton, DataTable, EmptyState, Notice } from "@/components/admin/admin-ui";
import { ToggleForm } from "@/components/admin/toggle-form";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { requestTime } from "@/lib/admin/clock";

export const metadata: Metadata = { title: "البنوك والمعدلات" };

const STALE_DAYS = 90;

async function BanksContent({ searchParams }: PageProps<"/admin/banks">) {
  await requireAdmin();
  const { deleted } = await searchParams;
  const rows = await sql<{
    id: string; name_ar: string; logo_url: string | null; annual_rate: number | null; rate_kind: "apr" | "reducing" | "flat";
    rate_status: "demo" | "indicative"; last_verified_at: string | null; source_url: string | null; is_active: boolean; updated_at: Date;
  }[]>`
    select id, name_ar, logo_url, annual_rate, rate_kind, rate_status, last_verified_at, source_url, is_active, updated_at
    from banks order by sort_order, name_ar`;
  const demo = rows.filter((r) => r.is_active && r.rate_status === "demo").length;
  const staleBefore = requestTime() - STALE_DAYS * 86_400_000;
  return (
    <>
      <AdminPageHeader
        title="البنوك ومعدلات التمويل"
        description="المعدلات المعروضة في حاسبة التمويل. لا توجد واجهة برمجية عامة لأسعار البنوك السعودية، لذا تُحدَّث هذه القيم يدوياً من مصادرها."
        actions={<LinkButton href="/admin/banks/new" size="sm">إضافة بنك</LinkButton>}
      />
      {deleted ? <Notice tone="success" className="mb-6">تم حذف البنك.</Notice> : null}
      {demo > 0 ? (
        <Notice tone="warning" className="mb-6">
          {demo} من البنوك النشطة بمعدلات تجريبية (ليست عروضاً حقيقية) وتظهر للزوار بوسم «معدل تجريبي». افتح كل بنك وأدخل المعدل من صفحته الرسمية مع رابط المصدر وتاريخ التحقق، ثم غيّر الحالة إلى «استرشادي موثّق».
        </Notice>
      ) : null}
      {rows.length === 0 ? (
        <EmptyState title="لا توجد بنوك" action={<LinkButton href="/admin/banks/new" size="sm">إضافة بنك</LinkButton>} />
      ) : (
        <DataTable>
          <thead><tr><th>البنك</th><th>المعدل</th><th>الحالة</th><th>آخر تحقق</th><th>المصدر</th><th>الظهور</th></tr></thead>
          <tbody>
            {rows.map((r) => {
              const stale = r.rate_status === "indicative" && r.last_verified_at && Date.parse(r.last_verified_at) < staleBefore;
              return (
                <tr key={r.id}>
                  <td>
                    <Link href={`/admin/banks/${r.id}`} className="flex items-center gap-3 font-medium hover:underline">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {r.logo_url ? <img src={r.logo_url} alt="" className="size-9 object-contain" /> : <span className="grid size-9 place-items-center bg-paper-2 font-display text-burgundy">{r.name_ar.replace(/^(مصرف|بنك|البنك)\s+(ال)?/, "").charAt(0)}</span>}
                      {r.name_ar}
                    </Link>
                  </td>
                  <td className="num whitespace-nowrap">
                    {r.annual_rate == null ? "—" : formatPercent(r.annual_rate, "ar", 2)}
                    <span className="ms-1 text-xs text-muted">{ar.mortgage.rateKindsShort[r.rate_kind]}</span>
                  </td>
                  <td><Badge tone={r.rate_status === "demo" ? "warning" : "success"}>{RATE_STATUS_LABEL[r.rate_status]}</Badge></td>
                  <td className={stale ? "text-danger" : "text-muted"}>
                    {formatDate(r.last_verified_at, "ar")}
                    {stale ? <span className="block text-xs">مضى أكثر من {STALE_DAYS} يوماً</span> : null}
                  </td>
                  <td>
                    {r.source_url ? (
                      <a href={r.source_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-gold-deep hover:underline">
                        المصدر <ExternalLink className="size-3" aria-hidden />
                      </a>
                    ) : <span className="text-xs text-muted">—</span>}
                  </td>
                  <td><ToggleForm action={toggleBankActive.bind(null, r.id)} on={r.is_active} kind="active" /></td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>
      )}
    </>
  );
}

export default function BanksAdminPage(props: PageProps<"/admin/banks">) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <BanksContent {...props} />
    </Suspense>
  );
}
