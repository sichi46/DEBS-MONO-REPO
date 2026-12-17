/** "ZMW 1,250.00". Accepts numbers or numeric strings; returns "ZMW 0.00" for bad input. */
export function formatMoney(
  amount: number | string | null | undefined,
  currency = "ZMW",
): string {
  const n =
    typeof amount === "string"
      ? Number(amount.replace(/[^0-9.-]/g, ""))
      : Number(amount);
  const safe = Number.isFinite(n) ? n : 0;
  return `${currency} ${safe.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/** "17 Dec 2026". Returns "Not set" for missing or invalid dates. */
export function formatDate(
  value: string | number | Date | null | undefined,
): string {
  if (value === null || value === undefined || value === "") return "Not set";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "Not set";
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
