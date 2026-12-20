import Link from "next/link";
import { BedDouble, Bath, Ruler, MapPin } from "lucide-react";
import type { PropertyCard as PropertyCardData } from "@/lib/types";
import { getDictionary, localePath, pick, type Locale } from "@/lib/i18n";
import { formatArea, formatNumber, formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { SmartImage } from "./smart-image";

const availabilityTone = { available: "success", reserved: "warning", sold: "danger", coming_soon: "bronze" } as const;

export function locationLabel(row: { neighborhood_name_ar: string | null; neighborhood_name_en: string | null; city_name_ar: string | null; city_name_en: string | null }, locale: Locale) {
  const n = locale === "en" ? row.neighborhood_name_en || row.neighborhood_name_ar : row.neighborhood_name_ar;
  const c = locale === "en" ? row.city_name_en || row.city_name_ar : row.city_name_ar;
  return [n, c].filter(Boolean).join(locale === "ar" ? "، " : ", ");
}

export function PropertyCard({ property: p, locale, priority = false }: { property: PropertyCardData; locale: Locale; priority?: boolean }) {
  const t = getDictionary(locale);
  const href = localePath(locale, `/properties/${p.slug}`);
  const title = pick(p, "title", locale);
  const isLand = p.property_type === "land";

  return (
    <article className="group relative flex flex-col bg-ivory ring-1 ring-line transition-shadow duration-300 hover:shadow-[0_18px_40px_-24px_rgb(23_32_28/0.35)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-paper-2">
        <SmartImage
          src={p.cover_image ?? ""}
          alt={title}
          fill
          preload={priority}
          sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw"
          className="img-zoom object-cover"
        />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <Badge tone={availabilityTone[p.availability]}>{t.availability[p.availability]}</Badge>
          {p.is_demo ? <Badge tone="light">{t.common.demo}</Badge> : null}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3 text-sm text-muted">
          <span>{t.propertyTypes[p.property_type]}</span>
          <span className="num text-xs text-muted/80">{p.reference_code}</span>
        </div>
        <h3 className="mt-2 font-sans text-[1.08rem] font-medium leading-snug text-ink">
          <Link href={href} className="after:absolute after:inset-0 after:content-['']">
            {title}
          </Link>
        </h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span className="truncate">{locationLabel(p, locale)}</span>
        </p>
        <div className="mt-auto pt-5">
        <p className="num font-display text-[1.45rem] leading-none text-forest">{formatPrice(p.price, locale)}</p>
        <dl className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-sm text-ink-2">
          {!isLand && p.bedrooms > 0 ? (
            <div className="flex items-center gap-1.5">
              <dt className="sr-only">{t.common.bedrooms}</dt>
              <BedDouble className="h-4 w-4 text-bronze" aria-hidden />
              <dd className="num">
                {formatNumber(p.bedrooms, locale)} {t.common.bedroomsShort}
              </dd>
            </div>
          ) : null}
          {!isLand && p.bathrooms > 0 ? (
            <div className="flex items-center gap-1.5">
              <dt className="sr-only">{t.common.bathrooms}</dt>
              <Bath className="h-4 w-4 text-bronze" aria-hidden />
              <dd className="num">
                {formatNumber(p.bathrooms, locale)} {t.common.bathroomsShort}
              </dd>
            </div>
          ) : null}
          <div className="flex items-center gap-1.5">
            <dt className="sr-only">{t.common.area}</dt>
            <Ruler className="h-4 w-4 text-bronze" aria-hidden />
            <dd className="num">{formatArea(p.area_sqm, locale)}</dd>
          </div>
        </dl>
        </div>
      </div>
    </article>
  );
}
