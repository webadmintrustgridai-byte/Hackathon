import React, { useState, useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { useAuth } from "@/lib/auth-context";
import { INDIAN_STATES_AND_UTS, CITIES_BY_STATE, MAJOR_COLLEGES } from "@/lib/indian-data";
import { HACKATHON_GROUPS } from "@/lib/storage";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const { user, profile, updateProfileData } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [email, setEmail] = useState(profile?.email || user?.email || "");
  const [mobile, setMobile] = useState(profile?.mobile || user?.mobile || "");
  const [dob, setDob] = useState(profile?.dob || "");
  const [gender, setGender] = useState(profile?.gender || "");

  // Academic
  const [collegeName, setCollegeName] = useState(profile?.college_name || "");
  const [customCollege, setCustomCollege] = useState("");
  const [isCustomCollege, setIsCustomCollege] = useState(false);

  const [degree, setDegree] = useState(profile?.degree || "B.E. / B.Tech");
  const [department, setDepartment] = useState(profile?.department || "Computer Science & Engineering");
  const [currentYear, setCurrentYear] = useState(profile?.current_year || "4th Year (Final Year)");
  const [graduationYear, setGraduationYear] = useState(profile?.graduation_year || "2026");
  const [hackathonGroup, setHackathonGroup] = useState(
    profile?.hackathon_group || "Group A — Crowd Analytics & Density Vision"
  );

  // Location
  const [state, setState] = useState(profile?.state || "Tamil Nadu");
  const [city, setCity] = useState(profile?.city || "Chennai");

  // Scores (Not mandatory)
  const [jeeMains, setJeeMains] = useState(profile?.jee_mains || "N/A");
  const [bitsat, setBitsat] = useState(profile?.bitsat || "N/A");
  const [gate, setGate] = useState(profile?.gate || "N/A");
  const [mathsMark, setMathsMark] = useState(profile?.maths_mark || "");
  const [physicsMark, setPhysicsMark] = useState(profile?.physics_mark || "");
  const [chemistryMark, setChemistryMark] = useState(profile?.chemistry_mark || "");
  const [mpcPercentage, setMpcPercentage] = useState(profile?.mpc_percentage || "");
  const [cgpa, setCgpa] = useState(profile?.cgpa || "8.5");
  const [cgpaScale, setCgpaScale] = useState(profile?.cgpa_scale || "10");

  // Video profile
  const [videoProfileUrl, setVideoProfileUrl] = useState(profile?.video_profile_url || "");

  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate({ to: "/login" });
    }
  }, [user, navigate]);

  const handleStateChange = (selectedState: string) => {
    setState(selectedState);
    const availableCities = CITIES_BY_STATE[selectedState] || [];
    if (availableCities.length > 0) {
      setCity(availableCities[0] || "");
    } else {
      setCity("");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    const finalCollege = isCustomCollege ? customCollege : collegeName;
    if (!fullName || !email || !mobile || !finalCollege || !state || !city || !videoProfileUrl) {
      setMessage("Please complete all mandatory fields marked with (*).");
      return;
    }

    // Video URL validation
    try {
      new URL(videoProfileUrl);
    } catch {
      setMessage("Please enter a valid URL for your Video Profile (e.g. YouTube, Google Drive, Loom).");
      return;
    }

    setIsSubmitting(true);
    updateProfileData({
      full_name: fullName,
      email,
      mobile,
      dob,
      gender,
      college_name: finalCollege,
      state,
      city,
      degree,
      department,
      current_year: currentYear,
      graduation_year: graduationYear,
      hackathon_group: hackathonGroup,
      jee_mains: jeeMains,
      bitsat: bitsat,
      gate: gate,
      maths_mark: mathsMark,
      physics_mark: physicsMark,
      chemistry_mark: chemistryMark,
      mpc_percentage: mpcPercentage,
      cgpa,
      cgpa_scale: cgpaScale,
      video_profile_url: videoProfileUrl
    });
    setIsSubmitting(false);

    setMessage("✓ Profile & Hackathon Group details updated successfully!");
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between">
      <SiteHeader />

      <main className="mx-auto w-full max-w-4xl px-6 py-10">
        <div className="border-b border-border pb-6">
          <span className="label-mono text-primary font-bold">PARTICIPANT REGISTRATION</span>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Participant Details Form
          </h1>
          <p className="mt-2 text-xs text-muted-foreground">
            Complete your academic & video profile details for team matching and hackathon evaluation.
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

        <form onSubmit={handleSubmit} className="mt-8 space-y-10">
          {/* Section 1: Personal Information */}
          <div className="panel p-6 bg-card border-border">
            <h2 className="text-lg font-bold text-foreground mb-4">1. Personal Information</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-mono mb-1 block text-foreground">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">Email Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">Mobile Number *</label>
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">Date of Birth</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">Gender (Optional)</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  <option value="">Prefer not to say</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: College & Location Selection */}
          <div className="panel p-6 bg-card border-border">
            <h2 className="text-lg font-bold text-foreground mb-4">2. College & Location</h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label-mono mb-1 block text-foreground">College / University Name *</label>
                {!isCustomCollege ? (
                  <div className="space-y-2">
                    <select
                      value={collegeName}
                      onChange={(e) => {
                        if (e.target.value === "OTHER") {
                          setIsCustomCollege(true);
                          setCollegeName("");
                        } else {
                          setCollegeName(e.target.value);
                        }
                      }}
                      className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                    >
                      <option value="">Select College / University</option>
                      {MAJOR_COLLEGES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                      <option value="OTHER">College Not Listed (Enter Manually)</option>
                    </select>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <input
                      type="text"
                      required
                      value={customCollege}
                      onChange={(e) => setCustomCollege(e.target.value)}
                      placeholder="Enter college name manually"
                      className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setIsCustomCollege(false)}
                      className="text-xs text-primary hover:underline"
                    >
                      ← Back to College List
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">State / UT *</label>
                <select
                  value={state}
                  onChange={(e) => handleStateChange(e.target.value)}
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  {INDIAN_STATES_AND_UTS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">Town / City *</label>
                <input
                  type="text"
                  required
                  list="city-suggestions"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Enter city name (e.g. Chennai, Mumbai, Bengaluru)"
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
                <datalist id="city-suggestions">
                  {(CITIES_BY_STATE[state] || []).map((ct) => (
                    <option key={ct} value={ct} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">Degree / Degree Program *</label>
                <select
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  <option value="B.E. / B.Tech">B.E. / B.Tech (Bachelor of Engineering / Technology)</option>
                  <option value="B.E.">B.E. (Bachelor of Engineering)</option>
                  <option value="B.Tech">B.Tech (Bachelor of Technology)</option>
                  <option value="M.E. / M.Tech">M.E. / M.Tech (Master of Engineering / Technology)</option>
                  <option value="B.Sc / M.Sc">B.Sc / M.Sc (Computer Science / Data Science / IT)</option>
                  <option value="Other Engineering Degree">Other Engineering / Technical Degree</option>
                </select>
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">Branch / Department *</label>
                <input
                  type="text"
                  required
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="e.g. Computer Science, Electrical Engineering, ECE, AI & ML"
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">Academic Year *</label>
                <select
                  value={currentYear}
                  onChange={(e) => setCurrentYear(e.target.value)}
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
                <label className="label-mono mb-1 block text-foreground">Graduation Year *</label>
                <select
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  <option value="2026">2026</option>
                  <option value="2027">2027</option>
                  <option value="2025">2025</option>
                  <option value="2028">2028</option>
                </select>
              </div>

              <div className="sm:col-span-2 mt-2 pt-2 border-t border-border">
                <label className="label-mono mb-1 block text-foreground font-bold">Hackathon Group / Track Name *</label>
                <input
                  type="text"
                  required
                  value={hackathonGroup}
                  onChange={(e) => setHackathonGroup(e.target.value)}
                  placeholder="Enter your Group Name (e.g. Group A — Crowd Analytics)"
                  className="w-full rounded-sm border border-input bg-background px-3.5 py-2.5 text-sm text-foreground font-medium focus:border-primary focus:outline-none"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Enter your custom or assigned Crowd Safety Challenge Group Name.
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: Academic Scores */}
          <div className="panel p-6 bg-card border-border">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-bold text-foreground">3. Academic Scores</h2>
              <span className="label-mono text-muted-foreground">Optional / N/A Accepted</span>
            </div>
            <p className="text-xs text-muted-foreground mb-4">
              Not every participant will have written JEE, BITSAT or GATE. Select "N/A" where appropriate.
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="label-mono mb-1 block text-foreground">JEE Mains (Percentile/Score)</label>
                <input
                  type="text"
                  value={jeeMains}
                  onChange={(e) => setJeeMains(e.target.value)}
                  placeholder="e.g. 98.5 Percentile or N/A"
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">BITSAT Score</label>
                <input
                  type="text"
                  value={bitsat}
                  onChange={(e) => setBitsat(e.target.value)}
                  placeholder="e.g. 310 or N/A"
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">GATE Score / Rank</label>
                <input
                  type="text"
                  value={gate}
                  onChange={(e) => setGate(e.target.value)}
                  placeholder="e.g. Rank 450 or N/A"
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">12th Maths Mark</label>
                <input
                  type="text"
                  value={mathsMark}
                  onChange={(e) => setMathsMark(e.target.value)}
                  placeholder="e.g. 98 / 100"
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">12th Physics Mark</label>
                <input
                  type="text"
                  value={physicsMark}
                  onChange={(e) => setPhysicsMark(e.target.value)}
                  placeholder="e.g. 95 / 100"
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">12th Chemistry Mark</label>
                <input
                  type="text"
                  value={chemistryMark}
                  onChange={(e) => setChemistryMark(e.target.value)}
                  placeholder="e.g. 94 / 100"
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">MPC Percentage</label>
                <input
                  type="text"
                  value={mpcPercentage}
                  onChange={(e) => setMpcPercentage(e.target.value)}
                  placeholder="e.g. 95.6%"
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">Current CGPA</label>
                <input
                  type="text"
                  value={cgpa}
                  onChange={(e) => setCgpa(e.target.value)}
                  placeholder="e.g. 8.4"
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground">CGPA Scale</label>
                <input
                  type="text"
                  value={cgpaScale}
                  onChange={(e) => setCgpaScale(e.target.value)}
                  placeholder="e.g. 10"
                  className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Video Profile */}
          <div className="panel p-6 bg-card border-border">
            <h2 className="text-lg font-bold text-foreground mb-2">4. Video Profile *</h2>
            <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
              Introduce yourself, your technical background, interests, and your contribution to the hackathon project.
            </p>

            <div>
              <label className="label-mono mb-1 block text-foreground">Video Profile Link *</label>
              <input
                type="url"
                required
                value={videoProfileUrl}
                onChange={(e) => setVideoProfileUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=... or Google Drive / Loom URL"
                className="w-full rounded-sm border border-input bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
              />
              <p className="mt-2 text-xs text-muted-foreground italic">
                Accepted: YouTube, Google Drive, Loom, Vimeo, OneDrive, or public video URL. Please ensure the video can be viewed by the evaluation team without requesting permission.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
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
              disabled={isSubmitting}
              className="rounded-sm bg-primary px-8 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : "Save Profile Details →"}
            </button>
          </div>
        </form>
      </main>

      <SiteFooter />
    </div>
  );
}
