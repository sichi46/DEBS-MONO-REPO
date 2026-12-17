import { Link } from "react-router-dom";
import { useRecoilValue } from "recoil";
import {
  ChevronRight,
  CreditCard,
  FileText,
  LifeBuoy,
  Shield,
} from "lucide-react";
import { userAtom } from "@/features/auth";
import { usePolicies } from "@/features/policies";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/common/States";
import { formatMoney } from "@/lib/format";

function SummaryCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-2xl font-semibold text-foreground mt-1 tabular-nums">
        {value}
      </p>
      {hint && <p className="text-xs text-muted-foreground mt-1">{hint}</p>}
    </div>
  );
}

export function DashboardOverview() {
  const user = useRecoilValue(userAtom);
  const { data, isLoading, error, refetch } = usePolicies();
  const policies = Array.isArray(data) ? data : [];
  const active = policies.filter((p) => p.status === "ACTIVE");
  const totalCover = active.reduce(
    (sum, p) => sum + Number(p.coverageAmount || 0),
    0,
  );
  const totalPremiums = active.reduce(
    (sum, p) => sum + Number(p.premiumAmount || 0),
    0,
  );
  const firstName = user?.name?.split(" ")[0];

  return (
    <div data-testid="dashboard-overview">
      <PageHeader
        title={firstName ? `Welcome, ${firstName}` : "Welcome"}
        description="An overview of your cover with DEBS."
      />

      {error ? (
        <div data-testid="dashboard-error">
          <ErrorState onRetry={() => refetch()} />
        </div>
      ) : isLoading ? (
        <div data-testid="dashboard-loading">
          <LoadingState rows={3} />
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3 mb-6">
            <SummaryCard
              label="Active policies"
              value={String(active.length)}
              hint={`${policies.length} in total`}
            />
            <SummaryCard
              label="Total active cover"
              value={formatMoney(totalCover)}
            />
            <SummaryCard
              label="Premiums on active policies"
              value={formatMoney(totalPremiums)}
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start">
            <section
              className="rounded-xl border border-border bg-card"
              data-testid="policy-list"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                <h2 className="font-semibold text-foreground">My policies</h2>
                {policies.length > 0 && (
                  <Link
                    to="/dashboard/policies"
                    className="text-sm font-semibold text-primary hover:underline"
                  >
                    View all
                  </Link>
                )}
              </div>
              {policies.length === 0 ? (
                <div className="p-5">
                  <EmptyState
                    icon={Shield}
                    title="You don't have any policies yet"
                    description="When a policy is set up for you, it will appear here."
                  />
                </div>
              ) : (
                <ul>
                  {policies.slice(0, 5).map((p) => (
                    <li
                      key={p.id}
                      className="border-b border-border last:border-0"
                    >
                      <Link
                        to={`/dashboard/policies/${p.id}`}
                        className="flex items-center gap-4 px-5 py-4 hover:bg-muted/40 transition-colors"
                      >
                        <div className="h-10 w-10 rounded-lg bg-primary-tint flex items-center justify-center shrink-0">
                          <Shield className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-foreground truncate">
                            {p.policyType?.name ?? "Policy"}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {p.policyNumber} · Cover{" "}
                            {formatMoney(p.coverageAmount)}
                          </p>
                        </div>
                        <div className="hidden sm:block text-right shrink-0">
                          <p className="text-sm font-semibold text-foreground tabular-nums">
                            {formatMoney(p.premiumAmount)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Premium
                          </p>
                        </div>
                        <StatusBadge status={p.status} />
                        <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <aside className="grid gap-6">
              <section
                className="rounded-xl border border-border bg-card p-5"
                data-testid="coming-soon-note"
              >
                <h2 className="font-semibold text-foreground">
                  Payments and claims
                </h2>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                  Paying premiums and making claims in the app is coming soon.
                  Until then, please contact the DEBS team to pay a premium or
                  make a claim.
                </p>
                <div className="grid gap-2 mt-4 text-sm">
                  <span className="inline-flex items-center gap-2 text-muted-foreground">
                    <CreditCard className="h-4 w-4" /> Online payments: coming
                    soon
                  </span>
                  <span className="inline-flex items-center gap-2 text-muted-foreground">
                    <FileText className="h-4 w-4" /> Online claims: coming soon
                  </span>
                </div>
              </section>
              <section className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-center gap-2">
                  <LifeBuoy className="h-4 w-4 text-primary" />
                  <h2 className="font-semibold text-foreground">Need help?</h2>
                </div>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                  Questions about your cover or beneficiaries? Contact the DEBS
                  team.
                </p>
                <Link
                  to="/dashboard/settings"
                  className="inline-block mt-3 text-sm font-semibold text-primary hover:underline"
                >
                  Update your details
                </Link>
              </section>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
