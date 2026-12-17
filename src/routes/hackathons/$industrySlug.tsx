import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { HackathonCard } from "@/components/hackathon-card";
import { getIndustryBySlug, getPublishedHackathons } from "@/lib/hackathons/data";

export const Route = createFileRoute("/hackathons/$industrySlug")({
  loader: ({ params }) => {
    const industry = getIndustryBySlug(params.industrySlug);
    if (!industry) throw notFound();
    const hackathons = getPublishedHackathons().filter((h) => h.industryId === industry.id);
    return { industry, hackathons };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.industry.name} Hackathons | TRUSTGRID.AI` },
          { name: "description", content: loaderData.industry.description },
          { property: "og:title", content: `${loaderData.industry.name} Hackathons | TRUSTGRID.AI` },
          { property: "og:description", content: loaderData.industry.description },
        ]
      : [],
  }),
  component: IndustryPage,
});

function IndustryPage() {
  const { industry, hackathons } = Route.useLoaderData();

  // Group hackathons by level tiers
  const level1Hackathons = hackathons.filter((h) => h.levelId === "level-1" || h.levelId === "school");
  const level2Hackathons = hackathons.filter((h) => h.levelId === "level-2" || h.levelId === "college" || !h.levelId);
  const level3Hackathons = hackathons.filter((h) => h.levelId === "level-3" || h.levelId === "university" || h.levelId === "enterprise");

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <div className="border-b border-border bg-surface/40">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <Link to="/hackathons" className="label-mono hover:text-foreground">
            ← Back to Hackathons Hub
          </Link>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-3xl">{industry.icon}</span>
            <span className="label-mono rounded-sm border border-primary/40 bg-primary/10 px-2.5 py-1 font-bold text-primary">
              Industry Track
            </span>
          </div>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl text-foreground">
            {industry.name} Challenges
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground sm:text-lg">{industry.description}</p>
          {industry.image && (
            <img src={industry.image} alt={industry.name} className="mt-8 h-48 w-full rounded-sm border border-border object-cover sm:h-64" />
          )}
        </div>
      </div>

      <main className="mx-auto max-w-6xl px-6 py-14 space-y-16">
        {/* LEVEL 1: FOUNDATION */}
        {level1Hackathons.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center gap-3 border-b border-border pb-3">
              <span className="label-mono rounded-sm border border-blue-500/40 bg-blue-500/10 px-2.5 py-1 text-xs font-bold text-blue-400">
                Level 1 — Foundation & School
              </span>
              <p className="text-sm text-muted-foreground">Entry-level & community prototypes</p>
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              {level1Hackathons.map((hackathon) => (
                <HackathonCard key={hackathon.id} hackathon={hackathon} />
              ))}
            </div>
          </section>
        )}

        {/* LEVEL 2: COLLEGE & ENGINEERING SPRINT */}
        {level2Hackathons.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center gap-3 border-b border-border pb-3">
              <span className="label-mono rounded-sm border border-primary/40 bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
                Level 2 — College & Engineering Sprints
              </span>
              <p className="text-sm text-muted-foreground">48-64 hour hackathon builds (200 Marks)</p>
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              {level2Hackathons.map((hackathon) => (
                <HackathonCard key={hackathon.id} hackathon={hackathon} />
              ))}
            </div>
          </section>
        )}

        {/* LEVEL 3: DEEP-TECH / ENTERPRISE */}
        {level3Hackathons.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center gap-3 border-b border-border pb-3">
              <span className="label-mono rounded-sm border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-xs font-bold text-amber-400">
                Level 3 — University & Enterprise Deep-Tech
              </span>
              <p className="text-sm text-muted-foreground">Production-grade edge IoT & digital twins</p>
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              {level3Hackathons.map((hackathon) => (
                <HackathonCard key={hackathon.id} hackathon={hackathon} />
              ))}
            </div>
          </section>
        )}

        {hackathons.length === 0 && (
          <div className="panel p-12 text-center">
            <p className="text-base font-semibold text-foreground">No {industry.name.toLowerCase()} hackathons are published yet.</p>
            <p className="mt-1 text-sm text-muted-foreground">Our curriculum team is finalizing challenge tracks. Check back soon!</p>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
