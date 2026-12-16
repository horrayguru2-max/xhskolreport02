const test = require('node:test');
const assert = require('node:assert/strict');
const Seed = require('../shared/seed.js');
const Logic = require('../shared/logic.js');

test('類別表：同一年代碼不重複、parent 存在、group 合法、tax 有上限', () => {
  const cats = Seed.categories();
  for (const year of [2026, 2027]) {
    const rows = cats.filter(c => c.year === year);
    const codes = rows.map(c => c.code);
    assert.equal(new Set(codes).size, codes.length, 'duplicate code in ' + year);
    for (const c of rows) {
      assert.ok(['tax', 'tax_yearly', 'biz', 'plain'].includes(c.group), c.code);
      if (c.parent) assert.ok(codes.includes(c.parent), c.code + ' parent');
      if (c.group === 'tax') assert.ok(c.cap > 0, c.code + ' cap');
      assert.ok(c.name, c.code + ' name');
    }
    for (const must of ['LIFESTYLE', 'SPORTS', 'MEDICAL', 'MEDICAL_CHECKUP', 'EDUCATION', 'TRAVEL_LOCAL', 'PARENTS_MEDICAL', 'EPF',
      'BIZ_SOFTWARE', 'BIZ_HOSTING', 'BIZ_ADS', 'BIZ_EQUIPMENT', 'BIZ_TRANSPORT', 'FOOD', 'GROCERY', 'TRANSPORT', 'SHOPPING', 'HOME', 'OTHER']) {
      assert.ok(codes.includes(must), year + ' missing ' + must);
    }
  }
});

test('YA2027 的改動有套上', () => {
  const y27 = Logic.rulesFor(Seed.categories(), 2027);
  assert.equal(y27.INDIVIDUAL.cap, 12000);
  assert.match(y27.SPORTS.include, /運動鞋/);
  assert.match(y27.LIFESTYLE.include, /AI/);
  assert.match(y27.EDUCATION.include, /孩子/);
  assert.match(y27.LIFESTYLE.note, /Finance Bill/);
  const y26 = Logic.rulesFor(Seed.categories(), 2026);
  assert.equal(y26.INDIVIDUAL.cap, 9000);
  assert.match(y26.SPORTS.exclude, /運動鞋/);
});

test('預設設定符合 spec', () => {
  const s = Seed.settings();
  assert.deepEqual(s.pay, [
    { name: 'TNG', account: '' }, { name: 'Credit Card', account: '' },
    { name: 'Bank Transfer', account: '銀行戶口（日常）' }, { name: 'Cash', account: '' }
  ]);
  assert.deepEqual(s.use.map(u => u.name), ['自己', '家用', '孩子', '父母', 'TheGuruboss']);
  assert.deepEqual(s.accounts.map(a => [a.name, a.group]), [
    ['銀行戶口（日常）', 'daily'], ['屋子戶口', 'daily'],
    ['MyASNB', 'save'], ['Versa', 'save'], ['Kenanga App', 'save'], ['Maybank Fixed Deposit', 'save'],
    ['投資戶口', 'invest'], ['TheGuruboss 戶口', 'biz']
  ]);
  assert.equal(s.accounts.find(a => a.name === 'MyASNB').note, 'Chinkido 基金');
  assert.equal(s.accounts.find(a => a.name === 'TheGuruboss 戶口').biz, true);
  assert.deepEqual(s.sources, [
    { name: '正職收入', biz: false, account: '銀行戶口（日常）' },
    { name: 'TheGuruboss 收入', biz: true, account: 'TheGuruboss 戶口' }
  ]);
  assert.deepEqual(s.claimCos, [{ name: 'Kalt' }]);
  assert.deepEqual(s.recurring, []);
});

test('示範資料：日期跟著 today 的月份走，算得出數字', () => {
  const d = Seed.demo('2027-03-15');
  assert.ok(d.entries.length >= 10);
  assert.ok(d.entries.every(e => e.id && /^\d{4}-\d{2}-\d{2}$/.test(e.date)));
  assert.ok(d.entries.some(e => e.date.startsWith('2027-03')));
  assert.ok(d.stocktakes.some(s => s.month === '2027-03'));
  assert.ok(d.stocktakes.some(s => s.month === '2027-02'));
  assert.ok(Logic.balanceNow(d, '銀行戶口（日常）', '2027-03-15') > 0);
  assert.ok(Logic.pendingRecurring(d, '2027-03').length >= 1);
  assert.ok(Logic.pendingClaims(d).length >= 1);
});
