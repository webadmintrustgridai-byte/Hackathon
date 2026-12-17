/**
 * =======================================================================
 * TRUSTGRID HACKATHON PLATFORM - MASTER GOOGLE APPS SCRIPT (Code.gs)
 * Version: 2.1.0
 * 
 * Target Spreadsheet:
 * https://docs.google.com/spreadsheets/d/1BC2KM-S5Lgb8G6kVf7YZP1_62mj9BGIbEIV-YilLX3k/edit?gid=0#gid=0
 * Spreadsheet ID: 1BC2KM-S5Lgb8G6kVf7YZP1_62mj9BGIbEIV-YilLX3k
 * Deployed Web App URL:
 * https://script.google.com/macros/s/AKfycbxTB3v-dTYM4S1iPN8ZavnV_q4KiYLb2PcHhfakUHGk8Lu3FT4td7LfHpNKfXu3lFPw/exec
 *
 * Quick Start / Initialization:
 * 1. To initialize all sheets immediately, select 'initializeAllSheets' or 'setupSheets'
 *    from the function dropdown above and click 'Run'.
 * 2. Or, refresh your Google Sheet and click the menu "⚡ Trustgrid Admin" -> "Initialize / Format All Sheets".
 * =======================================================================
 */

var HACKATHON_SPREADSHEET_ID = "1BC2KM-S5Lgb8G6kVf7YZP1_62mj9BGIbEIV-YilLX3k";
var HACKATHON_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbxTB3v-dTYM4S1iPN8ZavnV_q4KiYLb2PcHhfakUHGk8Lu3FT4td7LfHpNKfXu3lFPw/exec";

function getHackathonSpreadsheet_() {
  var properties = PropertiesService.getScriptProperties();
  var propId = String(properties.getProperty("SPREADSHEET_ID") || "").trim();
  if (propId) {
    return SpreadsheetApp.openById(propId);
  }
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) {
    return active;
  }
  return SpreadsheetApp.openById(HACKATHON_SPREADSHEET_ID);
}

var SHEET_NAMES = {
  SUBMISSIONS: "Submissions",
  PROFILES: "Profiles",
  TEAMS: "Teams",
  USERS: "Users",
  JUDGING: "Judging_Scores",
  ANNOUNCEMENTS: "Announcements"
};

/**
 * Adds a custom menu to the Google Spreadsheet UI for one-click initialization
 */
function onOpen() {
  try {
    var ui = SpreadsheetApp.getUi();
    if (ui) {
      ui.createMenu("⚡ Trustgrid Admin")
        .addItem("🚀 Initialize / Format All Sheets", "initializeAllSheets")
        .addItem("📊 Auto-Sort Submissions by Timestamp", "sortSubmissionsByTime")
        .addItem("🧪 Send Test Sync Ping", "sendTestSyncPing")
        .addToUi();
    }
  } catch (e) {
    Logger.log("Notice: getUi() not available in current execution context (normal if run from code editor directly): " + e.toString());
  }
}

/**
 * Direct initialization function - Run this to create all tabs with styled headers!
 */
function initializeAllSheets() {
  var ss = getHackathonSpreadsheet_();
  
  // 1. Submissions Sheet (Master Table)
  getOrCreateSheet(ss, SHEET_NAMES.SUBMISSIONS, [
    "Timestamp", "Submission Code", "Status", "Project Name", "Hackathon Group", "Team Name",
    "P1 Name", "P1 Email", "P1 Mobile", "P1 College", "P1 State", "P1 City", "P1 Degree", "P1 Department", "P1 Year", "P1 Grad Year", "P1 Video URL",
    "P2 Name", "P2 Email", "P2 Mobile", "P2 College", "P2 State", "P2 City", "P2 Degree", "P2 Department", "P2 Year", "P2 Grad Year", "P2 Video URL",
    "Short Description", "Detailed Description", "GitHub URL", "Live Website URL", "Presentation Video URL", "Demo Video URL", "Architecture Diagram URL", "Dataset URL", "Documentation URL", "Evaluation Status"
  ], "#1E3A8A");

  // 2. Profiles Sheet
  getOrCreateSheet(ss, SHEET_NAMES.PROFILES, [
    "Timestamp", "Email", "Full Name", "Mobile", "College Name", "State", "City", "Degree", "Department", "Current Year", "Graduation Year", "Hackathon Group", "CGPA", "Video Profile URL"
  ], "#2563EB");

  // 3. Teams Sheet
  getOrCreateSheet(ss, SHEET_NAMES.TEAMS, [
    "Timestamp", "Team ID", "Team Name", "Leader Email", "P1 Name", "P2 Name", "P2 Email", "P2 Mobile", "P2 College", "Hackathon Group"
  ], "#4338CA");

  // 4. Users Sheet
  getOrCreateSheet(ss, SHEET_NAMES.USERS, [
    "Timestamp", "User ID", "Email", "Mobile", "Role", "Created At",
    "Candidate ID", "Full Name", "Date of Birth", "Registration Date", "Account Status", "Application Status", "Last Updated"
  ], "#0D9488");

  // 5. Judging & Evaluation Scores Sheet
  getOrCreateSheet(ss, SHEET_NAMES.JUDGING, [
    "Timestamp", "Submission Code", "Team Name", "Judge Email", "Innovation (50)", "Technical Architecture (50)", "Feasibility (50)", "Presentation (50)", "Total Score (200)", "Feedback", "Verdict"
  ], "#B45309");

  // 6. Announcements Sheet
  getOrCreateSheet(ss, SHEET_NAMES.ANNOUNCEMENTS, [
    "Timestamp", "Title", "Content", "Priority", "Author"
  ], "#DC2626");

  // Remove default 'Sheet1' if empty and other sheets exist
  try {
    var defaultSheet = ss.getSheetByName("Sheet1");
    if (defaultSheet && ss.getSheets().length > 1 && defaultSheet.getLastRow() === 0) {
      ss.deleteSheet(defaultSheet);
    }
  } catch (e) {
    Logger.log("Default sheet cleanup notice: " + e.toString());
  }

  Logger.log("✅ All Trustgrid sheets initialized successfully!");
}

// Alias for easy execution
function setupSheets() {
  initializeAllSheets();
}

/**
 * Handle incoming POST requests from Webhook (Register, Profile, Team, Submissions, Admin Judging)
 */
function appDoPost_(e) {
  var lock = LockService.getScriptLock();
  var locked = false;
  var action = "submission";
  try {
    var contents = e.postData ? e.postData.contents : "{}";
    var payload = JSON.parse(contents);
    action = payload.action || "submission";
    var data = payload.data || payload;

    lock.waitLock(25000);
    locked = true;

    var ss = getHackathonSpreadsheet_();
    initializeAllSheets();

    var responseData = {};

    switch (action) {
      // ---------------- USER ACTIONS ----------------
      case "register":
      case "syncCandidate":
        responseData = handleUserRegister(ss, payload.candidate || data, payload);
        if (!responseData.message) responseData.message = "User synced successfully!";
        break;

      case "profile":
        handleProfileUpdate(ss, data);
        responseData = { message: "Profile saved successfully!" };
        break;

      case "team":
        handleTeamUpdate(ss, data);
        responseData = { message: "Team details synced successfully!" };
        break;

      case "submission":
        handleSubmission(ss, data);
        responseData = { message: "Hackathon project submitted successfully!" };
        break;

      // ---------------- ADMIN ACTIONS ----------------
      case "admin_score":
        handleJudgingScore(ss, data);
        responseData = { message: "Evaluation score recorded successfully!" };
        break;

      case "admin_update_status":
        handleStatusUpdate(ss, data);
        responseData = { message: "Submission status updated successfully!" };
        break;

      case "admin_announcement":
        handleAnnouncement(ss, data);
        responseData = { message: "Announcement published successfully!" };
        break;

      default:
        handleSubmission(ss, data);
        responseData = { message: "Record synced successfully!" };
        break;
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      synced: true,
      action: action,
      ...responseData
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    Logger.log("doPost Error: " + err.toString());
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      synced: false,
      action: action,
      error: err && err.code ? err.code : "REQUEST_ERROR",
      message: err && err.message ? err.message : err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    if (locked) {
      lock.releaseLock();
    }
  }
}

/**
 * Handle GET requests for data retrieval
 */
function appDoGet_(e) {
  try {
    var ss = getHackathonSpreadsheet_();
    initializeAllSheets();
    
    var params = e && e.parameter ? e.parameter : {};
    var action = params.action || "getData";
    var email = params.email ? params.email.trim().toLowerCase() : "";
    var targetSheetName = params.sheet || SHEET_NAMES.SUBMISSIONS;

    if (action === "getAnnouncements") {
      var annSheet = ss.getSheetByName(SHEET_NAMES.ANNOUNCEMENTS);
      var announcements = getSheetRowsAsJson(annSheet);
      return ContentService.createTextOutput(JSON.stringify({
        status: "success",
        data: announcements
      })).setMimeType(ContentService.MimeType.JSON);
    }

    if (action === "getLeaderboard") {
      var scoreSheet = ss.getSheetByName(SHEET_NAMES.JUDGING);
      var scores = getSheetRowsAsJson(scoreSheet);
      return ContentService.createTextOutput(JSON.stringify({
        status: "success",
        data: scores
      })).setMimeType(ContentService.MimeType.JSON);
    }

    var sheet = ss.getSheetByName(targetSheetName) || ss.getSheetByName(SHEET_NAMES.SUBMISSIONS);
    var allRows = getSheetRowsAsJson(sheet);

    if (email) {
      allRows = allRows.filter(function(row) {
        return (
          (row.p1_email && row.p1_email.toString().toLowerCase() === email) ||
          (row.email && row.email.toString().toLowerCase() === email) ||
          (row.leader_email && row.leader_email.toString().toLowerCase() === email)
        );
      });
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      count: allRows.length,
      data: allRows
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// =======================================================================
// HANDLERS
// =======================================================================

function isValidEmail_(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

function safeCell_(val) {
  if (val === null || val === undefined) return "";
  var s = String(val);
  if (/^[=+\-@\t\r]/.test(s)) return "'" + s;
  return s;
}

function handleUserRegister(ss, item, fullPayload) {
  var sheet = ss.getSheetByName(SHEET_NAMES.USERS);
  var src = item || {};
  var timestamp = getISTTimestamp();
  var nowIso = new Date().toISOString();
  var email = String(src.email || src.Primary_Email || "").trim().toLowerCase();
  if (!isValidEmail_(email)) {
    var err = new Error("Valid email address is required for candidate registration.");
    err.code = "VALIDATION_ERROR";
    throw err;
  }

  var candidateId = String(src.candidateId || src.candidate_id || src.id || (fullPayload && fullPayload.centralCandidateId) || "").trim();
  var userId = String(src.id || candidateId || ("usr_" + Utilities.getUuid().substring(0, 8))).trim();
  var fullName = safeCell_(String(src.full_name || src.fullName || src.name || "").trim());
  var mobile = safeCell_(String(src.mobile || src.mobileNumber || "").trim());
  var dob = safeCell_(String(src.date_of_birth || src.dateOfBirth || src.dob || "").trim());
  var regDate = safeCell_(String(src.registration_date || src.registrationDate || src.created_at || timestamp).trim());
  var accountStatus = safeCell_(String(src.account_status || src.accountStatus || "ACTIVE").trim());
  var appStatus = safeCell_(String(src.application_status || src.applicationStatus || "REGISTERED").trim());
  var lastUpdated = safeCell_(String(src.last_updated || src.lastUpdated || nowIso).trim());
  var role = safeCell_(String(src.role || "user").trim());

  var lastCol = Math.max(sheet.getLastColumn(), 1);
  var headerRow = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  var headerMap = {};
  for (var h = 0; h < headerRow.length; h++) {
    var hName = String(headerRow[h] || "").trim();
    if (hName) headerMap[hName] = h;
  }

  var lastRow = sheet.getLastRow();
  var matchRow = -1;
  var existingRow = null;
  if (lastRow > 1) {
    var data = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
    var idCol = headerMap["Candidate ID"] !== undefined ? headerMap["Candidate ID"] : -1;
    var centralCol = headerMap["Central Candidate ID"] !== undefined ? headerMap["Central Candidate ID"] : -1;
    var userCol = headerMap["User ID"] !== undefined ? headerMap["User ID"] : 1;
    var emailCol = headerMap["Email"] !== undefined ? headerMap["Email"] : 2;
    for (var i = 0; i < data.length; i++) {
      var rEmail = String(data[i][emailCol] || "").trim().toLowerCase();
      var rCandId = idCol >= 0 ? String(data[i][idCol] || "").trim() : "";
      var rCentralId = centralCol >= 0 ? String(data[i][centralCol] || "").trim() : "";
      var rUserId = String(data[i][userCol] || "").trim();
      if ((candidateId && (rCandId === candidateId || rCentralId === candidateId || rUserId === candidateId)) || (email && rEmail === email)) {
        matchRow = i + 2;
        existingRow = data[i].slice();
        break;
      }
    }
  }

  var rowValues = existingRow || new Array(headerRow.length).fill("");
  function setField(colName, val, preserveExisting) {
    var idx = headerMap[colName];
    if (idx === undefined) return;
    if (preserveExisting && rowValues[idx] && !val) return;
    if (val !== undefined && val !== null && val !== "") {
      rowValues[idx] = val;
    } else if (!preserveExisting && rowValues[idx] === undefined) {
      rowValues[idx] = "";
    }
  }

  setField("Timestamp", timestamp, true);
  setField("User ID", userId, true);
  setField("Email", email, false);
  setField("Mobile", mobile, true);
  setField("Role", role, true);
  setField("Created At", src.created_at || regDate || timestamp, true);
  setField("Candidate ID", candidateId || userId, false);
  setField("Full Name", fullName, true);
  setField("Date of Birth", dob, true);
  setField("Registration Date", regDate, true);
  setField("Account Status", accountStatus, false);
  setField("Application Status", appStatus, false);
  setField("Last Updated", lastUpdated, false);
  if (candidateId && headerMap["Central Candidate ID"] !== undefined) {
    setField("Central Candidate ID", candidateId, true);
  }

  if (matchRow > 0) {
    sheet.getRange(matchRow, 1, 1, rowValues.length).setValues([rowValues]);
    return { operation: "UPDATED", candidateId: rowValues[headerMap["Candidate ID"]] || candidateId || userId, email: email };
  } else {
    sheet.appendRow(rowValues);
    return { operation: "CREATED", candidateId: rowValues[headerMap["Candidate ID"]] || candidateId || userId, email: email };
  }
}

function handleProfileUpdate(ss, item) {
  var sheet = ss.getSheetByName(SHEET_NAMES.PROFILES);
  var timestamp = getISTTimestamp();
  var email = item.email || item.p1_email || "";

  var row = [
    timestamp,
    email,
    item.full_name || item.p1_name || "",
    item.mobile || item.p1_mobile || "",
    item.college_name || item.p1_college || "",
    item.state || item.p1_state || "",
    item.city || item.p1_city || "",
    item.degree || item.p1_degree || "",
    item.department || item.p1_department || "",
    item.current_year || item.p1_current_year || "",
    item.graduation_year || item.p1_graduation_year || "",
    item.hackathon_group || "",
    item.cgpa || "",
    item.video_profile_url || item.p1_video || ""
  ];

  upsertRecord(sheet, row, 1, -1, email, "");
}

function handleTeamUpdate(ss, item) {
  var sheet = ss.getSheetByName(SHEET_NAMES.TEAMS);
  var timestamp = getISTTimestamp();
  var leaderEmail = item.leader_email || item.p1_email || item.email || "";
  var teamId = item.team_id || item.id || ("team_" + leaderEmail);

  var row = [
    timestamp,
    teamId,
    item.team_name || "Solo Participant",
    leaderEmail,
    item.p1_name || item.full_name || "",
    item.p2_name || "",
    item.p2_email || "",
    item.p2_mobile || "",
    item.p2_college || "",
    item.hackathon_group || ""
  ];

  upsertRecord(sheet, row, 3, 1, leaderEmail, teamId);
}

function handleSubmission(ss, item) {
  var sheet = ss.getSheetByName(SHEET_NAMES.SUBMISSIONS);
  var timestamp = getISTTimestamp();
  var email = item.p1_email || item.email || "";
  var subCode = item.submission_code || item.id || ("TG-CROWD-" + Math.floor(100000 + Math.random() * 900000));

  var row = [
    timestamp,
    subCode,
    item.status || "Submitted",
    item.project_name || "",
    item.hackathon_group || "",
    item.team_name || "",
    item.p1_name || item.full_name || "",
    email,
    item.p1_mobile || item.mobile || "",
    item.p1_college || item.college_name || "",
    item.p1_state || item.state || "",
    item.p1_city || item.city || "",
    item.p1_degree || item.degree || "",
    item.p1_department || item.department || "",
    item.p1_current_year || item.current_year || "",
    item.p1_graduation_year || item.graduation_year || "",
    item.p1_video || item.video_profile_url || "",
    item.p2_name || "",
    item.p2_email || "",
    item.p2_mobile || "",
    item.p2_college || "",
    item.p2_state || "",
    item.p2_city || "",
    item.p2_degree || "",
    item.p2_department || "",
    item.p2_current_year || "",
    item.p2_graduation_year || "",
    item.p2_video || "",
    item.short_description || "",
    item.detailed_description || "",
    item.github_url || "",
    item.website_url || "",
    item.presentation_video_url || item.presentation_url || "",
    item.demo_video_url || item.demo_url || "",
    item.architecture_url || "",
    item.dataset_url || "",
    item.documentation_url || ""
  ];

  upsertRecord(sheet, row, 7, 1, email, subCode);

  // Send automated confirmation email to participant
  if (email && item.status === "Submitted") {
    sendConfirmationEmail(email, item.p1_name || "Participant", subCode, item.project_name || "Hackathon Project");
  }
}

function handleJudgingScore(ss, item) {
  var sheet = ss.getSheetByName(SHEET_NAMES.JUDGING);
  var timestamp = getISTTimestamp();
  var subCode = item.submission_code || "";
  var judgeEmail = item.judge_email || "admin@trustgrid.ai";

  var totalScore = (
    Number(item.score_innovation || 0) +
    Number(item.score_technical || 0) +
    Number(item.score_feasibility || 0) +
    Number(item.score_presentation || 0)
  );

  var row = [
    timestamp,
    subCode,
    item.team_name || "",
    judgeEmail,
    Number(item.score_innovation || 0),
    Number(item.score_technical || 0),
    Number(item.score_feasibility || 0),
    Number(item.score_presentation || 0),
    totalScore,
    item.feedback || "",
    item.verdict || "Shortlisted"
  ];

  sheet.appendRow(row);

  if (subCode) {
    var subSheet = ss.getSheetByName(SHEET_NAMES.SUBMISSIONS);
    if (subSheet && subSheet.getLastRow() > 1) {
      var subLastCol = subSheet.getLastColumn();
      var subHeaders = subSheet.getRange(1, 1, 1, subLastCol).getValues()[0];
      var evalCol = -1;
      for (var h = 0; h < subHeaders.length; h++) {
        if (String(subHeaders[h] || "").trim() === "Evaluation Status") {
          evalCol = h + 1;
          break;
        }
      }
      if (evalCol === -1) {
        evalCol = subLastCol + 1;
        subSheet.getRange(1, evalCol).setValue("Evaluation Status");
      }
      var subData = subSheet.getDataRange().getValues();
      for (var i = 1; i < subData.length; i++) {
        if (subData[i][1] && subData[i][1].toString().trim() === subCode.toString().trim()) {
          subSheet.getRange(i + 1, evalCol).setValue(safeCell_(item.verdict || "Evaluated"));
          break;
        }
      }
    }
  }
}

function handleStatusUpdate(ss, item) {
  var sheet = ss.getSheetByName(SHEET_NAMES.SUBMISSIONS);
  var subCode = item.submission_code;
  var newStatus = item.status;
  if (!subCode || !newStatus) return;

  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][1] && data[i][1].toString().trim() === subCode.toString().trim()) {
      sheet.getRange(i + 1, 3).setValue(newStatus);
      break;
    }
  }
}

function handleAnnouncement(ss, item) {
  var sheet = ss.getSheetByName(SHEET_NAMES.ANNOUNCEMENTS);
  var timestamp = getISTTimestamp();
  var row = [
    timestamp,
    item.title || "Announcement",
    item.content || "",
    item.priority || "NORMAL",
    item.author || "Trustgrid Committee"
  ];
  sheet.appendRow(row);
}

// =======================================================================
// AUTOMATED EMAIL NOTIFICATIONS
// =======================================================================

function sendConfirmationEmail(recipientEmail, name, subCode, projectName) {
  try {
    var subject = "✅ Submission Confirmed: " + projectName + " (" + subCode + ")";
    var htmlBody = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #E2E8F0; border-radius: 12px; background-color: #FFFFFF;">
        <div style="background: linear-gradient(135deg, #1E3A8A, #3B82F6); padding: 20px; border-radius: 8px; text-align: center; color: white;">
          <h1 style="margin: 0; font-size: 24px;">TRUSTGRID HACKATHON 2026</h1>
          <p style="margin: 4px 0 0 0; opacity: 0.9; font-size: 14px;">Submission Confirmed</p>
        </div>
        <div style="padding: 24px 8px; color: #334155;">
          <p style="font-size: 16px;">Hello <b>${name}</b>,</p>
          <p>Your hackathon project submission has been received and verified on the Trustgrid Platform.</p>
          
          <div style="background-color: #F8FAFC; border: 1px dashed #94A3B8; border-radius: 8px; padding: 16px; margin: 20px 0;">
            <p style="margin: 4px 0;"><b>Project Name:</b> ${projectName}</p>
            <p style="margin: 4px 0;"><b>Submission ID:</b> <span style="color: #2563EB; font-weight: bold;">${subCode}</span></p>
            <p style="margin: 4px 0;"><b>Status:</b> <span style="color: #16A34A; font-weight: bold;">Submitted</span></p>
          </div>

          <p>Our evaluation jury will assess your submission. You can monitor your review status in your Trustgrid portal.</p>
          <p style="margin-top: 24px;">Best regards,<br><b>Trustgrid Hackathon Team</b></p>
        </div>
      </div>
    `;

    MailApp.sendEmail({
      to: recipientEmail,
      subject: subject,
      htmlBody: htmlBody
    });
  } catch (e) {
    Logger.log("Failed to send email to " + recipientEmail + ": " + e.toString());
  }
}

// =======================================================================
// INITIALIZATION AND UTILITIES
// =======================================================================

function getOrCreateSheet(ss, sheetName, headers, headerColor) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    var range = sheet.getRange(1, 1, 1, headers.length);
    range.setFontWeight("bold")
         .setBackground(headerColor || "#1E3A8A")
         .setFontColor("#FFFFFF");
    sheet.setFrozenRows(1);
  } else if (headers && headers.length > 0) {
    var lastCol = Math.max(sheet.getLastColumn(), 1);
    var existingHeaders = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) {
      return String(h || "").trim();
    });
    var missingHeaders = [];
    for (var i = 0; i < headers.length; i++) {
      if (existingHeaders.indexOf(headers[i]) === -1) {
        missingHeaders.push(headers[i]);
      }
    }
    if (missingHeaders.length > 0) {
      sheet.getRange(1, lastCol + 1, 1, missingHeaders.length).setValues([missingHeaders]);
      var appendRange = sheet.getRange(1, lastCol + 1, 1, missingHeaders.length);
      appendRange.setFontWeight("bold")
                 .setBackground(headerColor || "#1E3A8A")
                 .setFontColor("#FFFFFF");
      sheet.setFrozenRows(1);
    }
  }
  return sheet;
}

function upsertRecord(sheet, rowValues, emailColIndex, codeColIndex, email, code) {
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    sheet.appendRow(rowValues);
    return;
  }

  var data = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues();
  var matchRowIndex = -1;

  for (var i = 0; i < data.length; i++) {
    var rowEmail = emailColIndex >= 0 ? data[i][emailColIndex] : "";
    var rowCode = codeColIndex >= 0 ? data[i][codeColIndex] : "";

    // A code that already belongs to another email address is never taken over.
    var isOtherOwner = email && rowEmail && rowEmail.toString().trim().toLowerCase() !== email.toString().trim().toLowerCase();
    if (!isOtherOwner && code && rowCode && rowCode.toString().trim().toLowerCase() === code.toString().trim().toLowerCase()) {
      matchRowIndex = i + 2;
      break;
    }
    if (email && rowEmail && rowEmail.toString().trim().toLowerCase() === email.toString().trim().toLowerCase()) {
      matchRowIndex = i + 2;
      break;
    }
  }

  if (matchRowIndex > 0) {
    sheet.getRange(matchRowIndex, 1, 1, rowValues.length).setValues([rowValues]);
  } else {
    sheet.appendRow(rowValues);
  }
}

function getSheetRowsAsJson(sheet) {
  if (!sheet || sheet.getLastRow() <= 1) return [];
  var rows = sheet.getDataRange().getValues();
  var headers = rows[0];
  var list = [];

  for (var i = 1; i < rows.length; i++) {
    var obj = {};
    for (var j = 0; j < headers.length; j++) {
      var key = headers[j].toString().toLowerCase().replace(/[^a-z0-9]/g, "_");
      obj[key] = rows[i][j];
    }
    list.push(obj);
  }
  return list;
}

function sortSubmissionsByTime() {
  var ss = getHackathonSpreadsheet_();
  var sheet = ss.getSheetByName(SHEET_NAMES.SUBMISSIONS);
  if (sheet && sheet.getLastRow() > 1) {
    var range = sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn());
    range.sort({ column: 1, ascending: false });
  }
}

function sendTestSyncPing() {
  var ss = getHackathonSpreadsheet_();
  initializeAllSheets();
  try {
    var ui = SpreadsheetApp.getUi();
    if (ui) {
      ui.alert("✅ Success: Trustgrid Sheets are initialized and ready to receive live data!");
    }
  } catch (e) {
    Logger.log("✅ Success: Trustgrid Sheets are initialized and ready to receive live data!");
  }
}

function getISTTimestamp() {
  return new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
}

var CENTRAL_CONFIG = {
  spreadsheet: function () { return getHackathonSpreadsheet_(); },
  sheets: [
    { name: SHEET_NAMES.USERS, emailHeader: "Email" },
    { name: SHEET_NAMES.PROFILES, emailHeader: "Email" },
    { name: SHEET_NAMES.TEAMS, emailHeader: "Leader Email" },
    { name: SHEET_NAMES.SUBMISSIONS, emailHeader: "P1 Email" }
  ],
  isOpen: function () { return false; },
  emailOf: function (request) {
    var data = request.data || {};
    var cand = request.candidate || {};
    return data.p1_email || data.leader_email || data.email || cand.email || cand.Primary_Email || request.email;
  }
};

// ===== TRUSTGRID CENTRAL SYNC: BEGIN (generated from shared/central-auth/apps-script-central.gs) =====
// Accepts signed calls from the application's server and links rows to the central Candidate ID.
//
// Script Property CENTRAL_SYNC_SECRET (the same value as APPS_SCRIPT_SYNC_SECRET in Vercel):
//   not set -> this script answers exactly as it did before
//   set     -> every unsigned request is refused, except what CENTRAL_CONFIG.isOpen allows

var CENTRAL_ID_HEADER = 'Central Candidate ID';
var CENTRAL_MAX_AGE_MS = 10 * 60 * 1000;
var centralTrusted_ = false; // True only while a signed request is being handled.

function doGet(e) {
  return centralHandle_(e, 'GET');
}

function doPost(e) {
  return centralHandle_(e, 'POST');
}

function centralHandle_(e, method) {
  try {
    var request = centralReadRequest_(e, method);
    var properties = PropertiesService.getScriptProperties();
    var secret = properties.getProperty('CENTRAL_SYNC_SECRET') || '';
    centralTrusted_ = secret !== '' && centralIsSigned_(secret, request);

    if (secret && !centralTrusted_ && !CENTRAL_CONFIG.isOpen(request, method, properties, e)) {
      return centralJson_({ success: false, status: 'error', error: 'UNAUTHORIZED', message: 'Unauthorized.' });
    }
    if (!centralTrusted_) return method === 'POST' ? appDoPost_(e) : appDoGet_(e);

    if (request.action === 'mapCandidates') {
      return centralJson_({ success: true, status: 'success', updated: centralMapCandidates_(request.candidates || {}) });
    }
    if (method === 'GET') return appDoGet_(e);

    // A repeated request gets the first answer again instead of writing twice.
    var cache = CacheService.getScriptCache();
    var cacheKey = 'central_' + request.centralRequestId;
    var previous = cache.get(cacheKey);
    if (previous) return ContentService.createTextOutput(previous).setMimeType(ContentService.MimeType.JSON);

    var output = appDoPost_(e);
    var text = output.getContent();
    var result = {};
    try {
      result = JSON.parse(text);
    } catch (ignore) {}
    if (result.success === true || result.status === 'success') {
      try {
        if (text.length < 90000) cache.put(cacheKey, text, 21600);
        var email = String(CENTRAL_CONFIG.emailOf(request) || '').trim().toLowerCase();
        if (email && request.centralCandidateId) {
          var ids = {};
          ids[email] = request.centralCandidateId;
          centralMapCandidates_(ids);
        }
      } catch (linkError) {
        // The record itself is saved. The next mapCandidates run fills in a missing ID.
        Logger.log('Central Candidate ID was not written: ' + linkError);
      }
    }
    return output;
  } catch (err) {
    return centralJson_({
      success: false,
      status: 'error',
      error: 'INTERNAL_ERROR',
      message: err && err.message ? String(err.message) : 'Unexpected server error.'
    });
  }
}

function centralReadRequest_(e, method) {
  var request = {};
  var parameters = (e && e.parameter) || {};
  Object.keys(parameters).forEach(function (key) { request[key] = parameters[key]; });
  if (method === 'POST' && e && e.postData && e.postData.contents) {
    try {
      var body = JSON.parse(e.postData.contents);
      Object.keys(body).forEach(function (key) { request[key] = body[key]; });
    } catch (ignore) {}
  }
  return request;
}

function centralIsSigned_(secret, request) {
  var time = Number(request.centralTs);
  var id = String(request.centralRequestId || '');
  var given = String(request.centralSignature || '');
  if (!time || !id || Math.abs(Date.now() - time) > CENTRAL_MAX_AGE_MS) return false;
  var expected = Utilities.computeHmacSha256Signature(
    request.centralTs + '.' + id + '.' + String(request.action || ''),
    secret,
    Utilities.Charset.UTF_8
  ).map(function (byte) { return ('0' + (byte & 255).toString(16)).slice(-2); }).join('');
  var difference = expected.length ^ given.length;
  for (var i = 0; i < expected.length; i++) {
    difference |= expected.charCodeAt(i) ^ (given.charCodeAt(i) || 0);
  }
  return difference === 0;
}

/** Writes central IDs next to existing rows, matched by email. The column is added last. */
function centralMapCandidates_(ids) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var updated = 0;
    CENTRAL_CONFIG.sheets.forEach(function (target) {
      var sheet = CENTRAL_CONFIG.spreadsheet().getSheetByName(target.name);
      if (!sheet || sheet.getLastRow() < 2) return;
      var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String);
      // Wait until the app has added all of its own columns, so this one stays last.
      if (target.minColumns && headers.length < target.minColumns) return;
      var emailColumn = headers.indexOf(target.emailHeader) + 1;
      if (!emailColumn) return;
      var idColumn = headers.indexOf(CENTRAL_ID_HEADER) + 1;
      if (!idColumn) {
        idColumn = headers.length + 1;
        if (idColumn > sheet.getMaxColumns()) sheet.insertColumnAfter(sheet.getMaxColumns());
        sheet.getRange(1, idColumn).setValue(CENTRAL_ID_HEADER);
      }
      var count = sheet.getLastRow() - 1;
      var emails = sheet.getRange(2, emailColumn, count, 1).getValues();
      var current = sheet.getRange(2, idColumn, count, 1).getValues();
      for (var i = 0; i < count; i++) {
        var email = String(emails[i][0] || '');
        if (target.isJson) {
          try {
            email = String(JSON.parse(email.replace(/^'/, '')).email || '');
          } catch (ignore) {
            continue;
          }
        }
        var id = ids[email.trim().toLowerCase()];
        if (id && String(current[i][0]) !== id) {
          sheet.getRange(i + 2, idColumn).setValue(id);
          updated++;
        }
      }
    });
    return updated;
  } finally {
    lock.releaseLock();
  }
}

function centralJson_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
// ===== TRUSTGRID CENTRAL SYNC: END =====
