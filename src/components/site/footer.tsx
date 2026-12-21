import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { getSiteSettings, TAGS } from "@/lib/data/public";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";
import { pick } from "@/lib/i18n/config";
import type { SocialSettings } from "@/lib/types";
import { Logo, LogoMark } from "./logo";
import { WhatsAppIcon } from "./whatsapp-button";
import { SocialIcon, SOCIAL_LABELS } from "./social-icons";
import { whatsappHrefServer } from "./whatsapp-link";

export async function Footer({ locale }: { locale: Locale }) {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.settings);

  const t = getDictionary(locale);
  const { company, social } = await getSiteSettings();
  const year = new Date().getFullYear();
  const L = (p: string) => localePath(locale, p);
  const socials = (Object.keys(SOCIAL_LABELS) as (keyof SocialSettings)[]).filter((k) => social[k]?.trim());

  const columns = [
    {
      title: t.footer.explore,
      links: [
        [L("/properties"), t.nav.properties],
        [L("/projects"), t.nav.projects],
        [L("/services"), t.nav.services],
      ],
    },
    {
      title: t.footer.tools,
      links: [
        [L("/roi-calculator"), t.nav.roi],
        [L("/mortgage-calculator"), t.nav.mortgage],
      ],
    },
    {
      title: t.footer.company,
      links: [
        [L("/about"), t.nav.about],
        [L("/contact"), t.nav.contact],
        [L("/privacy"), t.footer.privacy],
        [L("/terms"), t.footer.terms],
      ],
    },
  ] as const;

  return (
    <footer className="relative isolate overflow-hidden bg-burgundy-4 text-cream/80">
      <div aria-hidden className="rule-gold absolute inset-x-0 top-0 opacity-70" />
      <div aria-hidden className="absolute inset-0 -z-10 opacity-[0.05] [background-image:repeating-linear-gradient(90deg,var(--color-gold)_0_1px,transparent_1px_96px)]" />
      <LogoMark variant="mono" className="pointer-events-none absolute -bottom-36 -z-10 h-[32rem] text-cream/[0.03] ltr:-right-16 rtl:-left-16" />
      <div className="container-site grid gap-12 py-16 md:py-20 lg:grid-cols-[1.25fr_2.75fr] lg:gap-16">
        <div className="max-w-sm">
          <Logo locale={locale} tone="light" size="lg" showEnglish={locale === "ar"} />
          <p className="mt-8 leading-relaxed text-cream/65">{t.footer.about}</p>
          {socials.length > 0 ? (
            <div className="mt-8">
              <p className="text-sm text-cream/55">{t.footer.follow}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {socials.map((k) => (
                  <li key={k}>
                    <a
                      href={social[k]}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={SOCIAL_LABELS[k]}
                      className="inline-flex h-10 w-10 items-center justify-center border border-cream/15 text-cream/75 transition-colors hover:border-gold hover:text-gold"
                    >
                      <SocialIcon name={k} className="h-[18px] w-[18px]" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-[0.8fr_0.8fr_0.8fr_1.35fr]">
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="font-display text-sm font-semibold text-gold">{col.title}</h2>
              <ul className="mt-5 space-y-3">
                {col.links.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="text-cream/72 transition-colors hover:text-cream">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h2 className="font-display text-sm font-semibold text-gold">{t.footer.contact}</h2>
            <ul className="mt-5 space-y-3.5 text-[0.95rem]">
              {company.phone ? (
                <li>
                  <a href={`tel:${company.phone}`} className="inline-flex items-center gap-2.5 hover:text-cream">
                    <Phone className="h-4 w-4 shrink-0 text-gold/70" aria-hidden />
                    <span dir="ltr" className="num">{company.phone}</span>
                  </a>
                </li>
              ) : null}
              {company.whatsapp ? (
                <li>
                  <a href={whatsappHrefServer(company.whatsapp, t.whatsapp.generic)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 hover:text-cream">
                    <WhatsAppIcon className="h-4 w-4 shrink-0 text-gold/70" />
                    {t.common.whatsapp}
                  </a>
                </li>
              ) : null}
              {company.email ? (
                <li>
                  <a href={`mailto:${company.email}`} className="inline-flex items-center gap-2.5 break-all hover:text-cream">
                    <Mail className="h-4 w-4 shrink-0 text-gold/70" aria-hidden />
                    {company.email}
                  </a>
                </li>
              ) : null}
              {pick(company, "address", locale) ? (
                <li className="flex gap-2.5">
                  <MapPin className="mt-1 h-4 w-4 shrink-0 text-gold/70" aria-hidden />
                  <span>{pick(company, "address", locale)}</span>
                </li>
              ) : null}
              {pick(company, "hours", locale) ? (
                <li className="flex gap-2.5">
                  <Clock className="mt-1 h-4 w-4 shrink-0 text-gold/70" aria-hidden />
                  <span>{pick(company, "hours", locale)}</span>
                </li>
              ) : null}
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <div className="container-site flex flex-col gap-3 py-6 text-sm text-cream/55 md:flex-row md:items-center md:justify-between">
          <p>
            © <span className="num">{year}</span> {pick(company, "legal_name", locale) || t.meta.siteName}. {t.footer.rights}
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {company.cr_number ? (
              <span>
                {t.about.cr}: <span className="num">{company.cr_number}</span>
              </span>
            ) : null}
            {company.fal_license ? (
              <span>
                {t.about.fal}: <span className="num">{company.fal_license}</span>
              </span>
            ) : null}
            <Link href="/admin" className="hover:text-cream/85" prefetch={false}>
              {t.footer.admin}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
