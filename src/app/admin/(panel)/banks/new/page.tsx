import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { saveBank } from "@/lib/actions/admin/banks";
import { AdminPageHeader, AdminSkeleton } from "@/components/admin/admin-ui";
import { BankEditor } from "@/components/admin/editors/bank-editor";

export const metadata: Metadata = { title: "إضافة بنك" };

async function NewBankContent() {
  await requireAdmin();
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Riyadh" });
  return (
    <>
      <AdminPageHeader title="إضافة بنك" crumbs={[{ href: "/admin/banks", label: "البنوك والمعدلات" }]} />
      <BankEditor action={saveBank.bind(null, null)} bank={null} today={today} />
    </>
  );
}

export default function NewBankPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <NewBankContent />
    </Suspense>
  );
}
