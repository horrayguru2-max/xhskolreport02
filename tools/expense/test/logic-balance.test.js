const test = require('node:test');
const assert = require('node:assert/strict');
const Logic = require('../shared/logic.js');

const MAIN = '銀行戶口（日常）';
function data(over) {
  return Object.assign({
    entries: [], incomes: [], transfers: [], adjusts: [], stocktakes: [], skips: [],
    pay: [], use: [], accounts: [{ name: MAIN, group: 'daily' }, { name: 'MyASNB', group: 'save' }, { name: 'TheGuruboss 戶口', group: 'biz', biz: true }],
    sources: [], claimCos: [], recurring: [], categories: []
  }, over);
}

test('round2 和 sumBy 不會有浮點誤差', () => {
  assert.equal(Logic.round2(0.1 + 0.2), 0.3);
  assert.equal(Logic.sumBy([{ amount: 54.99 }, { amount: 0.01 }]), 55);
  assert.equal(Logic.sumBy([{ balance: '10.5' }], r => r.balance), 10.5);
});

test('prevMonth / nextMonth 跨年', () => {
  assert.equal(Logic.prevMonth('2026-01'), '2025-12');
  assert.equal(Logic.nextMonth('2026-12'), '2027-01');
});

test('現在大約剩 = 月頭盤點 + 存入 − 扣 ± 轉帳 ± 校正', () => {
  const d = data({
    stocktakes: [{ month: '2026-10', account: MAIN, balance: 8000 }],
    incomes: [{ id: 'i1', date: '2026-10-01', source: '正職收入', amount: 5000, account: MAIN }],
    entries: [
      { id: 'e1', date: '2026-10-09', merchant: 'TNB 電費', amount: 132.4, account: MAIN, pay: 'Bank Transfer' },
      { id: 'e2', date: '2026-10-10', merchant: '午餐', amount: 15, account: '', pay: 'TNG' }
    ],
    transfers: [{ id: 't1', date: '2026-10-02', from: MAIN, to: 'MyASNB', amount: 500 }],
    adjusts: [{ id: 'a1', date: '2026-10-14', account: MAIN, calc: 12367.6, real: 12300, diff: -67.6 }]
  });
  assert.equal(Logic.balanceNow(d, MAIN, '2026-10-15'), 8000 + 5000 - 132.4 - 500 - 67.6);
  assert.equal(Logic.balanceNow(d, 'MyASNB', '2026-10-15'), 500);
});

test('流水按日期排序，每行帶跑動餘額', () => {
  const d = data({
    stocktakes: [{ month: '2026-10', account: MAIN, balance: 1000 }],
    entries: [{ id: 'e1', date: '2026-10-09', merchant: 'TNB', amount: 100, account: MAIN }],
    incomes: [{ id: 'i1', date: '2026-10-01', source: '正職收入', amount: 50, account: MAIN, note: '9 月薪水' }]
  });
  const s = Logic.statement(d, MAIN, '2026-10-15');
  assert.deepEqual(s.base, { month: '2026-10', balance: 1000 });
  assert.deepEqual(s.rows.map(r => [r.date, r.kind, r.amount, r.balance]), [
    ['2026-10-01', 'income', 50, 1050],
    ['2026-10-09', 'entry', -100, 950]
  ]);
  assert.equal(s.rows[0].label, '💰 正職收入');
  assert.equal(s.rows[0].sub, '9 月薪水');
  assert.equal(s.now, 950);
});

test('上個月盤點之前的帳不算；未來日期的帳也不算', () => {
  const d = data({
    stocktakes: [{ month: '2026-09', account: MAIN, balance: 100 }, { month: '2026-10', account: MAIN, balance: 1000 }],
    entries: [
      { id: 'old', date: '2026-09-20', merchant: 'old', amount: 30, account: MAIN },
      { id: 'future', date: '2026-10-20', merchant: 'future', amount: 30, account: MAIN }
    ]
  });
  assert.equal(Logic.balanceNow(d, MAIN, '2026-10-15'), 1000);
});

test('沒有任何盤點的戶口從 0 開始，不會 NaN', () => {
  const d = data({ incomes: [{ id: 'i', date: '2026-10-03', source: 'x', amount: 20, account: 'MyASNB' }] });
  assert.deepEqual(Logic.stocktakeBase(d, 'MyASNB', '2026-10'), { month: null, balance: 0 });
  assert.equal(Logic.balanceNow(d, 'MyASNB', '2026-10-15'), 20);
  assert.equal(Logic.balanceNow(d, '不存在的戶口', '2026-10-15'), 0);
});

test('月頭盤點的推算 = 上個月盤點 + 上個月的進出', () => {
  const d = data({
    stocktakes: [{ month: '2026-09', account: MAIN, balance: 7200 }],
    incomes: [{ id: 'i', date: '2026-09-01', source: 'x', amount: 1000, account: MAIN }],
    entries: [{ id: 'e', date: '2026-09-30', merchant: 'x', amount: 50, account: MAIN }, { id: 'e2', date: '2026-10-01', merchant: 'x', amount: 999, account: MAIN }]
  });
  assert.equal(Logic.estimateMonthStart(d, MAIN, '2026-10'), 8150);
  assert.equal(Logic.estimateMonthStart(d, 'MyASNB', '2026-10'), null);
});

test('校正：差額 = 實際 − App 算的', () => {
  const d = data({ stocktakes: [{ month: '2026-10', account: MAIN, balance: 1000 }] });
  assert.deepEqual(Logic.makeAdjust(d, MAIN, 950.5, '2026-10-15', '還了信用卡'),
    { date: '2026-10-15', account: MAIN, calc: 1000, real: 950.5, diff: -49.5, note: '還了信用卡' });
});

test('我全部的錢：盤點合計（可分個人 / 生意）和現在大約', () => {
  const d = data({
    stocktakes: [
      { month: '2026-10', account: MAIN, balance: 8000 },
      { month: '2026-10', account: 'TheGuruboss 戶口', balance: 6000 },
      { month: '2026-09', account: MAIN, balance: 1 }
    ],
    entries: [{ id: 'e', date: '2026-10-05', merchant: 'x', amount: 100, account: MAIN }]
  });
  assert.equal(Logic.stocktakeTotal(d, '2026-10', 'all'), 14000);
  assert.equal(Logic.stocktakeTotal(d, '2026-10', 'personal'), 8000);
  assert.equal(Logic.stocktakeTotal(d, '2026-10', 'biz'), 6000);
  assert.equal(Logic.totalNow(d, '2026-10-15'), 13900);
});

test('newId 每次不同', () => {
  assert.notEqual(Logic.newId(), Logic.newId());
});
