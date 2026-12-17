import { centralAuth } from "./central-client";

/**
 * Google Sheets integration. Records go to this site's own server, which saves them in
 * Supabase first and then updates the Google Sheet.
 */

export interface GoogleSheetPayload {
  action: "profile" | "team" | "submission";
  data: Record<string, any>;
}

// The last version of each record that could not be sent, for example while offline.
const UNSENT_KEY = "tg_hackathon_unsent";

type Unsent = Partial<Record<GoogleSheetPayload["action"], GoogleSheetPayload>>;

function readUnsent(): Unsent {
  try {
    return JSON.parse(localStorage.getItem(UNSENT_KEY) || "{}") as Unsent;
  } catch {
    return {};
  }
}

export async function sendToGoogleSheet(
  payload: GoogleSheetPayload,
): Promise<{ success: boolean; message?: string }> {
  const reply = await centralAuth.sheet({ ...payload, timestamp: new Date().toISOString() });
  const unsent = readUnsent();
  if (reply.isTemporary) unsent[payload.action] = payload;
  else delete unsent[payload.action];
  localStorage.setItem(UNSENT_KEY, JSON.stringify(unsent));
  const isSaved = reply.success || reply["status"] === "success";
  if (!isSaved) console.error("Failed to save data:", reply.message);
  return { success: isSaved, message: reply.message ?? "" };
}

export async function fetchUserDataFromSheet(
  email: string,
): Promise<{ success: boolean; data?: any[] }> {
  for (const payload of Object.values(readUnsent())) {
    if (payload.data["email"] !== email) continue;
    const sent = await sendToGoogleSheet(payload);
    // The stored copy is older than what this browser holds, so it must not replace it.
    if (!sent.success) return { success: false };
  }
  const reply = await centralAuth.sheet({ action: "getData" });
  return reply["status"] === "success" && Array.isArray(reply["data"])
    ? { success: true, data: reply["data"] }
    : { success: false };
}
