import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PageHeader } from "./PageHeader";

/**
 * Honest placeholder for features that are not live yet.
 * Never pretend an action worked when nothing was saved or charged.
 */
export function ComingSoon({
  title,
  icon: Icon,
  heading,
  body,
}: {
  title: string;
  icon: LucideIcon;
  heading: string;
  body: string;
}) {
  return (
    <div className="max-w-3xl">
      <PageHeader title={title} />
      <div className="rounded-xl border border-border bg-card p-8">
        <div className="h-11 w-11 rounded-lg bg-primary-tint flex items-center justify-center mb-4">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
        <p className="text-sm text-muted-foreground mt-2 leading-relaxed max-w-xl">
          {body}
        </p>
        <div className="mt-6">
          <Button asChild variant="outline">
            <Link to="/dashboard/policies">View my policies</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
