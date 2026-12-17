import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// TODO: review title and description wording before launch.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Debs Insurance",
  description:
    "DEBS lets Zambian families buy cover, pay premiums with Mobile Money and make claims online. Join the waitlist.",
  openGraph: {
    title: "Debs Insurance",
    description:
      "DEBS lets Zambian families buy cover, pay premiums with Mobile Money and make claims online. Join the waitlist.",
    url: SITE_URL,
    siteName: "Debs Insurance",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Spectral:ital,wght@0,400;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-background font-sans antialiased text-foreground">
        {children}
      </body>
    </html>
  );
}
