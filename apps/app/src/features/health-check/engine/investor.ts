import { countStatuses, divide, statusOf, trendOf } from "./ratios";
import {
  SCORECARD_KEYS,
  type DealTerms,
  type Direction,
  type InvestorAssessment,
  type Num,
  type ScenarioYear,
  type ScorecardBenchmarks,
  type ScorecardKey,
  type ScoreRow,
  type Unit,
  type YearFigures,
} from "./types";

export const SCORECARD_META: Record<
  ScorecardKey,
  { unit: Unit; direction: Direction }
> = {
  salesGrowth: { unit: "percent", direction: "higher" },
  netProfitGrowth: { unit: "percent", direction: "higher" },
  operatingMargin: { unit: "percent", direction: "higher" },
  roe: { unit: "percent", direction: "higher" },
  currentRatio: { unit: "times", direction: "higher" },
  cashCover: { unit: "months", direction: "higher" },
  debtToEquity: { unit: "times", direction: "lower" },
  interestCoverage: { unit: "times", direction: "higher" },
  netDebtToEbit: { unit: "times", direction: "lower" },
};

/** The starting benchmarks on the Investor View scorecard. Customers may change them. */
export const DEFAULT_SCORECARD_BENCHMARKS: ScorecardBenchmarks = {
  salesGrowth: { good: 0.1, watch: 0 },
  netProfitGrowth: { good: 0.1, watch: 0 },
  operatingMargin: { good: 0.15, watch: 0.08 },
  roe: { good: 0.15, watch: 0.08 },
  currentRatio: { good: 1.5, watch: 1 },
  cashCover: { good: 6, watch: 3 },
  debtToEquity: { good: 1, watch: 2 },
  interestCoverage: { good: 3, watch: 1.5 },
  netDebtToEbit: { good: 2, watch: 4 },
};

export const EMPTY_DEAL: DealTerms = {
  amount: null,
  share: null,
  years: null,
  growth: null,
  payout: null,
  exitMultiple: null,
  targetReturn: null,
};

/** Net present value of yearly cash flows at rate r (cash flow 0 is today). */
function npv(rate: number, cashFlows: number[]): number {
  let total = 0;
  for (let t = 0; t < cashFlows.length; t++) {
    total += cashFlows[t] / Math.pow(1 + rate, t);
  }
  return total;
}

/**
 * Yearly return that makes the cash flows add up to zero (Excel's IRR).
 *
 * Returns null when there is no answer (for example no money in, or nothing
 * coming back). Unlike Excel, which gives up with an error on steep losses,
 * this always finds the rate when one exists.
 */
export function irr(cashFlows: number[]): Num {
  const hasOutflow = cashFlows.some((c) => c < 0);
  const hasInflow = cashFlows.some((c) => c > 0);
  if (!hasOutflow || !hasInflow) return null;

  // Sample rates from just above -100% upwards and look for a sign change.
  const points: number[] = [];
  for (let r = -0.999; r < 1; r += 0.001) points.push(r);
  for (let r = 1; r < 100; r += 0.1) points.push(r);
  for (let r = 100; r <= 1e6; r *= 1.5) points.push(r);

  let best: [number, number] | null = null;
  let previous = npv(points[0], cashFlows);
  for (let i = 1; i < points.length; i++) {
    const value = npv(points[i], cashFlows);
    if (previous === 0) return points[i - 1];
    if (
      Number.isFinite(previous) &&
      Number.isFinite(value) &&
      previous * value < 0
    ) {
      // With several answers, prefer the one nearest Excel's starting guess of 10%.
      if (
        best === null ||
        Math.abs(points[i] - 0.1) < Math.abs(best[1] - 0.1)
      ) {
        best = [points[i - 1], points[i]];
      }
    }
    previous = value;
  }
  if (best === null) return null;

  let [low, high] = best;
  let lowValue = npv(low, cashFlows);
  for (let i = 0; i < 200; i++) {
    const mid = (low + high) / 2;
    const midValue = npv(mid, cashFlows);
    if (midValue === 0 || high - low < 1e-13) return mid;
    if (lowValue * midValue < 0) {
      high = mid;
    } else {
      low = mid;
      lowValue = midValue;
    }
  }
  return (low + high) / 2;
}

const n = (value: Num): number => value ?? 0;

/** The Investor View tab. Business figures come from the current year, as in the workbook. */
export function assessInvestor(
  current: YearFigures,
  prior: YearFigures,
  deal: DealTerms,
  benchmarks: ScorecardBenchmarks,
): InvestorAssessment {
  const amount = n(deal.amount);
  const share = n(deal.share);
  const years = n(deal.years);
  const growth = n(deal.growth);
  const payout = n(deal.payout);
  const exitMultiple = n(deal.exitMultiple);

  // 2. What you are paying (valuation today)
  const impliedValue: Num = amount > 0 && share > 0 ? amount / share : null;
  const shareOfProfit: Num = share > 0 ? share * current.netIncome : null;
  const valuation = {
    impliedValue,
    priceToEarnings:
      impliedValue !== null && current.netIncome > 0
        ? impliedValue / current.netIncome
        : null,
    priceToSales:
      impliedValue !== null && current.revenue > 0
        ? impliedValue / current.revenue
        : null,
    priceToBook:
      impliedValue !== null && current.equity > 0
        ? impliedValue / current.equity
        : null,
    earningsYield:
      impliedValue !== null && impliedValue > 0
        ? current.netIncome / impliedValue
        : null,
    shareOfProfit,
    paybackYears:
      shareOfProfit !== null && shareOfProfit > 0 && amount > 0
        ? amount / shareOfProfit
        : null,
  };

  // 3. Return scenario (years 0 to 5)
  const scenario: ScenarioYear[] = [];
  let profit = current.netIncome;
  scenario.push({ year: 0, profit, dividends: 0, sale: 0, cashFlow: -amount });
  for (let year = 1; year <= 5; year++) {
    profit = profit * (1 + growth);
    const dividends = year <= years ? share * profit * payout : 0;
    const sale = year === years ? share * profit * exitMultiple : 0;
    scenario.push({
      year,
      profit,
      dividends,
      sale,
      cashFlow: dividends + sale,
    });
  }

  const totalBack = scenario.slice(1).reduce((sum, y) => sum + y.cashFlow, 0);
  const rate = irr(scenario.map((y) => y.cashFlow));
  const results = {
    totalBack,
    profit: amount > 0 ? totalBack - amount : null,
    moneyMultiple: amount > 0 ? totalBack / amount : null,
    irr: rate,
    verdict:
      rate !== null && deal.targetReturn !== null
        ? rate >= deal.targetReturn
          ? ("meets" as const)
          : ("below" as const)
        : null,
  };

  // 4. Business strength scorecard
  const debt = (f: YearFigures) => f.shortTermDebt + f.longTermDebt;
  const cashCover = (f: YearFigures): Num =>
    f.cogs + f.opex > 0 ? f.cash / ((f.cogs + f.opex) / 12) : null;
  const netDebtToEbit = (f: YearFigures): Num =>
    f.ebit > 0 ? (debt(f) - f.cash) / f.ebit : null;

  const values: Record<ScorecardKey, { current: Num; prior: Num }> = {
    salesGrowth: {
      current: prior.revenue > 0 ? current.revenue / prior.revenue - 1 : null,
      prior: null,
    },
    netProfitGrowth: {
      current:
        prior.netIncome > 0 ? current.netIncome / prior.netIncome - 1 : null,
      prior: null,
    },
    operatingMargin: {
      current: divide(current.ebit, current.revenue),
      prior: divide(prior.ebit, prior.revenue),
    },
    roe: {
      current: divide(current.netIncome, current.equity),
      prior: divide(prior.netIncome, prior.equity),
    },
    currentRatio: {
      current: divide(
        current.totalCurrentAssets,
        current.totalCurrentLiabilities,
      ),
      prior: divide(prior.totalCurrentAssets, prior.totalCurrentLiabilities),
    },
    cashCover: { current: cashCover(current), prior: cashCover(prior) },
    debtToEquity: {
      current: divide(debt(current), current.equity),
      prior: divide(debt(prior), prior.equity),
    },
    interestCoverage: {
      current: divide(current.ebit, current.interest),
      prior: divide(prior.ebit, prior.interest),
    },
    netDebtToEbit: {
      current: netDebtToEbit(current),
      prior: netDebtToEbit(prior),
    },
  };

  const scorecard: ScoreRow<ScorecardKey>[] = SCORECARD_KEYS.map((key) => {
    const { unit, direction } = SCORECARD_META[key];
    const benchmark = benchmarks[key];
    const value = values[key];
    return {
      key,
      unit,
      direction,
      current: value.current,
      prior: value.prior,
      trend: trendOf(value.current, value.prior, direction),
      good: benchmark.good,
      watch: benchmark.watch,
      status: statusOf(value.current, benchmark, direction),
    };
  });

  return {
    deal,
    hasDeal: amount > 0 && share > 0,
    valuation,
    scenario,
    results,
    scorecard,
    counts: countStatuses(scorecard),
  };
}
