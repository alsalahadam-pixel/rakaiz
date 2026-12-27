"use client";

import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { BUDGET_RANGES, PROPERTY_TYPES } from "@/lib/catalog";
import { localePath } from "@/lib/i18n/config";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/components/site/i18n-provider";

/**
 * Works as a plain GET form without JavaScript; with JavaScript it drops empty
 * fields so the results URL stays clean.
 */
export function HeroSearch({ cities }: { cities: { slug: string; name: string }[] }) {
  const { locale, t } = useI18n();
  const router = useRouter();
  const action = localePath(locale, "/properties");

  const selectCls =
    "select-bare h-12 w-full border-0 bg-transparent text-[0.98rem] text-ink focus:outline-none";

  const fields = [
    {
      name: "city",
      label: t.hero.location,
      options: [["", t.hero.anyLocation], ...cities.map((c) => [c.slug, c.name])],
    },
    {
      name: "type",
      label: t.hero.type,
      options: [["", t.hero.anyType], ...PROPERTY_TYPES.map((k) => [k, t.propertyTypes[k]])],
    },
    {
      name: "purpose",
      label: t.hero.purpose,
      options: [
        ["", t.hero.anyPurpose],
        ["residential", t.purposes.residential],
        ["investment", t.purposes.investment],
      ],
    },
    {
      name: "method",
      label: t.hero.method,
      options: [
        ["", t.hero.anyMethod],
        ["cash", t.purchaseMethods.cash],
        ["financing", t.purchaseMethods.financing],
      ],
    },
    {
      name: "budget",
      label: t.hero.budget,
      options: [["", t.hero.anyBudget], ...BUDGET_RANGES.map((b) => [b.key, t.budgets[b.key]])],
    },
  ];

  return (
    <form
      action={action}
      method="get"
      role="search"
      aria-label={t.hero.searchTitle}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const q = new URLSearchParams();
        for (const [k, v] of data.entries()) if (typeof v === "string" && v) q.set(k, v);
        const qs = q.toString();
        router.push(qs ? `${action}?${qs}` : action);
      }}
      className="bg-ivory shadow-panel ring-1 ring-line"
    >
      <div className="grid grid-cols-2 lg:grid-cols-[repeat(5,minmax(0,1fr))_auto]">
        {fields.map((f, i) => (
          <label
            key={f.name}
            className={`group relative block border-line px-4 pt-3 transition-colors focus-within:bg-paper/70 hover:bg-paper/50 md:px-5 lg:border-e ${
              i === 4 ? "col-span-2 border-b md:col-span-1 md:border-b-0 lg:col-span-1" : `border-b lg:border-b-0 ${i % 2 === 0 ? "border-e" : ""}`
            }`}
          >
            <span className="block text-xs font-medium text-muted">{f.label}</span>
            <select name={f.name} defaultValue="" className={selectCls}>
              {f.options.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        ))}
        <div className="col-span-2 p-3 md:col-span-1 lg:flex lg:items-stretch">
          <Button type="submit" size="lg" className="h-full min-h-13 w-full lg:w-auto lg:px-8">
            <Search className="h-4 w-4" aria-hidden />
            {t.hero.submit}
          </Button>
        </div>
      </div>
    </form>
  );
}
