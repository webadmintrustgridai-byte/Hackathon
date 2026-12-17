import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>): { registered?: boolean } =>
    search["registered"] === true ? { registered: true } : {},
  component: LoginPage,
});

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { registered } = Route.useSearch();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [codeRequested, setCodeRequested] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter your registered email address and password.");
      return;
    }

    setIsSubmitting(true);
    const result = await login(email, password, codeRequested ? code : undefined);
    setIsSubmitting(false);

    if (!result.success) {
      if (result.step) {
        setCode("");
        setCodeRequested(true);
      }
      if (result.restart) setCodeRequested(false);
      setError(result.message || "Invalid credentials.");
      return;
    }

    navigate({ to: result.isAdmin ? "/admin" : "/dashboard" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between">
      <SiteHeader />

      <main className="mx-auto w-full max-w-md px-6 py-16">
        <div className="panel p-8 bg-card shadow-sm">
          <div className="text-center">
            <span className="label-mono text-primary font-bold">TRUSTGRID.AI PORTAL</span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Hackathon Participant Login
            </h1>
            <p className="mt-2 text-xs text-muted-foreground">
              Sign in with your common credentials to manage your profile, team, and deliverables.
            </p>
          </div>

          {registered && (
            <div className="mt-4 rounded-sm bg-primary/10 border border-primary/30 px-4 py-2.5 text-xs text-foreground">
              Use your registered email address and generated password to log in.
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-sm bg-destructive/15 border border-destructive/30 px-4 py-2.5 text-xs text-destructive">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label-mono mb-1.5 block text-foreground">
                Registered Email Address
              </label>
              <input
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                className="w-full rounded-sm border border-input bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="label-mono mb-1.5 block text-foreground">Password</label>
                <Link to="/forgot-password" className="text-[11px] font-semibold text-primary hover:underline">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  autoComplete="current-password"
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

            {codeRequested && (
              <div>
                <label className="label-mono mb-1.5 block text-foreground">Verification Code</label>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                  autoFocus
                  maxLength={10}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter the verification code"
                  className="w-full rounded-sm border border-input bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-6 w-full rounded-sm bg-primary py-3 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-50"
            >
              {isSubmitting ? "Signing in..." : "Login"}
            </button>
          </form>

          <div className="mt-6 flex flex-col gap-2 border-t border-border pt-6 text-center text-xs text-muted-foreground">
            <span>Don't have an account yet?</span>
            <Link
              to="/register"
              className="rounded-sm border border-border bg-surface px-4 py-2 font-semibold text-foreground hover:bg-secondary"
            >
              Sign Up (Create Account)
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
