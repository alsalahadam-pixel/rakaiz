/** Arabic labels used across the admin dashboard (the dashboard is Arabic-only). */
import { getDictionary } from "@/lib/i18n";
import type { LeadStatus, LeadType } from "@/lib/catalog";

export const ar = getDictionary("ar");

export const LEAD_STATUS_LABEL: Record<LeadStatus, string> = {
  new: "جديد",
  contacted: "تم التواصل",
  in_progress: "قيد المتابعة",
  completed: "مكتمل",
  closed: "مغلق",
};

export const LEAD_STATUS_TONE: Record<LeadStatus, "bronze" | "neutral" | "warning" | "success" | "forest"> = {
  new: "bronze",
  contacted: "neutral",
  in_progress: "warning",
  completed: "success",
  closed: "neutral",
};

export const LEAD_TYPE_LABEL: Record<LeadType, string> = ar.leadTypes as Record<LeadType, string>;

export const NOTE_KIND_LABEL = { note: "ملاحظة", call: "اتصال", follow_up: "متابعة", status_change: "تغيير حالة" } as const;

export const ROLE_LABEL = { admin: "مدير", editor: "محرر" } as const;

export const RATE_STATUS_LABEL = { demo: "تجريبي", indicative: "استرشادي موثّق" } as const;

export const RATE_STRUCTURE_LABEL = { fixed: "ثابت", variable: "متغير", hybrid: "مختلط" } as const;

export const SERVICE_ICON_LABEL: Record<string, string> = {
  handshake: "مصافحة (وساطة)",
  "trending-up": "نمو (استثمار)",
  building: "مبنى (تطوير)",
  key: "مفتاح (إدارة أملاك)",
  landmark: "مصرف (تمويل)",
  "arrow-left-right": "تبادل (بيع وشراء)",
  gem: "جوهرة (فرص)",
  home: "منزل",
  "file-check": "مستند (توثيق)",
  compass: "بوصلة (استشارات)",
};

export function options<T extends string>(values: readonly T[], labels: Record<string, string>) {
  return values.map((v) => ({ value: v, label: labels[v] ?? v }));
}
