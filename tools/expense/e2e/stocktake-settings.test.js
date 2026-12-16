const test = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./helpers.js');

async function goAccounts(page) { await page.getByRole('navigation').getByRole('button', { name: '戶口' }).click(); }

test('月頭盤點：帶出數字、推算差很多會提醒、改數字總數即時變、存了戶口跟著變', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await goAccounts(page);
    await page.getByRole('button', { name: '📋 月頭盤點' }).click();
    await page.getByRole('heading', { name: '月頭盤點' }).waitFor();
    assert.equal(await page.getByLabel(/^MyASNB/).inputValue(), '5000');
    await page.getByText('可能漏記').first().waitFor();          // 銀行戶口（日常）推算 7,200，填 8,000
    const before = await page.locator('#stTotal').innerText();
    const input = page.getByLabel(/^MyASNB/);
    await input.fill('');
    await input.type('5200');
    assert.equal(await input.inputValue(), '5200');                 // 游標沒跳掉
    assert.notEqual(await page.locator('#stTotal').innerText(), before);
    await page.getByRole('button', { name: '存這個月的盤點' }).click();
    await page.getByRole('heading', { name: '我的戶口' }).waitFor();
    assert.match(await page.locator('.acrow', { hasText: 'MyASNB' }).innerText(), /5,700\.00/);
  } finally { await app.close(); }
});

test('設定：TNG 改成從銀行戶口扣，記帳時自動帶出', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.getByRole('navigation').getByRole('button', { name: '設定' }).click();
    await page.getByLabel('TNG 預設扣款戶口').selectOption('銀行戶口（日常）');
    await page.getByText('TNG → 從銀行戶口（日常）扣').waitFor();
    await page.getByRole('button', { name: '不用，只管以後的' }).click();
    await page.getByRole('navigation').getByRole('button', { name: '記帳' }).click();
    await page.getByLabel('打字快記').fill('午餐 10 TNG');
    await page.getByRole('button', { name: '記', exact: true }).click();
    assert.equal(await page.locator('[data-from][aria-pressed="true"]').innerText(), '銀行戶口（日常）');
  } finally { await app.close(); }
});

test('設定：付款方式連上戶口，問要不要補上舊帳；補上後戶口餘額跟著扣', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await goAccounts(page);
    const bank = () => page.locator('.acrow', { hasText: '銀行戶口（日常）' }).innerText();
    const before = await bank();
    await page.getByRole('navigation').getByRole('button', { name: '設定' }).click();
    await page.getByLabel('TNG 預設扣款戶口').selectOption('銀行戶口（日常）');
    const sheet = page.getByRole('dialog');
    await sheet.getByText(/之前有 \d+ 筆用 TNG 付/).waitFor();
    await sheet.getByRole('button', { name: '一起補上' }).click();
    await page.getByText(/已補上 \d+ 筆，從銀行戶口（日常）扣/).waitFor();
    await goAccounts(page);
    assert.notEqual(await bank(), before);
    await page.getByRole('navigation').getByRole('button', { name: '設定' }).click();
    await page.getByLabel('TNG 預設扣款戶口').selectOption('');
    await page.getByLabel('TNG 預設扣款戶口').selectOption('屋子戶口');
    await page.getByText('TNG → 從屋子戶口扣').waitFor();
    assert.equal(await page.getByRole('dialog').count(), 0, '舊帳都有戶口了，不用再問');
  } finally { await app.close(); }
});

test('設定：戶口改名，餘額照算；改說明', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.getByRole('navigation').getByRole('button', { name: '設定' }).click();
    await page.locator('.orow', { hasText: 'Versa' }).getByRole('button', { name: '改' }).click();
    await page.getByLabel('名稱').fill('Versa Cash');
    await page.getByLabel('說明').fill('緊急備用');
    await page.getByRole('button', { name: '存', exact: true }).click();
    await page.getByText('已改好').waitFor();
    await goAccounts(page);
    const row = page.locator('.acrow', { hasText: 'Versa Cash' });
    assert.match(await row.innerText(), /緊急備用/);
    assert.match(await row.innerText(), /4,100\.00/);
  } finally { await app.close(); }
});

test('設定：新增和刪除 Claim 公司（刪除要按兩次）、排順序', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.getByRole('navigation').getByRole('button', { name: '設定' }).click();
    await page.getByLabel('新增Claim 公司').fill('Chillhub');
    await page.locator('form[data-setadd="claimCo"]').getByRole('button', { name: '加' }).click();
    const row = page.locator('.orow', { hasText: 'Chillhub' });
    await row.waitFor();
    await row.getByRole('button', { name: '往上移 Chillhub' }).click();
    await page.waitForFunction(() => document.querySelector('[data-list="claimCo"] .orow .nm').textContent === 'Chillhub');
    await page.locator('.orow', { hasText: 'Chillhub' }).getByRole('button', { name: '刪' }).click();
    await page.locator('.orow', { hasText: 'Chillhub' }).getByRole('button', { name: '再按一次' }).click();
    await page.locator('.orow', { hasText: 'Chillhub' }).waitFor({ state: 'detached' });
  } finally { await app.close(); }
});

test('設定：停掉固定轉帳，首頁不再提醒', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.getByRole('navigation').getByRole('button', { name: '設定' }).click();
    await page.locator('.map', { hasText: '→ Kenanga App' }).getByRole('button', { name: '停掉' }).click();
    await page.getByText('已停掉').waitFor();
    await page.getByRole('navigation').getByRole('button', { name: '首頁' }).click();
    assert.equal(await page.getByText('🔁 每月固定轉帳').count(), 0);
  } finally { await app.close(); }
});

test('月頭盤點：負數餘額（透支）照存，不會變成正數', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await goAccounts(page);
    await page.getByRole('button', { name: '📋 月頭盤點' }).click();
    await page.getByLabel(/^MyASNB/).fill('-100');
    await page.getByRole('button', { name: '存這個月的盤點' }).click();
    await page.getByRole('heading', { name: '我的戶口' }).waitFor();
    assert.match(await page.locator('.acrow', { hasText: 'MyASNB' }).innerText(), /400\.00/);   // -100 + 10/2 轉入 500
  } finally { await app.close(); }
});
