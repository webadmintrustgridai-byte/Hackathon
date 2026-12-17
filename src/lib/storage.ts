import { centralAuth } from "./central-client";

export const HACKATHON_DEADLINE_ISO = "2026-09-03T23:59:00+05:30";

export const HACKATHON_GROUPS = [
  "Group A — Crowd Analytics & Density Vision",
  "Group B — Structural & Mass Overload Safety",
  "Group C — Emergency Evacuation & PA Intelligence",
  "Group D — General AI & Public Safety"
];

export interface User {
  id: string;
  email: string;
  mobile: string;
  role: "user" | "admin";
  created_at: string;
  last_login_at: string;
}

export interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  mobile: string;
  dob?: string;
  gender?: string;
  college_name: string;
  state: string;
  city: string;
  degree: string; // B.E., B.Tech, etc.
  department: string; // Branch
  current_year: string; // Academic Year
  graduation_year: string;
  hackathon_group?: string; // Hackathon Group
  jee_mains?: string;
  bitsat?: string;
  gate?: string;
  maths_mark?: string;
  physics_mark?: string;
  chemistry_mark?: string;
  mpc_percentage?: string;
  cgpa?: string;
  cgpa_scale?: string;
  video_profile_url: string;
  profile_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface TeamMember {
  id: string;
  team_id: string;
  user_id?: string;
  role: "leader" | "member";
  full_name: string;
  email: string;
  mobile: string;
  college_name: string;
  state: string;
  city: string;
  degree: string;
  department: string;
  current_year?: string;
  graduation_year: string;
  jee_mains?: string;
  bitsat?: string;
  gate?: string;
  maths_mark?: string;
  physics_mark?: string;
  chemistry_mark?: string;
  mpc_percentage?: string;
  cgpa?: string;
  cgpa_scale?: string;
  video_profile_url: string;
}

export interface Team {
  id: string;
  team_name: string;
  hackathon_group?: string;
  leader_user_id: string;
  challenge_id: string;
  members: TeamMember[];
  created_at: string;
}

export type SubmissionStatus = "Not Started" | "Draft" | "Ready to Submit" | "Submitted" | "Submission Closed";

export interface Submission {
  id: string;
  submission_code: string; // TG-CROWD-2026-XXXXX
  team_id: string;
  team_name: string;
  hackathon_group?: string;
  project_name: string;
  short_description: string;
  detailed_description: string;
  github_url: string;
  website_url: string;
  presentation_video_url: string;
  demo_video_url: string;
  member1_video_profile_url: string;
  member2_video_profile_url?: string;
  architecture_url?: string;
  dataset_url?: string;
  documentation_url?: string;
  status: SubmissionStatus;
  first_submitted_at?: string;
  last_updated_at: string;
  created_at: string;
}

export interface AdminStats {
  registered_participants: number;
  registered_teams: number;
  profiles_completed: number;
  draft_submissions: number;
  final_submissions: number;
  incomplete_teams: number;
}

export interface HackathonChallenge {
  id: string;
  title: string;
  short_description: string;
  level: string; // e.g. Level 2
  marks: number; // e.g. 200
  duration: string; // e.g. 64H Sprint
  deadline: string;
  status: "Active" | "Closed" | "Upcoming";
  created_at: string;
}

export interface HackathonGroupItem {
  id: string;
  name: string;
  description: string;
  track_code: string;
  max_teams: number;
  created_at: string;
}

const STORAGE_KEYS = {
  USERS: "tg_hackathon_users",
  PROFILES: "tg_hackathon_profiles",
  TEAMS: "tg_hackathon_teams",
  SUBMISSIONS: "tg_hackathon_submissions",
  CHALLENGES: "tg_hackathon_challenges",
  GROUPS: "tg_hackathon_groups",
  SESSION: "tg_hackathon_session",
  GOOGLE_SHEET_WEBHOOK: "tg_hackathon_gsheet_webhook"
};

function getItem<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error("LocalStorage write error:", err);
  }
}

/** Removes passwords that earlier versions of this site stored in the browser. */
export function seedInitialData(): void {
  if (typeof window === "undefined") return;
  for (const key of [STORAGE_KEYS.USERS, STORAGE_KEYS.SESSION]) {
    const raw = localStorage.getItem(key);
    if (raw?.includes('"password_hash"')) {
      const clean = JSON.parse(raw, (name, value) => (name === "password_hash" ? undefined : value));
      setItem(key, clean);
    }
  }
}

// User CRUD
export function getUsers(): User[] {
  seedInitialData();
  const users = getItem<User[]>(STORAGE_KEYS.USERS, []);
  // Deduplicate users array by email & exclude test typos
  const uniqueUsersMap = new Map<string, User>();
  for (const u of users) {
    const key = u.email.toLowerCase().trim();
    if (key.includes("rubamvpr") || key.includes("rubamvrp")) {
      continue;
    }
    if (!uniqueUsersMap.has(key)) {
      uniqueUsersMap.set(key, u);
    }
  }
  return Array.from(uniqueUsersMap.values());
}

export function saveUser(user: User): void {
  const users = getUsers();
  const normEmail = user.email.toLowerCase().trim();
  const normMobile = user.mobile.trim();
  const existingIdx = users.findIndex(
    (u) => u.id === user.id || u.email.toLowerCase().trim() === normEmail || u.mobile.trim() === normMobile
  );
  if (existingIdx >= 0) {
    users[existingIdx] = { ...users[existingIdx], ...user };
  } else {
    users.push(user);
  }
  setItem(STORAGE_KEYS.USERS, users);
}

// Profile CRUD
export function getProfiles(): Profile[] {
  seedInitialData();
  const profiles = getItem<Profile[]>(STORAGE_KEYS.PROFILES, []);
  const uniqueMap = new Map<string, Profile>();
  for (const p of profiles) {
    if (!uniqueMap.has(p.user_id)) {
      uniqueMap.set(p.user_id, p);
    }
  }
  return Array.from(uniqueMap.values());
}

export function getProfileByUserId(userId: string): Profile | undefined {
  return getProfiles().find((p) => p.user_id === userId);
}

export function saveProfile(profile: Profile): void {
  const profiles = getProfiles();
  const idx = profiles.findIndex((p) => p.id === profile.id || p.user_id === profile.user_id);
  if (idx >= 0) {
    profiles[idx] = { ...profiles[idx], ...profile, updated_at: new Date().toISOString() };
  } else {
    profiles.push(profile);
  }
  setItem(STORAGE_KEYS.PROFILES, profiles);
}

export function deleteProfileByUserId(userId: string): void {
  const profiles = getProfiles().filter((p) => p.user_id !== userId);
  setItem(STORAGE_KEYS.PROFILES, profiles);
}

// Team CRUD
export function getTeams(): Team[] {
  seedInitialData();
  const teams = getItem<Team[]>(STORAGE_KEYS.TEAMS, []);
  const uniqueMap = new Map<string, Team>();
  for (const t of teams) {
    const key = t.leader_user_id || t.id;
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, t);
    }
  }
  return Array.from(uniqueMap.values());
}

export function getTeamByUserId(userId: string): Team | undefined {
  return getTeams().find(
    (t) => t.leader_user_id === userId || t.members.some((m) => m.user_id === userId || m.email === getProfileByUserId(userId)?.email)
  );
}

export function saveTeam(team: Team): void {
  const teams = getTeams();
  const idx = teams.findIndex((t) => t.id === team.id || t.leader_user_id === team.leader_user_id);
  if (idx >= 0) {
    teams[idx] = { ...teams[idx], ...team };
  } else {
    teams.push(team);
  }
  setItem(STORAGE_KEYS.TEAMS, teams);
}

// Submission CRUD
export function getSubmissions(): Submission[] {
  seedInitialData();
  const subs = getItem<Submission[]>(STORAGE_KEYS.SUBMISSIONS, []);
  const uniqueMap = new Map<string, Submission>();
  for (const s of subs) {
    const key = s.team_id || s.id;
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, s);
    }
  }
  return Array.from(uniqueMap.values());
}

export function getSubmissionByTeamId(teamId: string): Submission | undefined {
  return getSubmissions().find((s) => s.team_id === teamId);
}

export function saveSubmission(sub: Submission): void {
  const subs = getSubmissions();
  const idx = subs.findIndex((s) => s.id === sub.id || s.team_id === sub.team_id || (s.submission_code && s.submission_code === sub.submission_code));
  if (idx >= 0) {
    subs[idx] = { ...subs[idx], ...sub, last_updated_at: new Date().toISOString() };
  } else {
    subs.push(sub);
  }
  setItem(STORAGE_KEYS.SUBMISSIONS, subs);
}

// Admin Stats
export function getAdminStats(): AdminStats {
  const users = getUsers().filter((u) => u.role !== "admin");
  const teams = getTeams();
  const profiles = getProfiles();
  const submissions = getSubmissions();

  const completedProfiles = profiles.filter((p) => p.profile_completed).length;
  const draftSubs = submissions.filter((s) => s.status === "Draft").length;
  const finalSubs = submissions.filter((s) => s.status === "Submitted").length;
  const incompleteTeams = teams.filter((t) => t.members.length < 2).length;

  return {
    registered_participants: users.length,
    registered_teams: teams.length,
    profiles_completed: completedProfiles,
    draft_submissions: draftSubs,
    final_submissions: finalSubs,
    incomplete_teams: incompleteTeams
  };
}

export function deleteUser(userId: string): void {
  const users = getUsers().filter((u) => u.id !== userId);
  setItem(STORAGE_KEYS.USERS, users);
}

export function deleteTeam(teamId: string): void {
  const teams = getTeams().filter((t) => t.id !== teamId);
  setItem(STORAGE_KEYS.TEAMS, teams);
}

export function deleteSubmission(subId: string): void {
  const subs = getSubmissions().filter((s) => s.id !== subId);
  setItem(STORAGE_KEYS.SUBMISSIONS, subs);
}

// Challenges CRUD
export function getChallenges(): HackathonChallenge[] {
  const defaults: HackathonChallenge[] = [
    {
      id: "ch_crowdlens",
      title: "CROWDLENS — AI-Powered Crowd Intelligence & Public Safety Platform",
      short_description: "Real-time edge crowd density & stampede risk index predictor built with YOLOv8 & Optical Flow for public safety.",
      level: "Level 2",
      marks: 200,
      duration: "64H Hackathon Sprint",
      deadline: "2026-09-03T23:59:00+05:30",
      status: "Active",
      created_at: new Date().toISOString()
    }
  ];
  return getItem<HackathonChallenge[]>(STORAGE_KEYS.CHALLENGES, defaults);
}

export function saveChallenge(ch: HackathonChallenge): void {
  const list = getChallenges();
  const idx = list.findIndex((c) => c.id === ch.id);
  if (idx >= 0) {
    list[idx] = ch;
  } else {
    list.push(ch);
  }
  setItem(STORAGE_KEYS.CHALLENGES, list);
}

export function deleteChallenge(chId: string): void {
  const list = getChallenges().filter((c) => c.id !== chId);
  setItem(STORAGE_KEYS.CHALLENGES, list);
}

// Groups CRUD
export function getHackathonGroupsList(): HackathonGroupItem[] {
  const defaults: HackathonGroupItem[] = [
    {
      id: "grp_a",
      name: "Group A — Crowd Analytics & Density Vision",
      description: "Real-time spatial density prediction, heatmaps, and optical flow velocity tracking.",
      track_code: "GRP-A-CROWD",
      max_teams: 50,
      created_at: new Date().toISOString()
    },
    {
      id: "grp_b",
      name: "Group B — Structural & Mass Overload Safety",
      description: "Structural resonance, overpass weight limits, and physical load monitoring.",
      track_code: "GRP-B-STRUCT",
      max_teams: 50,
      created_at: new Date().toISOString()
    },
    {
      id: "grp_c",
      name: "Group C — Emergency Evacuation & PA Intelligence",
      description: "AI-guided evacuation routing, public address integration, and panic reduction.",
      track_code: "GRP-C-EVAC",
      max_teams: 50,
      created_at: new Date().toISOString()
    },
    {
      id: "grp_d",
      name: "Group D — General AI & Public Safety",
      description: "Edge IoT integration, multi-camera fusion, and autonomous safety alerts.",
      track_code: "GRP-D-GENAI",
      max_teams: 50,
      created_at: new Date().toISOString()
    }
  ];
  return getItem<HackathonGroupItem[]>(STORAGE_KEYS.GROUPS, defaults);
}

export function saveHackathonGroup(group: HackathonGroupItem): void {
  const list = getHackathonGroupsList();
  const idx = list.findIndex((g) => g.id === group.id);
  if (idx >= 0) {
    list[idx] = group;
  } else {
    list.push(group);
  }
  setItem(STORAGE_KEYS.GROUPS, list);
}

export function deleteHackathonGroup(groupId: string): void {
  const list = getHackathonGroupsList().filter((g) => g.id !== groupId);
  setItem(STORAGE_KEYS.GROUPS, list);
}

// Session management
export function getCurrentSession(): User | null {
  return getItem<User | null>(STORAGE_KEYS.SESSION, null);
}

export function setCurrentSession(user: User | null): void {
  setItem(STORAGE_KEYS.SESSION, user);
}

// Google Sheets Integration
export function getGoogleSheetWebhookUrl(): string {
  return getItem<string>(STORAGE_KEYS.GOOGLE_SHEET_WEBHOOK, "");
}

export function getGoogleSheetUrl(): string {
  const envUrl = import.meta.env.VITE_GOOGLE_SHEET_URL;
  return envUrl || "";
}

export function getGoogleSheetId(): string {
  const envId = import.meta.env.VITE_GOOGLE_SHEET_ID;
  return envId || "";
}

export function saveGoogleSheetWebhookUrl(url: string): void {
  setItem(STORAGE_KEYS.GOOGLE_SHEET_WEBHOOK, url);
}

/** Everything is saved in Supabase already; this sends what the Google Sheet is still missing. */
export async function syncDataToGoogleSheet(): Promise<{ success: boolean; message: string }> {
  const reply = await centralAuth.sendWaiting();
  if (!reply.success) {
    return { success: false, message: reply.message || "Failed to reach the Google Sheet." };
  }
  if (reply["pending"] > 0) {
    return { success: false, message: `${reply["pending"]} record(s) are still waiting. They are sent again automatically.` };
  }
  return { success: true, message: `Google Sheet is up to date (${reply["synced"]} waiting record(s) sent).` };
}

export { default as GOOGLE_APPS_SCRIPT_CODE } from "../../google-apps-script.gs?raw";
