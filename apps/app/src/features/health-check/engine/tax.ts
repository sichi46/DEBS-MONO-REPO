import { divide } from "./ratios";
import type { TaxAssessment, TaxInputs, TaxYear, YearFigures } from "./types";

function taxYear(f: YearFigures): TaxYear {
  return {
    revenue: f.revenue,
    cogs: f.cogs,
    opex: f.opex,
    interest: f.interest,
    otherIncome: f.otherIncome,
    profitBeforeTax: f.ebt,
    taxExpense: f.tax,
    taxShare: divide(f.tax, f.ebt),
  };
}

/** The Tax View tab: profit before tax and what to set aside. */
export function assessTax(
  current: YearFigures,
  prior: YearFigures,
  inputs: TaxInputs,
): TaxAssessment {
  const rate = inputs.rate ?? 0;
  const alreadyPaid = inputs.alreadyPaid ?? 0;
  const estimatedTax = Math.max(0, current.ebt) * rate;
  const stillToSetAside = Math.max(0, estimatedTax - alreadyPaid);
  return {
    prior: taxYear(prior),
    current: taxYear(current),
    rate,
    hasRate: rate > 0,
    estimatedTax,
    alreadyPaid,
    stillToSetAside,
    monthsLeft: inputs.monthsLeft,
    monthlySetAside: divide(stillToSetAside, inputs.monthsLeft),
  };
}
