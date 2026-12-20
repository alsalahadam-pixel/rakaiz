"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/catalog";
import { logActivity } from "@/lib/admin/activity";
import { fail, longText, oneOf, success, text, uuid, type AdminFormState } from "@/lib/admin/form";

const STATUS_LABEL: Record<LeadStatus, string> = {
  new: "جديد",
  contacted: "تم التواصل",
  in_progress: "قيد المتابعة",
  completed: "مكتمل",
  closed: "مغلق",
};

function refresh(id: string) {
  revalidatePath(`/admin/leads/${id}`);
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}

export async function setLeadStatus(id: string, status: LeadStatus): Promise<void> {
  const me = await requireAdmin();
  if (!(LEAD_STATUSES as readonly string[]).includes(status)) return;
  const [before] = await sql<{ status: LeadStatus; full_name: string }[]>`select status, full_name from leads where id = ${id}`;
  if (!before || before.status === status) return;
  await sql.begin(async (tx) => {
    await tx`
      update leads set status = ${status},
        contacted_at = case when ${status} <> 'new' and contacted_at is null then now() else contacted_at end,
        completed_at = case when ${status} = 'completed' then now() when ${status} <> 'closed' then null else completed_at end,
        next_follow_up_at = case when ${status} in ('completed', 'closed') then null else next_follow_up_at end,
        assigned_to = coalesce(assigned_to, ${me.id})
      where id = ${id}`;
    await tx`insert into lead_notes (lead_id, author_id, kind, body)
      values (${id}, ${me.id}, 'status_change', ${`${STATUS_LABEL[before.status]} ← ${STATUS_LABEL[status]}`})`;
  });
  await logActivity(me.id, "lead.status", "lead", id, `تغيير حالة طلب ${before.full_name} إلى «${STATUS_LABEL[status]}»`);
  refresh(id);
}

/** Adds an internal note, a logged call, or a scheduled follow-up. Follow-up times are entered in Riyadh time. */
export async function addLeadNote(id: string, _prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const me = await requireAdmin();
  const kind = oneOf(fd, "kind", ["note", "call", "follow_up"] as const, "note");
  const body = longText(fd, "body", 4000);
  const rawWhen = text(fd, "follow_up_at", 20);
  let followUp: Date | null = null;
  if (kind === "follow_up") {
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(rawWhen)) return fail({ follow_up_at: "حدد تاريخ ووقت المتابعة." });
    followUp = new Date(`${rawWhen}:00+03:00`);
    if (Number.isNaN(followUp.getTime())) return fail({ follow_up_at: "تاريخ غير صحيح." });
  }
  if (body.length < 2 && kind !== "follow_up") return fail({ body: "اكتب نص الملاحظة." });
  const [lead] = await sql<{ full_name: string; status: LeadStatus }[]>`select full_name, status from leads where id = ${id}`;
  if (!lead) return { status: "error", message: "الطلب غير موجود." };

  await sql.begin(async (tx) => {
    await tx`insert into lead_notes (lead_id, author_id, kind, body, follow_up_at)
      values (${id}, ${me.id}, ${kind}, ${body || "متابعة مجدولة"}, ${followUp})`;
    if (followUp) await tx`update leads set next_follow_up_at = ${followUp}, assigned_to = coalesce(assigned_to, ${me.id}) where id = ${id}`;
    if (kind === "call") {
      await tx`update leads set contacted_at = coalesce(contacted_at, now()),
        status = case when status = 'new' then 'contacted' else status end,
        assigned_to = coalesce(assigned_to, ${me.id}) where id = ${id}`;
    }
  });
  const label = kind === "call" ? "تسجيل اتصال" : kind === "follow_up" ? "جدولة متابعة" : "إضافة ملاحظة";
  await logActivity(me.id, `lead.${kind}`, "lead", id, `${label} — ${lead.full_name}`);
  refresh(id);
  return success(kind === "follow_up" ? "تمت جدولة المتابعة." : "تم الحفظ.");
}

export async function clearFollowUp(id: string): Promise<void> {
  const me = await requireAdmin();
  await sql`update leads set next_follow_up_at = null where id = ${id}`;
  await logActivity(me.id, "lead.follow_up_cleared", "lead", id, "إنهاء موعد المتابعة");
  refresh(id);
}

export async function assignLead(id: string, fd: FormData): Promise<void> {
  const me = await requireAdmin();
  const userId = uuid(fd, "assigned_to");
  if (userId) {
    const [ok] = await sql`select 1 from admin_users where id = ${userId} and is_active`;
    if (!ok) return;
  }
  const [lead] = await sql<{ full_name: string }[]>`update leads set assigned_to = ${userId} where id = ${id} returning full_name`;
  if (!lead) return;
  await logActivity(me.id, "lead.assigned", "lead", id, `تعيين مسؤول لطلب ${lead.full_name}`);
  refresh(id);
}

/** Permanent removal, for data-deletion requests. Admin role only. */
export async function deleteLead(id: string): Promise<void> {
  const me = await requireAdmin("admin");
  const [lead] = await sql<{ type: string }[]>`delete from leads where id = ${id} returning type`;
  if (!lead) return;
  await logActivity(me.id, "lead.deleted", "lead", null, `حذف طلب (${lead.type}) نهائياً`);
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
  redirect("/admin/leads?deleted=1");
}
