import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { localePath } from "@/lib/i18n";
import { LegalPage } from "@/components/site/legal-page";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getT();
  return {
    title: t.legal.termsTitle,
    alternates: { canonical: localePath(locale, "/terms"), languages: { ar: "/terms", en: "/en/terms" } },
  };
}

export default function Page() {
  return <LegalPage kind="terms" />;
}
