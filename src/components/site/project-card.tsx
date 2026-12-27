import Link from "next/link";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import type { ProjectCard as ProjectCardData } from "@/lib/types";
import { getDictionary, localePath, pick, type Locale } from "@/lib/i18n";
import { formatNumber, formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { SmartImage } from "./smart-image";
import { locationLabel } from "./property-card";
import { cn } from "@/lib/cn";

export function ProjectCard({
  project: p,
  locale,
  layout = "stack",
  priority = false,
}: {
  project: ProjectCardData;
  locale: Locale;
  layout?: "stack" | "wide";
  priority?: boolean;
}) {
  const t = getDictionary(locale);
  const href = localePath(locale, `/projects/${p.slug}`);
  const name = pick(p, "name", locale);
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const types = p.property_types.map((k) => t.propertyTypes[k]).join(locale === "ar" ? "، " : ", ");

  return (
    <article className={cn("card-lift group grid bg-ivory", layout === "wide" && "md:grid-cols-[1.25fr_1fr]")}>
      <div className={cn("relative overflow-hidden bg-paper-2", layout === "wide" ? "aspect-[16/10] md:aspect-auto md:min-h-[26rem]" : "aspect-[4/3]")}>
        <SmartImage
          src={p.cover_image ?? ""}
          alt={name}
          fill
          preload={priority}
          sizes={layout === "wide" ? "(min-width: 768px) 60vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"}
          className="img-zoom object-cover"
        />
        <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
          <Badge tone="light">{t.projectStatus[p.status]}</Badge>
          {p.is_demo ? <Badge tone="light">{t.common.demo}</Badge> : null}
        </div>
      </div>
      <div className={cn("flex flex-col p-6", layout === "wide" && "md:p-10")}>
        <p className="flex items-center gap-1.5 text-sm text-muted">
          <MapPin className="h-3.5 w-3.5" aria-hidden />
          {locationLabel(p, locale)}
        </p>
        <h3 className={cn("mt-3 leading-tight", layout === "wide" ? "text-3xl md:text-[2.2rem]" : "text-2xl")}>
          <Link href={href} className="after:absolute after:inset-0 after:content-['']">
            {name}
          </Link>
        </h3>
        <p className="mt-3 line-clamp-3 leading-relaxed text-muted">{pick(p, "tagline", locale)}</p>

        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-5 text-sm">
          <div>
            <dt className="text-muted">{t.common.startingFrom}</dt>
            <dd className="num mt-1 font-display text-xl font-bold text-burgundy">{p.starting_price ? formatPrice(p.starting_price, locale) : "—"}</dd>
          </div>
          <div>
            <dt className="text-muted">{t.projects.propertyTypes}</dt>
            <dd className="mt-1 text-base text-ink">{types || "—"}</dd>
          </div>
          {/* A single listing says nothing about how many homes the building holds, so only real counts show. */}
          {p.total_units || p.available_units > 1 ? (
            <div className="col-span-2 flex items-baseline gap-2">
              <dt className="text-muted">{t.common.availableUnits}</dt>
              <dd className="num text-base text-ink">
                {formatNumber(p.available_units, locale)}
                {p.total_units ? <span className="text-sm text-muted"> / {formatNumber(p.total_units, locale)}</span> : null}
              </dd>
            </div>
          ) : null}
        </dl>

        <span className="mt-6 inline-flex items-center gap-2 text-[0.95rem] font-medium text-burgundy">
          {t.common.viewProject}
          <Arrow className="h-4 w-4 transition-transform duration-300 rtl:group-hover:-translate-x-1 ltr:group-hover:translate-x-1" aria-hidden />
        </span>
      </div>
    </article>
  );
}
