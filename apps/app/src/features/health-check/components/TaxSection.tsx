import { TAX_CHECKLIST } from "../engine/content";
import { formatAmount, formatPercent } from "../engine/format";
import type { TaxAssessment, TaxYear } from "../engine/types";
import { Fact, Notice, Panel } from "./parts";

const ROWS: {
  key: keyof TaxYear;
  label: string;
  percent?: boolean;
  strong?: boolean;
}[] = [
  { key: "revenue", label: "Revenue" },
  { key: "cogs", label: "Cost of what you sold" },
  { key: "opex", label: "Running costs" },
  { key: "interest", label: "Interest paid" },
  { key: "otherIncome", label: "Other income / (loss)" },
  { key: "profitBeforeTax", label: "Profit before tax", strong: true },
  { key: "taxExpense", label: "Tax expense in your accounts" },
  {
    key: "taxShare",
    label: "Tax as a share of profit before tax",
    percent: true,
  },
];

/** The workbook's Tax View tab. */
export function TaxSection({ tax }: { tax: TaxAssessment }) {
  return (
    <div className="space-y-6">
      <Notice tone="info" title="Planning aid only">
        <p>
          Tax rates, allowances, what counts as deductible and special regimes
          differ by country and business type. Confirm your rate and the figures
          with your accountant or tax authority.
        </p>
      </Notice>

      <Panel title="From your accounts">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th scope="col" className="px-5 py-3 font-semibold">
                  Item
                </th>
                <th scope="col" className="px-3 py-3 text-right font-semibold">
                  Prior year
                </th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">
                  Current year
                </th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr
                  key={row.key}
                  className="border-b border-border last:border-0"
                >
                  <th
                    scope="row"
                    className={`px-5 py-2.5 text-left text-foreground ${row.strong ? "font-semibold" : "font-normal"}`}
                  >
                    {row.label}
                  </th>
                  {(["prior", "current"] as const).map((year) => (
                    <td
                      key={year}
                      className={`whitespace-nowrap px-3 py-2.5 text-right tabular-nums text-foreground last:pr-5 ${row.strong ? "font-semibold" : ""}`}
                    >
                      {row.percent
                        ? formatPercent(tax[year][row.key])
                        : formatAmount(tax[year][row.key])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      {!tax.hasRate && (
        <Notice tone="info" title="Your tax rate is not filled in yet">
          <p>
            Enter the rate that applies to your business on the Tax View tab,
            then upload the workbook again to see how much to set aside. It is
            left at 0% because it depends on your business type and country.
          </p>
        </Notice>
      )}

      <Panel title="Tax to set aside for the current year">
        <div className="divide-y divide-border">
          <Fact
            label="Tax rate that applies to your business"
            value={tax.hasRate ? formatPercent(tax.rate) : "Not entered"}
          />
          <Fact
            label="Estimated tax on this year's profit"
            hint="Profit before tax × your rate. If there is a loss this shows 0."
            value={formatAmount(tax.estimatedTax)}
          />
          <Fact
            label="Tax already paid this year (instalments)"
            value={formatAmount(tax.alreadyPaid)}
          />
          <Fact
            label="Still to set aside"
            value={formatAmount(tax.stillToSetAside)}
          />
          <Fact
            label="Months left to save for it"
            value={
              tax.monthsLeft === null ? "Not entered" : String(tax.monthsLeft)
            }
          />
          <Fact
            label="Set aside each month"
            hint="Move this amount into a separate account each month so the money is there when tax is due."
            value={formatAmount(tax.monthlySetAside)}
          />
        </div>
      </Panel>

      <Panel title="Records to have ready at tax time">
        <ul className="list-disc space-y-1.5 px-5 py-4 pl-10 text-sm text-foreground">
          {TAX_CHECKLIST.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
