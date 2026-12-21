import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { X } from "lucide-react";
import { getCities, getProjects, searchProperties } from "@/lib/data/public";
import { activeFilterCount, filtersToQuery, parsePropertyFilters, SORTS, type PropertyFilters, type Sort } from "@/lib/filters";
import { getT } from "@/lib/i18n/server";
import { getDictionary, localePath, pick, type Locale } from "@/lib/i18n";
import { formatArea, formatNumber, formatPriceCompact } from "@/lib/format";
import { PageHeader } from "@/components/ui/section";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { PropertyCard } from "@/components/site/property-card";
import { Pagination } from "@/components/site/pagination";
import { FiltersPanel } from "@/components/properties/filters-panel";
import { SortSelect } from "@/components/properties/sort-select";
import { buttonClasses } from "@/components/ui/button";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getT();
  return {
    title: t.properties.title,
    description: t.properties.intro,
    alternates: { canonical: localePath(locale, "/properties"), languages: { ar: "/properties", en: "/en/properties" } },
  };
}

export default async function PropertiesPage({ searchParams }: PageProps<"/[locale]/properties">) {
  const { locale, t } = await getT();
  return (
    <>
      <PageHeader
        title={t.properties.title}
        intro={t.properties.intro}
        breadcrumbs={<Breadcrumbs locale={locale} items={[{ label: t.nav.home, href: localePath(locale, "/") }, { label: t.properties.title }]} />}
      />
      <div className="container-site py-10 md:py-14">
        <Suspense fallback={<ResultsSkeleton />}>
          <Results searchParams={searchParams} locale={locale} />
        </Suspense>
      </div>
    </>
  );
}

async function Results({ searchParams, locale }: { searchParams: PageProps<"/[locale]/properties">["searchParams"]; locale: Locale }) {
  const t = getDictionary(locale);
  const filters = parsePropertyFilters(await searchParams);
  const [cities, projects, result] = await Promise.all([getCities(), getProjects(), searchProperties(filters)]);
  const base = localePath(locale, "/properties");
  const href = (overrides: Partial<PropertyFilters>) => `${base}${filtersToQuery(filters, { page: 1, ...overrides })}`;
  const sortHrefs = Object.fromEntries(SORTS.map((s) => [s, href({ sort: s })])) as Record<Sort, string>;
  const activeCount = activeFilterCount(filters);

  const city = cities.find((c) => c.slug === filters.city);
  const hood = city?.neighborhoods.find((n) => n.slug === filters.neighborhood);
  const project = projects.find((p) => p.slug === filters.project);
  const chips: { label: string; remove: Partial<PropertyFilters> }[] = [];
  if (city) chips.push({ label: pick(city, "name", locale), remove: { city: undefined, neighborhood: undefined } });
  if (hood) chips.push({ label: pick(hood, "name", locale), remove: { neighborhood: undefined } });
  if (filters.type) chips.push({ label: t.propertyTypes[filters.type], remove: { type: undefined } });
  if (filters.minPrice) chips.push({ label: `${t.common.from} ${formatPriceCompact(filters.minPrice, locale)}`, remove: { minPrice: undefined } });
  if (filters.maxPrice) chips.push({ label: `${t.common.to} ${formatPriceCompact(filters.maxPrice, locale)}`, remove: { maxPrice: undefined } });
  if (filters.minBedrooms) chips.push({ label: `${formatNumber(filters.minBedrooms, locale)}+ ${t.common.bedroomsShort}`, remove: { minBedrooms: undefined } });
  if (filters.minArea) chips.push({ label: `≥ ${formatArea(filters.minArea, locale)}`, remove: { minArea: undefined } });
  if (filters.method) chips.push({ label: t.purchaseMethods[filters.method], remove: { method: undefined } });
  if (filters.purpose) chips.push({ label: t.purposes[filters.purpose], remove: { purpose: undefined } });
  if (filters.availability) chips.push({ label: t.availability[filters.availability], remove: { availability: undefined } });
  if (filters.project) chips.push({ label: `${t.property.projectChip}: ${project ? pick(project, "name", locale) : filters.project}`, remove: { project: undefined } });

  const countLabel = result.total === 1 ? t.properties.resultsOne : t.properties.results(formatNumber(result.total, locale));

  return (
    <div className="grid gap-8 lg:grid-cols-[18.5rem_1fr] lg:gap-10">
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <FiltersPanel
          key={JSON.stringify(filters)}
          activeCount={activeCount}
          filters={filters}
          cities={cities.map((c) => ({
            slug: c.slug,
            name: pick(c, "name", locale),
            neighborhoods: c.neighborhoods.map((n) => ({ slug: n.slug, name: pick(n, "name", locale) })),
          }))}
        />
      </aside>
      <section aria-labelledby="results-count">
        <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between">
          <p id="results-count" className="text-lg" aria-live="polite">
            <span className="num font-medium text-ink">{countLabel}</span>
          </p>
          <SortSelect value={filters.sort} hrefs={sortHrefs} />
        </div>
        {chips.length > 0 ? (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label={t.properties.filters}>
            {chips.map((c) => (
              <li key={c.label}>
                <Link href={href(c.remove)} scroll={false} className="inline-flex items-center gap-1.5 bg-paper-2 px-3 py-1.5 text-sm text-ink-2 hover:bg-line">
                  <span className="num">{c.label}</span>
                  <X className="h-3.5 w-3.5" aria-label={t.common.reset} />
                </Link>
              </li>
            ))}
            <li>
              <Link href={base} scroll={false} className="inline-flex items-center px-2 py-1.5 text-sm text-burgundy underline underline-offset-4">
                {t.properties.clearFilters}
              </Link>
            </li>
          </ul>
        ) : null}

        {result.items.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 2xl:grid-cols-3">
            {result.items.map((p, i) => (
              <PropertyCard key={p.id} property={p} locale={locale} priority={i < 2} />
            ))}
          </div>
        ) : (
          <div className="mt-8 bg-ivory px-6 py-16 text-center ring-1 ring-line">
            <p className="text-xl text-ink">{t.properties.noResults}</p>
            <p className="mt-2 text-muted">{t.properties.noResultsHint}</p>
            <Link href={base} className={buttonClasses("outline", "md", "mt-6")}>
              {t.properties.clearFilters}
            </Link>
          </div>
        )}

        <Pagination
          page={result.page}
          totalPages={result.pageCount}
          hrefFor={(page) => `${base}${filtersToQuery(filters, { page })}`}
          locale={locale}
          label={t.properties.pagination}
          prevLabel={t.common.previous}
          nextLabel={t.common.next}
        />
      </section>
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[18.5rem_1fr] lg:gap-10" aria-busy="true">
      <div className="hidden h-[36rem] animate-pulse bg-paper-2 lg:block" />
      <div>
        <div className="h-10 w-48 animate-pulse bg-paper-2" />
        <div className="mt-8 grid gap-6 sm:grid-cols-2 2xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="aspect-[4/5] animate-pulse bg-paper-2" />
          ))}
        </div>
      </div>
    </div>
  );
}
