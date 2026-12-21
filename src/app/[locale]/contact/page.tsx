import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { getSiteSettings } from "@/lib/data/public";
import { getT } from "@/lib/i18n/server";
import { localePath, pick } from "@/lib/i18n";
import { buttonClasses } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/section";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { LeadForm } from "@/components/site/lead-form";
import { MapEmbed } from "@/components/site/map-embed";
import { WhatsAppIcon } from "@/components/site/whatsapp-button";
import { whatsappHrefServer } from "@/components/site/whatsapp-link";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getT();
  return {
    title: t.contact.title,
    description: t.contact.intro,
    alternates: { canonical: localePath(locale, "/contact"), languages: { ar: "/contact", en: "/en/contact" } },
  };
}

export default async function ContactPage() {
  const { locale, t } = await getT();
  const { company } = await getSiteSettings();
  const address = pick(company, "address", locale);
  const hours = pick(company, "hours", locale);

  return (
    <>
      <PageHeader
        title={t.contact.title}
        intro={t.contact.intro}
        breadcrumbs={<Breadcrumbs locale={locale} items={[{ label: t.nav.home, href: localePath(locale, "/") }, { label: t.contact.title }]} />}
      >
        <div className="mt-8 flex flex-wrap gap-3">
          {company.whatsapp ? (
            <a href={whatsappHrefServer(company.whatsapp, t.whatsapp.generic)} target="_blank" rel="noopener noreferrer" className={buttonClasses("accent", "lg")}>
              <WhatsAppIcon className="h-5 w-5" />
              {t.contact.whatsappCta}
            </a>
          ) : null}
          {company.phone ? (
            <a href={`tel:${company.phone}`} className={buttonClasses("outline-light", "lg")}>
              <Phone className="h-4 w-4" aria-hidden />
              {t.contact.callCta}
            </a>
          ) : null}
        </div>
      </PageHeader>

      <div className="container-site grid gap-14 py-14 md:py-20 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
        <div>
          <h2 className="text-2xl">{t.contact.detailsTitle}</h2>
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {company.phone ? (
              <div className="flex gap-4 py-5">
                <Phone className="mt-1 h-5 w-5 shrink-0 text-gold-deep" strokeWidth={1.5} aria-hidden />
                <div>
                  <dt className="text-sm text-muted">{t.common.phone}</dt>
                  <dd className="mt-1">
                    <a href={`tel:${company.phone}`} dir="ltr" className="num text-lg hover:text-burgundy">{company.phone}</a>
                  </dd>
                </div>
              </div>
            ) : null}
            {company.email ? (
              <div className="flex gap-4 py-5">
                <Mail className="mt-1 h-5 w-5 shrink-0 text-gold-deep" strokeWidth={1.5} aria-hidden />
                <div>
                  <dt className="text-sm text-muted">{t.common.email}</dt>
                  <dd className="mt-1">
                    <a href={`mailto:${company.email}`} className="text-lg hover:text-burgundy">{company.email}</a>
                  </dd>
                </div>
              </div>
            ) : null}
            {address ? (
              <div className="flex gap-4 py-5">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-gold-deep" strokeWidth={1.5} aria-hidden />
                <div>
                  <dt className="text-sm text-muted">{t.contact.address}</dt>
                  <dd className="mt-1 text-lg">{address}</dd>
                </div>
              </div>
            ) : null}
            {hours ? (
              <div className="flex gap-4 py-5">
                <Clock className="mt-1 h-5 w-5 shrink-0 text-gold-deep" strokeWidth={1.5} aria-hidden />
                <div>
                  <dt className="text-sm text-muted">{t.contact.hours}</dt>
                  <dd className="mt-1 text-lg">{hours}</dd>
                </div>
              </div>
            ) : null}
          </dl>
          {company.latitude != null && company.longitude != null ? (
            <div className="mt-8">
              <h3 className="sr-only">{t.contact.mapTitle}</h3>
              <MapEmbed lat={company.latitude} lng={company.longitude} title={t.contact.mapTitle} openLabel={t.property.openInMaps} unavailableLabel={t.property.mapUnavailable} />
            </div>
          ) : null}
        </div>

        <div id="consultation" className="scroll-mt-28">
          <LeadForm
            type="general"
            source="contact"
            title={t.contact.formTitle}
            typeChoices={["general", "property", "project", "investment", "financing", "service"]}
          />
        </div>
      </div>
    </>
  );
}
