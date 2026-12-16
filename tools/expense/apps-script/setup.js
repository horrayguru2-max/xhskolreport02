/* Ginn 在 Apps Script 編輯器按「執行 setup」一次。跑第二次也安全（不會重複塞資料）。 */
var TEXT_FIELDS_ = ['id', 'date', 'month', 'createdAt', 'recurId', 'receiptFileId'];

function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('請從 Google Sheet 上方的「擴充功能 › Apps Script」打開這個程式，再執行 setup');
  var props = PropertiesService.getScriptProperties();
  ss.setSpreadsheetTimeZone('Asia/Kuala_Lumpur');
  props.setProperty('SHEET_ID', ss.getId());

  Object.keys(Schema.KINDS).forEach(function (kind) {
    var k = Schema.KINDS[kind];
    var sh = ss.getSheetByName(k.tab);
    if (!sh) {
      sh = ss.insertSheet(k.tab);
      sh.getRange(1, 1, 1, k.cols.length).setValues([Schema.headers(kind)]).setFontWeight('bold');
      sh.setFrozenRows(1);
      // 日期、月份、id 存成純文字，Sheet 才不會自動改格式
      k.cols.forEach(function (c, i) { if (TEXT_FIELDS_.indexOf(c[0]) >= 0) sh.getRange(2, i + 1, sh.getMaxRows() - 1, 1).setNumberFormat('@'); });
    }
    if (k.hidden) sh.hideSheet();
  });

  var store = SheetStore_(ss);
  var s = Seed.settings();
  [['pay', s.pay], ['use', s.use], ['account', s.accounts], ['source', s.sources], ['claimCo', s.claimCos], ['category', Seed.categories()]]
    .forEach(function (p) { if (!store.list(p[0]).length) store.replaceWhere(p[0], function () { return true; }, p[1]); });

  if (!props.getProperty('RECEIPT_FOLDER_ID')) props.setProperty('RECEIPT_FOLDER_ID', DriveApp.createFolder('記帳App Receipts').getId());
  if (!props.getProperty('APP_TOKEN')) props.setProperty('APP_TOKEN', Utilities.getUuid().replace(/-/g, '').slice(0, 20));

  ['Sheet1', '工作表1', '工作表 1'].forEach(function (n) {
    var sh = ss.getSheetByName(n);
    if (sh && sh.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(sh);
  });

  // 報表每小時自動更新一次（存檔時不重算，App 才會快）。舊版的「每天一次」換掉
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'refreshReports') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('refreshReports').timeBased().everyHours(1).create();

  refreshReports();
  Logger.log('✅ 設定完成。App 密碼：' + props.getProperty('APP_TOKEN'));
}

function refreshReports() {
  var ss = openSheet_();
  ReportsWriter.write(ss, ApiCore.handle({ action: 'bootstrap' }, { store: SheetStore_(ss) }).data, todayStr_());
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu('記帳 App')
    .addItem('重新整理報表', 'refreshReports')
    .addItem('設定 Gemini key', 'promptGeminiKey')
    .addItem('顯示 App 密碼', 'showToken')
    .addToUi();
}

function promptGeminiKey() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt('設定 Gemini key', '貼上從 aistudio.google.com 拿到的 API key：', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() === ui.Button.OK && r.getResponseText().trim()) {
    PropertiesService.getScriptProperties().setProperty('GEMINI_API_KEY', r.getResponseText().trim());
    ui.alert('已存好。之後 App 就可以讀 receipt 了。');
  }
}

function showToken() {
  SpreadsheetApp.getUi().alert('App 密碼：\n\n' + PropertiesService.getScriptProperties().getProperty('APP_TOKEN') +
    '\n\n第一次打開 App 時貼上。不要給別人看。');
}

function openSheet_() { return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')); }
function todayStr_() { return Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd'); }
