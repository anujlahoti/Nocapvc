/**
 * Google Apps Script for the "Feature your story" form.
 * Use a NEW spreadsheet (not the founder-applications sheet).
 * Steps: Extensions > Apps Script > paste this > Deploy > New deployment > Web app
 *        Execute as: Me. Who has access: Anyone. Copy the web app URL into
 *        REACT_APP_FEATURE_SCRIPT_URL in Vercel (Production + Preview), then redeploy.
 */
var HEADERS = ['submitted_at','name','role','company','website','email','phone','kind','story','why_now','cadence','budget'];

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Features') ||
             SpreadsheetApp.getActiveSpreadsheet().insertSheet('Features');
    if (sh.getLastRow() === 0) sh.appendRow(HEADERS);
    sh.appendRow(HEADERS.map(function (h) {
      var v = String(d[h] == null ? '' : d[h]).slice(0, 2000);
      return /^[=+\-@]/.test(v) ? "'" + v : v;   // stop spreadsheet-formula injection
    }));
    return ContentService.createTextOutput('ok');
  } catch (err) {
    return ContentService.createTextOutput('error');
  }
}
