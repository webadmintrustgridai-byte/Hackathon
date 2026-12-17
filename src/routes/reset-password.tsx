import React, { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/reset-password")({
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { resetPassword } = useAuth();
  const [accessToken, setAccessToken] = useState("");
  const [checked, setChecked] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const token = params.get("access_token");
    if (params.get("type") === "recovery" && token) {
      setAccessToken(token);
      window.history.replaceState(window.history.state, "", window.location.pathname);
    }
    setChecked(true);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Password and confirm password do not match.");
      return;
    }
    setIsSubmitting(true);
    const res = await resetPassword(accessToken, password);
    setIsSubmitting(false);
    if (!res.success) {
      setError(res.message || "Could not update password.");
      return;
    }
    setDone(true);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between">
      <SiteHeader />

      <main className="mx-auto w-full max-w-md px-6 py-16">
        <div className="panel p-8 bg-card shadow-sm">
          <div className="text-center">
            <span className="label-mono text-primary font-bold">PASSWORD RECOVERY</span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Set a New Password
            </h1>
          </div>

          {error && (
            <div className="mt-4 rounded-sm bg-destructive/15 border border-destructive/30 px-4 py-2.5 text-xs text-destructive">
              {error}
            </div>
          )}

          {done ? (
            <div className="mt-6 space-y-4">
              <div className="rounded-sm bg-primary/10 border border-primary/30 px-4 py-3 text-xs text-foreground">
                Your password has been changed. You can now log in across all four applications.
              </div>
              <Link
                to="/login"
                className="block w-full rounded-sm bg-primary py-3 text-center text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Login
              </Link>
            </div>
          ) : checked && !accessToken ? (
            <div className="mt-6 space-y-4 text-center text-xs text-muted-foreground">
              <p>This reset link is invalid or expired. Please request a new reset link.</p>
              <Link to="/forgot-password" className="font-semibold text-primary hover:underline">
                Request a new link
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="label-mono mb-1.5 block text-foreground">New Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full rounded-sm border border-input bg-background px-3.5 py-2 pr-10 text-sm text-foreground focus:border-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="label-mono mb-1.5 block text-foreground">
                  Confirm Password
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full rounded-sm border border-input bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-sm bg-primary py-3 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-50"
              >
                {isSubmitting ? "Updating..." : "Update Password"}
              </button>
            </form>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
