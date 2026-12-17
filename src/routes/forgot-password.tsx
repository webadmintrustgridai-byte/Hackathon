import React, { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/forgot-password")({
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setConfirmation("");

    if (!email.trim() || !email.includes("@")) {
      setError("Enter a valid registered email address.");
      return;
    }

    setIsSubmitting(true);
    const res = await forgotPassword(email.trim());
    setIsSubmitting(false);

    if (!res.success) {
      setError(res.message || "Could not send password reset link.");
      return;
    }
    setConfirmation(
      res.message || "If an account uses this email address, a password reset link has been sent.",
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between">
      <SiteHeader />

      <main className="mx-auto w-full max-w-md px-6 py-16">
        <div className="panel p-8 bg-card shadow-sm">
          <div className="text-center">
            <span className="label-mono text-primary font-bold">PASSWORD RECOVERY</span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Forgot Password
            </h1>
            <p className="mt-2 text-xs text-muted-foreground">
              Enter your registered email address to receive a password reset link.
            </p>
          </div>

          {error && (
            <div className="mt-4 rounded-sm bg-destructive/15 border border-destructive/30 px-4 py-2.5 text-xs text-destructive">
              {error}
            </div>
          )}

          {confirmation ? (
            <div className="mt-6 space-y-4">
              <div className="rounded-sm bg-primary/10 border border-primary/30 px-4 py-3 text-xs text-foreground">
                {confirmation}
              </div>
              <Link
                to="/login"
                className="block w-full rounded-sm bg-primary py-3 text-center text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="label-mono mb-1.5 block text-foreground">
                  Registered Email Address
                </label>
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@college.edu"
                  className="w-full rounded-sm border border-input bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-sm bg-primary py-3 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-50"
              >
                {isSubmitting ? "Sending..." : "Send Reset Link"}
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-border pt-4 text-center text-xs text-muted-foreground">
            <Link to="/login" className="font-semibold text-primary hover:underline">
              Back to Login
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
