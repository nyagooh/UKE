/* =========================================================
   Uke sign-ups. This runs inside a Google Sheet, not on the website.
   It saves each new member as a row, gives them their own discount
   code and sends the welcome email from the Sheet owner's Gmail.
   Setup steps: README.md, "Join form".
   ========================================================= */

const HEADERS = ["Joined", "First name", "Email", "Discount code", "Email sent", "Code used"];
const DAY = 24 * 60 * 60 * 1000;

/** Run once by hand: adds the headings and prints the secret for the website. */
function setup() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty("SECRET")) props.setProperty("SECRET", Utilities.getUuid());
  props.setProperty("SHEET_ID", SpreadsheetApp.getActiveSpreadsheet().getId());
  membersSheet();
  console.log("JOIN_SECRET=" + props.getProperty("SECRET"));
}

function membersSheet() {
  const file = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty("SHEET_ID"));
  let sheet = file.getSheetByName("Members");
  if (!sheet) {
    sheet = file.insertSheet("Members");
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/** The website calls this for every sign-up. */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const data = JSON.parse(e.postData.contents);
    const secret = PropertiesService.getScriptProperties().getProperty("SECRET");
    if (!secret || data.secret !== secret) return reply({ ok: false, error: "Wrong secret" });

    lock.waitLock(20000); // one at a time, so nobody is added twice
    const sheet = membersSheet();
    const rows = sheet.getDataRange().getValues();
    let row = rows.findIndex((r, i) => i > 0 && r[2] === data.email) + 1;
    let code, sentAt;
    if (row) {
      code = rows[row - 1][3];
      sentAt = rows[row - 1][4];
    } else {
      code = newCode(rows.map((r) => r[3]));
      // The apostrophe makes Sheets keep the name as text, even if it looks like a formula
      sheet.appendRow([new Date(), "'" + data.first_name, data.email, code, "", ""]);
      row = sheet.getLastRow();
      SpreadsheetApp.flush();
    }

    // Joining again sends the same code again, at most once a day
    if (sentAt && new Date() - new Date(sentAt) < DAY) return reply({ ok: true, emailed: true });

    let emailed = false;
    try {
      MailApp.sendEmail({
        to: data.email,
        name: "Uke",
        subject: data.subject,
        body: data.text.replace("{{CODE}}", code),
        htmlBody: data.html.replace("{{CODE}}", code),
      });
      emailed = true;
      sheet.getRange(row, 5).setValue(new Date());
    } catch (err) {
      console.error("Email failed: " + err);
    }
    return reply({ ok: true, emailed: emailed });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** For example UKE-7KQ4XM. Leaves out 0, O, 1, I and L, which are easy to misread. */
function newCode(taken) {
  const letters = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let code;
  do {
    code = "UKE-";
    for (let i = 0; i < 6; i++) code += letters[Math.floor(Math.random() * letters.length)];
  } while (taken.includes(code));
  return code;
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
