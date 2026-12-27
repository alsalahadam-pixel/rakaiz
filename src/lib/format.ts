import type { Locale } from "./i18n/config";

/**
 * Arabic pages use Western digits (123), as Saudi property listings, the project
 * numbers (609, 608, 580) and the calculator inputs do, so one line never mixes two
 * numeral systems. Switch to "arab" here (and in `withSiteDigits`) for ١٢٣.
 */
export const ARABIC_NUMBERING: "arab" | "latn" = "latn";

function intlLocale(locale: Locale): string {
  return locale === "ar" ? `ar-SA-u-nu-${ARABIC_NUMBERING}` : "en-US";
}

const cache = new Map<string, Intl.NumberFormat>();
function nf(locale: Locale, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = locale + JSON.stringify(options);
  let f = cache.get(key);
  if (!f) {
    f = new Intl.NumberFormat(intlLocale(locale), options);
    cache.set(key, f);
  }
  return f;
}

export function formatNumber(value: number, locale: Locale, maxFractionDigits = 0): string {
  if (!Number.isFinite(value)) return "—";
  return nf(locale, { maximumFractionDigits: maxFractionDigits }).format(value);
}

export function currencyLabel(locale: Locale): string {
  return locale === "ar" ? "ر.س" : "SAR";
}

/** 1250000 → "1,250,000 ر.س" / "SAR 1,250,000" */
export function formatPrice(value: number, locale: Locale, maxFractionDigits = 0): string {
  if (!Number.isFinite(value)) return "—";
  const n = formatNumber(value, locale, maxFractionDigits);
  return locale === "ar" ? `${n} ${currencyLabel(locale)}` : `${currencyLabel(locale)} ${n}`;
}

/** Short form for cards and filters: "4.95 مليون ر.س" / "SAR 4.95M" */
export function formatPriceCompact(value: number, locale: Locale): string {
  if (!Number.isFinite(value)) return "—";
  if (locale === "ar") {
    if (value >= 1_000_000) return `${formatNumber(value / 1_000_000, locale, 2)} مليون ر.س`;
    if (value >= 1_000) return `${formatNumber(value / 1_000, locale, 0)} ألف ر.س`;
    return formatPrice(value, locale);
  }
  if (value >= 1_000_000) return `SAR ${formatNumber(value / 1_000_000, locale, 2)}M`;
  if (value >= 1_000) return `SAR ${formatNumber(value / 1_000, locale, 0)}K`;
  return formatPrice(value, locale);
}

export function formatPercent(value: number, locale: Locale, fractionDigits = 2): string {
  if (!Number.isFinite(value)) return "—";
  if (locale === "ar" && ARABIC_NUMBERING === "latn") return `${formatNumber(value, locale, fractionDigits)}%`;
  return nf(locale, { style: "percent", minimumFractionDigits: 0, maximumFractionDigits: fractionDigits }).format(value / 100);
}

export function formatArea(value: number, locale: Locale): string {
  return `${formatNumber(value, locale)} ${locale === "ar" ? "م²" : "m²"}`;
}

export function formatDate(value: string | Date | null | undefined, locale: Locale, withTime = false): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat(locale === "ar" ? `ar-SA-u-ca-gregory-nu-${ARABIC_NUMBERING}` : "en-GB", {
    year: "numeric",
    month: "long",
    day: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: "Asia/Riyadh",
  }).format(d);
}

/** Normalises Arabic-Indic / Persian digits and Arabic separators so numeric input can be parsed. */
export function normalizeDigits(input: string): string {
  return input
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/٫/g, ".")
    .replace(/[٬،,\s]/g, "");
}

export function parseNumber(input: string | number | null | undefined): number | null {
  if (typeof input === "number") return Number.isFinite(input) ? input : null;
  if (input == null) return null;
  const s = normalizeDigits(String(input));
  if (s === "") return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}
