import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { HackathonCountdown } from "@/components/hackathon-countdown";
import { getHackathonBySlug, getNextMilestone } from "@/lib/hackathons/data";
import { STATUS_LABELS, STATUS_STYLES } from "@/lib/hackathons/status-styles";

export const Route = createFileRoute("/hackathons/construction-tech-2026/")({
  head: () => ({
    meta: [
      { title: "CONSTRTECH HACKATHON 2026 — Phone-Only Construction Tech | TRUSTGRID.AI" },
      {
        name: "description",
        content:
          "CONSTRTECH 2026: 10 phone-only construction technology tracks. 2-member teams, 1 Android phone, 3 days, 200 marks per track.",
      },
      { property: "og:title", content: "CONSTRTECH HACKATHON 2026 — Phone-Only Edition" },
      {
        property: "og:description",
        content: "10 tracks. 1 Android phone. No drones, no external sensors. Real-world field trials required.",
      },
    ],
  }),
  component: ConstructionTechPage,
});

function ConstructionTechPage() {
  const hackathon = getHackathonBySlug("construction-tech-2026");
  if (!hackathon) return null;
  const nextMilestone = hackathon.schedule ? getNextMilestone(hackathon.schedule) : null;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <div className="border-b border-border bg-surface/40">
        <div className="mx-auto max-w-6xl px-6 py-10">
          <Link to="/hackathons" className="label-mono hover:text-foreground">
            ← All hackathons
          </Link>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className={`label-mono rounded-sm border px-2.5 py-1 font-bold ${STATUS_STYLES[hackathon.status]}`}>
              {STATUS_LABELS[hackathon.status]}
            </span>
            <span className="label-mono rounded-sm border border-border px-2.5 py-1 text-foreground">
              {hackathon.industry}
            </span>
          </div>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl">{hackathon.title}</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{hackathon.tagline}</p>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">{hackathon.description}</p>

          <div className="mt-8 relative overflow-hidden rounded-md border border-border bg-surface shadow-2xl">
            <div className="relative h-64 sm:h-80 w-full overflow-hidden">
              <img
                src="/images/constrtech.jpg"
                alt="CONSTRTECH 2026 Phone-Only AR Smart Engineering"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
              
              <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                <span className="label-mono rounded-sm border border-amber-500/40 bg-black/70 px-2.5 py-1 text-xs font-bold text-amber-400 backdrop-blur-md">
                  ● ARCore & CameraX Enabled
                </span>
                <span className="label-mono rounded-sm border border-white/20 bg-black/70 px-2.5 py-1 text-xs text-white backdrop-blur-md">
                  10 Specialization Tracks
                </span>
              </div>

              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="label-mono text-xs text-amber-400 font-bold">SMARTPHONE-ONLY INNOVATION</p>
                  <p className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                    Structural Diagnostics, Worker Safety & Digital Twins
                  </p>
                </div>
                <div className="hidden sm:flex items-center gap-2">
                  <span className="label-mono rounded-sm border border-primary/40 bg-primary/20 px-3 py-1.5 text-xs font-bold text-primary backdrop-blur-md">
                    Mandatory Offline Feasibility
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-4">
            {[
              ["Duration", hackathon.duration],
              ["Team Size", hackathon.teamSize],
              ["Tracks", String(hackathon.tracks.length)],
              ["Max Score / Track", `${hackathon.maxScore} + 10 bonus`],
            ].map(([k, v]) => (
              <div key={k} className="bg-surface px-4 py-4">
                <p className="label-mono">{k}</p>
                <p className="mt-1 font-mono text-xl text-foreground">{v}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/register"
              className="rounded-sm bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:translate-x-0.5"
            >
              Register a Team
            </Link>
            <a
              href="#tracks"
              className="rounded-sm border border-border bg-surface px-6 py-3 text-sm font-semibold text-foreground hover:bg-secondary"
            >
              Browse the 10 Tracks
            </a>
          </div>

          {nextMilestone && (
            <div className="mt-6 max-w-xs">
              <HackathonCountdown label={nextMilestone.label} targetIso={nextMilestone.targetIso} />
            </div>
          )}
        </div>
      </div>

      <main className="mx-auto max-w-6xl px-6 py-14 space-y-16">
        <section>
          <p className="label-mono mb-3 text-primary">Overview</p>
          <h2 className="mb-4 text-2xl font-semibold sm:text-3xl">Phone-Only Edition</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">{hackathon.overview}</p>
        </section>

        <section>
          <p className="label-mono mb-3 text-primary">Global Rules</p>
          <h2 className="mb-6 text-2xl font-semibold sm:text-3xl">Phone-Only Constraint & Marking Scheme</h2>
          <Accordion type="single" collapsible className="panel px-4">
            {hackathon.rules?.map((rule, i) => (
              <AccordionItem key={i} value={`rule-${i}`}>
                <AccordionTrigger className="text-sm">{`Rule ${i + 1}`}</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground">{rule}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <section>
          <p className="label-mono mb-3 text-primary">Scoring</p>
          <h2 className="mb-6 text-2xl font-semibold sm:text-3xl">200 Marks + 10 Bonus per Track</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {hackathon.tracks[0]?.scoringBreakdown.map((s) => (
              <div key={s.criterion} className="panel p-5">
                <p className="label-mono text-primary">{s.criterion}</p>
                <p className="mt-1 font-mono text-2xl text-foreground">{s.marks}</p>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{s.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="tracks" className="scroll-mt-24">
          <p className="label-mono mb-3 text-primary">10 Official Tracks</p>
          <h2 className="mb-6 text-2xl font-semibold sm:text-3xl">Choose a Track</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {hackathon.tracks.map((track, i) => (
              <Link
                key={track.id}
                to="/hackathons/construction-tech-2026/tracks/$trackSlug"
                params={{ trackSlug: track.slug }}
                className="panel group flex flex-col p-5 transition-colors hover:border-primary/50"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{track.emoji}</span>
                  <span className="label-mono text-primary">Track {i + 1}</span>
                </div>
                <h3 className="mt-2 text-lg font-semibold text-foreground group-hover:text-primary">
                  {track.title}
                </h3>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-muted-foreground">{track.shortDescription}</p>
                <span className="label-mono mt-4 text-primary">View Track →</span>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <p className="label-mono mb-3 text-primary">Deliverables</p>
          <h2 className="mb-6 text-2xl font-semibold sm:text-3xl">Required for Every Track</h2>
          <div className="panel divide-y divide-border">
            {hackathon.deliverables?.map((d, i) => (
              <div key={i} className="flex gap-3 px-5 py-3 text-sm text-muted-foreground">
                <span className="label-mono text-primary">{String(i + 1).padStart(2, "0")}</span>
                <span>{d}</span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <p className="label-mono mb-3 text-primary">Eligibility</p>
          <ul className="panel divide-y divide-border">
            {hackathon.eligibility?.map((e, i) => (
              <li key={i} className="px-5 py-3 text-sm text-muted-foreground">
                {e}
              </li>
            ))}
          </ul>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
