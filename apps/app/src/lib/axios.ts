import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";

// API base URL - use environment variable or default to local development
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3001/api";

/**
 * Error thrown by every API call. Keeps the HTTP status so callers can tell
 * "you are logged out" (401) apart from "the network dropped" (no status).
 */
export class ApiError extends Error {
  status?: number;
  isNetworkError: boolean;

  constructor(message: string, status?: number, isNetworkError = false) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.isNetworkError = isNetworkError;
  }
}

/** Plain-language message for errors where the server gave no useful text. */
function friendlyMessage(error: AxiosError): string {
  if (!error.response) {
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return "This is taking too long. Check your connection and try again.";
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      return "You're offline. Check your connection and try again.";
    }
    return "We couldn't reach DEBS. Check your internet connection and try again.";
  }
  const status = error.response.status;
  if (status === 429) {
    return "Too many attempts. Please wait a minute and try again.";
  }
  if (status >= 500) {
    return "Something went wrong on our side. Please try again in a moment.";
  }
  return "Something went wrong. Please try again.";
}

// Requests that are safe to send twice if the network drops.
function isRetryable(config?: InternalAxiosRequestConfig): boolean {
  if (!config) return false;
  const method = (config.method || "get").toLowerCase();
  return method === "get" || config.url === "/auth/login";
}

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Request interceptor for auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<{ message?: string; error?: string }>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
      _networkRetry?: boolean;
    };

    // One automatic retry after a short pause when the network blips.
    if (
      !error.response &&
      originalRequest &&
      !originalRequest._networkRetry &&
      isRetryable(originalRequest)
    ) {
      originalRequest._networkRetry = true;
      await new Promise((r) => setTimeout(r, 1000));
      return api(originalRequest);
    }

    // Skip token refresh for auth endpoints — let the error propagate to the caller
    const isAuthEndpoint = originalRequest?.url?.startsWith("/auth/");

    // Handle 401 - try to refresh token (only once per request to prevent infinite loops)
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem("refreshToken");

      if (refreshToken) {
        try {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken,
          });

          const { accessToken, refreshToken: newRefreshToken } =
            response.data.data.tokens;

          localStorage.setItem("accessToken", accessToken);
          localStorage.setItem("refreshToken", newRefreshToken);

          // Retry the original request with new token
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        } catch {
          // Refresh failed - clear tokens and redirect to login
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          window.location.href = "/login";
        }
      } else {
        // No refresh token - redirect to login
        localStorage.removeItem("accessToken");
        window.location.href = "/login";
      }
    }

    // Prefer the server's own message; otherwise use a plain-language one.
    const serverMessage =
      error.response?.data?.message || error.response?.data?.error;
    const message = serverMessage || friendlyMessage(error);

    return Promise.reject(
      new ApiError(message, error.response?.status, !error.response),
    );
  },
);

export { api };
