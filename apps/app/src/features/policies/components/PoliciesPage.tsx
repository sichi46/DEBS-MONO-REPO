import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDate, formatMoney } from "@/lib/format";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/common/States";
import { usePolicies } from "../hooks/usePolicies";
import type { Policy } from "../types";

type FilterTab = "all" | "ACTIVE" | "PENDING";
const TABS: { key: FilterTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "ACTIVE", label: "Active" },
  { key: "PENDING", label: "Pending" },
];

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-semibold text-foreground tabular-nums">
        {value}
      </p>
    </div>
  );
}

export function PoliciesPage() {
  const { data, isLoading, error, refetch } = usePolicies();
  const policies: Policy[] = Array.isArray(data) ? data : [];
  const [tab, setTab] = useState<FilterTab>("all");

  const activePremiums = policies
    .filter((p) => p.status === "ACTIVE")
    .reduce((sum, p) => sum + Number(p.premiumAmount || 0), 0);
  const filtered =
    tab === "all" ? policies : policies.filter((p) => p.status === tab);

  return (
    <div className="max-w-5xl" data-testid="policies-page">
      <PageHeader
        title="My policies"
        description={
          policies.length
            ? `Premiums on active policies: ${formatMoney(activePremiums)}`
            : undefined
        }
      />

      {error ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <LoadingState rows={4} />
      ) : policies.length === 0 ? (
        <EmptyState
          icon={Shield}
          title="You don't have any policies yet"
          description="When a policy is set up for you, it will appear here."
        />
      ) : (
        <>
          <div
            className="inline-flex rounded-lg border border-border bg-card p-1 mb-4"
            role="tablist"
          >
            {TABS.map((t) => (
              <button
                key={t.key}
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className={cn(
                  "px-4 py-1.5 text-sm font-medium rounded-md transition-colors",
                  tab === t.key
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={Shield}
              title={`No ${tab === "ACTIVE" ? "active" : "pending"} policies`}
            />
          ) : (
            <ul className="grid gap-3">
              {filtered.map((policy) => (
                <li key={policy.id}>
                  <Link
                    to={`/dashboard/policies/${policy.id}`}
                    className="block rounded-xl border border-border bg-card p-5 hover:border-primary/40 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-lg bg-primary-tint flex items-center justify-center shrink-0">
                        <Shield className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-foreground truncate">
                          {policy.policyType?.name ?? "Policy"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {policy.policyNumber}
                        </p>
                      </div>
                      <StatusBadge status={policy.status} />
                      <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 pt-4 border-t border-border">
                      <Stat
                        label="Premium"
                        value={formatMoney(policy.premiumAmount)}
                      />
                      <Stat
                        label="Cover"
                        value={formatMoney(policy.coverageAmount)}
                      />
                      <Stat label="Ends" value={formatDate(policy.endDate)} />
                      <Stat
                        label="Beneficiaries"
                        value={policy.beneficiaries?.length ?? 0}
                      />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
