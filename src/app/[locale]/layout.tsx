import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import "../globals.css";
import { fontVariables } from "@/styles/fonts";
import { getDictionary, isLocale, locales, dir, localePath } from "@/lib/i18n";
import { getSiteSettings } from "@/lib/data/public";
import { I18nProvider } from "@/components/site/i18n-provider";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { siteUrl } from "@/lib/site";

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#fbf9f5",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const value = await rootLocale();
  const locale = isLocale(value) ? value : "ar";
  const t = getDictionary(locale);
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: t.meta.title, template: `%s | ${t.meta.siteName}` },
    description: t.meta.description,
    applicationName: t.meta.companyName,
    alternates: {
      canonical: localePath(locale, "/"),
      languages: { ar: "/", en: "/en", "x-default": "/" },
    },
    openGraph: {
      type: "website",
      siteName: t.meta.companyName,
      locale: locale === "ar" ? "ar_SA" : "en_US",
      title: t.meta.title,
      description: t.meta.description,
      images: [{ url: `/images/brand/og-${locale}.jpg`, width: 1200, height: 630, alt: t.meta.ogAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: t.meta.title,
      description: t.meta.description,
      images: [`/images/brand/og-${locale}.jpg`],
    },
    icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/favicon.ico", sizes: "48x48" }], apple: "/apple-icon.png" },
  };
}

export default async function LocaleLayout({ children }: LayoutProps<"/[locale]">) {
  const value = await rootLocale();
  if (!isLocale(value)) notFound();
  const locale = value;
  const { company } = await getSiteSettings();

  return (
    <html lang={locale} dir={dir(locale)} className={fontVariables} data-scroll-behavior="smooth">
      <body className="min-h-dvh bg-paper font-sans text-ink antialiased">
        <I18nProvider locale={locale}>
          <Header phone={company.phone} />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer locale={locale} />
          <WhatsAppButton number={company.whatsapp} />
        </I18nProvider>
      </body>
    </html>
  );
}
