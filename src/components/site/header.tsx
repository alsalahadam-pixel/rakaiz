"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Calculator, ChevronDown, Landmark, Menu, Phone, X } from "lucide-react";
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

/** On wide screens the two calculators share one disclosure, so the row fits in both languages. */
const DESKTOP_NAV = [
  ["/", "home"],
  ["/properties", "properties"],
  ["/projects", "projects"],
  ["/services", "services"],
  ["tools", "tools"],
  ["/about", "about"],
  ["/contact", "contact"],
] as const;

const TOOLS = [
  ["/roi-calculator", "roi", "roiHint", Calculator],
  ["/mortgage-calculator", "mortgage", "mortgageHint", Landmark],
] as const;

export function Header({ phone }: { phone: string }) {
  const { locale, t } = useI18n();
  const pathname = usePathname() ?? "/";
  const path = stripLocale(pathname);
  const [open, setOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toolsRef = useRef<HTMLLIElement>(null);
  const lastPointer = useRef("");
  // Close the menus when the route changes.
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
    setToolsOpen(false);
  }

  useEffect(() => {
    if (!toolsOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (!toolsRef.current?.contains(e.target as Node)) setToolsOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setToolsOpen(false);
        toolsRef.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [toolsOpen]);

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
          scrolled ? "border-line shadow-[0_1px_0_rgb(51_58_66/0.05),0_12px_30px_-24px_rgb(88_17_26/0.25)]" : "border-transparent",
        )}
      >
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-3 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-cream">
          {t.nav.skip}
        </a>
        <div className="container-site flex h-[4.5rem] items-center justify-between gap-6 lg:h-20">
          <Link href={localePath(locale, "/")} className="shrink-0" aria-label={t.meta.companyName}>
            <Logo locale={locale} />
          </Link>

          <nav aria-label={t.nav.menu} className="hidden xl:block">
            <ul className="flex items-center gap-0.5">
              {DESKTOP_NAV.map(([href, key]) => {
                const itemCls = (active: boolean) =>
                  cn(
                    "relative whitespace-nowrap px-3 py-2 text-[0.93rem] text-ink-2 transition-colors hover:text-burgundy",
                    "after:absolute after:inset-x-3 after:-bottom-0.5 after:h-px after:origin-center after:scale-x-0 after:bg-gold after:transition-transform after:duration-300",
                    active && "text-burgundy after:scale-x-100",
                  );
                if (href === "tools") {
                  const active = TOOLS.some(([h]) => isActive(h));
                  return (
                    <li
                      key={href}
                      ref={toolsRef}
                      className="relative"
                      onPointerEnter={(e) => e.pointerType === "mouse" && setToolsOpen(true)}
                      onPointerLeave={(e) => e.pointerType === "mouse" && setToolsOpen(false)}
                    >
                      <button
                        type="button"
                        aria-expanded={toolsOpen}
                        aria-controls="tools-menu"
                        onPointerDown={(e) => (lastPointer.current = e.pointerType)}
                        onClick={() => {
                          // A mouse has already opened it on hover; a click should not snap it shut.
                          if (lastPointer.current === "mouse") setToolsOpen(true);
                          else setToolsOpen((v) => !v);
                          lastPointer.current = "";
                        }}
                        className={cn(itemCls(active), "inline-flex items-center gap-1.5")}
                      >
                        {t.nav.tools}
                        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform duration-300", toolsOpen && "rotate-180")} aria-hidden />
                      </button>
                      <div
                        id="tools-menu"
                        className={cn(
                          "absolute start-0 top-full z-50 pt-3 transition-[opacity,transform,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                          toolsOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0",
                        )}
                      >
                        <ul className="w-[22rem] bg-ivory p-2 shadow-panel ring-1 ring-line">
                          {TOOLS.map(([toolHref, label, hint, Icon]) => (
                            <li key={toolHref}>
                              <Link
                                href={localePath(locale, toolHref)}
                                aria-current={isActive(toolHref) ? "page" : undefined}
                                tabIndex={toolsOpen ? 0 : -1}
                                className="group flex items-start gap-4 p-3 transition-colors hover:bg-paper-2 aria-[current=page]:bg-paper-2"
                              >
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-gold/50 text-gold-deep transition-colors group-hover:border-burgundy group-hover:bg-burgundy group-hover:text-gold">
                                  <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden />
                                </span>
                                <span>
                                  <span className="block font-medium text-ink group-hover:text-burgundy">{t.nav[label]}</span>
                                  <span className="mt-0.5 block text-sm leading-snug text-muted">{t.nav[hint]}</span>
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </li>
                  );
                }
                return (
                  <li key={href}>
                    <Link href={localePath(locale, href)} aria-current={isActive(href) ? "page" : undefined} className={itemCls(isActive(href))}>
                      {t.nav[key]}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href={localePath(other, path)}
              hrefLang={other}
              lang={other}
              aria-label={t.nav.switchLanguageLabel}
              className="hidden h-10 items-center px-3 text-sm text-ink-2 hover:text-burgundy sm:inline-flex"
            >
              {t.nav.switchLanguage}
            </Link>
            <Link href={localePath(locale, "/contact#consultation")} className={buttonClasses("primary", "md", "max-md:hidden")}>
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
                  className={cn("flex items-center justify-between py-4 text-lg", isActive(href) ? "text-burgundy" : "text-ink")}
                >
                  {t.nav[key]}
                  {isActive(href) ? <span className="h-1.5 w-1.5 bg-gold" aria-hidden /> : null}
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
