import Link from "next/link";
import { ArrowLeft, ArrowRight, Calculator, Landmark } from "lucide-react";
import { getCities, getFeaturedProperties, getProjects, getServices, getSiteSettings } from "@/lib/data/public";
import { getT } from "@/lib/i18n/server";
import { localePath, pick } from "@/lib/i18n";
import { buttonClasses } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Section, SectionHeader } from "@/components/ui/section";
import { SmartImage } from "@/components/site/smart-image";
import { PropertyCard } from "@/components/site/property-card";
import { ProjectCard } from "@/components/site/project-card";
import { ServiceIcon } from "@/components/site/service-icon";
import { LeadForm } from "@/components/site/lead-form";
import { HeroSearch } from "@/components/home/hero-search";
import { formatNumber } from "@/lib/format";
import { normalizeDigits } from "@/lib/format";

export default async function HomePage() {
  const { locale, t } = await getT();
  const L = (p: string) => localePath(locale, p);
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;

  const [settings, cities, projects, properties, services] = await Promise.all([
    getSiteSettings(),
    getCities(),
    getProjects({ featuredOnly: true, limit: 3 }),
    getFeaturedProperties(6),
    getServices(),
  ]);
  const { home } = settings;
  const [leadProject, ...otherProjects] = projects;

  /** Stats are stored as display strings ("1,800"); localise digits on Arabic pages. */
  const statValue = (v: string) => {
    const n = Number(normalizeDigits(v).replace(/[^\d.]/g, ""));
    return Number.isFinite(n) && /\d/.test(v) ? formatNumber(n, locale) + (v.trim().endsWith("+") ? "+" : "") : v;
  };

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-forest text-ivory">
        <div className="absolute inset-0 -z-10">
          <SmartImage
            src={home.hero_image}
            alt=""
            fill
            preload
            fallbackTone="dark"
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[linear-gradient(to_left,rgb(15_26_22/0.82),rgb(15_26_22/0.45)_55%,rgb(15_26_22/0.2))] ltr:bg-[linear-gradient(to_right,rgb(15_26_22/0.82),rgb(15_26_22/0.45)_55%,rgb(15_26_22/0.2))]" />
        </div>
        <div className="container-site flex min-h-[38rem] flex-col justify-end pb-40 pt-28 md:min-h-[44rem] md:pb-44 lg:pb-36">
          <div className="max-w-3xl animate-fade-up">
            <h1 className="text-[2.6rem] leading-[1.15] text-ivory sm:text-6xl lg:text-[4.4rem]">{pick(home, "hero_title", locale)}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ivory/85 md:text-xl">{pick(home, "hero_subtitle", locale)}</p>
          </div>
        </div>
      </section>
      <div className="container-site relative z-10 -mt-28 md:-mt-24">
        <h2 className="sr-only">{t.hero.searchTitle}</h2>
        <HeroSearch cities={cities.map((c) => ({ slug: c.slug, name: pick(c, "name", locale) }))} />
      </div>

      {/* Projects */}
      {leadProject ? (
        <Section>
          <SectionHeader
            title={t.home.projectsTitle}
            intro={t.home.projectsIntro}
            action={
              <Link href={L("/projects")} className="link-underline inline-flex items-center gap-2 text-forest">
                {t.home.allProjects}
                <Arrow className="h-4 w-4" aria-hidden />
              </Link>
            }
          />
          <ProjectCard project={leadProject} locale={locale} layout="wide" />
          {otherProjects.length > 0 ? (
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {otherProjects.map((p) => (
                <ProjectCard key={p.id} project={p} locale={locale} />
              ))}
            </div>
          ) : null}
        </Section>
      ) : null}

      {/* Properties */}
      {properties.length > 0 ? (
        <Section className="border-t border-line bg-paper-2/50">
          <SectionHeader
            title={t.home.propertiesTitle}
            intro={t.home.propertiesIntro}
            action={
              <Link href={L("/properties")} className={buttonClasses("outline")}>
                {t.home.allProperties}
              </Link>
            }
          />
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {properties.map((p) => (
              <PropertyCard key={p.id} property={p} locale={locale} />
            ))}
          </div>
        </Section>
      ) : null}

      {/* Services */}
      {services.length > 0 ? (
        <Section>
          <div className="grid gap-12 lg:grid-cols-[1fr_1.7fr] lg:gap-20">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <h2 className="text-3xl leading-[1.25] md:text-[2.6rem]">{t.home.servicesTitle}</h2>
              <p className="mt-5 text-[1.05rem] leading-relaxed text-muted">{t.home.servicesIntro}</p>
              <Link href={L("/services")} className={buttonClasses("primary", "md", "mt-8")}>
                {t.nav.services}
              </Link>
            </div>
            <ul className="border-t border-line">
              {services.map((s, i) => (
                <li key={s.id} className="border-b border-line">
                  <Link href={L(`/services/${s.slug}`)} className="group grid grid-cols-[auto_1fr_auto] items-start gap-5 py-7 md:gap-8">
                    <span className="num pt-1 font-display text-sm text-bronze">{formatNumber(i + 1, locale).padStart(2, locale === "ar" ? "٠" : "0")}</span>
                    <span>
                      <span className="flex items-center gap-3">
                        <ServiceIcon name={s.icon} className="h-5 w-5 text-forest" />
                        <span className="text-xl font-medium text-ink transition-colors group-hover:text-forest">{pick(s, "title", locale)}</span>
                      </span>
                      <span className="mt-2 block leading-relaxed text-muted">{pick(s, "summary", locale)}</span>
                    </span>
                    <Arrow className="mt-1.5 h-5 w-5 text-line-strong transition-[color,transform] duration-300 group-hover:text-bronze ltr:group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      ) : null}

      {/* Financial tools */}
      <section className="bg-forest py-16 text-ivory md:py-24">
        <div className="container-site">
          <div className="max-w-2xl">
            <h2 className="text-3xl text-ivory md:text-[2.6rem]">{t.home.toolsTitle}</h2>
            <p className="mt-4 text-[1.05rem] leading-relaxed text-ivory/75">{t.home.toolsIntro}</p>
          </div>
          <div className="mt-12 grid gap-px bg-ivory/15 md:grid-cols-2">
            {[
              { href: "/roi-calculator", icon: Calculator, title: t.home.roiCardTitle, body: t.home.roiCardBody, cta: t.home.roiCardCta },
              { href: "/mortgage-calculator", icon: Landmark, title: t.home.mortgageCardTitle, body: t.home.mortgageCardBody, cta: t.home.mortgageCardCta },
            ].map((tool) => (
              <Link key={tool.href} href={L(tool.href)} className="group flex flex-col bg-forest p-8 transition-colors hover:bg-forest-2 md:p-12">
                <tool.icon className="h-8 w-8 text-champagne" strokeWidth={1.3} aria-hidden />
                <h3 className="mt-8 text-2xl text-ivory md:text-3xl">{tool.title}</h3>
                <p className="mt-4 max-w-md leading-relaxed text-ivory/75">{tool.body}</p>
                <span className="mt-10 inline-flex items-center gap-2 font-medium text-champagne">
                  {tool.cta}
                  <Arrow className="h-4 w-4 transition-transform duration-300 ltr:group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <Section>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="relative aspect-[4/5] overflow-hidden bg-paper-2 sm:aspect-[5/4] lg:aspect-[4/5]">
            <SmartImage src={home.about_image} alt={pick(home, "about_title", locale)} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
          </div>
          <div>
            <h2 className="text-3xl leading-[1.25] md:text-[2.6rem]">{pick(home, "about_title", locale)}</h2>
            <p className="mt-6 text-[1.08rem] leading-[1.95] text-ink-2">{pick(home, "about_body", locale)}</p>
            {home.stats.length > 0 ? (
              <div className="mt-10">
                <dl className="grid grid-cols-2 gap-x-8 gap-y-8 border-t border-line pt-8 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                  {home.stats.map((s) => (
                    <div key={s.label_ar} className="flex flex-col">
                      <dt className="text-sm text-muted">{pick(s, "label", locale)}</dt>
                      <dd className="num order-first mt-1 font-display text-4xl text-forest">{statValue(s.value)}</dd>
                    </div>
                  ))}
                </dl>
                {home.is_demo ? (
                  <p className="mt-4">
                    <Badge tone="bronze">{t.common.demo}</Badge>
                  </p>
                ) : null}
              </div>
            ) : null}
            {home.values.length > 0 ? (
              <ul className="mt-10 space-y-5">
                {home.values.map((v) => (
                  <li key={v.title_ar} className="flex gap-4">
                    <span className="mt-2.5 h-px w-6 shrink-0 bg-bronze" aria-hidden />
                    <p className="leading-relaxed">
                      <strong className="font-medium text-ink">{pick(v, "title", locale)}.</strong>{" "}
                      <span className="text-muted">{pick(v, "body", locale)}</span>
                    </p>
                  </li>
                ))}
              </ul>
            ) : null}
            <Link href={L("/about")} className={buttonClasses("outline", "md", "mt-10")}>
              {t.home.aboutCta}
            </Link>
          </div>
        </div>
      </Section>

      {/* Consultation */}
      <section id="consultation" className="scroll-mt-24 border-t border-line bg-paper-2/60 py-16 md:py-24">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div>
            <h2 className="text-3xl leading-[1.25] md:text-[2.6rem]">{t.home.consultTitle}</h2>
            <p className="mt-5 text-[1.05rem] leading-relaxed text-muted">{t.home.consultBody}</p>
          </div>
          <LeadForm
            type="general"
            source="home:consultation"
            typeChoices={["general", "property", "investment", "financing", "service"]}
            submitLabel={t.home.consultCta}
          />
        </div>
      </section>
    </>
  );
}
