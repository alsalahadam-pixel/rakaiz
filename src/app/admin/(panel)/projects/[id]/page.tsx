import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ExternalLink, FileText } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { addProjectDocument, deleteProject, deleteProjectDocument, saveProject, unlinkProjectUnit } from "@/lib/actions/admin/projects";
import { cityOptions } from "@/lib/admin/queries";
import { loadProject } from "@/lib/admin/editors";
import { ar } from "@/lib/admin/labels";
import { formatDate, formatNumber, formatPrice } from "@/lib/format";
import { AdminPageHeader, AdminSkeleton, Notice, Panel } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/admin/admin-form";
import { DocumentUploadForm, ProjectEditor } from "@/components/admin/editors/project-editor";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";

export const metadata: Metadata = { title: "تعديل مشروع" };

async function EditProjectContent({ params, searchParams }: PageProps<"/admin/projects/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const { saved } = await searchParams;
  const [data, cities] = await Promise.all([loadProject(id), cityOptions()]);
  if (!data) notFound();
  const { project: p, images, documents, units } = data;

  return (
    <>
      <AdminPageHeader
        title={p.name_ar}
        description={`أُضيف ${formatDate(p.created_at, "ar")} · آخر تعديل ${formatDate(p.updated_at, "ar", true)}`}
        crumbs={[{ href: "/admin/projects", label: "المشاريع" }]}
        actions={
          <>
            {p.is_published ? (
              <LinkButton href={`/projects/${p.slug}`} target="_blank" variant="outline" size="sm">
                <ExternalLink className="size-4" aria-hidden /> عرض في الموقع
              </LinkButton>
            ) : null}
            <ConfirmButton action={deleteProject.bind(null, id)} message={`حذف مشروع «${p.name_ar}» مع صوره ومستنداته؟ الوحدات المرتبطة تبقى كعقارات مستقلة.`} variant="danger">
              حذف المشروع
            </ConfirmButton>
          </>
        }
      />
      {saved ? <Notice tone="success" className="mb-8">تمت إضافة المشروع. أضف المستندات واربط الوحدات من الأسفل.</Notice> : null}

      <div className="mb-10 grid gap-6 xl:grid-cols-2">
        <Panel
          title={`وحدات المشروع (${formatNumber(units.length, "ar")})`}
          action={<Link href={`/admin/properties/new?project=${id}`} className="text-xs text-gold-deep hover:underline">+ إضافة وحدة</Link>}
          padded={false}
        >
          {units.length === 0 ? (
            <p className="p-5 text-sm text-muted">لا توجد وحدات مرتبطة. أضف وحدة جديدة أو اختر هذا المشروع من صفحة أي عقار.</p>
          ) : (
            <ul className="divide-y divide-line">
              {units.map((u) => (
                <li key={u.id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-sm">
                  <Link href={`/admin/properties/${u.id}`} className="min-w-0 flex-1 truncate hover:underline">{u.title_ar}</Link>
                  <span className="num text-muted">{formatPrice(u.price, "ar")}</span>
                  <Badge tone={u.availability === "available" ? "success" : "neutral"}>{ar.availability[u.availability as keyof typeof ar.availability]}</Badge>
                  {!u.is_published ? <Badge>مسودة</Badge> : null}
                  <ConfirmButton action={unlinkProjectUnit.bind(null, u.id)} message="فصل هذه الوحدة عن المشروع؟ يبقى العقار كما هو." variant="ghost" className="!h-7 !px-2 text-xs text-muted">
                    فصل
                  </ConfirmButton>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="المستندات والبروشورات">
          {documents.length > 0 ? (
            <ul className="mb-5 divide-y divide-line border border-line">
              {documents.map((d) => (
                <li key={d.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                  <FileText className="size-4 text-gold-deep" aria-hidden />
                  <a href={d.url} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate hover:underline">{d.title_ar}</a>
                  {d.size_bytes ? <span className="num text-xs text-muted">{formatNumber(d.size_bytes / 1024 / 1024, "ar", 1)} م.ب</span> : null}
                  <ConfirmButton action={deleteProjectDocument.bind(null, d.id)} message={`حذف «${d.title_ar}»؟`} variant="ghost" className="!h-7 !px-2 text-xs text-danger">
                    حذف
                  </ConfirmButton>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mb-5 text-sm text-muted">لا توجد مستندات بعد.</p>
          )}
          <DocumentUploadForm action={addProjectDocument.bind(null, id)} />
        </Panel>
      </div>

      <ProjectEditor action={saveProject.bind(null, id)} project={p} images={images} cities={cities} />
    </>
  );
}

export default function EditProjectPage(props: PageProps<"/admin/projects/[id]">) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <EditProjectContent {...props} />
    </Suspense>
  );
}
