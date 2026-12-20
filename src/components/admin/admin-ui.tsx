import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/cn";

export function AdminPageHeader({
  title, description, actions, crumbs,
}: { title: string; description?: ReactNode; actions?: ReactNode; crumbs?: { href: string; label: string }[] }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
      <div className="min-w-0">
        {crumbs?.length ? (
          <nav aria-label="مسار التنقل" className="mb-2 flex flex-wrap items-center gap-1 text-xs text-muted">
            {crumbs.map((c) => (
              <span key={c.href} className="inline-flex items-center gap-1">
                <Link href={c.href} className="hover:text-ink hover:underline">
                  {c.label}
                </Link>
                <ChevronLeft className="size-3 ltr:rotate-180" aria-hidden />
              </span>
            ))}
          </nav>
        ) : null}
        <h1 className="font-display text-2xl font-medium text-ink sm:text-[1.7rem]">{title}</h1>
        {description ? <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

export function Panel({ title, action, children, className, padded = true }: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <section className={cn("border border-line bg-ivory", className)}>
      {title ? (
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 className="text-sm font-semibold text-ink">{title}</h2>
          {action}
        </div>
      ) : null}
      <div className={padded ? "p-5" : undefined}>{children}</div>
    </section>
  );
}

export function Notice({ tone = "info", children, className }: { tone?: "info" | "warning" | "success" | "danger"; children: ReactNode; className?: string }) {
  const tones = {
    info: "border-line-strong bg-paper-2 text-ink-2",
    warning: "border-[#e2c98f] bg-[#f6ead2] text-[#6d4b0d]",
    success: "border-[#b9d6c4] bg-[#e3efe7] text-success",
    danger: "border-[#e4b5af] bg-[#f5e1de] text-danger",
  };
  return <div className={cn("border-s-2 px-4 py-3 text-sm leading-relaxed", tones[tone], className)}>{children}</div>;
}

export function EmptyState({ title, body, action }: { title: string; body?: ReactNode; action?: ReactNode }) {
  return (
    <div className="border border-dashed border-line-strong bg-ivory px-6 py-14 text-center">
      <p className="font-medium text-ink">{title}</p>
      {body ? <p className="mx-auto mt-2 max-w-md text-sm text-muted">{body}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

/** Responsive table wrapper with the admin's table styles. */
export function DataTable({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-x-auto border border-line bg-ivory", className)}>
      <table className="admin-table w-full min-w-[44rem] text-sm">{children}</table>
    </div>
  );
}

export function AdminSkeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-busy="true" aria-label="جارٍ التحميل">
      <div className="h-8 w-56 bg-paper-2" />
      <div className="h-4 w-80 bg-paper-2" />
      <div className="mt-8 h-64 bg-paper-2" />
    </div>
  );
}
