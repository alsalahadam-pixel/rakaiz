import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { saveProperty } from "@/lib/actions/admin/properties";
import { cityOptions, projectOptions } from "@/lib/admin/queries";
import { AdminSkeleton, AdminPageHeader } from "@/components/admin/admin-ui";
import { PropertyEditor } from "@/components/admin/editors/property-editor";

export const metadata: Metadata = { title: "إضافة عقار" };

async function NewPropertyPageContent({ searchParams }: PageProps<"/admin/properties/new">) {
  await requireAdmin();
  const { project } = await searchParams;
  const [cities, projects] = await Promise.all([cityOptions(), projectOptions()]);
  const projectId = typeof project === "string" && projects.some((p) => p.id === project) ? project : undefined;
  return (
    <>
      <AdminPageHeader title="إضافة عقار" crumbs={[{ href: "/admin/properties", label: "العقارات" }]} />
      <PropertyEditor action={saveProperty.bind(null, null)} property={null} images={[]} cities={cities} projects={projects} defaults={{ project_id: projectId }} />
    </>
  );
}

export default function NewPropertyPage(props: PageProps<"/admin/properties/new">) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <NewPropertyPageContent {...props} />
    </Suspense>
  );
}
