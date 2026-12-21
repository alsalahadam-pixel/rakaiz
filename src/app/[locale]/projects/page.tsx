import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getProjects } from "@/lib/data/public";
import { PROJECT_STATUSES, type ProjectStatus } from "@/lib/catalog";
import { getT } from "@/lib/i18n/server";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { PageHeader } from "@/components/ui/section";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { ProjectCard } from "@/components/site/project-card";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getT();
  return {
    title: t.projects.title,
    description: t.projects.intro,
    alternates: { canonical: localePath(locale, "/projects"), languages: { ar: "/projects", en: "/en/projects" } },
  };
}

export default async function ProjectsPage({ searchParams }: PageProps<"/[locale]/projects">) {
  const { locale, t } = await getT();
  return (
    <>
      <PageHeader
        title={t.projects.title}
        intro={t.projects.intro}
        breadcrumbs={<Breadcrumbs locale={locale} items={[{ label: t.nav.home, href: localePath(locale, "/") }, { label: t.projects.title }]} />}
      />
      <div className="container-site py-12 md:py-16">
        <Suspense fallback={<div className="grid gap-6 md:grid-cols-2">{[0, 1, 2, 3].map((i) => <div key={i} className="aspect-[4/3] animate-pulse bg-paper-2" />)}</div>}>
          <ProjectList searchParams={searchParams} locale={locale} />
        </Suspense>
      </div>
    </>
  );
}

async function ProjectList({ searchParams, locale }: { searchParams: PageProps<"/[locale]/projects">["searchParams"]; locale: Locale }) {
  const t = getDictionary(locale);
  const sp = await searchParams;
  const raw = typeof sp.status === "string" ? sp.status : undefined;
  const status = (PROJECT_STATUSES as readonly string[]).includes(raw ?? "") ? (raw as ProjectStatus) : undefined;
  const all = await getProjects();
  const present = PROJECT_STATUSES.filter((s) => all.some((p) => p.status === s));
  const projects = status ? all.filter((p) => p.status === status) : all;
  const base = localePath(locale, "/projects");

  return (
    <>
      {present.length > 1 ? (
        <nav aria-label={t.projects.status} className="mb-10 flex flex-wrap gap-2">
          {[undefined, ...present].map((s) => (
            <Link
              key={s ?? "all"}
              href={s ? `${base}?status=${s}` : base}
              scroll={false}
              aria-current={s === status ? "page" : undefined}
              className={cn(
                "border px-4 py-2 text-sm transition-colors",
                s === status ? "border-burgundy bg-burgundy text-paper" : "border-line text-ink-2 hover:border-ink",
              )}
            >
              {s ? t.projectStatus[s] : t.projects.filterAll}
            </Link>
          ))}
        </nav>
      ) : null}
      {projects.length === 0 ? (
        <p className="bg-ivory px-6 py-16 text-center text-muted ring-1 ring-line">{t.projects.empty}</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {projects.map((p, i) => (
            <div key={p.id} className={cn(i === 0 && projects.length % 2 === 1 && "md:col-span-2")}>
              <ProjectCard project={p} locale={locale} layout={i === 0 && projects.length % 2 === 1 ? "wide" : "stack"} priority={i < 2} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
