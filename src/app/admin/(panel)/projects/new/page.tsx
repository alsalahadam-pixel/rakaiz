import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { saveProject } from "@/lib/actions/admin/projects";
import { cityOptions } from "@/lib/admin/queries";
import { AdminPageHeader, AdminSkeleton } from "@/components/admin/admin-ui";
import { ProjectEditor } from "@/components/admin/editors/project-editor";

export const metadata: Metadata = { title: "إضافة مشروع" };

async function NewProjectContent() {
  await requireAdmin();
  const cities = await cityOptions();
  return (
    <>
      <AdminPageHeader title="إضافة مشروع" crumbs={[{ href: "/admin/projects", label: "المشاريع" }]} description="بعد الحفظ يمكنك إضافة المستندات وربط الوحدات." />
      <ProjectEditor action={saveProject.bind(null, null)} project={null} images={[]} cities={cities} />
    </>
  );
}

export default function NewProjectPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <NewProjectContent />
    </Suspense>
  );
}
