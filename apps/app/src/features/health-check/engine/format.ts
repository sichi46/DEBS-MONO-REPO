import type { Direction, Num, Unit } from "./types";

export const NOT_AVAILABLE = "n/a";

const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

function fixed(value: number, digits: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

/**
 * Amounts are shown as whole numbers with no currency, because the customer
 * chooses the currency in the workbook. (The app's own `formatMoney` is for
 * kwacha amounts DEBS charges.)
 */
export function formatAmount(value: Num): string {
  if (value === null) return NOT_AVAILABLE;
  const rounded = Math.round(value);
  // Avoid showing "-0".
  return whole.format(rounded === 0 ? 0 : rounded);
}

export function formatPercent(value: Num): string {
  if (value === null) return NOT_AVAILABLE;
  return `${fixed(value * 100, 1)}%`;
}

/** Formats a value the way the workbooks do: 1.50x, 41.2%, 34.0 days. */
export function formatValue(value: Num, unit: Unit): string {
  if (value === null) return NOT_AVAILABLE;
  switch (unit) {
    case "times":
      return `${fixed(value, 2)}x`;
    case "percent":
      return formatPercent(value);
    case "days":
      return `${fixed(value, 1)} days`;
    case "months":
      return `${fixed(value, 1)} months`;
    case "years":
      return `${fixed(value, 1)} years`;
    case "money":
      return formatAmount(value);
  }
}

/** "At least 1.50x" or "At most 30.0 days". */
export function formatTarget(
  good: number,
  unit: Unit,
  direction: Direction,
): string {
  const prefix = direction === "higher" ? "At least" : "At most";
  return `${prefix} ${formatValue(good, unit)}`;
}
