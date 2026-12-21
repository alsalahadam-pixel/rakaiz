import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AlarmClock, Mail, MessageCircle, Phone } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { addLeadNote, assignLead, clearFollowUp, deleteLead, setLeadStatus } from "@/lib/actions/admin/leads";
import { LEAD_STATUSES, type LeadStatus, type LeadType } from "@/lib/catalog";
import { LEAD_STATUS_LABEL, LEAD_STATUS_TONE, LEAD_TYPE_LABEL, NOTE_KIND_LABEL, ar } from "@/lib/admin/labels";
import { formatDate, formatPrice } from "@/lib/format";
import type { Lead } from "@/lib/types";
import { AdminPageHeader, AdminSkeleton, Notice, Panel } from "@/components/admin/admin-ui";
import { ConfirmButton, PendingButton } from "@/components/admin/admin-form";
import { LeadNoteForm } from "@/components/admin/editors/lead-forms";
import { LeadDetails } from "@/components/admin/lead-details";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { requestTime } from "@/lib/admin/clock";

export const metadata: Metadata = { title: "تفاصيل الطلب" };

type LeadView = Lead & {
  property_title: string | null; property_slug: string | null;
  project_name: string | null; project_slug: string | null;
  service_title: string | null; bank_name: string | null;
};

async function LeadContent({ params }: PageProps<"/admin/leads/[id]">) {
  const me = await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [lead] = await sql<LeadView[]>`
    select l.*, p.title_ar as property_title, p.id::text as property_slug, pj.name_ar as project_name, pj.id::text as project_slug,
      s.title_ar as service_title, b.name_ar as bank_name
    from leads l
    left join properties p on p.id = l.property_id
    left join projects pj on pj.id = l.project_id
    left join services s on s.id = l.service_id
    left join banks b on b.id = l.bank_id
    where l.id = ${id}`;
  if (!lead) notFound();
  const [notes, users] = await Promise.all([
    sql<{ id: string; kind: keyof typeof NOTE_KIND_LABEL; body: string; follow_up_at: Date | null; created_at: Date; author: string | null }[]>`
      select n.id, n.kind, n.body, n.follow_up_at, n.created_at, u.name as author
      from lead_notes n left join admin_users u on u.id = n.author_id
      where n.lead_id = ${id} order by n.created_at desc`,
    sql<{ id: string; name: string }[]>`select id, name from admin_users where is_active order by name`,
  ]);

  const waNumber = lead.phone.replace(/\D/g, "");
  const overdue = lead.next_follow_up_at && lead.next_follow_up_at.getTime() < requestTime();
  const info: [string, React.ReactNode][] = [
    ["نوع الطلب", LEAD_TYPE_LABEL[lead.type as LeadType]],
    ["المصدر", <span key="s" dir="ltr" className="text-xs">{lead.source}</span>],
    ["الجنسية", lead.nationality ? (lead.nationality === "saudi" ? "سعودي" : "غير سعودي") : null],
    ["الراتب الشهري", lead.monthly_salary != null ? formatPrice(lead.monthly_salary, "ar") : null],
    ["طريقة التواصل المفضلة", ar.forms.contactMethods[lead.preferred_contact]],
    ["الوقت المناسب", lead.preferred_time],
    ["قيمة العقار", lead.property_value != null ? formatPrice(lead.property_value, "ar") : null],
    ["مبلغ التمويل", lead.financing_amount != null ? formatPrice(lead.financing_amount, "ar") : null],
    ["البنك المفضل", lead.bank_name],
    ["العقار", lead.property_title ? <Link key="p" href={`/admin/properties/${lead.property_slug}`} className="text-gold-deep underline">{lead.property_title}</Link> : null],
    ["المشروع", lead.project_name ? <Link key="pj" href={`/admin/projects/${lead.project_slug}`} className="text-gold-deep underline">{lead.project_name}</Link> : null],
    ["الخدمة", lead.service_title],
    ["الموافقة على التواصل", lead.consent ? "نعم" : "لا"],
    ["لغة الموقع", lead.locale === "en" ? "الإنجليزية" : "العربية"],
    ["أول تواصل", lead.contacted_at ? formatDate(lead.contacted_at, "ar", true) : null],
    ["الإغلاق", lead.completed_at ? formatDate(lead.completed_at, "ar", true) : null],
  ];

  return (
    <>
      <AdminPageHeader
        title={lead.full_name}
        description={`${LEAD_TYPE_LABEL[lead.type as LeadType]} · ${formatDate(lead.created_at, "ar", true)}`}
        crumbs={[{ href: "/admin/leads", label: "الطلبات والعملاء" }]}
        actions={<Badge tone={LEAD_STATUS_TONE[lead.status as LeadStatus]} className="px-3 py-1 text-sm">{LEAD_STATUS_LABEL[lead.status as LeadStatus]}</Badge>}
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-6">
          <Panel>
            <div className="flex flex-wrap gap-2">
              <a href={`tel:${lead.phone}`} className={buttonClasses("primary", "sm")}>
                <Phone className="size-4" aria-hidden /> <span dir="ltr">{lead.phone}</span>
              </a>
              <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer" className={buttonClasses("outline", "sm")}>
                <MessageCircle className="size-4" aria-hidden /> واتساب
              </a>
              {lead.email ? (
                <a href={`mailto:${lead.email}`} className={buttonClasses("outline", "sm")}>
                  <Mail className="size-4" aria-hidden /> <span dir="ltr">{lead.email}</span>
                </a>
              ) : null}
            </div>
            {lead.message ? (
              <blockquote className="mt-5 whitespace-pre-line border-s-2 border-gold bg-paper/60 px-4 py-3 text-sm leading-relaxed">{lead.message}</blockquote>
            ) : null}
          </Panel>

          <Panel title="بيانات الطلب">
            <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
              {info.filter(([, v]) => v != null && v !== "").map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 border-b border-line pb-2">
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-end">{v}</dd>
                </div>
              ))}
            </dl>
          </Panel>

          {lead.details && Object.keys(lead.details).length ? (
            <Panel title="تفاصيل الحساب المرفقة">
              <LeadDetails details={lead.details} />
              <p className="mt-4 text-xs text-muted">أرقام تقديرية حسبها العميل في الموقع وقت الإرسال.</p>
            </Panel>
          ) : null}

          <Panel title="السجل والملاحظات">
            <LeadNoteForm action={addLeadNote.bind(null, id)} />
            <ol className="mt-6 space-y-4 border-t border-line pt-6">
              {notes.length === 0 ? <li className="text-sm text-muted">لا توجد ملاحظات بعد.</li> : null}
              {notes.map((n) => (
                <li key={n.id} className="relative ps-5">
                  <span className={cn("absolute start-0 top-2 size-2 rounded-full", n.kind === "status_change" ? "bg-line-strong" : n.kind === "follow_up" ? "bg-gold" : "bg-burgundy")} aria-hidden />
                  <p className="text-xs text-muted">
                    <span className="font-medium text-ink-2">{NOTE_KIND_LABEL[n.kind]}</span> · {n.author ?? "—"} · {formatDate(n.created_at, "ar", true)}
                  </p>
                  <p className="mt-1 whitespace-pre-line text-sm">{n.body}</p>
                  {n.follow_up_at ? <p className="mt-1 text-xs text-gold-deep">موعد المتابعة: {formatDate(n.follow_up_at, "ar", true)}</p> : null}
                </li>
              ))}
            </ol>
          </Panel>
        </div>

        <aside className="space-y-6">
          <Panel title="حالة الطلب">
            <div className="grid grid-cols-2 gap-2">
              {LEAD_STATUSES.map((s) => (
                <form key={s} action={setLeadStatus.bind(null, id, s)}>
                  <PendingButton variant={lead.status === s ? "primary" : "outline"} className="w-full">
                    {LEAD_STATUS_LABEL[s]}
                  </PendingButton>
                </form>
              ))}
            </div>
          </Panel>

          <Panel title="المتابعة القادمة">
            {lead.next_follow_up_at ? (
              <div className="flex items-start gap-3">
                <AlarmClock className={cn("mt-0.5 size-5", overdue ? "text-danger" : "text-gold-deep")} aria-hidden />
                <div className="flex-1">
                  <p className={cn("text-sm font-medium", overdue ? "text-danger" : "")}>{formatDate(lead.next_follow_up_at, "ar", true)}</p>
                  {overdue ? <p className="text-xs text-danger">متأخرة</p> : null}
                </div>
                <form action={clearFollowUp.bind(null, id)}>
                  <PendingButton variant="ghost" className="!h-8 text-xs">تمّت</PendingButton>
                </form>
              </div>
            ) : (
              <p className="text-sm text-muted">لا توجد متابعة مجدولة. استخدم «جدولة متابعة» في السجل.</p>
            )}
          </Panel>

          <Panel title="المسؤول">
            <form action={assignLead.bind(null, id)} className="flex gap-2">
              <select name="assigned_to" defaultValue={lead.assigned_to ?? ""} className="field-input !min-h-9 !py-1 text-sm" aria-label="المسؤول عن الطلب">
                <option value="">— غير معيّن —</option>
                {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
              <PendingButton>تعيين</PendingButton>
            </form>
          </Panel>

          {me.role === "admin" ? (
            <Panel title="حذف البيانات">
              <p className="mb-3 text-xs leading-relaxed text-muted">للاستجابة لطلب العميل بحذف بياناته. يُحذف الطلب وسجله نهائياً.</p>
              <ConfirmButton action={deleteLead.bind(null, id)} message={`حذف طلب ${lead.full_name} وجميع ملاحظاته نهائياً؟`} variant="danger">
                حذف الطلب نهائياً
              </ConfirmButton>
            </Panel>
          ) : null}
          {lead.status === "new" ? <Notice tone="info">تغيير الحالة أو تسجيل اتصال يسجّل وقت أول تواصل تلقائياً.</Notice> : null}
        </aside>
      </div>
    </>
  );
}

export default function LeadPage(props: PageProps<"/admin/leads/[id]">) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <LeadContent {...props} />
    </Suspense>
  );
}
