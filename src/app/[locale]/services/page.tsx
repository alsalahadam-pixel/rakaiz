import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getServices } from "@/lib/data/public";
import { getT } from "@/lib/i18n/server";
import { localePath, pick } from "@/lib/i18n";
import { PageHeader } from "@/components/ui/section";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { ServiceIcon } from "@/components/site/service-icon";
import { SmartImage } from "@/components/site/smart-image";
import { LeadForm } from "@/components/site/lead-form";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getT();
  return {
    title: t.services.title,
    description: t.services.intro,
    alternates: { canonical: localePath(locale, "/services"), languages: { ar: "/services", en: "/en/services" } },
  };
}

export default async function ServicesPage() {
  const { locale, t } = await getT();
  const services = await getServices();
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;

  return (
    <>
      <PageHeader
        title={t.services.title}
        intro={t.services.intro}
        breadcrumbs={<Breadcrumbs locale={locale} items={[{ label: t.nav.home, href: localePath(locale, "/") }, { label: t.services.title }]} />}
      />
      <section className="container-site py-14 md:py-20">
        {services.length === 0 ? (
          <p className="bg-ivory px-6 py-16 text-center text-muted ring-1 ring-line">{t.services.empty}</p>
        ) : (
          <ul className="grid gap-x-8 gap-y-14 md:grid-cols-2 xl:grid-cols-3">
            {services.map((s, i) => (
              <li key={s.id}>
                <Link href={localePath(locale, `/services/${s.slug}`)} className="group block">
                  <div className="relative aspect-[3/2] overflow-hidden bg-paper-2">
                    <SmartImage src={s.image_url ?? ""} alt="" fill preload={i < 3} sizes="(min-width: 1280px) 30vw, (min-width: 768px) 50vw, 100vw" className="img-zoom object-cover" />
                  </div>
                  <div className="mt-6 flex items-center gap-3">
                    <ServiceIcon name={s.icon} className="h-6 w-6 text-gold-deep" />
                    <h2 className="font-sans text-xl font-medium text-ink transition-colors group-hover:text-burgundy">{pick(s, "title", locale)}</h2>
                  </div>
                  <p className="mt-3 leading-relaxed text-muted">{pick(s, "summary", locale)}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-burgundy">
                    {t.common.learnMore}
                    <Arrow className="h-4 w-4 transition-transform duration-300 ltr:group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="border-t border-line bg-paper-2/60 py-16 md:py-20">
        <div className="container-site grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div>
            <h2 className="text-3xl">{t.services.requestTitle}</h2>
            <p className="mt-4 leading-relaxed text-muted">{t.home.consultBody}</p>
          </div>
          <LeadForm type="service" source="services:index" submitLabel={t.services.request} />
        </div>
      </section>
    </>
  );
}
