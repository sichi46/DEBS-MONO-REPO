import {
  DASHBOARD_KEYS,
  type BalanceCheck,
  type Benchmark,
  type DashboardBenchmarks,
  type DashboardKey,
  type Direction,
  type Num,
  type RatioSet,
  type RawFigures,
  type ScoreRow,
  type Status,
  type StatusCounts,
  type TotalKey,
  type Trend,
  type Unit,
  type YearFigures,
} from "./types";

/** Excel's `IFERROR(a / b, "n/a")`: "n/a" when either side is missing or the divisor is zero. */
export function divide(a: Num, b: Num): Num {
  if (a === null || b === null || b === 0) return null;
  return a / b;
}

/** Excel's ROUND(x, 0): halves round away from zero. */
export function roundHalfAway(x: number): number {
  return Math.sign(x) * Math.round(Math.abs(x));
}

/** The subtotals, worked out the way the Investor Edition's Simple Input tab does. */
export function deriveTotals(raw: RawFigures): Record<TotalKey, number> {
  const grossProfit = raw.revenue - raw.cogs;
  const ebit = grossProfit - raw.opex;
  const ebt = ebit - raw.interest + raw.otherIncome;
  const netIncome = ebt - raw.tax;
  const totalCurrentAssets =
    raw.cash + raw.receivables + raw.inventory + raw.otherCurrentAssets;
  const totalAssets =
    totalCurrentAssets + raw.fixedAssets + raw.otherLongTermAssets;
  const totalCurrentLiabilities =
    raw.payables + raw.shortTermDebt + raw.otherCurrentLiabilities;
  const totalLiabilities =
    totalCurrentLiabilities + raw.longTermDebt + raw.otherLongTermLiabilities;
  const totalLiabilitiesAndEquity = totalLiabilities + raw.equity;
  return {
    grossProfit,
    ebit,
    ebt,
    netIncome,
    totalCurrentAssets,
    totalAssets,
    totalCurrentLiabilities,
    totalLiabilities,
    totalLiabilitiesAndEquity,
  };
}

export function withTotals(raw: RawFigures): YearFigures {
  return { ...raw, ...deriveTotals(raw) };
}

export function isEmptyYear(f: YearFigures): boolean {
  return Object.values(f).every((v) => v === 0);
}

/** The workbook's "Assets = Liabilities + Equity?" check. */
export function checkBalance(f: YearFigures): BalanceCheck {
  const difference = f.totalAssets - f.totalLiabilitiesAndEquity;
  let state: BalanceCheck["state"];
  if (isEmptyYear(f)) state = "empty";
  else state = roundHalfAway(difference) === 0 ? "ok" : "check";
  return {
    state,
    totalAssets: f.totalAssets,
    totalLiabilitiesAndEquity: f.totalLiabilitiesAndEquity,
    difference,
  };
}

/** All 21 ratios on the workbook's Ratios tab, for one year. */
export function computeRatios(f: YearFigures): RatioSet {
  const debt = f.shortTermDebt + f.longTermDebt;
  const inventoryTurnover = divide(f.cogs, f.inventory);
  const receivablesTurnover = divide(f.revenue, f.receivables);
  const payablesTurnover = divide(f.cogs, f.payables);
  const dio = divide(365, inventoryTurnover);
  const dso = divide(365, receivablesTurnover);
  const dpo = divide(365, payablesTurnover);
  const ccc =
    dio === null || dso === null || dpo === null ? null : dio + dso - dpo;

  return {
    currentRatio: divide(f.totalCurrentAssets, f.totalCurrentLiabilities),
    quickRatio: divide(
      f.totalCurrentAssets - f.inventory,
      f.totalCurrentLiabilities,
    ),
    cashRatio: divide(f.cash, f.totalCurrentLiabilities),
    workingCapital: f.totalCurrentAssets - f.totalCurrentLiabilities,
    grossMargin: divide(f.grossProfit, f.revenue),
    operatingMargin: divide(f.ebit, f.revenue),
    netMargin: divide(f.netIncome, f.revenue),
    roa: divide(f.netIncome, f.totalAssets),
    roe: divide(f.netIncome, f.equity),
    debtToEquity: divide(debt, f.equity),
    debtToAssets: divide(debt, f.totalAssets),
    liabilitiesToEquity: divide(f.totalLiabilities, f.equity),
    interestCoverage: divide(f.ebit, f.interest),
    assetTurnover: divide(f.revenue, f.totalAssets),
    inventoryTurnover,
    dio,
    receivablesTurnover,
    dso,
    payablesTurnover,
    dpo,
    ccc,
  };
}

export function trendOf(current: Num, prior: Num, direction: Direction): Trend {
  if (current === null || prior === null) return null;
  if (current === prior) return "flat";
  const up = current > prior;
  return (direction === "higher" ? up : !up) ? "improving" : "declining";
}

export function statusOf(
  value: Num,
  benchmark: Benchmark,
  direction: Direction,
): Status {
  if (value === null) return null;
  if (direction === "higher") {
    if (value >= benchmark.good) return "good";
    return value >= benchmark.watch ? "watch" : "weak";
  }
  if (value <= benchmark.good) return "good";
  return value <= benchmark.watch ? "watch" : "weak";
}

export function countStatuses(rows: { status: Status }[]): StatusCounts {
  return {
    good: rows.filter((r) => r.status === "good").length,
    watch: rows.filter((r) => r.status === "watch").length,
    weak: rows.filter((r) => r.status === "weak").length,
  };
}

export const DASHBOARD_META: Record<
  DashboardKey,
  { unit: Unit; direction: Direction }
> = {
  currentRatio: { unit: "times", direction: "higher" },
  quickRatio: { unit: "times", direction: "higher" },
  grossMargin: { unit: "percent", direction: "higher" },
  netMargin: { unit: "percent", direction: "higher" },
  roa: { unit: "percent", direction: "higher" },
  roe: { unit: "percent", direction: "higher" },
  debtToEquity: { unit: "times", direction: "lower" },
  interestCoverage: { unit: "times", direction: "higher" },
  dso: { unit: "days", direction: "lower" },
  ccc: { unit: "days", direction: "lower" },
};

/** The starting benchmarks in both workbooks' Dashboard tab. Customers may change them. */
export const DEFAULT_DASHBOARD_BENCHMARKS: DashboardBenchmarks = {
  currentRatio: { good: 1.5, watch: 1 },
  quickRatio: { good: 1, watch: 0.7 },
  grossMargin: { good: 0.4, watch: 0.25 },
  netMargin: { good: 0.1, watch: 0.05 },
  roa: { good: 0.05, watch: 0.02 },
  roe: { good: 0.15, watch: 0.08 },
  debtToEquity: { good: 1, watch: 2 },
  interestCoverage: { good: 3, watch: 1.5 },
  dso: { good: 30, watch: 45 },
  ccc: { good: 45, watch: 75 },
};

export function buildDashboard(
  current: RatioSet,
  prior: RatioSet,
  benchmarks: DashboardBenchmarks,
): ScoreRow<DashboardKey>[] {
  return DASHBOARD_KEYS.map((key) => {
    const { unit, direction } = DASHBOARD_META[key];
    const benchmark = benchmarks[key];
    return {
      key,
      unit,
      direction,
      current: current[key],
      prior: prior[key],
      trend: trendOf(current[key], prior[key], direction),
      good: benchmark.good,
      watch: benchmark.watch,
      status: statusOf(current[key], benchmark, direction),
    };
  });
}
