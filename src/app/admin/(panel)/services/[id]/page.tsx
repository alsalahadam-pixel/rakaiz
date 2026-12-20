import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { deleteService, saveService } from "@/lib/actions/admin/services";
import { AdminPageHeader, AdminSkeleton, Notice } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/admin/admin-form";
import { ServiceEditor, type EditableService } from "@/components/admin/editors/service-editor";
import { LinkButton } from "@/components/ui/button";

export const metadata: Metadata = { title: "تعديل خدمة" };

async function EditServiceContent({ params, searchParams }: PageProps<"/admin/services/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const { saved } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [s] = await sql<EditableService[]>`select * from services where id = ${id}`;
  if (!s) notFound();
  return (
    <>
      <AdminPageHeader
        title={s.title_ar}
        crumbs={[{ href: "/admin/services", label: "الخدمات" }]}
        actions={
          <>
            {s.is_published ? (
              <LinkButton href={`/services/${s.slug}`} target="_blank" variant="outline" size="sm">
                <ExternalLink className="size-4" aria-hidden /> عرض في الموقع
              </LinkButton>
            ) : null}
            <ConfirmButton action={deleteService.bind(null, id)} message={`حذف خدمة «${s.title_ar}»؟ تبقى الطلبات المرتبطة بها محفوظة.`} variant="danger">
              حذف
            </ConfirmButton>
          </>
        }
      />
      {saved ? <Notice tone="success" className="mb-8">تمت إضافة الخدمة.</Notice> : null}
      <ServiceEditor action={saveService.bind(null, id)} service={{ ...s }} />
    </>
  );
}

export default function EditServicePage(props: PageProps<"/admin/services/[id]">) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <EditServiceContent {...props} />
    </Suspense>
  );
}
