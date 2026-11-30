// Hisab — Google Apps Script. Paste into Extensions → Apps Script of a Google Sheet.
// Deploy → New deployment → Web app → Execute as ME, Who has access: ANYONE → copy the URL into Vercel as LOG_URL.
// Also set Script Properties (Project Settings → Script properties): FOUNDER_KEY = the same passcode you put in Vercel.
// Each POST from api/log.js becomes one row (no names, no photos). GET ?rows=1&key=... returns the rows for the founder dashboard.
var HEAD = ["ts","id","track","who","level","lang","age","kind","verdict","action","amount_aed","saved","q1_before","q1_after","q2_before","q2_after","q3_before","item","est","stars","text","nick","cls"];
function sheet_(){ var ss=SpreadsheetApp.getActiveSpreadsheet(); var sh=ss.getSheetByName("events")||ss.getActiveSheet(); if(sh.getLastRow()===0) sh.appendRow(HEAD); return sh; }
function doPost(e) {
  var sh = sheet_(); var d = JSON.parse(e.postData.contents || "{}");
  sh.appendRow([d.ts||new Date().toISOString(), d.id||"", d.track||"", d.who||"", d.level||"", d.lang||"", d.age||"", d.kind||"", d.verdict||"", d.action||"", d.amount_aed||"", d.saved||"", d.q1b||"", d.q1a||"", d.q2b||"", d.q2a||"", d.q3b||"", d.item||"", d.est||"", d.stars||"", d.text||"", d.nick||"", d.cls||""]);
  return ContentService.createTextOutput(JSON.stringify({ok:true})).setMimeType(ContentService.MimeType.JSON);
}
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.rows) {
    var key = PropertiesService.getScriptProperties().getProperty("FOUNDER_KEY");
    if (key && p.key !== key) return ContentService.createTextOutput(JSON.stringify({error:"wrong key"})).setMimeType(ContentService.MimeType.JSON);
    var sh = sheet_(); var vals = sh.getDataRange().getValues(); var head = vals.shift() || HEAD;
    var rows = vals.slice(-3000).map(function(r){ var o={}; head.forEach(function(h,i){ o[h]= r[i]===""?"":(r[i] instanceof Date? r[i].toISOString(): r[i]); }); return o; });
    return ContentService.createTextOutput(JSON.stringify({rows:rows})).setMimeType(ContentService.MimeType.JSON);
  }
  return ContentService.createTextOutput("Hisab log is running.");
}
