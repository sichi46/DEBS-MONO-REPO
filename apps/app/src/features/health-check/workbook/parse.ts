/**
 * Turns an uploaded Financial Health Check workbook into the figures the
 * engine needs. Only the cells a customer types into are read; every result
 * is recalculated by the engine, so nothing depends on Excel's saved formula
 * results.
 */
import { DEFAULT_SCORECARD_BENCHMARKS } from "../engine/investor";
import { DEFAULT_DASHBOARD_BENCHMARKS } from "../engine/ratios";
import {
  DASHBOARD_KEYS,
  RAW_KEYS,
  SCORECARD_KEYS,
  TOTAL_KEYS,
  type Benchmark,
  type DashboardBenchmarks,
  type DealTerms,
  type Edition,
  type FigureKey,
  type Num,
  type ParsedWorkbook,
  type RawFigures,
  type ScorecardBenchmarks,
  type TaxInputs,
  type YearFigures,
} from "../engine/types";
import { WorkbookError } from "./errors";
import { readWorkbook, type Sheet, type Workbook } from "./xlsx";

/** Uploads larger than this are rejected before reading. The templates are under 50 KB. */
export const MAX_FILE_BYTES = 5 * 1024 * 1024;

/** Row of each figure. The same rows are used on "Inputs" and "Simple Input". */
export const FIGURE_ROWS: Record<FigureKey, number> = {
  revenue: 6,
  cogs: 7,
  grossProfit: 8,
  opex: 9,
  ebit: 10,
  interest: 11,
  otherIncome: 12,
  ebt: 13,
  tax: 14,
  netIncome: 15,
  cash: 18,
  receivables: 19,
  inventory: 20,
  otherCurrentAssets: 21,
  totalCurrentAssets: 22,
  fixedAssets: 23,
  otherLongTermAssets: 24,
  totalAssets: 25,
  payables: 28,
  shortTermDebt: 29,
  otherCurrentLiabilities: 30,
  totalCurrentLiabilities: 31,
  longTermDebt: 32,
  otherLongTermLiabilities: 33,
  totalLiabilities: 34,
  equity: 35,
  totalLiabilitiesAndEquity: 36,
};

const DASHBOARD_FIRST_ROW = 5;
const SCORECARD_FIRST_ROW = 39;

const DEAL_ROWS: Record<keyof DealTerms, number> = {
  amount: 6,
  share: 7,
  years: 8,
  growth: 9,
  payout: 10,
  exitMultiple: 11,
  targetReturn: 12,
};

const SHEETS = {
  business: { inputs: "Inputs", dashboard: "Dashboard" },
  investor: {
    inputs: "Simple Input",
    dashboard: "Dashboard",
    investorView: "Investor View",
    taxView: "Tax View",
  },
} as const;

/** Label cells that must still be where the template put them. */
const ANCHORS: Record<
  Edition,
  [sheet: string, ref: string, startsWith: string][]
> = {
  business: [
    ["Inputs", "B6", "revenue"],
    ["Inputs", "B25", "total assets"],
    ["Inputs", "B35", "total owner"],
    ["Dashboard", "B5", "current ratio"],
    ["Dashboard", "B14", "cash conversion"],
  ],
  investor: [
    ["Simple Input", "B6", "sales"],
    ["Simple Input", "B35", "owner"],
    ["Dashboard", "B5", "current ratio"],
    ["Dashboard", "B14", "cash conversion"],
    ["Investor View", "B6", "amount you invest"],
    ["Investor View", "B12", "yearly return"],
    ["Investor View", "B39", "sales growth"],
    ["Investor View", "B47", "net debt"],
    ["Tax View", "B15", "tax rate"],
    ["Tax View", "B19", "months left"],
  ],
};

export const EDITION_NAMES: Record<Edition, string> = {
  business: "Business Edition",
  investor: "Investor Edition",
};

export function detectEdition(sheetNames: string[]): Edition | null {
  const has = (name: string) => sheetNames.includes(name);
  if (has("Simple Input") && has("Investor View") && has("Tax View")) {
    return "investor";
  }
  if (has("Inputs") && has("Ratios") && has("Dashboard")) return "business";
  return null;
}

/** Accepts numbers typed as text, such as "1,200,000", "1 200 000", "(5,000)" or "20%". */
export function parseLooseNumber(text: string): number | null {
  let s = text.trim().replace(/[\s,\u00a0]/g, "");
  if (s === "") return null;
  let sign = 1;
  if (/^\(.*\)$/.test(s)) {
    sign = -1;
    s = s.slice(1, -1);
  }
  let scale = 1;
  if (s.endsWith("%")) {
    scale = 0.01;
    s = s.slice(0, -1);
  }
  if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  return sign * Number(s) * scale;
}

class Reader {
  problems: string[] = [];

  constructor(
    private sheet: Sheet,
    private sheetName: string,
  ) {}

  /** A typed-in number, or null when the cell is empty. Records a problem for anything else. */
  number(ref: string): Num {
    const cell = this.sheet.get(ref);
    if (!cell) return null;
    if (cell.kind === "number") return cell.value;
    if (cell.kind === "text") {
      if (cell.value.trim() === "") return null;
      const parsed = parseLooseNumber(cell.value);
      if (parsed !== null) return parsed;
      const shown =
        cell.value.length > 24 ? `${cell.value.slice(0, 24)}...` : cell.value;
      this.problems.push(
        `${this.sheetName}, cell ${ref}: "${shown}" is not a number.`,
      );
      return null;
    }
    this.problems.push(
      `${this.sheetName}, cell ${ref}: we could not read a number here. Type the figure in directly.`,
    );
    return null;
  }

  /** Like number(), but quietly falls back when the cell is empty or unreadable. */
  numberOr(ref: string, fallback: number): number {
    const cell = this.sheet.get(ref);
    if (cell?.kind === "number") return cell.value;
    if (cell?.kind === "text") return parseLooseNumber(cell.value) ?? fallback;
    return fallback;
  }

  text(ref: string): string {
    const cell = this.sheet.get(ref);
    return cell?.kind === "text" ? cell.value : "";
  }

  check(ref: string, value: Num, ok: (v: number) => boolean, rule: string) {
    if (value !== null && !ok(value)) {
      this.problems.push(`${this.sheetName}, cell ${ref}: ${rule}`);
    }
  }
}

function readBenchmarks<K extends string>(
  reader: Reader,
  keys: readonly K[],
  firstRow: number,
  defaults: Record<K, Benchmark>,
): Record<K, Benchmark> {
  const out = {} as Record<K, Benchmark>;
  keys.forEach((key, i) => {
    const row = firstRow + i;
    out[key] = {
      good: reader.numberOr(`F${row}`, defaults[key].good),
      watch: reader.numberOr(`G${row}`, defaults[key].watch),
    };
  });
  return out;
}

async function requireSheet(workbook: Workbook, name: string): Promise<Sheet> {
  const sheet = await workbook.sheet(name);
  if (!sheet) {
    throw new WorkbookError(
      "layout-changed",
      `The "${name}" tab is missing from this workbook. Download a fresh copy, enter your figures again and upload that.`,
    );
  }
  return sheet;
}

function readFigures<K extends FigureKey>(
  reader: Reader,
  keys: readonly K[],
  column: "C" | "D",
): Record<K, number> {
  const out = {} as Record<K, number>;
  for (const key of keys) {
    out[key] = reader.number(`${column}${FIGURE_ROWS[key]}`) ?? 0;
  }
  return out;
}

/**
 * Read an uploaded workbook.
 *
 * @param expected the product page the customer is uploading on
 * @throws WorkbookError with a message that can be shown as is
 */
export async function parseWorkbook(
  bytes: Uint8Array,
  expected: Edition,
): Promise<ParsedWorkbook> {
  const workbook = await readWorkbook(bytes);
  const edition = detectEdition(workbook.sheetNames);

  if (edition === null) {
    throw new WorkbookError(
      "wrong-template",
      "This is not a DEBS Financial Health Check workbook. Download the workbook from this page, fill it in and upload that file.",
    );
  }
  if (edition !== expected) {
    throw new WorkbookError(
      "wrong-edition",
      `This file is the ${EDITION_NAMES[edition]} workbook, but this page is for the ${EDITION_NAMES[expected]}.`,
      { edition },
    );
  }

  for (const [sheetName, ref, startsWith] of ANCHORS[edition]) {
    const sheet = await requireSheet(workbook, sheetName);
    const cell = sheet.get(ref);
    const label = cell?.kind === "text" ? cell.value.trim().toLowerCase() : "";
    if (!label.startsWith(startsWith)) {
      throw new WorkbookError(
        "layout-changed",
        "The layout of this workbook has been changed (rows or tabs were moved, added or deleted), so we cannot read it safely. Download a fresh copy, enter your figures again and upload that.",
      );
    }
  }

  const problems: string[] = [];
  let parsed: ParsedWorkbook;

  if (edition === "business") {
    const names = SHEETS.business;
    const inputs = new Reader(
      await requireSheet(workbook, names.inputs),
      names.inputs,
    );
    const dashboard = new Reader(
      await requireSheet(workbook, names.dashboard),
      names.dashboard,
    );
    const keys = [...RAW_KEYS, ...TOTAL_KEYS] as const;
    parsed = {
      edition,
      prior: readFigures(inputs, keys, "C") as YearFigures,
      current: readFigures(inputs, keys, "D") as YearFigures,
      benchmarks: readBenchmarks(
        dashboard,
        DASHBOARD_KEYS,
        DASHBOARD_FIRST_ROW,
        DEFAULT_DASHBOARD_BENCHMARKS,
      ) as DashboardBenchmarks,
    };
    problems.push(...inputs.problems);
  } else {
    const names = SHEETS.investor;
    const inputs = new Reader(
      await requireSheet(workbook, names.inputs),
      names.inputs,
    );
    const dashboard = new Reader(
      await requireSheet(workbook, names.dashboard),
      names.dashboard,
    );
    const investorView = new Reader(
      await requireSheet(workbook, names.investorView),
      names.investorView,
    );
    const taxView = new Reader(
      await requireSheet(workbook, names.taxView),
      names.taxView,
    );

    const deal = {} as DealTerms;
    for (const key of Object.keys(DEAL_ROWS) as (keyof DealTerms)[]) {
      deal[key] = investorView.number(`C${DEAL_ROWS[key]}`);
    }
    // The same limits the workbook's own cells enforce.
    const between = (low: number, high: number) => (v: number) =>
      v >= low && v <= high;
    investorView.check(
      "C6",
      deal.amount,
      (v) => v >= 0,
      "the amount you invest cannot be negative.",
    );
    investorView.check(
      "C7",
      deal.share,
      between(0, 1),
      "the share must be between 0% and 100%.",
    );
    investorView.check(
      "C8",
      deal.years,
      (v) => Number.isInteger(v) && v >= 1 && v <= 5,
      "years must be a whole number from 1 to 5.",
    );
    investorView.check(
      "C9",
      deal.growth,
      between(-1, 10),
      "enter the growth as a percentage, for example 10%.",
    );
    investorView.check(
      "C10",
      deal.payout,
      between(0, 1),
      "the payout must be between 0% and 100%.",
    );
    investorView.check(
      "C11",
      deal.exitMultiple,
      (v) => v >= 0,
      "the sale multiple cannot be negative.",
    );
    investorView.check(
      "C12",
      deal.targetReturn,
      between(-1, 10),
      "enter your target as a percentage, for example 20%.",
    );

    const tax: TaxInputs = {
      rate: taxView.number("D15"),
      alreadyPaid: taxView.number("D17"),
      monthsLeft: taxView.number("D19"),
    };
    taxView.check(
      "D15",
      tax.rate,
      between(0, 1),
      "the tax rate must be between 0% and 100%.",
    );
    taxView.check(
      "D17",
      tax.alreadyPaid,
      (v) => v >= 0,
      "tax already paid cannot be negative.",
    );
    taxView.check(
      "D19",
      tax.monthsLeft,
      (v) => v >= 0,
      "months left cannot be negative.",
    );

    parsed = {
      edition,
      prior: readFigures(inputs, RAW_KEYS, "C") as RawFigures,
      current: readFigures(inputs, RAW_KEYS, "D") as RawFigures,
      benchmarks: readBenchmarks(
        dashboard,
        DASHBOARD_KEYS,
        DASHBOARD_FIRST_ROW,
        DEFAULT_DASHBOARD_BENCHMARKS,
      ) as DashboardBenchmarks,
      deal,
      scorecardBenchmarks: readBenchmarks(
        investorView,
        SCORECARD_KEYS,
        SCORECARD_FIRST_ROW,
        DEFAULT_SCORECARD_BENCHMARKS,
      ) as ScorecardBenchmarks,
      tax,
    };
    problems.push(
      ...inputs.problems,
      ...investorView.problems,
      ...taxView.problems,
    );
  }

  if (problems.length > 0) {
    throw new WorkbookError(
      "bad-cells",
      "Some cells need fixing before we can read this workbook. Correct them in Excel, save, and upload the file again.",
      { details: problems },
    );
  }

  const allZero = (figures: Record<string, number>) =>
    Object.values(figures).every((v) => v === 0);
  if (allZero(parsed.prior) && allZero(parsed.current)) {
    throw new WorkbookError(
      "empty",
      `This workbook has no figures yet. Fill in the yellow cells on the "${SHEETS[edition].inputs}" tab, save the file, then upload it.`,
    );
  }

  return parsed;
}

/** Read a file chosen by the customer. Nothing is sent to a server. */
export async function parseWorkbookFile(
  file: File,
  expected: Edition,
): Promise<ParsedWorkbook> {
  if (file.size > MAX_FILE_BYTES) {
    throw new WorkbookError(
      "too-large",
      "This file is too large to be a Financial Health Check workbook (the limit is 5 MB). Upload the workbook you downloaded from this page.",
    );
  }
  return parseWorkbook(await readBytes(file), expected);
}

function readBytes(file: Blob): Promise<Uint8Array> {
  if (typeof file.arrayBuffer === "function") {
    return file.arrayBuffer().then((buffer) => new Uint8Array(buffer));
  }
  // Older browsers without Blob.arrayBuffer().
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}
