import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { CountdownTimer } from "@/components/countdown-timer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TRUSTGRID.AI — Real-World AI Hackathon Challenges" },
      {
        name: "description",
        content:
          "Browse live TRUSTGRID.AI hackathon challenges, starting with CROWDLENS: a 64-hour, 200-mark crowd intelligence and public safety build for final-year students.",
      },
      { property: "og:title", content: "TRUSTGRID.AI — Real-World AI Hackathon Challenges" },
      {
        property: "og:description",
        content: "CROWDLENS: 64 hours, 2-member teams, 200 marks. Predict crowd disasters before they happen.",
      },
    ],
  }),
  component: Index,
});

const stats = [
  ["Active Hackathons", "02"],
  ["Team Size", "2 Members"],
  ["Format", "Time-boxed Sprint"],
  ["Max Score", "200 Marks"],
];

function Index() {

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <section className="mx-auto max-w-6xl px-6 pt-16 pb-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="label-mono text-primary font-bold">Active Operations</p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl text-foreground">
              Hackathon challenges built on real public-safety problems.
            </h1>
            <p className="mt-5 text-muted-foreground leading-relaxed text-base sm:text-lg">
              TRUSTGRID.AI runs time-boxed engineering sprints where final-year engineering teams ship working
              prototypes against measurable accuracy and sub-2-second latency targets.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/hackathons"
                className="rounded-sm bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:translate-x-0.5"
              >
                Browse All Hackathons →
              </Link>
              <Link
                to="/hackathons/crowdlens"
                className="rounded-sm border border-border bg-surface px-6 py-3 text-sm font-semibold text-foreground hover:bg-secondary"
              >
                View Challenge Brief
              </Link>
            </div>
          </div>

          {/* Embedded Countdown */}
          <div className="w-full md:w-96">
            <CountdownTimer />
          </div>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-4">
          {stats.map(([k, v]) => (
            <div key={k} className="bg-surface px-5 py-4">
              <p className="label-mono">{k}</p>
              <p className="mt-1 font-mono text-xl text-foreground">{v}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="label-mono text-primary font-bold">Featured Challenge</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mt-1">Live Engineering Challenges</h2>
          </div>
          <Link to="/hackathons" className="label-mono text-sm text-primary hover:underline">
            View All ({stats[0][1]}) →
          </Link>
        </div>

        {/* Featured Challenge 1: CROWDLENS */}
        <Link
          to="/hackathons/crowdlens"
          className="group block panel overflow-hidden transition-all duration-300 hover:border-primary/60 hover:shadow-2xl hover:shadow-primary/10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
            <div className="lg:col-span-7 p-8 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="label-mono rounded-sm border border-primary/40 bg-primary/10 px-2.5 py-1 text-primary font-bold">
                    Public Safety
                  </span>
                  <span className="label-mono rounded-sm border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-emerald-400 font-bold">
                    ● Live Now
                  </span>
                  <span className="label-mono rounded-sm border border-border px-2.5 py-1 text-foreground font-medium">
                    64 Hours · 2-Member Teams
                  </span>
                  <span className="label-mono ml-auto text-primary font-bold">200 Marks Total</span>
                </div>

                <h3 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl text-foreground group-hover:text-primary transition-colors">
                  CROWDLENS
                </h3>
                <p className="mt-2 text-sm font-semibold text-primary">
                  AI-Powered Crowd Intelligence & Public Safety Platform
                </p>
                <p className="mt-3 text-muted-foreground leading-relaxed text-sm sm:text-base">
                  Turn passive CCTV networks into predictive safety sensors that flag crowd surges and structural overloads in under two seconds — without identifying a single person.
                </p>

                <div className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-sm border border-border bg-border">
                  {[
                    ["Stampede Precision", "≥ 80%"],
                    ["Alert Latency", "< 2 sec"],
                    ["Privacy", "Zero Facial Rec"],
                  ].map(([k, v]) => (
                    <div key={k} className="bg-surface px-3.5 py-2.5">
                      <p className="label-mono text-xs">{k}</p>
                      <p className="mt-0.5 font-mono text-xs sm:text-sm font-bold text-foreground">{v}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-sm bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow transition-transform group-hover:translate-x-1">
                  Enter Challenge Brief →
                </span>
                <span className="label-mono text-xs text-muted-foreground">Free Registration Open</span>
              </div>
            </div>

            <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full overflow-hidden border-t lg:border-t-0 lg:border-l border-border bg-surface">
              <img
                src="/images/crowdlens.jpg"
                alt="CROWDLENS AI Platform"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent lg:hidden" />
              <div className="absolute bottom-3 right-3 rounded-sm border border-white/20 bg-black/70 px-2.5 py-1 text-xs font-mono text-white backdrop-blur-md">
                Computer Vision · Edge AI
              </div>
            </div>
          </div>
        </Link>

        {/* Featured Challenge 2: CONSTRTECH */}
        <p className="label-mono mb-4 mt-12 text-primary">Construction Technology Sprint</p>
        <Link
          to="/hackathons/construction-tech-2026"
          className="group block panel overflow-hidden transition-all duration-300 hover:border-primary/60 hover:shadow-2xl hover:shadow-primary/10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
            <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full overflow-hidden border-b lg:border-b-0 lg:border-r border-border bg-surface order-2 lg:order-1">
              <img
                src="/images/constrtech.jpg"
                alt="CONSTRTECH Hackathon 2026"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent lg:hidden" />
              <div className="absolute bottom-3 left-3 rounded-sm border border-white/20 bg-black/70 px-2.5 py-1 text-xs font-mono text-white backdrop-blur-md">
                Android · ARCore · TFLite
              </div>
            </div>

            <div className="lg:col-span-7 p-8 flex flex-col justify-between order-1 lg:order-2">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="label-mono rounded-sm border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 font-bold text-amber-400">
                    Construction Tech
                  </span>
                  <span className="label-mono rounded-sm border border-border px-2.5 py-1 text-foreground font-medium">
                    3 Days · Phone-Only Edition
                  </span>
                  <span className="label-mono ml-auto text-primary font-bold">10 Tracks · 200 Marks</span>
                </div>

                <h3 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl text-foreground group-hover:text-primary transition-colors">
                  CONSTRTECH HACKATHON 2026
                </h3>
                <p className="mt-2 text-sm font-semibold text-primary">
                  1 Android Smartphone × 2 Members × 3 Days
                </p>
                <p className="mt-3 text-muted-foreground leading-relaxed text-sm sm:text-base">
                  Solve real construction-technology challenges using nothing but a single Android smartphone's built-in sensors — no drones, no external dev boards, zero specialized hardware.
                </p>

                <div className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-sm border border-border bg-border">
                  {[
                    ["Hardware Allowed", "1 Android Phone"],
                    ["Tracks", "10 Specializations"],
                    ["Offline Feasibility", "Mandatory Mode"],
                  ].map(([k, v]) => (
                    <div key={k} className="bg-surface px-3.5 py-2.5">
                      <p className="label-mono text-xs">{k}</p>
                      <p className="mt-0.5 font-mono text-xs sm:text-sm font-bold text-foreground">{v}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-sm bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow transition-transform group-hover:translate-x-1">
                  Explore 10 Tracks →
                </span>
                <span className="label-mono text-xs text-muted-foreground">Teams of 2</span>
              </div>
            </div>
          </div>
        </Link>

        <div className="mt-12 text-center">
          <Link
            to="/hackathons"
            className="inline-flex items-center gap-2 rounded-sm border border-border bg-surface px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-secondary hover:text-primary"
          >
            Browse All Industry Hackathons (Medical, Manufacturing, Railways) →
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
