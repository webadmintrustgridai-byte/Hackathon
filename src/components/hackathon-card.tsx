import { Link } from "@tanstack/react-router";
import { getLevels } from "@/lib/hackathons/data";
import { STATUS_LABELS, STATUS_STYLES } from "@/lib/hackathons/status-styles";
import type { Hackathon } from "@/lib/hackathons/types";

// Known hackathon detail routes. Extend this map when a new hackathon page ships.
export const HACKATHON_ROUTES: Record<string, string> = {
  crowdlens: "/hackathons/crowdlens",
  "construction-tech-2026": "/hackathons/construction-tech-2026",
};

export function HackathonCard({ hackathon }: { hackathon: Hackathon }) {
  const trackCount = hackathon.tracks.length;
  const viewRoute = HACKATHON_ROUTES[hackathon.slug];
  const canView = !hackathon.comingSoon && Boolean(viewRoute);
  const canRegister = hackathon.registrationStatus === "OPEN" && !hackathon.comingSoon;
  const level = hackathon.levelId ? getLevels().find((l) => l.id === hackathon.levelId) : undefined;

  return (
    <div className="group panel flex flex-col overflow-hidden transition-all duration-300 hover:border-primary/60 hover:shadow-xl hover:shadow-primary/5">
      {/* Visual Image Header */}
      {hackathon.heroImage && (
        <div className="relative h-48 w-full overflow-hidden border-b border-border bg-surface">
          <img
            src={hackathon.heroImage}
            alt={hackathon.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/40 to-transparent" />
          
          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
            <span className={`label-mono rounded-sm border px-2.5 py-0.5 text-xs font-bold backdrop-blur-md ${STATUS_STYLES[hackathon.status]}`}>
              {STATUS_LABELS[hackathon.status]}
            </span>
            <span className="label-mono rounded-sm border border-white/20 bg-black/60 px-2.5 py-0.5 text-xs text-white backdrop-blur-md">
              {hackathon.industry}
            </span>
          </div>

          {hackathon.maxScore > 0 && (
            <div className="absolute top-3 right-3">
              <span className="label-mono rounded-sm border border-primary/40 bg-black/70 px-2 py-0.5 text-xs font-bold text-primary backdrop-blur-md">
                {hackathon.maxScore} Marks
              </span>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col p-6">
        {!hackathon.heroImage && (
          <div className="flex flex-wrap items-center gap-2">
            <span className={`label-mono rounded-sm border px-2.5 py-1 font-bold ${STATUS_STYLES[hackathon.status]}`}>
              {STATUS_LABELS[hackathon.status]}
            </span>
            <span className="label-mono rounded-sm border border-border px-2.5 py-1 text-foreground">
              {hackathon.industry}
            </span>
            {level && (
              <span className="label-mono rounded-sm border border-border px-2.5 py-1 text-muted-foreground">
                {level.name}
              </span>
            )}
          </div>
        )}

        <h2 className="text-2xl font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
          {hackathon.title}
        </h2>
        <p className="mt-1 text-sm font-medium text-primary">{hackathon.tagline}</p>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{hackathon.description}</p>

        {!hackathon.comingSoon && (
          <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-4">
            {[
              ["Duration", hackathon.duration],
              ["Team Size", hackathon.teamSize],
              ["Tracks", trackCount > 0 ? String(trackCount) : "—"],
              ["Max Score", String(hackathon.maxScore)],
            ].map(([k, v]) => (
              <div key={k} className="bg-surface px-3 py-2.5">
                <p className="label-mono">{k}</p>
                <p className="mt-1 font-mono text-sm text-foreground">{v}</p>
              </div>
            ))}
          </div>
        )}

        {hackathon.technologyFocus.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {hackathon.technologyFocus.map((tech) => (
              <span key={tech} className="label-mono rounded-sm border border-border/70 bg-background/50 px-2 py-0.5 text-xs text-muted-foreground">
                {tech}
              </span>
            ))}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
          {canView ? (
            <a
              href={viewRoute}
              className="inline-flex items-center gap-2 rounded-sm bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:translate-x-0.5"
            >
              View Hackathon →
            </a>
          ) : (
            <span className="label-mono rounded-sm border border-dashed border-border px-4 py-2 text-xs text-muted-foreground">
              Challenge Brief Coming Soon
            </span>
          )}

          {canRegister && (
            <Link
              to="/register"
              className="rounded-sm border border-primary/50 bg-primary/10 px-5 py-2.5 text-sm font-semibold text-primary transition-all hover:bg-primary/20"
            >
              Register Now
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
