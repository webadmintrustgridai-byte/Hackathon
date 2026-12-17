import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { HackathonCard } from "@/components/hackathon-card";
import { getActiveIndustries, getActiveLevels, getPublishedHackathons } from "@/lib/hackathons/data";

export const Route = createFileRoute("/hackathons/")({
  head: () => ({
    meta: [
      { title: "Hackathons — TRUSTGRID.AI Industry & Level Challenges" },
      {
        name: "description",
        content:
          "Browse TRUSTGRID.AI hackathons structured by Level (Level 1, Level 2, Level 3) and Industry: Public Safety, Construction, Healthcare, Manufacturing, Railways, and Pharma.",
      },
      { property: "og:title", content: "Hackathons Hierarchy — TRUSTGRID.AI" },
      {
        property: "og:description",
        content: "Explore engineering sprints structured across Level 1 (Foundation), Level 2 (Engineering/College), and Level 3 (Deep-Tech/Enterprise).",
      },
    ],
  }),
  component: HackathonsHub,
});

type ViewMode = "by-level" | "by-industry" | "all";

function HackathonsHub() {
  const [viewMode, setViewMode] = useState<ViewMode>("by-level");
  const [selectedLevelFilter, setSelectedLevelFilter] = useState<string>("ALL");
  const [selectedIndustryFilter, setSelectedIndustryFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const hackathons = getPublishedHackathons();
  const industries = getActiveIndustries();
  const levels = getActiveLevels();

  // Filtered list for "all" mode or live search
  const filteredHackathons = hackathons.filter((h) => {
    const matchesSearch =
      !searchQuery ||
      h.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.industry.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesLevel =
      selectedLevelFilter === "ALL" ||
      h.levelId === selectedLevelFilter ||
      (selectedLevelFilter === "level-2" && (h.levelId === "college" || !h.levelId));

    const matchesIndustry =
      selectedIndustryFilter === "ALL" || h.industryId === selectedIndustryFilter;

    return matchesSearch && matchesLevel && matchesIndustry;
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      {/* Hero Section */}
      <section className="border-b border-border bg-surface/40">
        <div className="mx-auto max-w-6xl px-6 py-12 sm:py-16">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="label-mono text-primary font-bold">Hackathon Architecture</span>
                <span className="label-mono rounded-sm border border-primary/40 bg-primary/10 px-2 py-0.5 text-xs text-primary font-semibold">
                  3 Levels · 6 Industries
                </span>
              </div>
              <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-6xl text-foreground">
                Hackathons Hub
              </h1>
              <p className="mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg leading-relaxed">
                Structured across <span className="text-foreground font-semibold">Levels 1, 2, and 3</span>. Explore specialized industry challenges in Public Safety, Construction, Healthcare, Manufacturing, Railways, and Pharma.
              </p>
            </div>

            {/* Navigation View Switcher */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-md border border-border bg-surface p-1.5 shadow-sm">
              <button
                onClick={() => setViewMode("by-level")}
                className={`label-mono rounded-sm px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
                  viewMode === "by-level"
                    ? "bg-primary text-primary-foreground shadow"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                🎯 1. Browse by Level (1, 2, 3)
              </button>
              <button
                onClick={() => setViewMode("by-industry")}
                className={`label-mono rounded-sm px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
                  viewMode === "by-industry"
                    ? "bg-primary text-primary-foreground shadow"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                🏭 2. Browse by Industry
              </button>
              <button
                onClick={() => setViewMode("all")}
                className={`label-mono rounded-sm px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
                  viewMode === "all"
                    ? "bg-primary text-primary-foreground shadow"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                🔍 3. Filter Grid
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="mx-auto max-w-6xl px-6 py-12 space-y-16">

        {/* ============================================================ */}
        {/* VIEW 1: BY LEVEL (LEVEL 1 -> LEVEL 2 -> LEVEL 3 -> INDUSTRIES) */}
        {/* ============================================================ */}
        {viewMode === "by-level" && (
          <div className="space-y-16">
            {levels.map((lvl, index) => {
              // Get hackathons for this level
              const lvlHackathons = hackathons.filter(
                (h) =>
                  h.levelId === lvl.id ||
                  (lvl.id === "level-2" && (h.levelId === "college" || !h.levelId))
              );

              // Distinct industries present in this level
              const lvlIndustryIds = Array.from(new Set(lvlHackathons.map((h) => h.industryId || "public-safety")));
              const lvlIndustries = industries.filter((ind) => lvlIndustryIds.includes(ind.id));

              return (
                <section
                  key={lvl.id}
                  className="rounded-lg border border-border bg-surface/30 p-6 sm:p-8 shadow-sm transition-all hover:border-primary/40"
                >
                  {/* Level Header Banner */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-6">
                    <div className="flex items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-primary/20 border border-primary/50 text-sm font-bold text-primary font-mono">
                        0{index + 1}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                            {lvl.name}
                          </h2>
                          <span className="label-mono rounded-sm border border-primary/40 bg-primary/10 px-2 py-0.5 text-xs text-primary font-bold">
                            Level {index + 1}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground max-w-3xl">
                          {lvl.description || `Specialized engineering sprints tailored for ${lvl.name.toLowerCase()} participants.`}
                        </p>
                      </div>
                    </div>

                    <div className="label-mono rounded-sm border border-border bg-surface px-3 py-1.5 text-xs text-muted-foreground self-start sm:self-auto">
                      {lvlHackathons.length} Challenge{lvlHackathons.length === 1 ? "" : "s"} Available
                    </div>
                  </div>

                  {/* Level's Industries & Embedded Hackathons */}
                  <div className="mt-8 space-y-10">
                    {lvlIndustries.length > 0 ? (
                      lvlIndustries.map((ind) => {
                        const indHackathons = lvlHackathons.filter((h) => h.industryId === ind.id);
                        return (
                          <div key={ind.id} className="space-y-4">
                            <div className="flex items-center gap-2.5">
                              <span className="text-xl">{ind.icon}</span>
                              <h3 className="text-lg font-bold text-foreground">
                                {ind.name}
                              </h3>
                              <span className="label-mono text-xs text-muted-foreground">
                                — {indHackathons.length} track{indHackathons.length === 1 ? "" : "s"}
                              </span>
                            </div>

                            <div className="grid gap-6 lg:grid-cols-2">
                              {indHackathons.map((h) => (
                                <HackathonCard key={h.id} hackathon={h} />
                              ))}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="grid gap-6 lg:grid-cols-2">
                        {lvlHackathons.map((h) => (
                          <HackathonCard key={h.id} hackathon={h} />
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {/* ============================================================ */}
        {/* VIEW 2: BY INDUSTRY (INDUSTRIES -> LEVEL 1, 2, 3 CHALLENGES) */}
        {/* ============================================================ */}
        {viewMode === "by-industry" && (
          <div className="space-y-14">
            {/* Quick Industry Icon Navigation Bar */}
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {industries.map((industry) => {
                const count = hackathons.filter((h) => h.industryId === industry.id).length;
                return (
                  <a
                    key={industry.id}
                    href={`#ind-${industry.slug}`}
                    className="panel flex flex-col items-center gap-2 p-4 text-center transition-all hover:border-primary hover:bg-surface/80"
                  >
                    <span className="text-2xl">{industry.icon}</span>
                    <span className="text-xs font-semibold text-foreground">{industry.name}</span>
                    <span className="label-mono text-muted-foreground text-xs">{count} Challenge{count === 1 ? "" : "s"}</span>
                  </a>
                );
              })}
            </div>

            {/* Industry Sections with nested Level cards */}
            <div className="space-y-16">
              {industries.map((ind) => {
                const indHackathons = hackathons.filter((h) => h.industryId === ind.id);
                return (
                  <section
                    key={ind.id}
                    id={`ind-${ind.slug}`}
                    className="scroll-mt-24 rounded-lg border border-border bg-surface/30 p-6 sm:p-8"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-5 mb-8">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{ind.icon}</span>
                        <div>
                          <div className="flex items-center gap-2">
                            <h2 className="text-2xl font-bold text-foreground">{ind.name} Industry</h2>
                            <span className="label-mono rounded-sm border border-primary/40 bg-primary/10 px-2 py-0.5 text-xs text-primary font-bold">
                              {indHackathons.length} Track{indHackathons.length === 1 ? "" : "s"}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">{ind.description}</p>
                        </div>
                      </div>

                      <Link
                        to="/hackathons/$industrySlug"
                        params={{ industrySlug: ind.slug }}
                        className="label-mono text-xs text-primary hover:underline self-start sm:self-auto"
                      >
                        View Dedicated {ind.name} Hub →
                      </Link>
                    </div>

                    {indHackathons.length > 0 ? (
                      <div className="grid gap-6 lg:grid-cols-2">
                        {indHackathons.map((h) => (
                          <HackathonCard key={h.id} hackathon={h} />
                        ))}
                      </div>
                    ) : (
                      <p className="panel p-6 text-center text-sm text-muted-foreground">
                        Upcoming {ind.name.toLowerCase()} challenges are in curriculum design.
                      </p>
                    )}
                  </section>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* VIEW 3: SEARCH & FILTER MATRIX                               */}
        {/* ============================================================ */}
        {viewMode === "all" && (
          <div className="space-y-8">
            {/* Filter Bar */}
            <div className="panel p-6 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
              {/* Search Box */}
              <div className="relative flex-1">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by challenge name, tech stack, keyword..."
                  className="w-full rounded-sm border border-border bg-background px-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
              </div>

              {/* Level Filter */}
              <div className="flex items-center gap-2">
                <span className="label-mono text-xs text-muted-foreground">Level:</span>
                <select
                  value={selectedLevelFilter}
                  onChange={(e) => setSelectedLevelFilter(e.target.value)}
                  className="rounded-sm border border-border bg-background px-3 py-2 text-xs font-mono text-foreground focus:border-primary focus:outline-none"
                >
                  <option value="ALL">All Levels (1, 2, 3)</option>
                  <option value="level-1">Level 1 — Foundation</option>
                  <option value="level-2">Level 2 — Engineering</option>
                  <option value="level-3">Level 3 — Enterprise</option>
                </select>
              </div>

              {/* Industry Filter */}
              <div className="flex items-center gap-2">
                <span className="label-mono text-xs text-muted-foreground">Industry:</span>
                <select
                  value={selectedIndustryFilter}
                  onChange={(e) => setSelectedIndustryFilter(e.target.value)}
                  className="rounded-sm border border-border bg-background px-3 py-2 text-xs font-mono text-foreground focus:border-primary focus:outline-none"
                >
                  <option value="ALL">All Industries</option>
                  {industries.map((ind) => (
                    <option key={ind.id} value={ind.id}>
                      {ind.icon} {ind.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Results Count */}
            <div className="flex items-center justify-between">
              <p className="label-mono text-xs text-primary font-bold">
                Showing {filteredHackathons.length} of {hackathons.length} Challenges
              </p>
              {(searchQuery || selectedLevelFilter !== "ALL" || selectedIndustryFilter !== "ALL") && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedLevelFilter("ALL");
                    setSelectedIndustryFilter("ALL");
                  }}
                  className="label-mono text-xs text-destructive hover:underline"
                >
                  Reset Filters
                </button>
              )}
            </div>

            {/* Cards Grid */}
            {filteredHackathons.length > 0 ? (
              <div className="grid gap-6 lg:grid-cols-2">
                {filteredHackathons.map((h) => (
                  <HackathonCard key={h.id} hackathon={h} />
                ))}
              </div>
            ) : (
              <div className="panel p-12 text-center">
                <p className="text-base font-semibold text-foreground">No hackathons matched your filters.</p>
                <p className="mt-1 text-sm text-muted-foreground">Try clearing your search query or selecting "All Levels".</p>
              </div>
            )}
          </div>
        )}

      </main>

      <SiteFooter />
    </div>
  );
}
