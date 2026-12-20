"use client";

import { useMemo, useState } from "react";
import { Info } from "lucide-react";
import { calculateRoi, type RoiInput } from "@/lib/finance/roi";
import type { RateKind } from "@/lib/catalog";
import { currencyLabel, formatNumber, formatPercent, formatPrice, parseNumber } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Field, Select } from "@/components/ui/field";
import { NumberInput } from "@/components/ui/number-input";
import { LeadForm } from "@/components/site/lead-form";
import { useI18n } from "@/components/site/i18n-provider";

export interface RoiBankOption {
  id: string;
  name: string;
  rate: number;
  kind: RateKind;
  demo: boolean;
}

interface Props {
  initial: { price?: number; rent?: number; propertyTitle?: string; propertySlug?: string };
  costPercent: number;
  banks: RoiBankOption[];
  defaultTerm: number;
  maxTerm: number;
}

const s = (n: number | undefined) => (n == null ? "" : String(Math.round(n)));

export function RoiCalculator({ initial, costPercent, banks, defaultTerm, maxTerm }: Props) {
  const { locale, t } = useI18n();
  const r = t.roi;
  const cur = currencyLabel(locale);
  const prefilled = initial.price != null;
  const startPrice = initial.price ?? 1_500_000;
  const startRent = initial.rent ?? (prefilled ? undefined : 90_000);

  const [price, setPrice] = useState(s(startPrice));
  const [rent, setRent] = useState(s(startRent));
  const [vacancy, setVacancy] = useState("5");
  const [maintenance, setMaintenance] = useState(s(startRent ? startRent * 0.05 : undefined));
  const [management, setManagement] = useState(s(startRent ? startRent * 0.05 : undefined));
  const [other, setOther] = useState(s(startRent ? startRent * 0.02 : undefined));
  const [autoCosts, setAutoCosts] = useState(true);
  const [acquisition, setAcquisition] = useState("");

  const [financed, setFinanced] = useState(false);
  // Until the visitor types a down payment, it follows 30% of the price.
  const [downInput, setDown] = useState<string | null>(null);
  const [bankId, setBankId] = useState("");
  const [rate, setRate] = useState("");
  const [kind, setKind] = useState<RateKind>("reducing");
  const [term, setTerm] = useState(String(defaultTerm));

  const priceN = parseNumber(price) ?? 0;
  const down = downInput ?? s(priceN * 0.3);
  const acquisitionN = autoCosts ? Math.round(priceN * (costPercent / 100)) : parseNumber(acquisition) ?? 0;
  const rateN = parseNumber(rate);
  const termN = Math.min(maxTerm, Math.max(1, Math.round(parseNumber(term) ?? defaultTerm)));

  const input: RoiInput = {
    purchasePrice: priceN,
    annualRent: parseNumber(rent) ?? 0,
    vacancyPercent: parseNumber(vacancy) ?? 0,
    maintenance: parseNumber(maintenance) ?? 0,
    management: parseNumber(management) ?? 0,
    otherExpenses: parseNumber(other) ?? 0,
    acquisitionCosts: acquisitionN,
    financing:
      financed && rateN != null
        ? { downPayment: parseNumber(down) ?? 0, annualRatePercent: rateN, rateKind: kind, termYears: termN }
        : undefined,
  };
  const res = useMemo(() => calculateRoi(input), [JSON.stringify(input)]); // eslint-disable-line react-hooks/exhaustive-deps
  const ready = input.purchasePrice > 0 && input.annualRent > 0;
  const P = (n: number) => formatPrice(n, locale);
  const pct = (n: number) => formatPercent(n, locale, 2);

  const pickBank = (id: string) => {
    setBankId(id);
    const b = banks.find((x) => x.id === id);
    if (b) {
      setRate(String(b.rate));
      setKind(b.kind === "flat" ? "flat" : "reducing");
    }
  };

  // Breakdown of the annual rent.
  const debt = res.financing?.annualDebtService ?? 0;
  const remainder = input.annualRent - res.vacancyLoss - res.operatingExpenses - debt;
  const scale = Math.max(input.annualRent, res.vacancyLoss + res.operatingExpenses + debt, 1);
  const segments = [
    { key: "vacancy", label: r.vacancyLoss, value: res.vacancyLoss, cls: "bg-champagne" },
    { key: "opex", label: r.opex, value: res.operatingExpenses, cls: "bg-bronze" },
    ...(res.financing ? [{ key: "debt", label: r.debtService, value: debt, cls: "bg-ink-2" }] : []),
    { key: "net", label: res.financing ? r.cashFlow : r.netIncome, value: Math.max(0, remainder), cls: "bg-forest" },
  ];

  const leadDetails = {
    calculator: "roi",
    inputs: { ...input, acquisitionCosts: acquisitionN },
    results: {
      grossYieldPercent: +res.grossYieldPercent.toFixed(2),
      netYieldPercent: +res.netYieldPercent.toFixed(2),
      noi: Math.round(res.netOperatingIncome),
      paybackYears: res.paybackYears ? +res.paybackYears.toFixed(1) : null,
      cashOnCashPercent: res.financing?.cashOnCashPercent != null ? +res.financing.cashOnCashPercent.toFixed(2) : null,
    },
    property: initial.propertySlug ?? null,
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_27rem] lg:gap-12">
      {/* Inputs */}
      <div>
        <div className="bg-ivory p-6 ring-1 ring-line md:p-8">
          <h2 className="text-2xl">{r.inputsTitle}</h2>
          <p className="mt-2 text-sm text-muted">{prefilled ? `${r.prefilledFrom}${initial.propertyTitle ? `: ${initial.propertyTitle}` : ""}` : r.exampleNote}</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field label={r.price} htmlFor="roi-price">
              <NumberInput id="roi-price" value={price} onValueChange={setPrice} suffix={cur} />
            </Field>
            <Field label={r.rent} htmlFor="roi-rent">
              <NumberInput id="roi-rent" value={rent} onValueChange={setRent} suffix={cur} />
            </Field>
            <Field label={r.vacancy} htmlFor="roi-vacancy" hint={r.vacancyHint}>
              <NumberInput id="roi-vacancy" value={vacancy} onValueChange={setVacancy} suffix="%" group={false} aria-describedby="roi-vacancy-hint" />
            </Field>
            <Field label={r.maintenance} htmlFor="roi-maint">
              <NumberInput id="roi-maint" value={maintenance} onValueChange={setMaintenance} suffix={cur} />
            </Field>
            <Field label={r.management} htmlFor="roi-mgmt">
              <NumberInput id="roi-mgmt" value={management} onValueChange={setManagement} suffix={cur} />
            </Field>
            <Field label={r.other} htmlFor="roi-other" hint={r.otherHint}>
              <NumberInput id="roi-other" value={other} onValueChange={setOther} suffix={cur} aria-describedby="roi-other-hint" />
            </Field>
            <div className="sm:col-span-2">
              <Field label={r.acquisition} htmlFor="roi-acq" hint={r.acquisitionHint}>
                <NumberInput
                  id="roi-acq"
                  value={autoCosts ? String(acquisitionN) : acquisition}
                  onValueChange={(v) => {
                    setAutoCosts(false);
                    setAcquisition(v);
                  }}
                  suffix={cur}
                  aria-describedby="roi-acq-hint"
                />
              </Field>
              <label className="mt-3 flex items-center gap-2.5 text-sm text-ink-2">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-forest"
                  checked={autoCosts}
                  onChange={(e) => {
                    setAutoCosts(e.target.checked);
                    if (!e.target.checked) setAcquisition(String(acquisitionN));
                  }}
                />
                {r.suggestCosts(formatPercent(costPercent, locale, 3))}
              </label>
            </div>
          </div>
        </div>

        <div className="mt-6 bg-ivory p-6 ring-1 ring-line md:p-8">
          <label className="flex items-center justify-between gap-4">
            <span className="text-xl font-medium">{r.financingToggle}</span>
            <input type="checkbox" role="switch" aria-checked={financed} checked={financed} onChange={(e) => setFinanced(e.target.checked)} className="peer sr-only" />
            <span aria-hidden className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-bronze", financed ? "bg-forest" : "bg-line-strong")}>
              <span className={cn("absolute top-1 h-5 w-5 rounded-full bg-ivory transition-[inset-inline-start] duration-200", financed ? "start-6" : "start-1")} />
            </span>
          </label>
          {financed ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Field label={r.downPayment} htmlFor="roi-down">
                <NumberInput id="roi-down" value={down} onValueChange={setDown} suffix={cur} />
              </Field>
              <Field label={r.term} htmlFor="roi-term">
                <Select id="roi-term" value={String(termN)} onChange={(e) => setTerm(e.target.value)}>
                  {Array.from({ length: maxTerm }, (_, i) => i + 1).map((y) => (
                    <option key={y} value={y}>
                      {r.yearsUnit(formatNumber(y, locale))}
                    </option>
                  ))}
                </Select>
              </Field>
              {banks.length > 0 ? (
                <Field label={r.useBankRate} htmlFor="roi-bank" className="sm:col-span-2">
                  <Select id="roi-bank" value={bankId} onChange={(e) => (e.target.value ? pickBank(e.target.value) : setBankId(""))}>
                    <option value="">{r.manualRate}</option>
                    {banks.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} — {formatPercent(b.rate, locale, 2)} ({t.mortgage.rateKindsShort[b.kind]}){b.demo ? ` · ${t.mortgage.demoRate}` : ""}
                      </option>
                    ))}
                  </Select>
                </Field>
              ) : null}
              <Field label={r.rate} htmlFor="roi-rate">
                <NumberInput
                  id="roi-rate"
                  value={rate}
                  onValueChange={(v) => {
                    setRate(v);
                    setBankId("");
                  }}
                  suffix="%"
                  group={false}
                  placeholder="0.00"
                />
              </Field>
              <Field label={r.rateKind} htmlFor="roi-kind">
                <Select id="roi-kind" value={kind} onChange={(e) => setKind(e.target.value as RateKind)}>
                  <option value="reducing">{t.mortgage.rateKinds.reducing}</option>
                  <option value="flat">{t.mortgage.rateKinds.flat}</option>
                </Select>
              </Field>
              {banks.find((b) => b.id === bankId)?.demo ? (
                <p className="text-sm text-warning sm:col-span-2">{t.mortgage.demoRateHelp}</p>
              ) : null}
            </div>
          ) : null}
        </div>

        <section className="mt-10" aria-labelledby="roi-formulas">
          <h2 id="roi-formulas" className="text-2xl">{r.formulasTitle}</h2>
          <dl className="mt-5 divide-y divide-line border-y border-line">
            {[
              [r.grossYield, r.grossYieldHelp],
              [r.noi, r.noiHelp],
              [r.opex, r.opexHelp],
              [r.netYield, r.netYieldHelp],
              [r.payback, r.paybackHelp],
              [r.cashOnCash, r.cashOnCashHelp],
            ].map(([k, v]) => (
              <div key={k} className="grid gap-1 py-4 sm:grid-cols-[14rem_1fr] sm:gap-6">
                <dt className="font-medium">{k}</dt>
                <dd className="leading-relaxed text-muted">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 flex gap-3 bg-paper-2/70 p-4 text-sm leading-relaxed text-ink-2">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden />
            {r.disclaimer}
          </p>
        </section>
      </div>

      {/* Results */}
      <aside className="lg:sticky lg:top-28 lg:self-start" aria-labelledby="roi-results">
        <div className="bg-forest p-6 text-ivory md:p-8" aria-live="polite">
          <h2 id="roi-results" className="text-2xl text-ivory">{r.resultsTitle}</h2>
          {!ready ? (
            <p className="mt-6 text-ivory/75">{r.emptyState}</p>
          ) : (
            <>
              <dl className="mt-6 grid grid-cols-2 gap-px bg-ivory/15">
                <div className="flex flex-col bg-forest py-4 pe-4">
                  <dt className="text-sm text-ivory/70">{r.netYield}</dt>
                  <dd className={cn("num order-first font-display text-4xl", res.netYieldPercent < 0 ? "text-[#f0b4a8]" : "text-champagne")}>{pct(res.netYieldPercent)}</dd>
                </div>
                <div className="flex flex-col bg-forest py-4 ps-4">
                  <dt className="text-sm text-ivory/70">{r.grossYield}</dt>
                  <dd className="num order-first font-display text-4xl text-ivory">{pct(res.grossYieldPercent)}</dd>
                </div>
              </dl>
              <dl className="mt-4 divide-y divide-ivory/12 text-[0.95rem]">
                {[
                  [r.noi, P(res.netOperatingIncome)],
                  [r.opex, P(res.operatingExpenses)],
                  [r.totalCost, P(res.totalAcquisitionCost)],
                  [r.payback, res.paybackYears ? r.yearsUnit(formatNumber(res.paybackYears, locale, 1)) : r.noPayback],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-ivory/75">{k}</dt>
                    <dd className="num font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
              {res.financing ? (
                <div className="mt-4 border-t border-ivory/25 pt-4">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-ivory/75">{r.cashOnCash}</span>
                    <span className={cn("num font-display text-3xl", (res.financing.cashOnCashPercent ?? 0) < 0 ? "text-[#f0b4a8]" : "text-champagne")}>
                      {res.financing.cashOnCashPercent != null ? pct(res.financing.cashOnCashPercent) : "—"}
                    </span>
                  </div>
                  <dl className="mt-2 divide-y divide-ivory/12 text-[0.95rem]">
                    {[
                      [r.monthlyInstallment, P(res.financing.monthlyInstallment)],
                      [r.debtService, P(res.financing.annualDebtService)],
                      [r.annualCashFlow, P(res.financing.annualCashFlow)],
                      [r.monthlyCashFlow, P(res.financing.monthlyCashFlow)],
                      [r.cashInvested, P(res.financing.cashInvested)],
                    ].map(([k, v]) => (
                      <div key={k} className="flex items-center justify-between gap-4 py-2.5">
                        <dt className="text-ivory/75">{k}</dt>
                        <dd className="num font-medium">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : financed ? (
                <p className="mt-4 border-t border-ivory/25 pt-4 text-sm text-ivory/75">{t.mortgage.validation.rate}</p>
              ) : null}
            </>
          )}
        </div>

        {ready ? (
          <div className="bg-ivory p-6 ring-1 ring-line">
            <h3 className="font-sans text-base font-medium">{r.breakdownTitle}</h3>
            <div className="mt-4 flex h-3 overflow-hidden bg-paper-2" role="img" aria-label={segments.map((g) => `${g.label}: ${P(g.value)}`).join("، ")}>
              {segments.map((g) => (
                <div key={g.key} className={g.cls} style={{ width: `${(g.value / scale) * 100}%` }} />
              ))}
            </div>
            <ul className="mt-4 grid gap-y-2 text-sm">
              {segments.map((g) => (
                <li key={g.key} className="flex items-center gap-2">
                  <span className={cn("h-2.5 w-2.5 shrink-0", g.cls)} aria-hidden />
                  <span className="text-muted">{g.label}</span>
                  <span className="num ms-auto text-ink">
                    {g.key === "net" && remainder < 0 ? `${r.negative} (${P(remainder)})` : formatPercent((g.value / Math.max(input.annualRent, 1)) * 100, locale, 0)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-6">
          <p className="font-display text-xl">{r.cta}</p>
          <p className="mt-1 text-sm text-muted">{r.ctaBody}</p>
          <a href="#roi-consultation" className="mt-4 inline-flex h-11 items-center bg-bronze px-5 text-ivory hover:bg-[#8a693d]">
            {r.cta}
          </a>
        </div>
      </aside>

      <section id="roi-consultation" className="scroll-mt-28 lg:col-span-2" aria-label={r.formTitle}>
        <LeadForm
          type="investment"
          source={initial.propertySlug ? `roi-calculator:${initial.propertySlug}` : "roi-calculator"}
          title={r.formTitle}
          description={r.ctaBody}
          hidden={{ property_value: priceN || undefined, details: leadDetails }}
          submitLabel={r.cta}
        />
      </section>
    </div>
  );
}
