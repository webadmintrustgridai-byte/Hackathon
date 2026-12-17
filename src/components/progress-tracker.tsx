import { useAuth } from "@/lib/auth-context";

export function ProgressTracker({ className = "" }: { className?: string }) {
  const { user, profile, team, submission } = useAuth();

  const steps = [
    { label: "Account Created", done: Boolean(user) },
    { label: "Participant Profile", done: Boolean(profile?.profile_completed) },
    { label: "Team Details", done: Boolean(team && team.members.length >= 2) },
    { label: "GitHub Repository", done: Boolean(submission?.github_url) },
    { label: "Live Website", done: Boolean(submission?.website_url) },
    { label: "Presentation Video", done: Boolean(submission?.presentation_video_url) },
    { label: "Demo Video", done: Boolean(submission?.demo_video_url) },
    { label: "Video Profiles", done: Boolean(submission?.member1_video_profile_url) },
    { label: "Final Submission", done: submission?.status === "Submitted" }
  ];

  const completedCount = steps.filter((s) => s.done).length;
  const percentage = Math.round((completedCount / steps.length) * 100);

  return (
    <div className={`panel p-6 bg-card border-border ${className}`}>
      <div className="flex items-center justify-between">
        <div>
          <span className="label-mono text-primary">STATUS TRACKER</span>
          <h3 className="text-lg font-semibold text-foreground">Hackathon Submission Progress</h3>
        </div>
        <span className="font-mono text-2xl font-bold text-primary">{percentage}%</span>
      </div>

      {/* Progress Bar */}
      <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full bg-primary transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Steps List */}
      <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3 text-xs font-mono">
        {steps.map((step, idx) => (
          <div
            key={idx}
            className={`flex items-center gap-2 rounded-sm border px-3 py-2 ${
              step.done
                ? "border-primary/40 bg-primary/10 text-foreground"
                : "border-border/60 bg-surface/50 text-muted-foreground"
            }`}
          >
            <span className={step.done ? "text-primary font-bold" : "text-muted-foreground"}>
              {step.done ? "✓" : "○"}
            </span>
            <span className="truncate">{step.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
