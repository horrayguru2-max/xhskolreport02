const test = require('node:test');
const assert = require('node:assert/strict');
const Schema = require('../shared/schema.js');
const MemoryStore = require('../shared/memory-store.js');

test('每種資料都有分頁、表頭，第一欄是 id 的資料都有 id', () => {
  for (const kind of Object.keys(Schema.KINDS)) {
    const k = Schema.KINDS[kind];
    assert.ok(k.tab, kind);
    assert.equal(new Set(Schema.headers(kind)).size, k.cols.length, kind + ' duplicate header');
  }
  assert.equal(Schema.KINDS.entry.tab, '每日記帳');
  assert.equal(Schema.KINDS.category.hidden, true);
  assert.equal(Schema.dataKey('entry'), 'entries');
  assert.equal(Schema.dataKey('claimCo'), 'claimCos');
});

test('fromRow 按表頭名稱對應（欄位被搬過也對）', () => {
  const head = Schema.headers('income').slice().reverse();
  const obj = { id: 'i1', date: '2026-10-01', source: '正職收入', amount: 5000, account: '銀行戶口（日常）', note: '', createdAt: 'x' };
  const row = Schema.toRow('income', obj, head);
  assert.deepEqual(Schema.fromRow('income', row, head), obj);
});

test('fromRow：Sheet 把日期變成 Date 物件時，轉回字串', () => {
  const head = Schema.headers('entry');
  const cells = head.map(() => '');
  cells[head.indexOf('日期')] = new Date(2026, 9, 5);
  cells[head.indexOf('金額')] = '54.99';
  cells[head.indexOf('需確認')] = 'TRUE';
  const e = Schema.fromRow('entry', cells, head);
  assert.equal(e.date, '2026-10-05');
  assert.equal(e.amount, 54.99);
  assert.equal(e.needsCheck, true);
  assert.equal(e.claimDone, false);
  const sh = Schema.headers('stocktake');
  const sc = sh.map(() => '');
  sc[sh.indexOf('月份')] = new Date(2026, 9, 1);
  assert.equal(Schema.fromRow('stocktake', sc, sh).month, '2026-10');
});

test('fromRow：多出來的欄位忽略，少的欄位給預設值', () => {
  const head = ['名稱', 'Ginn 自己加的欄', '預設扣款戶口'];
  const p = Schema.fromRow('pay', ['TNG', 'hello', ''], head);
  assert.deepEqual(p, { name: 'TNG', account: '' });
  const r = Schema.fromRow('recurring', ['x'], ['id']);
  assert.equal(r.active, true);
  assert.equal(r.amount, 0);
  assert.deepEqual(Schema.toRow('pay', { name: 'TNG', account: '' }, head), ['TNG', '', '']);
});

test('MemoryStore：upsert 新增和覆蓋、remove、replaceWhere、list 是複本', () => {
  const s = MemoryStore({ entries: [{ id: 'a', amount: 1 }] });
  s.upsert('entry', { id: 'b', amount: 2 });
  s.upsert('entry', { id: 'a', amount: 3 });
  assert.deepEqual(s.list('entry'), [{ id: 'a', amount: 3 }, { id: 'b', amount: 2 }]);
  s.list('entry')[0].amount = 999;
  assert.equal(s.list('entry')[0].amount, 3);
  assert.equal(s.remove('entry', 'a'), true);
  assert.equal(s.remove('entry', 'zzz'), false);
  s.replaceWhere('stocktake', () => true, [{ id: 's1', month: '2026-10' }]);
  s.replaceWhere('stocktake', r => r.month === '2026-10', [{ id: 's2', month: '2026-10' }]);
  assert.deepEqual(s.list('stocktake').map(r => r.id), ['s2']);
  assert.deepEqual(s.list('skip'), []);
});

test('fromRow：手打的 D/M/YYYY、D-M-YYYY、YYYY/M/D 日期轉成 YYYY-MM-DD；月份也轉', () => {
  const head = Schema.headers('entry');
  const at = (v) => { const c = head.map(() => ''); c[head.indexOf('日期')] = v; return Schema.fromRow('entry', c, head).date; };
  assert.equal(at('14/10/2026'), '2026-10-14');
  assert.equal(at('4-1-2027'), '2027-01-04');
  assert.equal(at('2026/3/5'), '2026-03-05');
  assert.equal(at('2026-10-14'), '2026-10-14');
  const sh = Schema.headers('stocktake');
  const m = (v) => { const c = sh.map(() => ''); c[sh.indexOf('月份')] = v; return Schema.fromRow('stocktake', c, sh).month; };
  assert.equal(m('10/2026'), '2026-10');
  assert.equal(m('2026/1'), '2026-01');
});

test('fromRow：Date 物件用傳進來的 formatDate（Sheet 的時區）', () => {
  const head = Schema.headers('stocktake');
  const c = head.map(() => '');
  c[head.indexOf('月份')] = new Date(Date.UTC(2026, 9, 1, 0, 0));
  const fmt = (d, kind) => (kind === 'month' ? '2026-11' : 'unexpected');   // 模擬 Utilities.formatDate(v, Sheet 時區, …)
  assert.equal(Schema.fromRow('stocktake', c, head, { formatDate: fmt }).month, '2026-11');
  const e = Schema.headers('entry'), ec = e.map(() => '');
  ec[e.indexOf('日期')] = new Date(Date.UTC(2026, 9, 14, 20, 0));
  assert.equal(Schema.fromRow('entry', ec, e, { formatDate: (d, kind) => (kind === 'date' ? '2026-10-15' : 'x') }).date, '2026-10-15');
});

test('toRow：有 baseRow 時，不認識的欄位保留原本的值', () => {
  const head = ['名稱', '我的標記', '預設扣款戶口'];
  assert.deepEqual(Schema.toRow('pay', { name: 'TNG', account: 'A' }, head, ['TNG', '★', '']), ['TNG', '★', 'A']);
});

test('Sheet 裡文字格式的數字和月份也讀得懂（全部的錢不會變 0）', () => {
  const head = Schema.headers('stocktake');
  const cells = ['x1', '2026年10月', '銀行', 'RM 12,345.60', ''];
  const o = Schema.fromRow('stocktake', cells, head);
  assert.equal(o.balance, 12345.6);
  assert.equal(o.month, '2026-10');
  assert.equal(Schema.fromRow('stocktake', ['x', '2026-10-01', 'a', '(120)', ''], head).balance, -120);
  assert.equal(Schema.fromRow('stocktake', ['x', '2026-10-01', 'a', '1,000', ''], head).month, '2026-10');
});
