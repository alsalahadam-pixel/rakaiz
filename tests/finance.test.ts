import { describe, expect, it } from "vitest";
import {
  assessAffordability,
  calculateFinancing,
  calculateTransactionCosts,
  equivalentAnnualRate,
  maxPrincipalForInstallment,
  monthlyInstallmentFlat,
  monthlyInstallmentReducing,
} from "../src/lib/finance/mortgage";
import { calculateRoi } from "../src/lib/finance/roi";

describe("reducing-balance installment", () => {
  it("matches the standard amortisation formula", () => {
    // 1,000,000 at 5% for 25 years → 5,845.90 (textbook value)
    expect(monthlyInstallmentReducing(1_000_000, 5, 300)).toBeCloseTo(5845.9, 1);
  });
  it("handles a zero rate as straight-line repayment", () => {
    expect(monthlyInstallmentReducing(1_200_000, 0, 240)).toBe(5000);
  });
  it("returns 0 for no principal or no term", () => {
    expect(monthlyInstallmentReducing(0, 5, 240)).toBe(0);
    expect(monthlyInstallmentReducing(100_000, 5, 0)).toBe(0);
  });
});

describe("flat-rate installment", () => {
  it("charges profit on the original amount", () => {
    // 1,000,000 at 3% flat for 20 years: profit 600,000 → 1,600,000 / 240
    expect(monthlyInstallmentFlat(1_000_000, 3, 240)).toBeCloseTo(6666.67, 2);
  });
  it("reports an equivalent reducing rate well above the flat rate", () => {
    const r = calculateFinancing({ propertyPrice: 1_100_000, downPayment: 100_000, annualRatePercent: 3, rateKind: "flat", termYears: 20 });
    expect(r.totalProfit).toBeCloseTo(600_000, 0);
    expect(r.equivalentAnnualRatePercent).toBeGreaterThan(5);
    expect(r.equivalentAnnualRatePercent).toBeLessThan(6);
    // The equivalent rate reproduces the same installment on a reducing basis.
    expect(monthlyInstallmentReducing(1_000_000, r.equivalentAnnualRatePercent, 240)).toBeCloseTo(r.monthlyInstallment, 2);
  });
});

describe("calculateFinancing", () => {
  it("derives totals from the installment", () => {
    const r = calculateFinancing({ propertyPrice: 1_500_000, downPayment: 150_000, annualRatePercent: 5.5, rateKind: "apr", termYears: 25 });
    expect(r.financedAmount).toBe(1_350_000);
    expect(r.months).toBe(300);
    expect(r.totalPayments).toBeCloseTo(r.monthlyInstallment * 300, 6);
    expect(r.totalProfit).toBeCloseTo(r.totalPayments - 1_350_000, 6);
    expect(r.equivalentAnnualRatePercent).toBe(5.5);
  });
  it("never finances a negative amount", () => {
    const r = calculateFinancing({ propertyPrice: 500_000, downPayment: 600_000, annualRatePercent: 5, rateKind: "apr", termYears: 10 });
    expect(r.financedAmount).toBe(0);
    expect(r.monthlyInstallment).toBe(0);
  });
});

describe("equivalentAnnualRate", () => {
  it("inverts the amortisation formula", () => {
    const m = monthlyInstallmentReducing(800_000, 6.25, 180);
    expect(equivalentAnnualRate(800_000, m, 180)).toBeCloseTo(6.25, 4);
  });
  it("is zero when payments only return principal", () => {
    expect(equivalentAnnualRate(120_000, 1000, 120)).toBe(0);
  });
});

describe("transaction costs", () => {
  it("adds RETT, brokerage, VAT on brokerage and fees", () => {
    const c = calculateTransactionCosts(1_000_000, { rettPercent: 5, brokeragePercent: 2.5, vatOnBrokeragePercent: 15, otherFees: 5000 });
    expect(c.rett).toBe(50_000);
    expect(c.brokerage).toBe(25_000);
    expect(c.brokerageVat).toBe(3750);
    expect(c.total).toBe(83_750);
  });
});

describe("affordability", () => {
  it("flags debt ratio, age and down-payment limits", () => {
    const a = assessAffordability({
      monthlySalary: 20_000, monthlyObligations: 3000, monthlyInstallment: 8500, maxDebtRatioPercent: 55,
      age: 48, termYears: 25, maxAgeAtMaturity: 70, downPaymentPercent: 8, minDownPaymentPercent: 10,
    });
    expect(a.debtRatioPercent).toBeCloseTo(57.5, 6);
    expect(a.withinDebtRatio).toBe(false);
    expect(a.maxInstallment).toBe(8000);
    expect(a.ageAtMaturity).toBe(73);
    expect(a.withinAgeLimit).toBe(false);
    expect(a.maxTermByAge).toBe(22);
    expect(a.meetsDownPayment).toBe(false);
  });
  it("inverts the installment to a maximum principal", () => {
    const m = monthlyInstallmentReducing(900_000, 5, 300);
    expect(maxPrincipalForInstallment(m, 5, 300, "apr")).toBeCloseTo(900_000, 2);
    const f = monthlyInstallmentFlat(900_000, 3, 300);
    expect(maxPrincipalForInstallment(f, 3, 300, "flat")).toBeCloseTo(900_000, 2);
  });
});

describe("calculateRoi", () => {
  const base = {
    purchasePrice: 1_000_000, annualRent: 70_000, vacancyPercent: 0, maintenance: 5000,
    management: 3500, otherExpenses: 1500, acquisitionCosts: 75_000,
  };
  it("computes gross and net yields, NOI and payback", () => {
    const r = calculateRoi(base);
    expect(r.grossYieldPercent).toBeCloseTo(7, 10);
    expect(r.operatingExpenses).toBe(10_000);
    expect(r.netOperatingIncome).toBe(60_000);
    expect(r.totalAcquisitionCost).toBe(1_075_000);
    expect(r.netYieldPercent).toBeCloseTo((60_000 / 1_075_000) * 100, 10);
    expect(r.paybackYears).toBeCloseTo(1_075_000 / 60_000, 10);
    expect(r.financing).toBeNull();
  });
  it("applies vacancy to income, not to gross yield", () => {
    const r = calculateRoi({ ...base, vacancyPercent: 10 });
    expect(r.grossYieldPercent).toBeCloseTo(7, 10);
    expect(r.vacancyLoss).toBe(7000);
    expect(r.netOperatingIncome).toBe(53_000);
  });
  it("returns no payback when NOI is not positive", () => {
    expect(calculateRoi({ ...base, annualRent: 8000 }).paybackYears).toBeNull();
  });
  it("computes cash-on-cash return with financing", () => {
    const r = calculateRoi({ ...base, financing: { downPayment: 300_000, annualRatePercent: 5, rateKind: "apr", termYears: 25 } });
    const m = monthlyInstallmentReducing(700_000, 5, 300);
    expect(r.financing!.monthlyInstallment).toBeCloseTo(m, 8);
    expect(r.financing!.cashInvested).toBe(375_000);
    expect(r.financing!.annualCashFlow).toBeCloseTo(60_000 - m * 12, 6);
    expect(r.financing!.cashOnCashPercent).toBeCloseTo(((60_000 - m * 12) / 375_000) * 100, 6);
  });
});

describe("amortizationSchedule", () => {
  it("repays the full principal and matches total profit (reducing)", async () => {
    const { amortizationSchedule, calculateFinancing } = await import("../src/lib/finance/mortgage");
    const rows = amortizationSchedule(1_000_000, 5, 300, "reducing");
    expect(rows).toHaveLength(25);
    const principal = rows.reduce((s, r) => s + r.principal, 0);
    const profit = rows.reduce((s, r) => s + r.profit, 0);
    const f = calculateFinancing({ propertyPrice: 1_000_000, downPayment: 0, annualRatePercent: 5, rateKind: "reducing", termYears: 25 });
    expect(principal).toBeCloseTo(1_000_000, 2);
    expect(profit).toBeCloseTo(f.totalProfit, 2);
    expect(rows.at(-1)!.balance).toBeCloseTo(0, 2);
    // Early years are profit-heavy.
    expect(rows[0].profit).toBeGreaterThan(rows[0].principal);
  });

  it("spreads flat profit evenly and handles zero rate and partial years", async () => {
    const { amortizationSchedule } = await import("../src/lib/finance/mortgage");
    const flat = amortizationSchedule(600_000, 3, 120, "flat");
    expect(flat).toHaveLength(10);
    expect(flat[0].profit).toBeCloseTo(18_000, 6);
    expect(flat[0].principal).toBeCloseTo(60_000, 6);
    const zero = amortizationSchedule(120_000, 0, 18, "reducing");
    expect(zero).toHaveLength(2);
    expect(zero[0].principal).toBeCloseTo(80_000, 6);
    expect(zero[1].principal).toBeCloseTo(40_000, 6);
    expect(zero.reduce((s, r) => s + r.profit, 0)).toBe(0);
  });
});
