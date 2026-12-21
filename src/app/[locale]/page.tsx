import Link from "next/link";
import { ArrowLeft, ArrowRight, Calculator, Landmark } from "lucide-react";
import { getCities, getFeaturedProperties, getProjects, getServices, getSiteSettings } from "@/lib/data/public";
import { getT } from "@/lib/i18n/server";
import { localePath, pick } from "@/lib/i18n";
import { buttonClasses } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Section, SectionHeader } from "@/components/ui/section";
import { SmartImage } from "@/components/site/smart-image";
import { LogoMark } from "@/components/site/logo";
import { PropertyCard, locationLabel } from "@/components/site/property-card";
import { ProjectCard } from "@/components/site/project-card";
import { ServiceIcon } from "@/components/site/service-icon";
import { LeadForm } from "@/components/site/lead-form";
import { HeroSearch } from "@/components/home/hero-search";
import { formatNumber, formatPrice, normalizeDigits } from "@/lib/format";
import { cn } from "@/lib/cn";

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
  // Caption the hero photo only when it is the cover of a featured project, so the label never names the wrong building.
  // The hero photo belongs to a project when it is that project's cover or sits in its photo folder.
  const folderOf = (url: string) => url.slice(0, url.lastIndexOf("/") + 1);
  const heroProject = home.hero_image
    ? projects.find(
        (p) =>
          p.cover_image &&
          (p.cover_image === home.hero_image || folderOf(p.cover_image) === folderOf(home.hero_image))
      )
    : undefined;

  /** Stats are stored as display strings ("1,800"); localise digits on Arabic pages. */
  const statValue = (v: string) => {
    const n = Number(normalizeDigits(v).replace(/[^\d.]/g, ""));
    return Number.isFinite(n) && /\d/.test(v) ? formatNumber(n, locale) + (v.trim().endsWith("+") ? "+" : "") : v;
  };

  return (
    <>
      {/* Hero: light brand panel beside a framed photograph, with the search card floating over the seam.
          Burgundy is kept for the headline and actions so the first screen stays airy. */}
      <section className="relative isolate overflow-hidden bg-paper-2 text-ink">
        <div
          aria-hidden
          className="absolute inset-0 -z-20 bg-[radial-gradient(85%_80%_at_100%_0%,var(--color-cream)_0%,transparent_70%)] ltr:bg-[radial-gradient(85%_80%_at_0%_0%,var(--color-cream)_0%,transparent_70%)]"
        />
        <div aria-hidden className="absolute inset-0 -z-20 opacity-[0.1] [background-image:repeating-linear-gradient(90deg,var(--color-gold)_0_1px,transparent_1px_96px)]" />
        <LogoMark variant="mono" className="pointer-events-none absolute -bottom-40 -z-10 h-[46rem] text-burgundy/[0.035] ltr:-left-28 rtl:-right-28" />

        <div className="container-site grid gap-10 pb-32 pt-12 md:pb-36 md:pt-16 lg:min-h-[40rem] lg:grid-cols-[1.12fr_0.88fr] lg:gap-16 lg:pb-40 lg:pt-20">
          <div className="flex flex-col justify-center">
            <p className="eyebrow animate-fade-up">{t.hero.eyebrow}</p>
            <h1
              className={cn(
                "animate-fade-up delay-1 mt-6 font-bold text-burgundy",
                locale === "ar"
                  ? "text-[2.55rem] leading-[1.22] sm:text-[3.4rem] lg:text-[4rem] xl:text-[4.35rem]"
                  : "text-[2.3rem] leading-[1.15] sm:text-[3rem] lg:text-[3.35rem] xl:text-[3.6rem]",
              )}
            >
              {pick(home, "hero_title", locale)}
            </h1>
            <p className="animate-fade-up delay-2 mt-6 max-w-xl text-lg leading-[1.85] text-ink-2 md:text-[1.2rem]">
              {pick(home, "hero_subtitle", locale)}
            </p>
            <div className="animate-fade-up delay-3 mt-10 flex flex-wrap gap-3">
              <Link href={L("/properties")} className={buttonClasses("primary", "lg")}>
                {t.hero.browse}
                <Arrow className="h-4 w-4" aria-hidden />
              </Link>
              <Link href={L("/contact#consultation")} className={buttonClasses("outline", "lg")}>
                {t.nav.consult}
              </Link>
            </div>
          </div>

          <figure className="animate-unveil relative aspect-[4/3] overflow-hidden bg-paper-3 shadow-panel sm:aspect-[16/10] lg:aspect-auto lg:min-h-[34rem]">
            <SmartImage
              src={home.hero_image}
              alt={heroProject ? pick(heroProject, "name", locale) : ""}
              fill
              preload
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover object-[50%_30%]"
            />
            <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(47_9_16/0.55),transparent_45%)]" />
            <span aria-hidden className="pointer-events-none absolute inset-3 border border-gold/55 sm:inset-4" />
            {heroProject ? (
              <figcaption className="absolute inset-x-6 bottom-6 sm:inset-x-8 sm:bottom-8">
                <Link
                  href={L(`/projects/${heroProject.slug}`)}
                  className="group flex items-center justify-between gap-4 bg-cream/95 px-5 py-4 text-ink shadow-panel backdrop-blur-sm transition-colors hover:bg-cream"
                >
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-gold-deep">{t.hero.featuredLabel}</span>
                    <span className="mt-1 block truncate font-display text-lg font-bold text-burgundy">{pick(heroProject, "name", locale)}</span>
                    <span className="mt-0.5 block truncate text-sm text-muted">
                      {locationLabel(heroProject, locale)}
                      {heroProject.starting_price ? (
                        <>
                          {" · "}
                          {t.common.startingFrom} <span className="num text-ink">{formatPrice(heroProject.starting_price, locale)}</span>
                        </>
                      ) : null}
                    </span>
                  </span>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-burgundy text-cream transition-transform duration-300 group-hover:scale-105">
                    <Arrow className="h-4 w-4" aria-hidden />
                  </span>
                </Link>
              </figcaption>
            ) : null}
          </figure>
        </div>
      </section>
      <div className="container-site relative z-10 -mt-20 md:-mt-24">
        <h2 className="sr-only">{t.hero.searchTitle}</h2>
        <HeroSearch cities={cities.map((c) => ({ slug: c.slug, name: pick(c, "name", locale) }))} />
      </div>

      {/* Projects */}
      {leadProject ? (
        <Section>
          <SectionHeader
            eyebrow={t.home.projectsEyebrow}
            title={t.home.projectsTitle}
            intro={t.home.projectsIntro}
            action={
              <Link href={L("/projects")} className="link-underline inline-flex items-center gap-2 text-burgundy">
                {t.home.allProjects}
                <Arrow className="h-4 w-4" aria-hidden />
              </Link>
            }
          />
          <div className="reveal">
            <ProjectCard project={leadProject} locale={locale} layout="wide" />
          </div>
          {otherProjects.length > 0 ? (
            <div className="reveal-children mt-6 grid gap-6 md:grid-cols-2">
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
            eyebrow={t.home.propertiesEyebrow}
            title={t.home.propertiesTitle}
            intro={t.home.propertiesIntro}
            action={
              <Link href={L("/properties")} className={buttonClasses("outline")}>
                {t.home.allProperties}
              </Link>
            }
          />
          <div
            className={cn(
              "reveal-children grid gap-6 sm:grid-cols-2",
              // Keep rows full: 4 (or 2) listings sit four to a row, 3/5/6 sit three to a row.
              properties.length % 2 === 0 && properties.length <= 4 ? "xl:grid-cols-4" : "xl:grid-cols-3",
            )}
          >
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
            <div className="reveal lg:sticky lg:top-32 lg:self-start">
              <p className="eyebrow mb-4">{t.home.servicesEyebrow}</p>
              <h2 className="text-3xl leading-[1.25] md:text-[2.6rem]">{t.home.servicesTitle}</h2>
              <p className="mt-5 text-[1.05rem] leading-relaxed text-muted">{t.home.servicesIntro}</p>
              <Link href={L("/services")} className={buttonClasses("primary", "md", "mt-8")}>
                {t.nav.services}
              </Link>
            </div>
            <ul className="reveal-children border-t border-line">
              {services.map((s, i) => (
                <li key={s.id} className="border-b border-line">
                  <Link href={L(`/services/${s.slug}`)} className="group grid grid-cols-[auto_1fr_auto] items-start gap-5 py-7 md:gap-8">
                    <span className="num pt-1 font-display text-sm text-gold-deep">{formatNumber(i + 1, locale).padStart(2, locale === "ar" ? "٠" : "0")}</span>
                    <span>
                      <span className="flex items-center gap-3">
                        <ServiceIcon name={s.icon} className="h-5 w-5 text-burgundy" />
                        <span className="text-xl font-medium text-ink transition-colors group-hover:text-burgundy">{pick(s, "title", locale)}</span>
                      </span>
                      <span className="mt-2 block leading-relaxed text-muted">{pick(s, "summary", locale)}</span>
                    </span>
                    <Arrow className="mt-1.5 h-5 w-5 text-line-strong transition-[color,transform] duration-300 group-hover:text-gold-deep ltr:group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      ) : null}

      {/* Financial tools */}
      <section className="relative isolate overflow-hidden bg-burgundy py-16 text-cream md:py-24">
        <div aria-hidden className="absolute inset-0 -z-10 opacity-[0.05] [background-image:repeating-linear-gradient(90deg,var(--color-gold)_0_1px,transparent_1px_96px)]" />
        <LogoMark variant="mono" className="pointer-events-none absolute -top-24 -z-10 h-[34rem] text-cream/[0.035] ltr:-left-20 rtl:-right-20" />
        <div className="container-site">
          <div className="reveal max-w-2xl">
            <p className="eyebrow on-dark mb-4">{t.home.toolsEyebrow}</p>
            <h2 className="text-3xl text-cream md:text-[2.6rem]">{t.home.toolsTitle}</h2>
            <p className="mt-4 text-[1.05rem] leading-relaxed text-cream/75">{t.home.toolsIntro}</p>
          </div>
          <div className="reveal-children mt-12 grid gap-5 md:grid-cols-2">
            {[
              { href: "/roi-calculator", icon: Calculator, title: t.home.roiCardTitle, body: t.home.roiCardBody, cta: t.home.roiCardCta },
              { href: "/mortgage-calculator", icon: Landmark, title: t.home.mortgageCardTitle, body: t.home.mortgageCardBody, cta: t.home.mortgageCardCta },
            ].map((tool, i) => (
              <Link
                key={tool.href}
                href={L(tool.href)}
                className="group relative flex flex-col overflow-hidden border border-cream/12 bg-cream/[0.03] p-8 transition-[background-color,border-color] duration-500 hover:border-gold/45 hover:bg-cream/[0.06] md:p-11"
              >
                <span aria-hidden className="absolute inset-x-0 top-0 h-px origin-[var(--rk-origin)] scale-x-0 bg-gold transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [--rk-origin:right] group-hover:scale-x-100 ltr:[--rk-origin:left]" />
                <span className="flex items-start justify-between gap-6">
                  <span className="flex h-14 w-14 items-center justify-center border border-gold/40 text-gold">
                    <tool.icon className="h-6 w-6" strokeWidth={1.4} aria-hidden />
                  </span>
                  <span className="num font-display text-sm text-cream/35">{formatNumber(i + 1, locale).padStart(2, locale === "ar" ? "٠" : "0")}</span>
                </span>
                <h3 className="mt-8 text-2xl text-cream md:text-[1.9rem]">{tool.title}</h3>
                <p className="mt-4 max-w-md leading-relaxed text-cream/72">{tool.body}</p>
                <span className="mt-10 inline-flex items-center gap-2 font-medium text-gold">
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
          <div className="reveal relative">
            <span aria-hidden className="absolute -bottom-4 -end-4 hidden h-full w-full border border-gold/60 sm:block" />
            <div className="relative aspect-[4/5] overflow-hidden bg-paper-2 sm:aspect-[5/4] lg:aspect-[4/5]">
              <SmartImage src={home.about_image} alt={pick(home, "about_title", locale)} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
            </div>
          </div>
          <div className="reveal">
            <p className="eyebrow mb-4">{t.home.aboutEyebrow}</p>
            <h2 className="text-3xl leading-[1.25] md:text-[2.6rem]">{pick(home, "about_title", locale)}</h2>
            <p className="mt-6 text-[1.08rem] leading-[1.95] text-ink-2">{pick(home, "about_body", locale)}</p>
            {home.stats.length > 0 ? (
              <div className="mt-10">
                <dl className="grid grid-cols-2 gap-x-8 gap-y-8 border-t border-line pt-8 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                  {home.stats.map((s) => (
                    <div key={s.label_ar} className="flex flex-col">
                      <dt className="text-sm text-muted">{pick(s, "label", locale)}</dt>
                      <dd className="num order-first mt-1 font-display text-4xl text-burgundy">{statValue(s.value)}</dd>
                    </div>
                  ))}
                </dl>
                {home.is_demo ? (
                  <p className="mt-4">
                    <Badge tone="gold">{t.common.demo}</Badge>
                  </p>
                ) : null}
              </div>
            ) : null}
            {home.values.length > 0 ? (
              <ul className="mt-10 space-y-5">
                {home.values.map((v) => (
                  <li key={v.title_ar} className="flex gap-4">
                    <span className="mt-2.5 h-px w-6 shrink-0 bg-gold" aria-hidden />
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
          <div className="reveal">
            <p className="eyebrow mb-4">{t.home.consultEyebrow}</p>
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
