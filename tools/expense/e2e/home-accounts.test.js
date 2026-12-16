const test = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./helpers.js');

test('首頁：白話總結、🏦 卡、待處理、扣稅進度', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.getByRole('heading', { name: '10 月' }).waitFor();
    const say = await page.locator('.say').innerText();
    assert.match(say, /你花了 RM 3,359\.39/);
    assert.match(say, /收到 RM 6,500/);
    assert.match(say, /銀行戶口（日常）大約還有 RM 11,217\.60/);
    await page.getByText('未扣信用卡 / TNG 還款', { exact: false }).waitFor();
    await page.getByText('🔁 每月固定轉帳').waitFor();
    await page.getByText('Lifestyle 生活方式').first().waitFor();
    await page.getByText('i-Saraan').waitFor();
    await page.getByRole('button', { name: '生意', exact: true }).click();
    assert.equal(await page.locator('.bank').count(), 0);
    assert.deepEqual(app.errors, []);
  } finally { await app.close(); }
});

test('🏦 卡點開是流水，可以校正', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.locator('.bank').click();
    await page.getByText('像銀行月結單').waitFor();
    await page.getByText('↔ 轉去 MyASNB').waitFor();
    await page.getByLabel('實際餘額').fill('11000');
    await page.getByRole('button', { name: '校正', exact: true }).click();
    await page.getByText('🔧 校正').waitFor();
    assert.match(await page.locator('.sheet .cap').first().innerText(), /11,000\.00/);
  } finally { await app.close(); }
});

test('🏦 校正可以填負數（± 按鈕，手機鍵盤沒有負號）', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.locator('.bank').click();
    await page.getByText('像銀行月結單').waitFor();
    await page.getByLabel('實際餘額').fill('500');
    await page.getByRole('button', { name: '正負切換' }).click();
    assert.equal(await page.getByLabel('實際餘額').inputValue(), '-500');
    await page.getByRole('button', { name: '正負切換' }).click();
    assert.equal(await page.getByLabel('實際餘額').inputValue(), '500');
    await page.getByRole('button', { name: '正負切換' }).click();
    await page.getByRole('button', { name: '校正', exact: true }).click();
    await page.getByText('🔧 校正').waitFor();
    assert.match(await page.locator('.sheet .cap').first().innerText(), /-500\.00/);
  } finally { await app.close(); }
});

test('固定轉帳：確認後兩邊戶口都變，提醒消失', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.getByText('🔁 每月固定轉帳').click();
    await page.getByRole('button', { name: '✓ 確認' }).click();
    await page.getByText('這個月的固定轉帳都確認了').waitFor();
    await page.getByRole('button', { name: '關閉' }).click();
    assert.equal(await page.getByText('🔁 每月固定轉帳').count(), 0);
    await page.getByRole('navigation').getByRole('button', { name: '戶口' }).click();
    const row = page.locator('.acrow', { hasText: 'Kenanga App' });
    assert.match(await row.innerText(), /6,300\.00/);
  } finally { await app.close(); }
});

test('待 claim：按已 claim 後從清單拿掉', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.getByText('🏢 待 claim').click();
    await page.getByRole('button', { name: '✓ 已 claim' }).first().click();
    await page.getByText('錢進哪個戶口？').waitFor();
    await page.getByRole('button', { name: '確認', exact: true }).click();
    await page.waitForFunction(() => document.querySelectorAll('[data-claimdone]').length === 1);
    assert.equal(await page.getByRole('button', { name: '✓ 已 claim' }).count(), 1);
  } finally { await app.close(); }
});

test('待 claim：已 claim 時可選戶口，錢進那個戶口（轉帳記，不算收入）', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.getByText('🏢 待 claim').click();
    await page.getByRole('button', { name: '✓ 已 claim' }).first().click();
    await page.getByLabel('錢進哪個戶口？').selectOption('Kenanga App');
    await page.getByRole('button', { name: '確認', exact: true }).click();
    await page.waitForFunction(() => document.querySelectorAll('[data-claimdone]').length === 1);
    await page.getByRole('button', { name: '關閉' }).click();
    await page.getByRole('navigation').getByRole('button', { name: '戶口' }).click();
    await page.locator('.acrow', { hasText: 'Kenanga App' }).click();
    await page.getByText('↔ 從 Claim 還款 · Kalt 轉入').waitFor();
    assert.deepEqual(app.errors, []);
  } finally { await app.close(); }
});

test('戶口頁：分組、合計、點進存款戶口看流水', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.getByRole('navigation').getByRole('button', { name: '戶口' }).click();
    for (const g of ['🏦 日常戶口', '💰 定期存款 / 儲蓄', '📈 投資', '💼 TheGuruboss 生意']) await page.getByText(g).waitFor();
    await page.locator('.acrow', { hasText: 'MyASNB' }).click();
    await page.getByText('Chinkido 基金').first().waitFor();
    await page.getByText('↔ 從 銀行戶口（日常） 轉入').waitFor();
  } finally { await app.close(); }
});
