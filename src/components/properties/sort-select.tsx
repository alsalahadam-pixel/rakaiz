"use client";

import { useRouter } from "next/navigation";
import { SORTS, type Sort } from "@/lib/filters";
import { useI18n } from "@/components/site/i18n-provider";

/** Changes the sort order while keeping the active filters (and resetting to page 1). */
export function SortSelect({ value, hrefs }: { value: Sort; hrefs: Record<Sort, string> }) {
  const { t } = useI18n();
  const router = useRouter();
  return (
    <label className="flex items-center gap-3 text-sm text-muted">
      <span className="whitespace-nowrap">{t.sort.label}</span>
      <select
        className="field-input h-10 min-h-10 w-auto py-0 text-sm text-ink"
        value={value}
        onChange={(e) => router.push(hrefs[e.target.value as Sort], { scroll: false })}
      >
        {SORTS.map((s) => (
          <option key={s} value={s}>
            {t.sort[s]}
          </option>
        ))}
      </select>
    </label>
  );
}
