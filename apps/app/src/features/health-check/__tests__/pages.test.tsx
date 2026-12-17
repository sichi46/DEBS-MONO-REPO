import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import { AssessmentPage, ProductPage, ProductsPage } from "..";
import { loadAssessment } from "../storage";

const XLSX =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

function workbookFile(fixture: string, name: string): File {
  const bytes = readFileSync(resolve(__dirname, "fixtures", fixture));
  return new File([new Uint8Array(bytes)], name, { type: XLSX });
}

/** A signed-in customer: the pages key saved assessments by the token's user id. */
function signIn(userId: string) {
  const payload = btoa(
    JSON.stringify({ userId, email: "a@b.co", role: "USER" }),
  );
  localStorage.setItem("accessToken", `header.${payload}.signature`);
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/dashboard/browse" element={<ProductsPage />} />
        <Route path="/dashboard/browse/:productId" element={<ProductPage />} />
        <Route
          path="/dashboard/browse/:productId/assessment"
          element={<AssessmentPage />}
        />
      </Routes>
    </MemoryRouter>,
  );
}

const BUSINESS = "/dashboard/browse/financial-health-check-business";
const INVESTOR = "/dashboard/browse/financial-health-check-investor";

beforeEach(() => {
  localStorage.clear();
  signIn("user-1");
});

describe("Products page", () => {
  it("lists the two Financial Health Check products", () => {
    renderAt("/dashboard/browse");
    expect(
      screen.getByRole("heading", { name: "Business Edition" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Investor Edition" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /view product/i })).toHaveLength(
      2,
    );
    expect(screen.queryByText(/insurance/i)).not.toBeInTheDocument();
  });
});

describe("Product page", () => {
  it("offers the workbook to download", () => {
    renderAt(BUSINESS);
    const link = screen.getByRole("link", { name: /download workbook/i });
    expect(link).toHaveAttribute(
      "href",
      "/workbooks/financial-health-check-business-edition.xlsx",
    );
    expect(link).toHaveAttribute("download");
  });

  it("turns an uploaded workbook into an assessment", async () => {
    const user = userEvent.setup();
    renderAt(BUSINESS);
    await user.upload(
      screen.getByTestId("workbook-file-input"),
      workbookFile("business-healthy.xlsx", "my-business.xlsx"),
    );

    expect(await screen.findByTestId("assessment-page")).toBeInTheDocument();
    expect(screen.getByText("Data check passed")).toBeInTheDocument();
    expect(screen.getByText(/my-business\.xlsx/)).toBeInTheDocument();

    // 7 Good, 3 Watch, 0 Weak, as on the workbook's own Dashboard.
    const tile = (label: string) =>
      within(screen.getByText(label).closest("div")!).getByText(/^\d+$/);
    expect(tile("Good ratios")).toHaveTextContent("7");
    expect(tile("Watch ratios")).toHaveTextContent("3");
    expect(tile("Weak ratios")).toHaveTextContent("0");

    // Current Ratio, current year
    expect(screen.getAllByText("2.11x").length).toBeGreaterThan(0);
    expect(loadAssessment("financial-health-check-business")?.fileName).toBe(
      "my-business.xlsx",
    );
  });

  it("explains when the other edition's workbook is uploaded", async () => {
    const user = userEvent.setup();
    renderAt(BUSINESS);
    await user.upload(
      screen.getByTestId("workbook-file-input"),
      workbookFile("investor-healthy.libreoffice.xlsx", "investor.xlsx"),
    );

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("We could not use this file");
    expect(alert).toHaveTextContent("Investor Edition workbook");
    expect(
      within(alert).getByRole("link", { name: /go to the investor edition/i }),
    ).toHaveAttribute("href", INVESTOR);
    expect(loadAssessment("financial-health-check-business")).toBeNull();
  });

  it("shows a not-found message for an unknown product", () => {
    renderAt("/dashboard/browse/avail-001");
    expect(screen.getByTestId("product-not-found")).toBeInTheDocument();
  });
});

describe("Assessment page", () => {
  it("asks for an upload when there is no assessment", () => {
    renderAt(`${INVESTOR}/assessment`);
    expect(screen.getByTestId("no-assessment")).toBeInTheDocument();
  });

  it("shows the investor and tax views for the Investor Edition", async () => {
    const user = userEvent.setup();
    renderAt(INVESTOR);
    await user.upload(
      screen.getByTestId("workbook-file-input"),
      workbookFile("investor-healthy.libreoffice.xlsx", "deal.xlsx"),
    );
    expect(await screen.findByTestId("assessment-page")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Investor view" }));
    expect(await screen.findByText("Below your target")).toBeInTheDocument();
    expect(screen.getByText("750,000")).toBeInTheDocument(); // implied value
    expect(screen.getByText("4.2%")).toBeInTheDocument(); // IRR

    await user.click(screen.getByRole("tab", { name: "Tax view" }));
    expect(await screen.findByText("Set aside each month")).toBeInTheDocument();
    expect(screen.getByText("3,717")).toBeInTheDocument();
  });

  it("warns when the balance sheet does not balance", async () => {
    const user = userEvent.setup();
    renderAt(INVESTOR);
    await user.upload(
      screen.getByTestId("workbook-file-input"),
      workbookFile("investor-custom-benchmarks.xlsx", "unbalanced.xlsx"),
    );
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Your balance sheet does not balance");
    expect(alert).toHaveTextContent("a difference of 5,000");
  });

  it("keeps each customer's assessment separate", async () => {
    const user = userEvent.setup();
    const first = renderAt(BUSINESS);
    await user.upload(
      screen.getByTestId("workbook-file-input"),
      workbookFile("business-healthy.xlsx", "mine.xlsx"),
    );
    await screen.findByTestId("assessment-page");
    first.unmount();

    signIn("user-2");
    renderAt(`${BUSINESS}/assessment`);
    await waitFor(() =>
      expect(screen.getByTestId("no-assessment")).toBeInTheDocument(),
    );
  });
});
