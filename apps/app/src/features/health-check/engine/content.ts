/**
 * Wording shown next to the numbers. Taken from the two workbooks so the
 * screen and the Excel file say the same thing.
 */
import type {
  DashboardKey,
  DealTerms,
  Edition,
  FigureKey,
  RatioKey,
  ScorecardKey,
  Unit,
} from "./types";

export const FIGURE_LABELS: Record<Edition, Record<FigureKey, string>> = {
  business: {
    revenue: "Revenue (Net Sales)",
    cogs: "Cost of Goods Sold (COGS)",
    grossProfit: "Gross Profit",
    opex: "Operating Expenses (SG&A)",
    ebit: "Operating Income (EBIT)",
    interest: "Interest Expense",
    otherIncome: "Other Income / (Expense)",
    ebt: "Earnings Before Tax (EBT)",
    tax: "Income Tax Expense",
    netIncome: "Net Income",
    cash: "Cash & Cash Equivalents",
    receivables: "Accounts Receivable",
    inventory: "Inventory",
    otherCurrentAssets: "Other Current Assets",
    totalCurrentAssets: "Total Current Assets",
    fixedAssets: "Net PP&E (Fixed Assets)",
    otherLongTermAssets: "Other Long-Term Assets",
    totalAssets: "Total Assets",
    payables: "Accounts Payable",
    shortTermDebt: "Short-Term Debt / Current Portion of LT Debt",
    otherCurrentLiabilities: "Other Current Liabilities",
    totalCurrentLiabilities: "Total Current Liabilities",
    longTermDebt: "Long-Term Debt",
    otherLongTermLiabilities: "Other Long-Term Liabilities",
    totalLiabilities: "Total Liabilities",
    equity: "Total Owner's / Shareholders' Equity",
    totalLiabilitiesAndEquity: "Total Liabilities + Equity",
  },
  investor: {
    revenue: "Sales / money earned",
    cogs: "Cost of goods or services sold",
    grossProfit: "Gross profit",
    opex: "Business running costs",
    ebit: "Operating profit",
    interest: "Loan interest paid",
    otherIncome: "Other income or loss",
    ebt: "Profit before tax",
    tax: "Income tax for the year",
    netIncome: "Profit after tax",
    cash: "Cash, bank and mobile money",
    receivables: "Money customers still owe",
    inventory: "Value of stock on hand",
    otherCurrentAssets: "Other short-term assets",
    totalCurrentAssets: "Total short-term assets",
    fixedAssets: "Equipment, vehicles and buildings",
    otherLongTermAssets: "Other long-term assets",
    totalAssets: "Total assets",
    payables: "Money owed to suppliers",
    shortTermDebt: "Loans due within 12 months",
    otherCurrentLiabilities: "Other bills due within 12 months",
    totalCurrentLiabilities: "Total short-term amounts owed",
    longTermDebt: "Loans due after 12 months",
    otherLongTermLiabilities: "Other long-term amounts owed",
    totalLiabilities: "Total amounts owed",
    equity: "Owner's investment and profits kept in business",
    totalLiabilitiesAndEquity: "Total owed + owner's stake",
  },
};

export interface FigureSection {
  title: Record<Edition, string>;
  keys: FigureKey[];
}

export const FIGURE_SECTIONS: FigureSection[] = [
  {
    title: {
      business: "Income statement",
      investor: "Income (for the full year)",
    },
    keys: [
      "revenue",
      "cogs",
      "grossProfit",
      "opex",
      "ebit",
      "interest",
      "otherIncome",
      "ebt",
      "tax",
      "netIncome",
    ],
  },
  {
    title: {
      business: "Balance sheet: assets",
      investor: "What the business owns (at year end)",
    },
    keys: [
      "cash",
      "receivables",
      "inventory",
      "otherCurrentAssets",
      "totalCurrentAssets",
      "fixedAssets",
      "otherLongTermAssets",
      "totalAssets",
    ],
  },
  {
    title: {
      business: "Balance sheet: liabilities and equity",
      investor: "What the business owes (at year end)",
    },
    keys: [
      "payables",
      "shortTermDebt",
      "otherCurrentLiabilities",
      "totalCurrentLiabilities",
      "longTermDebt",
      "otherLongTermLiabilities",
      "totalLiabilities",
      "equity",
      "totalLiabilitiesAndEquity",
    ],
  },
];

export type RatioGroup =
  | "liquidity"
  | "profitability"
  | "leverage"
  | "efficiency";

export const RATIO_GROUPS: {
  key: RatioGroup;
  title: string;
  question: string;
}[] = [
  {
    key: "liquidity",
    title: "Liquidity",
    question: "Can the business cover short-term obligations?",
  },
  {
    key: "profitability",
    title: "Profitability",
    question: "How well does the business convert sales into profit?",
  },
  {
    key: "leverage",
    title: "Leverage and solvency",
    question: "How reliant is the business on debt?",
  },
  {
    key: "efficiency",
    title: "Efficiency",
    question: "How well does the business use its assets?",
  },
];

export const RATIO_META: Record<
  RatioKey,
  {
    label: string;
    group: RatioGroup;
    unit: Unit;
    formula: string;
    meaning: string;
  }
> = {
  currentRatio: {
    label: "Current Ratio",
    group: "liquidity",
    unit: "times",
    formula: "Total Current Assets / Total Current Liabilities",
    meaning:
      "For every 1 you owe in the next 12 months, this is how much you hold in cash, stock and money owed to you. Above 1.5 is comfortable; below 1.0 means bills due soon are bigger than what you can quickly turn into cash.",
  },
  quickRatio: {
    label: "Quick Ratio (Acid-Test)",
    group: "liquidity",
    unit: "times",
    formula: "(Total Current Assets − Inventory) / Total Current Liabilities",
    meaning:
      "Like the current ratio but ignores stock, because stock can take time to sell.",
  },
  cashRatio: {
    label: "Cash Ratio",
    group: "liquidity",
    unit: "times",
    formula: "Cash & Equivalents / Total Current Liabilities",
    meaning:
      "How much of your short-term bills you could pay today from cash and bank alone.",
  },
  workingCapital: {
    label: "Working Capital",
    group: "liquidity",
    unit: "money",
    formula: "Total Current Assets − Total Current Liabilities",
    meaning:
      "The cash cushion left after paying every bill due within 12 months. Negative means short-term bills exceed short-term assets.",
  },
  grossMargin: {
    label: "Gross Margin",
    group: "profitability",
    unit: "percent",
    formula: "Gross Profit / Revenue",
    meaning:
      "Out of every 100 of sales, how much is left after paying for the goods sold. Both your selling price and your cost of stock move this.",
  },
  operatingMargin: {
    label: "Operating Margin",
    group: "profitability",
    unit: "percent",
    formula: "Operating Income (EBIT) / Revenue",
    meaning:
      "Out of every 100 of sales, how much is left after the goods and your running costs (before interest and tax).",
  },
  netMargin: {
    label: "Net Margin",
    group: "profitability",
    unit: "percent",
    formula: "Net Income / Revenue",
    meaning:
      "Out of every 100 of sales, how much is final profit after everything, including interest and tax.",
  },
  roa: {
    label: "Return on Assets (ROA)",
    group: "profitability",
    unit: "percent",
    formula: "Net Income / Total Assets",
    meaning: "Profit earned for every 1 of assets the business owns.",
  },
  roe: {
    label: "Return on Equity (ROE)",
    group: "profitability",
    unit: "percent",
    formula: "Net Income / Total Equity",
    meaning: "Profit earned for every 1 the owner has invested.",
  },
  debtToEquity: {
    label: "Debt-to-Equity",
    group: "leverage",
    unit: "times",
    formula: "(Short-Term Debt + Long-Term Debt) / Total Equity",
    meaning:
      "For every 1 of the owner's money in the business, how much has been borrowed. 1.0x = equal; above 2.0x means lenders have a bigger stake than you.",
  },
  debtToAssets: {
    label: "Debt-to-Assets",
    group: "leverage",
    unit: "percent",
    formula: "(Short-Term Debt + Long-Term Debt) / Total Assets",
    meaning:
      "The share of everything the business owns that is paid for with loans.",
  },
  liabilitiesToEquity: {
    label: "Total Liabilities-to-Equity",
    group: "leverage",
    unit: "times",
    formula: "Total Liabilities / Total Equity",
    meaning:
      "Like Debt-to-Equity but counts all money owed (suppliers, tax, accruals), not only loans.",
  },
  interestCoverage: {
    label: "Interest Coverage Ratio",
    group: "leverage",
    unit: "times",
    formula: "EBIT / Interest Expense",
    meaning:
      "How many times your operating profit could pay your interest bill. Below 1.5x is risky; below 1.0x means profit does not even cover the interest.",
  },
  assetTurnover: {
    label: "Asset Turnover",
    group: "efficiency",
    unit: "times",
    formula: "Revenue / Total Assets",
    meaning:
      "Sales generated for each 1 of assets. Higher means your assets are working harder.",
  },
  inventoryTurnover: {
    label: "Inventory Turnover",
    group: "efficiency",
    unit: "times",
    formula: "COGS / Ending Inventory",
    meaning: "How many times a year you sell through your stock.",
  },
  dio: {
    label: "Days Inventory Outstanding (DIO)",
    group: "efficiency",
    unit: "days",
    formula: "365 / Inventory Turnover",
    meaning:
      "Average days stock sits before it is sold. Lower is usually better.",
  },
  receivablesTurnover: {
    label: "Receivables Turnover",
    group: "efficiency",
    unit: "times",
    formula: "Revenue / Accounts Receivable",
    meaning: "How many times a year customers' unpaid invoices are collected.",
  },
  dso: {
    label: "Days Sales Outstanding (DSO)",
    group: "efficiency",
    unit: "days",
    formula: "365 / Receivables Turnover",
    meaning:
      "Average days customers take to pay you after a sale. 30 = about a month. Every extra day is cash you are still waiting for.",
  },
  payablesTurnover: {
    label: "Payables Turnover",
    group: "efficiency",
    unit: "times",
    formula: "COGS / Accounts Payable",
    meaning: "How many times a year you pay off supplier bills.",
  },
  dpo: {
    label: "Days Payable Outstanding (DPO)",
    group: "efficiency",
    unit: "days",
    formula: "365 / Payables Turnover",
    meaning:
      "Average days you take to pay suppliers. Higher keeps your cash longer, but paying too late can hurt supplier relationships.",
  },
  ccc: {
    label: "Cash Conversion Cycle (CCC)",
    group: "efficiency",
    unit: "days",
    formula: "DIO + DSO − DPO",
    meaning:
      "Days your cash is tied up: stock days + customer-payment days − supplier-payment days. Shorter means less cash needed to run the business.",
  },
};

export const DASHBOARD_LABELS: Record<DashboardKey, string> = {
  currentRatio: "Current Ratio",
  quickRatio: "Quick Ratio",
  grossMargin: "Gross Margin",
  netMargin: "Net Margin",
  roa: "Return on Assets (ROA)",
  roe: "Return on Equity (ROE)",
  debtToEquity: "Debt-to-Equity",
  interestCoverage: "Interest Coverage",
  dso: "Days Sales Outstanding",
  ccc: "Cash Conversion Cycle",
};

/** The Business Edition's own short notes for each Dashboard ratio. */
export const BUSINESS_DASHBOARD_NOTES: Record<DashboardKey, string> = {
  currentRatio:
    "General target: 1.5x or more comfortably covers short-term bills. Below 1.0x means current liabilities exceed current assets.",
  quickRatio:
    "Stricter than the Current Ratio. It excludes inventory, which can be slow to convert to cash.",
  grossMargin:
    "Highly industry-specific. Replace the target with your sector's typical range.",
  netMargin: "What share of sales becomes bottom-line profit.",
  roa: "How efficiently assets generate profit.",
  roe: "Return generated on owners' invested capital.",
  debtToEquity: "Lower means less reliance on debt relative to owner capital.",
  interestCoverage:
    "How many times over EBIT covers interest payments. Below 1.5x is a red flag.",
  dso: "Average days to collect cash from customers after a sale.",
  ccc: "Days cash is tied up between paying suppliers and collecting from customers.",
};

/** The Investor Edition's Ratio Guide tab: a worked example and what to try if weak. */
export const RATIO_GUIDE: Record<
  DashboardKey,
  { example: string; tip: string }
> = {
  debtToEquity: {
    example:
      "You owe 50,000 in loans and the owner's stake is 100,000. 50,000 ÷ 100,000 = 0.5x. For every 1 you own, you owe 0.50.",
    tip: "Pay down loans before taking new ones; keep more profit in the business.",
  },
  interestCoverage: {
    example:
      "Operating profit 60,000 and interest paid 20,000. 60,000 ÷ 20,000 = 3x. Profit pays the interest three times over.",
    tip: "Raise operating profit (price, costs) or reduce borrowing / negotiate a cheaper loan.",
  },
  ccc: {
    example:
      "Stock sits 40 days + customers take 30 days to pay − you pay suppliers after 20 days = 50 days your cash is tied up.",
    tip: "Sell stock faster, collect from customers sooner, or ask suppliers for longer terms.",
  },
  dso: {
    example:
      "Annual sales 365,000 and customers owe you 30,000. 30,000 ÷ 365,000 × 365 = 30 days to get paid.",
    tip: "Invoice promptly, agree clear payment terms, follow up late payers, offer a small early-payment discount.",
  },
  currentRatio: {
    example:
      "Cash, stock and money owed to you total 150,000; bills due within 12 months are 100,000. That is 1.5x.",
    tip: "Collect debts faster, reduce slow-moving stock, or refinance short-term loans into long-term.",
  },
  quickRatio: {
    example:
      "Same as above but remove 60,000 of stock: (150,000 − 60,000) ÷ 100,000 = 0.9x.",
    tip: "Same as current ratio; depend less on stock to pay bills.",
  },
  grossMargin: {
    example:
      "Sales 100,000 and cost of goods sold 60,000. 40,000 ÷ 100,000 = 40%.",
    tip: "Review your selling price and what you pay suppliers.",
  },
  netMargin: {
    example: "Sales 100,000 and final profit after tax 8,000. That is 8%.",
    tip: "Look at running costs, interest and pricing together.",
  },
  roa: {
    example: "Profit 10,000 on total assets 200,000. That is 5%.",
    tip: "Use assets more productively or sell ones you do not use.",
  },
  roe: {
    example: "Profit 10,000 on an owner's stake of 100,000. That is 10%.",
    tip: "Raise profit; check that borrowing is not distorting the figure.",
  },
};

export const SCORECARD_CONTENT: Record<
  ScorecardKey,
  { label: string; meaning: string }
> = {
  salesGrowth: {
    label: "Sales growth",
    meaning:
      "Change in sales on the prior year. Growing sales support future profit and the exit price.",
  },
  netProfitGrowth: {
    label: "Net profit growth",
    meaning:
      "Change in net profit on the prior year. Shown as n/a when last year's profit was zero or a loss.",
  },
  operatingMargin: {
    label: "Operating margin",
    meaning:
      "Profit from trading before interest and tax, per 1 of sales. Shows how efficient the core business is.",
  },
  roe: {
    label: "Return on Equity (ROE)",
    meaning:
      "Profit earned on the owner's stake. Compare with the yearly return you are aiming for.",
  },
  currentRatio: {
    label: "Current Ratio",
    meaning:
      "Short-term assets compared with bills due within 12 months. Below 1.0x is a warning sign.",
  },
  cashCover: {
    label: "Cash cover (months of costs)",
    meaning:
      "Months the cash balance could pay costs of sales and running costs with no new sales.",
  },
  debtToEquity: {
    label: "Debt-to-Equity",
    meaning:
      "Loans per 1 of owner's money. Lower is safer; high debt makes profit and your dividends less certain.",
  },
  interestCoverage: {
    label: "Interest Coverage",
    meaning:
      "How many times operating profit covers the interest bill. Below 1.5x is risky.",
  },
  netDebtToEbit: {
    label: "Net debt ÷ operating profit",
    meaning:
      "Loans minus cash, in years of operating profit. Negative means more cash than debt. Lower is safer.",
  },
};

export const DEAL_CONTENT: Record<
  keyof DealTerms,
  { label: string; unit: Unit | "count" }
> = {
  amount: { label: "Amount you invest", unit: "money" },
  share: { label: "Share of the business you receive", unit: "percent" },
  years: { label: "Years you plan to hold", unit: "count" },
  growth: { label: "Expected yearly profit growth", unit: "percent" },
  payout: {
    label: "Share of profit paid out to you as dividends",
    unit: "percent",
  },
  exitMultiple: {
    label: "Sale value as a multiple of yearly profit",
    unit: "times",
  },
  targetReturn: { label: "Yearly return you are aiming for", unit: "percent" },
};

export const VALUATION_CONTENT = [
  {
    key: "impliedValue",
    label: "Implied value of the whole business",
    unit: "money",
    meaning:
      "Amount invested ÷ share received. What the deal says the whole business is worth.",
  },
  {
    key: "priceToEarnings",
    label: "Price-to-earnings (value ÷ net profit)",
    unit: "times",
    meaning:
      "Years of current profit you are paying for. Lower is cheaper; compare with similar businesses.",
  },
  {
    key: "priceToSales",
    label: "Price-to-sales (value ÷ sales)",
    unit: "times",
    meaning: "What you pay for each 1 of yearly sales.",
  },
  {
    key: "priceToBook",
    label: "Price-to-book (value ÷ owner's stake)",
    unit: "times",
    meaning:
      "Compares the price with the net assets on the balance sheet. Above 1.0x means you pay for more than the books show.",
  },
  {
    key: "earningsYield",
    label: "Earnings yield (net profit ÷ value)",
    unit: "percent",
    meaning:
      "Profit as a share of the price: a rough yearly return if profit stays the same.",
  },
  {
    key: "shareOfProfit",
    label: "Your share of this year's net profit",
    unit: "money",
    meaning: "Your ownership share × current-year net profit.",
  },
  {
    key: "paybackYears",
    label: "Years to earn back your money at today's profit",
    unit: "years",
    meaning:
      "Amount invested ÷ your share of current profit, assuming no growth and all profit counted.",
  },
] as const satisfies readonly {
  key: string;
  label: string;
  unit: Unit;
  meaning: string;
}[];

export const TAX_CHECKLIST = [
  "Sales records or invoices for the whole year",
  "Receipts for business purchases and running costs",
  "Bank and mobile-money statements",
  "Loan statements showing interest paid",
  "Records of equipment and vehicles bought or sold",
  "Previous tax returns and payment receipts",
  "Payroll records, if you have staff",
];

export const DISCLAIMER =
  "This is a planning aid, not accounting, tax or investment advice. The Good, Watch and Weak targets are general rules of thumb, not industry-specific. Confirm important decisions with a qualified accountant.";
