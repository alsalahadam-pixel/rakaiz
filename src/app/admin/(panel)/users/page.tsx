import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { createUser, updateUser } from "@/lib/actions/admin/users";
import { ROLE_LABEL } from "@/lib/admin/labels";
import { formatDate } from "@/lib/format";
import { AdminPageHeader, AdminSkeleton, Panel } from "@/components/admin/admin-ui";
import { EditUserForm, NewUserForm } from "@/components/admin/editors/user-forms";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "المستخدمون" };

async function UsersContent() {
  const me = await requireAdmin("admin");
  const users = await sql<{ id: string; name: string; email: string; role: "admin" | "editor"; is_active: boolean; last_login_at: Date | null }[]>`
    select id, name, email, role, is_active, last_login_at from admin_users order by is_active desc, role, name`;
  return (
    <>
      <AdminPageHeader title="المستخدمون والصلاحيات" description="المحرر يدير العقارات والمشاريع والخدمات والبنوك والطلبات. المدير يملك أيضاً إعدادات الموقع والمستخدمين وحذف بيانات العملاء." />
      <Panel title="إضافة مستخدم" className="mb-8">
        <NewUserForm action={createUser} />
      </Panel>
      <div className="space-y-4">
        {users.map((u) => (
          <Panel
            key={u.id}
            title={
              <span className="flex flex-wrap items-center gap-2">
                {u.name} <span className="text-xs font-normal text-muted" dir="ltr">{u.email}</span>
                <Badge tone={u.role === "admin" ? "burgundy" : "neutral"}>{ROLE_LABEL[u.role]}</Badge>
                {!u.is_active ? <Badge tone="danger">معطّل</Badge> : null}
                {u.id === me.id ? <Badge tone="gold">أنت</Badge> : null}
              </span>
            }
            action={<span className="text-xs text-muted">آخر دخول: {formatDate(u.last_login_at, "ar", true)}</span>}
          >
            <EditUserForm action={updateUser.bind(null, u.id)} user={u} isSelf={u.id === me.id} />
          </Panel>
        ))}
      </div>
    </>
  );
}

export default function UsersPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <UsersContent />
    </Suspense>
  );
}
