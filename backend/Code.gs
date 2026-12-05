// Attach this script to the ParUp signups spreadsheet before deployment.
// Deploy as a web app that runs as the owner and accepts anonymous form posts.
const TAB_NAME = 'Signups';
const HEADERS = ['Timestamp', 'Email', 'Location', 'Availability', 'Experience', 'Preferred round style', 'Consent', 'Source'];

function setup() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) throw new Error('Open Apps Script from the ParUp signups spreadsheet first.');
  let sheet = spreadsheet.getSheetByName(TAB_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(TAB_NAME);
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
}

function doPost(e) {
  const values = (e && e.parameter) || {};
  const responseToken = String(values.response_token || '').replace(/[^a-f0-9]/gi, '').slice(0, 64);
  if (String(values.website || '').trim()) return reply_('ignored', responseToken); // hidden honeypot

  const email = String(values.email || '').trim().toLowerCase().slice(0, 254);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || values.consent !== 'yes') return reply_('error', responseToken);

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(5000);
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = spreadsheet.getSheetByName(TAB_NAME);
    if (!sheet) sheet = spreadsheet.insertSheet(TAB_NAME);
    if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);

    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      const existing = sheet.getRange(2, 2, lastRow - 1, 1).getValues();
      if (existing.some(row => String(row[0]).trim().toLowerCase() === email)) return reply_('duplicate', responseToken);
    }

    sheet.appendRow([
      new Date(),
      email,
      clean_(values.location),
      clean_(values.availability),
      clean_(values.experience),
      clean_(values.round_style),
      'yes',
      clean_(values.source) || 'ParUp Pages'
    ]);
    return reply_('success', responseToken);
  } catch (error) {
    console.error(error);
    return reply_('error', responseToken);
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function reply_(status, responseToken) {
  const payload = JSON.stringify({ type: 'parup-signup', status: status, responseToken: responseToken || '' });
  const html = '<!doctype html><script>window.top.postMessage(' + payload + ',"*");</script>';
  return HtmlService.createHtmlOutput(html).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function clean_(value) {
  const cleaned = String(value || '').trim().replace(/[\u0000-\u001f]/g, '').slice(0, 180);
  return /^[=+\-@]/.test(cleaned) ? "'" + cleaned : cleaned;
}
