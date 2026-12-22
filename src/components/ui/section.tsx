import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { LogoMark } from "@/components/site/logo";

export function Section({ className, children, id }: { className?: string; children: ReactNode; id?: string }) {
  return (
    <section id={id} className={cn("py-16 md:py-24", className)}>
      <div className="container-site">{children}</div>
    </section>
  );
}

/** Heading row: title and intro on one side, an optional action on the other. */
export function SectionHeader({
  title,
  intro,
  action,
  eyebrow,
  className,
  as: Tag = "h2",
}: {
  title: ReactNode;
  intro?: ReactNode;
  action?: ReactNode;
  eyebrow?: ReactNode;
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div className={cn("reveal mb-10 flex flex-col gap-5 md:mb-14 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        {eyebrow ? <p className="eyebrow mb-4">{eyebrow}</p> : null}
        <Tag className={cn(Tag === "h1" ? "text-4xl md:text-5xl" : "text-3xl md:text-[2.6rem]", "leading-[1.2]")}>{title}</Tag>
        {intro ? <p className="mt-4 text-[1.05rem] leading-relaxed text-muted">{intro}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

/** Page title band used at the top of inner pages: the brand burgundy with the mark as a watermark. */
export function PageHeader({ title, intro, children, breadcrumbs }: { title: ReactNode; intro?: ReactNode; children?: ReactNode; breadcrumbs?: ReactNode }) {
  return (
    <header className="relative isolate overflow-hidden bg-paper-2 text-ink">
      <LightBackdrop />
      <LogoMark
        variant="mono"
        className="pointer-events-none absolute -bottom-20 -z-10 hidden h-[24rem] text-burgundy/[0.035] md:block ltr:right-[5%] rtl:left-[5%]"
      />
      <div className="container-site pb-14 pt-9 md:pb-20 md:pt-12">
        {breadcrumbs}
        <h1 className="animate-fade-up mt-8 max-w-3xl text-4xl font-bold leading-[1.2] text-burgundy md:text-[3.25rem]">{title}</h1>
        {intro ? <p className="animate-fade-up delay-1 mt-5 max-w-2xl text-lg leading-relaxed text-ink-2">{intro}</p> : null}
        {children}
      </div>
      <div aria-hidden className="rule-gold absolute inset-x-0 bottom-0 opacity-50" />
    </header>
  );
}

/** The cream field behind page tops: a soft light from the reading side and faint gold verticals. */
export function LightBackdrop() {
  return (
    <>
      <div
        aria-hidden
        className="absolute inset-0 -z-20 bg-[radial-gradient(85%_80%_at_100%_0%,var(--color-cream)_0%,transparent_70%)] ltr:bg-[radial-gradient(85%_80%_at_0%_0%,var(--color-cream)_0%,transparent_70%)]"
      />
      <div aria-hidden className="absolute inset-0 -z-20 opacity-[0.1] [background-image:repeating-linear-gradient(90deg,var(--color-gold)_0_1px,transparent_1px_96px)]" />
    </>
  );
}

/** The burgundy field behind dark bands: a soft light from the reading side and faint gold verticals. */
export function BrandBackdrop() {
  return (
    <>
      <div
        aria-hidden
        className="absolute inset-0 -z-20 bg-[radial-gradient(120%_95%_at_100%_0%,var(--color-burgundy-2)_0%,var(--color-burgundy)_45%,var(--color-burgundy-3)_100%)] ltr:bg-[radial-gradient(120%_95%_at_0%_0%,var(--color-burgundy-2)_0%,var(--color-burgundy)_45%,var(--color-burgundy-3)_100%)]"
      />
      <div aria-hidden className="absolute inset-0 -z-20 opacity-[0.06] [background-image:repeating-linear-gradient(90deg,var(--color-gold)_0_1px,transparent_1px_96px)]" />
    </>
  );
}
