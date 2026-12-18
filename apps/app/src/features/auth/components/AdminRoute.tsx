import { Navigate, Outlet } from "react-router-dom";
import { useRecoilValue } from "recoil";
import { authCheckedAtom, isAuthenticatedAtom, userAtom } from "../state/atoms";
import { AuthLoading } from "./AuthLoading";

/**
 * Protects routes that require the ADMIN role.
 * Redirects unauthenticated users to /login and non-admins to /dashboard.
 */
export function AdminRoute() {
  const isAuthenticated = useRecoilValue(isAuthenticatedAtom);
  const user = useRecoilValue(userAtom);
  const authChecked = useRecoilValue(authCheckedAtom);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // While the saved login is being checked, show a loading screen.
  if (user === null && !authChecked) {
    return <AuthLoading />;
  }

  if (user?.role !== "ADMIN") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
