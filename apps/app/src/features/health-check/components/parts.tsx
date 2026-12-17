import type { ReactNode } from "react";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Info,
  Minus,
  XCircle,
} from "lucide-react";

import { StatusBadge } from "@/components/common/StatusBadge";
import { cn } from "@/lib/utils";

import type { Status, Trend } from "../engine/types";

/** A white card with an optional heading. */
export function Panel({
  title,
  description,
  action,
  children,
  className,
}: {
  title?: string;
  description?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn("rounded-xl border border-border bg-card", className)}
    >
      {(title || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
          <div className="min-w-0">
            {title && (
              <h3 className="text-base font-semibold text-foreground">
                {title}
              </h3>
            )}
            {description && (
              <p className="mt-1 text-sm text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** Good / Watch / Weak in the app's shared status pill. "n/a" when it cannot be worked out. */
export function RatioStatus({ status }: { status: Status }) {
  if (status === null) {
    return <span className="text-sm text-muted-foreground">n/a</span>;
  }
  return <StatusBadge status={status} />;
}

export function TrendText({ trend }: { trend: Trend }) {
  if (trend === null) {
    return <span className="text-sm text-muted-foreground">n/a</span>;
  }
  const map = {
    improving: {
      label: "Improving",
      Icon: ArrowUpRight,
      color: "text-success",
    },
    declining: {
      label: "Declining",
      Icon: ArrowDownRight,
      color: "text-destructive",
    },
    flat: { label: "Flat", Icon: Minus, color: "text-muted-foreground" },
  } as const;
  const { label, Icon, color } = map[trend];
  return (
    <span className="inline-flex items-center gap-1 text-sm text-foreground">
      <Icon className={cn("h-4 w-4", color)} aria-hidden="true" />
      {label}
    </span>
  );
}

type Tone = "info" | "success" | "warning" | "danger";

const TONES: Record<Tone, { box: string; icon: string; Icon: typeof Info }> = {
  info: { box: "border-border bg-info-tint", icon: "text-primary", Icon: Info },
  success: {
    box: "border-border bg-success-tint",
    icon: "text-success",
    Icon: CheckCircle2,
  },
  warning: {
    box: "border-border bg-warning-tint",
    icon: "text-warning",
    Icon: AlertTriangle,
  },
  danger: {
    box: "border-border bg-danger-tint",
    icon: "text-destructive",
    Icon: XCircle,
  },
};

/** A message box. Use role="alert" for errors the customer must act on. */
export function Notice({
  tone,
  title,
  children,
  role,
}: {
  tone: Tone;
  title: string;
  children?: ReactNode;
  role?: "alert" | "status";
}) {
  const t = TONES[tone];
  return (
    <div
      role={role}
      className={cn("flex gap-3 rounded-xl border px-4 py-3", t.box)}
    >
      <t.Icon
        className={cn("mt-0.5 h-5 w-5 shrink-0", t.icon)}
        aria-hidden="true"
      />
      <div className="min-w-0 text-sm text-foreground">
        <p className="font-semibold">{title}</p>
        {children && <div className="mt-1 space-y-1">{children}</div>}
      </div>
    </div>
  );
}

/** A label with a value underneath, for short lists of facts. */
export function Fact({
  label,
  value,
  hint,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
}) {
  return (
    <div className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
      </div>
      <p className="shrink-0 text-sm font-semibold tabular-nums text-foreground">
        {value}
      </p>
    </div>
  );
}

export function StatTile({
  label,
  value,
  dot,
}: {
  label: string;
  value: ReactNode;
  dot?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card px-4 py-4 sm:px-5">
      <p className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
        {dot && (
          <span
            className={cn("h-2 w-2 rounded-full", dot)}
            aria-hidden="true"
          />
        )}
        {label}
      </p>
      <p className="mt-1 break-words text-xl font-semibold tabular-nums text-foreground sm:text-2xl">
        {value}
      </p>
    </div>
  );
}
