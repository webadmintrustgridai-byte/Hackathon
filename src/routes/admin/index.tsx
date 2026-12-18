import React, { useState, useMemo } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { useAuth } from "@/lib/auth-context";
import {
  getAdminStats,
  getSubmissions,
  getTeams,
  getProfiles,
  getUsers,
  getHackathonGroupsList,
  getGoogleSheetWebhookUrl,
  getGoogleSheetUrl,
  getGoogleSheetId,
  saveGoogleSheetWebhookUrl,
  syncDataToGoogleSheet,
  GOOGLE_APPS_SCRIPT_CODE,
  getSubmissionByTeamId,
  deleteUser,
  deleteProfileByUserId,
  deleteTeam,
  deleteSubmission,
  User
} from "@/lib/storage";
import { INDIAN_STATES_AND_UTS } from "@/lib/indian-data";
import {
  getHackathons,
  saveHackathon,
  deleteHackathon,
  duplicateHackathon,
  setHackathonPublishState,
  saveTrack,
  deleteTrack,
  reorderTrack,
  slugify,
  getIndustries,
  getActiveLevels,
  computeAutoStatus,
} from "@/lib/hackathons/data";
import { SCORING_BREAKDOWN, STANDARD_DELIVERABLES } from "@/lib/hackathons/construction-tech-tracks";
import type { Hackathon, HackathonSchedule, HackathonStatus, PublishState, RegistrationStatus, Track, TrackRequirement } from "@/lib/hackathons/types";
import { IndustriesManager, LevelsManager } from "@/components/admin/industry-level-manager";

export const Route = createFileRoute("/admin/")({
  component: AdminPage,
});

type AdminTab = "dashboard" | "hackathons" | "industries" | "levels" | "gsheet";

// ---- Hackathon admin form helpers ----

interface HackathonFormState {
  slug: string;
  title: string;
  industryId: string;
  levelId: string;
  tagline: string;
  description: string;
  status: HackathonStatus;
  autoStatus: boolean;
  publishState: PublishState;
  duration: string;
  teamSize: string;
  maxScore: number;
  registrationStatus: RegistrationStatus;
  technologyFocusText: string;
  overview: string;
  rulesText: string;
  eligibilityText: string;
  deliverablesText: string;
  heroImage: string;
  registrationStart: string;
  registrationEnd: string;
  hackathonStart: string;
  hackathonEnd: string;
  submissionStart: string;
  submissionEnd: string;
  judgingStart: string;
  judgingEnd: string;
  winnerAnnouncement: string;
}

function emptyHackathonForm(): HackathonFormState {
  return {
    slug: "",
    title: "",
    industryId: "",
    levelId: "",
    tagline: "",
    description: "",
    status: "UPCOMING",
    autoStatus: false,
    publishState: "DRAFT",
    duration: "",
    teamSize: "2 Members",
    maxScore: 200,
    registrationStatus: "NOT_OPEN",
    technologyFocusText: "",
    overview: "",
    rulesText: "",
    eligibilityText: "",
    deliverablesText: "",
    heroImage: "",
    registrationStart: "",
    registrationEnd: "",
    hackathonStart: "",
    hackathonEnd: "",
    submissionStart: "",
    submissionEnd: "",
    judgingStart: "",
    judgingEnd: "",
    winnerAnnouncement: "",
  };
}

function hackathonToForm(h: Hackathon): HackathonFormState {
  const s = h.schedule;
  return {
    slug: h.slug,
    title: h.title,
    industryId: h.industryId ?? "",
    levelId: h.levelId ?? "",
    tagline: h.tagline,
    description: h.description,
    status: h.status,
    autoStatus: h.autoStatus ?? false,
    publishState: h.publishState,
    duration: h.duration,
    teamSize: h.teamSize,
    maxScore: h.maxScore,
    registrationStatus: h.registrationStatus,
    technologyFocusText: h.technologyFocus.join(", "),
    overview: h.overview ?? "",
    rulesText: (h.rules ?? []).join("\n"),
    eligibilityText: (h.eligibility ?? []).join("\n"),
    deliverablesText: (h.deliverables ?? []).join("\n"),
    heroImage: h.heroImage ?? "",
    registrationStart: s?.registrationStart ?? "",
    registrationEnd: s?.registrationEnd ?? "",
    hackathonStart: s?.hackathonStart ?? "",
    hackathonEnd: s?.hackathonEnd ?? "",
    submissionStart: s?.submissionStart ?? "",
    submissionEnd: s?.submissionEnd ?? "",
    judgingStart: s?.judgingStart ?? "",
    judgingEnd: s?.judgingEnd ?? "",
    winnerAnnouncement: s?.winnerAnnouncement ?? "",
  };
}

interface TrackFormState {
  id: string;
  slug: string;
  title: string;
  emoji: string;
  shortDescription: string;
  problemStatement: string;
  requirements: TrackRequirement[];
  expectedOutcomesText: string;
  bonus: string;
  technologiesText: string;
  dataSources: string;
  fieldTrialRequirementsText: string;
  privacyRequirements: string;
  status: PublishState;
  maxScore: number;
}

function emptyTrackForm(): TrackFormState {
  return {
    id: "",
    slug: "",
    title: "",
    emoji: "",
    shortDescription: "",
    problemStatement: "",
    requirements: [],
    expectedOutcomesText: "",
    bonus: "",
    technologiesText: "",
    dataSources: "",
    fieldTrialRequirementsText: "",
    privacyRequirements: "",
    status: "DRAFT",
    maxScore: 200,
  };
}

function trackToForm(t: Track): TrackFormState {
  return {
    id: t.id,
    slug: t.slug,
    title: t.title,
    emoji: t.emoji ?? "",
    shortDescription: t.shortDescription,
    problemStatement: t.problemStatement,
    requirements: t.requirements,
    expectedOutcomesText: t.expectedOutcomes.join("\n"),
    bonus: t.bonus,
    technologiesText: t.technologies.join(", "),
    dataSources: t.dataSources ?? "",
    fieldTrialRequirementsText: (t.fieldTrialRequirements ?? []).join("\n"),
    privacyRequirements: t.privacyRequirements ?? "",
    status: t.status,
    maxScore: t.maxScore,
  };
}

function AdminPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedState, setSelectedState] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [selectedGroup, setSelectedGroup] = useState("ALL");

  // Inspection modal state for clicking each user
  const [selectedUserModal, setSelectedUserModal] = useState<any | null>(null);
  const [participantMsg, setParticipantMsg] = useState("");

  // Hackathon management state
  const [hackathonsVersion, setHackathonsVersion] = useState(0);
  const [hackathonMsg, setHackathonMsg] = useState("");
  const [hackathonForm, setHackathonForm] = useState<{ isNew: boolean; original: Hackathon | null; data: HackathonFormState } | null>(null);
  const [expandedHackathonId, setExpandedHackathonId] = useState<string | null>(null);
  const [trackForm, setTrackForm] = useState<{ hackathonId: string; data: TrackFormState } | null>(null);

  const refreshHackathons = () => setHackathonsVersion((v) => v + 1);

  // Google Sheets Integration State
  const [webhookUrlInput, setWebhookUrlInput] = useState(() => getGoogleSheetWebhookUrl());
  const [syncStatusMsg, setSyncStatusMsg] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const handleSaveWebhookUrl = (e: React.FormEvent) => {
    e.preventDefault();
    saveGoogleSheetWebhookUrl(webhookUrlInput.trim());
    setSyncStatusMsg("Noted in this browser. The address in use is the server setting APPS_SCRIPT_URL.");
  };

  const handleSyncAllToGoogleSheet = async () => {
    setIsSyncing(true);
    setSyncStatusMsg("Syncing data to Google Sheet...");
    const res = await syncDataToGoogleSheet();
    setIsSyncing(false);
    setSyncStatusMsg(res.success ? `✓ ${res.message}` : `⚠️ ${res.message}`);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 3000);
  };

  // Data fetching
  const stats = getAdminStats();
  const submissions = getSubmissions();
  const teams = getTeams();
  const profiles = getProfiles();
  const usersList = getUsers();
  const groupsList = getHackathonGroupsList();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- re-read from the store whenever a CRUD action bumps the version
  const hackathonsList = useMemo(() => getHackathons(), [hackathonsVersion]);

  const handleLogoutAdmin = () => {
    logout();
    navigate({ to: "/login" });
  };

  // Mapped Table Data
  const tableData = useMemo(() => {
    // Deduplicate non-admin users by email
    const filteredUsers = usersList.filter((u) => {
      const em = u.email.trim().toLowerCase();
      return u.role !== "admin" && !em.includes("rubamvpr") && !em.includes("rubamvrp");
    });

    const uniqueUsersMap = new Map<string, User>();
    for (const u of filteredUsers) {
      const key = u.email.trim().toLowerCase();
      if (!uniqueUsersMap.has(key)) {
        uniqueUsersMap.set(key, u);
      }
    }

    const rows = Array.from(uniqueUsersMap.values()).map((usr, idx) => {
      const prof = profiles.find((p) => p.user_id === usr.id || p.email.toLowerCase() === usr.email.toLowerCase());
      const tm = teams.find((t) => t.leader_user_id === usr.id || t.members.some((m) => m.user_id === usr.id || m.email.toLowerCase() === usr.email.toLowerCase()));
      const sub = tm ? submissions.find((s) => s.team_id === tm.id) : undefined;
      const mem1 = tm?.members[0];
      const mem2 = tm?.members[1];

      return {
        id: sub?.submission_code || `PARTICIPANT-${100 + idx}`,
        user_id: usr.id,
        team_id: tm?.id || "N/A",
        team_name: tm?.team_name || "Individual Participant",
        hackathon_group: prof?.hackathon_group || tm?.hackathon_group || "Group A — Crowd Analytics & Density Vision",
        p1_name: prof?.full_name || mem1?.full_name || usr.email.split("@")[0],
        p1_email: usr.email,
        p1_mobile: usr.mobile,
        p1_degree: prof?.degree || mem1?.degree || "B.E. / B.Tech",
        p1_branch: prof?.department || mem1?.department || "N/A",
        p1_year: prof?.current_year || mem1?.current_year || "N/A",
        p2_name: mem2?.full_name || "N/A",
        p2_email: mem2?.email || "N/A",
        p2_mobile: mem2?.mobile || "N/A",
        p2_college: mem2?.college_name || "N/A",
        p2_degree: mem2?.degree || "N/A",
        p2_branch: mem2?.department || "N/A",
        p2_year: mem2?.current_year || "N/A",
        college: prof?.college_name || mem1?.college_name || "N/A",
        state: prof?.state || mem1?.state || "N/A",
        city: prof?.city || mem1?.city || "N/A",
        jee_mains: prof?.jee_mains || "N/A",
        bitsat: prof?.bitsat || "N/A",
        gate: prof?.gate || "N/A",
        mpc_marks: prof?.mpc_percentage || "N/A",
        cgpa: prof?.cgpa ? `${prof.cgpa} / ${prof.cgpa_scale || 10}` : "N/A",
        p1_video: prof?.video_profile_url || sub?.member1_video_profile_url || "N/A",
        p2_video: mem2?.video_profile_url || sub?.member2_video_profile_url || "N/A",
        github_url: sub?.github_url || "N/A",
        website_url: sub?.website_url || "N/A",
        presentation_url: sub?.presentation_video_url || "N/A",
        demo_url: sub?.demo_video_url || "N/A",
        project_name: sub?.project_name || "N/A",
        short_description: sub?.short_description || "N/A",
        detailed_description: sub?.detailed_description || "N/A",
        status: sub?.status || (prof?.profile_completed ? "Ready to Submit" : "Not Started"),
        submitted_at: sub?.first_submitted_at ? new Date(sub.first_submitted_at).toLocaleString("en-IN") : "N/A",
        updated_at: sub?.last_updated_at ? new Date(sub.last_updated_at).toLocaleString("en-IN") : "N/A"
      };
    });

    return rows;
  }, [usersList, submissions, teams, profiles]);

  const filteredData = useMemo(() => {
    return tableData.filter((row) => {
      const matchSearch =
        !searchTerm ||
        row.team_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (row.p1_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.p1_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.college.toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.hackathon_group.toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.id.toLowerCase().includes(searchTerm.toLowerCase());

      const matchState = selectedState === "ALL" || row.state === selectedState;
      const matchStatus = selectedStatus === "ALL" || row.status === selectedStatus;
      const matchGroup = selectedGroup === "ALL" || row.hackathon_group === selectedGroup;

      return matchSearch && matchState && matchStatus && matchGroup;
    });
  }, [tableData, searchTerm, selectedState, selectedStatus, selectedGroup]);

  // Actions
  const openCreateHackathon = () => {
    setHackathonForm({ isNew: true, original: null, data: emptyHackathonForm() });
  };

  const openEditHackathon = (h: Hackathon) => {
    setHackathonForm({ isNew: false, original: h, data: hackathonToForm(h) });
  };

  const closeHackathonForm = () => setHackathonForm(null);

  const handleSaveHackathonForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hackathonForm) return;
    const { isNew, original, data } = hackathonForm;
    const slug = slugify(data.slug || data.title);
    const id = isNew ? `${slug}-${Math.random().toString(36).substring(2, 6)}` : original!.id;
    const industryName = getIndustries().find((i) => i.id === data.industryId)?.name ?? original?.industry ?? "";

    const schedule: HackathonSchedule = {
      timezone: "Asia/Kolkata",
      registrationStart: data.registrationStart || undefined,
      registrationEnd: data.registrationEnd || undefined,
      hackathonStart: data.hackathonStart || undefined,
      hackathonEnd: data.hackathonEnd || undefined,
      submissionStart: data.submissionStart || undefined,
      submissionEnd: data.submissionEnd || undefined,
      judgingStart: data.judgingStart || undefined,
      judgingEnd: data.judgingEnd || undefined,
      winnerAnnouncement: data.winnerAnnouncement || undefined,
    };

    const merged: Hackathon = {
      ...(original ?? { tracks: [] as Track[] }),
      id,
      slug,
      title: data.title,
      industry: industryName,
      industryId: data.industryId || undefined,
      levelId: data.levelId || undefined,
      tagline: data.tagline,
      description: data.description,
      status: data.status,
      autoStatus: data.autoStatus,
      publishState: data.publishState,
      duration: data.duration,
      teamSize: data.teamSize,
      maxScore: Number(data.maxScore) || 0,
      registrationStatus: data.registrationStatus,
      technologyFocus: data.technologyFocusText.split(",").map((s) => s.trim()).filter(Boolean),
      overview: data.overview || undefined,
      rules: data.rulesText.split("\n").map((s) => s.trim()).filter(Boolean),
      eligibility: data.eligibilityText.split("\n").map((s) => s.trim()).filter(Boolean),
      deliverables: data.deliverablesText.split("\n").map((s) => s.trim()).filter(Boolean),
      heroImage: data.heroImage || undefined,
      schedule,
      tracks: original?.tracks ?? [],
      comingSoon: data.status === "COMING_SOON",
      registrationConfig: original?.registrationConfig ?? { externalRoute: "/register" },
    };

    saveHackathon(merged);
    setHackathonMsg(isNew ? "✓ Hackathon created." : "✓ Hackathon updated.");
    closeHackathonForm();
    refreshHackathons();
  };

  const handleDuplicateHackathon = (id: string) => {
    duplicateHackathon(id);
    setHackathonMsg("✓ Hackathon duplicated as a draft.");
    refreshHackathons();
  };

  const handleSetPublishState = (id: string, state: PublishState) => {
    setHackathonPublishState(id, state);
    setHackathonMsg(`✓ Hackathon marked ${state.toLowerCase()}.`);
    refreshHackathons();
  };

  const handleDeleteHackathon = (h: Hackathon) => {
    if (!window.confirm(`Delete "${h.title}"? This cannot be undone.`)) return;
    deleteHackathon(h.id);
    setHackathonMsg("✓ Hackathon deleted.");
    refreshHackathons();
  };

  const toggleTrackManager = (hackathonId: string) => {
    setExpandedHackathonId((cur) => (cur === hackathonId ? null : hackathonId));
  };

  const openCreateTrack = (hackathonId: string) => {
    setTrackForm({ hackathonId, data: emptyTrackForm() });
  };

  const openEditTrack = (hackathonId: string, track: Track) => {
    setTrackForm({ hackathonId, data: trackToForm(track) });
  };

  const closeTrackForm = () => setTrackForm(null);

  const handleSaveTrackForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackForm) return;
    const { hackathonId, data } = trackForm;
    const slug = slugify(data.slug || data.title);
    const track: Track = {
      id: data.id || `${slug}-${Math.random().toString(36).substring(2, 6)}`,
      slug,
      title: data.title,
      emoji: data.emoji || undefined,
      shortDescription: data.shortDescription,
      problemStatement: data.problemStatement,
      requirements: data.requirements,
      expectedOutcomes: data.expectedOutcomesText.split("\n").map((s) => s.trim()).filter(Boolean),
      deliverables: STANDARD_DELIVERABLES(),
      scoringBreakdown: SCORING_BREAKDOWN,
      bonus: data.bonus,
      technologies: data.technologiesText.split(",").map((s) => s.trim()).filter(Boolean),
      dataSources: data.dataSources || undefined,
      fieldTrialRequirements: data.fieldTrialRequirementsText.split("\n").map((s) => s.trim()).filter(Boolean),
      privacyRequirements: data.privacyRequirements || undefined,
      status: data.status,
      maxScore: Number(data.maxScore) || 200,
    };

    saveTrack(hackathonId, track);
    setHackathonMsg("✓ Track saved.");
    closeTrackForm();
    refreshHackathons();
  };

  const handleDeleteTrack = (hackathonId: string, track: Track) => {
    if (!window.confirm(`Delete track "${track.title}"?`)) return;
    deleteTrack(hackathonId, track.id);
    setHackathonMsg("✓ Track deleted.");
    refreshHackathons();
  };

  const handleReorderTrack = (hackathonId: string, trackId: string, direction: "up" | "down") => {
    reorderTrack(hackathonId, trackId, direction);
    refreshHackathons();
  };

  const addRequirementRow = () => {
    if (!trackForm) return;
    setTrackForm({
      ...trackForm,
      data: {
        ...trackForm.data,
        requirements: [...trackForm.data.requirements, { id: "", title: "", description: "", marks: 5 }],
      },
    });
  };

  const updateRequirementRow = (idx: number, field: keyof TrackRequirement, value: string | number) => {
    if (!trackForm) return;
    const requirements = trackForm.data.requirements.map((r, i) => (i === idx ? { ...r, [field]: value } : r));
    setTrackForm({ ...trackForm, data: { ...trackForm.data, requirements } });
  };

  const removeRequirementRow = (idx: number) => {
    if (!trackForm) return;
    setTrackForm({
      ...trackForm,
      data: { ...trackForm.data, requirements: trackForm.data.requirements.filter((_, i) => i !== idx) },
    });
  };

  const handleDeleteParticipant = (row: { id: string; user_id: string; team_id: string; p1_name: string; p1_email: string }) => {
    if (!window.confirm(`Delete participant "${row.p1_name}" (${row.p1_email})?\n\nThis permanently removes their user account, profile, team, and submission records.`)) {
      return;
    }
    if (row.team_id && row.team_id !== "N/A") {
      const sub = getSubmissionByTeamId(row.team_id);
      if (sub) deleteSubmission(sub.id);
      deleteTeam(row.team_id);
    }
    deleteProfileByUserId(row.user_id);
    deleteUser(row.user_id);
    setSelectedUserModal(null);
    setParticipantMsg(`✓ Deleted "${row.p1_name}" (${row.p1_email}) and their associated records.`);
  };

  const handleExportCSV = () => {
    if (filteredData.length === 0) return;

    const headers = [
      "Submission ID",
      "Team Name",
      "Hackathon Group",
      "Participant 1 Name",
      "P1 Email",
      "P1 Mobile",
      "P1 College",
      "P1 Degree (B.E.)",
      "P1 Branch",
      "P1 Year",
      "Participant 2 Name",
      "P2 Email",
      "P2 Mobile",
      "P2 College",
      "P2 Degree (B.E.)",
      "P2 Branch",
      "P2 Year",
      "State",
      "City",
      "JEE Mains",
      "12th MPC",
      "CGPA",
      "P1 Video Profile",
      "P2 Video Profile",
      "GitHub Repo",
      "Website URL",
      "Presentation Video",
      "Demo Video",
      "Status",
      "Submitted At"
    ];

    const rows = filteredData.map((d) => [
      d.id,
      `"${d.team_name.replace(/"/g, '""')}"`,
      `"${d.hackathon_group.replace(/"/g, '""')}"`,
      `"${(d.p1_name || "").replace(/"/g, '""')}"`,
      d.p1_email,
      d.p1_mobile,
      `"${d.college.replace(/"/g, '""')}"`,
      `"${d.p1_degree.replace(/"/g, '""')}"`,
      `"${d.p1_branch.replace(/"/g, '""')}"`,
      `"${d.p1_year.replace(/"/g, '""')}"`,
      `"${d.p2_name.replace(/"/g, '""')}"`,
      d.p2_email,
      d.p2_mobile,
      `"${d.p2_college.replace(/"/g, '""')}"`,
      `"${d.p2_degree.replace(/"/g, '""')}"`,
      `"${d.p2_branch.replace(/"/g, '""')}"`,
      `"${d.p2_year.replace(/"/g, '""')}"`,
      d.state,
      d.city,
      d.jee_mains,
      d.mpc_marks,
      d.cgpa,
      d.p1_video,
      d.p2_video,
      d.github_url,
      d.website_url,
      d.presentation_url,
      d.demo_url,
      d.status,
      d.submitted_at
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `CROWDLENS_Submissions_Export_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  React.useEffect(() => {
    if (!user) {
      navigate({ to: "/login" });
    } else if (user.role !== "admin") {
      navigate({ to: "/dashboard" });
    }
  }, [user, navigate]);

  if (!user || user.role !== "admin") {
    return null;
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between">
      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl px-6 py-8">
        <div className="mb-4 flex items-center gap-3">
          <img src="/trustgrid-logo.png" alt="TRUSTGRID.AI" className="h-7 w-auto object-contain" />
          <span className="label-mono text-primary font-bold">InternApp – Hackathon · Admin Console</span>
        </div>
        {/* Admin Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`rounded-sm px-5 py-2.5 text-xs font-bold transition-all ${
                activeTab === "dashboard"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-surface text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              👤 User Dashboard
            </button>

            <button
              onClick={() => setActiveTab("hackathons")}
              className={`rounded-sm px-5 py-2.5 text-xs font-bold transition-all ${
                activeTab === "hackathons"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-surface text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              🏆 Hackathons ({hackathonsList.length})
            </button>

            <button
              onClick={() => setActiveTab("industries")}
              className={`rounded-sm px-5 py-2.5 text-xs font-bold transition-all ${
                activeTab === "industries"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-surface text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              🏭 Industries
            </button>

            <button
              onClick={() => setActiveTab("levels")}
              className={`rounded-sm px-5 py-2.5 text-xs font-bold transition-all ${
                activeTab === "levels"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-surface text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              🎓 Levels
            </button>

            <button
              onClick={() => setActiveTab("gsheet")}
              className={`rounded-sm px-5 py-2.5 text-xs font-bold transition-all ${
                activeTab === "gsheet"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-surface text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              🔗 Google Sheets
            </button>
          </div>

          {activeTab === "dashboard" && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleExportCSV}
                className="rounded-sm bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 flex items-center gap-1.5"
              >
                📥 Export CSV
              </button>
            </div>
          )}
        </div>

        {/* TAB 1: OVERVIEW DASHBOARD */}
        {activeTab === "dashboard" && (
          <div className="mt-6 space-y-8">
            {/* Overview Stats Cards */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              <div className="panel p-4 bg-card border-border">
                <span className="label-mono text-muted-foreground text-[10px]">PARTICIPANTS</span>
                <p className="mt-1 font-mono text-2xl font-bold text-foreground">{stats.registered_participants}</p>
              </div>

              <div className="panel p-4 bg-card border-border">
                <span className="label-mono text-muted-foreground text-[10px]">TEAMS</span>
                <p className="mt-1 font-mono text-2xl font-bold text-foreground">{stats.registered_teams}</p>
              </div>

              <div className="panel p-4 bg-card border-border">
                <span className="label-mono text-muted-foreground text-[10px]">PROFILES DONE</span>
                <p className="mt-1 font-mono text-2xl font-bold text-level-green">{stats.profiles_completed}</p>
              </div>

              <div className="panel p-4 bg-card border-border">
                <span className="label-mono text-muted-foreground text-[10px]">DRAFTS</span>
                <p className="mt-1 font-mono text-2xl font-bold text-level-yellow">{stats.draft_submissions}</p>
              </div>

              <div className="panel p-4 bg-card border-border">
                <span className="label-mono text-muted-foreground text-[10px]">FINAL SUBMISSIONS</span>
                <p className="mt-1 font-mono text-2xl font-bold text-primary">{stats.final_submissions}</p>
              </div>

              <div className="panel p-4 bg-card border-border">
                <span className="label-mono text-muted-foreground text-[10px]">INCOMPLETE TEAMS</span>
                <p className="mt-1 font-mono text-2xl font-bold text-level-orange">{stats.incomplete_teams}</p>
              </div>
            </div>

            {/* Filters */}
            <div className="panel p-4 bg-surface border-border flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="w-full sm:w-80">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search Name, Email, Team, ID, College, Group..."
                  className="w-full rounded-sm border border-input bg-background px-3.5 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div>
                  <label className="label-mono mr-2 text-muted-foreground text-[10px]">HACKATHON GROUP:</label>
                  <select
                    value={selectedGroup}
                    onChange={(e) => setSelectedGroup(e.target.value)}
                    className="rounded-sm border border-input bg-background px-3 py-1.5 text-xs text-foreground focus:border-primary focus:outline-none"
                  >
                    <option value="ALL">All Groups</option>
                    {groupsList.map((grp) => (
                      <option key={grp.id} value={grp.name}>
                        {grp.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label-mono mr-2 text-muted-foreground text-[10px]">STATE:</label>
                  <select
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                    className="rounded-sm border border-input bg-background px-3 py-1.5 text-xs text-foreground focus:border-primary focus:outline-none"
                  >
                    <option value="ALL">All States</option>
                    {INDIAN_STATES_AND_UTS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label-mono mr-2 text-muted-foreground text-[10px]">STATUS:</label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="rounded-sm border border-input bg-background px-3 py-1.5 text-xs text-foreground focus:border-primary focus:outline-none"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="Submitted">Submitted</option>
                    <option value="Draft">Draft</option>
                    <option value="Not Started">Not Started</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Submissions & User Dashboard Table (Click row to inspect user) */}
            <div className="overflow-x-auto panel bg-card border-border">
              <div className="p-4 border-b border-border bg-surface/30 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-foreground">Participant & Submission Dashboard</h3>
                  <p className="text-[11px] text-muted-foreground">Click any user row to view their complete profile & project dashboard modal.</p>
                  {participantMsg && <p className="mt-1 text-[11px] font-semibold text-level-green">{participantMsg}</p>}
                </div>
                <span className="label-mono text-xs text-primary font-bold">{filteredData.length} Entries</span>
              </div>

              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-surface/50">
                    <th className="label-mono px-4 py-3 font-medium">Sub ID</th>
                    <th className="label-mono px-4 py-3 font-medium">Team Name & Group</th>
                    <th className="label-mono px-4 py-3 font-medium">Leader (P1) Academic Info</th>
                    <th className="label-mono px-4 py-3 font-medium">Member (P2) Academic Info</th>
                    <th className="label-mono px-4 py-3 font-medium">College & Location</th>
                    <th className="label-mono px-4 py-3 font-medium">Status</th>
                    <th className="label-mono px-4 py-3 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border font-mono text-[11px]">
                  {filteredData.length > 0 ? (
                    filteredData.map((row) => (
                      <tr
                        key={row.id}
                        onClick={() => setSelectedUserModal(row)}
                        className="hover:bg-primary/5 cursor-pointer transition-colors"
                      >
                        <td className="px-4 py-3 font-bold text-primary">{row.id}</td>
                        <td className="px-4 py-3">
                          <span className="font-semibold text-foreground block">{row.team_name}</span>
                          <span className="text-[10px] text-primary font-sans font-medium block truncate max-w-[180px]">
                            {row.hackathon_group}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-semibold text-foreground block">{row.p1_name}</span>
                          <span className="text-muted-foreground text-[10px] block">{row.p1_email}</span>
                          <span className="text-foreground text-[10px] block mt-0.5">
                            {row.p1_degree} ({row.p1_branch}) • {row.p1_year}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-semibold text-foreground block">{row.p2_name}</span>
                          <span className="text-muted-foreground text-[10px] block">{row.p2_email}</span>
                          <span className="text-foreground text-[10px] block mt-0.5">
                            {row.p2_degree} ({row.p2_branch}) • {row.p2_year}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-foreground font-medium block">{row.college}</span>
                          <span className="text-muted-foreground text-[10px]">{row.state}, {row.city}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-sm px-2 py-0.5 text-[10px] font-bold ${
                              row.status === "Submitted"
                                ? "bg-level-green/15 text-level-green"
                                : "bg-level-yellow/15 text-level-yellow"
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedUserModal(row);
                              }}
                              className="rounded-sm bg-primary/10 border border-primary/20 px-2.5 py-1 text-[10px] font-bold text-primary hover:bg-primary/20"
                            >
                              View User Dashboard 🔍
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteParticipant(row);
                              }}
                              className="rounded-sm bg-destructive/10 border border-destructive/40 px-2.5 py-1 text-[10px] font-bold text-destructive hover:bg-destructive/20"
                            >
                              Delete 🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground font-sans">
                        No matching submission entries found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: HACKATHON MANAGEMENT */}
        {activeTab === "hackathons" && (
          <div className="mt-6 space-y-6">
            {hackathonMsg && (
              <div className="rounded-sm bg-level-green/15 border border-level-green/30 p-3 text-xs text-level-green font-semibold">
                {hackathonMsg}
              </div>
            )}

            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-foreground">🏆 Hackathon Management</h2>
              <button
                onClick={openCreateHackathon}
                className="rounded-sm bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
              >
                + Create Hackathon
              </button>
            </div>

            {hackathonForm && (
              <div className="panel p-6 bg-card border-border">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-foreground">
                    {hackathonForm.isNew ? "Create Hackathon" : `Edit: ${hackathonForm.original?.title}`}
                  </h3>
                  <button onClick={closeHackathonForm} className="text-xs text-muted-foreground hover:text-foreground">
                    Cancel ✕
                  </button>
                </div>
                <form onSubmit={handleSaveHackathonForm} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="lg:col-span-2">
                    <label className="label-mono mb-1 block text-foreground text-xs">Title *</label>
                    <input
                      required
                      value={hackathonForm.data.title}
                      onChange={(e) => setHackathonForm({ ...hackathonForm, data: { ...hackathonForm.data, title: e.target.value } })}
                      className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="label-mono mb-1 block text-foreground text-xs">Slug (auto from title if blank)</label>
                    <input
                      value={hackathonForm.data.slug}
                      onChange={(e) => setHackathonForm({ ...hackathonForm, data: { ...hackathonForm.data, slug: e.target.value } })}
                      className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="label-mono mb-1 block text-foreground text-xs">Industry *</label>
                    <select
                      required
                      value={hackathonForm.data.industryId}
                      onChange={(e) => setHackathonForm({ ...hackathonForm, data: { ...hackathonForm.data, industryId: e.target.value } })}
                      className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    >
                      <option value="">Select industry…</option>
                      {getIndustries().map((i) => (
                        <option key={i.id} value={i.id}>
                          {i.icon} {i.name}
                          {i.status === "INACTIVE" ? " (inactive)" : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label-mono mb-1 block text-foreground text-xs">Participant Level</label>
                    <select
                      value={hackathonForm.data.levelId}
                      onChange={(e) => setHackathonForm({ ...hackathonForm, data: { ...hackathonForm.data, levelId: e.target.value } })}
                      className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    >
                      <option value="">Select level…</option>
                      {getActiveLevels().map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="lg:col-span-2">
                    <label className="label-mono mb-1 block text-foreground text-xs">Tagline</label>
                    <input
                      value={hackathonForm.data.tagline}
                      onChange={(e) => setHackathonForm({ ...hackathonForm, data: { ...hackathonForm.data, tagline: e.target.value } })}
                      className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label className="label-mono block text-foreground text-xs">Status</label>
                      <label className="flex items-center gap-1 text-[10px] text-muted-foreground">
                        <input
                          type="checkbox"
                          checked={hackathonForm.data.autoStatus}
                          onChange={(e) => setHackathonForm({ ...hackathonForm, data: { ...hackathonForm.data, autoStatus: e.target.checked } })}
                        />
                        Auto (from schedule)
                      </label>
                    </div>
                    <select
                      value={hackathonForm.data.status}
                      disabled={hackathonForm.data.autoStatus}
                      onChange={(e) => setHackathonForm({ ...hackathonForm, data: { ...hackathonForm.data, status: e.target.value as HackathonStatus } })}
                      className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none disabled:opacity-50"
                    >
                      <option value="UPCOMING">Upcoming</option>
                      <option value="REGISTRATION_OPEN">Registration Open</option>
                      <option value="REGISTRATION_CLOSED">Registration Closed</option>
                      <option value="LIVE">Live</option>
                      <option value="SUBMISSIONS_OPEN">Submissions Open</option>
                      <option value="JUDGING">Judging</option>
                      <option value="RESULTS_PENDING">Results Pending</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CANCELLED">Cancelled</option>
                      <option value="COMING_SOON">Coming Soon</option>
                    </select>
                    {hackathonForm.data.autoStatus && (
                      <p className="mt-1 text-[10px] text-primary">
                        Suggested now: {computeAutoStatus({
                          timezone: "Asia/Kolkata",
                          registrationStart: hackathonForm.data.registrationStart || undefined,
                          registrationEnd: hackathonForm.data.registrationEnd || undefined,
                          hackathonStart: hackathonForm.data.hackathonStart || undefined,
                          hackathonEnd: hackathonForm.data.hackathonEnd || undefined,
                          submissionStart: hackathonForm.data.submissionStart || undefined,
                          submissionEnd: hackathonForm.data.submissionEnd || undefined,
                          judgingStart: hackathonForm.data.judgingStart || undefined,
                          judgingEnd: hackathonForm.data.judgingEnd || undefined,
                          winnerAnnouncement: hackathonForm.data.winnerAnnouncement || undefined,
                        })}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="label-mono mb-1 block text-foreground text-xs">Publish State</label>
                    <select
                      value={hackathonForm.data.publishState}
                      onChange={(e) => setHackathonForm({ ...hackathonForm, data: { ...hackathonForm.data, publishState: e.target.value as PublishState } })}
                      className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    >
                      <option value="DRAFT">Draft</option>
                      <option value="PUBLISHED">Published</option>
                      <option value="UNPUBLISHED">Unpublished</option>
                      <option value="ARCHIVED">Archived</option>
                    </select>
                  </div>

                  <div className="lg:col-span-4">
                    <label className="label-mono mb-1 block text-foreground text-xs">Description *</label>
                    <textarea
                      required
                      rows={3}
                      value={hackathonForm.data.description}
                      onChange={(e) => setHackathonForm({ ...hackathonForm, data: { ...hackathonForm.data, description: e.target.value } })}
                      className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="label-mono mb-1 block text-foreground text-xs">Duration</label>
                    <input
                      value={hackathonForm.data.duration}
                      onChange={(e) => setHackathonForm({ ...hackathonForm, data: { ...hackathonForm.data, duration: e.target.value } })}
                      placeholder="e.g. 3 Days"
                      className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="label-mono mb-1 block text-foreground text-xs">Team Size</label>
                    <input
                      value={hackathonForm.data.teamSize}
                      onChange={(e) => setHackathonForm({ ...hackathonForm, data: { ...hackathonForm.data, teamSize: e.target.value } })}
                      className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="label-mono mb-1 block text-foreground text-xs">Max Score</label>
                    <input
                      type="number"
                      value={hackathonForm.data.maxScore}
                      onChange={(e) => setHackathonForm({ ...hackathonForm, data: { ...hackathonForm.data, maxScore: Number(e.target.value) } })}
                      className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="label-mono mb-1 block text-foreground text-xs">Registration Status</label>
                    <select
                      value={hackathonForm.data.registrationStatus}
                      onChange={(e) => setHackathonForm({ ...hackathonForm, data: { ...hackathonForm.data, registrationStatus: e.target.value as RegistrationStatus } })}
                      className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    >
                      <option value="OPEN">Open</option>
                      <option value="CLOSED">Closed</option>
                      <option value="WAITLIST">Waitlist</option>
                      <option value="NOT_OPEN">Not Open</option>
                    </select>
                  </div>

                  <div className="lg:col-span-4">
                    <label className="label-mono mb-1 block text-foreground text-xs">Technology Focus (comma-separated)</label>
                    <input
                      value={hackathonForm.data.technologyFocusText}
                      onChange={(e) => setHackathonForm({ ...hackathonForm, data: { ...hackathonForm.data, technologyFocusText: e.target.value } })}
                      className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div className="lg:col-span-4">
                    <label className="label-mono mb-1 block text-foreground text-xs">Overview</label>
                    <textarea
                      rows={3}
                      value={hackathonForm.data.overview}
                      onChange={(e) => setHackathonForm({ ...hackathonForm, data: { ...hackathonForm.data, overview: e.target.value } })}
                      className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div className="lg:col-span-2">
                    <label className="label-mono mb-1 block text-foreground text-xs">Rules (one per line)</label>
                    <textarea
                      rows={4}
                      value={hackathonForm.data.rulesText}
                      onChange={(e) => setHackathonForm({ ...hackathonForm, data: { ...hackathonForm.data, rulesText: e.target.value } })}
                      className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div className="lg:col-span-2">
                    <label className="label-mono mb-1 block text-foreground text-xs">Eligibility (one per line)</label>
                    <textarea
                      rows={4}
                      value={hackathonForm.data.eligibilityText}
                      onChange={(e) => setHackathonForm({ ...hackathonForm, data: { ...hackathonForm.data, eligibilityText: e.target.value } })}
                      className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div className="lg:col-span-4">
                    <label className="label-mono mb-1 block text-foreground text-xs">Deliverables (one per line)</label>
                    <textarea
                      rows={4}
                      value={hackathonForm.data.deliverablesText}
                      onChange={(e) => setHackathonForm({ ...hackathonForm, data: { ...hackathonForm.data, deliverablesText: e.target.value } })}
                      className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>

                  <div className="lg:col-span-2">
                    <label className="label-mono mb-1 block text-foreground text-xs">Hero Image</label>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/webp"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file || !hackathonForm) return;
                        const dataUrl = await new Promise<string>((resolve, reject) => {
                          const reader = new FileReader();
                          reader.onload = () => resolve(reader.result as string);
                          reader.onerror = reject;
                          reader.readAsDataURL(file);
                        });
                        setHackathonForm({ ...hackathonForm, data: { ...hackathonForm.data, heroImage: dataUrl } });
                      }}
                      className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                  {hackathonForm.data.heroImage && (
                    <div className="lg:col-span-2 flex items-end">
                      <img src={hackathonForm.data.heroImage} alt="Hero preview" className="h-16 w-28 rounded-sm border border-border object-cover" />
                    </div>
                  )}

                  <div className="lg:col-span-4 border-t border-border pt-4">
                    <p className="label-mono mb-2 text-foreground">Schedule (IST — Asia/Kolkata)</p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {(
                        [
                          ["registrationStart", "Registration Opens"],
                          ["registrationEnd", "Registration Closes"],
                          ["hackathonStart", "Hackathon Starts"],
                          ["hackathonEnd", "Hackathon Ends"],
                          ["submissionStart", "Submission Opens"],
                          ["submissionEnd", "Submission Closes"],
                          ["judgingStart", "Judging Starts"],
                          ["judgingEnd", "Judging Ends"],
                          ["winnerAnnouncement", "Winner Announcement"],
                        ] as const
                      ).map(([field, label]) => (
                        <div key={field}>
                          <label className="label-mono mb-1 block text-foreground text-xs">{label}</label>
                          <input
                            type="datetime-local"
                            value={hackathonForm.data[field]}
                            onChange={(e) => setHackathonForm({ ...hackathonForm, data: { ...hackathonForm.data, [field]: e.target.value } })}
                            className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-4 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={closeHackathonForm}
                      className="rounded-sm border border-border px-5 py-2 text-xs font-semibold text-foreground hover:bg-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-sm bg-primary px-6 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                    >
                      {hackathonForm.isNew ? "Create Hackathon" : "Save Changes"}
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="space-y-4">
              {hackathonsList.map((h) => (
                <div key={h.id} className="panel p-5 bg-card border-border">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-foreground text-sm">{h.title}</span>
                        <span className="rounded-sm bg-primary/10 border border-primary/20 px-2 py-0.5 text-[10px] font-bold text-primary">
                          {h.status}
                        </span>
                        <span className="rounded-sm border border-border px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                          {h.publishState}
                        </span>
                        <span className="rounded-sm border border-border px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                          {h.industry}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">{h.tagline}</p>
                      <span className="mt-2 block font-mono text-[10px] text-muted-foreground">
                        {h.tracks.length} tracks · {h.maxScore} max score · {h.duration}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => openEditHackathon(h)}
                        className="rounded-sm border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-secondary"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDuplicateHackathon(h.id)}
                        className="rounded-sm border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-secondary"
                      >
                        Duplicate
                      </button>
                      {h.publishState === "PUBLISHED" ? (
                        <button
                          onClick={() => handleSetPublishState(h.id, "UNPUBLISHED")}
                          className="rounded-sm border border-level-yellow/40 bg-level-yellow/10 px-3 py-1.5 text-xs font-semibold text-level-yellow hover:bg-level-yellow/20"
                        >
                          Unpublish
                        </button>
                      ) : (
                        <button
                          onClick={() => handleSetPublishState(h.id, "PUBLISHED")}
                          className="rounded-sm border border-level-green/40 bg-level-green/10 px-3 py-1.5 text-xs font-semibold text-level-green hover:bg-level-green/20"
                        >
                          Publish
                        </button>
                      )}
                      <button
                        onClick={() => handleSetPublishState(h.id, "ARCHIVED")}
                        className="rounded-sm border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-secondary"
                      >
                        Archive
                      </button>
                      <button
                        onClick={() => handleDeleteHackathon(h)}
                        className="rounded-sm border border-destructive/40 bg-destructive/10 px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/20"
                      >
                        Delete 🗑️
                      </button>
                      <button
                        onClick={() => toggleTrackManager(h.id)}
                        className="rounded-sm bg-primary/10 border border-primary/20 px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary/20"
                      >
                        {expandedHackathonId === h.id ? "Hide Tracks" : "Manage Tracks"}
                      </button>
                    </div>
                  </div>

                  {expandedHackathonId === h.id && (
                    <div className="mt-4 space-y-3 border-t border-border pt-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-foreground">Tracks ({h.tracks.length})</h4>
                        <button
                          onClick={() => openCreateTrack(h.id)}
                          className="rounded-sm bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                        >
                          + Add Track
                        </button>
                      </div>

                      {trackForm && trackForm.hackathonId === h.id && (
                        <div className="panel space-y-3 border-border bg-surface p-4">
                          <div className="flex items-center justify-between">
                            <h5 className="text-xs font-bold text-foreground">
                              {trackForm.data.id ? `Edit Track: ${trackForm.data.title}` : "New Track"}
                            </h5>
                            <button onClick={closeTrackForm} className="text-xs text-muted-foreground hover:text-foreground">
                              Cancel ✕
                            </button>
                          </div>
                          <form onSubmit={handleSaveTrackForm} className="space-y-3">
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                              <input
                                placeholder="Emoji"
                                value={trackForm.data.emoji}
                                onChange={(e) => setTrackForm({ ...trackForm, data: { ...trackForm.data, emoji: e.target.value } })}
                                className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                              />
                              <input
                                required
                                placeholder="Track title *"
                                value={trackForm.data.title}
                                onChange={(e) => setTrackForm({ ...trackForm, data: { ...trackForm.data, title: e.target.value } })}
                                className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none sm:col-span-2"
                              />
                              <input
                                placeholder="Slug (auto)"
                                value={trackForm.data.slug}
                                onChange={(e) => setTrackForm({ ...trackForm, data: { ...trackForm.data, slug: e.target.value } })}
                                className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                              />
                            </div>
                            <textarea
                              required
                              placeholder="Short description *"
                              rows={2}
                              value={trackForm.data.shortDescription}
                              onChange={(e) => setTrackForm({ ...trackForm, data: { ...trackForm.data, shortDescription: e.target.value } })}
                              className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                            />
                            <textarea
                              required
                              placeholder="Problem statement *"
                              rows={4}
                              value={trackForm.data.problemStatement}
                              onChange={(e) => setTrackForm({ ...trackForm, data: { ...trackForm.data, problemStatement: e.target.value } })}
                              className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                            />

                            <div>
                              <div className="mb-2 flex items-center justify-between">
                                <label className="label-mono text-foreground text-xs">Requirements</label>
                                <button
                                  type="button"
                                  onClick={addRequirementRow}
                                  className="rounded-sm border border-border px-2.5 py-1 text-[10px] font-semibold text-foreground hover:bg-secondary"
                                >
                                  + Add Requirement
                                </button>
                              </div>
                              <div className="space-y-2">
                                {trackForm.data.requirements.map((r, idx) => (
                                  <div key={idx} className="grid grid-cols-1 gap-2 rounded-sm border border-border p-2 sm:grid-cols-12">
                                    <input
                                      placeholder="ID e.g. R1.1"
                                      value={r.id}
                                      onChange={(e) => updateRequirementRow(idx, "id", e.target.value)}
                                      className="w-full rounded-sm border border-input bg-background px-2 py-1.5 text-xs text-foreground focus:border-primary focus:outline-none sm:col-span-2"
                                    />
                                    <input
                                      placeholder="Title"
                                      value={r.title}
                                      onChange={(e) => updateRequirementRow(idx, "title", e.target.value)}
                                      className="w-full rounded-sm border border-input bg-background px-2 py-1.5 text-xs text-foreground focus:border-primary focus:outline-none sm:col-span-3"
                                    />
                                    <textarea
                                      placeholder="Description"
                                      rows={1}
                                      value={r.description}
                                      onChange={(e) => updateRequirementRow(idx, "description", e.target.value)}
                                      className="w-full rounded-sm border border-input bg-background px-2 py-1.5 text-xs text-foreground focus:border-primary focus:outline-none sm:col-span-5"
                                    />
                                    <input
                                      type="number"
                                      placeholder="Marks"
                                      value={r.marks}
                                      onChange={(e) => updateRequirementRow(idx, "marks", Number(e.target.value))}
                                      className="w-full rounded-sm border border-input bg-background px-2 py-1.5 text-xs text-foreground focus:border-primary focus:outline-none sm:col-span-1"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => removeRequirementRow(idx)}
                                      className="rounded-sm border border-destructive/40 bg-destructive/10 px-2 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/20 sm:col-span-1"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                ))}
                                {trackForm.data.requirements.length === 0 && (
                                  <p className="text-[11px] text-muted-foreground">No requirements yet. Add at least one.</p>
                                )}
                              </div>
                            </div>

                            <textarea
                              placeholder="Expected outcomes (one per line)"
                              rows={3}
                              value={trackForm.data.expectedOutcomesText}
                              onChange={(e) => setTrackForm({ ...trackForm, data: { ...trackForm.data, expectedOutcomesText: e.target.value } })}
                              className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                            />
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              <input
                                placeholder="Bonus (+10 description)"
                                value={trackForm.data.bonus}
                                onChange={(e) => setTrackForm({ ...trackForm, data: { ...trackForm.data, bonus: e.target.value } })}
                                className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                              />
                              <input
                                placeholder="Technologies (comma-separated)"
                                value={trackForm.data.technologiesText}
                                onChange={(e) => setTrackForm({ ...trackForm, data: { ...trackForm.data, technologiesText: e.target.value } })}
                                className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                              />
                            </div>
                            <input
                              placeholder="Data sources"
                              value={trackForm.data.dataSources}
                              onChange={(e) => setTrackForm({ ...trackForm, data: { ...trackForm.data, dataSources: e.target.value } })}
                              className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                            />
                            <textarea
                              placeholder="Field-trial requirements (one per line)"
                              rows={2}
                              value={trackForm.data.fieldTrialRequirementsText}
                              onChange={(e) => setTrackForm({ ...trackForm, data: { ...trackForm.data, fieldTrialRequirementsText: e.target.value } })}
                              className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                            />
                            <input
                              placeholder="Privacy requirements"
                              value={trackForm.data.privacyRequirements}
                              onChange={(e) => setTrackForm({ ...trackForm, data: { ...trackForm.data, privacyRequirements: e.target.value } })}
                              className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                            />
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                              <select
                                value={trackForm.data.status}
                                onChange={(e) => setTrackForm({ ...trackForm, data: { ...trackForm.data, status: e.target.value as PublishState } })}
                                className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                              >
                                <option value="DRAFT">Draft</option>
                                <option value="PUBLISHED">Published</option>
                                <option value="UNPUBLISHED">Unpublished</option>
                                <option value="ARCHIVED">Archived</option>
                              </select>
                              <input
                                type="number"
                                placeholder="Max score"
                                value={trackForm.data.maxScore}
                                onChange={(e) => setTrackForm({ ...trackForm, data: { ...trackForm.data, maxScore: Number(e.target.value) } })}
                                className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                              />
                            </div>
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={closeTrackForm}
                                className="rounded-sm border border-border px-5 py-2 text-xs font-semibold text-foreground hover:bg-secondary"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                className="rounded-sm bg-primary px-6 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                              >
                                Save Track
                              </button>
                            </div>
                          </form>
                        </div>
                      )}

                      <div className="space-y-2">
                        {h.tracks.map((t, i) => (
                          <div key={t.id} className="flex items-center justify-between gap-3 rounded-sm border border-border bg-surface p-3">
                            <div className="min-w-0">
                              <span className="text-sm font-semibold text-foreground">
                                {t.emoji} {t.title}
                              </span>
                              <span className="ml-2 rounded-sm border border-border px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                                {t.status}
                              </span>
                              <p className="mt-1 truncate text-[11px] text-muted-foreground">{t.shortDescription}</p>
                            </div>
                            <div className="flex shrink-0 gap-1">
                              <button
                                onClick={() => handleReorderTrack(h.id, t.id, "up")}
                                disabled={i === 0}
                                className="rounded-sm border border-border px-2 py-1 text-xs text-foreground hover:bg-secondary disabled:opacity-30"
                              >
                                ↑
                              </button>
                              <button
                                onClick={() => handleReorderTrack(h.id, t.id, "down")}
                                disabled={i === h.tracks.length - 1}
                                className="rounded-sm border border-border px-2 py-1 text-xs text-foreground hover:bg-secondary disabled:opacity-30"
                              >
                                ↓
                              </button>
                              <button
                                onClick={() => openEditTrack(h.id, t)}
                                className="rounded-sm border border-border px-2.5 py-1 text-xs font-semibold text-foreground hover:bg-secondary"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteTrack(h.id, t)}
                                className="rounded-sm border border-destructive/40 bg-destructive/10 px-2.5 py-1 text-xs font-semibold text-destructive hover:bg-destructive/20"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                        {h.tracks.length === 0 && <p className="text-xs text-muted-foreground">No tracks yet.</p>}
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {hackathonsList.length === 0 && (
                <p className="panel p-6 text-center text-sm text-muted-foreground">No hackathons yet. Create one above.</p>
              )}
            </div>
          </div>
        )}

        {/* TAB: INDUSTRIES */}
        {activeTab === "industries" && (
          <div className="mt-6">
            <IndustriesManager />
          </div>
        )}

        {/* TAB: LEVELS */}
        {activeTab === "levels" && (
          <div className="mt-6">
            <LevelsManager />
          </div>
        )}

        {/* TAB 3: GOOGLE SHEETS SYNC */}
        {activeTab === "gsheet" && (
          <div className="mt-6 space-y-6">
            <div className="panel p-6 bg-card border-border">
              <h2 className="text-base font-bold text-foreground mb-4">🔗 Google Sheet Webhook</h2>
              {syncStatusMsg && (
                <div className="mb-4 rounded-sm bg-level-green/15 border border-level-green/30 p-3 text-xs text-level-green font-semibold">
                  {syncStatusMsg}
                </div>
              )}
              <form onSubmit={handleSaveWebhookUrl} className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="url"
                  value={webhookUrlInput}
                  onChange={(e) => setWebhookUrlInput(e.target.value)}
                  placeholder="Google Apps Script Web App URL"
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-sm bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 whitespace-nowrap"
                >
                  Save Webhook
                </button>
              </form>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  onClick={handleSyncAllToGoogleSheet}
                  disabled={isSyncing}
                  className="rounded-sm border border-primary/40 bg-primary/10 px-4 py-2 text-xs font-semibold text-primary hover:bg-primary/20 disabled:opacity-50"
                >
                  {isSyncing ? "Syncing…" : "Sync Current View to Google Sheet"}
                </button>
                <a
                  href={getGoogleSheetUrl()}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-primary hover:underline font-semibold"
                >
                  Open Google Sheet ↗
                </a>
              </div>
            </div>

            <div className="panel p-6 bg-card border-border">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-bold text-foreground">📄 Google Apps Script (doPost / doGet)</h2>
                <button
                  onClick={handleCopyCode}
                  className="rounded-sm bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  {copiedCode ? "✓ Copied!" : "Copy Script"}
                </button>
              </div>
              <p className="mb-3 text-xs text-muted-foreground">
                Paste this into the Apps Script editor of the target Google Sheet ({getGoogleSheetId()}), then deploy it as a
                Web App and paste the resulting URL above as the webhook.
              </p>
              <pre className="max-h-96 overflow-auto rounded-sm border border-border bg-surface p-4 text-[11px] leading-relaxed text-foreground">
                {GOOGLE_APPS_SCRIPT_CODE}
              </pre>
            </div>
          </div>
        )}

        {/* CLICK USER INSPECTION DASHBOARD MODAL */}
        {selectedUserModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
            <div className="panel w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-card border-border p-6 shadow-xl">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div>
                  <span className="label-mono text-primary font-bold">PARTICIPANT DASHBOARD & SUBMISSION DETAILS</span>
                  <h2 className="text-xl font-bold text-foreground mt-0.5">{selectedUserModal.p1_name}</h2>
                  <span className="font-mono text-xs text-muted-foreground">{selectedUserModal.p1_email} • {selectedUserModal.id}</span>
                </div>
                <button
                  onClick={() => setSelectedUserModal(null)}
                  className="rounded-sm border border-border px-3 py-1 text-xs font-bold text-foreground hover:bg-secondary"
                >
                  Close ✕
                </button>
              </div>

              <div className="mt-6 space-y-6 text-xs">
                {/* 1. Academic & Group */}
                <div className="panel p-4 bg-surface border-border">
                  <h3 className="font-bold text-foreground text-sm mb-3">1. Academic & Location Details</h3>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 font-mono">
                    <div>
                      <span className="text-muted-foreground block text-[10px]">COLLEGE</span>
                      <span className="font-semibold text-foreground">{selectedUserModal.college}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px]">DEGREE / B.E.</span>
                      <span className="font-semibold text-foreground">{selectedUserModal.p1_degree}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px]">BRANCH / DEPT</span>
                      <span className="font-semibold text-foreground">{selectedUserModal.p1_branch}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px]">ACADEMIC YEAR</span>
                      <span className="font-semibold text-foreground">{selectedUserModal.p1_year}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px]">LOCATION</span>
                      <span className="font-semibold text-foreground">{selectedUserModal.city}, {selectedUserModal.state}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px]">HACKATHON GROUP</span>
                      <span className="font-semibold text-primary">{selectedUserModal.hackathon_group}</span>
                    </div>
                  </div>
                </div>

                {/* 2. Academic Scores */}
                <div className="panel p-4 bg-surface border-border">
                  <h3 className="font-bold text-foreground text-sm mb-3">2. Academic Marks & Competitive Scores</h3>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 font-mono">
                    <div>
                      <span className="text-muted-foreground block text-[10px]">12TH MPC MARKS</span>
                      <span className="font-semibold text-foreground">{selectedUserModal.mpc_marks}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px]">COLLEGE CGPA</span>
                      <span className="font-semibold text-foreground">{selectedUserModal.cgpa}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px]">JEE MAINS</span>
                      <span className="font-semibold text-foreground">{selectedUserModal.jee_mains}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px]">BITSAT / GATE</span>
                      <span className="font-semibold text-foreground">{selectedUserModal.bitsat} / {selectedUserModal.gate}</span>
                    </div>
                  </div>
                </div>

                {/* 3. 2-Member Team Details */}
                <div className="panel p-4 bg-surface border-border">
                  <h3 className="font-bold text-foreground text-sm mb-3">3. 2-Member Team Setup ({selectedUserModal.team_name})</h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="p-3 bg-card rounded-sm border border-border font-mono">
                      <span className="text-primary font-bold block text-[10px]">MEMBER 1 (LEADER)</span>
                      <span className="font-bold text-foreground block text-sm">{selectedUserModal.p1_name}</span>
                      <span className="text-muted-foreground text-[10px] block">{selectedUserModal.p1_email} | {selectedUserModal.p1_mobile}</span>
                      <span className="text-foreground text-[10px] block mt-1">Video Profile: {selectedUserModal.p1_video}</span>
                    </div>

                    <div className="p-3 bg-card rounded-sm border border-border font-mono">
                      <span className="text-muted-foreground font-bold block text-[10px]">MEMBER 2 (TEAMMATE)</span>
                      <span className="font-bold text-foreground block text-sm">{selectedUserModal.p2_name}</span>
                      <span className="text-muted-foreground text-[10px] block">{selectedUserModal.p2_email} | {selectedUserModal.p2_mobile}</span>
                      <span className="text-foreground text-[10px] block mt-1">College: {selectedUserModal.p2_college} ({selectedUserModal.p2_degree})</span>
                    </div>
                  </div>
                </div>

                {/* 4. Project Deliverables */}
                <div className="panel p-4 bg-surface border-border space-y-3 font-mono">
                  <h3 className="font-bold text-foreground text-sm">4. Submitted Project Deliverables</h3>
                  <div>
                    <span className="text-muted-foreground block text-[10px]">PROJECT NAME</span>
                    <span className="font-bold text-foreground text-sm">{selectedUserModal.project_name}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[10px]">SHORT DESCRIPTION</span>
                    <p className="text-foreground text-xs font-sans mt-0.5">{selectedUserModal.short_description}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[10px]">DETAILED DESCRIPTION</span>
                    <p className="text-foreground text-xs font-sans mt-0.5">{selectedUserModal.detailed_description}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border text-[11px]">
                    <a href={selectedUserModal.github_url} target="_blank" rel="noreferrer" className="text-primary hover:underline font-bold">
                      GitHub Repository ↗
                    </a>
                    <a href={selectedUserModal.website_url} target="_blank" rel="noreferrer" className="text-primary hover:underline font-bold">
                      Live Project Demo ↗
                    </a>
                    <a href={selectedUserModal.presentation_url} target="_blank" rel="noreferrer" className="text-primary hover:underline font-bold">
                      Presentation Video ↗
                    </a>
                    <a href={selectedUserModal.demo_url} target="_blank" rel="noreferrer" className="text-primary hover:underline font-bold">
                      Demo Video ↗
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2">
                <button
                  onClick={() => handleDeleteParticipant(selectedUserModal)}
                  className="rounded-sm border border-destructive/40 bg-destructive/10 px-6 py-2 text-xs font-semibold text-destructive hover:bg-destructive/20"
                >
                  Delete Participant 🗑️
                </button>
                <button
                  onClick={() => setSelectedUserModal(null)}
                  className="rounded-sm bg-primary px-6 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  Close Inspection Modal
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
