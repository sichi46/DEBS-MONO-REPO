import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import { renderWithProviders } from "@/test-utils";
import { DashboardOverview } from "../components/DashboardOverview";
import { policiesApi } from "@/features/policies/api";

vi.mock("@/features/policies/api", () => ({
  policiesApi: {
    getPolicies: vi.fn(),
    getPolicyById: vi.fn(),
    createPolicy: vi.fn(),
  },
}));

const policy = (over: Record<string, unknown> = {}) => ({
  id: "p1",
  policyNumber: "POL-2026-0001",
  userId: "u1",
  policyTypeId: "t1",
  policyType: {
    id: "t1",
    name: "Family Health",
    description: null,
    icon: null,
    minPremium: 100,
  },
  status: "ACTIVE",
  coverageAmount: "50000",
  premiumAmount: "250",
  startDate: null,
  endDate: null,
  description: null,
  createdAt: "2026-01-01",
  updatedAt: "2026-01-01",
  ...over,
});

describe("DashboardOverview", () => {
  beforeEach(() => {
    vi.mocked(policiesApi.getPolicies).mockReset();
  });

  it("shows the customer's real policies and totals", async () => {
    vi.mocked(policiesApi.getPolicies).mockResolvedValue([
      policy(),
      policy({
        id: "p2",
        policyNumber: "POL-2",
        status: "EXPIRED",
        coverageAmount: "10000",
      }),
    ] as never);
    renderWithProviders(<DashboardOverview />);
    await waitFor(() =>
      expect(screen.getByTestId("policy-list")).toBeInTheDocument(),
    );
    expect(
      screen.getByText("POL-2026-0001 · Cover ZMW 50,000.00"),
    ).toBeInTheDocument();
    // Only active policies count towards cover
    expect(screen.getByText("ZMW 50,000.00")).toBeInTheDocument();
    expect(screen.getByText("2 in total")).toBeInTheDocument();
    expect(screen.getByText("Expired")).toBeInTheDocument();
  });

  it("links each policy by its id", async () => {
    vi.mocked(policiesApi.getPolicies).mockResolvedValue([policy()] as never);
    renderWithProviders(<DashboardOverview />);
    const link = await screen.findByRole("link", { name: /Family Health/ });
    expect(link).toHaveAttribute("href", "/dashboard/policies/p1");
  });

  it("shows an empty state with no policies", async () => {
    vi.mocked(policiesApi.getPolicies).mockResolvedValue([] as never);
    renderWithProviders(<DashboardOverview />);
    expect(
      await screen.findByText("You don't have any policies yet"),
    ).toBeInTheDocument();
  });

  it("is honest that payments and claims are not live", async () => {
    vi.mocked(policiesApi.getPolicies).mockResolvedValue([] as never);
    renderWithProviders(<DashboardOverview />);
    expect(await screen.findByTestId("coming-soon-note")).toBeInTheDocument();
  });

  it("shows a retryable error", async () => {
    vi.mocked(policiesApi.getPolicies).mockImplementation(() =>
      Promise.reject(new Error("down")),
    );
    renderWithProviders(<DashboardOverview />);
    expect(
      await screen.findByTestId("dashboard-error", {}, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Try again" }),
    ).toBeInTheDocument();
  });
});
