import { Loader2, Shield } from "lucide-react";

/** Shown while a saved login is being checked, so no protected page flashes first. */
export function AuthLoading() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background"
      role="status"
      aria-live="polite"
    >
      <div className="h-11 w-11 rounded-xl bg-primary flex items-center justify-center">
        <Shield className="h-6 w-6 text-primary-foreground" />
      </div>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading your account...
      </div>
    </div>
  );
}
