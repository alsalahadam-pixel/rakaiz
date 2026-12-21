"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { LeadForm, type LeadFormProps } from "@/components/site/lead-form";
import { useI18n } from "@/components/site/i18n-provider";

type Mode = "info" | "consultation";

/**
 * Two actions share one form area: "request information" and "schedule a consultation".
 * Links to #request-info / #schedule-consultation select the matching mode.
 */
export function InquiryTabs({
  type,
  source,
  hidden,
  infoTitle,
  consultTitle,
  infoMessage,
}: {
  type: LeadFormProps["type"];
  source: string;
  hidden: LeadFormProps["hidden"];
  infoTitle: string;
  consultTitle: string;
  infoMessage: string;
}) {
  const { t } = useI18n();
  const [mode, setMode] = useState<Mode>("info");

  useEffect(() => {
    const sync = () => {
      if (window.location.hash === "#schedule-consultation") setMode("consultation");
      if (window.location.hash === "#request-info") setMode("info");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const tabs: [Mode, string][] = [
    ["info", infoTitle],
    ["consultation", consultTitle],
  ];

  return (
    <div className="relative">
      <span id="request-info" className="absolute -top-28" aria-hidden />
      <span id="schedule-consultation" className="absolute -top-28" aria-hidden />
      <div role="tablist" aria-label={t.forms.inquiryType} className="flex border-b border-line">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`tab-${key}`}
            aria-selected={mode === key}
            aria-controls={`panel-${key}`}
            onClick={() => setMode(key)}
            className={cn(
              "-mb-px border-b-2 px-4 py-3 text-[0.95rem] transition-colors",
              mode === key ? "border-burgundy text-burgundy" : "border-transparent text-muted hover:text-ink",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${mode}`} aria-labelledby={`tab-${mode}`} className="pt-6">
        <LeadForm
          key={mode}
          type={type}
          source={`${source}:${mode}`}
          hidden={{ ...hidden, details: { ...(hidden?.details ?? {}), intent: mode } }}
          defaults={{ message: mode === "info" ? infoMessage : undefined }}
          submitLabel={mode === "info" ? infoTitle : consultTitle}
        />
      </div>
    </div>
  );
}
