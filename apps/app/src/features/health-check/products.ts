import type { Edition } from "./engine/types";

export interface Product {
  /** Used in the page address. */
  id: string;
  edition: Edition;
  name: string;
  editionName: string;
  /** One line for the product card. */
  summary: string;
  /** A fuller description for the product page. */
  description: string;
  /** Who it is for. */
  audience: string;
  price: string;
  file: {
    url: string;
    /** File name the customer gets when downloading. */
    name: string;
  };
  /** The tab the customer types their figures into. */
  inputsTab: string;
  /** What the assessment gives you. */
  highlights: string[];
  /** The tabs inside the workbook. */
  tabs: { name: string; text: string }[];
}

export const PRODUCTS: Product[] = [
  {
    id: "financial-health-check-business",
    edition: "business",
    name: "Financial Health Check",
    editionName: "Business Edition",
    summary:
      "See how healthy your business finances are, using two years of figures from your accounts.",
    description:
      "Enter your income statement and balance sheet for last year and this year. The health check works out 21 standard ratios and marks the ten most important ones Good, Watch or Weak, with the direction they are moving.",
    audience: "For small and mid-size businesses that keep formal accounts.",
    price: "Free",
    file: {
      url: "/workbooks/financial-health-check-business-edition.xlsx",
      name: "DEBS Financial Health Check - Business Edition.xlsx",
    },
    inputsTab: "Inputs",
    highlights: [
      "21 ratios across liquidity, profitability, debt and efficiency",
      "Good, Watch or Weak for the ten key ratios",
      "This year compared with last year",
    ],
    tabs: [
      {
        name: "Inputs",
        text: "Your income statement and balance sheet for two years. You fill in the yellow cells.",
      },
      {
        name: "Ratios",
        text: "Liquidity, profitability, leverage and efficiency ratios, calculated for you.",
      },
      {
        name: "Dashboard",
        text: "A one-page summary with a Good, Watch or Weak flag for each key ratio. You can change the targets to suit your industry.",
      },
    ],
  },
  {
    id: "financial-health-check-investor",
    edition: "investor",
    name: "Financial Health Check",
    editionName: "Investor Edition",
    summary:
      "Thinking of investing in a business? See what you pay, what you could earn and how safe it is.",
    description:
      "Enter the business's figures in plain language, then your deal terms. You get the full health check, plus the price you are paying, a five-year return scenario, a business strength scorecard and a tax estimate.",
    audience: "For investors, and for owners preparing to raise money.",
    price: "Free",
    file: {
      url: "/workbooks/financial-health-check-investor-edition.xlsx",
      name: "DEBS Financial Health Check - Investor Edition.xlsx",
    },
    inputsTab: "Simple Input",
    highlights: [
      "Everything in the Business Edition, with plain-language inputs",
      "What you pay, what you could earn and how safe it is",
      "Tax to set aside, and a guide to every ratio",
    ],
    tabs: [
      {
        name: "Simple Input",
        text: "The business's figures for two years, in everyday words. Totals add up by themselves.",
      },
      {
        name: "Dashboard",
        text: "Good, Watch or Weak for the ten key ratios, with a check that the figures balance.",
      },
      {
        name: "Investor View",
        text: "Your deal terms, the price you are paying, a return scenario for years 1 to 5 and a business strength scorecard.",
      },
      {
        name: "Tax View",
        text: "Profit before tax, an estimate of tax to set aside and a list of records to keep ready.",
      },
      {
        name: "Ratio Guide",
        text: "What each ratio means, with a worked example and what to try if it is weak.",
      },
    ],
  },
];

export function findProduct(id: string | undefined): Product | undefined {
  return PRODUCTS.find((product) => product.id === id);
}

export function productForEdition(edition: Edition): Product {
  return PRODUCTS.find((product) => product.edition === edition)!;
}
