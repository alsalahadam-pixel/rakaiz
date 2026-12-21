import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Check } from "lucide-react";
import { getPublishedServiceSlugs, getServiceBySlug, getServices } from "@/lib/data/public";
import { getT } from "@/lib/i18n/server";
import { localePath, pick, pickList } from "@/lib/i18n";
import { buttonClasses } from "@/components/ui/button";
import { BrandBackdrop } from "@/components/ui/section";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { ServiceIcon } from "@/components/site/service-icon";
import { SmartImage } from "@/components/site/smart-image";
import { LeadForm } from "@/components/site/lead-form";

export async function generateStaticParams() {
  const slugs = await getPublishedServiceSlugs();
  return slugs.length ? slugs.map((s) => ({ slug: s.slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: PageProps<"/[locale]/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { locale } = await getT();
  const s = await getServiceBySlug(slug);
  if (!s) notFound();
  return {
    title: pick(s, "title", locale),
    description: pick(s, "summary", locale),
    alternates: { canonical: localePath(locale, `/services/${slug}`), languages: { ar: `/services/${slug}`, en: `/en/services/${slug}` } },
  };
}

export default function ServicePage(props: PageProps<"/[locale]/services/[slug]">) {
  return (
    <Suspense fallback={<div className="h-[60vh] animate-pulse bg-paper-2" aria-busy="true" />}>
      <ServiceDetails params={props.params} />
    </Suspense>
  );
}

async function ServiceDetails({ params }: { params: PageProps<"/[locale]/services/[slug]">["params"] }) {
  const { slug } = await params;
  const { locale, t } = await getT();
  const [s, all] = await Promise.all([getServiceBySlug(slug), getServices()]);
  if (!s) notFound();
  const L = (path: string) => localePath(locale, path);
  const title = pick(s, "title", locale);
  const highlights = pickList(s, "highlights", locale);
  const others = all.filter((o) => o.id !== s.id);

  return (
    <article>
      <header className="on-dark relative isolate overflow-hidden bg-burgundy text-cream">
        <BrandBackdrop />
        <div className="container-site grid gap-10 pb-12 pt-9 md:pb-16 md:pt-12 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-16">
          <div className="animate-fade-up">
            <Breadcrumbs locale={locale} items={[{ label: t.nav.home, href: L("/") }, { label: t.services.title, href: L("/services") }, { label: title }]} />
            <span className="mt-10 flex h-16 w-16 items-center justify-center border border-gold/45 text-gold">
              <ServiceIcon name={s.icon} className="h-7 w-7" />
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-[1.2] text-cream md:text-[3.1rem]">{title}</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-cream/75">{pick(s, "summary", locale)}</p>
            <a href="#service-request" className={buttonClasses("accent", "lg", "mt-9")}>
              {t.services.request}
            </a>
          </div>
          <figure className="animate-unveil relative aspect-[4/3] overflow-hidden bg-burgundy-3">
            <SmartImage src={s.image_url ?? ""} alt={title} fill preload fallbackTone="dark" sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
            <span aria-hidden className="pointer-events-none absolute inset-3 border border-gold/50 sm:inset-4" />
          </figure>
        </div>
      </header>

      <div className="container-site grid gap-14 py-14 md:py-20 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
        <div className="prose-rk whitespace-pre-line text-[1.08rem]">{pick(s, "body", locale)}</div>
        {highlights.length > 0 ? (
          <section aria-labelledby="service-highlights" className="lg:border-s lg:border-line lg:ps-10">
            <h2 id="service-highlights" className="text-2xl">{t.services.whatYouGet}</h2>
            <ul className="mt-6 space-y-4">
              {highlights.map((h) => (
                <li key={h} className="flex items-start gap-3 text-ink-2">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-gold-deep" aria-hidden />
                  {h}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      <section id="service-request" className="scroll-mt-24 border-t border-line bg-paper-2/60 py-16 md:py-20">
        <div className="container-site grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div>
            <h2 className="text-3xl">{t.services.requestTitle}</h2>
            <p className="mt-3 text-lg text-burgundy">{title}</p>
          </div>
          <LeadForm type="service" source={`service:${s.slug}`} hidden={{ service_id: s.id, details: { service: s.slug } }} submitLabel={t.services.request} />
        </div>
      </section>

      {others.length > 0 ? (
        <section className="py-16 md:py-20" aria-labelledby="other-services">
          <div className="container-site">
            <h2 id="other-services" className="text-2xl">{t.services.other}</h2>
            <ul className="mt-8 grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
              {others.map((o) => (
                <li key={o.id} className="border-b border-line">
                  <Link href={L(`/services/${o.slug}`)} className="group flex items-center gap-4 py-5 pe-4">
                    <ServiceIcon name={o.icon} className="h-5 w-5 shrink-0 text-gold-deep" />
                    <span className="text-ink group-hover:text-burgundy">{pick(o, "title", locale)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </article>
  );
}
