import { NextResponse, type NextRequest } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { LEAD_STATUSES, LEAD_TYPES } from "@/lib/catalog";
import { LEAD_STATUS_LABEL, LEAD_TYPE_LABEL } from "@/lib/admin/labels";
import { logActivity } from "@/lib/admin/activity";

/** CSV export of leads (UTF-8 with BOM so Excel opens Arabic text correctly). Session required. */
export async function GET(request: NextRequest) {
  const me = await getCurrentAdmin();
  if (!me) return NextResponse.redirect(new URL("/admin/login", request.url));
  const sp = request.nextUrl.searchParams;
  const type = LEAD_TYPES.find((t) => t === sp.get("type"));
  const status = LEAD_STATUSES.find((s) => s === sp.get("status"));
  const q = sp.get("q")?.trim().slice(0, 100);
  const rows = await sql<Record<string, unknown>[]>`
    select l.created_at, l.type, l.status, l.full_name, l.phone, l.email, l.nationality, l.monthly_salary,
      l.preferred_contact, l.preferred_time, l.message, l.property_value, l.financing_amount, l.source,
      p.reference_code as property_ref, p.title_ar as property, pj.name_ar as project, s.title_ar as service, b.name_ar as bank,
      u.name as assignee, l.contacted_at, l.completed_at, l.next_follow_up_at
    from leads l
    left join properties p on p.id = l.property_id
    left join projects pj on pj.id = l.project_id
    left join services s on s.id = l.service_id
    left join banks b on b.id = l.bank_id
    left join admin_users u on u.id = l.assigned_to
    where true
      ${type ? sql`and l.type = ${type}` : sql``}
      ${status ? sql`and l.status = ${status}` : sql``}
      ${sp.get("follow_up") === "1" ? sql`and l.next_follow_up_at is not null` : sql``}
      ${q ? sql`and (l.full_name ilike ${"%" + q + "%"} or l.phone like ${"%" + q.replace(/\D/g, "") + "%"} or l.email ilike ${"%" + q + "%"})` : sql``}
    order by l.created_at desc
    limit 10000`;

  const headers: [string, string][] = [
    ["created_at", "تاريخ الطلب"], ["type", "النوع"], ["status", "الحالة"], ["full_name", "الاسم"], ["phone", "الجوال"],
    ["email", "البريد"], ["nationality", "الجنسية"], ["monthly_salary", "الراتب"], ["preferred_contact", "طريقة التواصل"],
    ["preferred_time", "الوقت المناسب"], ["message", "الرسالة"], ["property_value", "قيمة العقار"], ["financing_amount", "مبلغ التمويل"],
    ["source", "المصدر"], ["property_ref", "رقم العقار"], ["property", "العقار"], ["project", "المشروع"], ["service", "الخدمة"],
    ["bank", "البنك"], ["assignee", "المسؤول"], ["contacted_at", "أول تواصل"], ["completed_at", "الإغلاق"], ["next_follow_up_at", "المتابعة القادمة"],
  ];
  const cell = (key: string, v: unknown): string => {
    if (v == null) return "";
    if (v instanceof Date) return v.toISOString();
    if (key === "type") return LEAD_TYPE_LABEL[v as keyof typeof LEAD_TYPE_LABEL] ?? String(v);
    if (key === "status") return LEAD_STATUS_LABEL[v as keyof typeof LEAD_STATUS_LABEL] ?? String(v);
    let s = String(v);
    // Neutralise spreadsheet formula injection.
    if (/^[=+\-@\t\r]/.test(s) && key !== "phone") s = `'${s}`;
    return s;
  };
  const escape = (s: string) => (/[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const lines = [
    headers.map(([, label]) => escape(label)).join(","),
    ...rows.map((r) => headers.map(([key]) => escape(cell(key, r[key]))).join(",")),
  ];
  await logActivity(me.id, "lead.exported", "lead", null, `تصدير ${rows.length} طلب إلى CSV`);
  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse("\uFEFF" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="rakaiz-leads-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
