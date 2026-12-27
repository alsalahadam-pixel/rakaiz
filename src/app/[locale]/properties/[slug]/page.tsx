import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Bath, BedDouble, Calculator, Check, Landmark, MapPin, Ruler } from "lucide-react";
import { getPropertyBySlug, getPublishedPropertySlugs, getRelatedProperties } from "@/lib/data/public";
import { getT } from "@/lib/i18n/server";
import { localePath, pick } from "@/lib/i18n";
import { formatArea, formatNumber, formatPrice } from "@/lib/format";
import { siteUrl } from "@/lib/site";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { Gallery } from "@/components/site/gallery";
import { MapEmbed } from "@/components/site/map-embed";
import { VideoTour } from "@/components/site/video-tour";
import { PropertyCard, locationLabel } from "@/components/site/property-card";
import { InquiryTabs } from "@/components/properties/property-inquiry";

export async function generateStaticParams() {
  const slugs = await getPublishedPropertySlugs();
  // Cache Components needs at least one value; unknown slugs render on demand.
  return slugs.length ? slugs.map((s) => ({ slug: s.slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: PageProps<"/[locale]/properties/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { locale } = await getT();
  const p = await getPropertyBySlug(slug);
  if (!p) notFound();
  const title = pick(p, "title", locale);
  const description = pick(p, "description", locale).slice(0, 160);
  return {
    title,
    description,
    alternates: { canonical: localePath(locale, `/properties/${slug}`), languages: { ar: `/properties/${slug}`, en: `/en/properties/${slug}` } },
    openGraph: { title, description, images: p.cover_image ? [{ url: p.cover_image }] : undefined },
  };
}

export default function PropertyPage(props: PageProps<"/[locale]/properties/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <PropertyDetails params={props.params} />
    </Suspense>
  );
}

async function PropertyDetails({ params }: { params: PageProps<"/[locale]/properties/[slug]">["params"] }) {
  const { slug } = await params;
  const { locale, t } = await getT();
  const p = await getPropertyBySlug(slug);
  if (!p) notFound();

  const L = (path: string) => localePath(locale, path);
  const title = pick(p, "title", locale);
  const isLand = p.property_type === "land";
  const images = (p.images.length ? p.images : p.cover_image ? [{ url: p.cover_image, alt_ar: title, alt_en: title }] : []).map((img) => ({
    url: img.url,
    alt: pick(img, "alt", locale) || title,
  }));
  const related = await getRelatedProperties(p.id, p.property_type, p.city_slug);
  const availabilityTone = { available: "success", reserved: "warning", sold: "danger", coming_soon: "gold" } as const;

  const specs: [string, string][] = [
    [t.property.type, t.propertyTypes[p.property_type]],
    [t.property.purpose, t.purposes[p.purpose]],
    [t.property.status, t.availability[p.availability]],
    [isLand ? t.common.area : t.property.builtArea, formatArea(p.area_sqm, locale)],
  ];
  if (p.land_area_sqm) specs.push([t.property.landArea, formatArea(p.land_area_sqm, locale)]);
  if (!isLand && p.bedrooms) specs.push([t.common.bedrooms, formatNumber(p.bedrooms, locale)]);
  if (!isLand && p.bathrooms) specs.push([t.common.bathrooms, formatNumber(p.bathrooms, locale)]);
  if (p.floor_number != null) specs.push([t.property.floor, p.floor_number === 0 ? t.property.groundFloor : formatNumber(p.floor_number, locale)]);
  if (p.year_built) specs.push([t.property.yearBuilt, formatNumber(p.year_built, locale).replace(/[٬,]/g, "")]);
  if (p.parking_spaces) specs.push([t.property.parking, formatNumber(p.parking_spaces, locale)]);
  if (p.street_width_m) specs.push([t.property.streetWidth, `${formatNumber(p.street_width_m, locale)} ${t.property.meters}`]);
  if (p.facing && p.facing in t.facing) specs.push([t.property.facing, t.facing[p.facing as keyof typeof t.facing]]);
  specs.push([t.common.reference, p.reference_code]);

  const roiHref = L(`/roi-calculator?price=${p.price}${p.expected_annual_rent ? `&rent=${p.expected_annual_rent}` : ""}&property=${p.slug}`);
  const mortgageHref = L(`/mortgage-calculator?price=${p.price}&property=${p.slug}`);
  const canInvest = p.purpose !== "residential" || !!p.expected_annual_rent;
  const canFinance = p.payment_options.includes("bank_financing");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: title,
    url: `${siteUrl()}${L(`/properties/${p.slug}`)}`,
    image: images.slice(0, 5).map((i) => (i.url.startsWith("http") ? i.url : `${siteUrl()}${i.url}`)),
    description: pick(p, "description", locale).slice(0, 500),
    offers: {
      "@type": "Offer",
      price: p.price,
      priceCurrency: "SAR",
      availability: p.availability === "available" ? "https://schema.org/InStock" : "https://schema.org/LimitedAvailability",
    },
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="container-site pt-8 md:pt-10">
        <Breadcrumbs
          locale={locale}
          items={[
            { label: t.nav.home, href: L("/") },
            { label: t.properties.title, href: L("/properties") },
            { label: title },
          ]}
        />
        <header className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={availabilityTone[p.availability]}>{t.availability[p.availability]}</Badge>
              <Badge>{t.propertyTypes[p.property_type]}</Badge>
              <Badge>{t.purposes[p.purpose]}</Badge>
              {p.is_demo ? <Badge tone="gold">{t.common.demo}</Badge> : null}
            </div>
            <h1 className="mt-3 text-[1.7rem] leading-[1.3] text-burgundy md:text-[2.5rem]">{title}</h1>
            <p className="mt-3 flex items-center gap-1.5 text-muted">
              <MapPin className="h-4 w-4" aria-hidden />
              {locationLabel(p, locale)}
              {p.project_slug ? (
                <>
                  <span aria-hidden>·</span>
                  <Link href={L(`/projects/${p.project_slug}`)} className="text-burgundy underline-offset-4 hover:underline">
                    {t.property.partOfProject} {pick({ name_ar: p.project_name_ar, name_en: p.project_name_en }, "name", locale)}
                  </Link>
                </>
              ) : null}
            </p>
          </div>
          <div className="md:text-end">
            <p className="text-sm text-muted">{t.common.price}</p>
            <p className="num mt-1 font-display text-3xl font-bold text-ink md:text-4xl">{formatPrice(p.price, locale)}</p>
          </div>
        </header>
      </div>

      <div className="container-site mt-8">
        <Gallery images={images} title={title} />
      </div>

      <div className="container-site mt-7 grid gap-12 md:mt-12 pb-20 lg:grid-cols-[1fr_22rem] lg:gap-16">
        <div className="min-w-0">
          <div>
          <ul className="flex flex-wrap gap-x-10 gap-y-4 border-y border-line py-6 text-ink-2">
            {!isLand && p.bedrooms > 0 ? (
              <li className="flex items-center gap-2.5">
                <BedDouble className="h-5 w-5 text-gold-deep" aria-hidden />
                <span className="num">{formatNumber(p.bedrooms, locale)}</span> {t.common.bedrooms}
              </li>
            ) : null}
            {!isLand && p.bathrooms > 0 ? (
              <li className="flex items-center gap-2.5">
                <Bath className="h-5 w-5 text-gold-deep" aria-hidden />
                <span className="num">{formatNumber(p.bathrooms, locale)}</span> {t.common.bathrooms}
              </li>
            ) : null}
            <li className="flex items-center gap-2.5">
              <Ruler className="h-5 w-5 text-gold-deep" aria-hidden />
              <span className="num">{formatArea(p.area_sqm, locale)}</span>
            </li>
          </ul>

          <section className="mt-10" aria-labelledby="overview">
            <h2 id="overview" className="text-2xl">{t.property.overview}</h2>
            <div className="prose-rk mt-4 whitespace-pre-line">{pick(p, "description", locale)}</div>
          </section>

          <section className="mt-12" aria-labelledby="specs">
            <h2 id="specs" className="text-2xl">{t.property.specifications}</h2>
            <dl className="mt-5 grid border-t border-line sm:grid-cols-2 sm:gap-x-10">
              {specs.map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 border-b border-line py-3.5">
                  <dt className="text-muted">{k}</dt>
                  <dd className="num text-end font-medium text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          {p.amenities.length > 0 ? (
            <section className="mt-12" aria-labelledby="features">
              <h2 id="features" className="text-2xl">{t.property.features}</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                {p.amenities.map((a) => (
                  <li key={a} className="flex items-center gap-2.5 text-ink-2">
                    <Check className="h-4 w-4 shrink-0 text-gold-deep" aria-hidden />
                    {t.amenities[a as keyof typeof t.amenities] ?? a}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="mt-12" aria-labelledby="payment">
            <h2 id="payment" className="text-2xl">{t.property.payment}</h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {p.payment_options.map((o) => (
                <li key={o} className="border border-line bg-ivory px-4 py-2 text-ink-2">
                  {t.paymentOptions[o as keyof typeof t.paymentOptions] ?? o}
                </li>
              ))}
            </ul>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {canFinance ? (
                <Link href={mortgageHref} className="group flex items-center gap-4 bg-paper-2 p-5 transition-colors hover:bg-line/60">
                  <Landmark className="h-6 w-6 shrink-0 text-burgundy" strokeWidth={1.4} aria-hidden />
                  <span className="font-medium text-ink">{t.property.estimateFinancing}</span>
                </Link>
              ) : null}
              {canInvest ? (
                <Link href={roiHref} className="group flex items-center gap-4 bg-paper-2 p-5 transition-colors hover:bg-line/60">
                  <Calculator className="h-6 w-6 shrink-0 text-burgundy" strokeWidth={1.4} aria-hidden />
                  <span>
                    <span className="block font-medium text-ink">{t.property.estimateRoi}</span>
                    {p.expected_annual_rent ? (
                      <span className="num mt-0.5 block text-sm text-muted">
                        {t.property.expectedRent}: {formatPrice(p.expected_annual_rent, locale)}
                      </span>
                    ) : null}
                  </span>
                </Link>
              ) : null}
            </div>
          </section>

          {p.video_url ? (
            <section className="mt-12" aria-labelledby="video-tour">
              <h2 id="video-tour" className="mb-5 text-2xl">{t.common.videoTour}</h2>
              <VideoTour
                src={p.video_url}
                poster={p.video_poster}
                title={`${t.common.videoTour}: ${title}`}
                unsupportedLabel={t.common.videoUnsupported}
                downloadLabel={t.common.downloadVideo}
              />
            </section>
          ) : null}

          <section className="mt-12" aria-labelledby="location">
            <h2 id="location" className="text-2xl">{t.property.locationTitle}</h2>
            {pick(p, "address", locale) ? <p className="mt-3 text-muted">{pick(p, "address", locale)}</p> : null}
            <div className="mt-5">
              <MapEmbed
                lat={p.latitude}
                lng={p.longitude}
                mapUrl={p.map_url}
                title={`${t.property.locationTitle}: ${title}`}
                openLabel={t.property.openInMaps}
                unavailableLabel={t.property.mapUnavailable}
                linkOnlyLabel={t.property.mapLinkOnly}
              />
            </div>
          </section>

          {/* Phones: both actions stay in reach while reading; the bar ends where the form begins. */}
          <div data-action-bar className="sticky bottom-0 z-20 -mx-5 mt-10 grid grid-cols-2 gap-2 border-t border-line bg-ivory px-5 py-3 md:-mx-8 md:px-8 lg:hidden">
            <a href="#request-info" className={buttonClasses("primary", "md", "px-2 text-sm")}>
              {t.property.requestInfo}
            </a>
            <a href="#schedule-consultation" className={buttonClasses("outline", "md", "px-2 text-sm")}>
              {t.property.scheduleConsult}
            </a>
          </div>
          </div>

          <section className="mt-14 scroll-mt-28" aria-labelledby="inquiry-title">
            <h2 id="inquiry-title" className="sr-only">
              {t.property.requestInfo}
            </h2>
            <InquiryTabs
              type="property"
              source={`property:${p.reference_code}`}
              hidden={{ property_id: p.id, property_value: p.price, details: { reference: p.reference_code, title: p.title_ar } }}
              infoTitle={t.property.requestInfo}
              consultTitle={t.property.scheduleConsult}
              infoMessage={`${t.whatsapp.greeting} ${title} (${p.reference_code})`}
            />
          </section>
        </div>

        <aside className="hidden lg:sticky lg:top-28 lg:block lg:self-start">
          <div className="bg-ivory p-6 shadow-card ring-1 ring-line">
            <p className="text-sm text-muted">{t.common.price}</p>
            <p className="num mt-1 font-display text-3xl font-bold text-burgundy">{formatPrice(p.price, locale)}</p>
            <p className="num mt-2 text-sm text-muted">
              {t.common.reference}: <span dir="ltr">{p.reference_code}</span>
            </p>
            <div className="mt-6 grid gap-2.5">
              <a href="#request-info" className={buttonClasses("primary", "lg", "w-full")}>
                {t.property.requestInfo}
              </a>
              <a href="#schedule-consultation" className={buttonClasses("outline", "lg", "w-full")}>
                {t.property.scheduleConsult}
              </a>
            </div>
            {p.is_demo ? <p className="mt-5 text-xs leading-relaxed text-muted">{t.common.demoNote}</p> : null}
          </div>
        </aside>
      </div>

      {related.length > 0 ? (
        <section className="bg-paper-2 py-14 md:py-20" aria-labelledby="related">
          <div className="container-site">
            <h2 id="related" className="text-3xl">{t.property.related}</h2>
            <div className="card-rail mt-8 sm:grid-cols-2 xl:grid-cols-3">
              {related.map((r) => (
                <PropertyCard key={r.id} property={r} locale={locale} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </article>
  );
}

function DetailSkeleton() {
  return (
    <div className="container-site py-10" aria-busy="true">
      <div className="h-5 w-64 animate-pulse bg-paper-2" />
      <div className="mt-6 h-12 w-2/3 animate-pulse bg-paper-2" />
      <div className="mt-8 aspect-[16/8] animate-pulse bg-paper-2" />
    </div>
  );
}

