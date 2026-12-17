import React, { useState, useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { useAuth } from "@/lib/auth-context";
import { TeamMember, HACKATHON_GROUPS } from "@/lib/storage";

export const Route = createFileRoute("/team")({
  component: TeamPage,
});

function TeamPage() {
  const { user, profile, team, updateTeamData } = useAuth();
  const navigate = useNavigate();

  const [teamName, setTeamName] = useState(team?.team_name || "AegisVision AI");
  const [hackathonGroup, setHackathonGroup] = useState(
    team?.hackathon_group || profile?.hackathon_group || "Group A — Crowd Analytics & Density Vision"
  );

  // Member 2 details
  const mem2 = team?.members[1];
  const [mem2Name, setMem2Name] = useState(mem2?.full_name || "");
  const [mem2Email, setMem2Email] = useState(mem2?.email || "");
  const [mem2Mobile, setMem2Mobile] = useState(mem2?.mobile || "");
  const [mem2College, setMem2College] = useState(mem2?.college_name || profile?.college_name || "");
  const [mem2State, setMem2State] = useState(mem2?.state || profile?.state || "");
  const [mem2City, setMem2City] = useState(mem2?.city || profile?.city || "");
  const [mem2Degree, setMem2Degree] = useState(mem2?.degree || "");
  const [mem2Dept, setMem2Dept] = useState(mem2?.department || "");
  const [mem2CurrentYear, setMem2CurrentYear] = useState(mem2?.current_year || "");
  const [mem2GradYear, setMem2GradYear] = useState(mem2?.graduation_year || "");
  const [mem2Cgpa, setMem2Cgpa] = useState(mem2?.cgpa || "");
  const [mem2VideoUrl, setMem2VideoUrl] = useState(mem2?.video_profile_url || "");

  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!user) {
      navigate({ to: "/login" });
    }
  }, [user, navigate]);

  if (!user) return null;

  const leaderMember: TeamMember = {
    id: team?.members[0]?.id || "mem_1",
    team_id: team?.id || "team_demo",
    user_id: user.id,
    role: "leader",
    full_name: profile?.full_name || "Participant 1",
    email: profile?.email || user.email,
    mobile: profile?.mobile || user.mobile,
    college_name: profile?.college_name || "IIT Madras",
    state: profile?.state || "Tamil Nadu",
    city: profile?.city || "Chennai",
    degree: profile?.degree || "B.E. / B.Tech",
    department: profile?.department || "Computer Science & Engineering",
    current_year: profile?.current_year || "4th Year (Final Year)",
    graduation_year: profile?.graduation_year || "2026",
    cgpa: profile?.cgpa || "9.2",
    cgpa_scale: profile?.cgpa_scale || "10",
    video_profile_url: profile?.video_profile_url || ""
  };

  const handleSaveTeam = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    if (!teamName.trim()) {
      setMessage("Please enter a Team Name.");
      return;
    }

    if (!mem2Name || !mem2Email || !mem2Mobile) {
      setMessage("Please fill out Participant 2's Name, Email, and Mobile Number.");
      return;
    }

    const member2: TeamMember = {
      id: mem2?.id || "mem_2",
      team_id: team?.id || "team_demo",
      role: "member",
      full_name: mem2Name,
      email: mem2Email,
      mobile: mem2Mobile,
      college_name: mem2College,
      state: mem2State,
      city: mem2City,
      degree: mem2Degree,
      department: mem2Dept,
      current_year: mem2CurrentYear,
      graduation_year: mem2GradYear,
      cgpa: mem2Cgpa,
      cgpa_scale: "10",
      video_profile_url: mem2VideoUrl
    };

    updateTeamData({
      team_name: teamName,
      hackathon_group: hackathonGroup,
      leader_user_id: user.id,
      challenge_id: "crowdlens",
      members: [leaderMember, member2]
    });

    setMessage("✓ Team details & Hackathon Group saved successfully!");
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between">
      <SiteHeader />

      <main className="mx-auto w-full max-w-4xl px-6 py-10">
        <div className="border-b border-border pb-6">
          <span className="label-mono text-primary font-bold">2-MEMBER TEAM SETUP</span>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Team Details & Group Assignment
          </h1>
          <p className="mt-2 text-xs text-muted-foreground">
            The CrowdLens challenge requires 2-member teams. Add your team name, hackathon group track, and second participant's academic details below.
          </p>
        </div>

        {message && (
          <div
            className={`mt-6 rounded-sm p-4 text-xs font-semibold ${
              message.startsWith("✓")
                ? "bg-level-green/15 border border-level-green/30 text-level-green"
                : "bg-destructive/15 border border-destructive/30 text-destructive"
            }`}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSaveTeam} className="mt-8 space-y-8">
          {/* Team Name & Hackathon Group */}
          <div className="panel p-6 bg-card border-border grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-mono mb-1.5 block text-foreground">Team Name *</label>
              <input
                type="text"
                required
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="e.g. AegisVision AI"
                className="w-full rounded-sm border border-input bg-background px-3.5 py-2.5 text-base font-semibold text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="label-mono mb-1.5 block text-foreground font-bold">Hackathon Group / Track Name *</label>
              <input
                type="text"
                required
                value={hackathonGroup}
                onChange={(e) => setHackathonGroup(e.target.value)}
                placeholder="Enter your Group Name (e.g. Group A — Crowd Analytics)"
                className="w-full rounded-sm border border-input bg-background px-3.5 py-2.5 text-sm font-medium text-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Participant 1: Leader (Current User) */}
          <div className="panel p-6 bg-card border-border">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">Participant 1 (Team Leader)</h2>
              <span className="label-mono text-primary font-semibold">Account Owner</span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs font-mono">
              <div className="p-3 bg-surface rounded-sm border border-border">
                <span className="text-muted-foreground block text-[10px]">FULL NAME</span>
                <span className="font-semibold text-foreground">{leaderMember.full_name}</span>
              </div>
              <div className="p-3 bg-surface rounded-sm border border-border">
                <span className="text-muted-foreground block text-[10px]">EMAIL ADDRESS</span>
                <span className="font-semibold text-foreground">{leaderMember.email}</span>
              </div>
              <div className="p-3 bg-surface rounded-sm border border-border">
                <span className="text-muted-foreground block text-[10px]">COLLEGE</span>
                <span className="font-semibold text-foreground">{leaderMember.college_name || "Not specified"}</span>
              </div>
              <div className="p-3 bg-surface rounded-sm border border-border">
                <span className="text-muted-foreground block text-[10px]">DEGREE / B.E.</span>
                <span className="font-semibold text-foreground">{leaderMember.degree || "B.E. / B.Tech"}</span>
              </div>
              <div className="p-3 bg-surface rounded-sm border border-border">
                <span className="text-muted-foreground block text-[10px]">BRANCH / DEPARTMENT</span>
                <span className="font-semibold text-foreground">{leaderMember.department || "Computer Science"}</span>
              </div>
              <div className="p-3 bg-surface rounded-sm border border-border">
                <span className="text-muted-foreground block text-[10px]">ACADEMIC YEAR</span>
                <span className="font-semibold text-foreground">{leaderMember.current_year || "4th Year"}</span>
              </div>
            </div>
          </div>

          {/* Participant 2: Second Team Member */}
          <div className="panel p-6 bg-card border-border">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">Participant 2 (Team Member)</h2>
              <span className="label-mono text-muted-foreground">Required for Evaluation</span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-mono mb-1 block text-foreground">Full Name *</label>
                <input
                  type="text"
                  required
                  value={mem2Name}
                  onChange={(e) => setMem2Name(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">Email Address *</label>
                <input
                  type="email"
                  required
                  value={mem2Email}
                  onChange={(e) => setMem2Email(e.target.value)}
                  placeholder="member2@college.edu"
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">Mobile Number *</label>
                <input
                  type="tel"
                  required
                  value={mem2Mobile}
                  onChange={(e) => setMem2Mobile(e.target.value)}
                  placeholder="+91 9876543212"
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">College / University *</label>
                <input
                  type="text"
                  required
                  value={mem2College}
                  onChange={(e) => setMem2College(e.target.value)}
                  placeholder="Enter college name"
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">Degree / Degree Program *</label>
                <select
                  value={mem2Degree}
                  onChange={(e) => setMem2Degree(e.target.value)}
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  <option value="B.E. / B.Tech">B.E. / B.Tech</option>
                  <option value="B.E.">B.E.</option>
                  <option value="B.Tech">B.Tech</option>
                  <option value="M.E. / M.Tech">M.E. / M.Tech</option>
                  <option value="B.Sc / M.Sc">B.Sc / M.Sc</option>
                  <option value="Other Engineering Degree">Other Engineering Degree</option>
                </select>
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">Branch / Department *</label>
                <input
                  type="text"
                  required
                  value={mem2Dept}
                  onChange={(e) => setMem2Dept(e.target.value)}
                  placeholder="e.g. Electrical Engineering, CSE, ECE"
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">Academic Year *</label>
                <select
                  value={mem2CurrentYear}
                  onChange={(e) => setMem2CurrentYear(e.target.value)}
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  <option value="4th Year (Final Year)">4th Year (Final Year)</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="1st Year">1st Year</option>
                  <option value="Postgraduate">Postgraduate</option>
                </select>
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">Current CGPA</label>
                <input
                  type="text"
                  value={mem2Cgpa}
                  onChange={(e) => setMem2Cgpa(e.target.value)}
                  placeholder="e.g. 8.9"
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="label-mono mb-1 block text-foreground">Participant 2 Video Profile Link</label>
                <input
                  type="url"
                  value={mem2VideoUrl}
                  onChange={(e) => setMem2VideoUrl(e.target.value)}
                  placeholder="https://youtube.com/watch?v=... or Google Drive URL"
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              type="button"
              onClick={() => navigate({ to: "/dashboard" })}
              className="rounded-sm border border-border bg-background px-6 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-sm bg-primary px-8 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Save Team Details →
            </button>
          </div>
        </form>
      </main>

      <SiteFooter />
    </div>
  );
}
