export const locales = ["ar", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "ar";

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "ar" || value === "en";
}

export function dir(locale: Locale): "rtl" | "ltr" {
  return locale === "ar" ? "rtl" : "ltr";
}

/**
 * Arabic is served without a prefix (/properties); English lives under /en (/en/properties).
 */
export function localePath(locale: Locale, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === defaultLocale) return clean;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}

/** Strips the locale prefix from a pathname: /en/projects → /projects. */
export function stripLocale(pathname: string): string {
  for (const l of locales) {
    if (pathname === `/${l}`) return "/";
    if (pathname.startsWith(`/${l}/`)) return pathname.slice(l.length + 1);
  }
  return pathname;
}

/** Picks the localized field, falling back to Arabic when the English copy is empty. */
export function pick(row: object, field: string, locale: Locale): string {
  const r = row as Record<string, unknown>;
  const primary = r[`${field}_${locale}`];
  if (typeof primary === "string" && primary.trim() !== "") return primary;
  const fallback = r[`${field}_ar`];
  return typeof fallback === "string" ? fallback : "";
}

export function pickList(row: object, field: string, locale: Locale): string[] {
  const r = row as Record<string, unknown>;
  const primary = r[`${field}_${locale}`];
  if (Array.isArray(primary) && primary.length > 0) return primary as string[];
  const fallback = r[`${field}_ar`];
  return Array.isArray(fallback) ? (fallback as string[]) : [];
}
