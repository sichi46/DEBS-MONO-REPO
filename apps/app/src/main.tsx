import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Dark mode is switched off for now: clear any saved preference.
try {
  document.documentElement.classList.remove("dark");
  localStorage.removeItem("debs-theme");
  localStorage.removeItem("theme");
} catch {
  // localStorage unavailable
}
import { BrowserRouter } from "react-router-dom";
import { RecoilRoot } from "recoil";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import "./index.css";

const queryClient = new QueryClient();

createRoot(document.getElementById("app")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RecoilRoot>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </RecoilRoot>
    </QueryClientProvider>
  </StrictMode>,
);
