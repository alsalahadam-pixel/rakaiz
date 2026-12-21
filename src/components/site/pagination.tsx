import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

/** Page links with a compact window around the current page. */
export function Pagination({
  page,
  totalPages,
  hrefFor,
  locale,
  label,
  prevLabel,
  nextLabel,
}: {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
  locale: Locale;
  label: string;
  prevLabel: string;
  nextLabel: string;
}) {
  if (totalPages <= 1) return null;
  const pages: (number | "gap")[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) pages.push(i);
    else if (pages[pages.length - 1] !== "gap") pages.push("gap");
  }
  const Prev = locale === "ar" ? ChevronRight : ChevronLeft;
  const Next = locale === "ar" ? ChevronLeft : ChevronRight;
  const cell = "inline-flex h-11 min-w-11 items-center justify-center px-3 text-sm transition-colors";

  return (
    <nav aria-label={label} className="mt-14 flex justify-center">
      <ul className="flex flex-wrap items-center gap-1.5">
        <li>
          {page > 1 ? (
            <Link href={hrefFor(page - 1)} className={cn(cell, "border border-line hover:border-ink")} aria-label={prevLabel} scroll>
              <Prev className="h-4 w-4" aria-hidden />
            </Link>
          ) : (
            <span className={cn(cell, "border border-line opacity-40")} aria-hidden>
              <Prev className="h-4 w-4" />
            </span>
          )}
        </li>
        {pages.map((p, i) =>
          p === "gap" ? (
            <li key={`gap-${i}`} className={cn(cell, "text-muted")} aria-hidden>
              …
            </li>
          ) : (
            <li key={p}>
              <Link
                href={hrefFor(p)}
                aria-current={p === page ? "page" : undefined}
                className={cn(cell, "num", p === page ? "bg-burgundy text-paper" : "border border-line hover:border-ink")}
              >
                {formatNumber(p, locale)}
              </Link>
            </li>
          ),
        )}
        <li>
          {page < totalPages ? (
            <Link href={hrefFor(page + 1)} className={cn(cell, "border border-line hover:border-ink")} aria-label={nextLabel}>
              <Next className="h-4 w-4" aria-hidden />
            </Link>
          ) : (
            <span className={cn(cell, "border border-line opacity-40")} aria-hidden>
              <Next className="h-4 w-4" />
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
