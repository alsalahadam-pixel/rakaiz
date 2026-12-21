import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AlarmClock, ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { dashboardStats, leadsByType, listLeads, recentActivity } from "@/lib/admin/queries";
import { LEAD_STATUS_LABEL, LEAD_STATUS_TONE, LEAD_TYPE_LABEL } from "@/lib/admin/labels";
import { formatDate, formatNumber } from "@/lib/format";
import { AdminSkeleton, AdminPageHeader, Notice, Panel } from "@/components/admin/admin-ui";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import type { LeadStatus, LeadType } from "@/lib/catalog";
import { requestTime } from "@/lib/admin/clock";

export const metadata: Metadata = { title: "نظرة عامة" };

const n = (v: number) => formatNumber(v, "ar");

async function OverviewPageContent({ searchParams }: PageProps<"/admin">) {
  const me = await requireAdmin();
  const { denied } = await searchParams;
  const now = requestTime();
  const [stats, byType, activity, latest, followUps] = await Promise.all([
    dashboardStats(),
    leadsByType(),
    recentActivity(10),
    listLeads({ page: 1, pageSize: 6 }),
    listLeads({ page: 1, pageSize: 5, followUp: true }),
  ]);
  const maxType = Math.max(1, ...byType.map((t) => t.count));

  const cards = [
    { label: "إجمالي العقارات", value: stats.properties, sub: `${n(stats.active_properties)} معروض ومتاح`, href: "/admin/properties" },
    { label: "المشاريع", value: stats.projects, sub: `${n(stats.published_projects)} منشور`, href: "/admin/projects" },
    { label: "إجمالي الطلبات", value: stats.leads, sub: `${n(stats.leads_30d)} خلال ٣٠ يوماً`, href: "/admin/leads" },
    { label: "طلبات جديدة", value: stats.new_leads, sub: "بانتظار أول تواصل", href: "/admin/leads?status=new", accent: stats.new_leads > 0 },
    { label: "طلبات التمويل", value: stats.financing_leads, sub: "من حاسبة التمويل والنماذج", href: "/admin/leads?type=financing" },
    { label: "متابعات مجدولة", value: stats.open_follow_ups, sub: stats.overdue_follow_ups ? `${n(stats.overdue_follow_ups)} متأخرة` : "لا توجد متأخرات", href: "/admin/leads?follow_up=1", warn: stats.overdue_follow_ups > 0 },
  ];

  return (
    <>
      <AdminPageHeader
        title={`أهلاً، ${me.name}`}
        description="ملخص سريع لحالة الموقع والطلبات."
        actions={
          <>
            <LinkButton href="/admin/properties/new" size="sm">إضافة عقار</LinkButton>
            <LinkButton href="/admin/leads" size="sm" variant="outline">عرض الطلبات</LinkButton>
          </>
        }
      />

      {denied ? <Notice tone="danger" className="mb-6">هذا القسم متاح لحسابات المدير فقط.</Notice> : null}

      {stats.demo_banks > 0 || stats.demo_properties > 0 || stats.demo_projects > 0 ? (
        <Notice tone="warning" className="mb-8">
          <p className="font-medium">بيانات تجريبية ظاهرة على الموقع</p>
          <ul className="mt-1.5 list-disc space-y-0.5 ps-5">
            {stats.demo_banks > 0 ? (
              <li>
                {n(stats.demo_banks)} من {n(stats.active_banks)} بنوك نشطة تعرض معدلات تجريبية.{" "}
                <Link href="/admin/banks" className="underline">حدّث المعدلات من مصادرها الرسمية</Link>.
              </li>
            ) : null}
            {stats.demo_properties > 0 ? (
              <li>
                {n(stats.demo_properties)} عقاراً تجريبياً منشوراً. <Link href="/admin/properties?demo=1" className="underline">راجعها أو أخفِها</Link>.
              </li>
            ) : null}
            {stats.demo_projects > 0 ? (
              <li>
                {n(stats.demo_projects)} مشروعاً تجريبياً منشوراً. <Link href="/admin/projects" className="underline">راجعها</Link>.
              </li>
            ) : null}
          </ul>
        </Notice>
      ) : null}

      <div className="grid gap-px border border-line bg-line sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="group bg-ivory p-5 transition-colors hover:bg-paper">
            <p className="text-sm text-muted">{c.label}</p>
            <p className={`num mt-2 font-display text-4xl ${c.accent ? "text-gold-deep" : "text-ink"}`}>{n(c.value)}</p>
            <p className={`mt-1 text-xs ${c.warn ? "text-danger" : "text-muted"}`}>{c.sub}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="أحدث الطلبات" action={<Link href="/admin/leads" className="text-xs text-gold-deep hover:underline">الكل</Link>} padded={false}>
          {latest.rows.length === 0 ? (
            <p className="p-5 text-sm text-muted">لا توجد طلبات بعد.</p>
          ) : (
            <ul className="divide-y divide-line">
              {latest.rows.map((l) => (
                <li key={l.id}>
                  <Link href={`/admin/leads/${l.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 hover:bg-paper">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{l.full_name}</span>
                      <span className="block truncate text-xs text-muted">
                        {LEAD_TYPE_LABEL[l.type as LeadType]}
                        {l.subject ? ` · ${l.subject}` : ""}
                      </span>
                    </span>
                    <Badge tone={LEAD_STATUS_TONE[l.status as LeadStatus]}>{LEAD_STATUS_LABEL[l.status as LeadStatus]}</Badge>
                    <span className="w-full text-xs text-muted sm:w-auto">{formatDate(l.created_at, "ar", true)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <div className="space-y-6">
          <Panel title="المتابعات القادمة" padded={false}>
            {followUps.rows.length === 0 ? (
              <p className="p-5 text-sm text-muted">لا توجد متابعات مجدولة.</p>
            ) : (
              <ul className="divide-y divide-line">
                {followUps.rows.map((l) => {
                  const overdue = l.next_follow_up_at && l.next_follow_up_at.getTime() < now;
                  return (
                    <li key={l.id}>
                      <Link href={`/admin/leads/${l.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-paper">
                        <AlarmClock className={`size-4 shrink-0 ${overdue ? "text-danger" : "text-gold-deep"}`} aria-hidden />
                        <span className="min-w-0 flex-1 truncate text-sm">{l.full_name}</span>
                        <span className={`text-xs ${overdue ? "text-danger" : "text-muted"}`}>{formatDate(l.next_follow_up_at, "ar", true)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          <Panel title="الطلبات حسب النوع">
            {byType.length === 0 ? (
              <p className="text-sm text-muted">لا توجد بيانات.</p>
            ) : (
              <ul className="space-y-3">
                {byType.map((t) => (
                  <li key={t.type}>
                    <Link href={`/admin/leads?type=${t.type}`} className="group block">
                      <span className="flex justify-between text-sm">
                        <span className="group-hover:underline">{LEAD_TYPE_LABEL[t.type as LeadType]}</span>
                        <span className="num text-muted">{n(t.count)}</span>
                      </span>
                      <span className="mt-1 block h-1.5 bg-paper-2">
                        <span className="block h-full bg-burgundy" style={{ width: `${(t.count / maxType) * 100}%` }} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>

      <Panel title="آخر النشاطات" className="mt-6" padded={false}>
        {activity.length === 0 ? (
          <p className="p-5 text-sm text-muted">لا يوجد نشاط مسجّل.</p>
        ) : (
          <ol className="divide-y divide-line">
            {activity.map((a) => (
              <li key={a.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-0.5 px-5 py-3 text-sm">
                <span className="min-w-0 flex-1">{a.summary}</span>
                <span className="text-xs text-muted">
                  {a.actor ?? "النظام"} · {formatDate(a.created_at, "ar", true)}
                </span>
              </li>
            ))}
          </ol>
        )}
        <div className="border-t border-line px-5 py-3">
          <Link href="/admin/leads" className="inline-flex items-center gap-1 text-xs text-gold-deep hover:underline">
            إدارة الطلبات <ArrowLeft className="size-3 ltr:rotate-180" aria-hidden />
          </Link>
        </div>
      </Panel>
    </>
  );
}

export default function OverviewPage(props: PageProps<"/admin">) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <OverviewPageContent {...props} />
    </Suspense>
  );
}
