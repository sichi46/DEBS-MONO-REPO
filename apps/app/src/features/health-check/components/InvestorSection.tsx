import {
  DEAL_CONTENT,
  SCORECARD_CONTENT,
  VALUATION_CONTENT,
} from "../engine/content";
import { formatAmount, formatPercent, formatValue } from "../engine/format";
import type { DealTerms, InvestorAssessment, Num } from "../engine/types";
import { CountTiles } from "./HealthSection";
import { Fact, Notice, Panel, StatTile } from "./parts";
import { ScoreTable } from "./ScoreTable";

const NOT_ENTERED = "Not entered";

function formatDeal(key: keyof DealTerms, value: Num): string {
  if (value === null) return NOT_ENTERED;
  const unit = DEAL_CONTENT[key].unit;
  if (unit === "count") return String(value);
  // The workbook shows the sale multiple with one decimal, for example 5.0x.
  if (key === "exitMultiple") return `${value.toFixed(1)}x`;
  return formatValue(value, unit);
}

function Verdict({ investor }: { investor: InvestorAssessment }) {
  const { irr, verdict } = investor.results;
  const target = investor.deal.targetReturn;
  if (verdict === "meets") {
    return (
      <Notice tone="success" title="Meets your target">
        <p>
          The scenario returns {formatPercent(irr)} a year. You are aiming for{" "}
          {formatPercent(target)}.
        </p>
      </Notice>
    );
  }
  if (verdict === "below") {
    return (
      <Notice tone="warning" title="Below your target">
        <p>
          The scenario returns {formatPercent(irr)} a year. You are aiming for{" "}
          {formatPercent(target)}.
        </p>
      </Notice>
    );
  }
  if (irr === null) {
    return (
      <Notice tone="info" title="No yearly return can be worked out">
        <p>
          With these assumptions no cash comes back to you, so there is no
          return to compare with your target.
        </p>
      </Notice>
    );
  }
  return (
    <Notice tone="info" title="No target to compare with">
      <p>
        Enter the yearly return you are aiming for on the Investor View tab to
        see whether this scenario meets it.
      </p>
    </Notice>
  );
}

/** The workbook's Investor View tab. */
export function InvestorSection({
  investor,
}: {
  investor: InvestorAssessment;
}) {
  const dealKeys = Object.keys(DEAL_CONTENT) as (keyof DealTerms)[];

  return (
    <div className="space-y-6">
      {!investor.hasDeal && (
        <Notice tone="info" title="Your deal terms are not filled in yet">
          <p>
            Enter the amount you invest and the share you receive in the yellow
            cells on the Investor View tab, then upload the workbook again to
            see the price you are paying and what you could earn. The business
            strength scorecard below does not need them.
          </p>
        </Notice>
      )}

      <Panel
        title="Your deal terms"
        description="As entered on the Investor View tab."
      >
        <div className="divide-y divide-border">
          {dealKeys.map((key) => (
            <Fact
              key={key}
              label={DEAL_CONTENT[key].label}
              value={formatDeal(key, investor.deal[key])}
            />
          ))}
        </div>
      </Panel>

      {investor.hasDeal && (
        <>
          <Panel
            title="What you are paying"
            description="Valuation today, using the current year's figures."
          >
            <div className="divide-y divide-border">
              {VALUATION_CONTENT.map((item) => (
                <Fact
                  key={item.key}
                  label={item.label}
                  hint={item.meaning}
                  value={formatValue(investor.valuation[item.key], item.unit)}
                />
              ))}
            </div>
          </Panel>

          <Panel
            title="Return scenario"
            description="Years 1 to 5, from your assumptions. Your share is sold at the end of the year you plan to hold to."
          >
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th
                      scope="col"
                      className="px-5 py-3 text-left font-semibold"
                    >
                      Item
                    </th>
                    {investor.scenario.map((year) => (
                      <th
                        key={year.year}
                        scope="col"
                        className="whitespace-nowrap px-3 py-3 text-right font-semibold last:pr-5"
                      >
                        Year {year.year}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(
                    [
                      ["Business net profit", "profit"],
                      ["Dividends paid to you", "dividends"],
                      ["Sale proceeds to you", "sale"],
                      ["Your cash flow", "cashFlow"],
                    ] as const
                  ).map(([label, field]) => (
                    <tr
                      key={field}
                      className="border-b border-border last:border-0"
                    >
                      <th
                        scope="row"
                        className={`whitespace-nowrap px-5 py-2.5 text-left text-foreground ${field === "cashFlow" ? "font-semibold" : "font-normal"}`}
                      >
                        {label}
                      </th>
                      {investor.scenario.map((year) => (
                        <td
                          key={year.year}
                          className={`whitespace-nowrap px-3 py-2.5 text-right tabular-nums text-foreground last:pr-5 ${field === "cashFlow" ? "font-semibold" : ""}`}
                        >
                          {year.year === 0 &&
                          field !== "profit" &&
                          field !== "cashFlow"
                            ? ""
                            : formatAmount(year[field])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="border-t border-border px-5 py-3 text-xs leading-relaxed text-muted-foreground">
              <span className="sm:hidden">
                Scroll sideways to see all five years.{" "}
              </span>
              Year 0 is the money you put in. Later years are cash you receive:
              dividends, plus the sale of your share in the final year you hold.
              These are planning estimates, not a promise of return.
            </p>
          </Panel>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile
              label="Total cash you get back"
              value={formatAmount(investor.results.totalBack)}
            />
            <StatTile
              label="Profit on your investment"
              value={formatAmount(investor.results.profit)}
            />
            <StatTile
              label="Money multiple"
              value={formatValue(investor.results.moneyMultiple, "times")}
            />
            <StatTile
              label="Average yearly return (IRR)"
              value={formatPercent(investor.results.irr)}
            />
          </div>
          <Verdict investor={investor} />
        </>
      )}

      <CountTiles counts={investor.counts} noun="measures" />
      <Panel
        title="Business strength scorecard"
        description="What could go wrong with the investment. Debt-to-Equity and net debt are better when lower; the other measures are better when higher."
      >
        <ScoreTable
          rows={investor.scorecard}
          heading="Measure"
          label={(key) => SCORECARD_CONTENT[key].label}
          meaning={(key) => SCORECARD_CONTENT[key].meaning}
        />
      </Panel>
    </div>
  );
}
