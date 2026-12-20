"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Phone } from "lucide-react";
import { cn } from "@/lib/cn";
import { localePath, stripLocale } from "@/lib/i18n/config";
import { buttonClasses } from "@/components/ui/button";
import { Logo } from "./logo";
import { useI18n } from "./i18n-provider";

const NAV = [
  ["/", "home"],
  ["/properties", "properties"],
  ["/projects", "projects"],
  ["/services", "services"],
  ["/roi-calculator", "roi"],
  ["/mortgage-calculator", "mortgage"],
  ["/about", "about"],
  ["/contact", "contact"],
] as const;

export function Header({ phone }: { phone: string }) {
  const { locale, t } = useI18n();
  const pathname = usePathname() ?? "/";
  const path = stripLocale(pathname);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // Close the menu when the route changes.
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));
  const other = locale === "ar" ? "en" : "ar";

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 border-b bg-paper/92 backdrop-blur-md transition-[border-color,box-shadow] duration-300",
          scrolled ? "border-line shadow-[0_1px_0_rgb(23_32_28/0.04)]" : "border-transparent",
        )}
      >
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-3 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-ivory">
          {t.nav.skip}
        </a>
        <div className="container-site flex h-[4.5rem] items-center justify-between gap-6 lg:h-20">
          <Link href={localePath(locale, "/")} className="shrink-0" aria-label={t.meta.siteName}>
            <Logo locale={locale} />
          </Link>

          <nav aria-label={t.nav.menu} className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {NAV.map(([href, key]) => (
                <li key={href}>
                  <Link
                    href={localePath(locale, href)}
                    aria-current={isActive(href) ? "page" : undefined}
                    className={cn(
                      "relative px-3 py-2 text-[0.93rem] text-ink-2 transition-colors hover:text-forest",
                      "after:absolute after:inset-x-3 after:-bottom-0.5 after:h-px after:origin-center after:scale-x-0 after:bg-bronze after:transition-transform after:duration-300",
                      isActive(href) && "text-forest after:scale-x-100",
                    )}
                  >
                    {t.nav[key]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href={localePath(other, path)}
              hrefLang={other}
              lang={other}
              aria-label={t.nav.switchLanguageLabel}
              className="hidden h-10 items-center px-3 text-sm text-ink-2 hover:text-forest sm:inline-flex"
            >
              {t.nav.switchLanguage}
            </Link>
            <Link href={localePath(locale, "/contact#consultation")} className={buttonClasses("primary", "md", "hidden md:inline-flex")}>
              {t.nav.consult}
            </Link>
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center text-ink xl:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? t.nav.close : t.nav.menu}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

      </header>
      {/* Outside <header>: its backdrop-filter would make it the containing block of this fixed panel. */}
      <div
        id="mobile-nav"
        className={cn(
          "fixed inset-x-0 bottom-0 top-[4.5rem] z-40 overflow-y-auto bg-paper transition-[opacity,visibility] duration-300 lg:top-20 xl:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <nav aria-label={t.nav.menu} className="container-site flex min-h-full flex-col py-6">
          <ul className="divide-y divide-line border-y border-line">
            {NAV.map(([href, key]) => (
              <li key={href}>
                <Link
                  href={localePath(locale, href)}
                  aria-current={isActive(href) ? "page" : undefined}
                  tabIndex={open ? 0 : -1}
                  className={cn("flex items-center justify-between py-4 text-lg", isActive(href) ? "text-forest" : "text-ink")}
                >
                  {t.nav[key]}
                  {isActive(href) ? <span className="h-1.5 w-1.5 bg-bronze" aria-hidden /> : null}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 grid gap-3">
            <Link href={localePath(locale, "/contact#consultation")} tabIndex={open ? 0 : -1} className={buttonClasses("primary", "lg", "w-full")}>
              {t.nav.consult}
            </Link>
            <a href={`tel:${phone}`} tabIndex={open ? 0 : -1} className={buttonClasses("outline", "lg", "w-full")}>
              <Phone className="h-4 w-4" aria-hidden />
              <span dir="ltr">{phone}</span>
            </a>
            <Link href={localePath(other, path)} hrefLang={other} lang={other} tabIndex={open ? 0 : -1} className="mt-2 py-3 text-center text-ink-2">
              {t.nav.switchLanguage}
            </Link>
          </div>
        </nav>
      </div>
    </>
  );
}
