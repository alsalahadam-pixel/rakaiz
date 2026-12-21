import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { saveCalculator, saveCompany, saveFeatured, saveHome, saveSocial } from "@/lib/actions/admin/settings";
import type { CalculatorSettings, CompanySettings, HomeSettings, SocialSettings } from "@/lib/types";
import { AdminPageHeader, AdminSkeleton } from "@/components/admin/admin-ui";
import { CalculatorForm, CompanyForm, FeaturedForm, HomeForm, SocialForm } from "@/components/admin/editors/settings-forms";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "محتوى الموقع" };

const TABS = [
  ["company", "الشركة والتواصل"],
  ["home", "الصفحة الرئيسية"],
  ["featured", "العناصر المميزة"],
  ["social", "التواصل الاجتماعي"],
  ["calculator", "افتراضات الحاسبة"],
] as const;
type Tab = (typeof TABS)[number][0];

async function SettingsContent({ searchParams }: PageProps<"/admin/settings">) {
  await requireAdmin("admin");
  const { tab: raw } = await searchParams;
  const tab: Tab = TABS.find(([k]) => k === raw)?.[0] ?? "company";
  const rows = await sql<{ key: string; value: unknown }[]>`select key, value from site_settings`;
  const settings = Object.fromEntries(rows.map((r) => [r.key, r.value])) as {
    company?: CompanySettings; social?: SocialSettings; home?: HomeSettings; calculator?: CalculatorSettings;
  };

  let body: React.ReactNode;
  if (tab === "company") body = <CompanyForm action={saveCompany} value={settings.company ?? {}} />;
  else if (tab === "social") body = <SocialForm action={saveSocial} value={settings.social ?? {}} />;
  else if (tab === "home") body = <HomeForm action={saveHome} value={settings.home ?? {}} />;
  else if (tab === "calculator") body = <CalculatorForm action={saveCalculator} value={settings.calculator ?? {}} />;
  else {
    const [projects, properties] = await Promise.all([
      sql<{ id: string; name_ar: string; is_featured: boolean }[]>`select id, name_ar, is_featured from projects where is_published order by sort_order, name_ar`,
      sql<{ id: string; title_ar: string; is_featured: boolean; project: string | null }[]>`
        select p.id, p.title_ar, p.is_featured, pr.name_ar as project from properties p left join projects pr on pr.id = p.project_id
        where p.is_published order by p.is_featured desc, p.created_at desc`,
    ]);
    body = <FeaturedForm action={saveFeatured} projects={Array.from(projects)} properties={Array.from(properties)} />;
  }

  return (
    <>
      <AdminPageHeader title="محتوى الموقع" description="تُطبَّق التغييرات على الموقع فور الحفظ." />
      <nav aria-label="أقسام الإعدادات" className="mb-10 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map(([key, label]) => (
          <Link
            key={key}
            href={`/admin/settings?tab=${key}`}
            aria-current={tab === key ? "page" : undefined}
            className={cn("-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm", tab === key ? "border-burgundy font-medium text-ink" : "border-transparent text-muted hover:text-ink")}
          >
            {label}
          </Link>
        ))}
      </nav>
      {body}
    </>
  );
}

export default function SettingsPage(props: PageProps<"/admin/settings">) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <SettingsContent {...props} />
    </Suspense>
  );
}
