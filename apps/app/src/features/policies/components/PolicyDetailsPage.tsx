import { Link, useParams } from "react-router-dom";
import { ArrowLeft, FileText, Shield, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDate, formatMoney } from "@/lib/format";
import { StatusBadge } from "@/components/common/StatusBadge";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/common/States";
import { ApiError } from "@/lib/axios";
import { usePolicyDetails } from "../hooks/usePolicies";

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-2.5 border-b border-border last:border-0 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground text-right">{value}</span>
    </div>
  );
}

function Panel({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: typeof Shield;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-border bg-card">
      <div className="flex items-center gap-2 px-5 py-4 border-b border-border">
        <Icon className="h-4 w-4 text-primary" />
        <h2 className="font-semibold text-foreground">{title}</h2>
      </div>
      <div className="px-5 py-3">{children}</div>
    </section>
  );
}

const METHOD_LABEL: Record<string, string> = {
  MOBILE_MONEY: "Mobile Money",
  BANK_TRANSFER: "Bank transfer",
  CARD: "Card",
};

export function PolicyDetailsPage() {
  const { policyId = "" } = useParams<{ policyId: string }>();
  const {
    data: policy,
    isLoading,
    error,
    refetch,
  } = usePolicyDetails(policyId);

  const back = (
    <Link
      to="/dashboard/policies"
      className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground mb-4"
    >
      <ArrowLeft className="h-4 w-4" /> My policies
    </Link>
  );

  if (isLoading) {
    return (
      <div className="max-w-5xl">
        {back}
        <LoadingState rows={4} />
      </div>
    );
  }

  if (error || !policy) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <div className="max-w-5xl">
        {back}
        {notFound || !error ? (
          <EmptyState
            icon={FileText}
            title="Policy not found"
            description="It may have been removed, or the link is wrong."
            action={
              <Button asChild variant="outline">
                <Link to="/dashboard/policies">Back to my policies</Link>
              </Button>
            }
          />
        ) : (
          <ErrorState onRetry={() => refetch()} />
        )}
      </div>
    );
  }

  const payments = policy.payments ?? [];

  return (
    <div className="max-w-5xl" data-testid="policy-details-page">
      {back}

      <div className="rounded-xl bg-navy text-white p-6 mb-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1
              className="text-2xl font-semibold"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {policy.policyType?.name ?? "Policy"}
            </h1>
            <p className="text-sm text-white/70 mt-1">{policy.policyNumber}</p>
          </div>
          <StatusBadge status={policy.status} />
        </div>
        <div className="grid grid-cols-2 gap-6 mt-6 max-w-md">
          <div>
            <p className="text-xs text-white/60">Cover</p>
            <p className="text-xl font-semibold tabular-nums">
              {formatMoney(policy.coverageAmount)}
            </p>
          </div>
          <div>
            <p className="text-xs text-white/60">Premium</p>
            <p className="text-xl font-semibold tabular-nums">
              {formatMoney(policy.premiumAmount)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 items-start">
        <Panel title="Policy details" icon={Shield}>
          <Fact label="Policy number" value={policy.policyNumber} />
          <Fact label="Start date" value={formatDate(policy.startDate)} />
          <Fact label="End date" value={formatDate(policy.endDate)} />
          <Fact
            label="Beneficiaries"
            value={String(policy.beneficiaries?.length ?? 0)}
          />
          {policy.description && (
            <Fact label="Notes" value={policy.description} />
          )}
        </Panel>

        <Panel title="Beneficiaries" icon={Users}>
          {policy.beneficiaries?.length ? (
            <ul>
              {policy.beneficiaries.map((b) => (
                <li
                  key={b.id}
                  className="flex items-center justify-between gap-4 py-2.5 border-b border-border last:border-0 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-foreground truncate">
                      {b.name}
                    </p>
                    <p className="text-muted-foreground">{b.relationship}</p>
                  </div>
                  <span className="font-semibold tabular-nums">
                    {b.percentage}%
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground py-2">
              No beneficiaries recorded.
            </p>
          )}
        </Panel>

        <div className="lg:col-span-2">
          <Panel title="Recent payments" icon={FileText}>
            {payments.length ? (
              <ul>
                {payments.map((pay) => (
                  <li
                    key={pay.id}
                    className="flex items-center justify-between gap-4 py-2.5 border-b border-border last:border-0 text-sm"
                  >
                    <div>
                      <p className="font-medium text-foreground tabular-nums">
                        {formatMoney(pay.amount)}
                      </p>
                      <p className="text-muted-foreground">
                        {formatDate(pay.paidAt ?? pay.createdAt)} ·{" "}
                        {METHOD_LABEL[pay.method] ?? pay.method}
                      </p>
                    </div>
                    <StatusBadge status={pay.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground py-2">
                No payments recorded yet.
              </p>
            )}
            <p className="text-xs text-muted-foreground mt-3 pb-1">
              Paying premiums and making claims in the app is coming soon. Until
              then, please contact the DEBS team.
            </p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
