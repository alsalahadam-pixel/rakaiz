import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Locale } from "@/lib/i18n";

export function Breadcrumbs({ items, locale }: { items: { label: string; href?: string }[]; locale: Locale }) {
  const Sep = locale === "ar" ? ChevronLeft : ChevronRight;
  return (
    <nav aria-label={locale === "ar" ? "مسار التنقل" : "Breadcrumb"}>
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted [.on-dark_&]:text-cream/60">
        {items.map((item, i) => (
          <li key={`${item.label}-${i}`} className="flex items-center gap-1.5">
            {i > 0 ? <Sep className="h-3.5 w-3.5 opacity-60" aria-hidden /> : null}
            {item.href && i < items.length - 1 ? (
              <Link href={item.href} className="transition-colors hover:text-burgundy [.on-dark_&]:hover:text-gold">
                {item.label}
              </Link>
            ) : (
              <span aria-current={i === items.length - 1 ? "page" : undefined} className="text-ink-2 [.on-dark_&]:text-cream/90">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
