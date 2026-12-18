import { Navigate, Outlet } from "react-router-dom";
import { useRecoilValue } from "recoil";
import { authCheckedAtom, isAuthenticatedAtom, userAtom } from "../state/atoms";
import { AuthLoading } from "./AuthLoading";

export function ProtectedRoute() {
  const isAuthenticated = useRecoilValue(isAuthenticatedAtom);
  const authChecked = useRecoilValue(authCheckedAtom);
  const user = useRecoilValue(userAtom);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // A saved login exists but hasn't been confirmed yet: don't show the page.
  if (!authChecked && !user) {
    return <AuthLoading />;
  }

  return <Outlet />;
}
