const test = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./helpers.js');

test('首頁 🔍 → 打字搜尋 → 合計 → 點一筆可以修改', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.getByRole('button', { name: '🔍 搜尋' }).click();
    await page.getByRole('heading', { name: '搜尋' }).waitFor();
    const box = page.getByLabel('搜尋商家、備註、類別、金額');
    await box.type('shopee');
    assert.equal(await box.inputValue(), 'shopee');          // 打字時游標沒跳掉
    await page.getByText('共 2 筆').waitFor();
    assert.match(await page.locator('.sum').innerText(), /花費 RM 3,028/);
    await page.locator('.item', { hasText: 'Lenovo' }).click();
    await page.getByText('修改這一筆').waitFor();
    assert.deepEqual(app.errors, []);
  } finally { await app.close(); }
});

test('篩選：付款方式、類別、可扣稅、待 claim、種類', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.getByRole('button', { name: '🔍 搜尋' }).click();
    await page.getByLabel('付款方式', { exact: true }).selectOption('Credit Card');
    await page.waitForFunction(() => [...document.querySelectorAll('.results .item')].every(el => el.textContent.includes('Credit Card')));
    await page.getByLabel('付款方式', { exact: true }).selectOption('');
    await page.getByLabel('類別', { exact: true }).selectOption('SPORTS');
    await page.getByText('共 2 筆').waitFor();
    await page.getByLabel('類別', { exact: true }).selectOption('');
    await page.getByRole('button', { name: '待 claim', exact: true }).click();
    await page.getByText('共 2 筆').waitFor();
    await page.getByRole('button', { name: '待 claim', exact: true }).click();  // 再按一次取消
    await page.getByRole('button', { name: '收入', exact: true }).click();
    await page.getByText('共 2 筆').waitFor();
    assert.match(await page.locator('.sum').innerText(), /收入 RM 6,500/);
    await page.getByRole('button', { name: '這個月', exact: true }).click();
    await page.getByText('共 2 筆').waitFor();
    await page.getByRole('link', { name: '‹ 回首頁' }).or(page.getByRole('button', { name: '‹ 回首頁' })).click();
    await page.getByRole('heading', { name: '10 月' }).waitFor();
  } finally { await app.close(); }
});
