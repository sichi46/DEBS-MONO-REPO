/**
 * Types shared by the Financial Health Check engine.
 *
 * The engine mirrors the two Excel workbooks (Business Edition and Investor
 * Edition) so that the on-screen assessment shows the same results a customer
 * sees in Excel.
 */

export type Edition = "business" | "investor";

/** A calculated value. `null` is the workbook's "n/a". */
export type Num = number | null;

/** Figures a customer types in both editions. */
export const RAW_KEYS = [
  "revenue",
  "cogs",
  "opex",
  "interest",
  "otherIncome",
  "tax",
  "cash",
  "receivables",
  "inventory",
  "otherCurrentAssets",
  "fixedAssets",
  "otherLongTermAssets",
  "payables",
  "shortTermDebt",
  "otherCurrentLiabilities",
  "longTermDebt",
  "otherLongTermLiabilities",
  "equity",
] as const;

/** Subtotals. Typed by hand in the Business Edition, formulas in the Investor Edition. */
export const TOTAL_KEYS = [
  "grossProfit",
  "ebit",
  "ebt",
  "netIncome",
  "totalCurrentAssets",
  "totalAssets",
  "totalCurrentLiabilities",
  "totalLiabilities",
  "totalLiabilitiesAndEquity",
] as const;

export type RawKey = (typeof RAW_KEYS)[number];
export type TotalKey = (typeof TOTAL_KEYS)[number];
export type FigureKey = RawKey | TotalKey;

export type RawFigures = Record<RawKey, number>;
export type YearFigures = Record<FigureKey, number>;

export type YearKey = "prior" | "current";

export const RATIO_KEYS = [
  "currentRatio",
  "quickRatio",
  "cashRatio",
  "workingCapital",
  "grossMargin",
  "operatingMargin",
  "netMargin",
  "roa",
  "roe",
  "debtToEquity",
  "debtToAssets",
  "liabilitiesToEquity",
  "interestCoverage",
  "assetTurnover",
  "inventoryTurnover",
  "dio",
  "receivablesTurnover",
  "dso",
  "payablesTurnover",
  "dpo",
  "ccc",
] as const;
export type RatioKey = (typeof RATIO_KEYS)[number];
export type RatioSet = Record<RatioKey, Num>;

/** The ten ratios on the workbook's Dashboard tab, in the same order. */
export const DASHBOARD_KEYS = [
  "currentRatio",
  "quickRatio",
  "grossMargin",
  "netMargin",
  "roa",
  "roe",
  "debtToEquity",
  "interestCoverage",
  "dso",
  "ccc",
] as const;
export type DashboardKey = (typeof DASHBOARD_KEYS)[number];

/** The nine measures on the Investor View scorecard, in the same order. */
export const SCORECARD_KEYS = [
  "salesGrowth",
  "netProfitGrowth",
  "operatingMargin",
  "roe",
  "currentRatio",
  "cashCover",
  "debtToEquity",
  "interestCoverage",
  "netDebtToEbit",
] as const;
export type ScorecardKey = (typeof SCORECARD_KEYS)[number];

export type Unit = "times" | "percent" | "days" | "money" | "months" | "years";
export type Direction = "higher" | "lower";
export type Trend = "improving" | "declining" | "flat" | null;
export type Status = "good" | "watch" | "weak" | null;

export interface Benchmark {
  good: number;
  watch: number;
}

export type DashboardBenchmarks = Record<DashboardKey, Benchmark>;
export type ScorecardBenchmarks = Record<ScorecardKey, Benchmark>;

/** Investor View "deal terms". `null` means the cell was left empty. */
export interface DealTerms {
  amount: Num;
  share: Num;
  years: Num;
  growth: Num;
  payout: Num;
  exitMultiple: Num;
  targetReturn: Num;
}

/** Tax View inputs. `null` means the cell was left empty. */
export interface TaxInputs {
  rate: Num;
  alreadyPaid: Num;
  monthsLeft: Num;
}

/** What we read out of an uploaded workbook. Only typed-in cells, never formula results. */
export type ParsedWorkbook =
  | {
      edition: "business";
      prior: YearFigures;
      current: YearFigures;
      benchmarks: DashboardBenchmarks;
    }
  | {
      edition: "investor";
      prior: RawFigures;
      current: RawFigures;
      benchmarks: DashboardBenchmarks;
      deal: DealTerms;
      scorecardBenchmarks: ScorecardBenchmarks;
      tax: TaxInputs;
    };

export interface ScoreRow<K extends string = string> {
  key: K;
  unit: Unit;
  direction: Direction;
  current: Num;
  prior: Num;
  trend: Trend;
  good: number;
  watch: number;
  status: Status;
}

export interface StatusCounts {
  good: number;
  watch: number;
  weak: number;
}

/** "empty" = nothing entered for that year. */
export type BalanceState = "ok" | "check" | "empty";

export interface BalanceCheck {
  state: BalanceState;
  totalAssets: number;
  totalLiabilitiesAndEquity: number;
  /** Total assets minus (liabilities + equity). */
  difference: number;
}

/** A subtotal typed in the Business Edition that does not match its line items. */
export interface TotalMismatch {
  year: YearKey;
  key: TotalKey;
  entered: number;
  expected: number;
}

export interface ScenarioYear {
  year: number;
  profit: number;
  dividends: number;
  sale: number;
  cashFlow: number;
}

export interface InvestorAssessment {
  deal: DealTerms;
  /** False until an amount and a share have been entered. */
  hasDeal: boolean;
  valuation: {
    impliedValue: Num;
    priceToEarnings: Num;
    priceToSales: Num;
    priceToBook: Num;
    earningsYield: Num;
    shareOfProfit: Num;
    paybackYears: Num;
  };
  scenario: ScenarioYear[];
  results: {
    totalBack: number;
    profit: Num;
    moneyMultiple: Num;
    irr: Num;
    verdict: "meets" | "below" | null;
  };
  scorecard: ScoreRow<ScorecardKey>[];
  counts: StatusCounts;
}

export interface TaxYear {
  revenue: number;
  cogs: number;
  opex: number;
  interest: number;
  otherIncome: number;
  profitBeforeTax: number;
  taxExpense: number;
  taxShare: Num;
}

export interface TaxAssessment {
  prior: TaxYear;
  current: TaxYear;
  rate: number;
  /** False until a tax rate has been entered. */
  hasRate: boolean;
  estimatedTax: number;
  alreadyPaid: number;
  stillToSetAside: number;
  monthsLeft: Num;
  monthlySetAside: Num;
}

export interface Assessment {
  edition: Edition;
  figures: Record<YearKey, YearFigures>;
  balance: Record<YearKey, BalanceCheck>;
  totalMismatches: TotalMismatch[];
  ratios: Record<YearKey, RatioSet>;
  dashboard: ScoreRow<DashboardKey>[];
  counts: StatusCounts;
  investor?: InvestorAssessment;
  tax?: TaxAssessment;
}
