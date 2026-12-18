import { useEffect } from "react";
import { useSetRecoilState } from "recoil";
import { authApi } from "../api";
import { userAtom, isAuthenticatedAtom, authCheckedAtom } from "../state/atoms";
import { ApiError } from "@/lib/axios";

/**
 * Runs once on app mount. If an accessToken exists in localStorage,
 * fetches the user profile to hydrate userAtom. This ensures the user
 * object is available after a page refresh.
 */
export function AuthInitializer() {
  const setUser = useSetRecoilState(userAtom);
  const setIsAuthenticated = useSetRecoilState(isAuthenticatedAtom);
  const setAuthChecked = useSetRecoilState(authCheckedAtom);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      setAuthChecked(true);
      return;
    }

    authApi
      .getProfile()
      .then((response) => {
        if (response.data?.user) {
          setUser(response.data.user);
        }
        setAuthChecked(true);
      })
      .catch((err: unknown) => {
        // Only log the user out when the server says the session is invalid.
        // A dropped connection or a server hiccup must not sign people out.
        if (err instanceof ApiError && err.status === 401) {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          setIsAuthenticated(false);
          setUser(null);
        }
        setAuthChecked(true);
      });
  }, []);

  return null;
}
