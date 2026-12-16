const test = require('node:test');
const assert = require('node:assert/strict');
const Logic = require('../shared/logic.js');
const Seed = require('../shared/seed.js');

const TODAY = '2026-10-15';
const d = Seed.demo(TODAY);
const q = over => Logic.search(d, Object.assign({ text: '', period: 'all', kind: 'all', pay: '', category: '', tag: '', today: TODAY }, over));

test('打字搜尋：商家、不分大小寫，新的在上面，有合計', () => {
  const r = q({ text: 'shopee' });
  assert.deepEqual(r.rows.map(x => x.label), ['Shopee · Lenovo IdeaPad Slim 5', 'Shopee · 拍攝補光燈']);
  assert.equal(r.spend, 3028);
  assert.equal(r.count, 2);
});

test('多個字要全部符合；也搜得到類別名稱、付款方式、金額、備註', () => {
  assert.deepEqual(q({ text: 'shopee 補光' }).rows.map(x => x.label), ['Shopee · 拍攝補光燈']);
  assert.ok(q({ text: '吃喝' }).rows.some(x => x.label === '午餐 · Nasi Kandar'));
  assert.ok(q({ text: '2899' }).rows.some(x => x.label.includes('Lenovo')));
  assert.ok(q({ text: '網站訂金' }).rows.some(x => x.kind === 'income'));
  assert.ok(q({ text: 'MyASNB' }).rows.some(x => x.kind === 'transfer'));
  assert.equal(q({ text: '完全找不到的字' }).count, 0);
});

test('時間：這個月 / 今年 / 全部', () => {
  const all = q({}).count, year = q({ period: 'year' }).count, month = q({ period: 'month' }).count;
  assert.ok(all >= year && year > month && month > 0);
  assert.ok(q({ period: 'month' }).rows.every(x => x.date.startsWith('2026-10')));
});

test('種類：只看收入 / 轉帳；收入合計另外算', () => {
  const inc = q({ kind: 'income' });
  assert.ok(inc.rows.every(x => x.kind === 'income'));
  assert.equal(inc.income, 6500);
  assert.ok(q({ kind: 'transfer' }).rows.every(x => x.kind === 'transfer'));
});

test('付款方式、類別篩選只留花費', () => {
  const cc = q({ pay: 'Credit Card' });
  assert.ok(cc.count > 0 && cc.rows.every(x => x.kind === 'entry' && x.record.pay === 'Credit Card'));
  const sp = q({ category: 'SPORTS' });
  assert.deepEqual(sp.rows.map(x => x.label).sort(), ['Decathlon · 羽毛球拍', '羽毛球場 · 2 小時']);
});

test('標籤：可扣稅、生意、待 claim、缺 receipt', () => {
  assert.ok(q({ tag: 'tax' }).rows.every(x => Logic.groupOf(d, x.record.category, x.date) === 'tax'));
  assert.ok(q({ tag: 'biz' }).rows.every(x => Logic.groupOf(d, x.record.category, x.date) === 'biz'));
  assert.equal(q({ tag: 'claim' }).count, Logic.pendingClaims(d).length);
  assert.equal(q({ tag: 'rc' }).count, Logic.missingReceipts(d).length);
});
