import React, { useState, useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { CountdownTimer } from "@/components/countdown-timer";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/submit")({
  component: SubmitPage,
});

function SubmitPage() {
  const { user, profile, team, submission, saveSubmissionDraftData, submitFinalProject, isDeadlinePassed } = useAuth();
  const navigate = useNavigate();

  // Form states
  const [projectName, setProjectName] = useState(submission?.project_name || "");
  const [shortDescription, setShortDescription] = useState(submission?.short_description || "");
  const [detailedDescription, setDetailedDescription] = useState(submission?.detailed_description || "");

  const [githubUrl, setGithubUrl] = useState(submission?.github_url || "");
  const [websiteUrl, setWebsiteUrl] = useState(submission?.website_url || "");
  const [presentationUrl, setPresentationUrl] = useState(submission?.presentation_video_url || "");
  const [demoUrl, setDemoUrl] = useState(submission?.demo_video_url || "");

  const [member1VideoUrl, setMember1VideoUrl] = useState(
    submission?.member1_video_profile_url || profile?.video_profile_url || ""
  );
  const [member2VideoUrl, setMember2VideoUrl] = useState(
    submission?.member2_video_profile_url || team?.members[1]?.video_profile_url || ""
  );

  // Optionals
  const [architectureUrl, setArchitectureUrl] = useState(submission?.architecture_url || "");
  const [datasetUrl, setDatasetUrl] = useState(submission?.dataset_url || "");
  const [documentationUrl, setDocumentationUrl] = useState(submission?.documentation_url || "");

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmCheck, setConfirmCheck] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate({ to: "/login" });
    }
  }, [user, navigate]);

  if (!user) return null;

  const validateFields = (): boolean => {
    setErrorMessage("");

    if (!projectName.trim()) {
      setErrorMessage("Please enter your Project Title / Name.");
      return false;
    }
    if (!shortDescription.trim()) {
      setErrorMessage("Please enter a Short Description (1-2 sentences).");
      return false;
    }
    if (!detailedDescription.trim()) {
      setErrorMessage("Please enter a Detailed Technical Description.");
      return false;
    }
    if (!githubUrl.trim()) {
      setErrorMessage("Please enter your GitHub Repository URL.");
      return false;
    }
    if (!websiteUrl.trim()) {
      setErrorMessage("Please enter your Live Deployed Website / Application URL.");
      return false;
    }
    if (!presentationUrl.trim()) {
      setErrorMessage("Please enter your Presentation Video Link (YouTube / Loom).");
      return false;
    }
    if (!demoUrl.trim()) {
      setErrorMessage("Please enter your Product Demo Video Link (YouTube / Loom).");
      return false;
    }
    if (!member1VideoUrl.trim()) {
      setErrorMessage("Please enter Participant 1 Video Profile URL.");
      return false;
    }

    return true;
  };

  const handleSaveDraft = () => {
    setErrorMessage("");
    setStatusMessage("");

    try {
      saveSubmissionDraftData({
        project_name: projectName,
        short_description: shortDescription,
        detailed_description: detailedDescription,
        github_url: githubUrl,
        website_url: websiteUrl,
        presentation_video_url: presentationUrl,
        demo_video_url: demoUrl,
        member1_video_profile_url: member1VideoUrl,
        member2_video_profile_url: member2VideoUrl,
        architecture_url: architectureUrl,
        dataset_url: datasetUrl,
        documentation_url: documentationUrl,
      });

      setStatusMessage("✓ Draft saved successfully!");
      setTimeout(() => setStatusMessage(""), 5000);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to save draft.");
    }
  };

  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!validateFields()) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setIsSubmitting(true);

    try {
      // First save current inputs to draft
      const draft = saveSubmissionDraftData({
        project_name: projectName,
        short_description: shortDescription,
        detailed_description: detailedDescription,
        github_url: githubUrl,
        website_url: websiteUrl,
        presentation_video_url: presentationUrl,
        demo_video_url: demoUrl,
        member1_video_profile_url: member1VideoUrl,
        member2_video_profile_url: member2VideoUrl,
        architecture_url: architectureUrl,
        dataset_url: datasetUrl,
        documentation_url: documentationUrl,
      });

      // Submit final project using the saved draft payload
      submitFinalProject(draft);

      setIsSubmitting(false);
      setStatusMessage("🚀 Project Submitted Successfully!");
      setShowSuccessModal(true);
    } catch (err: any) {
      setIsSubmitting(false);
      setErrorMessage(err.message || "Final submission failed.");
    }
  };

  const isAlreadySubmitted = submission?.status === "Submitted";

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between">
      <SiteHeader />

      <main className="mx-auto w-full max-w-5xl px-6 py-10">
        {/* Page Header */}
        <div className="border-b border-border pb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="label-mono text-primary font-bold">PROJECT SUBMISSION PORTAL</span>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Submit Deliverables & Links
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Provide your repository, live website, video links, and architecture to complete your evaluation.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {isAlreadySubmitted && (
              <span className="rounded-sm bg-level-green/20 border border-level-green/40 px-3.5 py-1.5 text-xs font-bold text-level-green font-mono">
                ✓ SUBMITTED
              </span>
            )}
            <button
              type="button"
              onClick={handleSaveDraft}
              className="rounded-sm border border-border bg-surface px-4 py-2 text-xs font-bold hover:bg-secondary"
            >
              Save Draft 💾
            </button>
          </div>
        </div>

        {statusMessage && (
          <div className="mt-6 rounded-sm bg-primary/10 border border-primary/30 p-4 text-xs font-bold text-primary font-mono">
            {statusMessage}
          </div>
        )}

        {errorMessage && (
          <div className="mt-6 rounded-sm bg-destructive/15 border border-destructive/30 p-4 text-xs font-semibold text-destructive">
            ⚠️ {errorMessage}
          </div>
        )}

        <form onSubmit={handleFinalSubmit} className="mt-8 space-y-8">
          {/* Section 1: Project Overview */}
          <div className="panel p-6 bg-card border-border space-y-4">
            <span className="label-mono text-primary font-bold">1. PROJECT OVERVIEW</span>

            <div>
              <label className="label-mono mb-1.5 block text-foreground font-bold">
                Project Title / Name *
              </label>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="e.g. CrowdPulse — Real-Time Stampede Prevention & Optical Flow Vision"
                className="w-full rounded-sm border border-input bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="label-mono mb-1.5 block text-foreground font-bold">
                Short Description (1-2 Sentences) *
              </label>
              <input
                type="text"
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Real-time CCTV crowd density, velocity variance & stampede risk index predictor built with YOLOv8 & Optical Flow."
                className="w-full rounded-sm border border-input bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="label-mono mb-1.5 block text-foreground font-bold">
                Detailed Technical Description *
              </label>
              <textarea
                rows={4}
                value={detailedDescription}
                onChange={(e) => setDetailedDescription(e.target.value)}
                placeholder="Explain your AI model architecture, computer vision pipeline, sub-2s latency design, face anonymity, and crowd safety prevention strategy..."
                className="w-full rounded-sm border border-input bg-background px-3.5 py-2.5 text-xs text-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Section 2: Required Links */}
          <div className="panel p-6 bg-card border-border space-y-4">
            <span className="label-mono text-level-green font-bold">2. DELIVERABLE LINKS & CODE REPOSITORY</span>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-mono mb-1.5 block text-foreground font-bold">
                  GitHub Repository URL *
                </label>
                <input
                  type="text"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/username/crowd-safety-predictor"
                  className="w-full rounded-sm border border-input bg-background px-3.5 py-2 text-xs font-mono text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1.5 block text-foreground font-bold">
                  Live Deployed Website / Application URL *
                </label>
                <input
                  type="text"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://crowd-safety-predictor.vercel.app"
                  className="w-full rounded-sm border border-input bg-background px-3.5 py-2 text-xs font-mono text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1.5 block text-foreground font-bold">
                  Presentation Video Link (YouTube / Loom) *
                </label>
                <input
                  type="text"
                  value={presentationUrl}
                  onChange={(e) => setPresentationUrl(e.target.value)}
                  placeholder="https://youtube.com/watch?v=demo_presentation"
                  className="w-full rounded-sm border border-input bg-background px-3.5 py-2 text-xs font-mono text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1.5 block text-foreground font-bold">
                  Product Demo Video Link (YouTube / Loom) *
                </label>
                <input
                  type="text"
                  value={demoUrl}
                  onChange={(e) => setDemoUrl(e.target.value)}
                  placeholder="https://youtube.com/watch?v=demo_crowd_alert"
                  className="w-full rounded-sm border border-input bg-background px-3.5 py-2 text-xs font-mono text-foreground focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Video Profiles */}
          <div className="panel p-6 bg-card border-border space-y-4">
            <span className="label-mono text-level-orange font-bold">3. TEAM MEMBER VIDEO PROFILES</span>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-mono mb-1.5 block text-foreground font-bold">
                  Participant 1 Video Profile URL *
                </label>
                <input
                  type="text"
                  value={member1VideoUrl}
                  onChange={(e) => setMember1VideoUrl(e.target.value)}
                  placeholder="https://youtube.com/watch?v=participant1_profile"
                  className="w-full rounded-sm border border-input bg-background px-3.5 py-2 text-xs font-mono text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1.5 block text-foreground font-bold">
                  Participant 2 (Teammate) Video Profile URL
                </label>
                <input
                  type="text"
                  value={member2VideoUrl}
                  onChange={(e) => setMember2VideoUrl(e.target.value)}
                  placeholder="https://youtube.com/watch?v=participant2_profile"
                  className="w-full rounded-sm border border-input bg-background px-3.5 py-2 text-xs font-mono text-foreground focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Optional Engineering Documents */}
          <div className="panel p-6 bg-card border-border space-y-4">
            <span className="label-mono text-muted-foreground font-bold">4. ADDITIONAL ENGINEERING ASSETS (OPTIONAL)</span>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="label-mono mb-1 block text-foreground text-xs">
                  Architecture Diagram Link
                </label>
                <input
                  type="url"
                  value={architectureUrl}
                  onChange={(e) => setArchitectureUrl(e.target.value)}
                  placeholder="https://figma.com/... or image link"
                  className="w-full rounded-sm border border-input bg-background px-3 py-1.5 text-xs font-mono text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground text-xs">
                  Dataset / Model Weights Link
                </label>
                <input
                  type="url"
                  value={datasetUrl}
                  onChange={(e) => setDatasetUrl(e.target.value)}
                  placeholder="https://kaggle.com/... or roboflow link"
                  className="w-full rounded-sm border border-input bg-background px-3 py-1.5 text-xs font-mono text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="label-mono mb-1 block text-foreground text-xs">
                  Documentation / Notion Link
                </label>
                <input
                  type="url"
                  value={documentationUrl}
                  onChange={(e) => setDocumentationUrl(e.target.value)}
                  placeholder="https://notion.so/..."
                  className="w-full rounded-sm border border-input bg-background px-3 py-1.5 text-xs font-mono text-foreground focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          </div>

          {errorMessage && (
            <div className="rounded-sm bg-destructive/15 border border-destructive/30 p-4 text-xs font-semibold text-destructive">
              ⚠️ {errorMessage}
            </div>
          )}

          {/* Submit Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-border">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="w-full sm:w-auto rounded-sm border border-border bg-surface px-6 py-3 text-xs font-bold text-foreground hover:bg-secondary"
            >
              Save Draft 💾
            </button>

            <button
              type="submit"
              disabled={isDeadlinePassed}
              className="w-full sm:w-auto rounded-sm bg-primary px-8 py-3 text-xs font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              {isAlreadySubmitted ? "Update Final Submission 🚀" : "Submit Final Project 🚀"}
            </button>
          </div>
        </form>

        {/* Success Modal */}
        {showSuccessModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-200">
            <div className="panel w-full max-w-md bg-card border-primary/50 p-6 shadow-2xl space-y-4 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-level-green/20 border border-level-green/40 text-3xl">
                🎉
              </div>
              
              <div>
                <span className="label-mono text-level-green font-bold text-xs">SUBMISSION SUCCESSFUL</span>
                <h2 className="mt-1 text-2xl font-bold text-foreground">Project Submitted Successfully!</h2>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                  Your project deliverables, repository, and video profiles have been recorded in the platform database and synced to Google Sheets.
                </p>
              </div>

              <div className="rounded-sm bg-surface p-4 border border-border text-left space-y-2 text-xs font-mono">
                <div><span className="text-muted-foreground">Project:</span> <strong className="text-foreground">{projectName}</strong></div>
                <div><span className="text-muted-foreground">Status:</span> <span className="text-level-green font-bold">✓ Submitted</span></div>
                {submission?.submission_code && (
                  <div><span className="text-muted-foreground">Submission ID:</span> <span className="text-primary font-bold">{submission.submission_code}</span></div>
                )}
                <div><span className="text-muted-foreground">GitHub:</span> <span className="text-primary truncate block">{githubUrl}</span></div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowSuccessModal(false);
                    navigate({ to: "/dashboard" });
                  }}
                  className="w-full rounded-sm bg-primary py-3 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-all shadow-md"
                >
                  Go to Participant Dashboard →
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
