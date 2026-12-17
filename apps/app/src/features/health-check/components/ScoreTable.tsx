import type { ReactNode } from "react";

import { formatTarget, formatValue } from "../engine/format";
import type { ScoreRow } from "../engine/types";
import { RatioStatus, TrendText } from "./parts";

interface ScoreTableProps<K extends string> {
  rows: ScoreRow<K>[];
  /** Name of the first column, for example "Ratio". */
  heading: string;
  label: (key: K) => string;
  meaning: (key: K) => string;
  /** Extra line under a row, for example what to try when it is weak. */
  extra?: (row: ScoreRow<K>) => ReactNode;
}

/**
 * Good / Watch / Weak table, used for the Dashboard ratios and the Investor
 * scorecard. A table on wide screens, stacked cards on phones.
 */
export function ScoreTable<K extends string>({
  rows,
  heading,
  label,
  meaning,
  extra,
}: ScoreTableProps<K>) {
  return (
    <>
      {/* Wide screens */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs font-semibold text-muted-foreground">
              <th scope="col" className="px-5 py-3 font-semibold">
                {heading}
              </th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">
                Current year
              </th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">
                Prior year
              </th>
              <th scope="col" className="px-3 py-3 font-semibold">
                Trend
              </th>
              <th scope="col" className="px-3 py-3 font-semibold">
                Good if
              </th>
              <th scope="col" className="px-5 py-3 font-semibold">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.key}
                className="border-b border-border align-top last:border-0"
              >
                <th scope="row" className="max-w-md px-5 py-3 text-left">
                  <span className="font-semibold text-foreground">
                    {label(row.key)}
                  </span>
                  <span className="mt-1 block text-xs font-normal leading-relaxed text-muted-foreground">
                    {meaning(row.key)}
                  </span>
                  {extra?.(row)}
                </th>
                <td className="whitespace-nowrap px-3 py-3 text-right font-semibold tabular-nums text-foreground">
                  {formatValue(row.current, row.unit)}
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-muted-foreground">
                  {formatValue(row.prior, row.unit)}
                </td>
                <td className="whitespace-nowrap px-3 py-3">
                  <TrendText trend={row.trend} />
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-muted-foreground">
                  {formatTarget(row.good, row.unit, row.direction)}
                </td>
                <td className="whitespace-nowrap px-5 py-3">
                  <RatioStatus status={row.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Phones */}
      <ul className="divide-y divide-border md:hidden">
        {rows.map((row) => (
          <li key={row.key} className="px-5 py-4">
            <div className="flex items-start justify-between gap-3">
              <p className="font-semibold text-foreground">{label(row.key)}</p>
              <RatioStatus status={row.status} />
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Current year</dt>
                <dd className="font-semibold tabular-nums text-foreground">
                  {formatValue(row.current, row.unit)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Prior year</dt>
                <dd className="tabular-nums text-foreground">
                  {formatValue(row.prior, row.unit)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Trend</dt>
                <dd>
                  <TrendText trend={row.trend} />
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Good if</dt>
                <dd className="text-foreground">
                  {formatTarget(row.good, row.unit, row.direction)}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              {meaning(row.key)}
            </p>
            {extra?.(row)}
          </li>
        ))}
      </ul>
    </>
  );
}
