import type { Metadata } from "next";
import Link from "next/link";
import { getSiteSettings } from "@/lib/data/public";
import { getT } from "@/lib/i18n/server";
import { localePath, pick } from "@/lib/i18n";
import { formatNumber, normalizeDigits } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/section";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { SmartImage } from "@/components/site/smart-image";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getT();
  return {
    title: t.about.title,
    description: t.about.intro,
    alternates: { canonical: localePath(locale, "/about"), languages: { ar: "/about", en: "/en/about" } },
  };
}

export default async function AboutPage() {
  const { locale, t } = await getT();
  const { home, company } = await getSiteSettings();
  const statValue = (v: string) => {
    const n = Number(normalizeDigits(v).replace(/[^\d.]/g, ""));
    return /\d/.test(v) && Number.isFinite(n) ? formatNumber(n, locale) + (v.trim().endsWith("+") ? "+" : "") : v;
  };

  return (
    <>
      <PageHeader
        title={t.about.title}
        intro={t.about.intro}
        breadcrumbs={<Breadcrumbs locale={locale} items={[{ label: t.nav.home, href: localePath(locale, "/") }, { label: t.about.title }]} />}
      />

      <section className="container-site grid items-center gap-12 py-16 md:py-24 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="text-3xl leading-[1.25] md:text-[2.6rem]">{pick(home, "about_title", locale)}</h2>
          <p className="mt-6 text-[1.08rem] leading-[1.95] text-ink-2">{pick(home, "about_body", locale)}</p>
        </div>
        <div className="relative aspect-[5/4] overflow-hidden bg-paper-2">
          <SmartImage src={home.about_image} alt={pick(home, "about_title", locale)} fill preload sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
        </div>
      </section>

      {home.stats.length > 0 ? (
        <section className="bg-burgundy py-16 text-cream md:py-20" aria-labelledby="numbers">
          <div className="container-site">
            <div className="flex flex-wrap items-center gap-3">
              <h2 id="numbers" className="text-2xl text-cream md:text-3xl">{t.about.numbersTitle}</h2>
              {home.is_demo ? <Badge tone="light">{t.common.demo}</Badge> : null}
            </div>
            <dl className="mt-10 grid grid-cols-2 gap-px bg-cream/15 md:grid-cols-4">
              {home.stats.map((s) => (
                <div key={s.label_ar} className="flex flex-col bg-burgundy p-6 md:p-8">
                  <dt className="text-cream/70">{pick(s, "label", locale)}</dt>
                  <dd className="num order-first font-display text-5xl text-gold">{statValue(s.value)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      ) : null}

      <section className="container-site py-16 md:py-24" aria-labelledby="approach">
        <h2 id="approach" className="text-3xl md:text-[2.6rem]">{t.about.approachTitle}</h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-2 xl:grid-cols-4">
          {t.about.approach.map((step, i) => (
            <li key={step.title} className="border-t border-ink pt-6">
              <span className="num font-display text-sm text-gold-deep">{formatNumber(i + 1, locale).padStart(2, locale === "ar" ? "٠" : "0")}</span>
              <h3 className="mt-3 font-sans text-xl font-medium">{step.title}</h3>
              <p className="mt-3 leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {home.values.length > 0 ? (
        <section className="border-t border-line bg-paper-2/60 py-16 md:py-24" aria-labelledby="values">
          <div className="container-site grid gap-12 lg:grid-cols-[1fr_2fr]">
            <h2 id="values" className="text-3xl md:text-[2.6rem]">{t.about.valuesTitle}</h2>
            <ul className="grid gap-8 sm:grid-cols-3">
              {home.values.map((v) => (
                <li key={v.title_ar}>
                  <span className="block h-px w-10 bg-gold" aria-hidden />
                  <h3 className="mt-5 font-sans text-xl font-medium">{pick(v, "title", locale)}</h3>
                  <p className="mt-3 leading-relaxed text-muted">{pick(v, "body", locale)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {company.cr_number || company.fal_license ? (
        <section className="container-site py-12" aria-labelledby="licenses">
          <h2 id="licenses" className="text-2xl">{t.about.licenseTitle}</h2>
          <dl className="mt-6 flex flex-wrap gap-x-12 gap-y-4">
            {company.cr_number ? (
              <div>
                <dt className="text-sm text-muted">{t.about.cr}</dt>
                <dd className="num mt-1 text-lg">{company.cr_number}</dd>
              </div>
            ) : null}
            {company.fal_license ? (
              <div>
                <dt className="text-sm text-muted">{t.about.fal}</dt>
                <dd className="num mt-1 text-lg">{company.fal_license}</dd>
              </div>
            ) : null}
          </dl>
        </section>
      ) : null}

      <section className="container-site pb-20 pt-4">
        <div className="flex flex-col items-start gap-6 bg-ivory p-8 ring-1 ring-line md:flex-row md:items-center md:justify-between md:p-12">
          <div>
            <h2 className="text-2xl md:text-3xl">{t.home.consultTitle}</h2>
            <p className="mt-3 text-muted">{t.home.consultBody}</p>
          </div>
          <Link href={localePath(locale, "/contact#consultation")} className={buttonClasses("primary", "lg")}>
            {t.home.consultCta}
          </Link>
        </div>
      </section>
    </>
  );
}
