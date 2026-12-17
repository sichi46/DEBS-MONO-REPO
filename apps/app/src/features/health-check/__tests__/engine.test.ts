/**
 * Checks the engine against the real workbooks.
 *
 * fixtures/scenarios.json holds figures that were typed into both Excel
 * workbooks, and the results the workbooks themselves calculated (recalculated
 * with LibreOffice). The engine must reproduce every one of them.
 */
import { describe, expect, it } from "vitest";

import { assess } from "../engine/assess";
import { DEFAULT_SCORECARD_BENCHMARKS, irr } from "../engine/investor";
import { DEFAULT_DASHBOARD_BENCHMARKS } from "../engine/ratios";
import type {
  DashboardBenchmarks,
  DealTerms,
  Num,
  ParsedWorkbook,
  RawFigures,
  ScorecardBenchmarks,
  TaxInputs,
  YearFigures,
} from "../engine/types";
import scenarios from "./fixtures/scenarios.json";

type ScoreRowJson = {
  key: string;
  current: Num;
  prior: Num;
  trend: string | null;
  good: number;
  watch: number;
  status: string | null;
};

function expectClose(actual: Num, expected: Num, label: string) {
  if (expected === null) {
    expect(actual, label).toBeNull();
    return;
  }
  expect(actual, label).not.toBeNull();
  const tolerance = Math.max(1e-9, Math.abs(expected) * 1e-9);
  expect(Math.abs((actual as number) - expected), label).toBeLessThanOrEqual(
    tolerance,
  );
}

function expectRows(
  actual: ScoreRowJson[],
  expected: ScoreRowJson[],
  label: string,
) {
  expect(actual.map((r) => r.key)).toEqual(expected.map((r) => r.key));
  expected.forEach((want, i) => {
    const got = actual[i];
    const where = `${label} ${want.key}`;
    expectClose(got.current, want.current, `${where} current`);
    expectClose(got.prior, want.prior, `${where} prior`);
    expect(got.trend, `${where} trend`).toBe(want.trend);
    expect(got.good, `${where} good`).toBe(want.good);
    expect(got.watch, `${where} watch`).toBe(want.watch);
    expect(got.status, `${where} status`).toBe(want.status);
  });
}

function withOverrides<
  T extends Record<string, { good: number; watch: number }>,
>(defaults: T, overrides: Record<string, number[]> | undefined): T {
  const out: Record<string, { good: number; watch: number }> = { ...defaults };
  for (const [key, [good, watch]] of Object.entries(overrides ?? {})) {
    out[key] = { good, watch };
  }
  return out as T;
}

const BALANCE = { OK: "ok", CHECK: "check", "Enter data": "empty" } as const;

describe("engine matches the Business Edition workbook", () => {
  for (const scenario of scenarios) {
    it(scenario.name, () => {
      const want = scenario.business;
      const workbook: ParsedWorkbook = {
        edition: "business",
        prior: want.figures.prior as YearFigures,
        current: want.figures.current as YearFigures,
        benchmarks: withOverrides<DashboardBenchmarks>(
          DEFAULT_DASHBOARD_BENCHMARKS,
          (scenario as { dashBenchmarks?: Record<string, number[]> })
            .dashBenchmarks,
        ),
      };
      const got = assess(workbook);

      for (const year of ["prior", "current"] as const) {
        for (const [key, value] of Object.entries(want.ratios[year])) {
          expectClose(
            got.ratios[year][key as keyof typeof got.ratios.prior],
            value as Num,
            `${year} ${key}`,
          );
        }
        // The Business workbook says "OK" for an empty year; we call that "empty".
        const state = got.balance[year].state;
        expect(state === "empty" ? "ok" : state).toBe(
          BALANCE[want.balance[year] as keyof typeof BALANCE],
        );
      }
      expectRows(got.dashboard, want.dashboard as ScoreRowJson[], "dashboard");
      expect(got.counts).toEqual(want.counts);
      expect(got.investor).toBeUndefined();
      expect(got.tax).toBeUndefined();
    });
  }

  it("lists subtotals that do not match their line items", () => {
    const scenario = scenarios.find((s) => s.name === "totals-blank")!;
    const got = assess({
      edition: "business",
      prior: scenario.business.figures.prior as YearFigures,
      current: scenario.business.figures.current as YearFigures,
      benchmarks: DEFAULT_DASHBOARD_BENCHMARKS,
    });
    const current = got.totalMismatches.filter((m) => m.year === "current");
    // Every subtotal was left at 0 in this workbook.
    expect(current.map((m) => m.key)).toEqual([
      "grossProfit",
      "ebit",
      "ebt",
      "netIncome",
      "totalCurrentAssets",
      "totalAssets",
      "totalCurrentLiabilities",
      "totalLiabilities",
      "totalLiabilitiesAndEquity",
    ]);
    expect(current[0]).toMatchObject({ entered: 0, expected: 420000 });

    const healthy = scenarios.find((s) => s.name === "healthy")!;
    const figures = {
      prior: healthy.business.figures.prior as YearFigures,
      current: healthy.business.figures.current as YearFigures,
    };
    expect(
      assess({
        edition: "business",
        ...figures,
        benchmarks: DEFAULT_DASHBOARD_BENCHMARKS,
      }).totalMismatches,
    ).toEqual([]);

    // One wrong subtotal is reported once, not for every line below it.
    const oneSlip = assess({
      edition: "business",
      prior: figures.prior,
      current: { ...figures.current, grossProfit: 400000 },
      benchmarks: DEFAULT_DASHBOARD_BENCHMARKS,
    }).totalMismatches;
    expect(oneSlip).toEqual([
      {
        year: "current",
        key: "grossProfit",
        entered: 400000,
        expected: 420000,
      },
    ]);
  });
});

describe("engine matches the Investor Edition workbook", () => {
  for (const scenario of scenarios) {
    if (!("investor" in scenario) || !scenario.investor) continue;
    const want = scenario.investor;
    const extras = scenario as {
      deal: DealTerms;
      tax: TaxInputs;
      dashBenchmarks?: Record<string, number[]>;
      scoreBenchmarks?: Record<string, number[]>;
    };

    it(scenario.name, () => {
      const workbook: ParsedWorkbook = {
        edition: "investor",
        prior: scenario.inputs.prior as RawFigures,
        current: scenario.inputs.current as RawFigures,
        benchmarks: withOverrides<DashboardBenchmarks>(
          DEFAULT_DASHBOARD_BENCHMARKS,
          extras.dashBenchmarks,
        ),
        deal: extras.deal,
        scorecardBenchmarks: withOverrides<ScorecardBenchmarks>(
          DEFAULT_SCORECARD_BENCHMARKS,
          extras.scoreBenchmarks,
        ),
        tax: extras.tax,
      };
      const got = assess(workbook);

      for (const year of ["prior", "current"] as const) {
        // Subtotals calculated by the Simple Input tab
        for (const [key, value] of Object.entries(want.figures[year])) {
          expectClose(
            got.figures[year][key as keyof YearFigures],
            value as number,
            `${year} ${key}`,
          );
        }
        for (const [key, value] of Object.entries(want.ratios[year])) {
          expectClose(
            got.ratios[year][key as keyof typeof got.ratios.prior],
            value as Num,
            `${year} ${key}`,
          );
        }
        expect(got.balance[year].state).toBe(
          BALANCE[want.balance[year] as keyof typeof BALANCE],
        );
        expectClose(
          got.balance[year].difference,
          want.difference[year],
          `${year} difference`,
        );
      }
      expectRows(got.dashboard, want.dashboard as ScoreRowJson[], "dashboard");
      expect(got.counts).toEqual(want.counts);

      // Investor View
      const investor = got.investor!;
      for (const [key, value] of Object.entries(want.investor.valuation)) {
        expectClose(
          investor.valuation[key as keyof typeof investor.valuation],
          value as Num,
          `valuation ${key}`,
        );
      }
      want.investor.scenario.forEach((year, i) => {
        expectClose(investor.scenario[i].profit, year.profit, `profit y${i}`);
        expectClose(
          investor.scenario[i].dividends,
          year.dividends,
          `div y${i}`,
        );
        expectClose(investor.scenario[i].sale, year.sale, `sale y${i}`);
        expectClose(investor.scenario[i].cashFlow, year.cashFlow, `cash y${i}`);
      });
      const results = want.investor.results;
      expectClose(
        investor.results.totalBack,
        results.totalBack ?? 0,
        "totalBack",
      );
      expectClose(investor.results.profit, results.profit, "profit");
      expectClose(
        investor.results.moneyMultiple,
        results.moneyMultiple,
        "moneyMultiple",
      );
      if (results.irr !== null) {
        // Same answer as the spreadsheet whenever the spreadsheet has one.
        expect(investor.results.irr).not.toBeNull();
        expect(
          Math.abs((investor.results.irr as number) - results.irr),
        ).toBeLessThan(1e-7);
        const verdict =
          results.verdict === "Meets target"
            ? "meets"
            : results.verdict === "Below target"
              ? "below"
              : null;
        expect(investor.results.verdict).toBe(verdict);
      }
      expectRows(
        investor.scorecard,
        want.investor.scorecard as ScoreRowJson[],
        "scorecard",
      );
      expect(investor.counts).toEqual(want.investor.counts);

      // Tax View
      const tax = got.tax!;
      for (const year of ["prior", "current"] as const) {
        for (const [key, value] of Object.entries(want.tax[year])) {
          expectClose(
            tax[year][key as keyof typeof tax.prior],
            value as Num,
            `tax ${year} ${key}`,
          );
        }
      }
      expectClose(tax.estimatedTax, want.tax.estimatedTax ?? 0, "estimatedTax");
      expectClose(
        tax.stillToSetAside,
        want.tax.stillToSetAside ?? 0,
        "stillToSetAside",
      );
      expectClose(tax.monthlySetAside, want.tax.monthlySetAside, "monthly");
    });
  }
});

describe("irr", () => {
  it("has no answer without money going both ways", () => {
    expect(irr([0, 0, 0])).toBeNull();
    expect(irr([-100, 0, 0])).toBeNull();
    expect(irr([-100, -5, -5])).toBeNull();
    expect(irr([0, 50, 50])).toBeNull();
  });

  it("finds simple one-year returns, including steep losses", () => {
    expect(irr([-100, 110])).toBeCloseTo(0.1, 9);
    expect(irr([-100, 100])).toBeCloseTo(0, 9);
    // Spreadsheets give up on this one; the real answer is a 74% loss.
    expect(irr([-400000, 103635, 0, 0, 0, 0])).toBeCloseTo(-0.7409125, 6);
  });

  it("handles very high returns", () => {
    expect(irr([-1, 500])).toBeCloseTo(499, 6);
  });
});
