/**
 * Reads real .xlsx files: the two templates customers download, and filled-in
 * copies saved by Excel-style and LibreOffice-style writers.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { assess } from "../engine/assess";
import { DEFAULT_SCORECARD_BENCHMARKS } from "../engine/investor";
import { DEFAULT_DASHBOARD_BENCHMARKS } from "../engine/ratios";
import { WorkbookError } from "../workbook/errors";
import {
  detectEdition,
  parseLooseNumber,
  parseWorkbook,
  parseWorkbookFile,
} from "../workbook/parse";
import { readWorkbook } from "../workbook/xlsx";
import scenarios from "./fixtures/scenarios.json";

const fixture = (name: string) =>
  new Uint8Array(readFileSync(resolve(__dirname, "fixtures", name)));
const template = (name: string) =>
  new Uint8Array(
    readFileSync(resolve(__dirname, "../../../../public/workbooks", name)),
  );

const BUSINESS_TEMPLATE = "financial-health-check-business-edition.xlsx";
const INVESTOR_TEMPLATE = "financial-health-check-investor-edition.xlsx";

const scenario = (name: string) => scenarios.find((s) => s.name === name)!;

async function failure(promise: Promise<unknown>): Promise<WorkbookError> {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(WorkbookError);
    return error as WorkbookError;
  }
  throw new Error("expected the workbook to be rejected");
}

describe("readWorkbook", () => {
  it("lists the tabs of both templates, including hidden ones", async () => {
    const business = await readWorkbook(template(BUSINESS_TEMPLATE));
    expect(business.sheetNames).toEqual([
      "Legend & Notes",
      "Inputs",
      "Ratios",
      "Dashboard",
    ]);
    expect(detectEdition(business.sheetNames)).toBe("business");

    const investor = await readWorkbook(template(INVESTOR_TEMPLATE));
    expect(investor.sheetNames).toEqual([
      "Simple Input",
      "Dashboard",
      "Investor View",
      "Tax View",
      "Ratio Guide",
      "Inputs",
      "Ratios",
      "Legend & Notes",
    ]);
    expect(detectEdition(investor.sheetNames)).toBe("investor");
  });

  it("reads shared strings, inline strings and numbers", async () => {
    const business = await readWorkbook(template(BUSINESS_TEMPLATE));
    const inputs = (await business.sheet("Inputs"))!;
    expect(inputs.get("B6")).toEqual({
      kind: "text",
      value: "Revenue (Net Sales)",
    });
    expect(inputs.get("C6")).toEqual({ kind: "number", value: 0 });

    const investor = await readWorkbook(template(INVESTOR_TEMPLATE));
    const simple = (await investor.sheet("Simple Input"))!;
    expect(simple.get("B6")).toEqual({
      kind: "text",
      value: "Sales / money earned",
    });
    expect(simple.get("C6")).toBeUndefined();
    expect(await investor.sheet("No such tab")).toBeNull();
  });
});

describe("parseWorkbook: Business Edition", () => {
  it("reads a filled-in workbook", async () => {
    const parsed = await parseWorkbook(
      fixture("business-healthy.xlsx"),
      "business",
    );
    const want = scenario("healthy").business;
    expect(parsed.edition).toBe("business");
    expect(parsed.prior).toEqual(want.figures.prior);
    expect(parsed.current).toEqual(want.figures.current);
    expect(parsed.benchmarks).toEqual(DEFAULT_DASHBOARD_BENCHMARKS);
    expect(assess(parsed).counts).toEqual(want.counts);
  });

  it("reads a copy saved by LibreOffice, with changed benchmarks", async () => {
    const parsed = await parseWorkbook(
      fixture("business-custom-benchmarks.libreoffice.xlsx"),
      "business",
    );
    const want = scenario("unbalanced-custom-benchmarks").business;
    expect(parsed.current).toEqual(want.figures.current);
    expect(parsed.benchmarks.grossMargin).toEqual({ good: 0.5, watch: 0.3 });
    expect(parsed.benchmarks.dso).toEqual({ good: 20, watch: 30 });
    expect(parsed.benchmarks.roe).toEqual(DEFAULT_DASHBOARD_BENCHMARKS.roe);
    const assessment = assess(parsed);
    expect(assessment.counts).toEqual(want.counts);
    expect(assessment.balance.current.state).toBe("check");
    expect(assessment.balance.current.difference).toBe(5000);
  });
});

describe("parseWorkbook: Investor Edition", () => {
  it("reads a copy saved by LibreOffice", async () => {
    const parsed = await parseWorkbook(
      fixture("investor-healthy.libreoffice.xlsx"),
      "investor",
    );
    const source = scenario("healthy") as (typeof scenarios)[number] & {
      deal: unknown;
      tax: unknown;
    };
    if (parsed.edition !== "investor") throw new Error("wrong edition");
    expect(parsed.prior).toEqual(source.inputs.prior);
    expect(parsed.current).toEqual(source.inputs.current);
    expect(parsed.deal).toEqual(source.deal);
    expect(parsed.tax).toEqual(source.tax);
    expect(parsed.scorecardBenchmarks).toEqual(DEFAULT_SCORECARD_BENCHMARKS);

    const assessment = assess(parsed);
    expect(assessment.counts).toEqual(source.investor!.counts);
    expect(assessment.investor!.counts).toEqual(
      source.investor!.investor.counts,
    );
    expect(assessment.investor!.results.irr).toBeCloseTo(0.04153953, 7);
    expect(assessment.investor!.results.verdict).toBe("below");
    expect(assessment.tax!.monthlySetAside).toBeCloseTo(3716.6667, 3);
  });

  it("reads a file with no saved formula results, with changed benchmarks", async () => {
    const parsed = await parseWorkbook(
      fixture("investor-custom-benchmarks.xlsx"),
      "investor",
    );
    const source = scenario("unbalanced-custom-benchmarks");
    if (parsed.edition !== "investor") throw new Error("wrong edition");
    expect(parsed.current).toEqual(source.inputs.current);
    expect(parsed.benchmarks.currentRatio).toEqual({ good: 2, watch: 1.6 });
    expect(parsed.scorecardBenchmarks.cashCover).toEqual({
      good: 0.5,
      watch: 0.25,
    });
    expect(parsed.tax).toEqual({
      rate: 0.275,
      alreadyPaid: 50000,
      monthsLeft: 4,
    });

    const assessment = assess(parsed);
    expect(assessment.counts).toEqual(source.investor!.counts);
    expect(assessment.balance.current.state).toBe("check");
  });
});

describe("parseWorkbook: files we cannot use", () => {
  it("rejects an untouched template as empty", async () => {
    const business = await failure(
      parseWorkbook(template(BUSINESS_TEMPLATE), "business"),
    );
    expect(business.code).toBe("empty");
    expect(business.message).toContain('"Inputs" tab');

    const investor = await failure(
      parseWorkbook(template(INVESTOR_TEMPLATE), "investor"),
    );
    expect(investor.code).toBe("empty");
    expect(investor.message).toContain('"Simple Input" tab');
  });

  it("says which edition a file is when uploaded on the wrong page", async () => {
    const error = await failure(
      parseWorkbook(fixture("business-healthy.xlsx"), "investor"),
    );
    expect(error.code).toBe("wrong-edition");
    expect(error.edition).toBe("business");

    const other = await failure(
      parseWorkbook(fixture("investor-healthy.libreoffice.xlsx"), "business"),
    );
    expect(other.code).toBe("wrong-edition");
    expect(other.edition).toBe("investor");
  });

  it("rejects files that are not .xlsx", async () => {
    const text = new TextEncoder().encode(
      "Revenue,1000\nCosts,500\n".repeat(10),
    );
    expect((await failure(parseWorkbook(text, "business"))).code).toBe(
      "not-xlsx",
    );

    // Old .xls and password-protected workbooks start with these bytes.
    const ole = new Uint8Array(512);
    ole.set([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
    expect((await failure(parseWorkbook(ole, "business"))).code).toBe(
      "not-xlsx",
    );

    const truncated = fixture("business-healthy.xlsx").slice(0, 4000);
    expect((await failure(parseWorkbook(truncated, "business"))).code).toBe(
      "not-xlsx",
    );
  });

  it("rejects files over the size limit before reading them", async () => {
    const big = new File([new Uint8Array(5 * 1024 * 1024 + 1)], "big.xlsx");
    expect((await failure(parseWorkbookFile(big, "business"))).code).toBe(
      "too-large",
    );
  });
});

describe("parseLooseNumber", () => {
  it("accepts numbers typed as text", () => {
    expect(parseLooseNumber("1,200,000")).toBe(1200000);
    expect(parseLooseNumber(" 1 200 000 ")).toBe(1200000);
    expect(parseLooseNumber("(5,000)")).toBe(-5000);
    expect(parseLooseNumber("-12.5")).toBe(-12.5);
    expect(parseLooseNumber("20%")).toBeCloseTo(0.2, 12);
  });

  it("rejects anything else", () => {
    expect(parseLooseNumber("")).toBeNull();
    expect(parseLooseNumber("12k")).toBeNull();
    expect(parseLooseNumber("K1,200")).toBeNull();
    expect(parseLooseNumber("n/a")).toBeNull();
    expect(parseLooseNumber("1.2.3")).toBeNull();
  });
});
