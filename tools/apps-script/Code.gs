/**
 * Lion Fashion website inquiries.
 * Receives the quote form from lionfashionglobal.com, saves each inquiry as a row in the
 * spreadsheet this script is attached to, and emails it to the sales inbox.
 *
 * Setup (once): open a new Google Sheet named "Lion Fashion inquiries" while signed in as
 * sales@ / Owen@ in Google Workspace -> Extensions -> Apps Script -> paste this file ->
 * Deploy -> New deployment -> type "Web app" -> Execute as: Me, Who has access: Anyone ->
 * Deploy -> allow access -> copy the Web app URL (ends with /exec) and send it to Claude.
 */
var TO = 'sales@lionfashionglobal.com';
var SHEET = 'Inquiries';
var HEADERS = ['Received', 'Company', 'Name', 'Email', 'Country', 'Program', 'Categories',
               'Quantity per style', 'Target delivery', 'Details', 'Language', 'Page'];

function doPost(e) {
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.botcheck) return out_({ success: true });                       // spam bot filled the hidden box
    if (!d.company || !d.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) return out_({ success: false, error: 'missing' });
    var clip = function (s, n) { return String(s || '').slice(0, n || 500); };
    var row = [new Date(), clip(d.company), clip(d.name), clip(d.email), clip(d.country), clip(d.program),
               clip(d.categories), clip(d.qty), clip(d.date), clip(d.details, 4000), clip(d.language), clip(d.page)];

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
    if (sh.getLastRow() === 0) { sh.appendRow(HEADERS); sh.setFrozenRows(1); sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold'); }
    sh.appendRow(row);

    var body = HEADERS.map(function (h, i) { return h + ': ' + (i === 0 ? row[0].toString() : (row[i] || '-')); }).join('\n');
    MailApp.sendEmail({
      to: TO,
      replyTo: d.email,
      name: 'Lion Fashion website',
      subject: 'Website inquiry · ' + clip(d.company, 80) + (d.country ? ' (' + clip(d.country, 40) + ')' : ''),
      body: body + '\n\nReply to this email to answer the buyer directly.'
    });
    return out_({ success: true });
  } catch (err) {
    return out_({ success: false, error: String(err) });
  }
}

function doGet() { return out_({ ok: true, service: 'Lion Fashion inquiries' }); }

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
