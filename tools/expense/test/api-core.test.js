const test = require('node:test');
const assert = require('node:assert/strict');
const ApiCore = require('../shared/api-core.js');
const MemoryStore = require('../shared/memory-store.js');
const Seed = require('../shared/seed.js');

function deps(over) {
  let writes = 0;
  const d = Object.assign({
    store: MemoryStore(Object.assign(Seed.settings(), { categories: Seed.categories() })),
    now: () => '2026-10-15T10:00:00.000Z',
    files: { save: () => ({ fileId: 'f1', url: 'https://drive/f1' }), file: (id, date, cat) => 'https://drive/' + date.slice(0, 4) + '/' + cat + '/' + id },
    gemini: { read: () => ({ ok: true, draft: { date: '2026-10-14', merchant: 'Shopee · Kindle', amount: 499, category: 'LIFESTYLE', needsCheck: false, checkReason: '' } }) },
    afterWrite: () => { writes += 1; }
  }, over);
  d.writes = () => writes;
  return d;
}
const call = (d, action, payload) => ApiCore.handle({ action, payload }, d);

test('bootstrap 回傳所有 key', () => {
  const r = call(deps(), 'bootstrap');
  assert.equal(r.ok, true);
  for (const k of ['entries', 'incomes', 'transfers', 'adjusts', 'stocktakes', 'skips', 'pay', 'use', 'accounts', 'sources', 'claimCos', 'recurring', 'categories']) {
    assert.ok(Array.isArray(r.data[k]), k);
  }
  assert.equal(r.data.accounts.length, 8);
});

test('save 新增給 id 和建立時間，再存一次是更新；之後重算報表', () => {
  const d = deps();
  const r = call(d, 'save', { kind: 'entry', record: { date: '2026-10-15', merchant: '午餐', amount: 15, category: 'FOOD', pay: 'TNG', account: '' } });
  assert.equal(r.ok, true);
  assert.ok(r.data.id);
  assert.equal(r.data.createdAt, '2026-10-15T10:00:00.000Z');
  const r2 = call(d, 'save', { kind: 'entry', record: Object.assign({}, r.data, { amount: 16 }) });
  assert.equal(r2.data.createdAt, '2026-10-15T10:00:00.000Z');
  const list = call(d, 'bootstrap').data.entries;
  assert.equal(list.length, 1);
  assert.equal(list[0].amount, 16);
  assert.equal(d.writes(), 2);
});

test('save entry 帶 receiptFileId → 歸檔到 年份/類別', () => {
  const d = deps();
  const r = call(d, 'save', { kind: 'entry', record: { date: '2026-10-12', merchant: '羽毛球', amount: 40, category: 'SPORTS', receiptFileId: 'f9' } });
  assert.equal(r.data.receiptUrl, 'https://drive/2026/SPORTS/f9');
});

test('驗證：日期、金額、同一個戶口轉帳 → 不寫入', () => {
  const d = deps();
  assert.deepEqual(call(d, 'save', { kind: 'entry', record: { date: '15/10/2026', amount: 15 } }), { ok: false, error: '日期格式不對' });
  assert.deepEqual(call(d, 'save', { kind: 'income', record: { date: '2026-10-15', amount: 0 } }), { ok: false, error: '金額要大於 0' });
  assert.deepEqual(call(d, 'save', { kind: 'transfer', record: { date: '2026-10-15', amount: 10, from: 'A', to: 'A' } }), { ok: false, error: '轉出和轉入不能是同一個戶口' });
  assert.deepEqual(call(d, 'save', { kind: 'transfer', record: { date: '2026-10-15', amount: 10, from: 'A', to: '' } }), { ok: false, error: '請選轉去哪個戶口' });
  assert.deepEqual(call(d, 'save', { kind: 'adjust', record: { date: '2026-10-15', account: '', real: 1 } }), { ok: false, error: '請選戶口' });
  assert.deepEqual(call(d, 'save', { kind: 'pay', record: {} }), { ok: false, error: '不認識的資料種類：pay' });
  assert.deepEqual(call(d, 'nope'), { ok: false, error: '不認識的動作：nope' });
  assert.equal(call(d, 'bootstrap').data.entries.length, 0);
  assert.equal(d.writes(), 0);
});

test('remove', () => {
  const d = deps();
  const r = call(d, 'save', { kind: 'income', record: { date: '2026-10-01', source: '正職收入', amount: 5000, account: '銀行戶口（日常）' } });
  assert.deepEqual(call(d, 'remove', { kind: 'income', id: r.data.id }), { ok: true, data: { id: r.data.id } });
  assert.deepEqual(call(d, 'remove', { kind: 'income', id: r.data.id }), { ok: false, error: '找不到這筆，可能已經刪掉了' });
});

test('saveStocktake 只換掉同一個月', () => {
  const d = deps();
  call(d, 'saveStocktake', { month: '2026-09', balances: [{ account: 'MyASNB', balance: 1 }] });
  call(d, 'saveStocktake', { month: '2026-10', balances: [{ account: 'MyASNB', balance: 2 }] });
  call(d, 'saveStocktake', { month: '2026-10', balances: [{ account: 'MyASNB', balance: 3 }, { account: 'Versa', balance: '4100.50' }] });
  const s = call(d, 'bootstrap').data.stocktakes;
  assert.deepEqual(s.map(x => [x.month, x.account, x.balance]), [['2026-09', 'MyASNB', 1], ['2026-10', 'MyASNB', 3], ['2026-10', 'Versa', 4100.5]]);
  assert.deepEqual(call(d, 'saveStocktake', { month: '2026/10', balances: [] }), { ok: false, error: '月份格式不對' });
});

test('saveSettings：整張換掉、recurring 給 id、名稱不能重複或空白', () => {
  const d = deps();
  const r = call(d, 'saveSettings', { kind: 'recurring', rows: [{ day: 20, from: '銀行戶口（日常）', to: 'Kenanga App', amount: 300, note: '', active: true }] });
  assert.ok(r.data[0].id);
  assert.deepEqual(call(d, 'saveSettings', { kind: 'pay', rows: [{ name: 'TNG', account: '' }, { name: 'TNG', account: '' }] }), { ok: false, error: '名稱重複了：TNG' });
  assert.deepEqual(call(d, 'saveSettings', { kind: 'use', rows: [{ name: ' ' }] }), { ok: false, error: '名稱不能空白' });
  assert.deepEqual(call(d, 'saveSettings', { kind: 'entry', rows: [] }), { ok: false, error: '不認識的設定：entry' });
  call(d, 'saveSettings', { kind: 'claimCo', rows: [{ name: 'Kalt' }, { name: 'Chillhub' }] });
  assert.deepEqual(call(d, 'bootstrap').data.claimCos.map(c => c.name), ['Kalt', 'Chillhub']);
});

test('skipRecur', () => {
  const d = deps();
  call(d, 'skipRecur', { recurId: 'r1', month: '2026-10' });
  call(d, 'skipRecur', { recurId: 'r1', month: '2026-10' });
  assert.deepEqual(call(d, 'bootstrap').data.skips, [{ id: 'r1@2026-10', recurId: 'r1', month: '2026-10' }]);
});

test('readReceipt：成功帶 draft；Gemini 失敗仍回 fileId 和 aiError', () => {
  const ok = call(deps(), 'readReceipt', { base64: 'QQ==', mime: 'image/jpeg', filename: 'a.jpg', today: '2026-10-15' });
  assert.deepEqual(ok.data, { fileId: 'f1', url: 'https://drive/f1', draft: { date: '2026-10-14', merchant: 'Shopee · Kindle', amount: 499, category: 'LIFESTYLE', needsCheck: false, checkReason: '' } });
  const bad = call(deps({ gemini: { read: () => ({ ok: false, error: '今天的免費額度用完了，請手動填' }) } }), 'readReceipt', { base64: 'QQ==', mime: 'image/jpeg', filename: 'a.jpg', today: '2026-10-15' });
  assert.deepEqual(bad, { ok: true, data: { fileId: 'f1', url: 'https://drive/f1', draft: null, aiError: '今天的免費額度用完了，請手動填' } });
});

test('store 丟 exception 也回中文錯誤', () => {
  const d = deps({ store: { list: () => { throw new Error('boom'); } } });
  assert.deepEqual(call(d, 'bootstrap'), { ok: false, error: '出錯了：boom' });
});

test('rename 戶口：舊帳、轉帳、盤點、付款方式、固定轉帳一起改；名稱重複會拒絕', () => {
  const d = deps();
  call(d, 'save', { kind: 'entry', record: { date: '2026-10-09', merchant: 'TNB', amount: 132.4, category: 'HOME', pay: 'Bank Transfer', account: '銀行戶口（日常）' } });
  call(d, 'save', { kind: 'transfer', record: { date: '2026-10-02', from: '銀行戶口（日常）', to: 'MyASNB', amount: 500 } });
  call(d, 'saveStocktake', { month: '2026-10', balances: [{ account: '銀行戶口（日常）', balance: 8000 }] });
  call(d, 'saveSettings', { kind: 'recurring', rows: [{ day: 2, from: '銀行戶口（日常）', to: 'MyASNB', amount: 500, active: true }] });
  const r = call(d, 'rename', { kind: 'account', from: '銀行戶口（日常）', to: '正職戶口' });
  assert.equal(r.ok, true);
  assert.equal(r.data.changed, 6);
  const b = call(d, 'bootstrap').data;
  assert.equal(b.accounts[0].name, '正職戶口');
  assert.equal(b.entries[0].account, '正職戶口');
  assert.equal(b.transfers[0].from, '正職戶口');
  assert.equal(b.stocktakes[0].account, '正職戶口');
  assert.equal(b.pay.find(p => p.name === 'Bank Transfer').account, '正職戶口');
  assert.equal(b.sources[0].account, '正職戶口');
  assert.equal(b.recurring[0].from, '正職戶口');
  assert.deepEqual(call(d, 'rename', { kind: 'account', from: '正職戶口', to: 'MyASNB' }), { ok: false, error: '名稱重複了：MyASNB' });
  assert.deepEqual(call(d, 'rename', { kind: 'account', from: '不存在', to: 'x' }), { ok: false, error: '找不到「不存在」' });
  assert.deepEqual(call(d, 'rename', { kind: 'account', from: '正職戶口', to: ' ' }), { ok: false, error: '名稱不能空白' });
  assert.deepEqual(call(d, 'rename', { kind: 'entry', from: 'a', to: 'b' }), { ok: false, error: '不認識的設定：entry' });
});

test('rename 付款方式：舊帳的付款方式一起改', () => {
  const d = deps();
  call(d, 'save', { kind: 'entry', record: { date: '2026-10-09', merchant: 'x', amount: 1, category: 'FOOD', pay: 'Credit Card' } });
  call(d, 'rename', { kind: 'pay', from: 'Credit Card', to: 'Maybank CC' });
  assert.equal(call(d, 'bootstrap').data.entries[0].pay, 'Maybank CC');
});

test('linkPay：之前沒扣戶口的舊帳補上扣款戶口，已經有戶口的和別的付款方式不動', () => {
  const d = deps();
  const add = (pay, account) => call(d, 'save', { kind: 'entry', record: { date: '2026-10-09', merchant: 'x', amount: 1, category: 'FOOD', pay, account } });
  add('TNG', ''); add('TNG', ''); add('TNG', '屋子戶口'); add('Credit Card', '');
  const r = call(d, 'linkPay', { pay: 'TNG', account: '銀行戶口（日常）' });
  assert.deepEqual(r, { ok: true, data: { pay: 'TNG', account: '銀行戶口（日常）', changed: 2 } });
  const es = call(d, 'bootstrap').data.entries;
  assert.deepEqual(es.map(e => e.account), ['銀行戶口（日常）', '銀行戶口（日常）', '屋子戶口', '']);
  assert.equal(d.writes(), 5);
  assert.deepEqual(call(d, 'linkPay', { pay: 'TNG', account: '不存在' }), { ok: false, error: '找不到戶口「不存在」' });
  assert.deepEqual(call(d, 'linkPay', { pay: '不存在', account: '屋子戶口' }), { ok: false, error: '找不到付款方式「不存在」' });
});

test('報表重算失敗：帳還是存好，回 ok（不會讓人重按變重複）', () => {
  const d = deps({ afterWrite: () => { throw new Error('timeout'); } });
  const r = call(d, 'save', { kind: 'income', record: { date: '2026-10-01', source: '正職收入', amount: 5000, account: '銀行戶口（日常）' } });
  assert.equal(r.ok, true);
  assert.equal(call(d, 'bootstrap').data.incomes.length, 1);
});

test('receipt 搬檔失敗（Drive 檔案被刪）：照樣存，保留原本的連結；同一個檔沒變就不搬', () => {
  let moves = 0;
  const d = deps({ files: { save: () => ({}), file: () => { moves += 1; throw new Error('File not found'); } } });
  const r = call(d, 'save', { kind: 'entry', record: { date: '2026-10-12', merchant: '羽毛球', amount: 40, category: 'SPORTS', receiptFileId: 'f9', receiptUrl: 'https://drive/old' } });
  assert.equal(r.ok, true);
  assert.equal(r.data.receiptUrl, 'https://drive/old');
  const moved = moves;
  const r2 = call(d, 'save', { kind: 'entry', record: Object.assign({}, r.data, { claimDone: true }) });
  assert.equal(r2.ok, true);
  assert.equal(moves, moved, '同年同類別、同一個檔，不用再搬');
});
