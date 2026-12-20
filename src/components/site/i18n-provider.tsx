"use client";

import { createContext, useContext, type ReactNode } from "react";
import ar from "@/lib/i18n/dictionaries/ar";
import en from "@/lib/i18n/dictionaries/en";
import type { Locale } from "@/lib/i18n/config";

const LocaleContext = createContext<Locale>("ar");

export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

/** Dictionaries contain formatter functions, so client components import them directly instead of receiving them as props. */
export function useI18n() {
  const locale = useContext(LocaleContext);
  return { locale, t: locale === "en" ? en : ar };
}
