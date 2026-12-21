import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AlarmClock, Download } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { LEAD_STATUSES, LEAD_TYPES, type LeadStatus, type LeadType } from "@/lib/catalog";
import { listLeads } from "@/lib/admin/queries";
import { LEAD_STATUS_LABEL, LEAD_STATUS_TONE, LEAD_TYPE_LABEL } from "@/lib/admin/labels";
import { formatDate, formatNumber } from "@/lib/format";
import { AdminPageHeader, AdminSkeleton, DataTable, EmptyState, Notice } from "@/components/admin/admin-ui";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { requestTime } from "@/lib/admin/clock";

export const metadata: Metadata = { title: "الطلبات والعملاء" };

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

async function LeadsContent({ searchParams }: PageProps<"/admin/leads">) {
  await requireAdmin();
  const sp = await searchParams;
  const now = requestTime();
  const type = LEAD_TYPES.find((t) => t === one(sp.type));
  const status = LEAD_STATUSES.find((s) => s === one(sp.status));
  const q = one(sp.q)?.trim().slice(0, 100) || undefined;
  const followUp = one(sp.follow_up) === "1";
  const page = Math.max(1, Number(one(sp.page)) || 1);
  const { rows, total, size } = await listLeads({ type, status, q, followUp, page });
  const filters = { type, status, q, follow_up: followUp ? "1" : undefined };
  const exportQuery = new URLSearchParams(Object.entries(filters).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <>
      <AdminPageHeader
        title="الطلبات والعملاء"
        description={`${formatNumber(total, "ar")} طلب مطابق. كل نموذج في الموقع يصل إلى هنا مع مصدره وتاريخه.`}
        actions={
          <LinkButton href={`/admin/leads/export${exportQuery ? `?${exportQuery}` : ""}`} variant="outline" size="sm" prefetch={false}>
            <Download className="size-4" aria-hidden /> تصدير CSV
          </LinkButton>
        }
      />
      {one(sp.deleted) ? <Notice tone="success" className="mb-6">تم حذف الطلب نهائياً.</Notice> : null}

      <nav className="mb-4 flex flex-wrap gap-2 text-sm" aria-label="تصفية حسب الحالة">
        <FilterChip href={hrefWith(filters, { status: undefined })} active={!status}>الكل</FilterChip>
        {LEAD_STATUSES.map((s) => (
          <FilterChip key={s} href={hrefWith(filters, { status: s })} active={status === s}>{LEAD_STATUS_LABEL[s]}</FilterChip>
        ))}
        <FilterChip href={hrefWith(filters, { follow_up: followUp ? undefined : "1" })} active={followUp}>
          <AlarmClock className="size-3.5" aria-hidden /> لها متابعة
        </FilterChip>
      </nav>

      <form className="mb-6 grid gap-3 sm:grid-cols-[2fr_1fr_auto]" role="search">
        {status ? <input type="hidden" name="status" value={status} /> : null}
        {followUp ? <input type="hidden" name="follow_up" value="1" /> : null}
        <Input name="q" defaultValue={q} placeholder="بحث بالاسم أو الجوال أو البريد" aria-label="بحث" />
        <Select name="type" defaultValue={type ?? ""} aria-label="نوع الطلب">
          <option value="">كل الأنواع</option>
          {LEAD_TYPES.map((t) => <option key={t} value={t}>{LEAD_TYPE_LABEL[t]}</option>)}
        </Select>
        <div className="flex gap-2">
          <button className="h-12 border border-line-strong bg-ivory px-4 text-sm hover:bg-paper-2" type="submit">تصفية</button>
          {q || type || status || followUp ? <Link href="/admin/leads" className="grid h-12 place-items-center px-2 text-sm text-muted hover:text-ink">مسح</Link> : null}
        </div>
      </form>

      {rows.length === 0 ? (
        <EmptyState title="لا توجد طلبات مطابقة" body="جرّب تغيير الفلاتر." />
      ) : (
        <DataTable>
          <thead><tr><th>العميل</th><th>النوع</th><th>الحالة</th><th>المسؤول</th><th>تاريخ الطلب</th><th>المتابعة</th></tr></thead>
          <tbody>
            {rows.map((l) => {
              const overdue = l.next_follow_up_at && l.next_follow_up_at.getTime() < now;
              return (
                <tr key={l.id}>
                  <td>
                    <Link href={`/admin/leads/${l.id}`} className="block hover:underline">
                      <span className="block font-medium">{l.full_name}</span>
                      <span className="block text-xs text-muted" dir="ltr">{l.phone}</span>
                    </Link>
                  </td>
                  <td>
                    <span className="block">{LEAD_TYPE_LABEL[l.type as LeadType]}</span>
                    {l.subject ? <span className="block max-w-[16rem] truncate text-xs text-muted">{l.subject}</span> : null}
                  </td>
                  <td><Badge tone={LEAD_STATUS_TONE[l.status as LeadStatus]}>{LEAD_STATUS_LABEL[l.status as LeadStatus]}</Badge></td>
                  <td className="text-muted">{l.assignee ?? "—"}</td>
                  <td className="whitespace-nowrap text-muted">{formatDate(l.created_at, "ar", true)}</td>
                  <td className={overdue ? "text-danger" : "text-muted"}>{l.next_follow_up_at ? formatDate(l.next_follow_up_at, "ar", true) : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>
      )}
      <AdminPagination page={page} total={total} size={size} params={filters} />
    </>
  );
}

function hrefWith(base: Record<string, string | undefined>, patch: Record<string, string | undefined>) {
  const q = new URLSearchParams();
  Object.entries({ ...base, ...patch }).forEach(([k, v]) => v && q.set(k, v));
  const s = q.toString();
  return s ? `/admin/leads?${s}` : "/admin/leads";
}

function FilterChip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={active ? "inline-flex items-center gap-1.5 bg-burgundy px-3 py-1.5 text-paper" : "inline-flex items-center gap-1.5 border border-line-strong bg-ivory px-3 py-1.5 text-ink-2 hover:bg-paper-2"}
    >
      {children}
    </Link>
  );
}

export default function LeadsPage(props: PageProps<"/admin/leads">) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <LeadsContent {...props} />
    </Suspense>
  );
}
