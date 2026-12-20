/**
 * Rental investment metrics. Definitions (all annual):
 *  Gross rental yield   = annual rent ÷ purchase price × 100
 *  Effective rent       = annual rent × (1 − vacancy%)
 *  Operating expenses   = maintenance + management + other expenses
 *  Net operating income = effective rent − operating expenses
 *  Total acquisition    = purchase price + acquisition costs
 *  Net rental yield     = NOI ÷ total acquisition × 100
 *  Payback period       = total acquisition ÷ NOI (years)
 * With financing:
 *  Annual debt service  = 12 × monthly installment
 *  Cash invested        = down payment + acquisition costs
 *  Pre-tax cash flow    = NOI − annual debt service
 *  Cash-on-cash return  = cash flow ÷ cash invested × 100
 */
import type { RateKind } from "../catalog";
import { calculateFinancing } from "./mortgage";

export interface RoiInput {
  purchasePrice: number;
  annualRent: number;
  vacancyPercent: number;
  maintenance: number;
  management: number;
  otherExpenses: number;
  acquisitionCosts: number;
  financing?: {
    downPayment: number;
    annualRatePercent: number;
    rateKind: RateKind;
    termYears: number;
  };
}

export interface RoiResult {
  grossYieldPercent: number;
  effectiveRent: number;
  vacancyLoss: number;
  operatingExpenses: number;
  netOperatingIncome: number;
  totalAcquisitionCost: number;
  netYieldPercent: number;
  /** null when NOI ≤ 0 (the investment never pays back from operations). */
  paybackYears: number | null;
  financing: null | {
    financedAmount: number;
    monthlyInstallment: number;
    annualDebtService: number;
    cashInvested: number;
    annualCashFlow: number;
    monthlyCashFlow: number;
    cashOnCashPercent: number | null;
    cashPaybackYears: number | null;
  };
}

const nz = (v: number) => (Number.isFinite(v) && v > 0 ? v : 0);

export function calculateRoi(input: RoiInput): RoiResult {
  const price = nz(input.purchasePrice);
  const rent = nz(input.annualRent);
  const vacancy = Math.min(100, nz(input.vacancyPercent));
  const vacancyLoss = rent * (vacancy / 100);
  const effectiveRent = rent - vacancyLoss;
  const operatingExpenses = nz(input.maintenance) + nz(input.management) + nz(input.otherExpenses);
  const netOperatingIncome = effectiveRent - operatingExpenses;
  const totalAcquisitionCost = price + nz(input.acquisitionCosts);

  const grossYieldPercent = price > 0 ? (rent / price) * 100 : 0;
  const netYieldPercent = totalAcquisitionCost > 0 ? (netOperatingIncome / totalAcquisitionCost) * 100 : 0;
  const paybackYears = netOperatingIncome > 0 ? totalAcquisitionCost / netOperatingIncome : null;

  let financing: RoiResult["financing"] = null;
  if (input.financing && price > 0) {
    const down = Math.min(price, nz(input.financing.downPayment));
    const f = calculateFinancing({
      propertyPrice: price,
      downPayment: down,
      annualRatePercent: nz(input.financing.annualRatePercent),
      rateKind: input.financing.rateKind,
      termYears: nz(input.financing.termYears),
    });
    const annualDebtService = f.monthlyInstallment * 12;
    const cashInvested = down + nz(input.acquisitionCosts);
    const annualCashFlow = netOperatingIncome - annualDebtService;
    financing = {
      financedAmount: f.financedAmount,
      monthlyInstallment: f.monthlyInstallment,
      annualDebtService,
      cashInvested,
      annualCashFlow,
      monthlyCashFlow: annualCashFlow / 12,
      cashOnCashPercent: cashInvested > 0 ? (annualCashFlow / cashInvested) * 100 : null,
      cashPaybackYears: annualCashFlow > 0 && cashInvested > 0 ? cashInvested / annualCashFlow : null,
    };
  }

  return {
    grossYieldPercent,
    effectiveRent,
    vacancyLoss,
    operatingExpenses,
    netOperatingIncome,
    totalAcquisitionCost,
    netYieldPercent,
    paybackYears,
    financing,
  };
}
