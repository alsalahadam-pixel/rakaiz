import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Check, FileText, Download, MapPin } from "lucide-react";
import { getProjectBySlug, getProjectUnits, getPublishedProjectSlugs } from "@/lib/data/public";
import { getT } from "@/lib/i18n/server";
import { localePath, pick, pickList } from "@/lib/i18n";
import { formatDate, formatNumber, formatPercent, formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { BrandBackdrop } from "@/components/ui/section";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { Gallery } from "@/components/site/gallery";
import { MapEmbed } from "@/components/site/map-embed";
import { VideoTour } from "@/components/site/video-tour";
import { SmartImage } from "@/components/site/smart-image";
import { PropertyCard, locationLabel } from "@/components/site/property-card";
import { LeadForm } from "@/components/site/lead-form";

export async function generateStaticParams() {
  const slugs = await getPublishedProjectSlugs();
  return slugs.length ? slugs.map((s) => ({ slug: s.slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: PageProps<"/[locale]/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { locale } = await getT();
  const p = await getProjectBySlug(slug);
  if (!p) notFound();
  const title = pick(p, "name", locale);
  const description = (pick(p, "tagline", locale) || pick(p, "description", locale)).slice(0, 160);
  return {
    title,
    description,
    alternates: { canonical: localePath(locale, `/projects/${slug}`), languages: { ar: `/projects/${slug}`, en: `/en/projects/${slug}` } },
    openGraph: { title, description, images: p.cover_image ? [{ url: p.cover_image }] : undefined },
  };
}

export default function ProjectPage(props: PageProps<"/[locale]/projects/[slug]">) {
  return (
    <Suspense fallback={<div className="h-[70vh] animate-pulse bg-paper-2" aria-busy="true" />}>
      <ProjectDetails params={props.params} />
    </Suspense>
  );
}

function formatSize(bytes: number | null, locale: "ar" | "en") {
  if (!bytes) return "";
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${formatNumber(mb, locale, 1)} MB` : `${formatNumber(bytes / 1024, locale)} KB`;
}

async function ProjectDetails({ params }: { params: PageProps<"/[locale]/projects/[slug]">["params"] }) {
  const { slug } = await params;
  const { locale, t } = await getT();
  const p = await getProjectBySlug(slug);
  if (!p) notFound();

  const L = (path: string) => localePath(locale, path);
  const name = pick(p, "name", locale);
  const units = await getProjectUnits(p.id);
  const features = pickList(p, "features", locale);
  const images = p.images.map((img) => ({ url: img.url, alt: pick(img, "alt", locale) || name }));
  const types = p.property_types.map((k) => t.propertyTypes[k]).join(locale === "ar" ? "، " : ", ");

  const facts: [string, React.ReactNode][] = [
    [t.projects.status, t.projectStatus[p.status]],
    [t.common.startingFrom, p.starting_price ? formatPrice(p.starting_price, locale) : "—"],
    [t.common.availableUnits, `${formatNumber(p.available_units, locale)}${p.total_units ? ` / ${formatNumber(p.total_units, locale)}` : ""}`],
    [t.projects.propertyTypes, types || "—"],
  ];
  if (p.completion_date) facts.push([t.projects.completionDate, formatDate(p.completion_date, locale)]);

  return (
    <article>
      <header className="on-dark relative isolate overflow-hidden bg-burgundy text-cream">
        <BrandBackdrop />
        <div className="container-site grid gap-10 pb-12 pt-9 md:pb-16 md:pt-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
          <div className="flex flex-col">
            <Breadcrumbs locale={locale} items={[{ label: t.nav.home, href: L("/") }, { label: t.projects.title, href: L("/projects") }, { label: name }]} />
            <div className="animate-fade-up mt-12 lg:mb-6 lg:mt-auto lg:pt-16">
              <div className="flex flex-wrap gap-2">
                <Badge tone="light">{t.projectStatus[p.status]}</Badge>
                {p.is_demo ? <Badge tone="gold">{t.common.demo}</Badge> : null}
              </div>
              <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-[1.15] text-cream md:text-[3.6rem]">{name}</h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-cream/80">{pick(p, "tagline", locale)}</p>
              <p className="mt-5 flex items-center gap-1.5 text-cream/75">
                <MapPin className="h-4 w-4 text-gold" aria-hidden />
                {locationLabel(p, locale)}
              </p>
            </div>
          </div>
          <figure className="animate-unveil relative aspect-[4/3] overflow-hidden bg-burgundy-3 sm:aspect-[16/10] lg:aspect-[5/6] lg:max-h-[38rem] lg:w-full">
            <SmartImage src={p.cover_image ?? ""} alt={name} fill preload fallbackTone="dark" sizes="(min-width: 1024px) 42vw, 100vw" className="object-cover" />
            <span aria-hidden className="pointer-events-none absolute inset-3 border border-gold/55 sm:inset-4" />
          </figure>
        </div>
      </header>

      <div className="border-b border-line bg-ivory">
        <dl className="container-site grid grid-cols-2 gap-x-6 gap-y-6 py-8 md:grid-cols-5">
          {facts.map(([k, v]) => (
            <div key={k} className="flex flex-col">
              <dt className="text-sm text-muted">{k}</dt>
              <dd className="num mt-1.5 text-lg font-medium text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="container-site grid gap-14 py-14 md:py-20 lg:grid-cols-[1fr_22rem] lg:gap-16">
        <div className="min-w-0">
          <div className="prose-rk whitespace-pre-line text-[1.08rem]">{pick(p, "description", locale)}</div>

          {p.completion_percent != null && p.status !== "ready" && p.status !== "sold_out" ? (
            <div className="mt-10 max-w-md">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">{t.projects.completion}</span>
                <span className="num font-medium">{formatPercent(p.completion_percent, locale, 0)}</span>
              </div>
              <div className="mt-2 h-1.5 bg-paper-2" role="progressbar" aria-valuenow={p.completion_percent} aria-valuemin={0} aria-valuemax={100} aria-label={t.projects.completion}>
                <div className="h-full bg-gold" style={{ width: `${Math.min(100, Math.max(0, p.completion_percent))}%` }} />
              </div>
            </div>
          ) : null}

          {features.length > 0 ? (
            <section className="mt-14" aria-labelledby="project-features">
              <h2 id="project-features" className="text-2xl">{t.projects.features}</h2>
              <ul className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {features.map((f) => (
                  <li key={f} className="flex items-start gap-3 border-b border-line pb-3 text-ink-2">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-gold-deep" aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {p.video_url ? (
            <section className="mt-14" aria-labelledby="project-video">
              <h2 id="project-video" className="mb-6 text-2xl">{t.common.videoTour}</h2>
              <VideoTour
                src={p.video_url}
                poster={p.video_poster}
                title={`${t.common.videoTour}: ${name}`}
                unsupportedLabel={t.common.videoUnsupported}
                downloadLabel={t.common.downloadVideo}
              />
            </section>
          ) : null}

          {images.length > 0 ? (
            <section className="mt-14" aria-labelledby="project-gallery">
              <h2 id="project-gallery" className="mb-6 text-2xl">{t.common.gallery}</h2>
              <Gallery images={images} title={name} />
            </section>
          ) : null}

          <section className="mt-14" aria-labelledby="project-location">
            <h2 id="project-location" className="text-2xl">{t.property.locationTitle}</h2>
            {pick(p, "address", locale) ? <p className="mt-3 text-muted">{pick(p, "address", locale)}</p> : null}
            <div className="mt-5">
              <MapEmbed
                lat={p.latitude}
                lng={p.longitude}
                mapUrl={p.map_url}
                title={`${t.property.locationTitle}: ${name}`}
                openLabel={t.property.openInMaps}
                unavailableLabel={t.property.mapUnavailable}
                linkOnlyLabel={t.property.mapLinkOnly}
              />
            </div>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          {p.documents.length > 0 ? (
            <section className="bg-ivory p-6 ring-1 ring-line" aria-labelledby="project-docs">
              <h2 id="project-docs" className="font-sans text-base font-medium">{t.projects.documents}</h2>
              <ul className="mt-4 divide-y divide-line">
                {p.documents.map((d) => (
                  <li key={d.id}>
                    <a href={d.url} target="_blank" rel="noopener" download className="group flex items-center gap-3 py-3">
                      <FileText className="h-5 w-5 shrink-0 text-gold-deep" strokeWidth={1.5} aria-hidden />
                      <span className="flex-1">
                        <span className="block text-ink group-hover:text-burgundy">{pick(d, "title", locale)}</span>
                        <span className="num text-xs text-muted" dir="ltr">PDF {formatSize(d.size_bytes, locale)}</span>
                      </span>
                      <Download className="h-4 w-4 text-muted group-hover:text-burgundy" aria-label={t.common.download} />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <div className="bg-burgundy p-6 text-cream">
            <p className="text-lg leading-relaxed">{t.projects.inquiryTitle}</p>
            <a href="#project-inquiry" className={buttonClasses("light", "lg", "mt-5 w-full")}>
              {t.projects.inquire}
            </a>
          </div>
        </aside>
      </div>

      <section className="border-t border-line bg-paper-2/50 py-16 md:py-20" aria-labelledby="units">
        <div className="container-site">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 id="units" className="text-3xl">{t.projects.units}</h2>
            {units.length > 0 ? (
              <Link href={L(`/properties?project=${p.slug}`)} className={buttonClasses("outline")}>
                {t.common.viewAll}
              </Link>
            ) : null}
          </div>
          {units.length > 0 ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {units.slice(0, 6).map((u) => (
                <PropertyCard key={u.id} property={u} locale={locale} />
              ))}
            </div>
          ) : (
            <p className="mt-8 text-muted">{t.projects.noUnits}</p>
          )}
        </div>
      </section>

      <section id="project-inquiry" className="scroll-mt-24 py-16 md:py-20">
        <div className="container-site grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div>
            <h2 className="text-3xl">{t.projects.inquiryTitle}</h2>
            <p className="mt-4 leading-relaxed text-muted">{name}</p>
          </div>
          <LeadForm
            type="project"
            source={`project:${p.slug}`}
            hidden={{ project_id: p.id, details: { project: p.slug } }}
            defaults={{ message: `${t.whatsapp.greeting} ${name}` }}
            submitLabel={t.projects.inquire}
          />
        </div>
      </section>
    </article>
  );
}
