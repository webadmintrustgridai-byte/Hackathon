import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { CountdownTimer } from "@/components/countdown-timer";

export const Route = createFileRoute("/hackathons/crowdlens")({
  head: () => ({
    meta: [
      { title: "CROWDLENS — 64-Hour Crowd Safety AI Hackathon | TRUSTGRID.AI" },
      {
        name: "description",
        content:
          "CROWDLENS challenge brief: build a privacy-first AI platform that predicts crowd surges and structural overloads from CCTV in under 2 seconds. 200 marks, 64 hours, 2-member teams.",
      },
      { property: "og:title", content: "CROWDLENS — 64-Hour Crowd Safety AI Hackathon" },
      {
        property: "og:description",
        content:
          "Predict stampedes and structural overloads from live video. Level 2 challenge, 200 marks, 64 hours.",
      },
    ],
  }),
  component: CrowdLensPage,
});

const toc = [
  ["summary", "01 Executive Summary"],
  ["problem", "02 Problem Statement"],
  ["drivers", "03 Problem Drivers"],
  ["objectives", "04 Objectives"],
  ["taxonomy", "05 Crowd Taxonomy"],
  ["engine", "06 Analytics Engine"],
  ["tech", "07 Technical Requirements"],
  ["scoring", "08 Scoring (200)"],
  ["deliverables", "09 Deliverables"],
  ["timeline", "10 Sprint Timeline"],
  ["judging", "11 Judging Criteria"],
  ["constraints", "12 Constraints"],
] as const;

const incidents = [
  ["Maha Kumbh Mela Stampede", "2019", "Prayagraj, UP", "40+ dead", "Crowd surge at bridge bottleneck", "Density + Flow Analysis"],
  ["Elphinstone Road Stampede", "2022", "Mumbai, MH", "22 dead", "Post-event rush, poor barricading", "Reverse Flow Detection"],
  ["Rajasthan Temple Tragedy", "2023", "Rajsamand, RJ", "35+ dead", "Narrow exit, unmanaged queue", "Bottleneck Flow Rate"],
  ["Morbi Bridge Collapse", "2022", "Morbi, GJ", "135+ dead", "Structural overload", "Mass Load Estimate"],
  ["Chennai Stadium Crush", "2021", "Chennai, TN", "12 dead", "Sudden surge after match", "Stampede Risk Index"],
];

const eventTypes = [
  ["Temple Festival", "Traditional attire, diyas, narrow corridors", "High stampede risk in bottlenecks; rear crowds unaware of front compression"],
  ["Sports Stadium", "Uniform colors, seated sections, wave patterns", "Crush risk at exits; post-match surge compression"],
  ["Concert / EDM", "Stage-facing, raised hands, phone lights", "Trampling; mosh pit density spikes; heat exhaustion clusters"],
  ["Protest / Rally", "Flags, banners, police lines, chanting", "Rapid escalation to volatile; kettling; dispersal patterns"],
  ["Procession", "Linear movement, slow pace, intermittent stops", "Compression at halts; stop-wave propagation"],
  ["Public Gathering", "Mixed orientation, static clusters", "General density management; vulnerable demographics"],
];

const states = [
  ["Passive", "Static/slow-moving; low energy", "Standing still, seated, minimal arm movement"],
  ["Active", "Purposeful movement; normal energy", "Walking, queueing, cheering, clapping"],
  ["Aggressive", "Hostile body language; confrontation", "Chest-forward posture, pointing, pushing"],
  ["Volatile", "Unstable; rapid state-switch potential", "Sudden direction changes, raised voices"],
  ["Panic", "Flight response; disordered evacuation", "Running against flow, falling, dropped items"],
  ["Dispersing", "Controlled/uncontrolled exit", "Radial outward flow, emptying central zones"],
];

const features = [
  ["F1", "density_ppm2", "Detection grid", "People/m² (>6 = danger)"],
  ["F2", "velocity_mean", "Optical flow", "Average movement speed"],
  ["F3", "velocity_variance", "Optical flow", "Speed inconsistency = turbulence"],
  ["F4", "direction_entropy", "Heading vectors", "Low = laminar, high = chaotic"],
  ["F5", "compressibility_index", "Density gradient", "Rate of density increase"],
  ["F6", "pressure_proxy", "Social force model", "F = density × velocity² (crush risk)"],
  ["F7", "bottleneck_flow_rate", "Gate/exit ROI", "People/minute through chokepoints"],
  ["F8", "queue_disorder", "Line detection", "Deviation from straight queue"],
  ["F9", "fallen_person_flag", "Pose estimation", "Horizontal body in crowd"],
  ["F10", "arm_raised_ratio", "Pose keypoints", "Cheering vs. distress"],
  ["F11", "jumping_frequency", "Vertical motion FFT", "Rhythmic vs. irregular"],
  ["F12", "interpersonal_distance", "Detection spacing", "Collapsing distance = compression"],
  ["F13", "reverse_flow_ratio", "Direction analysis", "% against dominant flow"],
  ["F14", "edge_pressure", "Barrier proximity", "Stacking against fences/walls"],
  ["F15", "age_vulnerability_index", "Aggregate demographics", "Children + elderly in dense zones"],
  ["F16", "stop_wave_propagation", "Temporal analysis", "Front-stop signal traveling backward"],
  ["F17", "audio_aggression_proxy", "Spectral analysis", "Low-frequency energy surge"],
  ["F18", "structural_load_kN", "Density × avg weight", "Force on deck/stair tread"],
  ["F19", "vibration_resonance", "Video motion mag.", "Oscillation under rhythmic crowd"],
  ["F20", "time_to_critical", "Predictive model", "Minutes until stampede threshold"],
];

const levels = [
  ["0–30", "GREEN", "Normal monitoring", "bg-level-green"],
  ["31–55", "YELLOW", "Increased vigilance; alert ground staff", "bg-level-yellow"],
  ["56–75", "ORANGE", "Reposition barricades; PA announcement", "bg-level-orange"],
  ["76–90", "RED", "Active crowd management; halt entry", "bg-level-red"],
  ["91–100", "BLACK", "Immediate evacuation; notify disaster response", "bg-level-black"],
];

const baseScoring = [
  ["M1", "Crowd Detection mAP", "≥ 0.78", "15"],
  ["M2", "Event Type Classification Accuracy", "≥ 0.85", "10"],
  ["M3", "Dynamics State F1 (6-class)", "≥ 0.75", "15"],
  ["M4", "Stampede Prediction Precision", "≥ 0.80", "20"],
  ["M5", "Fallen Person Detection Recall", "≥ 0.90", "10"],
  ["M6", "Structural Load Correlation", "±15% ground truth", "10"],
  ["M7", "Alert Latency", "< 2 sec", "10"],
  ["M8", "Presentation & Ethics", "—", "10"],
];

const deliverables = [
  ["D1", "CV/ML Pipeline (/ml)", "Detection, tracking, optical flow, pose estimation, SRI model, structural analysis."],
  ["D2", "Backend & Streaming (/backend)", "Ingestion API, time-series DB, WebSocket alert bus, <500ms prediction endpoints."],
  ["D3", "Dashboard (/dashboard)", "Multi-camera view, heatmaps, predictive timeline, structural gauges."],
  ["D4", "Dataset (/data)", "10+ annotated clips (UCF Crowd, WWW Crowd, FDST or synthetic)."],
  ["D5", "Model Card", "Per-event performance, confusion matrices, failure modes."],
  ["D6", "Demo Video (2 min)", "Upload clip → classify → heatmap → SRI climbs → alert → structural gauge."],
  ["D7", "Slide Deck (10 slides)", "8-min presentation + 4-min Q&A."],
  ["D8", "Innovation Documentation", "New features, algorithms, real-life testing evidence."],
];

const timeline = [
  ["0–2", "Setup & First Light", "Repo init, CV pipeline scaffold, test video curation", "First frame processed with detection boxes"],
  ["2–8", "Core Detection Stack", "Detection + tracking on dense scenes, optical flow, density grid", "Density heatmap rendering live"],
  ["8–18", "Intelligence Layer", "Event classifier, dynamics states, SRI scoring, fallen-person detection", "Alert triggers on test video"],
  ["18–24", "Dashboard Integration", "Dashboard live, WebSocket alerts, multi-camera mosaic", "Real-time overlay on dashboard"],
  ["24–36", "Structural & Advanced", "Load module, motion magnification, time-series forecasting", "Structural gauge functional"],
  ["36–44", "Polish & Privacy Audit", "Privacy audit, latency optimization, edge-case testing", "Ethics architecture verified"],
  ["44–48", "Final Assembly", "Demo video, deck, README, real-life demo testing", "Repo locked & submitted"],
];

const judging = [
  ["Safety Prediction", "25%", "High stampede precision, plausible structural load, low false alarms, countdown-to-critical"],
  ["Privacy-by-Design", "20%", "Aggregate-only analytics, zero facial recognition, ephemeral IDs, transparent signage"],
  ["Crowd Science Depth", "20%", "Social force modeling, pressure physics, turbulence metrics, age-vulnerability weighting"],
  ["System Integration", "15%", "Video → detection → scoring → alert → dashboard, <2s latency, multi-camera"],
  ["Presentation", "10%", "Public safety narrative, deployment path, confident Q&A"],
  ["Technical Robustness", "10%", "Clean code, optimized models, scalable architecture"],
];

function Section({
  id,
  index,
  title,
  children,
}: {
  id: string;
  index: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-border pt-10">
      <p className="label-mono mb-3 text-primary">Section {index}</p>
      <h2 className="mb-6 text-2xl font-semibold sm:text-3xl">{title}</h2>
      <div className="space-y-6 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto panel">
      <table className="w-full border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-border">
            {head.map((h) => (
              <th key={h} className="label-mono px-4 py-3 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row, i) => (
            <tr key={i} className="hover:bg-secondary/40">
              {row.map((cell, j) => (
                <td
                  key={j}
                  className={
                    "px-4 py-3 align-top " +
                    (j === 0 ? "font-medium text-foreground" : "text-muted-foreground")
                  }
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CrowdLensPage() {

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <div className="border-b border-border bg-surface/40">
        <div className="mx-auto max-w-6xl px-6 py-10">
          <div className="mb-6 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <Link to="/" className="label-mono hover:text-foreground">
                ← All challenges
              </Link>
              <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl text-foreground">
                CROWDLENS
              </h1>
              <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
                AI-Powered Crowd Intelligence & Public Safety Platform. A 64-hour hackathon sprint for
                final-year engineering students in 2-member teams.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <span className="label-mono rounded-sm border border-primary/40 bg-primary/10 px-3 py-1.5 text-primary font-bold">
                  Level 2 · 64 Hours · 200 Marks
                </span>
              </div>
            </div>

            <div className="w-full lg:w-96 shrink-0">
              <CountdownTimer />
            </div>
          </div>

          <div className="mt-8 relative overflow-hidden rounded-md border border-border bg-surface shadow-2xl">
            <div className="relative h-64 sm:h-80 w-full overflow-hidden">
              <img
                src="/images/crowdlens.jpg"
                alt="CROWDLENS Autonomous Crowd Intelligence Center"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
              
              <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                <span className="label-mono rounded-sm border border-emerald-500/40 bg-black/70 px-2.5 py-1 text-xs font-bold text-emerald-400 backdrop-blur-md">
                  ● CCTV Vision Online
                </span>
                <span className="label-mono rounded-sm border border-white/20 bg-black/70 px-2.5 py-1 text-xs text-white backdrop-blur-md">
                  SRI Index Model v2.4
                </span>
              </div>

              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="label-mono text-xs text-primary font-bold">REAL-TIME COMMAND SYSTEM</p>
                  <p className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                    Sub-2-Second Stampede & Structural Overload Prediction
                  </p>
                </div>
                <div className="hidden sm:flex items-center gap-2">
                  <span className="label-mono rounded-sm border border-primary/40 bg-primary/20 px-3 py-1.5 text-xs font-bold text-primary backdrop-blur-md">
                    Zero Facial Recognition
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-4">
            {[
              ["Challenge Level", "2"],
              ["Duration", "64 Hours"],
              ["Team Size", "2 Members"],
              ["Total Marks", "200"],
            ].map(([k, v]) => (
              <div key={k} className="bg-surface px-4 py-4">
                <p className="label-mono">{k}</p>
                <p className="mt-1 font-mono text-xl text-foreground">{v}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl gap-12 px-6 py-14">
        <aside className="hidden w-56 shrink-0 lg:block">
          <nav className="sticky top-24 space-y-2 border-l border-border">
            {toc.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className="label-mono block border-l-2 border-transparent py-1 pl-4 hover:border-primary hover:text-foreground"
              >
                {label}
              </a>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 space-y-14">
          <Section id="summary" index="01" title="Executive Summary">
            <p className="text-base text-foreground">
              CROWDLENS is a real-time, privacy-first AI platform designed to predict and prevent
              crowd-related disasters by transforming passive CCTV networks into proactive public
              safety guardians.
            </p>
            <p>
              Leveraging computer vision, edge AI and predictive analytics, the system detects early
              warning signs of dangerous crowd behavior and structural overloads before they
              escalate into tragedies. Build a production-ready prototype that ingests live or
              recorded video, analyzes crowd dynamics in real time, predicts safety threats with
              under 2-second latency, and maintains absolute privacy — no facial recognition, no
              individual tracking.
            </p>
            <p className="panel px-4 py-3 font-mono text-xs text-primary">
              Core innovation: turn every camera into a predictive safety sensor — without ever
              identifying a single person.
            </p>
          </Section>

          <Section id="problem" index="02" title="The Invisible Crisis in India's Crowds">
            <p>
              India sees over 2,500 crowd-related incidents annually — 1,000+ deaths in five years,
              10,000+ injuries, and ₹5,000+ crores in economic loss. Despite 30M+ CCTVs, 99% of
              monitoring is reactive: guards watch hundreds of screens, structural risks are never
              monitored live, and no Indian city uses AI for crowd safety at scale.
            </p>
            <Table
              head={["Incident", "Year", "Location", "Casualties", "Root Cause", "AI Prevention"]}
              rows={incidents}
            />
            <p className="panel px-4 py-3 text-foreground">
              Current systems answer “What just happened?”. CROWDLENS must answer “What is about to
              happen — and where?”
            </p>
          </Section>

          <Section id="drivers" index="03" title="Problem Drivers">
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ["Urbanization & Mass Events", "600M+ urban population by 2030; religious gatherings draw 50M+ pilgrims annually; transport hubs handle millions daily with zero crowd intelligence."],
                ["Aging Infrastructure", "70% of bridges are 50+ years old; venues designed for 1980s crowd sizes; no real-time structural load monitoring."],
                ["Surveillance Without Intelligence", "Passive forensic-only cameras; 20-minute attention span means ~40% of critical events are missed."],
                ["Economic & Legal Pressure", "Organizers cut crowd-management costs; insurance spikes after incidents; no proactive mitigation tooling exists."],
                ["Global Lessons Ignored", "Seoul 2022 (158 dead) triggered nationwide AI monitoring; UK stadiums cut incidents 60%; Singapore predicts surges at 92% accuracy."],
                ["The Opportunity", "India does not need to reinvent the wheel — it needs to deploy it at scale before the next tragedy."],
              ].map(([t, d]) => (
                <div key={t} className="panel p-5">
                  <h3 className="mb-2 text-sm font-semibold text-foreground">{t}</h3>
                  <p className="text-xs leading-relaxed">{d}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section id="objectives" index="04" title="Objectives & Success Metrics">
            <p>
              Primary objective: a prototype that ingests feeds, analyzes crowd dynamics with CV and
              predictive models, predicts surges and structural overloads before they occur, and
              pushes actionable location-specific alerts in under 2 seconds.
            </p>
            <Table
              head={["Success Metric", "Target", "Why It Matters"]}
              rows={[
                ["Stampede Prediction Precision", "≥ 80%", "Fewer false alarms = trust from security teams"],
                ["Alert Latency", "< 2 seconds", "Faster than human reaction time"],
                ["Privacy Compliance", "100%", "No facial recognition, no individual tracking"],
                ["Structural Load Accuracy", "±15% of ground truth", "Prevents bridge/staircase collapses"],
                ["Crowd Density mAP", "≥ 0.78", "Accurate counting in dense scenes"],
              ]}
            />
            <Table
              head={["Stretch Goal", "Description"]}
              rows={[
                ["Multi-Camera Fusion", "Correlate angles for 3D crowd modeling"],
                ["Edge Deployment", "Raspberry Pi + Coral TPU, offline capable"],
                ["Mobile Responder App", "GPS-tagged alerts to security phones"],
                ["Historical Replay", "Scrubbable post-incident timelines"],
                ["Audio Fusion", "Microphone-based aggression detection"],
                ["Real-Life Demo", "Actual crowd footage with measurable accuracy (100 bonus marks)"],
              ]}
            />
          </Section>

          <Section id="taxonomy" index="05" title="Crowd Taxonomy & Event Context">
            <Table head={["Event Type", "Visual Signatures", "Risk Profile"]} rows={eventTypes} />
            <Table head={["Dynamics State", "Definition", "Visual Biomarkers"]} rows={states} />
          </Section>

          <Section id="engine" index="06" title="Analytics Engine: Detection & Prediction">
            <p>
              Demographic profiling is aggregate-only: age and group mix derived from silhouette
              gait and body proportions, reported as histograms per 5m × 5m grid cell. Never
              per-person records.
            </p>
            <Table head={["#", "Feature", "Source", "Physics Meaning"]} rows={features} />
            <div className="panel p-5">
              <h3 className="label-mono mb-3 text-foreground">Stampede Risk Index (SRI)</h3>
              <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-primary">{`SRI = 0.30 × f(density_ppm2)
    + 0.20 × f(pressure_proxy)
    + 0.15 × f(velocity_variance)
    + 0.15 × f(compressibility_index)
    + 0.10 × f(reverse_flow_ratio)
    + 0.05 × f(fallen_person_flag)
    + 0.05 × f(age_vulnerability_index)`}</pre>
              <p className="mt-4 text-xs">
                Prediction horizon: time-series forecast on the last 90 seconds of features. Output
                format: “Stampede risk critical in 4 minutes at Zone-B”.
              </p>
            </div>
            <div className="space-y-2">
              {levels.map(([range, name, action, color]) => (
                <div key={name} className="panel flex items-center gap-4 px-4 py-3">
                  <span className="w-20 font-mono text-xs text-muted-foreground">{range}</span>
                  <span className={`size-3 rounded-full ${color}`} />
                  <span className="w-24 font-mono text-xs text-foreground">{name}</span>
                  <span className="flex-1 text-xs">{action}</span>
                </div>
              ))}
            </div>
            <Table
              head={["Structural Signal", "Detection Method", "Threshold"]}
              rows={[
                ["Mass Load Estimate", "Headcount × 70kg avg", "vs. rated capacity (e.g. 5kN/m²)"],
                ["Dynamic Load Factor", "Rhythmic jumping/marching frequency", "Resonance if crowd freq ≈ natural freq"],
                ["Visual Deformation", "Motion magnification of handrail/deck", "> 2mm displacement"],
                ["Flow-Induced Vibration", "Camera shake frequency analysis", "Anomalous oscillation patterns"],
              ]}
            />
            <pre className="panel overflow-x-auto p-4 font-mono text-xs text-accent">{`IF mass_load > 0.80 × rated_capacity AND dynamic_factor > 1.5:
    TRIGGER "Structural Overload Warning"

IF visual_deformation > 2mm OR resonance_detected:
    TRIGGER "Immediate Evacuation of Structure"`}</pre>
          </Section>

          <Section id="tech" index="07" title="Technical Requirements">
            <Table
              head={["CV Component", "Recommended Models / Methods"]}
              rows={[
                ["People Detection", "YOLOv8 / RT-DETR / YOLO-NAS"],
                ["Multi-Object Tracking", "ByteTrack / OC-SORT (ephemeral IDs)"],
                ["Pose Estimation", "MoveNet / YOLOv8-pose"],
                ["Optical Flow", "Farneback / RAFT"],
                ["Motion Magnification", "Eulerian video magnification"],
              ]}
            />
            <Table
              head={["Backend Component", "Technology", "Purpose"]}
              rows={[
                ["Stream Processing", "Kafka / Redis Streams", "Multi-camera feed ingestion"],
                ["Time-Series DB", "InfluxDB / TimescaleDB", "Per-second feature storage"],
                ["Prediction API", "FastAPI", "SRI & structural alerts (<500ms)"],
                ["Geospatial Grid", "PostGIS / custom grid engine", "Pixel-to-real-world mapping"],
                ["Alert Bus", "WebSocket / SSE", "Push alerts to dashboards & mobile"],
              ]}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="panel p-5">
                <h3 className="label-mono mb-3 text-foreground">Dashboard must-haves</h3>
                <ul className="space-y-2 text-xs">
                  {[
                    "Multi-camera mosaic with color-coded zone overlays",
                    "Toggleable heatmaps: density, turbulence, stampede risk",
                    "Auto-classified event archetype badge with confidence",
                    "Dynamic crowd state panel (Passive → Panic)",
                    "Predictive SRI timeline with forecast line",
                    "Structural load gauge with resonance indicator",
                    "Auto-generated incident log",
                  ].map((f) => (
                    <li key={f}>— {f}</li>
                  ))}
                </ul>
              </div>
              <div className="panel p-5">
                <h3 className="label-mono mb-3 text-foreground">Privacy & ethics architecture</h3>
                <ul className="space-y-2 text-xs">
                  {[
                    "No facial recognition — gait/silhouette only",
                    "Ephemeral IDs, no persistence beyond frame sequence",
                    "Aggregate histograms per zone, no individual records",
                    "Audit trail of every alert with feature snapshot",
                    "Consent zones with visible anonymous-AI signage",
                  ].map((f) => (
                    <li key={f}>— {f}</li>
                  ))}
                </ul>
              </div>
            </div>
          </Section>

          <Section id="scoring" index="08" title="Evaluation & Scoring — 200 Marks">
            <Table head={["#", "Metric", "Target", "Marks"]} rows={baseScoring} />
            <Table
              head={["Bonus Category", "Criteria", "Max Marks"]}
              rows={[
                ["Innovation", "Novel algorithms, unique features, creative problem-solving", "40"],
                ["New Features", "Audio fusion, mobile app, edge deployment", "30"],
                ["Real-Life Demo", "Actual crowd footage with measurable accuracy", "30"],
              ]}
            />
            <p className="panel px-4 py-3 font-mono text-xs">
              Penalty — 48–72 hrs late: −10 marks · 72–96 hrs late: −20 marks
            </p>
          </Section>

          <Section id="deliverables" index="09" title="Deliverables">
            <Table head={["ID", "Item", "Details"]} rows={deliverables} />
          </Section>

          <Section id="timeline" index="10" title="48-Hour Sprint Timeline">
            <Table head={["Hours", "Phase", "Tasks", "Milestone"]} rows={timeline} />
            <p className="panel px-4 py-3 text-xs">
              Pro tip for 2-member teams — Member 1: CV pipeline + backend (hours 0–24). Member 2:
              dashboard + integration (hours 12–48). Overlap 12–24 on API contracts and data flow.
            </p>
          </Section>

          <Section id="judging" index="11" title="Judging Criteria">
            <Table head={["Criteria", "Weight", "What Wins"]} rows={judging} />
          </Section>

          <Section id="constraints" index="12" title="Constraints & Disclaimers">
            <ul className="space-y-3 text-xs">
              <li className="panel p-4">
                <strong className="text-foreground">Decision support only.</strong> Trained
                personnel must validate all alerts. CrowdLens augments human judgment; it does not
                replace it.
              </li>
              <li className="panel p-4">
                <strong className="text-foreground">Privacy is non-negotiable.</strong> If the
                database is breached, no individual may be identified or profiled. Aggregate
                histograms only.
              </li>
              <li className="panel p-4">
                <strong className="text-foreground">Synthetic data limitations.</strong> Models
                trained on synthetic scenes may not generalize to real festival densities, lighting
                or cultural clothing. Field validation is required.
              </li>
              <li className="panel p-4">
                <strong className="text-foreground">Bias awareness.</strong> Gait-based age
                estimation and clothing-based classification carry demographic bias risk. Document
                accuracy variance across attire and body types in your model card.
              </li>
              <li className="panel p-4">
                <strong className="text-foreground">Liability.</strong> CrowdLens provides
                probabilistic risk assessment only. Event organizers remain responsible for physical
                safety measures, capacity enforcement and emergency protocols.
              </li>
            </ul>
          </Section>
        </main>
      </div>

      <SiteFooter />
    </div>
  );
}
