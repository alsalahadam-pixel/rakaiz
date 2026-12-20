/**
 * Home-financing maths.
 *
 * Two rate conventions are used by lenders in Saudi Arabia:
 *  - Reducing-balance rates (APR or nominal): profit accrues monthly on the
 *    outstanding balance. Installment M = P·i / (1 − (1 + i)^−n), i = r/12.
 *  - Flat profit rates: profit = P × r × years, charged on the original amount
 *    for the whole term. Installment M = (P + profit) / n.
 *
 * An APR already includes mandatory fees, so treating it as the nominal rate
 * gives a close estimate of the installment. For flat rates we also report the
 * equivalent reducing-balance rate (the IRR of the cash flows), which is the
 * like-for-like number to compare against an APR.
 */
import type { RateKind } from "../catalog";

export interface FinancingInput {
  propertyPrice: number;
  downPayment: number;
  annualRatePercent: number;
  rateKind: RateKind;
  termYears: number;
}

export interface FinancingResult {
  financedAmount: number;
  months: number;
  monthlyInstallment: number;
  totalPayments: number;
  totalProfit: number;
  /** Reducing-balance equivalent of the quoted rate, percent per year. */
  equivalentAnnualRatePercent: number;
}

export function monthlyInstallmentReducing(principal: number, annualRatePercent: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  const i = annualRatePercent / 100 / 12;
  if (i === 0) return principal / months;
  return (principal * i) / (1 - Math.pow(1 + i, -months));
}

export function monthlyInstallmentFlat(principal: number, annualRatePercent: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  const profit = principal * (annualRatePercent / 100) * (months / 12);
  return (principal + profit) / months;
}

/**
 * Solves for the monthly rate that makes a level payment amortise the principal
 * (bisection; robust and fast enough for UI use). Returns the annual nominal rate in percent.
 */
export function equivalentAnnualRate(principal: number, payment: number, months: number): number {
  if (principal <= 0 || months <= 0 || payment <= 0) return 0;
  if (payment * months <= principal + 1e-9) return 0;
  let lo = 0;
  let hi = 1; // 100% per month upper bound
  for (let k = 0; k < 200; k++) {
    const mid = (lo + hi) / 2;
    const pv = (payment * (1 - Math.pow(1 + mid, -months))) / mid;
    if (pv > principal) lo = mid;
    else hi = mid;
  }
  return ((lo + hi) / 2) * 12 * 100;
}

export function calculateFinancing(input: FinancingInput): FinancingResult {
  const months = Math.max(0, Math.round(input.termYears * 12));
  const financedAmount = Math.max(0, input.propertyPrice - input.downPayment);
  const rate = Math.max(0, input.annualRatePercent);
  const monthlyInstallment =
    input.rateKind === "flat"
      ? monthlyInstallmentFlat(financedAmount, rate, months)
      : monthlyInstallmentReducing(financedAmount, rate, months);
  const totalPayments = monthlyInstallment * months;
  const totalProfit = Math.max(0, totalPayments - financedAmount);
  const equivalentAnnualRatePercent =
    input.rateKind === "flat" ? equivalentAnnualRate(financedAmount, monthlyInstallment, months) : rate;
  return { financedAmount, months, monthlyInstallment, totalPayments, totalProfit, equivalentAnnualRatePercent };
}

export interface CostAssumptions {
  /** Real estate transaction tax, percent of price (0 when an exemption applies). */
  rettPercent: number;
  brokeragePercent: number;
  /** VAT charged on the brokerage commission, percent. */
  vatOnBrokeragePercent: number;
  /** Bank administrative fees and other fixed costs, SAR. */
  otherFees: number;
}

export interface CostBreakdown {
  rett: number;
  brokerage: number;
  brokerageVat: number;
  otherFees: number;
  total: number;
}

export function calculateTransactionCosts(price: number, c: CostAssumptions): CostBreakdown {
  const rett = Math.max(0, price * (c.rettPercent / 100));
  const brokerage = Math.max(0, price * (c.brokeragePercent / 100));
  const brokerageVat = brokerage * (c.vatOnBrokeragePercent / 100);
  const otherFees = Math.max(0, c.otherFees);
  return { rett, brokerage, brokerageVat, otherFees, total: rett + brokerage + brokerageVat + otherFees };
}

export interface AffordabilityInput {
  monthlySalary: number;
  monthlyObligations: number;
  monthlyInstallment: number;
  maxDebtRatioPercent: number;
  age: number;
  termYears: number;
  maxAgeAtMaturity: number;
  downPaymentPercent: number;
  minDownPaymentPercent: number;
}

export interface AffordabilityResult {
  debtRatioPercent: number;
  withinDebtRatio: boolean;
  /** Largest installment that keeps total obligations within the ratio. */
  maxInstallment: number;
  ageAtMaturity: number;
  withinAgeLimit: boolean;
  /** Longest term that ends by the age limit. */
  maxTermByAge: number;
  meetsDownPayment: boolean;
}

export function assessAffordability(a: AffordabilityInput): AffordabilityResult {
  const salary = Math.max(0, a.monthlySalary);
  const debt = Math.max(0, a.monthlyObligations) + Math.max(0, a.monthlyInstallment);
  const debtRatioPercent = salary > 0 ? (debt / salary) * 100 : Infinity;
  const maxInstallment = Math.max(0, salary * (a.maxDebtRatioPercent / 100) - Math.max(0, a.monthlyObligations));
  const ageAtMaturity = a.age + a.termYears;
  return {
    debtRatioPercent,
    withinDebtRatio: debtRatioPercent <= a.maxDebtRatioPercent + 1e-9,
    maxInstallment,
    ageAtMaturity,
    withinAgeLimit: ageAtMaturity <= a.maxAgeAtMaturity,
    maxTermByAge: Math.max(0, a.maxAgeAtMaturity - a.age),
    meetsDownPayment: a.downPaymentPercent + 1e-9 >= a.minDownPaymentPercent,
  };
}

/** Principal that a given monthly installment can service (inverse of the installment formula). */
export function maxPrincipalForInstallment(
  installment: number,
  annualRatePercent: number,
  months: number,
  rateKind: RateKind,
): number {
  if (installment <= 0 || months <= 0) return 0;
  const r = annualRatePercent / 100;
  if (rateKind === "flat") return (installment * months) / (1 + r * (months / 12));
  const i = r / 12;
  if (i === 0) return installment * months;
  return (installment * (1 - Math.pow(1 + i, -months))) / i;
}

export interface AmortizationYear {
  year: number;
  principal: number;
  profit: number;
  balance: number;
}

/**
 * Yearly amortisation summary. Reducing-balance loans split each installment into
 * profit on the outstanding balance and principal. Flat-rate profit is spread evenly
 * across the term (straight-line), which is how flat contracts are usually presented.
 */
export function amortizationSchedule(principal: number, annualRatePercent: number, months: number, rateKind: RateKind): AmortizationYear[] {
  if (principal <= 0 || months <= 0) return [];
  const years: AmortizationYear[] = [];
  let balance = principal;
  let yearPrincipal = 0;
  let yearProfit = 0;

  if (rateKind === "flat") {
    const monthlyPrincipal = principal / months;
    const monthlyProfit = (principal * (annualRatePercent / 100) * (months / 12)) / months;
    for (let m = 1; m <= months; m++) {
      balance -= monthlyPrincipal;
      yearPrincipal += monthlyPrincipal;
      yearProfit += monthlyProfit;
      if (m % 12 === 0 || m === months) {
        years.push({ year: Math.ceil(m / 12), principal: yearPrincipal, profit: yearProfit, balance: Math.max(0, balance) });
        yearPrincipal = 0;
        yearProfit = 0;
      }
    }
    return years;
  }

  const i = annualRatePercent / 100 / 12;
  const payment = monthlyInstallmentReducing(principal, annualRatePercent, months);
  for (let m = 1; m <= months; m++) {
    const profit = balance * i;
    const principalPart = Math.min(balance, payment - profit);
    balance -= principalPart;
    yearPrincipal += principalPart;
    yearProfit += profit;
    if (m % 12 === 0 || m === months) {
      years.push({ year: Math.ceil(m / 12), principal: yearPrincipal, profit: yearProfit, balance: Math.max(0, balance) });
      yearPrincipal = 0;
      yearProfit = 0;
    }
  }
  return years;
}
