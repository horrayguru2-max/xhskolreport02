const test = require('node:test');
const assert = require('node:assert/strict');
const Reports = require('../shared/reports.js');

const MAIN = '銀行戶口（日常）';
const CATS = [
  { year: 2026, code: 'MEDICAL', name: 'Medical 醫療', group: 'tax', cap: 10000 },
  { year: 2026, code: 'EPF', name: 'EPF', group: 'tax_yearly', cap: 4000, note: 'i-Saraan' },
  { year: 2026, code: 'BIZ_SOFTWARE', name: '軟體與訂閱', group: 'biz' },
  { year: 2026, code: 'FOOD', name: '吃喝', group: 'plain' }
];
function data(over) {
  return Object.assign({
    entries: [], incomes: [], transfers: [], adjusts: [], stocktakes: [], skips: [], pay: [], use: [], claimCos: [], recurring: [],
    categories: CATS, sources: [{ name: '正職收入', biz: false }, { name: 'TheGuruboss 收入', biz: true }],
    accounts: [{ name: MAIN, order: 1 }, { name: 'MyASNB', order: 2 }]
  }, over);
}

test('報稅總表：relief、生意開銷、年底填的、提醒', () => {
  const rows = Reports.taxReport(data({ entries: [
    { date: '2026-03-01', amount: 200, category: 'MEDICAL', needsCheck: true },
    { date: '2026-05-01', amount: 54.99, category: 'BIZ_SOFTWARE' }
  ] }), 2026);
  const flat = rows.map(r => r.join('|'));
  assert.ok(flat.some(l => l.startsWith('Medical 醫療|10000|200|9800|1|1')));
  assert.ok(flat.some(l => l.startsWith('軟體與訂閱|54.99')));
  assert.ok(flat.some(l => l.startsWith('EPF|4000')));
  assert.ok(flat.some(l => l.includes('僅供整理，報稅前請自行確認')));
  assert.ok(flat.some(l => l.includes('YA2026')));
});

test('總覽：每月收入、花費、資產變化、差額', () => {
  const rows = Reports.overview(data({
    incomes: [{ date: '2026-09-01', source: '正職收入', amount: 5000 }, { date: '2026-09-02', source: 'TheGuruboss 收入', amount: 2000 }],
    entries: [{ date: '2026-09-03', amount: 1000, category: 'FOOD' }, { date: '2026-09-04', amount: 100, category: 'BIZ_SOFTWARE' }],
    stocktakes: [{ month: '2026-09', account: MAIN, balance: 10000 }, { month: '2026-10', account: MAIN, balance: 15800 }],
    adjusts: [{ date: '2026-09-20', account: MAIN, diff: -50 }]
  }));
  const header = rows.find(r => r[0] === '月份');
  const sep = rows.find(r => r[0] === '2026-09');
  assert.ok(header);
  assert.deepEqual(sep, ['2026-09', 7000, 1100, 2000, 100, 10000, 5800, 5900, 100, -50]);
  const oct = rows.find(r => r[0] === '2026-10');
  assert.deepEqual(oct.slice(5, 9), [15800, '', 0, '']);
  assert.ok(rows.indexOf(oct) < rows.indexOf(sep), '新的月份在上面');
});

test('戶口流水：盤點重設餘額並寫出差額', () => {
  const rows = Reports.ledger(data({
    stocktakes: [{ month: '2026-09', account: MAIN, balance: 1000 }, { month: '2026-10', account: MAIN, balance: 1150 }],
    incomes: [{ id: 'i', date: '2026-09-05', source: '正職收入', amount: 200, account: MAIN, note: '' }],
    entries: [{ id: 'e', date: '2026-09-06', merchant: 'TNB', amount: 50, account: MAIN, pay: 'Bank Transfer' }],
    transfers: [{ id: 't', date: '2026-10-02', from: MAIN, to: 'MyASNB', amount: 500, note: '' }]
  }));
  const main = rows.filter(r => r[0] === MAIN);
  assert.deepEqual(main.map(r => [r[1], r[2], r[3], r[4], r[5]]), [
    ['2026-09-01', '📋 月頭盤點（真實餘額）', '', '', 1000],
    ['2026-09-05', '💰 正職收入', 200, '', 1200],
    ['2026-09-06', 'TNB', '', 50, 1150],
    ['2026-10-01', '📋 月頭盤點（真實餘額）', '', '', 1150],
    ['2026-10-02', '↔ 轉去 MyASNB', '', 500, 650]
  ]);
  assert.equal(main[3][6], 'App 算 1150.00，對得上');
  const asnb = rows.filter(r => r[0] === 'MyASNB');
  assert.deepEqual(asnb.map(r => r[5]), [500]);
});

test('pad 把每列補到一樣長', () => {
  assert.deepEqual(Reports.pad([['a'], ['b', 'c']]), [['a', ''], ['b', 'c']]);
});
