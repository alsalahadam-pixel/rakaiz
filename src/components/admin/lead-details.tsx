import { formatNumber } from "@/lib/format";

const LABELS: Record<string, string> = {
  calculator: "الحاسبة",
  customer: "بيانات العميل",
  financing: "نتيجة التمويل",
  inputs: "المدخلات",
  results: "النتائج",
  property: "العقار",
  nationality: "الجنسية",
  homeType: "نوع المسكن",
  monthlySalary: "الراتب الشهري",
  monthlyObligations: "الالتزامات الشهرية",
  age: "العمر",
  lender: "الجهة",
  rateStatus: "حالة المعدل",
  annualRatePercent: "المعدل السنوي %",
  rateKind: "نوع المعدل",
  termYears: "المدة (سنة)",
  propertyPrice: "سعر العقار",
  downPayment: "الدفعة الأولى",
  financedAmount: "مبلغ التمويل",
  monthlyInstallment: "القسط الشهري",
  totalPayments: "إجمالي المدفوعات",
  totalProfit: "إجمالي الربح",
  transactionCosts: "تكاليف الشراء",
  debtRatioPercent: "نسبة الاستقطاع %",
  price: "سعر الشراء",
  annualRent: "الإيجار السنوي",
  maintenance: "الصيانة",
  management: "الإدارة",
  otherExpenses: "مصاريف أخرى",
  acquisitionCosts: "تكاليف الاستحواذ",
  grossYieldPercent: "العائد الإجمالي %",
  netYieldPercent: "صافي العائد %",
  noi: "صافي الدخل التشغيلي",
  paybackYears: "فترة الاسترداد (سنة)",
  cashOnCashPercent: "العائد النقدي %",
};

const VALUE_LABELS: Record<string, string> = {
  mortgage: "حاسبة التمويل",
  roi: "حاسبة العائد",
  saudi: "سعودي",
  non_saudi: "غير سعودي",
  first: "المسكن الأول",
  additional: "مسكن إضافي",
  demo: "تجريبي",
  indicative: "استرشادي",
  custom: "معدل أدخله العميل",
  apr: "APR",
  reducing: "متناقص",
  flat: "ثابت",
};

function render(value: unknown): string {
  if (value == null || value === "") return "—";
  if (typeof value === "number") return formatNumber(value, "ar", 2);
  if (typeof value === "boolean") return value ? "نعم" : "لا";
  if (typeof value === "string") return VALUE_LABELS[value] ?? value;
  return JSON.stringify(value);
}

/** Readable view of the JSON `details` attached to calculator leads. */
export function LeadDetails({ details }: { details: Record<string, unknown> }) {
  const entries = Object.entries(details);
  if (entries.length === 0) return null;
  const flat = entries.filter(([, v]) => typeof v !== "object" || v === null);
  const groups = entries.filter(([, v]) => v && typeof v === "object" && !Array.isArray(v)) as [string, Record<string, unknown>][];
  return (
    <div className="space-y-5">
      {flat.length ? <Dl rows={flat} /> : null}
      {groups.map(([key, obj]) => (
        <div key={key}>
          <p className="mb-2 text-xs font-semibold text-gold-deep">{LABELS[key] ?? key}</p>
          <Dl rows={Object.entries(obj)} />
        </div>
      ))}
    </div>
  );
}

function Dl({ rows }: { rows: [string, unknown][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-3 border-b border-line pb-1.5">
          <dt className="text-muted">{LABELS[k] ?? k}</dt>
          <dd className="num text-end">{render(v)}</dd>
        </div>
      ))}
    </dl>
  );
}
