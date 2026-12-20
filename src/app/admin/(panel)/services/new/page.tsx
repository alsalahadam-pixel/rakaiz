import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { saveService } from "@/lib/actions/admin/services";
import { AdminPageHeader, AdminSkeleton } from "@/components/admin/admin-ui";
import { ServiceEditor } from "@/components/admin/editors/service-editor";

export const metadata: Metadata = { title: "إضافة خدمة" };

async function NewServiceContent() {
  await requireAdmin();
  return (
    <>
      <AdminPageHeader title="إضافة خدمة" crumbs={[{ href: "/admin/services", label: "الخدمات" }]} />
      <ServiceEditor action={saveService.bind(null, null)} service={null} />
    </>
  );
}

export default function NewServicePage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <NewServiceContent />
    </Suspense>
  );
}
