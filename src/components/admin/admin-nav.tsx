"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Building2, FileText, Gauge, Inbox, Landmark, MapPin, Menu, Settings, Users, X, Briefcase,
} from "lucide-react";
import { cn } from "@/lib/cn";

const ITEMS = [
  { href: "/admin", label: "نظرة عامة", icon: Gauge, exact: true },
  { href: "/admin/leads", label: "الطلبات والعملاء", icon: Inbox, badge: "leads" as const },
  { href: "/admin/properties", label: "العقارات", icon: Building2 },
  { href: "/admin/projects", label: "المشاريع", icon: Briefcase },
  { href: "/admin/services", label: "الخدمات", icon: FileText },
  { href: "/admin/banks", label: "البنوك والمعدلات", icon: Landmark },
  { href: "/admin/locations", label: "المدن والأحياء", icon: MapPin },
  { href: "/admin/settings", label: "محتوى الموقع", icon: Settings, adminOnly: true },
  { href: "/admin/users", label: "المستخدمون", icon: Users, adminOnly: true },
];

export function AdminNav({ isAdmin, newLeads, onNavigate }: { isAdmin: boolean; newLeads: number; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="أقسام لوحة التحكم">
      <ul className="space-y-0.5">
        {ITEMS.filter((i) => isAdmin || !i.adminOnly).map((item) => {
          const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-[2px] px-3 py-2.5 text-sm transition-colors",
                  active ? "bg-ivory/10 text-ivory" : "text-ivory/70 hover:bg-ivory/5 hover:text-ivory",
                )}
              >
                <Icon className={cn("size-[18px]", active ? "text-champagne" : "")} strokeWidth={1.5} aria-hidden />
                <span className="flex-1">{item.label}</span>
                {item.badge === "leads" && newLeads > 0 ? (
                  <span className="num min-w-6 rounded-[2px] bg-bronze px-1.5 text-center text-xs leading-5 text-ivory" aria-label={`${newLeads} طلب جديد`}>
                    {newLeads.toLocaleString("ar-SA-u-nu-arab")}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Off-canvas navigation for small screens. */
export function MobileNav({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // Close the menu when the route changes.
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="grid size-10 place-items-center rounded-[2px] text-ink hover:bg-paper-2 lg:hidden"
        aria-label="فتح القائمة"
        aria-expanded={open}
        aria-controls="admin-mobile-nav"
      >
        <Menu className="size-5" aria-hidden />
      </button>
      <div
        className={cn("fixed inset-0 z-50 lg:hidden", open ? "visible" : "invisible")}
        aria-hidden={!open}
      >
        <div
          className={cn("absolute inset-0 bg-ink/50 transition-opacity duration-200", open ? "opacity-100" : "opacity-0")}
          onClick={() => setOpen(false)}
        />
        <div
          id="admin-mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="القائمة"
          className={cn(
            "absolute inset-y-0 start-0 flex w-72 max-w-[85vw] flex-col bg-forest-3 p-4 transition-transform duration-300 ease-out-soft",
            open ? "translate-x-0" : "ltr:-translate-x-full rtl:translate-x-full",
          )}
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mb-4 grid size-10 place-items-center self-end rounded-[2px] text-ivory/80 hover:bg-ivory/10"
            aria-label="إغلاق القائمة"
          >
            <X className="size-5" aria-hidden />
          </button>
          {open ? children : null}
        </div>
      </div>
    </>
  );
}
