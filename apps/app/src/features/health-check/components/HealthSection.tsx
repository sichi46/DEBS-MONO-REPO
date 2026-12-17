import {
  BUSINESS_DASHBOARD_NOTES,
  DASHBOARD_LABELS,
  FIGURE_LABELS,
  FIGURE_SECTIONS,
  RATIO_GROUPS,
  RATIO_GUIDE,
  RATIO_META,
} from "../engine/content";
import { formatAmount, formatTarget, formatValue } from "../engine/format";
import {
  DASHBOARD_KEYS,
  RATIO_KEYS,
  TOTAL_KEYS,
  type Assessment,
  type DashboardKey,
  type FigureKey,
} from "../engine/types";
import { Panel, StatTile } from "./parts";
import { ScoreTable } from "./ScoreTable";

const TOTALS = new Set<FigureKey>(TOTAL_KEYS);

/** Good / Watch / Weak counts, as on the workbook's Dashboard. */
export function CountTiles({
  counts,
  noun,
}: {
  counts: Assessment["counts"];
  noun: string;
}) {
  return (
    <div className="grid grid-cols-3 gap-3">
      <StatTile label={`Good ${noun}`} value={counts.good} dot="bg-success" />
      <StatTile label={`Watch ${noun}`} value={counts.watch} dot="bg-warning" />
      <StatTile
        label={`Weak ${noun}`}
        value={counts.weak}
        dot="bg-destructive"
      />
    </div>
  );
}

function AllRatios({ assessment }: { assessment: Assessment }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs text-muted-foreground">
            <th scope="col" className="px-5 py-3 font-semibold">
              Ratio
            </th>
            <th scope="col" className="px-3 py-3 text-right font-semibold">
              Current year
            </th>
            <th scope="col" className="px-5 py-3 text-right font-semibold">
              Prior year
            </th>
          </tr>
        </thead>
        {RATIO_GROUPS.map((group) => (
          <tbody key={group.key}>
            <tr className="border-b border-border bg-background">
              <th
                scope="colgroup"
                colSpan={3}
                className="px-5 py-2 text-left text-xs font-semibold text-foreground"
              >
                {group.title}
                <span className="font-normal text-muted-foreground">
                  {" "}
                  · {group.question}
                </span>
              </th>
            </tr>
            {RATIO_KEYS.filter(
              (key) => RATIO_META[key].group === group.key,
            ).map((key) => {
              const meta = RATIO_META[key];
              return (
                <tr
                  key={key}
                  className="border-b border-border align-top last:border-0"
                >
                  <th scope="row" className="px-5 py-3 text-left">
                    <span className="font-medium text-foreground">
                      {meta.label}
                    </span>
                    <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                      {meta.formula}
                    </span>
                  </th>
                  <td className="whitespace-nowrap px-3 py-3 text-right font-semibold tabular-nums text-foreground">
                    {formatValue(assessment.ratios.current[key], meta.unit)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-right tabular-nums text-muted-foreground">
                    {formatValue(assessment.ratios.prior[key], meta.unit)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        ))}
      </table>
    </div>
  );
}

function RatioGuide({ assessment }: { assessment: Assessment }) {
  return (
    <ul className="divide-y divide-border">
      {assessment.dashboard.map((row) => (
        <li key={row.key} className="space-y-1.5 px-5 py-4 text-sm">
          <p className="font-semibold text-foreground">
            {DASHBOARD_LABELS[row.key]}
            <span className="ml-2 font-normal text-muted-foreground">
              Your result: {formatValue(row.current, row.unit)}. Good if:{" "}
              {formatTarget(row.good, row.unit, row.direction).toLowerCase()}.
            </span>
          </p>
          <p className="leading-relaxed text-foreground">
            {RATIO_META[row.key].meaning}
          </p>
          <p className="leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">Example: </span>
            {RATIO_GUIDE[row.key].example}
          </p>
          <p className="leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">
              If it is weak, try:{" "}
            </span>
            {RATIO_GUIDE[row.key].tip}
          </p>
        </li>
      ))}
    </ul>
  );
}

function Figures({ assessment }: { assessment: Assessment }) {
  const labels = FIGURE_LABELS[assessment.edition];
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs text-muted-foreground">
            <th scope="col" className="px-5 py-3 font-semibold">
              Line item
            </th>
            <th scope="col" className="px-3 py-3 text-right font-semibold">
              Prior year
            </th>
            <th scope="col" className="px-5 py-3 text-right font-semibold">
              Current year
            </th>
          </tr>
        </thead>
        {FIGURE_SECTIONS.map((section) => (
          <tbody key={section.title.business}>
            <tr className="border-b border-border bg-background">
              <th
                scope="colgroup"
                colSpan={3}
                className="px-5 py-2 text-left text-xs font-semibold text-foreground"
              >
                {section.title[assessment.edition]}
              </th>
            </tr>
            {section.keys.map((key) => {
              const total = TOTALS.has(key);
              return (
                <tr key={key} className="border-b border-border last:border-0">
                  <th
                    scope="row"
                    className={
                      total
                        ? "px-5 py-2 text-left font-semibold text-foreground"
                        : "px-5 py-2 text-left font-normal text-foreground"
                    }
                  >
                    {labels[key]}
                  </th>
                  <td
                    className={`whitespace-nowrap px-3 py-2 text-right tabular-nums text-foreground ${total ? "font-semibold" : ""}`}
                  >
                    {formatAmount(assessment.figures.prior[key])}
                  </td>
                  <td
                    className={`whitespace-nowrap px-5 py-2 text-right tabular-nums text-foreground ${total ? "font-semibold" : ""}`}
                  >
                    {formatAmount(assessment.figures.current[key])}
                  </td>
                </tr>
              );
            })}
          </tbody>
        ))}
      </table>
    </div>
  );
}

/** The health check itself: the workbook's Dashboard, Ratios and inputs. */
export function HealthSection({ assessment }: { assessment: Assessment }) {
  const investor = assessment.edition === "investor";
  const meaning = (key: DashboardKey) =>
    investor ? RATIO_META[key].meaning : BUSINESS_DASHBOARD_NOTES[key];

  return (
    <div className="space-y-6">
      <CountTiles counts={assessment.counts} noun="ratios" />

      <Panel
        title="Key ratios"
        description={`The ${DASHBOARD_KEYS.length} ratios on the workbook's Dashboard tab, against the targets in your file.`}
      >
        <ScoreTable
          rows={assessment.dashboard}
          heading="Ratio"
          label={(key) => DASHBOARD_LABELS[key]}
          meaning={meaning}
          extra={(row) =>
            investor && (row.status === "weak" || row.status === "watch") ? (
              <span className="mt-1.5 block text-xs font-normal leading-relaxed text-foreground">
                <span className="font-semibold">What to try: </span>
                {RATIO_GUIDE[row.key].tip}
              </span>
            ) : null
          }
        />
      </Panel>

      <Panel
        title="All ratios"
        description="Everything on the workbook's Ratios tab."
      >
        <AllRatios assessment={assessment} />
      </Panel>

      {investor && (
        <Panel
          title="Ratio guide"
          description="What each key ratio means, with a made-up example and what to try if it is weak."
        >
          <RatioGuide assessment={assessment} />
        </Panel>
      )}

      <details className="group rounded-xl border border-border bg-card">
        <summary className="cursor-pointer list-none px-5 py-4 text-base font-semibold text-foreground marker:hidden">
          <span className="flex items-center justify-between gap-3">
            Figures read from your workbook
            <span className="text-sm font-medium text-primary group-open:hidden">
              Show
            </span>
            <span className="hidden text-sm font-medium text-primary group-open:inline">
              Hide
            </span>
          </span>
        </summary>
        <div className="border-t border-border">
          <Figures assessment={assessment} />
        </div>
      </details>
    </div>
  );
}
