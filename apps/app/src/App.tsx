import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";

// Layout
import { DashboardLayout } from "./components/layout/DashboardLayout";

// Auth
import {
  LoginForm,
  RegisterForm,
  ForgotPasswordForm,
  ResetPasswordForm,
  ProtectedRoute,
  AdminRoute,
  AuthInitializer,
} from "./features/auth";

// Dashboard Features
import { DashboardOverview } from "./features/dashboard";
import { PoliciesPage, PolicyDetailsPage } from "./features/policies";
import {
  ProductsPage,
  ProductPage,
  AssessmentPage,
} from "./features/health-check";
import { CreditCard, FileText } from "lucide-react";
import { ComingSoon } from "./components/common/ComingSoon";
import { SettingsPage } from "./features/settings";

// Admin imports
import {
  AdminLayout,
  AnalyticsDashboard,
  UsersPage,
  AdminPoliciesPage,
  AdminClaimsPage,
  PaymentsOverviewPage,
} from "./features/admin";

function App() {
  return (
    <div className="min-h-screen bg-background font-sans antialiased text-foreground">
      {/* Hydrates user state from the API on page load if a token exists */}
      <AuthInitializer />

      {/* Toast notifications */}
      <Toaster
        position="top-center"
        containerStyle={{ top: 80 }}
        toastOptions={{
          duration: 3000,
          style: {
            background: "#ffffff",
            color: "#1A202C",
            border: "1px solid #CBD5E0",
            maxWidth: "360px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            fontSize: "14px",
          },
          success: {
            iconTheme: {
              primary: "#28A745",
              secondary: "white",
            },
          },
          error: {
            iconTheme: {
              primary: "#DC3545",
              secondary: "white",
            },
          },
        }}
      />

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<LoginForm />} />
        <Route path="/register" element={<RegisterForm />} />
        <Route path="/forgot-password" element={<ForgotPasswordForm />} />
        <Route path="/reset-password" element={<ResetPasswordForm />} />

        {/* Protected Dashboard Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardOverview />} />
            <Route path="policies" element={<PoliciesPage />} />
            <Route path="policies/:policyId" element={<PolicyDetailsPage />} />
            {/* Claims and payments are paused until the backend is live. */}
            <Route
              path="claims"
              element={
                <ComingSoon
                  title="Claims"
                  icon={FileText}
                  heading="Online claims are coming soon"
                  body="You can't make a claim in the app yet. Please contact the DEBS team to make a claim, and we'll guide you through it."
                />
              }
            />
            <Route
              path="claims/*"
              element={<Navigate to="/dashboard/claims" replace />}
            />
            <Route
              path="payments"
              element={
                <ComingSoon
                  title="Payments"
                  icon={CreditCard}
                  heading="Online payments are coming soon"
                  body="You can't pay premiums in the app yet. Please contact the DEBS team to pay a premium. Nothing is charged through the app."
                />
              }
            />
            <Route
              path="payments/*"
              element={<Navigate to="/dashboard/payments" replace />}
            />
            {/* Products: the Financial Health Check workbooks. */}
            <Route path="browse" element={<ProductsPage />} />
            <Route path="browse/:productId" element={<ProductPage />} />
            <Route
              path="browse/:productId/assessment"
              element={<AssessmentPage />}
            />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>

        {/* Admin Routes - requires ADMIN role */}
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AnalyticsDashboard />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="policies" element={<AdminPoliciesPage />} />
            <Route path="claims" element={<AdminClaimsPage />} />
            <Route path="payments" element={<PaymentsOverviewPage />} />
            <Route path="settings" element={<Navigate to="/admin" replace />} />
          </Route>
        </Route>
      </Routes>
    </div>
  );
}

export default App;
