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

/** Rows of three, with the remainder as a wider opening row, so the last row is never left half empty. */
function spanFor(i: number, count: number) {
  const rest = count % 3;
  if (rest === 1 && count >= 4) return i < 4 ? "md:col-span-3" : "md:col-span-2";
  if (rest === 2) return i < 2 ? "md:col-span-3" : "md:col-span-2";
  return rest === 1 ? "md:col-span-6" : "md:col-span-2";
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
          <ul className="grid gap-x-8 gap-y-7 md:grid-cols-6 md:gap-y-14">
            {services.map((s, i) => (
              <li key={s.id} className={spanFor(i, services.length)}>
                <Link href={localePath(locale, `/services/${s.slug}`)} className="group grid grid-cols-[6.5rem_1fr] items-start gap-4 md:block">
                  <div className="relative h-28 overflow-hidden bg-paper-2 md:h-72 xl:h-80">
                    <SmartImage src={s.image_url ?? ""} alt="" fill preload={i < 3} sizes="(min-width: 768px) 50vw, 100vw" className="img-zoom object-cover" />
                  </div>
                  <div>
                  <div className="flex items-center gap-3 md:mt-6">
                    <ServiceIcon name={s.icon} className="hidden h-6 w-6 text-gold-deep md:block" />
                    <h2 className="font-sans text-[1.1rem] font-medium leading-snug md:text-xl text-ink transition-colors group-hover:text-burgundy">{pick(s, "title", locale)}</h2>
                  </div>
                  <p className="mt-1.5 text-[0.95rem] leading-relaxed text-muted md:mt-3 md:text-base">{pick(s, "summary", locale)}</p>
                  <span className="mt-4 hidden md:inline-flex items-center gap-2 text-sm font-medium text-burgundy">
                    {t.common.learnMore}
                    <Arrow className="h-4 w-4 transition-transform duration-300 ltr:group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden />
                  </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="bg-paper-2 py-14 md:py-20">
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
