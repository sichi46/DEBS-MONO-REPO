import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { formatMoney } from "@/lib/format";
import {
  useAdminClaims,
  useAdminStats,
  useMonthlyData,
  usePolicyDistribution,
} from "../hooks/useAdmin";

interface MonthlyRow {
  month: string;
  revenue: number;
  payouts: number;
  newPolicies?: number;
}
interface DistributionRow {
  type: string;
  count: number;
  percentage: number;
}
interface AttentionClaim {
  id?: string;
  claimId: string;
  userName?: string;
  policyType?: string;
  claimAmount?: string;
  status: string;
  dateSubmitted?: string;
}

function Kpi({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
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

function Panel({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <h2 className="font-semibold text-foreground">{title}</h2>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export function AnalyticsDashboard() {
  const { data: stats, isLoading: statsLoading } = useAdminStats();
  const { data: monthlyRaw } = useMonthlyData();
  const { data: distRaw } = usePolicyDistribution();
  const { data: pendingData } = useAdminClaims({ status: "pending", limit: 5 });

  const monthly: MonthlyRow[] = Array.isArray(monthlyRaw) ? monthlyRaw : [];
  const distribution: DistributionRow[] = Array.isArray(distRaw) ? distRaw : [];
  const attention: AttentionClaim[] = pendingData?.claims ?? [];
  const hasMoneyData = monthly.some((m) => m.revenue > 0 || m.payouts > 0);

  const v = (n: number | string | undefined) => (statsLoading ? "…" : (n ?? 0));

  return (
    <div className="max-w-6xl" data-testid="analytics-dashboard">
      <PageHeader
        title="Analytics"
        description="Live figures from the DEBS database."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <Kpi
          label="Total policies"
          value={v(stats?.totalPolicies)}
          hint={stats ? `${stats.activePolicies} active` : undefined}
        />
        <Kpi
          label="Customers"
          value={v(stats?.totalUsers)}
          hint={stats ? `${stats.activeUsers} active` : undefined}
        />
        <Kpi
          label="Open claims"
          value={v(stats?.pendingClaims)}
          hint={stats ? `${stats.totalClaims} in total` : undefined}
        />
        <Kpi
          label="Revenue (MTD)"
          value={statsLoading ? "…" : (stats?.monthlyRevenue ?? formatMoney(0))}
          hint={
            stats?.totalRevenue ? `${stats.totalRevenue} all time` : undefined
          }
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] mb-6 items-start">
        <Panel title="Premiums collected and claims paid, this year">
          {hasMoneyData ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthly}
                  margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#E2E8F0"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                    width={56}
                  />
                  <Tooltip formatter={(val) => formatMoney(Number(val))} />
                  <Bar
                    dataKey="revenue"
                    name="Premiums"
                    fill="#0057B7"
                    radius={[3, 3, 0, 0]}
                  />
                  <Bar
                    dataKey="payouts"
                    name="Claims paid"
                    fill="#0B1F3A"
                    radius={[3, 3, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No payments or claim payouts recorded this year yet.
            </p>
          )}
        </Panel>

        <Panel title="Policies by type">
          {distribution.length === 0 ? (
            <p className="text-sm text-muted-foreground">No policy data yet</p>
          ) : (
            <ul className="space-y-3">
              {distribution.map((d) => (
                <li key={d.type}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-foreground">{d.type}</span>
                    <span className="text-muted-foreground tabular-nums">
                      {d.count} · <span>{d.percentage}%</span>
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${d.percentage}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel
        title="Claims needing attention"
        action={
          <Link
            to="/admin/claims"
            className="text-sm font-semibold text-primary hover:underline"
          >
            All claims
          </Link>
        }
      >
        {attention.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No claims are waiting for review.
          </p>
        ) : (
          <ul className="-my-2">
            {attention.map((c) => (
              <li
                key={c.claimId}
                className="border-b border-border last:border-0"
              >
                <Link
                  to="/admin/claims"
                  className="flex items-center gap-4 py-3 hover:bg-muted/40 -mx-2 px-2 rounded-md"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">
                      {c.claimId}
                      {c.userName ? ` · ${c.userName}` : ""}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {[c.policyType, c.dateSubmitted]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  {c.claimAmount && (
                    <span className="text-sm font-semibold tabular-nums">
                      {c.claimAmount}
                    </span>
                  )}
                  <StatusBadge status={c.status} />
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
