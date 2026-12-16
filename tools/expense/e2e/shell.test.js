const test = require('node:test');
const assert = require('node:assert/strict');
const { openApp, PHONE, DESKTOP } = require('./helpers.js');

test('第一次打開：顯示連接設定；可以進示範模式；四個分頁都能切', async () => {
  const app = await openApp(PHONE, { demo: false });
  const { page } = app;
  try {
    await page.getByText('連接你的 Google Sheet').waitFor();
    await page.getByRole('button', { name: '先用示範資料試試' }).click();
    await page.getByText('示範模式').waitFor();
    for (const [tab, heading] of [['戶口', '我的戶口'], ['設定', '設定'], ['記帳', '記一筆'], ['首頁', '10 月']]) {
      await page.getByRole('navigation').getByRole('button', { name: tab }).click();
      await page.getByRole('heading', { name: heading }).waitFor();
    }
    assert.deepEqual(app.errors, []);
  } finally { await app.close(); }
});

test('連接設定：網址錯誤會顯示中文錯誤', async () => {
  const app = await openApp(PHONE, { demo: false });
  const { page } = app;
  try {
    await page.getByLabel('後台網址').fill('http://localhost:1/nothing');
    await page.getByLabel('App 密碼').fill('abc');
    await page.getByRole('button', { name: '連接' }).click();
    await page.getByText('連不上後台').waitFor();
    assert.match(await page.locator('.err-box').innerText(), /誰可以存取.*所有人/);
  } finally { await app.close(); }
});

test('電腦寬度：沒有橫向捲動', async () => {
  const app = await openApp(DESKTOP);
  try {
    const overflow = await app.page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.equal(overflow, false);
  } finally { await app.close(); }
});

test('後台一直沒回應：時間到就顯示中文錯誤，不會一直轉', async () => {
  const http = require('http');
  const hang = http.createServer(() => { /* 故意不回應 */ });
  await new Promise(r => hang.listen(0, r));
  const app = await openApp(PHONE, { demo: false, apiTimeout: 1500 });
  const { page } = app;
  try {
    await page.getByLabel('後台網址').fill(`http://localhost:${hang.address().port}/exec`);
    await page.getByLabel('App 密碼').fill('abc');
    await page.getByRole('button', { name: '連接' }).click();
    await page.getByText('後台太久沒回應').waitFor({ timeout: 10000 });
  } finally { await app.close(); hang.closeAllConnections(); hang.close(); }
});
