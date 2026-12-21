import { cn } from "@/lib/cn";
import { BRAND, MARK_BASE, MARK_LIT, MARK_VIEWBOX } from "./logo-paths";

export const COMPANY_NAME = {
  ar: "ركائز الإنجاز المتقدمة العقارية",
  en: "Raka'iz Al Injaz Al Mutaqaddima Real Estate",
} as const;

type MarkVariant = "color" | "reverse" | "mono" | "mono-gold";

/**
 * The ركائز mark (square kufic). `color` for light backgrounds, `reverse` for burgundy
 * or dark backgrounds, `mono` follows the current text colour.
 */
export function LogoMark({
  variant = "color",
  className,
  title,
}: {
  variant?: MarkVariant;
  className?: string;
  title?: string;
}) {
  const base =
    variant === "color" ? BRAND.burgundy : variant === "reverse" ? BRAND.cream : variant === "mono-gold" ? BRAND.gold : "currentColor";
  const lit = variant === "color" || variant === "reverse" ? BRAND.gold : null;
  return (
    <svg
      viewBox={MARK_VIEWBOX}
      className={cn("h-12 w-auto shrink-0", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      <path fill={base} d={MARK_BASE} />
      {lit ? <path fill={lit} d={MARK_LIT} /> : null}
    </svg>
  );
}

/** The gold hairline that flanks «العقارية» in the lockup, fading outwards. */
function Hairline({ side }: { side: "start" | "end" }) {
  return (
    <span
      aria-hidden
      className={cn(
        "h-px min-w-3 flex-1 from-gold to-transparent",
        side === "start" ? "bg-linear-to-r rtl:bg-linear-to-l" : "bg-linear-to-l rtl:bg-linear-to-r",
      )}
    />
  );
}

/**
 * Horizontal lockup: the mark beside «الإنجاز المتقدمة / العقارية», as on the brand board.
 * Read together they give the full name: ركائز الإنجاز المتقدمة العقارية.
 */
export function Logo({
  locale,
  tone = "dark",
  size = "md",
  showEnglish = false,
  className,
}: {
  locale: "ar" | "en";
  tone?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  /** Arabic lockup only: add the English name line beneath, as on the board. */
  showEnglish?: boolean;
  className?: string;
}) {
  const onDark = tone === "light";
  const ink = onDark ? "text-cream" : "text-burgundy";
  const mark = size === "lg" ? "h-[4.6rem]" : size === "sm" ? "h-10" : "h-[3.1rem]";
  const ar = locale === "ar";

  return (
    <span className={cn("inline-flex items-center", size === "lg" ? "gap-4" : "gap-3", className)}>
      <LogoMark variant={onDark ? "reverse" : "color"} className={mark} />
      <span className="flex flex-col items-stretch">
        {ar ? (
          <>
            <span
              className={cn(
                "font-display font-bold leading-[1.15] whitespace-nowrap",
                ink,
                size === "lg" ? "text-[1.95rem]" : size === "sm" ? "text-[1.12rem]" : "text-[1.32rem]",
              )}
            >
              الإنجاز المتقدمة
            </span>
            <span className={cn("flex items-center gap-2", size === "lg" ? "mt-1" : "mt-0.5")}>
              <Hairline side="end" />
              <span
                className={cn(
                  "font-display font-semibold leading-none whitespace-nowrap",
                  ink,
                  size === "lg" ? "text-[1.02rem]" : size === "sm" ? "text-[0.68rem]" : "text-[0.76rem]",
                )}
              >
                العقارية
              </span>
              <Hairline side="start" />
            </span>
            {showEnglish ? (
              <span
                dir="ltr"
                lang="en"
                className={cn(
                  "mt-2 font-display text-[0.6rem] font-medium uppercase leading-none tracking-[0.16em] whitespace-nowrap",
                  onDark ? "text-gold" : "text-gold-deep",
                )}
              >
                Al Injaz Al Mutaqaddima Real Estate
              </span>
            ) : null}
          </>
        ) : (
          <>
            <span
              className={cn(
                "font-display font-bold uppercase leading-none tracking-[0.06em] whitespace-nowrap",
                ink,
                size === "lg" ? "text-[1.3rem]" : size === "sm" ? "text-[0.78rem]" : "text-[0.92rem]",
              )}
            >
              Al Injaz Al Mutaqaddima
            </span>
            <span className={cn("flex items-center gap-2", size === "lg" ? "mt-2" : "mt-1.5")}>
              <Hairline side="end" />
              <span
                className={cn(
                  "font-display font-semibold uppercase leading-none tracking-[0.3em] whitespace-nowrap",
                  ink,
                  size === "lg" ? "text-[0.72rem]" : "text-[0.56rem]",
                )}
              >
                Real Estate
              </span>
              <Hairline side="start" />
            </span>
          </>
        )}
      </span>
    </span>
  );
}
