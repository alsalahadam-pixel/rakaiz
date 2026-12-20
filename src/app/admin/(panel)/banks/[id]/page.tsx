import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { deleteBank, saveBank } from "@/lib/actions/admin/banks";
import { formatDate } from "@/lib/format";
import { AdminPageHeader, AdminSkeleton, Notice } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/admin/admin-form";
import { BankEditor, type EditableBank } from "@/components/admin/editors/bank-editor";

export const metadata: Metadata = { title: "تعديل بنك" };

async function EditBankContent({ params, searchParams }: PageProps<"/admin/banks/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const { saved } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [b] = await sql<(EditableBank & { updated_at: Date })[]>`select * from banks where id = ${id}`;
  if (!b) notFound();
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Riyadh" });
  return (
    <>
      <AdminPageHeader
        title={b.name_ar}
        description={`آخر تعديل ${formatDate(b.updated_at, "ar", true)}`}
        crumbs={[{ href: "/admin/banks", label: "البنوك والمعدلات" }]}
        actions={
          <ConfirmButton action={deleteBank.bind(null, id)} message={`حذف «${b.name_ar}» من قائمة البنوك؟ تبقى الطلبات المرتبطة محفوظة.`} variant="danger">
            حذف
          </ConfirmButton>
        }
      />
      {saved ? <Notice tone="success" className="mb-8">تمت إضافة البنك.</Notice> : null}
      <BankEditor action={saveBank.bind(null, id)} bank={{ ...b }} today={today} />
    </>
  );
}

export default function EditBankPage(props: PageProps<"/admin/banks/[id]">) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <EditBankContent {...props} />
    </Suspense>
  );
}
