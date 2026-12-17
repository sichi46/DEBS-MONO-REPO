import { useState, type FormEvent } from "react";
import { useRecoilState, useSetRecoilState } from "recoil";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { KeyRound, LogOut, UserCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";
import { formatDate } from "@/lib/format";
import { authApi } from "@/features/auth/api";
import {
  userAtom,
  accessTokenAtom,
  refreshTokenAtom,
  isAuthenticatedAtom,
} from "@/features/auth/state/atoms";

const input =
  "w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary disabled:bg-muted/50 disabled:text-muted-foreground";

function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-foreground mb-1.5">
        {label}
      </span>
      {children}
      {hint && (
        <span className="block text-xs text-muted-foreground mt-1">{hint}</span>
      )}
    </label>
  );
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof UserCircle;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-border bg-card">
      <div className="flex items-center gap-2 px-5 py-4 border-b border-border">
        <Icon className="h-4 w-4 text-primary" />
        <h2 className="font-semibold text-foreground">{title}</h2>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function passwordProblem(pw: string): string | null {
  if (pw.length < 8) return "Use at least 8 characters.";
  if (!/[A-Z]/.test(pw)) return "Include at least one capital letter.";
  if (!/[a-z]/.test(pw)) return "Include at least one lowercase letter.";
  if (!/[0-9]/.test(pw)) return "Include at least one number.";
  return null;
}

export function SettingsPage() {
  const [user, setUser] = useRecoilState(userAtom);
  const setAccessToken = useSetRecoilState(accessTokenAtom);
  const setRefreshToken = useSetRecoilState(refreshTokenAtom);
  const setIsAuthenticated = useSetRecoilState(isAuthenticatedAtom);
  const navigate = useNavigate();

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  async function saveProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim();
    if (name.length < 2) {
      toast.error("Please enter your full name.");
      return;
    }
    setSavingProfile(true);
    try {
      const res = await authApi.updateProfile({
        name,
        phone: String(f.get("phone") ?? "").trim(),
        address: String(f.get("address") ?? "").trim(),
      });
      if (res.data?.user) setUser(res.data.user);
      toast.success("Your details have been saved.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "We couldn't save your details.",
      );
    } finally {
      setSavingProfile(false);
    }
  }

  async function changePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const current = String(f.get("currentPassword") ?? "");
    const next = String(f.get("newPassword") ?? "");
    const confirm = String(f.get("confirmPassword") ?? "");
    const problem = passwordProblem(next);
    if (problem) return setPasswordError(problem);
    if (next !== confirm)
      return setPasswordError("The new passwords don't match.");
    setPasswordError("");
    setSavingPassword(true);
    try {
      await authApi.changePassword(current, next);
      form.reset();
      toast.success("Your password has been changed.");
    } catch (err) {
      setPasswordError(
        err instanceof Error
          ? err.message
          : "We couldn't change your password.",
      );
    } finally {
      setSavingPassword(false);
    }
  }

  function logOut() {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
    setIsAuthenticated(false);
    navigate("/login");
  }

  return (
    <div className="max-w-3xl" data-testid="settings-page">
      <PageHeader
        title="Settings"
        description={
          user?.createdAt
            ? `Member since ${formatDate(user.createdAt)}`
            : undefined
        }
      />

      <div className="grid gap-6">
        <Section icon={UserCircle} title="Your details">
          <form
            onSubmit={saveProfile}
            className="grid gap-4 sm:grid-cols-2"
            key={user?.id}
          >
            <Field label="Full name">
              <input
                name="name"
                defaultValue={user?.name ?? ""}
                className={input}
                autoComplete="name"
                required
              />
            </Field>
            <Field
              label="Email"
              hint="Contact the DEBS team to change your email."
            >
              <input
                value={user?.email ?? ""}
                disabled
                className={input}
                readOnly
              />
            </Field>
            <Field label="Phone">
              <input
                name="phone"
                type="tel"
                defaultValue={user?.phone ?? ""}
                className={input}
                autoComplete="tel"
                placeholder="+260 ..."
              />
            </Field>
            <Field label="Address">
              <input
                name="address"
                defaultValue={user?.address ?? ""}
                className={input}
                autoComplete="street-address"
              />
            </Field>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={savingProfile}>
                {savingProfile ? "Saving..." : "Save details"}
              </Button>
            </div>
          </form>
        </Section>

        <Section icon={KeyRound} title="Change password">
          <form onSubmit={changePassword} className="grid gap-4 max-w-sm">
            <Field label="Current password">
              <input
                name="currentPassword"
                type="password"
                className={input}
                autoComplete="current-password"
                required
              />
            </Field>
            <Field
              label="New password"
              hint="At least 8 characters, with a capital letter, a lowercase letter and a number."
            >
              <input
                name="newPassword"
                type="password"
                className={input}
                autoComplete="new-password"
                required
              />
            </Field>
            <Field label="Confirm new password">
              <input
                name="confirmPassword"
                type="password"
                className={input}
                autoComplete="new-password"
                required
              />
            </Field>
            {passwordError && (
              <p className="text-sm text-destructive" role="alert">
                {passwordError}
              </p>
            )}
            <div>
              <Button type="submit" disabled={savingPassword}>
                {savingPassword ? "Changing..." : "Change password"}
              </Button>
            </div>
          </form>
        </Section>

        <div className="flex items-center justify-between rounded-xl border border-border bg-card px-5 py-4">
          <p className="text-sm text-muted-foreground">
            Need help? Contact the DEBS team.
          </p>
          <Button
            variant="outline"
            onClick={logOut}
            className="text-destructive"
          >
            <LogOut className="h-4 w-4 mr-2" /> Log out
          </Button>
        </div>
      </div>
    </div>
  );
}
