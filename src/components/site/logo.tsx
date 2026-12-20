import { cn } from "@/lib/cn";

/**
 * ركائز mark: five pillars whose heights rise and fall into an arch, resting on a
 * bronze foundation slab — stability, support and an architectural reference to
 * the arcades of traditional Arabian buildings.
 */
export function LogoMark({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const pillar = tone === "light" ? "#fbf9f4" : "#1d3a31";
  return (
    <svg viewBox="0 0 44 40" className={cn("h-9 w-auto", className)} aria-hidden="true" focusable="false">
      <rect x="4" y="19" width="5" height="13" fill={pillar} />
      <rect x="12" y="13" width="5" height="19" fill={pillar} />
      <rect x="20" y="8" width="4" height="24" fill={pillar} />
      <rect x="27" y="13" width="5" height="19" fill={pillar} />
      <rect x="35" y="19" width="5" height="13" fill={pillar} />
      <rect x="2" y="34" width="40" height="3" fill="#b8955f" />
    </svg>
  );
}

export function Logo({
  locale,
  tone = "dark",
  className,
  showSecondary = true,
}: {
  locale: "ar" | "en";
  tone?: "dark" | "light";
  className?: string;
  showSecondary?: boolean;
}) {
  const primary = locale === "ar" ? "ركائز" : "Raka'iz";
  const secondary = locale === "ar" ? "Raka'iz" : "ركائز";
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <LogoMark tone={tone} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[1.65rem] font-semibold leading-none",
            tone === "light" ? "text-ivory" : "text-forest",
            locale === "en" && "text-[1.45rem]",
          )}
        >
          {primary}
        </span>
        {showSecondary ? (
          <span className={cn("mt-1 text-[0.7rem] font-medium leading-none", tone === "light" ? "text-champagne" : "text-bronze")}>
            {secondary}
          </span>
        ) : null}
      </span>
    </span>
  );
}
