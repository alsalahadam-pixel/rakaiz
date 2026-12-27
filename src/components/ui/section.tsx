import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Section({ className, children, id }: { className?: string; children: ReactNode; id?: string }) {
  return (
    <section id={id} className={cn("py-14 md:py-24", className)}>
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
    <div className={cn("reveal mb-8 flex flex-col gap-4 md:mb-12 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        {eyebrow ? <p className="eyebrow mb-4">{eyebrow}</p> : null}
        <Tag className={cn(Tag === "h1" ? "text-4xl md:text-5xl" : "text-[1.8rem] md:text-[2.4rem]", "leading-[1.25]")}>{title}</Tag>
        {intro ? <p className="mt-3 text-[1.05rem] leading-relaxed text-muted">{intro}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

/** Page title band used at the top of inner pages: a quiet cream field, no ornament. */
export function PageHeader({ title, intro, children, breadcrumbs }: { title: ReactNode; intro?: ReactNode; children?: ReactNode; breadcrumbs?: ReactNode }) {
  return (
    <header className="border-b border-line bg-paper-2">
      <div className="container-site pb-10 pt-7 md:pb-16 md:pt-10">
        {breadcrumbs}
        <h1 className="animate-fade-up mt-6 max-w-3xl text-[2.1rem] font-bold leading-[1.25] text-burgundy md:mt-8 md:text-[2.9rem]">{title}</h1>
        {intro ? <p className="animate-fade-up delay-1 mt-3 max-w-2xl text-[1.05rem] leading-relaxed text-ink-2 md:mt-4 md:text-lg">{intro}</p> : null}
        {children}
      </div>
    </header>
  );
}
