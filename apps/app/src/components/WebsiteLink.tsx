import type { ReactNode } from "react";
import { MARKETING_URL } from "@/lib/site";

/** Link from the app back to the public marketing site. */
export function WebsiteLink({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <a href={MARKETING_URL} className={className}>
      {children}
    </a>
  );
}
