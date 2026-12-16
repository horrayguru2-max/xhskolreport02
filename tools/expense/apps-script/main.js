/* Web App 入口。前端用 fetch POST（Content-Type: text/plain），body = { token, action, payload }。 */
function doGet() { return json_({ ok: true, data: { status: '記帳 App 後台正常' } }); }

/* 任何錯誤都要回 JSON：如果讓例外跑出去，Google 會回一個錯誤網頁，瀏覽器擋掉後 App 只看得到「連不上後台」 */
function doPost(e) {
  try { return doPost_(e); }
  catch (err) {
    var quick = /"quickAdd"/.test(String(e && e.postData && e.postData.contents).slice(0, 300));
    var msg = err && err.message ? err.message : String(err);
    var error = /Lock timeout/i.test(msg) ? '後台正在忙（上一個動作還沒做完），請等 10 秒再試一次' : '後台出錯了：' + msg;
    return json_(quick ? { ok: false, error: error, message: '⚠️ 沒記到：' + error } : { ok: false, error: error });
  }
}

function doPost_(e) {
  var req;
  try { req = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: '請求格式不對' }); }
  var props = PropertiesService.getScriptProperties();
  if (!req.token || req.token !== props.getProperty('APP_TOKEN')) {
    var bad = { ok: false, error: 'App 密碼不對，請到設定頁重新貼上' };
    if (req.action === 'quickAdd') bad.message = '⚠️ 沒記到：捷徑裡的 App 密碼不對';
    return json_(bad);
  }
  if (req.action === 'quickAdd') return quickAdd_(req, props);
  if (req.action === 'readReceipt') return readReceipt_(req, props);
  // 只把圖片存進 Drive，不碰 Sheet：不佔鎖（一次傳好幾張收據時，才不會互相卡住）
  if (req.action === 'uploadReceipt') return json_(ApiCore.handle({ action: req.action, payload: req.payload }, { files: DriveFiles_(props.getProperty('RECEIPT_FOLDER_ID')) }));
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var ss = openSheet_();
    var deps = {
      store: SheetStore_(ss),
      now: function () { return new Date().toISOString(); },
      files: DriveFiles_(props.getProperty('RECEIPT_FOLDER_ID')),
      gemini: GeminiClient_(props)
      // 不在存檔時重算報表（每次要讀全部分頁，太慢）。報表由每小時的 refreshReports 觸發器更新
    };
    return json_(ApiCore.handle({ action: req.action, payload: req.payload }, deps));
  } finally {
    lock.releaseLock();
  }
}

/* 讀收據要上傳 Drive + 等 Gemini（503 時會重試，可能超過 20 秒）。這些不碰 Sheet，所以不能佔著鎖；
   鎖只用來讀一下分類。 */
function readReceipt_(req, props) {
  var categories;
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try { categories = SheetStore_(openSheet_()).list('category'); } finally { lock.releaseLock(); }
  var deps = {
    store: { list: function () { return categories; } },
    files: DriveFiles_(props.getProperty('RECEIPT_FOLDER_ID')),
    gemini: GeminiClient_(props)
  };
  return json_(ApiCore.handle({ action: req.action, payload: req.payload }, deps));
}

/* 點背面截圖記帳。跟 readReceipt_ 一樣：等 Gemini 時不佔鎖；查重複和寫入要在同一個鎖裡 */
function quickAdd_(req, props) {
  var p = req.payload || {};
  var today = todayStr_();
  var lock = LockService.getScriptLock();
  var categories, pays;
  lock.waitLock(30000);
  try {
    var store = SheetStore_(openSheet_());
    categories = store.list('category');
    pays = store.list('pay').map(function (r) { return r.name; });
  } finally { lock.releaseLock(); }
  var ai = GeminiClient_(props).read(p.base64, p.mime || 'image/jpeg', categories, today, pays);
  lock.waitLock(30000);
  try {
    return json_(ApiCore.quickAdd(p, ai, {
      store: SheetStore_(openSheet_()),
      now: function () { return new Date().toISOString(); },
      files: DriveFiles_(props.getProperty('RECEIPT_FOLDER_ID'))
    }));
  } finally { lock.releaseLock(); }
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
