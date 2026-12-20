import type { Metadata } from "next";
import { Suspense } from "react";
import { getActiveBanks, getPropertyBySlug, getSiteSettings } from "@/lib/data/public";
import { getT } from "@/lib/i18n/server";
import { localePath, pick, type Locale } from "@/lib/i18n";
import { parseNumber } from "@/lib/format";
import { PageHeader } from "@/components/ui/section";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { RoiCalculator } from "@/components/calculators/roi-calculator";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getT();
  return {
    title: t.roi.title,
    description: t.roi.intro,
    alternates: { canonical: localePath(locale, "/roi-calculator"), languages: { ar: "/roi-calculator", en: "/en/roi-calculator" } },
  };
}

export default async function RoiPage({ searchParams }: PageProps<"/[locale]/roi-calculator">) {
  const { locale, t } = await getT();
  return (
    <>
      <PageHeader
        title={t.roi.title}
        intro={t.roi.intro}
        breadcrumbs={<Breadcrumbs locale={locale} items={[{ label: t.nav.home, href: localePath(locale, "/") }, { label: t.nav.roi }]} />}
      />
      <div className="container-site py-12 md:py-16">
        <Suspense fallback={<div className="h-[40rem] animate-pulse bg-paper-2" aria-busy="true" />}>
          <Calculator searchParams={searchParams} locale={locale} />
        </Suspense>
      </div>
    </>
  );
}

async function Calculator({ searchParams, locale }: { searchParams: PageProps<"/[locale]/roi-calculator">["searchParams"]; locale: Locale }) {
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const [settings, banks] = await Promise.all([getSiteSettings(), getActiveBanks()]);
  const c = settings.calculator;

  const slug = str("property");
  const property = slug && /^[a-z0-9-]{1,80}$/.test(slug) ? await getPropertyBySlug(slug) : null;
  const price = property?.price ?? positive(str("price"));
  const rent = property?.expected_annual_rent ?? positive(str("rent"));
  const costPercent = c.rett_percent + c.brokerage_percent * (1 + c.vat_on_brokerage_percent / 100);

  return (
    <RoiCalculator
      initial={{ price, rent: rent ?? undefined, propertyTitle: property ? pick(property, "title", locale) : undefined, propertySlug: property?.slug }}
      costPercent={Math.round(costPercent * 1000) / 1000}
      defaultTerm={Math.min(c.default_term_years, c.max_term_years)}
      maxTerm={c.max_term_years}
      banks={banks
        .filter((b) => b.annual_rate != null)
        .map((b) => ({ id: b.id, name: pick(b, "name", locale), rate: b.annual_rate as number, kind: b.rate_kind, demo: b.rate_status === "demo" }))}
    />
  );
}

function positive(v: string | undefined): number | undefined {
  const n = parseNumber(v);
  return n != null && n > 0 && n < 1e11 ? n : undefined;
}
