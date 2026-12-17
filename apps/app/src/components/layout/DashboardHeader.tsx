import { useLocation, useNavigate } from "react-router-dom";
import { useRecoilValue } from "recoil";
import {
  Search,
  LayoutDashboard,
  Shield,
  Package,
  FileText,
  CreditCard,
  X,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { userAtom } from "@/features/auth";
import { usePolicies } from "@/features/policies";

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/policies": "My policies",
  "/dashboard/browse": "Products",
  "/dashboard/claims": "Claims",
  "/dashboard/payments": "Payments",
  "/dashboard/settings": "Settings",
};

const NAV_SHORTCUTS = [
  { label: "Dashboard", path: "/dashboard", Icon: LayoutDashboard },
  { label: "My policies", path: "/dashboard/policies", Icon: Shield },
  { label: "Products", path: "/dashboard/browse", Icon: Package },
  { label: "Claims", path: "/dashboard/claims", Icon: FileText },
  { label: "Payments", path: "/dashboard/payments", Icon: CreditCard },
];

export function DashboardHeader() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useRecoilValue(userAtom);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { data: policiesData } = usePolicies();

  const policies = Array.isArray(policiesData) ? policiesData : [];

  const q = query.toLowerCase().trim();

  const matchedPages = q
    ? NAV_SHORTCUTS.filter((p) => p.label.toLowerCase().includes(q))
    : NAV_SHORTCUTS;

  const matchedPolicies =
    q.length >= 2
      ? policies
          .filter(
            (p) =>
              p.policyNumber.toLowerCase().includes(q) ||
              (p.policyType?.name ?? "").toLowerCase().includes(q),
          )
          .slice(0, 3)
      : [];

  const hasResults = matchedPages.length > 0 || matchedPolicies.length > 0;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = (path: string) => {
    navigate(path);
    setQuery("");
    setOpen(false);
  };

  const getPageTitle = () => {
    if (pageTitles[location.pathname]) return pageTitles[location.pathname];
    if (location.pathname.startsWith("/dashboard/policies/"))
      return "Policy details";
    if (location.pathname.startsWith("/dashboard/browse/")) return "Products";
    return "Dashboard";
  };

  return (
    <header className="hidden lg:flex h-14 items-center justify-between border-b border-border bg-card px-6 gap-4">
      <h1 className="text-base font-semibold text-foreground shrink-0">
        {getPageTitle()}
      </h1>

      {/* Search bar */}
      <div className="flex-1 max-w-sm relative" ref={containerRef}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            placeholder="Search…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setOpen(false);
                setQuery("");
              }
            }}
            className="w-full h-8 pl-9 pr-8 text-sm bg-muted/60 border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors placeholder:text-muted-foreground"
          />
          {query && (
            <button
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              onClick={() => {
                setQuery("");
                setOpen(false);
              }}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Dropdown */}
        {open && (
          <div className="absolute top-full left-0 right-0 mt-1 z-50 bg-card border border-border rounded-lg shadow-lg overflow-hidden py-1">
            {!hasResults && (
              <p className="text-sm text-muted-foreground px-4 py-3">
                No results for &ldquo;{query}&rdquo;
              </p>
            )}

            {matchedPages.length > 0 && (
              <>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground px-4 pt-2 pb-1">
                  Pages
                </p>
                {matchedPages.map((page) => (
                  <button
                    key={page.path}
                    onClick={() => handleSelect(page.path)}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors text-left"
                  >
                    <page.Icon className="h-4 w-4 text-muted-foreground shrink-0" />
                    {page.label}
                  </button>
                ))}
              </>
            )}

            {matchedPolicies.length > 0 && (
              <>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground px-4 pt-2 pb-1">
                  Policies
                </p>
                {matchedPolicies.map((policy) => (
                  <button
                    key={policy.id}
                    onClick={() =>
                      handleSelect(`/dashboard/policies/${policy.id}`)
                    }
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors text-left"
                  >
                    <Shield className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="font-medium">{policy.policyNumber}</span>
                    {policy.policyType?.name && (
                      <span className="text-muted-foreground text-xs">
                        {policy.policyType.name}
                      </span>
                    )}
                  </button>
                ))}
              </>
            )}

            <div className="border-t border-border mt-1 px-4 py-1.5">
              <p className="text-[11px] text-muted-foreground">
                Press{" "}
                <kbd className="px-1 py-0.5 bg-muted rounded text-[10px] font-mono">
                  Esc
                </kbd>{" "}
                to close
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1">
        <div className="h-7 w-7 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold">
          {(user?.name ?? "U")
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2)}
        </div>
        <span className="text-sm font-medium text-foreground ml-1.5">
          {user?.name?.split(" ")[0] ?? "User"}
        </span>
      </div>
    </header>
  );
}
