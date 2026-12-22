import { createCentralAuth } from "./central/core.js";
import type { ActionContext, ActionRule, SheetPayload } from "./central/core.js";

/** Sheet headers whose names differ from the fields that the application uses. */
const FIELD_OF_HEADER: Record<string, string> = {
  p1_year: "p1_current_year",
  p1_grad_year: "p1_graduation_year",
  p1_video_url: "p1_video",
  p2_year: "p2_current_year",
  p2_grad_year: "p2_graduation_year",
  p2_video_url: "p2_video",
  live_website_url: "website_url",
  architecture_diagram_url: "architecture_url",
};

function toAppFields(row: SheetPayload): SheetPayload {
  return Object.fromEntries(
    Object.entries(row).map(([key, value]) => [FIELD_OF_HEADER[key] ?? key, String(value ?? "")]),
  );
}

/** A candidate can read and write only under the email address they signed in with. */
function asCandidate(payload: SheetPayload, { candidate }: ActionContext) {
  if (!candidate) return {};
  const { email } = candidate;
  return {
    payload: {
      ...payload,
      data: { ...payload["data"], email, p1_email: email, leader_email: email },
    },
  };
}

const ownRecord: ActionRule = {
  access: "candidate",
  key: (payload) => payload["data"]?.p1_email,
  prepare: asCandidate,
};
const adminAction: ActionRule = { access: "admin" };

export const central = createCentralAuth({
  applicationId: "hackathon_submission",
  cookiePrefix: "tghack",
  // The administrator signs in with the email and password alone, by the owner's decision.
  requireAdminMfa: false,
  sessionCacheMs: 15_000,
  allowSignUp: false,

  /** Finds the candidate's row in the Users sheet, or adds one as registration used to do. */
  async onCandidateSignIn(candidate, helpers) {
    if (candidate.appRecordId) return {};
    const ownId = `usr_${candidate.candidateId.replaceAll("-", "").slice(0, 12)}`;
    try {
      const response = await helpers.readFromAppsScript({
        action: "getData",
        sheet: "Users",
        email: candidate.email,
      });
      const reply = (await response.json()) as SheetPayload;
      if (reply["status"] !== "success") throw new Error(String(reply["message"]));
      const existing = reply["data"]?.[0]?.user_id;
      if (!existing) {
        const nowIso = new Date().toISOString();
        await helpers.syncRecord({
          recordType: "register",
          recordKey: candidate.email,
          candidateId: candidate.candidateId,
          actorAuthUserId: candidate.authUserId,
          payload: {
            action: "register",
            data: {
              id: ownId,
              candidate_id: candidate.candidateId,
              full_name: candidate.fullName,
              email: candidate.email,
              mobile: candidate.mobileNumber,
              date_of_birth: candidate.dateOfBirth || "",
              registration_date: nowIso,
              account_status: "active",
              application_status: "Registered",
              last_updated: nowIso,
              role: "user",
              created_at: nowIso,
            },
          },
        });
      }
      candidate.appRecordId = String(existing || ownId);
      await helpers.saveAppRecordId(candidate.candidateId, candidate.appRecordId);
    } catch (error) {
      // Records are matched by email, so signing in works without the sheet. The next one tries again.
      console.warn("[central] The Users sheet could not be read.", error);
      candidate.appRecordId = ownId;
    }
    return {};
  },

  actions: {
    profile: ownRecord,
    team: ownRecord,
    submission: ownRecord,
    getData: {
      access: "candidate",
      read: true,
      prepare: (payload, { candidate }) =>
        candidate ? { payload: { action: "getData", email: candidate.email } } : { payload },
      async answer(_payload, { candidate, helpers }) {
        if (!candidate) return null;
        const record = await helpers.findSyncRecord("submission", candidate.email, "payload");
        const saved = record?.["payload"]?.data;
        return saved ? { status: "success", count: 1, data: [saved] } : null;
      },
      filter: (reply, { candidate }) => ({
        ...reply,
        data: (Array.isArray(reply?.data) ? reply.data : [])
          .map(toAppFields)
          .filter((row: SheetPayload) => row["p1_email"]?.toLowerCase() === candidate?.email),
      }),
    },
    getAnnouncements: { access: "candidate", read: true },
    getLeaderboard: { access: "admin", read: true },
    admin_score: adminAction,
    admin_update_status: adminAction,
    admin_announcement: adminAction,
  },
});
