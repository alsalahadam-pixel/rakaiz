import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { deleteProperty, saveProperty } from "@/lib/actions/admin/properties";
import { cityOptions, projectOptions } from "@/lib/admin/queries";
import { loadProperty } from "@/lib/admin/editors";
import { formatDate } from "@/lib/format";
import { AdminSkeleton, AdminPageHeader, Notice } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/admin/admin-form";
import { PropertyEditor } from "@/components/admin/editors/property-editor";
import { LinkButton } from "@/components/ui/button";

export const metadata: Metadata = { title: "تعديل عقار" };

async function EditPropertyPageContent({ params, searchParams }: PageProps<"/admin/properties/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const { saved } = await searchParams;
  const [data, cities, projects] = await Promise.all([loadProperty(id), cityOptions(), projectOptions()]);
  if (!data) notFound();
  const { property: p, images } = data;
  return (
    <>
      <AdminPageHeader
        title={p.title_ar}
        description={
          <>
            <span dir="ltr">{p.reference_code}</span> · أُضيف {formatDate(p.created_at, "ar")} · آخر تعديل {formatDate(p.updated_at, "ar", true)}
          </>
        }
        crumbs={[{ href: "/admin/properties", label: "العقارات" }]}
        actions={
          <>
            {p.is_published ? (
              <LinkButton href={`/properties/${p.slug}`} target="_blank" variant="outline" size="sm">
                <ExternalLink className="size-4" aria-hidden /> عرض في الموقع
              </LinkButton>
            ) : null}
            <ConfirmButton action={deleteProperty.bind(null, id)} message={`حذف «${p.title_ar}» نهائياً مع صوره؟ لا يمكن التراجع.`} variant="danger">
              حذف
            </ConfirmButton>
          </>
        }
      />
      {saved ? <Notice tone="success" className="mb-8">تمت إضافة العقار. يمكنك متابعة التعديل.</Notice> : null}
      <PropertyEditor action={saveProperty.bind(null, id)} property={p} images={images} cities={cities} projects={projects} />
    </>
  );
}

export default function EditPropertyPage(props: PageProps<"/admin/properties/[id]">) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <EditPropertyPageContent {...props} />
    </Suspense>
  );
}
