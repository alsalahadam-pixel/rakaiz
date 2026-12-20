"use client";

import { useState, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { parseNumber } from "@/lib/format";

const grouping = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

/**
 * Numeric text input that accepts Arabic-Indic or Latin digits, shows thousands
 * separators while not being edited, and reports what the visitor types to the parent.
 *
 * While focused it shows a local draft that starts as exactly the text on screen, so
 * focusing never rewrites the value: a selection made by tabbing in or select-all
 * survives, and typing replaces the number instead of appending to it.
 */
export function NumberInput({
  value,
  onValueChange,
  suffix,
  className,
  group = true,
  ...props
}: Omit<ComponentProps<"input">, "value" | "onChange" | "type"> & {
  value: string;
  onValueChange: (raw: string) => void;
  suffix?: string;
  group?: boolean;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const n = parseNumber(value);
  const formatted = group && n != null ? grouping.format(n) : value;
  return (
    <div className="relative">
      <input
        {...props}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        dir="ltr"
        value={draft ?? formatted}
        onFocus={(e) => {
          setDraft(e.currentTarget.value);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setDraft(null);
          props.onBlur?.(e);
        }}
        onChange={(e) => {
          const next = e.target.value.replace(/[^\d٠-٩۰-۹.,٫٬\s-]/g, "");
          setDraft(next);
          onValueChange(next);
        }}
        className={cn("field-input num text-right", suffix && "pl-14", className)}
      />
      {suffix ? (
        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm text-muted" aria-hidden>
          {suffix}
        </span>
      ) : null}
    </div>
  );
}
