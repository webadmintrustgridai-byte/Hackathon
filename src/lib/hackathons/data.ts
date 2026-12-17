import type { Hackathon, HackathonSchedule, HackathonStatus, Industry, Level, PublishState, Track } from "./types";
import { CONSTRUCTION_TECH_TRACKS } from "./construction-tech-tracks";

// Seed data for the Industry (Level 3) and participant Level entities. Admin → Industries
// and Admin → Levels persist edits to localStorage on top of this seed.
const DEFAULT_INDUSTRIES: Industry[] = [
  { id: "public-safety", slug: "public-safety", name: "Public Safety", description: "Crowd intelligence, disaster response, and civic safety AI.", icon: "🚨", status: "ACTIVE", displayOrder: 0 },
  { id: "construction", slug: "construction", name: "Construction", description: "Smart construction sites, digital twins, worker safety, and site robotics.", icon: "🏗️", status: "ACTIVE", displayOrder: 1 },
  { id: "medical", slug: "medical", name: "Medical", description: "Healthcare AI, medical imaging, and patient safety technology.", icon: "🩺", status: "ACTIVE", displayOrder: 2 },
  { id: "manufacturing", slug: "manufacturing", name: "Manufacturing", description: "Industrial automation, robotics, and factory digital twins.", icon: "🏭", status: "ACTIVE", displayOrder: 3 },
  { id: "railways", slug: "railways", name: "Railways", description: "Railway infrastructure, smart signalling, and predictive maintenance.", icon: "🚆", status: "ACTIVE", displayOrder: 4 },
  { id: "pharma", slug: "pharma", name: "Pharma", description: "Drug discovery, biotechnology, and pharmaceutical manufacturing AI.", icon: "💊", status: "ACTIVE", displayOrder: 5 },
];

const DEFAULT_LEVELS: Level[] = [
  { id: "level-1", slug: "level-1", name: "Level 1 — Foundation & School", description: "Entry-level challenges, civic vision, and foundational AI for schools & beginners.", displayOrder: 0, status: "ACTIVE" },
  { id: "level-2", slug: "level-2", name: "Level 2 — College & Engineering", description: "Rigorous 48-64 hour sprints for final-year engineering and college teams (200 Marks).", displayOrder: 1, status: "ACTIVE" },
  { id: "level-3", slug: "level-3", name: "Level 3 — University & Enterprise", description: "Deep-tech, edge TPU architectures, digital twins, and enterprise open innovation.", displayOrder: 2, status: "ACTIVE" },
];

// Seed data for every hackathon shown on the public site and hub. Admin → Hackathons
// persists edits to localStorage on top of this seed, so new industry hackathons can be
// created, edited, and published without any new page code.
const DEFAULT_HACKATHONS: Hackathon[] = [
  {
    id: "crowdlens",
    slug: "crowdlens",
    title: "CROWDLENS",
    industry: "Public Safety",
    industryId: "public-safety",
    levelId: "level-2",
    tagline: "AI-Powered Crowd Intelligence & Public Safety Platform",
    description:
      "Turn passive CCTV networks into predictive safety sensors that flag crowd surges and structural overloads in under two seconds — without identifying a single person.",
    status: "LIVE",
    publishState: "PUBLISHED",
    duration: "64 Hours",
    teamSize: "2 Members",
    maxScore: 200,
    registrationStatus: "OPEN",
    heroImage: "/images/crowdlens.jpg",
    technologyFocus: ["Computer Vision", "Predictive Analytics", "Edge AI", "Privacy-by-Design"],
    tracks: [],
    registrationConfig: { externalRoute: "/register" },
  },
  {
    id: "civic-safety-junior",
    slug: "civic-safety-junior",
    title: "CIVIC SAFETY JUNIOR",
    industry: "Public Safety",
    industryId: "public-safety",
    levelId: "level-1",
    tagline: "Smart Community Hazard & Crowd Alert App",
    description: "Build an accessible smartphone alert and hazard mapping prototype for school and local community disaster preparedness.",
    status: "UPCOMING",
    publishState: "PUBLISHED",
    duration: "24 Hours",
    teamSize: "2 Members",
    maxScore: 100,
    registrationStatus: "OPEN",
    heroImage: "https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=1200&q=80",
    technologyFocus: ["Web / Mobile", "Mapbox", "Geofencing", "Basic AI"],
    tracks: [],
    registrationConfig: { externalRoute: "/register" },
  },
  {
    id: "construction-tech-2026",
    slug: "construction-tech-2026",
    title: "CONSTRTECH HACKATHON 2026",
    industry: "Construction Technology",
    industryId: "construction",
    levelId: "level-2",
    tagline: "Phone-Only Edition — Construction Engineering Innovation",
    description:
      "2 members × 1 Android phone × 3 days. Every one of the 10 tracks must be solved using only a single Android smartphone's built-in hardware — no drones, no external sensors, no dev boards.",
    status: "UPCOMING",
    publishState: "PUBLISHED",
    duration: "3 Days (continuous)",
    teamSize: "2 Members",
    maxScore: 200,
    registrationStatus: "OPEN",
    heroImage: "/images/constrtech.jpg",
    technologyFocus: ["Android / Kotlin / Flutter", "TensorFlow Lite", "ARCore", "On-device ML", "CameraX"],
    overview:
      "Every track is solved using a single Android smartphone's own built-in hardware — camera, microphone, speaker, GPS, accelerometer, gyroscope, compass, proximity/ambient-light sensor, NFC, WiFi/Bluetooth/cellular radios, touchscreen, vibration motor, and the Android runtime itself. No drones, no external sensors, no Raspberry Pi/ESP32/Jetson/Arduino boards, no AR/VR headsets, no 3D-printers, no physical tags beyond paper/plastic QR codes, no LiDAR add-ons, and no wearables that aren't a phone on a lanyard. If a phone cannot already do it, the solution must simulate it in-app with on-screen data.",
    rules: [
      "The phone is the entire stack: capture via camera/mic/GPS/IMU, compute via on-device ML (TensorFlow Lite, MediaPipe, ML Kit) with cloud fallback for heavy models (< 50KB per call, < 30s per batch), output via a mobile app, a served web page, or a printed PDF from the app.",
      "No external hardware is allowed in the final demo — judges inspect the table, and a solution that needs more than the phone loses marks.",
      "A second phone in the same team counts as the same device pool; teams share one physical Android device.",
      "Allowed physical props: paper/printed QR codes, cardboard mock-ups, and any real space a phone can point at (site corner, parking lot, street). Props cannot embed electronics.",
      "Field-trial videos must be filmed outdoors or in a real environment, not only on an emulator — each track lists explicit field-trial requirements.",
      "Allowed external APIs: Google Maps Platform, OpenStreetMap Overpass, OpenWeatherMap, Copernicus, Firebase/Supabase free tier, HuggingFace Inference, Google Gemini/Vertex AI, OpenAI (limited free tier), and any Android built-in service.",
      "Privacy: any human face in a field video must be consented to or blurred. A PRIVACY.md file is required in every repository.",
      "No cloud-only demo: a solution that breaks when judges turn off the hotspot scores zero for Real-World Feasibility. At least one requirement per track must have a mandatory offline mode.",
    ],
    eligibility: ["Teams of exactly 2 members", "1 Android phone per team (API ≥ 27 / Android 8.1+, ARCore-eligible devices encouraged)"],
    deliverables: [
      "Video Demo — ≤ 7 min, unlisted YouTube/Vimeo link, opening with the phone alone on a table",
      "Field Trial Videos — at least two ≥ 60s real-environment clips per track, filmed while the app runs",
      "Demo Link — an Android APK download link or a mobile-optimised web app URL",
      "GitHub — clean repo, build instructions, README with permissions, model licenses, .gitignore hides keys",
      "Pitch Deck — 3-slide PDF (Problem → Solution → Field-Proof & Impact)",
      "Technical Brief — 2-page PDF with architecture diagram, phone-sensor map, tech stack, limitations, PRIVACY.md",
    ],
    tracks: CONSTRUCTION_TECH_TRACKS,
    registrationConfig: { externalRoute: "/register" },
  },
  {
    id: "healthcare",
    slug: "healthcare",
    title: "Medical / Healthcare Hackathon",
    industry: "Medical",
    industryId: "medical",
    levelId: "level-2",
    tagline: "AI Diagnostics, Clinical Triage & Patient Safety",
    description: "Build cutting-edge medical imaging AI, automated clinical vitals monitoring, and patient triage pipelines with privacy-first edge intelligence.",
    status: "COMING_SOON",
    publishState: "PUBLISHED",
    duration: "48 Hours",
    teamSize: "2-4 Members",
    maxScore: 200,
    registrationStatus: "NOT_OPEN",
    heroImage: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80",
    technologyFocus: ["Bio-Signals AI", "Medical Imaging", "Edge TPU", "DICOM Privacy"],
    tracks: [],
    comingSoon: true,
  },
  {
    id: "manufacturing",
    slug: "manufacturing",
    title: "Industrial Manufacturing Hackathon",
    industry: "Manufacturing",
    industryId: "manufacturing",
    levelId: "level-3",
    tagline: "Industrial IoT, Robotics & Smart Factory Digital Twins",
    description: "Design predictive vibration failure detectors, automated optical inspection models, and real-time factory telemetry analytics.",
    status: "COMING_SOON",
    publishState: "PUBLISHED",
    duration: "48 Hours",
    teamSize: "2-3 Members",
    maxScore: 200,
    registrationStatus: "NOT_OPEN",
    heroImage: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80",
    technologyFocus: ["Industrial IoT", "Digital Twin", "Computer Vision", "PLC Telemetry"],
    tracks: [],
    comingSoon: true,
  },
  {
    id: "railway",
    slug: "railway",
    title: "Railways & Transit Safety Hackathon",
    industry: "Railways",
    industryId: "railways",
    levelId: "level-2",
    tagline: "Track Anomaly Detection & Transit Crowd Flow",
    description: "Develop vision-based track obstacle identifiers, pantograph spark detection, and smart passenger transit flow controllers.",
    status: "COMING_SOON",
    publishState: "PUBLISHED",
    duration: "64 Hours",
    teamSize: "2 Members",
    maxScore: 200,
    registrationStatus: "NOT_OPEN",
    heroImage: "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1200&q=80",
    technologyFocus: ["LiDAR Analytics", "Obstacle Detection", "Smart Signalling"],
    tracks: [],
    comingSoon: true,
  },
  {
    id: "pharma",
    slug: "pharma",
    title: "Pharma & Biotech Hackathon",
    industry: "Pharma",
    industryId: "pharma",
    levelId: "level-3",
    tagline: "Molecular Screening & Batch Quality Assurance",
    description: "Apply deep learning to molecular property prediction, synthetic formulation verification, and cleanroom sensor compliance.",
    status: "COMING_SOON",
    publishState: "PUBLISHED",
    duration: "72 Hours",
    teamSize: "2-4 Members",
    maxScore: 200,
    registrationStatus: "NOT_OPEN",
    heroImage: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1200&q=80",
    technologyFocus: ["Cheminformatics", "Deep Learning", "GAMP 5 Validation"],
    tracks: [],
    comingSoon: true,
  },
];

const STORAGE_KEY = "tg_hackathons_registry_v1";

function readStore(): Hackathon[] {
  if (typeof window === "undefined") return DEFAULT_HACKATHONS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Hackathon[]) : DEFAULT_HACKATHONS;
  } catch {
    return DEFAULT_HACKATHONS;
  }
}

function writeStore(list: Hackathon[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (err) {
    console.error("LocalStorage write error:", err);
  }
}

export function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function getHackathons(): Hackathon[] {
  return readStore().map((h) => (h.autoStatus && h.schedule ? { ...h, status: computeAutoStatus(h.schedule) } : h));
}

export function getPublishedHackathons(): Hackathon[] {
  return getHackathons().filter((h) => h.publishState === "PUBLISHED");
}

export function getHackathonBySlug(slug: string): Hackathon | undefined {
  return getHackathons().find((h) => h.slug === slug);
}

export function getTrackBySlug(hackathonSlug: string, trackSlug: string) {
  const hackathon = getHackathonBySlug(hackathonSlug);
  const track = hackathon?.tracks.find((t) => t.slug === trackSlug);
  return { hackathon, track };
}

// ---- Admin CRUD: Hackathons ----

export function saveHackathon(hackathon: Hackathon): Hackathon {
  const list = getHackathons();
  const idx = list.findIndex((h) => h.id === hackathon.id);
  if (idx >= 0) {
    list[idx] = hackathon;
  } else {
    list.push(hackathon);
  }
  writeStore(list);
  return hackathon;
}

export function deleteHackathon(id: string): void {
  writeStore(getHackathons().filter((h) => h.id !== id));
}

export function duplicateHackathon(id: string): Hackathon | undefined {
  const list = getHackathons();
  const source = list.find((h) => h.id === id);
  if (!source) return undefined;
  const suffix = Math.random().toString(36).substring(2, 6);
  const copy: Hackathon = {
    ...source,
    id: `${source.id}-copy-${suffix}`,
    slug: `${source.slug}-copy-${suffix}`,
    title: `${source.title} (Copy)`,
    publishState: "DRAFT",
    tracks: source.tracks.map((t) => ({ ...t, id: `${t.id}-copy-${suffix}` })),
  };
  writeStore([...list, copy]);
  return copy;
}

export function setHackathonPublishState(id: string, publishState: PublishState): void {
  const list = getHackathons();
  const idx = list.findIndex((h) => h.id === id);
  if (idx < 0) return;
  list[idx] = { ...list[idx], publishState };
  writeStore(list);
}

// ---- Admin CRUD: Tracks ----

export function saveTrack(hackathonId: string, track: Track): Track | undefined {
  const list = getHackathons();
  const idx = list.findIndex((h) => h.id === hackathonId);
  if (idx < 0) return undefined;
  const tracks = list[idx].tracks;
  const trackIdx = tracks.findIndex((t) => t.id === track.id);
  if (trackIdx >= 0) {
    tracks[trackIdx] = track;
  } else {
    tracks.push(track);
  }
  list[idx] = { ...list[idx], tracks };
  writeStore(list);
  return track;
}

export function deleteTrack(hackathonId: string, trackId: string): void {
  const list = getHackathons();
  const idx = list.findIndex((h) => h.id === hackathonId);
  if (idx < 0) return;
  list[idx] = { ...list[idx], tracks: list[idx].tracks.filter((t) => t.id !== trackId) };
  writeStore(list);
}

export function reorderTrack(hackathonId: string, trackId: string, direction: "up" | "down"): void {
  const list = getHackathons();
  const idx = list.findIndex((h) => h.id === hackathonId);
  if (idx < 0) return;
  const tracks = [...list[idx].tracks];
  const pos = tracks.findIndex((t) => t.id === trackId);
  const swapWith = direction === "up" ? pos - 1 : pos + 1;
  if (pos < 0 || swapWith < 0 || swapWith >= tracks.length) return;
  [tracks[pos], tracks[swapWith]] = [tracks[swapWith], tracks[pos]];
  list[idx] = { ...list[idx], tracks };
  writeStore(list);
}

// ---- Scheduling engine ----

export function computeAutoStatus(schedule: HackathonSchedule, now: number = Date.now()): HackathonStatus {
  const t = (iso?: string) => (iso ? new Date(iso).getTime() : undefined);
  const regStart = t(schedule.registrationStart);
  const regEnd = t(schedule.registrationEnd);
  const hackStart = t(schedule.hackathonStart);
  const hackEnd = t(schedule.hackathonEnd);
  const subStart = t(schedule.submissionStart);
  const subEnd = t(schedule.submissionEnd);
  const judgeStart = t(schedule.judgingStart);
  const judgeEnd = t(schedule.judgingEnd);
  const winnerAt = t(schedule.winnerAnnouncement);

  if (winnerAt !== undefined && now >= winnerAt) return "COMPLETED";
  if (judgeEnd !== undefined && now >= judgeEnd) return "RESULTS_PENDING";
  if (judgeStart !== undefined && now >= judgeStart) return "JUDGING";
  if (subEnd !== undefined && now >= subEnd) return "JUDGING";
  if (subStart !== undefined && now >= subStart) return "SUBMISSIONS_OPEN";
  if (hackEnd !== undefined && now >= hackEnd) return "SUBMISSIONS_OPEN";
  if (hackStart !== undefined && now >= hackStart) return "LIVE";
  if (regEnd !== undefined && now >= regEnd) return "REGISTRATION_CLOSED";
  if (regStart !== undefined && now >= regStart) return "REGISTRATION_OPEN";
  return "UPCOMING";
}

const MILESTONE_LABELS: Partial<Record<keyof HackathonSchedule, string>> = {
  registrationStart: "Registration opens in",
  registrationEnd: "Registration closes in",
  hackathonStart: "Hackathon starts in",
  hackathonEnd: "Hackathon ends in",
  submissionStart: "Submissions open in",
  submissionEnd: "Submission deadline in",
  judgingStart: "Judging starts in",
  judgingEnd: "Judging ends in",
  winnerAnnouncement: "Winners announced in",
};

export function getNextMilestone(schedule: HackathonSchedule, now: number = Date.now()): { label: string; targetIso: string } | null {
  let best: { label: string; targetIso: string; time: number } | null = null;
  for (const key of Object.keys(MILESTONE_LABELS) as (keyof HackathonSchedule)[]) {
    const iso = schedule[key];
    if (!iso || typeof iso !== "string") continue;
    const time = new Date(iso).getTime();
    if (time > now && (!best || time < best.time)) {
      best = { label: MILESTONE_LABELS[key]!, targetIso: iso, time };
    }
  }
  return best ? { label: best.label, targetIso: best.targetIso } : null;
}

// ---- Admin CRUD: Industries ----

const INDUSTRIES_KEY = "tg_industries_registry_v1";

function readIndustries(): Industry[] {
  if (typeof window === "undefined") return DEFAULT_INDUSTRIES;
  try {
    const raw = localStorage.getItem(INDUSTRIES_KEY);
    return raw ? (JSON.parse(raw) as Industry[]) : DEFAULT_INDUSTRIES;
  } catch {
    return DEFAULT_INDUSTRIES;
  }
}

function writeIndustries(list: Industry[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(INDUSTRIES_KEY, JSON.stringify(list));
  } catch (err) {
    console.error("LocalStorage write error:", err);
  }
}

export function getIndustries(): Industry[] {
  return [...readIndustries()].sort((a, b) => a.displayOrder - b.displayOrder);
}

export function getActiveIndustries(): Industry[] {
  return getIndustries().filter((i) => i.status === "ACTIVE");
}

export function getIndustryBySlug(slug: string): Industry | undefined {
  return getIndustries().find((i) => i.slug === slug);
}

export function saveIndustry(industry: Industry): Industry {
  const list = readIndustries();
  const idx = list.findIndex((i) => i.id === industry.id);
  if (idx >= 0) list[idx] = industry;
  else list.push(industry);
  writeIndustries(list);
  return industry;
}

export function deleteIndustry(id: string): void {
  writeIndustries(readIndustries().filter((i) => i.id !== id));
}

// ---- Admin CRUD: Levels ----

const LEVELS_KEY = "tg_levels_registry_v1";

function readLevels(): Level[] {
  if (typeof window === "undefined") return DEFAULT_LEVELS;
  try {
    const raw = localStorage.getItem(LEVELS_KEY);
    return raw ? (JSON.parse(raw) as Level[]) : DEFAULT_LEVELS;
  } catch {
    return DEFAULT_LEVELS;
  }
}

function writeLevels(list: Level[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LEVELS_KEY, JSON.stringify(list));
  } catch (err) {
    console.error("LocalStorage write error:", err);
  }
}

export function getLevels(): Level[] {
  return [...readLevels()].sort((a, b) => a.displayOrder - b.displayOrder);
}

export function getActiveLevels(): Level[] {
  return getLevels().filter((l) => l.status === "ACTIVE");
}

export function saveLevel(level: Level): Level {
  const list = readLevels();
  const idx = list.findIndex((l) => l.id === level.id);
  if (idx >= 0) list[idx] = level;
  else list.push(level);
  writeLevels(list);
  return level;
}

export function deleteLevel(id: string): void {
  writeLevels(readLevels().filter((l) => l.id !== id));
}
