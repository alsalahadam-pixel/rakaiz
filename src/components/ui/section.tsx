import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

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
  className,
  as: Tag = "h2",
}: {
  title: ReactNode;
  intro?: ReactNode;
  action?: ReactNode;
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div className={cn("mb-10 flex flex-col gap-5 md:mb-14 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        <Tag className={cn(Tag === "h1" ? "text-4xl md:text-5xl" : "text-3xl md:text-[2.6rem]", "leading-[1.2]")}>{title}</Tag>
        {intro ? <p className="mt-4 text-[1.05rem] leading-relaxed text-muted">{intro}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

/** Page title band used at the top of inner pages. */
export function PageHeader({ title, intro, children, breadcrumbs }: { title: ReactNode; intro?: ReactNode; children?: ReactNode; breadcrumbs?: ReactNode }) {
  return (
    <header className="border-b border-line bg-paper-2/60">
      <div className="container-site pb-12 pt-10 md:pb-16 md:pt-14">
        {breadcrumbs}
        <h1 className="mt-4 max-w-3xl text-4xl leading-[1.2] md:text-[3.25rem]">{title}</h1>
        {intro ? <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{intro}</p> : null}
        {children}
      </div>
    </header>
  );
}
