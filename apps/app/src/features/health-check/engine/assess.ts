import { assessInvestor } from "./investor";
import {
  buildDashboard,
  checkBalance,
  computeRatios,
  countStatuses,
  deriveTotals,
  isEmptyYear,
  roundHalfAway,
  withTotals,
} from "./ratios";
import { assessTax } from "./tax";
import {
  TOTAL_KEYS,
  type Assessment,
  type ParsedWorkbook,
  type TotalMismatch,
  type YearFigures,
  type YearKey,
} from "./types";

/**
 * In the Business Edition the customer types the subtotals. List the ones
 * that do not match their line items, because a missed subtotal quietly
 * turns ratios into "n/a" or 0.
 */
function findTotalMismatches(
  year: YearKey,
  figures: YearFigures,
): TotalMismatch[] {
  if (isEmptyYear(figures)) return [];
  // Compare each typed subtotal with what the typed line items add up to.
  const expected = deriveTotals(figures);
  const mismatches: TotalMismatch[] = [];
  for (const key of TOTAL_KEYS) {
    if (roundHalfAway(figures[key] - expected[key]) !== 0) {
      mismatches.push({
        year,
        key,
        entered: figures[key],
        expected: expected[key],
      });
    }
  }
  return mismatches;
}

/** Turn the figures read from a workbook into the full on-screen assessment. */
export function assess(workbook: ParsedWorkbook): Assessment {
  const figures: Record<YearKey, YearFigures> =
    workbook.edition === "business"
      ? { prior: workbook.prior, current: workbook.current }
      : {
          prior: withTotals(workbook.prior),
          current: withTotals(workbook.current),
        };

  const ratios = {
    prior: computeRatios(figures.prior),
    current: computeRatios(figures.current),
  };
  const dashboard = buildDashboard(
    ratios.current,
    ratios.prior,
    workbook.benchmarks,
  );

  const assessment: Assessment = {
    edition: workbook.edition,
    figures,
    balance: {
      prior: checkBalance(figures.prior),
      current: checkBalance(figures.current),
    },
    totalMismatches:
      workbook.edition === "business"
        ? [
            ...findTotalMismatches("prior", figures.prior),
            ...findTotalMismatches("current", figures.current),
          ]
        : [],
    ratios,
    dashboard,
    counts: countStatuses(dashboard),
  };

  if (workbook.edition === "investor") {
    assessment.investor = assessInvestor(
      figures.current,
      figures.prior,
      workbook.deal,
      workbook.scorecardBenchmarks,
    );
    assessment.tax = assessTax(figures.current, figures.prior, workbook.tax);
  }

  return assessment;
}
