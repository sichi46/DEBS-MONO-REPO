import type { NextConfig } from "next";

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL || "https://app.debsinsuranceapp.com";

// Pages that used to live on www now live on the app subdomain.
// Query strings (e.g. ?token= on reset links) are carried over automatically.
const movedToApp = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/dashboard",
  "/dashboard/:path*",
  "/admin",
  "/admin/:path*",
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return movedToApp.map((source) => ({
      source,
      destination: `${APP_URL}${source}`,
      permanent: false,
    }));
  },
};

export default nextConfig;
