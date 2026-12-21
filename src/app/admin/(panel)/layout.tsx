import Link from "next/link";
import { Suspense } from "react";
import { ExternalLink, LogOut, UserRound } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { logout } from "@/lib/actions/admin/auth";
import { LogoMark } from "@/components/site/logo";
import { AdminNav, MobileNav } from "@/components/admin/admin-nav";
import { AdminSkeleton } from "@/components/admin/admin-ui";
import { ROLE_LABEL } from "@/lib/admin/labels";

/** Reads the session, so navigations into the dashboard from outside are allowed to block. */
export const instant = false;

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const me = await requireAdmin();
  const [{ count: newLeads }] = await sql<{ count: number }[]>`select count(*)::int as count from leads where status = 'new'`;
  const isAdmin = me.role === "admin";

  const brand = (
    <Link href="/admin" className="flex items-center gap-3 px-3">
      <LogoMark variant="reverse" className="h-11" />
      <span className="leading-tight">
        <span className="block font-display text-lg font-bold text-cream">الإنجاز المتقدمة</span>
        <span className="mt-1 block text-[0.72rem] tracking-wide text-gold">لوحة التحكم</span>
      </span>
    </Link>
  );

  const footer = (
    <div className="space-y-1 border-t border-cream/10 pt-4 text-sm">
      <div className="px-3 pb-2">
        <p className="truncate text-cream">{me.name}</p>
        <p className="truncate text-xs text-cream/55">
          {ROLE_LABEL[me.role]} · <span dir="ltr">{me.email}</span>
        </p>
      </div>
      <Link href="/admin/account" className="flex items-center gap-3 rounded-[2px] px-3 py-2 text-cream/70 hover:bg-cream/5 hover:text-cream">
        <UserRound className="size-4" strokeWidth={1.5} aria-hidden /> حسابي وكلمة المرور
      </Link>
      <a href="/" target="_blank" rel="noopener" className="flex items-center gap-3 rounded-[2px] px-3 py-2 text-cream/70 hover:bg-cream/5 hover:text-cream">
        <ExternalLink className="size-4" strokeWidth={1.5} aria-hidden /> عرض الموقع
      </a>
      <form action={logout}>
        <button type="submit" className="flex w-full items-center gap-3 rounded-[2px] px-3 py-2 text-cream/70 hover:bg-cream/5 hover:text-cream">
          <LogOut className="size-4" strokeWidth={1.5} aria-hidden /> تسجيل الخروج
        </button>
      </form>
    </div>
  );

  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-8 overflow-y-auto bg-burgundy-3 px-3 py-6 lg:flex">
        {brand}
        <div className="flex-1">
          <AdminNav isAdmin={isAdmin} newLeads={newLeads} />
        </div>
        {footer}
      </aside>

      <div className="min-w-0">
        <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-paper/95 px-4 py-2 backdrop-blur-sm lg:hidden">
          <MobileNav>
            <div className="flex flex-1 flex-col gap-6 overflow-y-auto">
              <AdminNav isAdmin={isAdmin} newLeads={newLeads} />
              {footer}
            </div>
          </MobileNav>
          <Link href="/admin" className="flex items-center gap-2">
            <LogoMark className="h-8" />
            <span className="font-display text-base font-bold text-burgundy">لوحة التحكم</span>
          </Link>
        </div>
        <main id="main" className="mx-auto max-w-[78rem] px-4 py-8 sm:px-8 sm:py-10">
          <Suspense fallback={<AdminSkeleton />}>{children}</Suspense>
        </main>
      </div>
    </div>
  );
}
