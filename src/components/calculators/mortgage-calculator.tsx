"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, ArrowLeft, ArrowRight, Check, CheckCircle2, ExternalLink, Info } from "lucide-react";
import {
  amortizationSchedule,
  assessAffordability,
  calculateFinancing,
  calculateTransactionCosts,
  monthlyInstallmentFlat,
  monthlyInstallmentReducing,
} from "@/lib/finance/mortgage";
import type { RateKind, RateStructure } from "@/lib/catalog";
import type { CalculatorSettings } from "@/lib/types";
import { currencyLabel, formatDate, formatNumber, formatPercent, formatPrice, parseNumber } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Select } from "@/components/ui/field";
import { NumberInput } from "@/components/ui/number-input";
import { LeadForm } from "@/components/site/lead-form";
import { useI18n } from "@/components/site/i18n-provider";

export interface MortgageBank {
  id: string;
  name: string;
  logo: string | null;
  rate: number | null;
  kind: RateKind;
  structure: RateStructure;
  maxTerm: number | null;
  notes: string;
  sourceUrl: string | null;
  lastVerified: string | null;
  demo: boolean;
}

interface Props {
  banks: MortgageBank[];
  settings: CalculatorSettings;
  initial: { price?: number; propertyId?: string; propertyTitle?: string; propertySlug?: string };
}

type Nationality = "saudi" | "non_saudi";
type HomeType = "first" | "additional";
type Errors = Partial<Record<"salary" | "age" | "bank" | "rate" | "price" | "down" | "term", string>>;

const CUSTOM = "custom";
const STEP_COUNT = 5;

export function MortgageCalculator({ banks, settings: c, initial }: Props) {
  const { locale, t } = useI18n();
  const m = t.mortgage;
  const cur = currencyLabel(locale);
  const P = (n: number) => formatPrice(n, locale);
  const pct = (n: number, d = 2) => formatPercent(n, locale, d);
  const num = (n: number, d = 0) => formatNumber(n, locale, d);

  const [step, setStep] = useState(1);
  const [reached, setReached] = useState(1);
  const [errors, setErrors] = useState<Errors>({});
  const topRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Step 1 — customer
  const [nationality, setNationality] = useState<Nationality>("saudi");
  const [homeType, setHomeType] = useState<HomeType>("first");
  const [salary, setSalary] = useState("");
  const [obligations, setObligations] = useState("");
  const [age, setAge] = useState("");

  // Step 2 — lender
  const [bankId, setBankId] = useState("");
  const [sortBy, setSortBy] = useState<"rate" | "name">("rate");
  const [customRate, setCustomRate] = useState("");
  const [customKind, setCustomKind] = useState<RateKind>("reducing");

  // Step 3 — property & financing
  const [price, setPrice] = useState(initial.price ? String(Math.round(initial.price)) : "");
  const [down, setDown] = useState("");
  const [downTouched, setDownTouched] = useState(false);
  const [term, setTerm] = useState("");
  const [rett, setRett] = useState(String(c.rett_percent));
  const [brokerage, setBrokerage] = useState(String(c.brokerage_percent));
  const [otherFees, setOtherFees] = useState("");
  const [showSchedule, setShowSchedule] = useState(false);

  // ---- Derived values -------------------------------------------------------
  const salaryN = parseNumber(salary) ?? 0;
  const obligationsN = Math.max(0, parseNumber(obligations) ?? 0);
  const ageN = parseNumber(age) ?? 0;
  const minDownPct =
    nationality === "non_saudi"
      ? c.min_down_payment_non_saudi
      : homeType === "first"
        ? c.min_down_payment_first_home
        : c.min_down_payment_additional;

  const isCustom = bankId === CUSTOM;
  const bank = isCustom ? null : (banks.find((b) => b.id === bankId) ?? null);
  const rateN = isCustom ? parseNumber(customRate) : (bank?.rate ?? null);
  const kind: RateKind = isCustom ? customKind : (bank?.kind ?? "reducing");

  const priceN = parseNumber(price) ?? 0;
  const downN = downTouched ? (parseNumber(down) ?? 0) : Math.round((priceN * minDownPct) / 100);
  const termByAge = ageN > 0 ? Math.floor(c.max_age_at_maturity - ageN) : c.max_term_years;
  const maxTerm = Math.max(1, Math.min(c.max_term_years, bank?.maxTerm ?? c.max_term_years, termByAge));
  const termN = Math.min(maxTerm, Math.max(1, Math.round(parseNumber(term) ?? Math.min(c.default_term_years, maxTerm))));

  const financing = useMemo(
    () => calculateFinancing({ propertyPrice: priceN, downPayment: downN, annualRatePercent: rateN ?? 0, rateKind: kind, termYears: termN }),
    [priceN, downN, rateN, kind, termN],
  );
  const costs = useMemo(
    () =>
      calculateTransactionCosts(priceN, {
        rettPercent: parseNumber(rett) ?? 0,
        brokeragePercent: parseNumber(brokerage) ?? 0,
        vatOnBrokeragePercent: c.vat_on_brokerage_percent,
        otherFees: parseNumber(otherFees) ?? 0,
      }),
    [priceN, rett, brokerage, otherFees, c.vat_on_brokerage_percent],
  );
  const downPct = priceN > 0 ? (downN / priceN) * 100 : 0;
  const afford = assessAffordability({
    monthlySalary: salaryN,
    monthlyObligations: obligationsN,
    monthlyInstallment: financing.monthlyInstallment,
    maxDebtRatioPercent: c.max_dbr_percent,
    age: ageN,
    termYears: termN,
    maxAgeAtMaturity: c.max_age_at_maturity,
    downPaymentPercent: downPct,
    minDownPaymentPercent: minDownPct,
  });
  const totalAcquisition = downN + financing.totalPayments + costs.total;
  const schedule = useMemo(
    () => (showSchedule ? amortizationSchedule(financing.financedAmount, rateN ?? 0, financing.months, kind) : []),
    [showSchedule, financing.financedAmount, financing.months, rateN, kind],
  );

  const sortedBanks = useMemo(() => {
    const list = [...banks];
    if (sortBy === "name") list.sort((a, b) => a.name.localeCompare(b.name, locale));
    else list.sort((a, b) => (a.rate ?? Infinity) - (b.rate ?? Infinity) || a.name.localeCompare(b.name, locale));
    return list;
  }, [banks, sortBy, locale]);
  const anyDemo = banks.some((b) => b.demo && b.rate != null);
  const bankName = isCustom ? m.customRate : (bank?.name ?? "—");

  // ---- Navigation -----------------------------------------------------------
  function validate(s: number): Errors {
    const e: Errors = {};
    if (s === 1) {
      if (!(salaryN > 0 && salaryN < 10_000_000)) e.salary = m.validation.salary;
      if (!(ageN >= 18 && ageN <= 75)) e.age = m.validation.age;
    }
    if (s === 2) {
      if (!bankId) e.bank = m.validation.bank;
      else if (isCustom && (rateN == null || rateN < 0 || rateN > 30)) e.rate = m.validation.rate;
      else if (!isCustom && rateN == null) e.bank = m.validation.bank;
    }
    if (s === 3) {
      if (!(priceN > 0 && priceN < 1e11)) e.price = m.validation.price;
      else if (downN < 0 || downN >= priceN) e.down = m.validation.down;
      if (!(termN >= 1 && termN <= maxTerm)) e.term = m.validation.term;
    }
    return e;
  }

  function goTo(target: number) {
    for (let s = 1; s < Math.min(target, 4); s++) {
      const e = validate(s);
      if (Object.keys(e).length) {
        setErrors(e);
        setStep(s);
        setReached((r) => Math.max(r, s));
        return;
      }
    }
    setErrors({});
    setStep(target);
    setReached((r) => Math.max(r, target));
  }

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const top = topRef.current;
    if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView({ behavior: "smooth", block: "start" });
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  // Live installment preview for the summary panel (no validation side effects).
  const previewReady = rateN != null && priceN > 0 && downN < priceN;
  const preview = previewReady
    ? kind === "flat"
      ? monthlyInstallmentFlat(priceN - downN, rateN, termN * 12)
      : monthlyInstallmentReducing(priceN - downN, rateN, termN * 12)
    : null;

  const leadDetails = {
    calculator: "mortgage",
    customer: { nationality, homeType, monthlySalary: salaryN, monthlyObligations: obligationsN, age: ageN },
    financing: {
      lender: isCustom ? "custom" : (bank?.name ?? null),
      rateStatus: isCustom ? "custom" : bank?.demo ? "demo" : "indicative",
      annualRatePercent: rateN,
      rateKind: kind,
      termYears: termN,
      propertyPrice: priceN,
      downPayment: downN,
      financedAmount: Math.round(financing.financedAmount),
      monthlyInstallment: Math.round(financing.monthlyInstallment),
      totalPayments: Math.round(financing.totalPayments),
      totalProfit: Math.round(financing.totalProfit),
      transactionCosts: Math.round(costs.total),
      debtRatioPercent: Number.isFinite(afford.debtRatioPercent) ? +afford.debtRatioPercent.toFixed(1) : null,
    },
    property: initial.propertySlug ?? null,
  };

  const stepTitle = [m.customerTitle, m.bankTitle, m.propertyTitle, m.resultsTitle, m.leadTitle][step - 1];

  return (
    <div ref={topRef} className="scroll-mt-28">
      {/* Stepper */}
      <nav aria-label={m.title}>
        <ol className="grid grid-cols-5 gap-2 md:gap-3">
          {m.steps.map((label, i) => {
            const n = i + 1;
            const current = n === step;
            const done = n < step || (n <= reached && n !== step);
            const enabled = n <= reached || n === step + 1;
            return (
              <li key={label}>
                <button
                  type="button"
                  onClick={() => goTo(n)}
                  disabled={!enabled || current}
                  aria-current={current ? "step" : undefined}
                  className="group flex w-full flex-col items-start gap-2 text-start disabled:cursor-default"
                >
                  <span className={cn("block h-[3px] w-full transition-colors", current ? "bg-bronze" : done ? "bg-forest" : "bg-line-strong/60")} aria-hidden />
                  <span className="flex items-center gap-2">
                    <span
                      className={cn(
                        "num flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs",
                        current ? "bg-bronze text-ivory" : done ? "bg-forest text-ivory" : "border border-line-strong text-muted",
                      )}
                    >
                      {done ? <Check className="h-3.5 w-3.5" aria-hidden /> : num(n)}
                    </span>
                    <span className={cn("hidden text-sm md:inline", current ? "font-medium text-ink" : "text-muted", enabled && !current && "group-hover:text-ink")}>
                      {label}
                    </span>
                    {done ? <span className="sr-only">({m.stepDone})</span> : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="mt-4 text-sm text-muted md:hidden">
          {m.stepOf(num(step), num(STEP_COUNT))} · <span className="text-ink">{m.steps[step - 1]}</span>
        </p>
      </nav>

      <div className={cn("mt-10 grid gap-10", step <= 3 && "lg:grid-cols-[1fr_22rem] lg:gap-12")}>
        <div className="min-w-0">
          <h2 ref={headingRef} tabIndex={-1} className="text-3xl outline-none md:text-4xl">
            {stepTitle}
          </h2>

          {/* ---------------- Step 1 ---------------- */}
          {step === 1 ? (
            <form
              className="mt-8"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                goTo(2);
              }}
            >
              <div className="grid gap-6 bg-ivory p-6 ring-1 ring-line sm:grid-cols-2 md:p-8">
                <Segmented
                  legend={m.nationality}
                  name="nationality"
                  value={nationality}
                  onChange={setNationality}
                  options={[
                    { value: "saudi", label: m.saudi },
                    { value: "non_saudi", label: m.nonSaudi },
                  ]}
                />
                <Segmented
                  legend={m.homeType}
                  name="homeType"
                  value={homeType}
                  onChange={setHomeType}
                  options={[
                    { value: "first", label: m.firstHome },
                    { value: "additional", label: m.additionalHome },
                  ]}
                />
                <Field label={m.salary} htmlFor="mc-salary" error={errors.salary}>
                  <NumberInput id="mc-salary" value={salary} onValueChange={setSalary} suffix={cur} aria-invalid={!!errors.salary} aria-describedby={errors.salary ? "mc-salary-error" : undefined} />
                </Field>
                <Field label={m.obligations} htmlFor="mc-obligations" hint={m.obligationsHint} optional={t.common.optional}>
                  <NumberInput id="mc-obligations" value={obligations} onValueChange={setObligations} suffix={cur} aria-describedby="mc-obligations-hint" placeholder="0" />
                </Field>
                <Field label={m.age} htmlFor="mc-age" error={errors.age}>
                  <NumberInput id="mc-age" value={age} onValueChange={setAge} suffix={t.common.years} group={false} aria-invalid={!!errors.age} aria-describedby={errors.age ? "mc-age-error" : undefined} />
                </Field>
              </div>
              <StepActions next={t.common.next} />
            </form>
          ) : null}

          {/* ---------------- Step 2 ---------------- */}
          {step === 2 ? (
            <form
              className="mt-3"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                goTo(3);
              }}
            >
              <p className="max-w-2xl leading-relaxed text-muted">{m.bankIntro}</p>
              {anyDemo ? (
                <p className="mt-5 flex gap-3 bg-[#f6ead2] p-4 text-sm leading-relaxed text-[#6b4a0d]" role="note">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                  {m.demoBanner}
                </p>
              ) : null}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted">{m.bankCount(num(banks.length))}</p>
                {banks.length > 1 ? (
                  <div className="flex items-center gap-1 text-sm" role="group" aria-label={m.sortBy}>
                    <span className="me-2 text-muted">{m.sortBy}</span>
                    {(["rate", "name"] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        aria-pressed={sortBy === k}
                        onClick={() => setSortBy(k)}
                        className={cn("h-8 px-3 transition-colors", sortBy === k ? "bg-ink text-ivory" : "text-ink-2 hover:bg-paper-2")}
                      >
                        {k === "rate" ? m.sortRate : m.sortName}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              <fieldset className="mt-4" aria-describedby={errors.bank ? "mc-bank-error" : undefined}>
                <legend className="sr-only">{m.bankTitle}</legend>
                {errors.bank ? (
                  <p id="mc-bank-error" role="alert" className="mb-3 text-sm text-danger">
                    {errors.bank}
                  </p>
                ) : null}
                {banks.length === 0 ? <p className="mb-3 bg-paper-2 p-4 text-sm text-ink-2">{m.noBanks}</p> : null}
                <ul className="grid gap-3">
                  {sortedBanks.map((b) => {
                    const selected = bankId === b.id;
                    const disabled = b.rate == null;
                    return (
                      <li key={b.id}>
                        <label
                          className={cn(
                            "grid grid-cols-[2.75rem_1fr_auto] items-start gap-4 bg-ivory p-4 ring-1 transition-[box-shadow,background-color] md:p-5",
                            selected ? "ring-2 ring-forest" : "ring-line",
                            disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:ring-line-strong",
                            selected && "hover:ring-forest",
                            "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-bronze",
                          )}
                        >
                          <input
                            type="radio"
                            name="bank"
                            value={b.id}
                            checked={selected}
                            disabled={disabled}
                            onChange={() => {
                              setBankId(b.id);
                              setErrors({});
                            }}
                            className="sr-only"
                          />
                          <BankLogo name={b.name} logo={b.logo} />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-medium text-ink">{b.name}</span>
                              {b.rate == null ? null : b.demo ? (
                                <Badge tone="warning">{m.demoRate}</Badge>
                              ) : (
                                <Badge tone="neutral">{m.indicativeRate}</Badge>
                              )}
                            </div>
                            <p className="mt-1 text-sm text-muted">
                              {m.rateKinds[b.kind]} · {m.rateStructures[b.structure]}
                              {b.maxTerm ? ` · ${m.maxTerm(num(b.maxTerm))}` : ""}
                            </p>
                            {b.notes ? <p className="mt-2 text-sm leading-relaxed text-ink-2">{b.notes}</p> : null}
                            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                              <span>{b.lastVerified ? `${m.lastVerified}: ${formatDate(b.lastVerified, locale)}` : m.unverified}</span>
                              {b.sourceUrl ? (
                                <a href={b.sourceUrl} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 text-bronze underline-offset-4 hover:underline">
                                  {m.visitSource}
                                  <ExternalLink className="h-3 w-3" aria-hidden />
                                </a>
                              ) : null}
                            </p>
                            {selected && b.demo ? <p className="mt-2 text-xs leading-relaxed text-warning">{m.demoRateHelp}</p> : null}
                          </div>
                          <div className="flex flex-col items-end gap-2 text-end">
                            {b.rate != null ? (
                              <span className="num font-display text-2xl leading-none text-ink md:text-3xl">{pct(b.rate)}</span>
                            ) : (
                              <span className="text-sm text-muted">{m.noRate}</span>
                            )}
                            <span className="text-xs text-muted">{m.rateKindsShort[b.kind]}</span>
                            <RadioDot checked={selected} />
                          </div>
                        </label>
                      </li>
                    );
                  })}

                  <li>
                    <div className={cn("bg-ivory ring-1 transition-shadow", isCustom ? "ring-2 ring-forest" : "ring-line hover:ring-line-strong")}>
                      <label className="grid cursor-pointer grid-cols-[2.75rem_1fr_auto] items-center gap-4 p-4 md:p-5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-bronze">
                        <input
                          type="radio"
                          name="bank"
                          value={CUSTOM}
                          checked={isCustom}
                          onChange={() => {
                            setBankId(CUSTOM);
                            setErrors({});
                          }}
                          className="sr-only"
                        />
                        <span className="flex h-11 w-11 items-center justify-center bg-paper-2 font-display text-lg text-bronze" aria-hidden>
                          %
                        </span>
                        <span>
                          <span className="block font-medium text-ink">{m.customRate}</span>
                          <span className="mt-1 block text-sm text-muted">{m.customRateHint}</span>
                        </span>
                        <RadioDot checked={isCustom} />
                      </label>
                      {isCustom ? (
                        <div className="grid gap-5 border-t border-line p-4 sm:grid-cols-2 md:p-5">
                          <Field label={m.annualRate} htmlFor="mc-custom-rate" error={errors.rate}>
                            <NumberInput
                              id="mc-custom-rate"
                              value={customRate}
                              onValueChange={setCustomRate}
                              suffix="%"
                              group={false}
                              placeholder="0.00"
                              aria-invalid={!!errors.rate}
                              aria-describedby={errors.rate ? "mc-custom-rate-error" : undefined}
                            />
                          </Field>
                          <Field label={t.roi.rateKind} htmlFor="mc-custom-kind">
                            <Select id="mc-custom-kind" value={customKind} onChange={(e) => setCustomKind(e.target.value as RateKind)}>
                              {(["apr", "reducing", "flat"] as const).map((k) => (
                                <option key={k} value={k}>
                                  {m.rateKinds[k]}
                                </option>
                              ))}
                            </Select>
                          </Field>
                        </div>
                      ) : null}
                    </div>
                  </li>
                </ul>
              </fieldset>
              <p className="mt-5 flex gap-3 text-sm leading-relaxed text-muted">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden />
                {m.ratesNotice}
              </p>
              <StepActions back={t.common.back} onBack={() => goTo(1)} next={t.common.next} />
            </form>
          ) : null}

          {/* ---------------- Step 3 ---------------- */}
          {step === 3 ? (
            <form
              className="mt-8"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                goTo(4);
              }}
            >
              <div className="bg-ivory p-6 ring-1 ring-line md:p-8">
                {initial.price ? (
                  <p className="mb-5 text-sm text-muted">
                    {t.roi.prefilledFrom}
                    {initial.propertyTitle ? `: ${initial.propertyTitle}` : ""}
                  </p>
                ) : null}
                <div className="grid gap-6 sm:grid-cols-2">
                  <Field label={m.propertyPrice} htmlFor="mc-price" error={errors.price}>
                    <NumberInput id="mc-price" value={price} onValueChange={setPrice} suffix={cur} aria-invalid={!!errors.price} aria-describedby={errors.price ? "mc-price-error" : undefined} />
                  </Field>
                  <Field
                    label={m.downPayment}
                    htmlFor="mc-down"
                    error={errors.down}
                    hint={
                      priceN > 0 ? (
                        <>
                          {m.downPaymentPercent(pct(downPct, 1))} · {m.minDownHint(pct(minDownPct, 0))}
                        </>
                      ) : (
                        m.minDownHint(pct(minDownPct, 0))
                      )
                    }
                  >
                    <NumberInput
                      id="mc-down"
                      value={downTouched ? down : downN ? String(downN) : ""}
                      onValueChange={(v) => {
                        setDownTouched(true);
                        setDown(v);
                      }}
                      suffix={cur}
                      aria-invalid={!!errors.down}
                      aria-describedby={errors.down ? "mc-down-error" : "mc-down-hint"}
                    />
                  </Field>
                  <Field label={m.term} htmlFor="mc-term" hint={m.termHint(num(maxTerm))} error={errors.term}>
                    <Select id="mc-term" value={String(termN)} onChange={(e) => setTerm(e.target.value)} aria-describedby="mc-term-hint">
                      {Array.from({ length: maxTerm }, (_, i) => i + 1).map((y) => (
                        <option key={y} value={y}>
                          {t.roi.yearsUnit(num(y))}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <div>
                    <span className="mb-1.5 block text-sm font-medium text-ink-2">{m.selectedBank}</span>
                    <div className="flex h-12 items-center justify-between gap-3 border border-line bg-paper/60 px-3.5">
                      <span className="truncate">
                        {bankName}
                        {rateN != null ? <span className="num text-muted"> · {pct(rateN)} {m.rateKindsShort[kind]}</span> : null}
                      </span>
                      <button type="button" onClick={() => goTo(2)} className="shrink-0 text-sm text-bronze underline-offset-4 hover:underline">
                        {m.recalc}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 bg-ivory p-6 ring-1 ring-line md:p-8">
                <h3 className="font-sans text-lg font-medium">{m.costsTitle}</h3>
                <div className="mt-5 grid gap-6 sm:grid-cols-2">
                  <Field label={m.rett} htmlFor="mc-rett" hint={m.rettHint}>
                    <NumberInput id="mc-rett" value={rett} onValueChange={setRett} suffix="%" group={false} aria-describedby="mc-rett-hint" />
                  </Field>
                  <Field label={m.brokerage} htmlFor="mc-brokerage" hint={`${m.brokerageVat}: ${pct(c.vat_on_brokerage_percent, 0)}`}>
                    <NumberInput id="mc-brokerage" value={brokerage} onValueChange={setBrokerage} suffix="%" group={false} aria-describedby="mc-brokerage-hint" />
                  </Field>
                  <Field label={m.otherFees} htmlFor="mc-fees" hint={m.otherFeesHint} optional={t.common.optional}>
                    <NumberInput id="mc-fees" value={otherFees} onValueChange={setOtherFees} suffix={cur} placeholder="0" aria-describedby="mc-fees-hint" />
                  </Field>
                </div>
              </div>
              <StepActions back={t.common.back} onBack={() => goTo(2)} next={m.calculate} />
            </form>
          ) : null}

          {/* ---------------- Step 4 ---------------- */}
          {step === 4 ? (
            <div className="mt-8">
              <div className="grid gap-px bg-line lg:grid-cols-[1.1fr_1fr]">
                <div className="bg-forest p-6 text-ivory md:p-10" aria-live="polite">
                  <p className="text-sm text-ivory/70">{m.monthlyInstallment}</p>
                  <p className="mt-2 flex flex-wrap items-baseline gap-x-3">
                    <span className="num font-display text-5xl text-champagne md:text-6xl">{num(Math.round(financing.monthlyInstallment))}</span>
                    <span className="text-ivory/75">{m.sarMonth}</span>
                  </p>
                  <p className="mt-5 text-sm leading-relaxed text-ivory/75">
                    {bankName}
                    {rateN != null ? ` · ${pct(rateN)} ${m.rateKinds[kind]}` : ""} · {t.roi.yearsUnit(num(termN))} ({num(financing.months)} {t.common.months})
                  </p>
                  {bank?.demo ? (
                    <p className="mt-4 flex gap-2 border-t border-ivory/20 pt-4 text-sm leading-relaxed text-[#f3d79c]">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                      {m.demoRateHelp}
                    </p>
                  ) : null}
                  <dl className="mt-6 grid grid-cols-2 gap-px border-t border-ivory/20 pt-6">
                    <div>
                      <dt className="text-xs text-ivory/65">{m.financedAmount}</dt>
                      <dd className="num mt-1 text-lg">{P(financing.financedAmount)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ivory/65">{m.financingShare}</dt>
                      <dd className="num mt-1 text-lg">{pct(100 - downPct, 1)}</dd>
                    </div>
                  </dl>
                </div>

                <dl className="divide-y divide-line bg-ivory p-6 md:p-8">
                  {(
                    [
                      [m.downPaymentLabel, P(downN), m.ofPrice(pct(downPct, 1))],
                      [m.totalPayments, P(financing.totalPayments)],
                      [m.totalProfit, P(financing.totalProfit)],
                      [m.transactionCosts, P(costs.total)],
                    ] as [string, string, string?][]
                  ).map(([k, v, sub]) => (
                    <div key={k} className="flex items-baseline justify-between gap-4 py-3.5 first:pt-0">
                      <dt className="text-ink-2">
                        {k}
                        {sub ? <span className="ms-2 text-xs text-muted">{sub}</span> : null}
                      </dt>
                      <dd className="num font-medium">{v}</dd>
                    </div>
                  ))}
                  <div className="pt-4">
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="font-medium">{m.totalAcquisition}</dt>
                      <dd className="num font-display text-2xl text-forest">{P(totalAcquisition)}</dd>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">{m.totalAcquisitionHelp}</p>
                  </div>
                </dl>
              </div>

              {/* Rate convention */}
              <div className="mt-6 bg-paper-2/70 p-5 text-sm leading-relaxed text-ink-2 md:p-6">
                {kind === "flat" ? (
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <p className="max-w-2xl">
                      <span className="font-medium text-ink">{m.equivalentRate}: </span>
                      {m.equivalentRateHelp}
                    </p>
                    <span className="num font-display text-2xl text-ink">{pct(financing.equivalentAnnualRatePercent)}</span>
                  </div>
                ) : (
                  <p className="flex gap-3">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden />
                    {kind === "apr" ? m.aprNote : m.reducingNote}
                  </p>
                )}
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-2">
                {/* Costs breakdown */}
                <section className="bg-ivory p-6 ring-1 ring-line md:p-8" aria-labelledby="mc-costs">
                  <h3 id="mc-costs" className="font-sans text-lg font-medium">
                    {m.costsTitle}
                  </h3>
                  <dl className="mt-4 divide-y divide-line text-[0.95rem]">
                    {[
                      [`${m.rett} (${pct(parseNumber(rett) ?? 0, 1)})`, costs.rett],
                      [`${m.brokerage} (${pct(parseNumber(brokerage) ?? 0, 1)})`, costs.brokerage],
                      [m.brokerageVat, costs.brokerageVat],
                      [m.otherFees, costs.otherFees],
                    ].map(([k, v]) => (
                      <div key={k as string} className="flex items-baseline justify-between gap-4 py-3">
                        <dt className="text-ink-2">{k}</dt>
                        <dd className="num">{P(v as number)}</dd>
                      </div>
                    ))}
                    <div className="flex items-baseline justify-between gap-4 py-3 font-medium">
                      <dt>{m.transactionCosts}</dt>
                      <dd className="num">{P(costs.total)}</dd>
                    </div>
                  </dl>
                </section>

                {/* Affordability */}
                <section className="bg-ivory p-6 ring-1 ring-line md:p-8" aria-labelledby="mc-afford">
                  <h3 id="mc-afford" className="font-sans text-lg font-medium">
                    {m.affordabilityTitle}
                  </h3>
                  <ul className="mt-4 divide-y divide-line">
                    <Indicator
                      ok={afford.withinDebtRatio}
                      label={m.debtRatio}
                      value={Number.isFinite(afford.debtRatioPercent) ? pct(afford.debtRatioPercent, 1) : "—"}
                      note={(afford.withinDebtRatio ? m.debtRatioOk : m.debtRatioHigh)(pct(c.max_dbr_percent, 0))}
                      extra={`${m.maxInstallment}: ${P(afford.maxInstallment)}`}
                    />
                    <Indicator
                      ok={afford.withinAgeLimit}
                      label={m.ageAtMaturity}
                      value={t.roi.yearsUnit(num(afford.ageAtMaturity))}
                      note={afford.withinAgeLimit ? m.ageOk(num(c.max_age_at_maturity)) : m.ageHigh(num(afford.maxTermByAge))}
                    />
                    <Indicator
                      ok={afford.meetsDownPayment}
                      label={m.downPaymentLabel}
                      value={pct(downPct, 1)}
                      note={(afford.meetsDownPayment ? m.downOk : m.downLow)(pct(minDownPct, 0))}
                    />
                  </ul>
                </section>
              </div>

              {/* Formula + schedule */}
              <section className="mt-6 bg-ivory p-6 ring-1 ring-line md:p-8" aria-labelledby="mc-formula">
                <h3 id="mc-formula" className="font-sans text-lg font-medium">
                  {m.formula}
                </h3>
                <p className="mt-3 leading-relaxed text-ink-2">{(rateN ?? 0) === 0 ? m.formulaZero : kind === "flat" ? m.formulaFlat : m.formulaReducing}</p>
                <button
                  type="button"
                  onClick={() => setShowSchedule((v) => !v)}
                  aria-expanded={showSchedule}
                  aria-controls="mc-schedule"
                  className="mt-5 text-sm font-medium text-bronze underline-offset-4 hover:underline"
                >
                  {showSchedule ? m.hideSchedule : m.showSchedule}
                </button>
                {showSchedule ? (
                  <div id="mc-schedule" className="mt-4 max-h-[28rem] overflow-auto border border-line">
                    <table className="w-full text-sm">
                      <caption className="sr-only">{m.amortization}</caption>
                      <thead className="sticky top-0 bg-paper-2 text-ink-2">
                        <tr>
                          {[m.yearCol, m.principalCol, m.profitCol, m.balanceCol].map((h) => (
                            <th key={h} scope="col" className="px-4 py-2.5 text-start font-medium">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {schedule.map((row) => (
                          <tr key={row.year} className="num">
                            <td className="px-4 py-2">{num(row.year)}</td>
                            <td className="px-4 py-2">{P(row.principal)}</td>
                            <td className="px-4 py-2">{P(row.profit)}</td>
                            <td className="px-4 py-2">{P(row.balance)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
              </section>

              <p className="mt-6 flex gap-3 border-s-2 border-bronze bg-paper-2/60 p-4 text-sm leading-relaxed text-ink-2">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden />
                {m.disclaimer}
              </p>

              <div className="mt-10 flex flex-col gap-6 bg-ink p-6 text-ivory md:flex-row md:items-center md:justify-between md:p-10">
                <div className="max-w-xl">
                  <p className="font-display text-2xl leading-snug md:text-3xl">{m.leadTitle}</p>
                  <p className="mt-2 text-ivory/75">{m.leadBody}</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Button variant="accent" size="lg" onClick={() => goTo(5)}>
                    {m.toConsultation}
                    <Forward />
                  </Button>
                  <Button variant="outline-light" size="lg" onClick={() => goTo(3)}>
                    {m.recalc}
                  </Button>
                </div>
              </div>
            </div>
          ) : null}

          {/* ---------------- Step 5 ---------------- */}
          {step === 5 ? (
            <div className="mt-3 grid gap-8 lg:grid-cols-[1fr_20rem]">
              <div>
                <p className="max-w-2xl leading-relaxed text-muted">{m.leadBody}</p>
                <LeadForm
                  className="mt-6"
                  type="financing"
                  variant="financing"
                  source={initial.propertySlug ? `mortgage-calculator:${initial.propertySlug}` : "mortgage-calculator"}
                  banks={banks.map((b) => ({ id: b.id, name: b.name }))}
                  hidden={{
                    bank_id: bank?.id,
                    property_id: initial.propertyId,
                    property_value: priceN || undefined,
                    financing_amount: Math.round(financing.financedAmount) || undefined,
                    details: leadDetails,
                  }}
                  defaults={{ nationality, monthly_salary: salaryN || undefined }}
                  submitLabel={m.leadCta}
                />
                <button type="button" onClick={() => goTo(4)} className="mt-5 inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
                  <Backward />
                  {m.leadSkip}
                </button>
              </div>
              <aside className="lg:sticky lg:top-28 lg:self-start">
                <ResultSummary
                  title={m.resultsTitle}
                  rows={[
                    [m.monthlyInstallment, P(financing.monthlyInstallment)],
                    [m.financedAmount, P(financing.financedAmount)],
                    [m.propertyPrice, P(priceN)],
                    [m.selectedBank, bankName],
                    [m.term, t.roi.yearsUnit(num(termN))],
                  ]}
                />
              </aside>
            </div>
          ) : null}
        </div>

        {/* Live summary for steps 1–3 */}
        {step <= 3 ? (
          <aside className="hidden lg:sticky lg:top-28 lg:block lg:self-start" aria-label={m.customerSummary}>
            <ResultSummary
              title={m.customerSummary}
              rows={[
                [m.nationality, nationality === "saudi" ? m.saudi : m.nonSaudi],
                [m.homeType, homeType === "first" ? m.firstHome : m.additionalHome],
                [m.salary, salaryN > 0 ? P(salaryN) : "—"],
                [m.selectedBank, bankId ? bankName : "—"],
                [m.rateLabel, rateN != null ? `${pct(rateN)} ${m.rateKindsShort[kind]}` : "—"],
                [m.propertyPrice, priceN > 0 ? P(priceN) : "—"],
                [m.downPayment, priceN > 0 ? P(downN) : "—"],
                [m.term, t.roi.yearsUnit(num(termN))],
              ]}
              highlight={preview != null && step >= 2 ? [m.monthlyInstallment, P(preview)] : undefined}
            />
          </aside>
        ) : null}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------- */

function Segmented<T extends string>({
  legend,
  name,
  value,
  onChange,
  options,
}: {
  legend: string;
  name: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium text-ink-2">{legend}</legend>
      <div className="grid grid-cols-2 border border-line-strong">
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              "flex h-12 cursor-pointer items-center justify-center px-3 text-[0.95rem] transition-colors",
              "has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-bronze",
              value === o.value ? "bg-forest text-ivory" : "bg-ivory text-ink-2 hover:bg-paper",
            )}
          >
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function StepActions({ back, onBack, next }: { back?: string; onBack?: () => void; next: string }) {
  return (
    <div className="mt-8 flex items-center justify-between gap-4">
      {back && onBack ? (
        <Button variant="ghost" onClick={onBack}>
          <Backward />
          {back}
        </Button>
      ) : (
        <span />
      )}
      <Button type="submit" size="lg">
        {next}
        <Forward />
      </Button>
    </div>
  );
}

/** Arrow that points "forward" in the reading direction. */
function Forward() {
  return (
    <>
      <ArrowLeft className="h-4 w-4 ltr:hidden" aria-hidden />
      <ArrowRight className="h-4 w-4 rtl:hidden" aria-hidden />
    </>
  );
}

function Backward() {
  return (
    <>
      <ArrowRight className="h-4 w-4 ltr:hidden" aria-hidden />
      <ArrowLeft className="h-4 w-4 rtl:hidden" aria-hidden />
    </>
  );
}

function RadioDot({ checked }: { checked: boolean }) {
  return (
    <span className={cn("flex h-5 w-5 items-center justify-center rounded-full border transition-colors", checked ? "border-forest bg-forest" : "border-line-strong")} aria-hidden>
      {checked ? <span className="h-2 w-2 rounded-full bg-ivory" /> : null}
    </span>
  );
}

function BankLogo({ name, logo }: { name: string; logo: string | null }) {
  const [failed, setFailed] = useState(false);
  // Monogram: first letter of the distinctive word ("مصرف الإنماء" → "إ", "Bank Albilad" → "A").
  const core = name
    .replace(/^(البنك|بنك|مصرف|the|bank)\s+/i, "")
    .replace(/^ال(?=\S{2})/, "")
    .trim();
  const initials = Array.from(core)[0]?.toUpperCase() ?? "";
  if (logo && !failed) {
    return (
      <span className="flex h-11 w-11 items-center justify-center overflow-hidden bg-white ring-1 ring-line">
        {/* eslint-disable-next-line @next/next/no-img-element -- small admin-uploaded logos of unknown aspect ratio */}
        <img src={logo} alt="" loading="lazy" className="max-h-9 max-w-9 object-contain" onError={() => setFailed(true)} />
      </span>
    );
  }
  return (
    <span className="flex h-11 w-11 items-center justify-center bg-forest font-display text-xl text-champagne" aria-hidden>
      {initials}
    </span>
  );
}

function Indicator({ ok, label, value, note, extra }: { ok: boolean; label: string; value: string; note: string; extra?: string }) {
  return (
    <li className="flex gap-3 py-3.5 first:pt-0">
      {ok ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden /> : <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden />}
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-ink-2">{label}</span>
          <span className="num font-medium">{value}</span>
        </div>
        <p className={cn("mt-1 text-sm", ok ? "text-muted" : "text-warning")}>{note}</p>
        {extra ? <p className="mt-0.5 text-sm text-muted">{extra}</p> : null}
      </div>
    </li>
  );
}

function ResultSummary({ title, rows, highlight }: { title: string; rows: [string, ReactNode][]; highlight?: [string, string] }) {
  return (
    <div className="bg-ivory ring-1 ring-line">
      <p className="border-b border-line px-6 py-4 font-medium">{title}</p>
      <dl className="divide-y divide-line px-6 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-4 py-3">
            <dt className="text-muted">{k}</dt>
            <dd className="num text-end text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      {highlight ? (
        <div className="bg-forest px-6 py-5 text-ivory" aria-live="polite">
          <p className="text-xs text-ivory/70">{highlight[0]}</p>
          <p className="num mt-1 font-display text-3xl text-champagne">{highlight[1]}</p>
        </div>
      ) : null}
    </div>
  );
}
