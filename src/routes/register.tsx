import React, { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/register")({
  component: RegisterPage,
});

function RegisterPage() {
  const { registerUser } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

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

    // The login page explains how the password is made
    navigate({ to: "/login", search: { registered: true } });
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between">
      <SiteHeader />

      <main className="mx-auto w-full max-w-md px-6 py-12">
        <div className="panel p-8 bg-card shadow-sm border-border">
          <div className="text-center">
            <span className="label-mono text-primary font-bold">CREATE AN ACCOUNT</span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Register for Hackathon
            </h1>
            <p className="mt-2 text-xs text-muted-foreground">
              Enter your details to create your participant account and access your portal.
            </p>
          </div>

          {error && (
            <div className="mt-4 rounded-sm bg-destructive/15 border border-destructive/30 px-4 py-2.5 text-xs font-semibold text-destructive">
              {error}
            </div>
          )}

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
              Your password is created for you: the first 4 letters of your name in capitals, the last
              4 digits of your mobile number and your 2-digit birth day. Example: BALA861131.
            </p>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-6 w-full rounded-sm bg-primary py-3 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-50"
            >
              {isSubmitting ? "Creating Account..." : "Create Account →"}
            </button>
          </form>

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
