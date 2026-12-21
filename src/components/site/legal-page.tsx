import { getT } from "@/lib/i18n/server";
import { localePath } from "@/lib/i18n";
import { formatDate, formatNumber } from "@/lib/format";
import { LEGAL_UPDATED, legalContent } from "@/lib/legal";
import { PageHeader } from "@/components/ui/section";
import { Breadcrumbs } from "./breadcrumbs";

export async function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  const { locale, t } = await getT();
  const title = kind === "privacy" ? t.legal.privacyTitle : t.legal.termsTitle;
  const sections = legalContent(kind, locale);
  return (
    <>
      <PageHeader
        title={title}
        breadcrumbs={<Breadcrumbs locale={locale} items={[{ label: t.nav.home, href: localePath(locale, "/") }, { label: title }]} />}
      >
        <p className="mt-4 text-sm text-muted">
          {t.legal.updated}: <span className="num">{formatDate(LEGAL_UPDATED, locale)}</span>
        </p>
      </PageHeader>
      <div className="container-site py-14 md:py-20">
        <div className="max-w-3xl">
          <p className="border-s-2 border-gold bg-paper-2/70 px-4 py-3 text-sm text-ink-2">{t.legal.reviewNote}</p>
          {sections.map((s, i) => (
            <section key={s.heading} className="mt-10">
              <h2 className="text-2xl">
                <span className="num me-3 text-gold-deep">{formatNumber(i + 1, locale)}.</span>
                {s.heading}
              </h2>
              {s.body.map((p) => (
                <p key={p.slice(0, 40)} className="mt-4 leading-[1.95] text-ink-2">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
