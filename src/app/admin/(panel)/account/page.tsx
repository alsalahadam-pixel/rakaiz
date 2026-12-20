import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { changePassword } from "@/lib/actions/admin/auth";
import { ROLE_LABEL } from "@/lib/admin/labels";
import { formatDate } from "@/lib/format";
import { AdminPageHeader, AdminSkeleton, Panel } from "@/components/admin/admin-ui";
import { ChangePasswordForm } from "@/components/admin/editors/user-forms";

export const metadata: Metadata = { title: "حسابي" };

async function AccountContent() {
  const me = await requireAdmin();
  return (
    <>
      <AdminPageHeader title="حسابي" description={`${me.name} · ${ROLE_LABEL[me.role]} · آخر دخول ${formatDate(me.last_login_at, "ar", true)}`} />
      <Panel title="تغيير كلمة المرور">
        <ChangePasswordForm action={changePassword} />
      </Panel>
    </>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <AccountContent />
    </Suspense>
  );
}
