import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  User,
  Profile,
  Team,
  Submission,
  getCurrentSession,
  setCurrentSession,
  getUsers,
  saveUser,
  getProfileByUserId,
  saveProfile,
  getTeamByUserId,
  saveTeam,
  getSubmissionByTeamId,
  saveSubmission,
  HACKATHON_DEADLINE_ISO
} from "./storage";
import { sendToGoogleSheet, fetchUserDataFromSheet } from "./google-sheets";
import { centralAuth, type AuthenticatorSetup, type CentralUser } from "./central-client";

export interface LoginResult {
  success: boolean;
  message?: string | undefined;
  /** A code is needed to finish: from the registered email, or from the admin's authenticator. */
  step?: "email_code" | "totp" | undefined;
  /** The QR code for an administrator who has no authenticator yet. */
  setup?: AuthenticatorSetup | undefined;
  /** The code step is over and the sign-in starts again. */
  restart?: boolean | undefined;
  isAdmin?: boolean;
}

export type RegisterDetails = Parameters<typeof centralAuth.register>[0];

export interface SignupVerifyResult {
  success: boolean;
  verified?: boolean | undefined;
  email?: string | undefined;
  generatedPassword?: string | undefined;
  message?: string | undefined;
  restart?: boolean | undefined;
}

export interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  team: Team | null;
  submission: Submission | null;
  isLoading: boolean;
  login: (email: string, password: string, code?: string) => Promise<LoginResult>;
  registerUser: (
    details: RegisterDetails,
  ) => Promise<{ success: boolean; step?: string | undefined; email?: string | undefined; message?: string | undefined }>;
  verifySignup: (code: string) => Promise<SignupVerifyResult>;
  resendSignupCode: () => Promise<{ success: boolean; message?: string | undefined; restart?: boolean | undefined }>;
  forgotPassword: (email: string) => Promise<{ success: boolean; message?: string | undefined }>;
  resetPassword: (
    accessToken: string,
    password: string,
  ) => Promise<{ success: boolean; message?: string | undefined }>;
  logout: () => void;
  refreshState: () => void;
  updateProfileData: (data: Partial<Profile>) => Profile;
  updateTeamData: (data: Partial<Team>) => Team;
  saveSubmissionDraftData: (data: Partial<Submission>) => Submission;
  submitFinalProject: (overrideSub?: Submission) => Submission;
  isDeadlinePassed: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [team, setTeam] = useState<Team | null>(null);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const codeStep = useRef<"email_code" | "totp">("email_code");

  const deadlineTimestamp = new Date(HACKATHON_DEADLINE_ISO).getTime();
  const isDeadlinePassed = Date.now() > deadlineTimestamp;

  const loadUserData = (currentUser: User | null) => {
    if (!currentUser) {
      setUser(null);
      setProfile(null);
      setTeam(null);
      setSubmission(null);
      return;
    }

    setUser(currentUser);

    // The administrator takes part in no hackathon, so there is no profile to load.
    if (currentUser.role === "admin") return;

    const userProfile = getProfileByUserId(currentUser.id);
    if (userProfile) {
      setProfile(userProfile);
    } else {
      // Initialize default empty profile if none exists
      const newProfile: Profile = {
        id: "prf_" + Math.random().toString(36).substring(2, 9),
        user_id: currentUser.id,
        full_name: "",
        email: currentUser.email || "",
        mobile: currentUser.mobile || "",
        college_name: "",
        state: "",
        city: "",
        degree: "",
        department: "",
        current_year: "",
        graduation_year: "",
        hackathon_group: "",
        video_profile_url: "",
        profile_completed: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      saveProfile(newProfile);
      setProfile(newProfile);
    }

    const userTeam = getTeamByUserId(currentUser.id);
    setTeam(userTeam || null);

    let userSub = userTeam ? getSubmissionByTeamId(userTeam.id) : null;
    setSubmission(userSub || null);

    // Fetch live saved data from Google Sheets to ensure cross-system persistence
    fetchUserDataFromSheet(currentUser.email).then((res) => {
      if (res.success && res.data && res.data.length > 0) {
        const item = res.data[0];

        // 1. Sync Profile
        const fetchedProfile: Profile = {
          id: userProfile?.id || "prf_" + Math.random().toString(36).substring(2, 9),
          user_id: currentUser.id,
          full_name: item.p1_name || userProfile?.full_name || "",
          email: item.p1_email || currentUser.email,
          mobile: item.p1_mobile || currentUser.mobile,
          college_name: item.p1_college || userProfile?.college_name || "",
          state: item.p1_state || userProfile?.state || "",
          city: item.p1_city || userProfile?.city || "",
          degree: item.p1_degree || userProfile?.degree || "",
          department: item.p1_department || userProfile?.department || "",
          current_year: item.p1_current_year || userProfile?.current_year || "",
          graduation_year: item.p1_graduation_year || userProfile?.graduation_year || "",
          hackathon_group: item.hackathon_group || userProfile?.hackathon_group || "",
          video_profile_url: item.p1_video || userProfile?.video_profile_url || "",
          profile_completed: Boolean(item.p1_name && item.p1_college),
          created_at: userProfile?.created_at || new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        saveProfile(fetchedProfile);
        setProfile(fetchedProfile);

        // 2. Sync Team
        const membersList: any[] = [
          {
            id: "mem_1",
            team_id: "team_" + currentUser.id,
            user_id: currentUser.id,
            role: "leader",
            full_name: item.p1_name || currentUser.email.split("@")[0],
            email: currentUser.email,
            mobile: currentUser.mobile,
            college_name: item.p1_college || "",
            state: item.p1_state || "",
            city: item.p1_city || "",
            degree: item.p1_degree || "",
            department: item.p1_department || "",
            current_year: item.p1_current_year || "",
            graduation_year: item.p1_graduation_year || "",
            video_profile_url: item.p1_video || "",
            added_at: new Date().toISOString()
          }
        ];

        if (item.p2_name || item.p2_email) {
          membersList.push({
            id: "mem_2",
            team_id: "team_" + currentUser.id,
            user_id: "usr_mem2",
            role: "member",
            full_name: item.p2_name || "",
            email: item.p2_email || "",
            mobile: item.p2_mobile || "",
            college_name: item.p2_college || "",
            state: item.p2_state || "",
            city: item.p2_city || "",
            degree: item.p2_degree || "",
            department: item.p2_department || "",
            current_year: item.p2_current_year || "",
            graduation_year: item.p2_graduation_year || "",
            video_profile_url: item.p2_video || "",
            added_at: new Date().toISOString()
          });
        }

        const fetchedTeam: Team = {
          id: userTeam?.id || "team_" + currentUser.id,
          team_name: item.team_name || "Individual Participant",
          leader_user_id: currentUser.id,
          challenge_id: "crowdlens",
          hackathon_group: item.hackathon_group || "",
          created_at: userTeam?.created_at || new Date().toISOString(),
          members: membersList
        };
        saveTeam(fetchedTeam);
        setTeam(fetchedTeam);

        // 3. Sync Submission Deliverables
        if (item.project_name || item.github_url || item.website_url) {
          const fetchedSub: Submission = {
            id: userSub?.id || "sub_" + currentUser.id,
            submission_code: item.submission_code || userSub?.submission_code || `TG-CROWD-${Math.floor(10000 + Math.random() * 90000)}`,
            team_id: fetchedTeam.id,
            team_name: fetchedTeam.team_name,
            hackathon_group: item.hackathon_group || "",
            project_name: item.project_name || "",
            short_description: item.short_description || "",
            detailed_description: item.detailed_description || "",
            github_url: item.github_url || "",
            website_url: item.website_url || "",
            presentation_video_url: item.presentation_video_url || "",
            demo_video_url: item.demo_video_url || "",
            member1_video_profile_url: item.p1_video || "",
            member2_video_profile_url: item.p2_video || "",
            architecture_url: item.architecture_url || "",
            dataset_url: item.dataset_url || "",
            documentation_url: item.documentation_url || "",
            status: (item.status === "Submitted" ? "Submitted" : "Draft") as any,
            last_updated_at: new Date().toISOString(),
            created_at: new Date().toISOString()
          };
          saveSubmission(fetchedSub);
          setSubmission(fetchedSub);
        }
      }
    }).catch(console.error);
  };

  useEffect(() => {
    const session = getCurrentSession();
    if (session) {
      loadUserData(session);
    } else {
      setUser(null);
      setProfile(null);
      setTeam(null);
      setSubmission(null);
    }
    setIsLoading(false);

    // The stored session only restores the screen; the server decides whether it is still valid.
    if (session) {
      void centralAuth.session().then((signedIn) => {
        if (signedIn === undefined) return;
        const isSame =
          signedIn?.email === session.email &&
          (signedIn.role === "super_admin") === (session.role === "admin");
        if (!isSame) clearSession();
      });
    }
  }, []);

  const refreshState = () => {
    const session = getCurrentSession();
    loadUserData(session);
  };

  const openSession = (signedIn: CentralUser) => {
    const isAdmin = signedIn.role === "super_admin";
    const now = new Date().toISOString();
    // Drafts in this browser belong to the ID that the person had here before.
    const existing = getUsers().find((u) => u.email.toLowerCase() === signedIn.email);
    const signedInUser: User = {
      id: existing?.id || signedIn.appRecordId || (isAdmin ? "usr_admin" : "usr_" + signedIn.candidateId),
      email: signedIn.email,
      mobile: signedIn.mobileNumber || existing?.mobile || "",
      role: isAdmin ? "admin" : "user",
      created_at: existing?.created_at || now,
      last_login_at: now
    };
    saveUser(signedInUser);
    setCurrentSession(signedInUser);
    loadUserData(signedInUser);
    return isAdmin;
  };

  /** With a code this completes the sign-in that the email and password started. */
  const login = async (email: string, password: string, code?: string): Promise<LoginResult> => {
    const reply = code
      ? await centralAuth.verify(codeStep.current, code)
      : await centralAuth.login(email.trim(), password, "any");
    if (reply.success && reply.user) {
      return { success: true, isAdmin: openSession(reply.user) };
    }
    const step = reply.step === "email_code" || reply.step === "totp" ? reply.step : undefined;
    if (step) codeStep.current = step;
    return { success: false, message: reply.message, step, setup: reply.setup, restart: reply.restart };
  };

  /** Creates the account and sends an email ownership verification code. */
  const registerUser = async (details: RegisterDetails) => {
    const { success, step, email, message } = await centralAuth.register(details);
    return { success, step, email, message };
  };

  const verifySignup = async (code: string): Promise<SignupVerifyResult> => {
    const reply = await centralAuth.verify("signup_email_code", code);
    return {
      success: reply.success,
      verified: reply.verified,
      email: reply.email,
      generatedPassword: reply.generatedPassword,
      message: reply.message,
      restart: reply.restart,
    };
  };

  const resendSignupCode = async () => {
    const reply = await centralAuth.resendSignupCode();
    return { success: reply.success, message: reply.message, restart: reply.restart };
  };

  const forgotPassword = async (email: string) => {
    const reply = await centralAuth.forgotPassword(email);
    return { success: reply.success, message: reply.message };
  };

  const resetPassword = async (accessToken: string, password: string) => {
    const reply = await centralAuth.resetPassword(accessToken, password);
    return { success: reply.success, message: reply.message };
  };

  const clearSession = () => {
    setCurrentSession(null);
    loadUserData(null);
  };

  const logout = () => {
    clearSession();
    void centralAuth.logout();
  };

  const syncCompleteDataToSheet = (
    u: User | null = user,
    p: Profile | null = profile,
    t: Team | null = team,
    s: Submission | null = submission
  ) => {
    if (!u || u.role === "admin") return;

    const mem1 = t?.members[0];
    const mem2 = t?.members[1];

    const fullPayload = {
      // User / Account
      id: s?.submission_code || u.id,
      user_id: u.id,
      email: u.email,
      mobile: u.mobile,

      // Participant 1 (Leader)
      p1_name: p?.full_name || mem1?.full_name || u.email.split("@")[0],
      p1_email: u.email,
      p1_mobile: u.mobile,
      p1_college: p?.college_name || mem1?.college_name || "",
      p1_state: p?.state || mem1?.state || "",
      p1_city: p?.city || mem1?.city || "",
      p1_degree: p?.degree || mem1?.degree || "",
      p1_department: p?.department || mem1?.department || "",
      p1_current_year: p?.current_year || mem1?.current_year || "",
      p1_graduation_year: p?.graduation_year || mem1?.graduation_year || "",
      p1_video: p?.video_profile_url || s?.member1_video_profile_url || "",
      college_name: p?.college_name || mem1?.college_name || "",
      full_name: p?.full_name || mem1?.full_name || u.email.split("@")[0],

      // Participant 2 (Teammate)
      p2_name: mem2?.full_name || "",
      p2_email: mem2?.email || "",
      p2_mobile: mem2?.mobile || "",
      p2_college: mem2?.college_name || "",
      p2_state: mem2?.state || "",
      p2_city: mem2?.city || "",
      p2_degree: mem2?.degree || "",
      p2_department: mem2?.department || "",
      p2_current_year: mem2?.current_year || "",
      p2_graduation_year: mem2?.graduation_year || "",
      p2_video: mem2?.video_profile_url || s?.member2_video_profile_url || "",
      members: t?.members || [],

      // Team & Hackathon Group
      team_name: t?.team_name || "Individual Participant",
      hackathon_group: t?.hackathon_group || p?.hackathon_group || "Group A — Crowd Analytics",

      // Project Deliverables & Links
      project_name: s?.project_name || "",
      short_description: s?.short_description || "",
      detailed_description: s?.detailed_description || "",
      github_url: s?.github_url || "",
      website_url: s?.website_url || "",
      presentation_video_url: s?.presentation_video_url || "",
      demo_video_url: s?.demo_video_url || "",
      member1_video_profile_url: s?.member1_video_profile_url || p?.video_profile_url || "",
      member2_video_profile_url: s?.member2_video_profile_url || mem2?.video_profile_url || "",
      architecture_url: s?.architecture_url || "",
      dataset_url: s?.dataset_url || "",
      documentation_url: s?.documentation_url || "",
      status: s?.status || (p?.profile_completed ? "Ready to Submit" : "Registered")
    };

    sendToGoogleSheet({ action: "profile", data: fullPayload }).catch(console.error);
    sendToGoogleSheet({ action: "team", data: fullPayload }).catch(console.error);
    sendToGoogleSheet({ action: "submission", data: fullPayload }).catch(console.error);
  };

  const updateProfileData = (data: Partial<Profile>): Profile => {
    if (!user || !profile) throw new Error("Not authenticated");
    const updated: Profile = {
      ...profile,
      ...data,
      updated_at: new Date().toISOString()
    };

    // Calculate profile completion
    const required: (keyof Profile)[] = [
      "full_name",
      "email",
      "mobile",
      "college_name",
      "state",
      "city",
      "degree",
      "department",
      "current_year",
      "graduation_year",
      "video_profile_url"
    ];
    updated.profile_completed = required.every((field) => Boolean(updated[field]));

    saveProfile(updated);
    setProfile(updated);
    syncCompleteDataToSheet(user, updated, team, submission);
    return updated;
  };

  const updateTeamData = (data: Partial<Team>): Team => {
    if (!user) throw new Error("Not authenticated");
    const existing = team || {
      id: "team_" + Math.random().toString(36).substring(2, 9),
      team_name: data.team_name || "Team Alpha",
      leader_user_id: user.id,
      challenge_id: "crowdlens",
      created_at: new Date().toISOString(),
      members: []
    };

    const updated: Team = {
      ...existing,
      ...data
    };

    saveTeam(updated);
    setTeam(updated);
    syncCompleteDataToSheet(user, profile, updated, submission);
    return updated;
  };

  const saveSubmissionDraftData = (data: Partial<Submission>): Submission => {
    let currentTeam = team;
    if (!currentTeam && user) {
      currentTeam = {
        id: "team_" + user.id,
        team_name: "Team " + (user.email.split("@")[0] || "Alpha"),
        leader_user_id: user.id,
        challenge_id: "crowdlens",
        hackathon_group: profile?.hackathon_group || "Group A — Crowd Analytics & Density Vision",
        created_at: new Date().toISOString(),
        members: [
          {
            id: "mem_1",
            team_id: "team_" + user.id,
            user_id: user.id,
            role: "leader",
            full_name: profile?.full_name || user.email.split("@")[0],
            email: user.email,
            mobile: user.mobile,
            college_name: profile?.college_name || "",
            state: profile?.state || "",
            city: profile?.city || "",
            degree: profile?.degree || "",
            department: profile?.department || "",
            current_year: profile?.current_year || "",
            graduation_year: profile?.graduation_year || "",
            video_profile_url: profile?.video_profile_url || "",
            added_at: new Date().toISOString()
          }
        ]
      };
      saveTeam(currentTeam);
      setTeam(currentTeam);
    }

    if (!currentTeam) throw new Error("Team registration required before submitting");

    const existing = submission || getSubmissionByTeamId(currentTeam.id) || {
      id: "sub_" + Math.random().toString(36).substring(2, 9),
      submission_code: `TG-CROWD-2026-${Math.floor(10000 + Math.random() * 90000)}`,
      team_id: currentTeam.id,
      team_name: currentTeam.team_name,
      hackathon_group: currentTeam.hackathon_group || profile?.hackathon_group || "Group A — Crowd Analytics & Density Vision",
      project_name: "",
      short_description: "",
      detailed_description: "",
      github_url: "",
      website_url: "",
      presentation_video_url: "",
      demo_video_url: "",
      member1_video_profile_url: profile?.video_profile_url || "",
      member2_video_profile_url: currentTeam.members[1]?.video_profile_url || "",
      status: "Draft" as const,
      last_updated_at: new Date().toISOString(),
      created_at: new Date().toISOString()
    };

    const updated: Submission = {
      ...existing,
      ...data,
      hackathon_group: data.hackathon_group || currentTeam.hackathon_group || profile?.hackathon_group || existing.hackathon_group || "Group A — Crowd Analytics & Density Vision",
      status: existing.status === "Submitted" ? "Submitted" : "Draft",
      last_updated_at: new Date().toISOString()
    };

    saveSubmission(updated);
    setSubmission(updated);
    syncCompleteDataToSheet(user, profile, currentTeam, updated);
    return updated;
  };

  const submitFinalProject = (overrideSub?: Submission): Submission => {
    const targetSub = overrideSub || submission || (team ? getSubmissionByTeamId(team.id) : null);
    if (!targetSub) throw new Error("No draft submission found to submit. Please save draft first.");
    if (isDeadlinePassed) throw new Error("Submission deadline has passed.");

    const now = new Date().toISOString();
    const finalSub: Submission = {
      ...targetSub,
      status: "Submitted",
      first_submitted_at: targetSub.first_submitted_at || now,
      last_updated_at: now
    };

    saveSubmission(finalSub);
    setSubmission(finalSub);
    syncCompleteDataToSheet(user, profile, team, finalSub);
    return finalSub;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        team,
        submission,
        isLoading,
        login,
        registerUser,
        verifySignup,
        resendSignupCode,
        forgotPassword,
        resetPassword,
        logout,
        refreshState,
        updateProfileData,
        updateTeamData,
        saveSubmissionDraftData,
        submitFinalProject,
        isDeadlinePassed
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
