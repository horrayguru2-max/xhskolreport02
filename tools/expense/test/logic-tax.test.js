const test = require('node:test');
const assert = require('node:assert/strict');
const Logic = require('../shared/logic.js');

const CATS = [
  { year: 2026, code: 'LIFESTYLE', name: 'Lifestyle 生活方式', group: 'tax', cap: 2500 },
  { year: 2026, code: 'MEDICAL', name: 'Medical 醫療', group: 'tax', cap: 10000 },
  { year: 2026, code: 'MEDICAL_CHECKUP', name: '↳ 體檢 / 篩檢', group: 'tax', cap: 1000, parent: 'MEDICAL' },
  { year: 2026, code: 'SPORTS', name: 'Sports 運動', group: 'tax', cap: 1000 },
  { year: 2026, code: 'EPF', name: 'EPF', group: 'tax_yearly', cap: 4000 },
  { year: 2026, code: 'BIZ_SOFTWARE', name: '軟體與訂閱', group: 'biz' },
  { year: 2026, code: 'FOOD', name: '吃喝', group: 'plain' },
  { year: 2026, code: 'TRANSPORT', name: '交通（個人）', group: 'plain' },
  { year: 2026, code: 'OTHER', name: '其他', group: 'plain' },
  { year: 2027, code: 'LIFESTYLE', name: 'Lifestyle 生活方式', group: 'tax', cap: 2500 },
  { year: 2027, code: 'FOOD', name: '吃喝', group: 'plain' }
];
function data(over) {
  return Object.assign({
    entries: [], incomes: [], transfers: [], adjusts: [], stocktakes: [], skips: [],
    pay: [{ name: 'TNG', account: '' }, { name: 'Credit Card', account: '' }, { name: 'Bank Transfer', account: '銀行戶口（日常）' }, { name: 'Cash', account: '' }],
    use: [], accounts: [], claimCos: [], recurring: [], categories: CATS,
    sources: [{ name: '正職收入', biz: false, account: '銀行戶口（日常）' }, { name: 'TheGuruboss 收入', biz: true, account: 'TheGuruboss 戶口' }]
  }, over);
}

test('rulesFor 按年份挑規則，沒有的年份用最近的前一版', () => {
  assert.equal(Object.keys(Logic.rulesFor(CATS, 2027)).length, 2);
  assert.equal(Object.keys(Logic.rulesFor(CATS, 2028)).length, 2);   // 用 2027 版
  assert.equal(Object.keys(Logic.rulesFor(CATS, 2026)).length, 9);
  assert.equal(Object.keys(Logic.rulesFor(CATS, 2020)).length, 9);   // 比所有版本都早 → 最早一版
  assert.equal(Logic.groupOf(data(), 'BIZ_SOFTWARE', '2026-05-01'), 'biz');
  assert.equal(Logic.groupOf(data(), 'BIZ_SOFTWARE', '2027-05-01'), 'plain'); // 2027 版沒有這個代碼 → 當一般
});

test('本月花費不算 claim，可以分個人 / 生意', () => {
  const d = data({ entries: [
    { date: '2026-10-01', amount: 15, category: 'FOOD' },
    { date: '2026-10-02', amount: 54.99, category: 'BIZ_SOFTWARE' },
    { date: '2026-10-03', amount: 28, category: 'TRANSPORT', claimCo: 'Kalt', claimDone: false },
    { date: '2026-09-30', amount: 999, category: 'FOOD' }
  ] });
  assert.equal(Logic.monthSpend(d, '2026-10', 'all'), 69.99);
  assert.equal(Logic.monthSpend(d, '2026-10', 'personal'), 15);
  assert.equal(Logic.monthSpend(d, '2026-10', 'biz'), 54.99);
});

test('本月收入按來源分個人 / 生意', () => {
  const d = data({ incomes: [
    { date: '2026-10-01', source: '正職收入', amount: 5000 },
    { date: '2026-10-06', source: 'TheGuruboss 收入', amount: 1500 },
    { date: '2026-11-01', source: '正職收入', amount: 5000 }
  ] });
  assert.equal(Logic.monthIncome(d, '2026-10', 'all'), 6500);
  assert.equal(Logic.monthIncome(d, '2026-10', 'personal'), 5000);
  assert.equal(Logic.monthIncome(d, '2026-10', 'biz'), 1500);
});

test('扣稅進度：子類別算進主類別，claim 不算，到上限標 full', () => {
  const d = data({ entries: [
    { date: '2026-10-08', amount: 150, category: 'MEDICAL_CHECKUP' },
    { date: '2026-03-01', amount: 200, category: 'MEDICAL', needsCheck: true },
    { date: '2026-10-15', amount: 2899, category: 'LIFESTYLE' },
    { date: '2026-10-15', amount: 100, category: 'SPORTS', claimCo: 'Kalt' },
    { date: '2025-12-31', amount: 500, category: 'MEDICAL' }
  ] });
  const p = Logic.taxProgress(d, 2026);
  assert.deepEqual(p.map(x => x.code), ['LIFESTYLE', 'MEDICAL', 'SPORTS']);
  const med = p.find(x => x.code === 'MEDICAL');
  assert.deepEqual([med.used, med.left, med.full, med.count, med.needsCheck], [350, 9650, false, 2, 1]);
  const life = p.find(x => x.code === 'LIFESTYLE');
  assert.deepEqual([life.used, life.left, life.full], [2899, 0, true]);
  assert.equal(p.find(x => x.code === 'SPORTS').used, 0);
});

test('生意開銷合計只列有花的類別', () => {
  const d = data({ entries: [{ date: '2026-06-05', amount: 1185.01, category: 'BIZ_SOFTWARE' }, { date: '2026-10-13', amount: 54.99, category: 'BIZ_SOFTWARE' }] });
  assert.deepEqual(Logic.bizTotals(d, 2026), [{ code: 'BIZ_SOFTWARE', name: '軟體與訂閱', total: 1240, count: 2 }]);
});

test('缺 receipt 只看可扣稅、生意、要 claim 的', () => {
  const d = data({ entries: [
    { id: 'a', date: '2026-10-01', amount: 15, category: 'FOOD' },
    { id: 'b', date: '2026-10-01', amount: 40, category: 'SPORTS' },
    { id: 'c', date: '2026-10-01', amount: 40, category: 'SPORTS', receiptUrl: 'https://drive/x' },
    { id: 'd', date: '2026-10-01', amount: 28, category: 'TRANSPORT', claimCo: 'Kalt' }
  ] });
  assert.deepEqual(Logic.missingReceipts(d).map(e => e.id), ['b', 'd']);
});

test('待 claim', () => {
  const d = data({ entries: [{ id: 'a', claimCo: 'Kalt', claimDone: false, date: '2026-10-01', amount: 1 }, { id: 'b', claimCo: 'Kalt', claimDone: true, date: '2026-10-01', amount: 1 }] });
  assert.deepEqual(Logic.pendingClaims(d).map(e => e.id), ['a']);
});

test('固定轉帳：記過、跳過、停掉的都不再提醒；31 號在 2 月變 28 號', () => {
  const d = data({
    recurring: [
      { id: 'r1', day: 2, from: 'A', to: 'B', amount: 1000, active: true },
      { id: 'r2', day: 2, from: 'A', to: 'C', amount: 500, active: true },
      { id: 'r3', day: 31, from: 'A', to: 'D', amount: 300, active: true },
      { id: 'r4', day: 5, from: 'A', to: 'E', amount: 1, active: false }
    ],
    transfers: [{ id: 't', date: '2027-02-02', from: 'A', to: 'B', amount: 1000, recurId: 'r1' }],
    skips: [{ recurId: 'r2', month: '2027-02' }]
  });
  const p = Logic.pendingRecurring(d, '2027-02');
  assert.deepEqual(p.map(r => [r.id, r.due]), [['r3', '2027-02-28']]);
});

test('打字快記：金額、付款方式、類別、扣款戶口', () => {
  const d = data();
  assert.deepEqual(Logic.parseQuick(d, '午餐 15 TNG', '2026-10-15'),
    { date: '2026-10-15', merchant: '午餐', amount: 15, category: 'FOOD', pay: 'TNG', account: '', needsCheck: false });
  const r = Logic.parseQuick(d, '電費 RM132.40 bank transfer', '2026-10-15');
  assert.deepEqual([r.merchant, r.amount, r.category, r.pay, r.account], ['電費', 132.4, 'HOME', 'Bank Transfer', '銀行戶口（日常）']);
  const c = Logic.parseQuick(d, 'Lenovo laptop 2,899 Credit Card', '2026-10-15');
  assert.deepEqual([c.amount, c.category, c.needsCheck, c.pay], [2899, 'LIFESTYLE', true, 'Credit Card']);
  const n = Logic.parseQuick(d, '不知道是什麼', '2026-10-15');
  assert.deepEqual([n.merchant, n.amount, n.category, n.pay], ['不知道是什麼', null, 'OTHER', 'TNG']);
});
