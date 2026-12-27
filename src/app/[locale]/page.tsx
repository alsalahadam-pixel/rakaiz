import Link from "next/link";
import { ArrowLeft, ArrowRight, Calculator, Landmark } from "lucide-react";
import { getCities, getFeaturedProperties, getProjects, getServices, getSiteSettings } from "@/lib/data/public";
import { getT } from "@/lib/i18n/server";
import { localePath, pick } from "@/lib/i18n";
import { buttonClasses } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Section, SectionHeader } from "@/components/ui/section";
import { SmartImage } from "@/components/site/smart-image";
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
    getFeaturedProperties(12),
    getServices(),
  ]);
  const { home } = settings;
  // One unit per project first, so the row shows the range instead of four near-identical flats.
  const seen = new Set<string>();
  const lead = properties.filter((p) => {
    if (!p.project_slug) return true;
    if (seen.has(p.project_slug)) return false;
    seen.add(p.project_slug);
    return true;
  });
  const showcase = [...lead, ...properties.filter((p) => !lead.includes(p))].slice(0, lead.length > 3 ? 6 : 3);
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
      {/* Hero: copy on the reading side, the photograph running to the edge of the screen. */}
      <section className="relative bg-paper-2 lg:min-h-[min(46rem,calc(100svh-5rem))]">
        <div className="container-site lg:grid lg:min-h-[inherit] lg:grid-cols-2">
          <div className="flex flex-col justify-center pb-9 pt-10 md:pt-14 lg:pb-32 lg:pe-14 lg:pt-16">
            <h1
              className={cn(
                "animate-fade-up font-bold text-burgundy",
                locale === "ar"
                  ? "text-[2.5rem] leading-[1.25] sm:text-[3.2rem] lg:text-[3.6rem] xl:text-[4.1rem]"
                  : "text-[2.3rem] leading-[1.12] sm:text-[3rem] lg:text-[3.2rem] xl:text-[3.7rem]",
              )}
            >
              {pick(home, "hero_title", locale)}
            </h1>
            <p className="animate-fade-up delay-1 mt-5 max-w-lg text-[1.08rem] leading-[1.85] text-ink-2 md:mt-6 md:text-[1.18rem]">
              {pick(home, "hero_subtitle", locale)}
            </p>
            <div className="animate-fade-up delay-2 mt-7 flex flex-wrap gap-3 md:mt-9">
              <Link href={L("/properties")} className={buttonClasses("primary", "lg")}>
                {t.hero.browse}
                <Arrow className="h-4 w-4" aria-hidden />
              </Link>
              <Link href={L("/contact#consultation")} className={buttonClasses("outline", "lg")}>
                {t.nav.consult}
              </Link>
            </div>
          </div>
        </div>
        <figure className="relative aspect-[4/5] overflow-hidden bg-paper-3 sm:aspect-[16/11] lg:absolute lg:inset-y-0 lg:end-0 lg:aspect-auto lg:w-1/2">
          <SmartImage
            src={home.hero_image}
            alt={heroProject ? pick(heroProject, "name", locale) : ""}
            fill
            preload
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="animate-fade object-cover object-[50%_34%]"
          />
          {heroProject ? (
            <figcaption className="absolute inset-x-0 bottom-0 bg-[linear-gradient(to_top,rgb(20_10_8/0.78),rgb(20_10_8/0.35)_60%,transparent)] px-5 pb-24 pt-24 text-cream sm:px-8 lg:px-10 lg:pb-20">
              <Link href={L(`/projects/${heroProject.slug}`)} className="group inline-flex flex-col">
                <span className="inline-flex items-center gap-2.5 font-display text-2xl font-bold">
                  {pick(heroProject, "name", locale)}
                  <Arrow className="h-5 w-5 transition-transform duration-300 ltr:group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden />
                </span>
                <span className="mt-1 text-[0.98rem] text-cream/85">
                  {locationLabel(heroProject, locale)}
                  {heroProject.starting_price ? (
                    <>
                      {" · "}
                      {t.common.startingFrom} <span className="num">{formatPrice(heroProject.starting_price, locale)}</span>
                    </>
                  ) : null}
                </span>
              </Link>
            </figcaption>
          ) : null}
        </figure>
      </section>
      <div className="container-site relative z-10 -mt-14 lg:-mt-12">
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
      {showcase.length > 0 ? (
        <Section className="bg-paper-2">
          <SectionHeader
            title={t.home.propertiesTitle}
            intro={t.home.propertiesIntro}
            action={
              <Link href={L("/properties")} className={buttonClasses("outline")}>
                {t.home.allProperties}
              </Link>
            }
          />
          <div className="card-rail sm:grid-cols-2 xl:grid-cols-3">
            {showcase.map((p) => (
              <PropertyCard key={p.id} property={p} locale={locale} />
            ))}
          </div>
        </Section>
      ) : null}

      {/* Services */}
      {services.length > 0 ? (
        <Section>
          <SectionHeader
            title={t.home.servicesTitle}
            intro={t.home.servicesIntro}
            action={
              <Link href={L("/services")} className="link-underline inline-flex items-center gap-2 text-burgundy">
                {t.common.viewAll}
                <Arrow className="h-4 w-4" aria-hidden />
              </Link>
            }
          />
          <ul className="grid border-t border-line md:grid-cols-2 md:gap-x-14 xl:gap-x-20">
            {services.map((s) => (
              <li key={s.id} className="border-b border-line">
                <Link href={L(`/services/${s.slug}`)} className="group flex h-full items-start gap-5 py-5 md:py-7">
                  <ServiceIcon name={s.icon} className="mt-1 h-6 w-6 shrink-0 text-gold-deep" />
                  <span className="flex-1">
                    <span className="block text-[1.12rem] font-medium text-ink transition-colors group-hover:text-burgundy md:text-xl">{pick(s, "title", locale)}</span>
                    <span className="mt-1.5 hidden leading-relaxed text-muted md:block">{pick(s, "summary", locale)}</span>
                  </span>
                  <Arrow className="mt-1.5 h-5 w-5 shrink-0 text-line-strong transition-[color,transform] duration-300 group-hover:text-burgundy ltr:group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {/* Financial tools */}
      <Section className="bg-paper-2">
        <SectionHeader title={t.home.toolsTitle} intro={t.home.toolsIntro} />
        <div className="grid gap-4 md:grid-cols-2 md:gap-6">
          {[
            { href: "/roi-calculator", icon: Calculator, title: t.home.roiCardTitle, body: t.home.roiCardBody, cta: t.home.roiCardCta },
            { href: "/mortgage-calculator", icon: Landmark, title: t.home.mortgageCardTitle, body: t.home.mortgageCardBody, cta: t.home.mortgageCardCta },
          ].map((tool) => (
            <Link key={tool.href} href={L(tool.href)} className="card-lift group flex flex-col bg-ivory p-6 md:p-10">
              <tool.icon className="h-8 w-8 text-gold-deep" strokeWidth={1.3} aria-hidden />
              <h3 className="mt-5 text-[1.4rem] md:mt-8 md:text-[1.7rem]">{tool.title}</h3>
              <p className="mt-3 max-w-md leading-relaxed text-muted">{tool.body}</p>
              <span className="mt-6 inline-flex items-center gap-2 font-medium text-burgundy md:mt-auto md:pt-9">
                {tool.cta}
                <Arrow className="h-4 w-4 transition-transform duration-300 ltr:group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </Section>

      {/* About */}
      <Section>
        <div className="grid items-center gap-9 lg:grid-cols-2 lg:gap-20">
          <div className="reveal relative">
            <span aria-hidden className="absolute -bottom-4 -end-4 hidden h-full w-full border border-gold/60 sm:block" />
            <div className="relative aspect-[4/5] overflow-hidden bg-paper-2 sm:aspect-[5/4] lg:aspect-[4/5]">
              <SmartImage src={home.about_image} alt={pick(home, "about_title", locale)} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
            </div>
          </div>
          <div className="reveal">
            <h2 className="text-[1.8rem] leading-[1.25] md:text-[2.4rem]">{pick(home, "about_title", locale)}</h2>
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
      <section id="consultation" className="scroll-mt-24 bg-paper-2 py-14 md:py-24">
        <div className="container-site grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div className="flex flex-col">
            <h2 className="text-[1.8rem] leading-[1.25] md:text-[2.4rem]">{t.home.consultTitle}</h2>
            <p className="mt-4 text-[1.05rem] leading-relaxed text-muted">{t.home.consultBody}</p>
            {leadProject?.cover_image ? (
              <div className="relative mt-10 hidden min-h-64 flex-1 overflow-hidden bg-paper-3 lg:block">
                <SmartImage src={leadProject.cover_image} alt={pick(leadProject, "name", locale)} fill sizes="40vw" className="object-cover" />
              </div>
            ) : null}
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
