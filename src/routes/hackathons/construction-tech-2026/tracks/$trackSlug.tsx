import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { getTrackBySlug } from "@/lib/hackathons/data";

export const Route = createFileRoute("/hackathons/construction-tech-2026/tracks/$trackSlug")({
  loader: ({ params }) => {
    const { hackathon, track } = getTrackBySlug("construction-tech-2026", params.trackSlug);
    if (!hackathon || !track) throw notFound();
    return { hackathon, track };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.track.title} — CONSTRTECH 2026 | TRUSTGRID.AI` },
          { name: "description", content: loaderData.track.shortDescription },
          { property: "og:title", content: `${loaderData.track.title} — CONSTRTECH 2026` },
          { property: "og:description", content: loaderData.track.shortDescription },
        ]
      : [],
  }),
  component: TrackPage,
});

function TrackPage() {
  const { hackathon, track } = Route.useLoaderData();
  const trackIndex = hackathon.tracks.findIndex((t) => t.id === track.id);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <div className="border-b border-border bg-surface/40">
        <div className="mx-auto max-w-5xl px-6 py-10">
          <Link to="/hackathons/construction-tech-2026" className="label-mono hover:text-foreground">
            ← All CONSTRTECH 2026 tracks
          </Link>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-3xl">{track.emoji}</span>
            <span className="label-mono rounded-sm border border-primary/40 bg-primary/10 px-2.5 py-1 font-bold text-primary">
              Track {trackIndex + 1} of {hackathon.tracks.length}
            </span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">{track.title}</h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground">{track.shortDescription}</p>

          <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-4">
            {[
              ["Max Score", String(track.maxScore)],
              ["Bonus", "+10"],
              ["Team Size", hackathon.teamSize],
              ["Duration", hackathon.duration],
            ].map(([k, v]) => (
              <div key={k} className="bg-surface px-4 py-4">
                <p className="label-mono">{k}</p>
                <p className="mt-1 font-mono text-lg text-foreground">{v}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/register"
              className="rounded-sm bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:translate-x-0.5"
            >
              Register for this Track
            </Link>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-6 py-14 space-y-14">
        <Section index="01" title="Problem Statement">
          <p className="text-base leading-relaxed text-foreground">{track.problemStatement}</p>
        </Section>

        <Section index="02" title="Solution Requirements">
          <div className="space-y-3">
            {track.requirements.map((r) => (
              <div key={r.id} className="panel flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:gap-4">
                <div className="flex shrink-0 items-center gap-2">
                  <span className="label-mono rounded-sm border border-border px-2 py-1 text-foreground">{r.id}</span>
                  <span className="label-mono text-primary">{r.marks} pts</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{r.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{r.description}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section index="03" title="Expected Solution / Outcomes">
          <ul className="panel divide-y divide-border">
            {track.expectedOutcomes.map((o, i) => (
              <li key={i} className="px-4 py-3 text-sm text-muted-foreground">
                {o}
              </li>
            ))}
          </ul>
        </Section>

        <Section index="04" title="Technology & Hardware Constraints">
          <div className="flex flex-wrap gap-2">
            {track.technologies.map((tech) => (
              <span key={tech} className="label-mono rounded-sm border border-border px-2.5 py-1 text-foreground">
                {tech}
              </span>
            ))}
          </div>
          {track.dataSources && (
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              <span className="label-mono text-primary">Data: </span>
              {track.dataSources}
            </p>
          )}
        </Section>

        <Section index="05" title="Scoring">
          <div className="grid gap-4 sm:grid-cols-2">
            {track.scoringBreakdown.map((s) => (
              <div key={s.criterion} className="panel p-5">
                <p className="label-mono text-primary">{s.criterion}</p>
                <p className="mt-1 font-mono text-2xl text-foreground">{s.marks}</p>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{s.description}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section index="06" title="Bonus (+10)">
          <p className="panel px-4 py-3 text-sm text-foreground">{track.bonus}</p>
        </Section>

        <Section index="07" title="Deliverables">
          <div className="overflow-x-auto panel">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border">
                  <th className="label-mono px-4 py-3 font-medium">Item</th>
                  <th className="label-mono px-4 py-3 font-medium">Format</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {track.deliverables.map((d) => (
                  <tr key={d.item} className="hover:bg-secondary/40">
                    <td className="px-4 py-3 align-top font-medium text-foreground">{d.item}</td>
                    <td className="px-4 py-3 align-top text-muted-foreground">{d.format}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        {track.fieldTrialRequirements && (
          <Section index="08" title="Field-Trial Requirements">
            <ul className="panel divide-y divide-border">
              {track.fieldTrialRequirements.map((f, i) => (
                <li key={i} className="px-4 py-3 text-sm text-muted-foreground">
                  {f}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {track.privacyRequirements && (
          <Section index="09" title="Privacy Requirements">
            <p className="panel px-4 py-3 text-sm text-foreground">{track.privacyRequirements}</p>
          </Section>
        )}

        <div className="flex flex-wrap justify-between gap-4 border-t border-border pt-10">
          <Link to="/hackathons/construction-tech-2026" className="label-mono hover:text-foreground">
            ← Back to all tracks
          </Link>
          <Link
            to="/register"
            className="rounded-sm bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:translate-x-0.5"
          >
            Register for this Track
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

function Section({ index, title, children }: { index: string; title: string; children: React.ReactNode }) {
  return (
    <section className="scroll-mt-24 border-t border-border pt-10">
      <p className="label-mono mb-3 text-primary">Section {index}</p>
      <h2 className="mb-6 text-2xl font-semibold sm:text-3xl">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}
