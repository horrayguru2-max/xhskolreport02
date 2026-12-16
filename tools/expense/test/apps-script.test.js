const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const build = require('../build.js');
const { fakeServices } = require('./fake-apps-script.js');

build();
const CODE = fs.readFileSync(path.join(__dirname, '..', 'dist', 'apps-script', 'Code.gs'), 'utf8');

function boot(opts) {
  const f = fakeServices(opts);
  vm.createContext(f.ctx);
  vm.runInContext(CODE, f.ctx);
  return f;
}
function post(f, body) {
  const out = f.ctx.doPost({ postData: { contents: JSON.stringify(body) } });
  return JSON.parse(out.getContent());
}

test('Code.gs 是一個檔案、沒有 require / import / export', () => {
  assert.doesNotMatch(CODE, /^\s*(import|export)\s/m);
  assert.match(CODE, /function doPost\(/);
  assert.match(CODE, /function setup\(/);
});

test('setup 建好分頁、預設資料、密碼、資料夾、報表；刪掉空白的預設分頁', () => {
  const f = boot();
  f.ctx.setup();
  for (const tab of ['每日記帳', '收入', '轉帳', '戶口調整', '月頭盤點', '⚙類別', '⚙戶口', '報稅總表', '總覽', '戶口流水']) {
    assert.ok(f.ss.getSheetByName(tab), tab);
  }
  assert.equal(f.ss.getSheetByName('工作表1'), null);
  assert.equal(f.ss.getSheetByName('⚙類別').hidden, true);
  assert.equal(f.ss.getSheetByName('每日記帳').hidden, false);
  assert.ok(f.props.APP_TOKEN.length >= 16);
  assert.ok(f.props.RECEIPT_FOLDER_ID);
  f.ctx.setup(); // 跑第二次不會重複塞預設資料
  assert.equal(f.ss.getSheetByName('⚙戶口')._data().length, 1 + 8);
});

test('doPost：密碼錯拒絕；bootstrap；save 後 Sheet 有資料、報表更新', () => {
  const f = boot();
  f.ctx.setup();
  assert.deepEqual(post(f, { token: 'wrong', action: 'bootstrap' }), { ok: false, error: 'App 密碼不對，請到設定頁重新貼上' });
  const token = f.props.APP_TOKEN;
  const b = post(f, { token, action: 'bootstrap' });
  assert.equal(b.ok, true);
  assert.equal(b.data.accounts.length, 8);
  assert.ok(b.data.categories.length > 40);
  const s = post(f, { token, action: 'save', payload: { kind: 'entry', record: { date: '2026-10-15', merchant: 'Pantai 體檢', amount: 150, category: 'MEDICAL_CHECKUP', pay: 'Bank Transfer', account: '銀行戶口（日常）' } } });
  assert.equal(s.ok, true);
  const again = post(f, { token, action: 'bootstrap' });
  assert.equal(again.data.entries.length, 1);
  assert.equal(again.data.entries[0].date, '2026-10-15');
  assert.equal(again.data.entries[0].amount, 150);
  // 存檔不再當場重算報表（太慢）；報表由每小時的自動更新或選單「重新整理報表」來算
  const before = f.ss.getSheetByName('報稅總表')._data().map(r => r.join('|'));
  assert.ok(!before.some(l => l.startsWith('Medical 醫療|10000|150')), '存檔時不應該重算報表');
  f.ctx.refreshReports();
  const tax = f.ss.getSheetByName('報稅總表')._data().map(r => r.join('|'));
  assert.ok(tax.some(l => l.startsWith('Medical 醫療|10000|150|9850|1|0')));
  assert.ok(tax.some(l => l.includes('報稅總表 2025')), '去年的也在');
  assert.deepEqual(post(f, { token, action: 'save', payload: { kind: 'transfer', record: { date: '2026-10-15', amount: 5, from: 'A', to: 'A' } } }),
    { ok: false, error: '轉出和轉入不能是同一個戶口' });
});

test('Ginn 在 Sheet 搬了欄位順序，App 照樣讀寫正確', () => {
  const f = boot();
  f.ctx.setup();
  const sh = f.ss.getSheetByName('收入');
  sh._setData([sh._data()[0].slice().reverse()]);
  const token = f.props.APP_TOKEN;
  post(f, { token, action: 'save', payload: { kind: 'income', record: { date: '2026-10-01', source: '正職收入', amount: 5000, account: '銀行戶口（日常）' } } });
  const row = sh._data()[1];
  const head = sh._data()[0];
  assert.equal(row[head.indexOf('金額')], 5000);
  assert.equal(post(f, { token, action: 'bootstrap' }).data.incomes[0].source, '正職收入');
});

test('盤點、刪除、remove 後資料正確', () => {
  const f = boot();
  f.ctx.setup();
  const token = f.props.APP_TOKEN;
  post(f, { token, action: 'saveStocktake', payload: { month: '2026-10', balances: [{ account: 'MyASNB', balance: 5000 }] } });
  post(f, { token, action: 'saveStocktake', payload: { month: '2026-10', balances: [{ account: 'MyASNB', balance: 5100 }] } });
  const st = post(f, { token, action: 'bootstrap' }).data.stocktakes;
  assert.deepEqual(st.map(s => [s.month, s.balance]), [['2026-10', 5100]]);
  const saved = post(f, { token, action: 'save', payload: { kind: 'income', record: { date: '2026-10-01', source: 'x', amount: 1, account: 'MyASNB' } } }).data;
  assert.equal(post(f, { token, action: 'remove', payload: { kind: 'income', id: saved.id } }).ok, true);
  assert.equal(post(f, { token, action: 'bootstrap' }).data.incomes.length, 0);
});

test('readReceipt：存 Drive + 呼叫 Gemini；沒有 key 時回提示', () => {
  const geminiBody = JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify({ date: '2026-10-14', merchant: 'Shopee · Kindle', amount: 499, category: 'LIFESTYLE', needsCheck: false }) }] } }] });
  const f = boot({ geminiBody });
  f.ctx.setup();
  const token = f.props.APP_TOKEN;
  const noKey = post(f, { token, action: 'readReceipt', payload: { base64: 'QQ==', mime: 'image/jpeg', filename: 'a.jpg', today: '2026-10-15' } });
  assert.equal(noKey.data.draft, null);
  assert.match(noKey.data.aiError, /Gemini key/);
  f.props.GEMINI_API_KEY = 'k';
  const r = post(f, { token, action: 'readReceipt', payload: { base64: 'QQ==', mime: 'image/jpeg', filename: 'a.jpg', today: '2026-10-15' } });
  assert.equal(r.data.draft.category, 'LIFESTYLE');
  assert.ok(r.data.fileId);
  const s = post(f, { token, action: 'save', payload: { kind: 'entry', record: { date: '2026-10-14', merchant: 'Kindle', amount: 499, category: 'LIFESTYLE', receiptFileId: r.data.fileId } } });
  assert.equal(f.files[r.data.fileId].folder, 'LIFESTYLE');
  assert.match(s.data.receiptUrl, /drive\.google\.com/);
});

test('Ginn 自己加的欄位：修改帳、戶口改名都不會清掉', () => {
  const f = boot();
  f.ctx.setup();
  const token = f.props.APP_TOKEN;
  const a = post(f, { token, action: 'save', payload: { kind: 'entry', record: { date: '2026-10-15', merchant: 'A', amount: 10, category: 'FOOD', pay: 'Bank Transfer', account: '銀行戶口（日常）' } } }).data;
  post(f, { token, action: 'save', payload: { kind: 'entry', record: { date: '2026-10-15', merchant: 'B', amount: 20, category: 'FOOD', pay: 'TNG', account: '' } } });
  const sh = f.ss.getSheetByName('每日記帳');
  const data = sh._data();
  data[0].push('我的標記');
  data[1].push('★A');
  data[2].push('★B');
  post(f, { token, action: 'save', payload: { kind: 'entry', record: Object.assign({}, a, { amount: 11 }) } });
  post(f, { token, action: 'rename', payload: { kind: 'account', from: '銀行戶口（日常）', to: '正職戶口' } });
  const after = sh._data();
  const col = after[0].indexOf('我的標記');
  assert.deepEqual(after.slice(1).map(r => r[col]), ['★A', '★B']);
  assert.equal(after[1][after[0].indexOf('從戶口扣')], '正職戶口');
  assert.equal(after[1][after[0].indexOf('金額')], 11);
});

test('表頭被改掉：回清楚的中文錯誤，不會把金額讀成 0、也不會寫壞', () => {
  const f = boot();
  f.ctx.setup();
  const token = f.props.APP_TOKEN;
  post(f, { token, action: 'save', payload: { kind: 'entry', record: { date: '2026-10-15', merchant: 'A', amount: 10, category: 'FOOD' } } });
  const sh = f.ss.getSheetByName('每日記帳');
  const head = sh._data()[0];
  head[head.indexOf('金額')] = '金額 (RM)';
  const r = post(f, { token, action: 'bootstrap' });
  assert.deepEqual(r, { ok: false, error: '出錯了：「每日記帳」分頁找不到欄位「金額」，請把表頭改回來' });
  const w = post(f, { token, action: 'save', payload: { kind: 'entry', record: { date: '2026-10-15', merchant: 'B', amount: 5, category: 'FOOD' } } });
  assert.equal(w.ok, false);
  assert.equal(sh._data().length, 2);
});

test('Code.gs 的第一個函式是 setup（Apps Script 執行選單預設選第一個）', () => {
  const first = CODE.match(/^function (\w+)\(/m);
  assert.equal(first[1], 'setup');
});

test('執行選單只列出給 Ginn 用的函式（其他都以 _ 結尾，Apps Script 會藏起來）', () => {
  const names = [...CODE.matchAll(/^function (\w+)\(/gm)].map(m => m[1]).filter(n => !n.endsWith('_'));
  assert.deepEqual(names.sort(), ['doGet', 'doPost', 'onOpen', 'promptGeminiKey', 'refreshReports', 'setup', 'showToken']);
});

test('不是從 Sheet 打開的 Apps Script：setup 說清楚要怎麼做', () => {
  const f = boot();
  f.ctx.SpreadsheetApp.getActiveSpreadsheet = () => null;
  assert.throws(() => f.ctx.setup(), /請從 Google Sheet 上方的「擴充功能 › Apps Script」打開/);
});

test('doPost 裡任何地方出錯（例如打不開 Sheet），都回 JSON 中文錯誤，不會變成 Google 的錯誤網頁', () => {
  const f = boot();
  f.ctx.setup();
  f.ctx.SpreadsheetApp.openById = () => { throw new Error('找不到試算表'); };
  const r = post(f, { token: f.props.APP_TOKEN, action: 'bootstrap' });
  assert.deepEqual(r, { ok: false, error: '後台出錯了：找不到試算表' });
  f.ctx.LockService.getScriptLock = () => ({ waitLock() { throw new Error('Lock timeout'); }, releaseLock() {} });
  assert.equal(post(f, { token: f.props.APP_TOKEN, action: 'bootstrap' }).ok, false);
});

test('拿不到鎖（Lock timeout）：回一句看得懂的中文，不是英文原文', () => {
  const f = boot();
  f.ctx.setup();
  f.ctx.LockService.getScriptLock = () => ({ waitLock() { throw new Error('Lock timeout: another process was holding the lock for too long.'); }, releaseLock() {} });
  const r = post(f, { token: f.props.APP_TOKEN, action: 'bootstrap' });
  assert.equal(r.ok, false);
  assert.match(r.error, /後台正在忙.*再試/);
  assert.doesNotMatch(r.error, /Lock timeout/);
});

test('讀收據：呼叫 Gemini 的時候不佔著鎖（別的請求才不會 Lock timeout）', () => {
  const ok = JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify({ date: '2026-10-14', merchant: 'Kindle', amount: 499, category: 'LIFESTYLE', needsCheck: false }) }] } }] });
  let held = false, heldDuringFetch = null;
  const f = boot({ fetch: () => { heldDuringFetch = held; return { getResponseCode: () => 200, getContentText: () => ok }; } });
  f.ctx.setup();
  f.props.GEMINI_API_KEY = 'k';
  f.ctx.LockService.getScriptLock = () => ({ waitLock() { held = true; }, releaseLock() { held = false; } });
  const r = post(f, { token: f.props.APP_TOKEN, action: 'readReceipt', payload: { base64: 'QQ==', mime: 'image/jpeg', filename: 'a.jpg', today: '2026-10-15' } });
  assert.equal(r.data.draft && r.data.draft.merchant, 'Kindle');
  assert.equal(heldDuringFetch, false);
  assert.equal(held, false, '用完有放掉鎖');
});

test('上傳收據圖片（uploadReceipt）：存 Drive 的時候不佔著鎖', () => {
  let held = false, heldDuringSave = null;
  const f = boot();
  f.ctx.setup();
  f.ctx.LockService.getScriptLock = () => ({ waitLock() { held = true; }, releaseLock() { held = false; } });
  const orig = f.ctx.DriveFiles_;
  f.ctx.DriveFiles_ = id => { const d = orig(id); const save = d.save; d.save = (...a) => { heldDuringSave = held; return save(...a); }; return d; };
  const r = post(f, { token: f.props.APP_TOKEN, action: 'uploadReceipt', payload: { base64: 'QQ==', mime: 'image/jpeg', filename: 'a.jpg' } });
  assert.equal(r.ok, true);
  assert.equal(heldDuringSave, false);
});

test('setup：報表改成每小時自動更新，舊的每天一次那個換掉；跑兩次不會重複', () => {
  const old = { fn: 'refreshReports', every: '1d', getHandlerFunction: () => 'refreshReports' };
  const f = boot({ triggers: [old] });
  f.ctx.setup();
  f.ctx.setup();
  assert.deepEqual(f.triggers.map(t => [t.fn, t.every]), [['refreshReports', '1h']]);
});

test('Gemini 模型停用（404）：自己問 Google 有哪些模型，換一個重試並記住', () => {
  const ok = JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify({ date: '2026-10-14', merchant: 'Kindle', amount: 499, category: 'LIFESTYLE', needsCheck: false }) }] } }] });
  const list = JSON.stringify({ models: [{ name: 'models/gemini-3.0-flash', supportedGenerationMethods: ['generateContent'] }] });
  const res = (code, body) => ({ getResponseCode: () => code, getContentText: () => body });
  const f = boot({ fetch: url => /models\?/.test(url) ? res(200, list) : /gemini-3\.0-flash:/.test(url) ? res(200, ok) : res(404, '{"error":{"code":404}}') });
  f.ctx.setup();
  f.props.GEMINI_API_KEY = 'k';
  const r = post(f, { token: f.props.APP_TOKEN, action: 'readReceipt', payload: { base64: 'QQ==', mime: 'image/jpeg', filename: 'a.jpg', today: '2026-10-15' } });
  assert.equal(r.data.draft && r.data.draft.merchant, 'Kindle');
  assert.equal(f.props.GEMINI_MODEL, 'gemini-3.0-flash');
  const n = f.fetches.length;
  post(f, { token: f.props.APP_TOKEN, action: 'readReceipt', payload: { base64: 'QQ==', mime: 'image/jpeg', filename: 'a.jpg', today: '2026-10-15' } });
  assert.equal(f.fetches.length - n, 1, '第二次直接用記住的模型，不用再查');
});

test('Gemini 503：等一下自動重試，成功就照常回傳', () => {
  const ok = JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify({ date: '2026-10-14', merchant: 'Kindle', amount: 499, category: 'LIFESTYLE', needsCheck: false }) }] } }] });
  let calls = 0;
  const f = boot({ fetch: () => { calls += 1; return calls < 3 ? { getResponseCode: () => 503, getContentText: () => '{}' } : { getResponseCode: () => 200, getContentText: () => ok }; } });
  f.ctx.Utilities.sleep = () => {};
  f.ctx.setup();
  f.props.GEMINI_API_KEY = 'k';
  const r = post(f, { token: f.props.APP_TOKEN, action: 'readReceipt', payload: { base64: 'QQ==', mime: 'image/jpeg', filename: 'a.jpg', today: '2026-10-15' } });
  assert.equal(r.data.draft && r.data.draft.merchant, 'Kindle');
  assert.equal(calls, 3);
});
