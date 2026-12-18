import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { RecoilRoot } from "recoil";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { AuthInitializer } from "../components/AuthInitializer";
import { authApi } from "../api";
import { ApiError } from "@/lib/axios";
import { authCheckedAtom, isAuthenticatedAtom } from "../state/atoms";

vi.mock("../api", () => ({ authApi: { getProfile: vi.fn() } }));

function App() {
  return (
    <RecoilRoot
      initializeState={({ set }) => {
        // A page load with a saved login: signed in, not yet confirmed
        set(isAuthenticatedAtom, true);
        set(authCheckedAtom, false);
      }}
    >
      <MemoryRouter initialEntries={["/dashboard"]}>
        <AuthInitializer />
        <Routes>
          <Route path="/login" element={<p>LOGIN PAGE</p>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<p>DASHBOARD</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </RecoilRoot>
  );
}

describe("ProtectedRoute with a saved login", () => {
  beforeEach(() => {
    localStorage.setItem("accessToken", "old");
    vi.mocked(authApi.getProfile).mockReset();
  });

  it("never shows the dashboard before an expired login goes to the login page", async () => {
    let reject!: (e: unknown) => void;
    vi.mocked(authApi.getProfile).mockImplementation(
      () =>
        new Promise((_, r) => {
          reject = r;
        }),
    );
    render(<App />);
    expect(screen.queryByText("DASHBOARD")).not.toBeInTheDocument();
    expect(screen.getByText("Loading your account...")).toBeInTheDocument();
    reject(new ApiError("Unauthorized", 401));
    expect(await screen.findByText("LOGIN PAGE")).toBeInTheDocument();
    expect(localStorage.getItem("accessToken")).toBeNull();
  });

  it("shows the dashboard once the saved login is confirmed", async () => {
    vi.mocked(authApi.getProfile).mockResolvedValue({
      success: true,
      data: { user: { id: "u1", name: "A", email: "a@b.c", role: "USER" } },
    } as never);
    render(<App />);
    expect(await screen.findByText("DASHBOARD")).toBeInTheDocument();
  });

  it("keeps the person signed in when the network drops", async () => {
    vi.mocked(authApi.getProfile).mockImplementation(() =>
      Promise.reject(new ApiError("We couldn't reach DEBS.", undefined, true)),
    );
    render(<App />);
    expect(await screen.findByText("DASHBOARD")).toBeInTheDocument();
  });
});
