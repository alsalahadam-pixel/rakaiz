"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { AVAILABILITY, PROPERTY_TYPES } from "@/lib/catalog";
import type { PropertyFilters } from "@/lib/filters";
import { localePath } from "@/lib/i18n/config";
import { formatNumber } from "@/lib/format";
import { Button, buttonClasses } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { useI18n } from "@/components/site/i18n-provider";
import { cn } from "@/lib/cn";
import Link from "next/link";

export interface CityOption {
  slug: string;
  name: string;
  neighborhoods: { slug: string; name: string }[];
}

export function FiltersPanel({ cities, filters, activeCount }: { cities: CityOption[]; filters: PropertyFilters; activeCount: number }) {
  const { locale, t } = useI18n();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [city, setCity] = useState(filters.city ?? "");
  const action = localePath(locale, "/properties");
  const hoods = cities.find((c) => c.slug === city)?.neighborhoods ?? [];
  const f = t.properties;

  return (
    <div>
      <Button variant="outline" className="w-full lg:hidden" aria-expanded={open} aria-controls="property-filters" onClick={() => setOpen((v) => !v)}>
        <SlidersHorizontal className="h-4 w-4" aria-hidden />
        {f.showFilters}
        {activeCount > 0 ? <span className="num bg-burgundy px-1.5 text-xs leading-5 text-paper">{formatNumber(activeCount, locale)}</span> : null}
      </Button>

      <form
        id="property-filters"
        action={action}
        method="get"
        aria-label={f.filters}
        className={cn("mt-4 bg-ivory p-5 ring-1 ring-line lg:mt-0 lg:block lg:p-6", open ? "block" : "hidden")}
        onSubmit={(e) => {
          e.preventDefault();
          const q = new URLSearchParams();
          for (const [k, v] of new FormData(e.currentTarget).entries()) if (typeof v === "string" && v.trim()) q.set(k, v.trim());
          const qs = q.toString();
          setOpen(false);
          router.push(qs ? `${action}?${qs}` : action, { scroll: false });
        }}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-sans text-base font-medium">{f.filters}</h2>
          <button type="button" className="inline-flex h-9 w-9 items-center justify-center lg:hidden" aria-label={t.common.close} onClick={() => setOpen(false)}>
            <X className="h-5 w-5" />
          </button>
        </div>
        {filters.sort !== "newest" ? <input type="hidden" name="sort" value={filters.sort} /> : null}
        {filters.project ? <input type="hidden" name="project" value={filters.project} /> : null}

        <div className="mt-5 grid gap-4">
          <Field label={f.city} htmlFor="f-city">
            <Select id="f-city" name="city" value={city} onChange={(e) => setCity(e.target.value)}>
              <option value="">{t.hero.anyLocation}</option>
              {cities.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={f.neighborhood} htmlFor="f-neighborhood">
            <Select id="f-neighborhood" name="neighborhood" key={city} defaultValue={city === filters.city ? filters.neighborhood ?? "" : ""} disabled={hoods.length === 0}>
              <option value="">{f.anyNeighborhood}</option>
              {hoods.map((h) => (
                <option key={h.slug} value={h.slug}>
                  {h.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={f.type} htmlFor="f-type">
            <Select id="f-type" name="type" defaultValue={filters.type ?? ""}>
              <option value="">{t.hero.anyType}</option>
              {PROPERTY_TYPES.map((k) => (
                <option key={k} value={k}>
                  {t.propertyTypes[k]}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={f.minPrice} htmlFor="f-minPrice">
              <Input id="f-minPrice" name="minPrice" inputMode="numeric" defaultValue={filters.minPrice ?? ""} placeholder="0" />
            </Field>
            <Field label={f.maxPrice} htmlFor="f-maxPrice">
              <Input id="f-maxPrice" name="maxPrice" inputMode="numeric" defaultValue={filters.maxPrice ?? ""} placeholder="∞" />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label={f.minBedrooms} htmlFor="f-minBedrooms">
              <Select id="f-minBedrooms" name="minBedrooms" defaultValue={filters.minBedrooms ? String(filters.minBedrooms) : ""}>
                <option value="">{f.bedroomsAny}</option>
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {formatNumber(n, locale)}+
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={f.minArea} htmlFor="f-minArea">
              <Input id="f-minArea" name="minArea" inputMode="numeric" defaultValue={filters.minArea ?? ""} placeholder="0" />
            </Field>
          </div>
          <Field label={f.purchaseType} htmlFor="f-method">
            <Select id="f-method" name="method" defaultValue={filters.method ?? ""}>
              <option value="">{t.hero.anyMethod}</option>
              <option value="cash">{t.purchaseMethods.cash}</option>
              <option value="financing">{t.purchaseMethods.financing}</option>
            </Select>
          </Field>
          <Field label={f.purpose} htmlFor="f-purpose">
            <Select id="f-purpose" name="purpose" defaultValue={filters.purpose ?? ""}>
              <option value="">{t.hero.anyPurpose}</option>
              <option value="residential">{t.purposes.residential}</option>
              <option value="investment">{t.purposes.investment}</option>
            </Select>
          </Field>
          <Field label={f.availability} htmlFor="f-availability">
            <Select id="f-availability" name="availability" defaultValue={filters.availability ?? ""}>
              <option value="">{t.common.any}</option>
              {AVAILABILITY.map((k) => (
                <option key={k} value={k}>
                  {t.availability[k]}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="mt-6 grid gap-2">
          <Button type="submit" size="lg" className="w-full">
            {f.applyFilters}
          </Button>
          {activeCount > 0 ? (
            <Link href={action} className={buttonClasses("ghost", "md", "w-full")} scroll={false}>
              {f.clearFilters}
            </Link>
          ) : null}
        </div>
      </form>
    </div>
  );
}
