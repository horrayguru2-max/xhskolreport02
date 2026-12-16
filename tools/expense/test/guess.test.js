const test = require('node:test');
const assert = require('node:assert/strict');
const Logic = require('../shared/logic.js');
const Seed = require('../shared/seed.js');
const d = Object.assign(Seed.settings(), { categories: Seed.categories(), entries: [], incomes: [], transfers: [], adjusts: [], stocktakes: [], skips: [] });
const g = (t, date = '2026-10-15') => Logic.guessCategory(d, t, date);

test('打內容自動選類別', () => {
  assert.equal(g('買書').category, 'LIFESTYLE');
  assert.equal(g('Kindle 電子書').category, 'LIFESTYLE');
  assert.equal(g('羽毛球拍').category, 'SPORTS');
  assert.equal(g('瑜伽課').category, 'SPORTS');
  assert.equal(g('Pantai 體檢').category, 'MEDICAL_CHECKUP');
  assert.equal(g('牙醫洗牙').category, 'MEDICAL');
  assert.equal(g('動物園門票').category, 'TRAVEL_LOCAL');
  assert.equal(g('Canva 月費').category, 'BIZ_SOFTWARE');
  assert.equal(g('午餐').category, 'FOOD');
  assert.equal(g('完全不知道').category, null);
});

test('電腦、手機：Lifestyle 但要確認是不是生意用', () => {
  const r = g('Lenovo 電腦');
  assert.equal(r.category, 'LIFESTYLE');
  assert.equal(r.needsCheck, true);
  assert.match(r.reason, /生意/);
});

test('運動服、運動鞋：2026 年不能扣稅（購物 + 需確認）；2027 年運動鞋算 Sports', () => {
  const r = g('Nike 運動鞋');
  assert.equal(r.category, 'SHOPPING');
  assert.equal(r.needsCheck, true);
  assert.match(r.reason, /2026/);
  assert.equal(g('運動裝').category, 'SHOPPING');
  assert.equal(g('Nike 運動鞋', '2027-02-01').category, 'SPORTS');
});

test('類別表「包括」裡的字也認得', () => {
  assert.equal(g('買了一台血壓計').category, 'MEDICAL_CHECKUP');
});
