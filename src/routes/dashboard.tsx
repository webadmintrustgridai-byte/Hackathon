import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { CountdownTimer } from "@/components/countdown-timer";
import { ProgressTracker } from "@/components/progress-tracker";
import { useAuth } from "@/lib/auth-context";
import { useEffect } from "react";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
});

function DashboardPage() {
  const { user, profile, team, submission, isDeadlinePassed } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate({ to: "/login" });
    }
  }, [user, navigate]);

  if (!user) return null;

  const profilePct = profile?.profile_completed ? 100 : profile?.full_name ? 75 : 25;
  const subStatus = submission?.status || "Not Started";

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl px-6 py-10">
        {/* Welcome Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-8">
          <div>
            <span className="label-mono text-primary font-bold">INTERNAPP – HACKATHON · PARTICIPANT DASHBOARD</span>
            <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl text-foreground">
              Welcome, {profile?.full_name || user.email}
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Hackathon: <span className="font-semibold text-foreground">CrowdLens – AI-Powered Crowd Intelligence & Public Safety Platform</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/profile"
              className="rounded-sm border border-border bg-surface px-4 py-2 text-xs font-semibold hover:bg-secondary"
            >
              Edit Profile
            </Link>
            <Link
              to={"/submit" as any}
              className="rounded-sm bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Submit Project →
            </Link>
          </div>
        </div>

        {/* Top Summary Cards */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {/* Card 1: Submission Deliverable Status */}
          <div className="panel p-6 bg-card border-border">
            <span className="label-mono text-primary font-bold">DELIVERABLE 1</span>
            <div className="mt-2 flex items-center justify-between">
              <h3 className="text-base font-bold text-foreground">Project Deliverables</h3>
              {submission?.submission_code && (
                <span className="font-mono text-xs text-muted-foreground">{submission.submission_code}</span>
              )}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {subStatus === "Submitted"
                ? `Submitted on ${new Date(submission?.last_updated_at || "").toLocaleDateString()}`
                : "Submit all required deliverables before deadline."}
            </p>
            <Link
              to="/submit"
              className="mt-4 inline-block text-xs font-semibold text-primary hover:underline"
            >
              {subStatus === "Submitted" ? "View Submitted Project →" : "Submit Hackathon Project →"}
            </Link>
          </div>

          {/* Card 2: Profile Status */}
          <div className="panel p-6 bg-card border-border">
            <span className="label-mono text-level-green font-bold">DELIVERABLE 2</span>
            <h3 className="mt-2 text-base font-bold text-foreground">Academic Profile</h3>
            <p className="mt-2 text-xs text-muted-foreground">
              {profile?.profile_completed ? "Profile completed 100%" : "Complete profile & upload video URL."}
            </p>
            <Link to="/profile" className="mt-4 inline-block text-xs font-semibold text-primary hover:underline">
              Edit Profile Details →
            </Link>
          </div>

          {/* Card 3: Team Status */}
          <div className="panel p-6 bg-card border-border">
            <span className="label-mono text-level-orange font-bold">DELIVERABLE 3</span>
            <div className="mt-2 flex items-center justify-between">
              <h3 className="text-base font-bold text-foreground">Team Details</h3>
              <span className="text-xs font-semibold text-primary">
                {team?.members?.length || 0}/2 Members
              </span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {team && (team.members?.length || 0) >= 2
                ? `Leader: ${team.members?.[0]?.full_name || "Team Leader"}`
                : "2-member team required for evaluation."}
            </p>
            <Link to="/team" className="mt-4 inline-block text-xs font-semibold text-primary hover:underline">
              {team ? "Manage Team Members →" : "Create or Join Team →"}
            </Link>
          </div>

          {/* Card 4: Academic & Hackathon Group Info */}
          <div className="panel p-6 bg-card border-border sm:col-span-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="label-mono text-primary font-bold">HACKATHON GROUP / TRACK</span>
                <h3 className="mt-1 text-lg font-bold text-foreground">
                  {team?.hackathon_group || profile?.hackathon_group || "Group A — Crowd Analytics & Density Vision"}
                </h3>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4 text-xs font-mono">
              <div>
                <span className="text-muted-foreground block text-[10px]">DEGREE / B.E.</span>
                <span className="font-semibold text-foreground">{profile?.degree || "Not Provided"}</span>
              </div>
              <div>
                <span className="text-muted-foreground block text-[10px]">BRANCH / DEPT</span>
                <span className="font-semibold text-foreground">{profile?.department || "Not Provided"}</span>
              </div>
              <div>
                <span className="text-muted-foreground block text-[10px]">ACADEMIC YEAR</span>
                <span className="font-semibold text-foreground">{profile?.current_year || "Not Provided"}</span>
              </div>
              <div>
                <span className="text-muted-foreground block text-[10px]">LOCATION</span>
                <span className="font-semibold text-foreground">
                  {profile?.city && profile?.state ? `${profile.city}, ${profile.state}` : (profile?.city || profile?.state || "Not Provided")}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Tracker & Countdown Row */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ProgressTracker />
          </div>

          <div>
            <CountdownTimer />
          </div>
        </div>

        {/* Action Callouts */}
        <div className="mt-10 panel p-8 bg-surface/50 border-border">
          <h2 className="text-xl font-bold text-foreground">Hackathon Instructions & Deliverables</h2>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Please ensure both team members complete their individual profile videos and academic details before final project submission.
            Submissions can be updated anytime before Thursday, September 3, 2026 at 11:59 PM IST.
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            <Link
              to={"/submit" as any}
              className="rounded-sm bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              {subStatus === "Submitted" ? "Edit Project Submission" : "Submit Project Deliverables"}
            </Link>
            <Link
              to="/hackathons/crowdlens"
              className="rounded-sm border border-border bg-background px-5 py-2.5 text-xs font-semibold text-foreground hover:bg-secondary"
            >
              Read Challenge Brief & Scoring Criteria
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
