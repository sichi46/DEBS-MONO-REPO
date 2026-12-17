import { useLocation } from "react-router-dom";
import { useRecoilValue } from "recoil";
import { userAtom } from "@/features/auth";

const pageTitles: Record<string, string> = {
  "/admin": "Analytics",
  "/admin/users": "Users",
  "/admin/policies": "Policies",
  "/admin/claims": "Claims",
  "/admin/payments": "Payments",
  "/admin/settings": "Settings",
};

export function AdminHeader() {
  const location = useLocation();
  const user = useRecoilValue(userAtom);

  const getPageTitle = () => {
    if (pageTitles[location.pathname]) return pageTitles[location.pathname];
    if (location.pathname.startsWith("/admin/users/")) return "User details";
    if (location.pathname.startsWith("/admin/policies/"))
      return "Policy details";
    if (location.pathname.startsWith("/admin/claims/")) return "Claim details";
    return "Analytics";
  };

  return (
    <header className="hidden lg:flex h-14 items-center justify-between border-b border-border bg-card px-6 gap-4">
      <h1 className="text-base font-semibold text-foreground shrink-0">
        {getPageTitle()}
      </h1>

      {/* Actions */}
      <div className="flex items-center gap-1">
        <div className="ml-auto h-7 w-7 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold">
          {(user?.name ?? "AD")
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2)}
        </div>
        <span className="text-sm font-medium text-foreground ml-1.5">
          {user?.name?.split(" ")[0] ?? "Admin"}
        </span>
      </div>
    </header>
  );
}
