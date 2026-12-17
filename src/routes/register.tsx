import React, { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Check, CheckCircle2, Copy, Eye, EyeOff } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/register")({
  component: RegisterPage,
});

type CreatedCredentials = {
  email: string;
  password: string;
  message: string;
};

function RegisterPage() {
  const { registerUser, verifySignup, resendSignupCode } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [step, setStep] = useState<"form" | "verify" | "credentials">("form");
  const [verifyEmail, setVerifyEmail] = useState("");
  const [code, setCode] = useState("");
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [createdCredentials, setCreatedCredentials] = useState<CreatedCredentials | null>(null);
  const [showGeneratedPassword, setShowGeneratedPassword] = useState(false);
  const [copiedPassword, setCopiedPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");

    if (!fullName.trim() || !email.trim() || !mobile.trim() || !dateOfBirth) {
      setError("Please fill out all required fields.");
      return;
    }

    setIsSubmitting(true);
    const result = await registerUser({ fullName, email, mobileNumber: mobile, dateOfBirth });
    setIsSubmitting(false);

    if (!result.success) {
      setError(result.message || "Registration failed.");
      return;
    }

    if (result.step === "signup_email_code") {
      setVerifyEmail(result.email || email.trim().toLowerCase());
      setCode("");
      setInfo(result.message || "Enter the verification code sent to your email address.");
      setStep("verify");
      return;
    }

    navigate({ to: "/login", search: { registered: true } });
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");

    if (!/^\d{6,10}$/.test(code.trim())) {
      setError("Enter the verification code using digits only.");
      return;
    }

    setIsSubmitting(true);
    const res = await verifySignup(code.trim());
    setIsSubmitting(false);

    if (!res.success || !res.generatedPassword || !res.email) {
      if (res.restart) setStep("form");
      setError(res.message || "Verification failed.");
      return;
    }

    setCreatedCredentials({
      email: res.email,
      password: res.generatedPassword,
      message: res.message || "Use these credentials to log in to all four applications.",
    });
    setShowGeneratedPassword(false);
    setCopiedPassword(false);
    setCode("");
    setStep("credentials");
  };

  const handleResend = async () => {
    setError("");
    setInfo("");
    setIsSubmitting(true);
    const res = await resendSignupCode();
    setIsSubmitting(false);
    if (!res.success) {
      if (res.restart) setStep("form");
      setError(res.message || "Could not resend verification code.");
      return;
    }
    setInfo(res.message || "A new verification code was sent to your registered email address.");
  };

  const handleCopyPassword = async () => {
    if (!createdCredentials?.password) return;
    try {
      await navigator.clipboard.writeText(createdCredentials.password);
      setCopiedPassword(true);
      window.setTimeout(() => setCopiedPassword(false), 2000);
    } catch {
      setError("Could not copy password automatically. Please copy it manually.");
    }
  };

  const handleGoToLogin = () => {
    setCreatedCredentials(null);
    setShowGeneratedPassword(false);
    setCopiedPassword(false);
    setStep("form");
    navigate({ to: "/login" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between">
      <SiteHeader />

      <main className="mx-auto w-full max-w-md px-6 py-12">
        <div className="panel p-8 bg-card shadow-sm border-border">
          <div className="text-center">
            <span className="label-mono text-primary font-bold">CREATE AN ACCOUNT</span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {step === "verify"
                ? "Verify Email Ownership"
                : step === "credentials"
                  ? "Account Created"
                  : "Register for Hackathon"}
            </h1>
            <p className="mt-2 text-xs text-muted-foreground">
              {step === "verify"
                ? `Enter the verification code sent to ${verifyEmail}.`
                : step === "credentials"
                  ? "Your email has been verified and your common account is active."
                  : "Enter your details to create one common account across all TRUSTGRID.AI portals."}
            </p>
          </div>

          {error && (
            <div className="mt-4 rounded-sm bg-destructive/15 border border-destructive/30 px-4 py-2.5 text-xs font-semibold text-destructive">
              {error}
            </div>
          )}

          {info && !error && (
            <div className="mt-4 rounded-sm bg-primary/10 border border-primary/30 px-4 py-2.5 text-xs font-medium text-foreground">
              {info}
            </div>
          )}

          {step === "credentials" && createdCredentials ? (
            <div className="mt-6 space-y-4">
              <div className="rounded-sm border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-foreground">
                <div className="flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{createdCredentials.message}</span>
                </div>
              </div>

              <div className="space-y-3 rounded-sm border border-border bg-background p-4">
                <div>
                  <span className="label-mono block text-muted-foreground">
                    Registered Email Address
                  </span>
                  <p className="mt-1 break-all font-mono text-sm font-semibold text-foreground">
                    {createdCredentials.email}
                  </p>
                </div>

                <div>
                  <span className="label-mono block text-muted-foreground">
                    Generated Password
                  </span>
                  <div className="mt-1 flex items-center justify-between gap-2 rounded-sm border border-input bg-card px-3 py-2">
                    <span className="font-mono text-sm font-bold tracking-wider text-foreground">
                      {showGeneratedPassword
                        ? createdCredentials.password
                        : "•".repeat(createdCredentials.password.length)}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setShowGeneratedPassword((prev) => !prev)}
                        aria-label={showGeneratedPassword ? "Hide password" : "Show password"}
                        aria-pressed={showGeneratedPassword}
                        className="p-1.5 text-muted-foreground hover:text-foreground"
                      >
                        {showGeneratedPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCopyPassword()}
                        className="inline-flex items-center gap-1 rounded-sm border border-border px-2.5 py-1 text-xs font-semibold text-foreground hover:bg-secondary"
                      >
                        {copiedPassword ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy password
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <p className="mt-1.5 text-[11px] text-muted-foreground">
                    Save this password now. It is displayed only once during account creation.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoToLogin}
                className="w-full rounded-sm bg-primary py-3 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90"
              >
                Login
              </button>
            </div>
          ) : step === "verify" ? (
            <form onSubmit={handleVerify} className="mt-6 space-y-4">
              <div>
                <label className="label-mono mb-1.5 block text-foreground">
                  Email Verification Code *
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                  autoFocus
                  maxLength={10}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter 6-digit code"
                  className="w-full rounded-sm border border-input bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-4 w-full rounded-sm bg-primary py-3 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-50"
              >
                {isSubmitting ? "Verifying..." : "Verify Email & Continue"}
              </button>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => void handleResend()}
                  className="font-semibold text-primary hover:underline disabled:opacity-50"
                >
                  Resend verification code
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setStep("form");
                    setError("");
                    setInfo("");
                  }}
                  className="text-muted-foreground hover:underline"
                >
                  Back to signup
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="label-mono mb-1.5 block text-foreground">
                  Full Name *
                </label>
                <input
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={100}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-sm border border-input bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1.5 block text-foreground">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@college.edu"
                  className="w-full rounded-sm border border-input bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1.5 block text-foreground">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-sm border border-input bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1.5 block text-foreground">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  autoComplete="bday"
                  required
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="w-full rounded-sm border border-input bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <p className="text-xs text-muted-foreground">
                Your password is generated automatically on the server: first 4 letters of your
                name in uppercase + last 4 digits of your mobile number + two-digit birth day.
              </p>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-6 w-full rounded-sm bg-primary py-3 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-50"
              >
                {isSubmitting ? "Creating Account..." : "Create Account →"}
              </button>
            </form>
          )}

          <div className="mt-6 flex flex-col gap-2 border-t border-border pt-6 text-center text-xs text-muted-foreground">
            <span>Already have an account?</span>
            <Link
              to="/login"
              className="rounded-sm border border-border bg-surface px-4 py-2 font-semibold text-foreground hover:bg-secondary"
            >
              Log in to Your Account
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
