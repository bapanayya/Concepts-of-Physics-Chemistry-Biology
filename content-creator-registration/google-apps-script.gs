/**
 * SankalpAgni Content Creator Registration — Google Sheets Backend (Free)
 *
 * SETUP (takes ~2 minutes):
 * 1. Create a new Google Sheet (e.g., "SankalpAgni Content Creator Registrations").
 * 2. Click Extensions -> Apps Script.
 * 3. Delete any default code and paste this entire file. Click Save.
 * 4. Click Deploy -> New deployment -> Select type: Web app.
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Click Deploy, authorize access, and copy the Web App URL (`.../exec`).
 * 6. Paste that URL into `CONFIG.SUBMISSION_ENDPOINT` inside `app.js`.
 */

const SHEET_NAME = 'Registrations';
const HEADERS = [
  'Reference ID',
  'Submitted At (IST)',
  'Full Name',
  'Email',
  'Mobile',
  'WhatsApp',
  'City / District',
  'State / UT',
  'Qualification',
  'Current Role',
  'Organization',
  'Experience',
  'Subjects',
  'Content Types',
  'Languages',
  'Weekly Availability',
  'Collaboration Model',
  'Portfolio URL',
  'Strengths / Notes',
];

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    const sheet = getOrCreateSheet();

    const row = [
      data.refId || '',
      data.submittedAt || new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      data.fullName || '',
      data.email || '',
      data.mobile ? "'" + String(data.mobile) : '',
      data.whatsapp ? "'" + String(data.whatsapp) : '',
      data.city || '',
      data.state || '',
      data.qualification || '',
      data.currentRole || '',
      data.organization || '',
      data.experience || '',
      Array.isArray(data.subjects) ? data.subjects.join(', ') : data.subjects || '',
      Array.isArray(data.contentTypes) ? data.contentTypes.join(', ') : data.contentTypes || '',
      Array.isArray(data.languages) ? data.languages.join(', ') : data.languages || '',
      data.availability || '',
      data.engagementType || '',
      data.portfolioUrl || '',
      data.bio || '',
    ];

    sheet.appendRow(row);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, refId: data.refId || '' })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: err.message })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, service: 'SankalpAgni Content Creator Registration API' })
  ).setMimeType(ContentService.MimeType.JSON);
}
