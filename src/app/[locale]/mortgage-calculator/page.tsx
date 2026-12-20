import type { Metadata } from "next";
import { Suspense } from "react";
import { getActiveBanks, getPropertyBySlug, getSiteSettings } from "@/lib/data/public";
import { getT } from "@/lib/i18n/server";
import { localePath, pick, type Locale } from "@/lib/i18n";
import { parseNumber } from "@/lib/format";
import { PageHeader } from "@/components/ui/section";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { MortgageCalculator } from "@/components/calculators/mortgage-calculator";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getT();
  return {
    title: t.mortgage.title,
    description: t.mortgage.intro,
    alternates: {
      canonical: localePath(locale, "/mortgage-calculator"),
      languages: { ar: "/mortgage-calculator", en: "/en/mortgage-calculator" },
    },
  };
}

export default async function MortgagePage({ searchParams }: PageProps<"/[locale]/mortgage-calculator">) {
  const { locale, t } = await getT();
  return (
    <>
      <PageHeader
        title={t.mortgage.title}
        intro={t.mortgage.intro}
        breadcrumbs={<Breadcrumbs locale={locale} items={[{ label: t.nav.home, href: localePath(locale, "/") }, { label: t.nav.mortgage }]} />}
      />
      <div className="container-site py-12 md:py-16">
        <Suspense fallback={<div className="h-[40rem] animate-pulse bg-paper-2" aria-busy="true" />}>
          <Calculator searchParams={searchParams} locale={locale} />
        </Suspense>
      </div>
    </>
  );
}

async function Calculator({
  searchParams,
  locale,
}: {
  searchParams: PageProps<"/[locale]/mortgage-calculator">["searchParams"];
  locale: Locale;
}) {
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const [settings, banks] = await Promise.all([getSiteSettings(), getActiveBanks()]);

  const slug = str("property");
  const property = slug && /^[a-z0-9-]{1,80}$/.test(slug) ? await getPropertyBySlug(slug) : null;
  const priceParam = parseNumber(str("price"));
  const price = property?.price ?? (priceParam != null && priceParam > 0 && priceParam < 1e11 ? priceParam : undefined);

  return (
    <MortgageCalculator
      settings={settings.calculator}
      initial={{
        price,
        propertyId: property?.id,
        propertyTitle: property ? pick(property, "title", locale) : undefined,
        propertySlug: property?.slug,
      }}
      banks={banks.map((b) => ({
        id: b.id,
        name: pick(b, "name", locale),
        logo: b.logo_url,
        rate: b.annual_rate,
        kind: b.rate_kind,
        structure: b.rate_structure,
        maxTerm: b.max_term_years,
        notes: pick(b, "notes", locale),
        sourceUrl: b.source_url,
        lastVerified: b.last_verified_at,
        demo: b.rate_status === "demo",
      }))}
    />
  );
}
