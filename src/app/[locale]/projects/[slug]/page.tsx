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
import { cn } from "@/lib/cn";
import { SmartImage } from "@/components/site/smart-image";
import { buttonClasses } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { Gallery } from "@/components/site/gallery";
import { MapEmbed } from "@/components/site/map-embed";
import { VideoTour } from "@/components/site/video-tour";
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
  const photos = p.images.map((img) => ({ url: img.url, alt: pick(img, "alt", locale) || name }));
  // The gallery opens the page, led by the cover photo.
  const images = p.cover_image
    ? [photos.find((i) => i.url === p.cover_image) ?? { url: p.cover_image, alt: name }, ...photos.filter((i) => i.url !== p.cover_image)]
    : photos;
  const types = p.property_types.map((k) => t.propertyTypes[k]).join(locale === "ar" ? "، " : ", ");

  const facts: [string, React.ReactNode][] = [
    [t.projects.status, t.projectStatus[p.status]],
    [t.common.startingFrom, p.starting_price ? formatPrice(p.starting_price, locale) : "—"],
    [t.projects.propertyTypes, types || "—"],
  ];
  if (p.total_units || p.available_units > 1)
    facts.push([t.common.availableUnits, `${formatNumber(p.available_units, locale)}${p.total_units ? ` / ${formatNumber(p.total_units, locale)}` : ""}`]);
  if (p.completion_date) facts.push([t.projects.completionDate, formatDate(p.completion_date, locale)]);

  const inquiryForm = (
    <LeadForm
      type="project"
      source={`project:${p.slug}`}
      hidden={{ project_id: p.id, details: { project: p.slug } }}
      defaults={{ message: `${t.whatsapp.greeting} ${name}` }}
      submitLabel={t.projects.inquire}
    />
  );

  return (
    <article>
      <div className="container-site pt-7 md:pt-10">
        <Breadcrumbs locale={locale} items={[{ label: t.nav.home, href: L("/") }, { label: t.projects.title, href: L("/projects") }, { label: name }]} />
        <header className="animate-fade-up mt-6 md:mt-8">
          <div className="flex flex-wrap gap-2">
            <Badge tone="success">{t.projectStatus[p.status]}</Badge>
            {p.is_demo ? <Badge tone="gold">{t.common.demo}</Badge> : null}
          </div>
          <h1 className="mt-3 max-w-3xl text-[2.1rem] font-bold leading-[1.2] text-burgundy md:text-[3.1rem]">{name}</h1>
          <div className="mt-3 flex flex-col gap-2 text-[1.05rem] text-ink-2 md:flex-row md:items-center md:justify-between">
            <p>{pick(p, "tagline", locale)}</p>
            <p className="flex items-center gap-1.5 text-muted">
              <MapPin className="h-4 w-4 text-gold-deep" aria-hidden />
              {locationLabel(p, locale)}
            </p>
          </div>
        </header>
        <div className="mt-6 md:mt-8">
          <Gallery images={images} title={name} />
        </div>
        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-line py-6 md:flex md:flex-wrap md:gap-x-20 md:py-8">
          {facts.map(([k, v]) => (
            <div key={k} className="flex flex-col">
              <dt className="text-sm text-muted">{k}</dt>
              <dd className="num mt-1 text-lg font-medium text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="container-site grid gap-12 py-10 md:py-14 lg:grid-cols-[1fr_22rem] lg:gap-16">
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
          <div className="bg-ivory p-6 shadow-card ring-1 ring-line">
            {p.starting_price ? (
              <>
                <p className="text-sm text-muted">{t.common.startingFrom}</p>
                <p className="num mt-1 font-display text-3xl font-bold text-burgundy">{formatPrice(p.starting_price, locale)}</p>
              </>
            ) : null}
            <div className="mt-5 grid gap-2.5">
              <a href="#project-inquiry" className={buttonClasses("primary", "lg", "w-full")}>
                {t.projects.inquire}
              </a>
              <a href="#units" className={buttonClasses("outline", "lg", "w-full")}>
                {t.projects.units}
              </a>
            </div>
          </div>
        </aside>
      </div>

      {units.length === 1 ? (
        // One home on offer: show it beside the enquiry form instead of alone in a wide band.
        <section className="bg-paper-2 py-14 md:py-20" aria-labelledby="units">
          <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
            <div>
              <h2 id="units" className="scroll-mt-28 text-[1.6rem] md:text-[1.9rem]">{t.projects.units}</h2>
              <div className="mt-6 md:mt-8">
                <PropertyCard property={units[0]} locale={locale} />
              </div>
            </div>
            <div id="project-inquiry" className="scroll-mt-28">
              <h2 className="text-[1.6rem] md:text-[1.9rem]">{t.projects.inquiryTitle}</h2>
              <div className="mt-6 md:mt-8">{inquiryForm}</div>
            </div>
          </div>
        </section>
      ) : (
        <>
          <section className="bg-paper-2 py-14 md:py-20" aria-labelledby="units">
            <div className="container-site">
              <div className="flex items-end justify-between gap-4">
                <h2 id="units" className="scroll-mt-28 text-[1.6rem] md:text-[1.9rem]">{t.projects.units}</h2>
                {units.length > 0 ? (
                  <Link href={L(`/properties?project=${p.slug}`)} className="link-underline shrink-0 text-burgundy">
                    {t.common.viewAll}
                  </Link>
                ) : null}
              </div>
              {units.length > 0 ? (
                <div className={cn("card-rail mt-6 sm:grid-cols-2 md:mt-8", units.length === 4 ? "xl:grid-cols-4" : "xl:grid-cols-3")}>
                  {units.slice(0, 6).map((u) => (
                    <PropertyCard key={u.id} property={u} locale={locale} />
                  ))}
                </div>
              ) : (
                <p className="mt-6 text-muted">{t.projects.noUnits}</p>
              )}
            </div>
          </section>
          <section id="project-inquiry" className="scroll-mt-24 py-14 md:py-20">
            <div className="container-site grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
              <div className="flex flex-col">
                <h2 className="text-[1.6rem] md:text-[1.9rem]">{t.projects.inquiryTitle}</h2>
                <p className="mt-2 leading-relaxed text-muted">{name}</p>
                {images[1] ? (
                  <div className="relative mt-8 hidden min-h-64 flex-1 overflow-hidden bg-paper-3 lg:block">
                    <SmartImage src={images[1].url} alt={images[1].alt} fill sizes="36vw" className="object-cover" />
                  </div>
                ) : null}
              </div>
              {inquiryForm}
            </div>
          </section>
        </>
      )}
    </article>
  );
}
