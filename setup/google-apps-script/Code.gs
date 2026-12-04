/**
 * SHIVA Institute of English — Student Enquiry & Visitor Notifications
 *
 * Setup:
 * 1. Create a new Google Apps Script project at https://script.google.com
 * 2. Paste this file into Code.gs.
 * 3. Run setup() once and authorize the requested Google permissions.
 * 4. Deploy > New deployment > Web app:
 *      Execute as: Me
 *      Who has access: Anyone
 * 5. Copy the Web app URL ending in /exec. Add it to student-enquiry.html
 *    as the NOTIFICATION_ENDPOINT value.
 *
 * The script creates a Google Sheet to store enquiries and visit records.
 */

const CONFIG = {
  ADMIN_EMAIL: 'lecture.in.english@gmail.com',
  SPREADSHEET_NAME: 'SHIVA Institute — Enquiries & Website Visits',
  DAILY_REPORT_HOUR: 19, // approximately 7 PM; Apps Script may run within the hour
  TIMEZONE: 'Asia/Kolkata'
};

function setup() {
  const props = PropertiesService.getScriptProperties();
  let spreadsheetId = props.getProperty('SPREADSHEET_ID');
  let spreadsheet;

  if (spreadsheetId) {
    spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  } else {
    spreadsheet = SpreadsheetApp.create(CONFIG.SPREADSHEET_NAME);
    spreadsheetId = spreadsheet.getId();
    props.setProperty('SPREADSHEET_ID', spreadsheetId);
  }

  ensureSheet_(spreadsheet, 'Enquiries',
    ['Timestamp', 'Name', 'Phone', 'Email', 'Education', 'Enquiry', 'Address', 'Other information', 'Payment mode']);
  ensureSheet_(spreadsheet, 'Visits',
    ['Timestamp', 'Page', 'Referrer']);

  // Avoid creating duplicate daily report triggers.
  ScriptApp.getProjectTriggers().forEach(trigger => {
    if (trigger.getHandlerFunction() === 'sendDailyVisitorReport') {
      ScriptApp.deleteTrigger(trigger);
    }
  });

  ScriptApp.newTrigger('sendDailyVisitorReport')
    .timeBased()
    .everyDays(1)
    .atHour(CONFIG.DAILY_REPORT_HOUR)
    .inTimezone(CONFIG.TIMEZONE)
    .create();

  Logger.log('Setup complete. Spreadsheet: ' + spreadsheet.getUrl());
  Logger.log('Deploy this project as a Web app after setup.');
}

function doGet(e) {
  const params = (e && e.parameter) || {};
  if (params.action === 'visit') {
    recordVisit_(params);
    return ContentService.createTextOutput('OK')
      .setMimeType(ContentService.MimeType.TEXT);
  }
  return ContentService.createTextOutput('SHIVA Institute notification endpoint is active.')
    .setMimeType(ContentService.MimeType.TEXT);
}

function doPost(e) {
  const params = (e && e.parameter) || {};
  const name = clean_(params.name);
  const phone = clean_(params.phone);
  const email = clean_(params.email);

  if (!name || !phone || !email) {
    return ContentService.createTextOutput('Missing required fields.')
      .setMimeType(ContentService.MimeType.TEXT);
  }

  const enquiry = {
    name: name,
    phone: phone,
    email: email,
    education: clean_(params.education),
    course: clean_(params.course),
    address: clean_(params.address),
    other: clean_(params.other),
    paymentMode: clean_(params.paymentMode)
  };

  const spreadsheet = getSpreadsheet_();
  spreadsheet.getSheetByName('Enquiries').appendRow([
    new Date(), enquiry.name, enquiry.phone, enquiry.email,
    enquiry.education, enquiry.course, enquiry.address,
    enquiry.other, enquiry.paymentMode
  ]);

  const subject = 'New Student Enquiry — ' + enquiry.name;
  const body = [
    'A new student enquiry has been submitted through The Reading Room website.',
    '',
    'Name: ' + enquiry.name,
    'Phone: ' + enquiry.phone,
    'Email: ' + enquiry.email,
    'Education: ' + enquiry.education,
    'Course / Enquiry: ' + enquiry.course,
    'Address: ' + enquiry.address,
    'Other information: ' + enquiry.other,
    'Payment mode: ' + enquiry.paymentMode,
    '',
    'Recorded: ' + Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'dd MMM yyyy, hh:mm a')
  ].join('\n');

  MailApp.sendEmail(CONFIG.ADMIN_EMAIL, subject, body);
  return ContentService.createTextOutput('Enquiry received.')
    .setMimeType(ContentService.MimeType.TEXT);
}

function recordVisit_(params) {
  const page = clean_(params.page).slice(0, 300) || 'Unknown page';
  const referrer = clean_(params.referrer).slice(0, 500) || 'Direct / unavailable';
  getSpreadsheet_().getSheetByName('Visits').appendRow([new Date(), page, referrer]);
}

function sendDailyVisitorReport() {
  const spreadsheet = getSpreadsheet_();
  const sheet = spreadsheet.getSheetByName('Visits');
  const rows = sheet.getDataRange().getValues();
  const now = new Date();
  const todayKey = Utilities.formatDate(now, CONFIG.TIMEZONE, 'yyyy-MM-dd');
  const todayRows = rows.slice(1).filter(row =>
    Utilities.formatDate(new Date(row[0]), CONFIG.TIMEZONE, 'yyyy-MM-dd') === todayKey
  );

  const pageCounts = {};
  todayRows.forEach(row => {
    const page = row[1] || 'Unknown page';
    pageCounts[page] = (pageCounts[page] || 0) + 1;
  });

  const pageSummary = Object.keys(pageCounts).length
    ? Object.keys(pageCounts).sort().map(page => page + ': ' + pageCounts[page]).join('\n')
    : 'No page visits were recorded today.';

  const dateLabel = Utilities.formatDate(now, CONFIG.TIMEZONE, 'dd MMM yyyy');
  const body = [
    'SHIVA Institute of English — Daily Website Visitor Report',
    'Date: ' + dateLabel,
    '',
    'Recorded page visits: ' + todayRows.length,
    '',
    'Visits by page:',
    pageSummary,
    '',
    'This report counts page loads recorded by the website script. It is not a count of verified unique people.',
    'View the visit and enquiry records: ' + spreadsheet.getUrl()
  ].join('\n');

  MailApp.sendEmail(CONFIG.ADMIN_EMAIL, 'Daily Website Visitor Report — ' + dateLabel, body);
}

function getSpreadsheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) throw new Error('Run setup() once before using the web app.');
  return SpreadsheetApp.openById(id);
}

function ensureSheet_(spreadsheet, name, headers) {
  let sheet = spreadsheet.getSheetByName(name);
  if (!sheet) sheet = spreadsheet.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
  }
}

function clean_(value) {
  return String(value == null ? '' : value).trim();
}
