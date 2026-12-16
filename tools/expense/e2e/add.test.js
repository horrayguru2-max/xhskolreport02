const test = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./helpers.js');

async function bankText(page) {
  await page.getByRole('navigation').getByRole('button', { name: '首頁' }).click();
  return page.locator('.bank .v').innerText();
}

test('打字快記 Bank Transfer → 自動從銀行戶口扣，首頁 🏦 卡變少', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    assert.equal(await bankText(page), 'RM 11,217.60');
    await page.getByRole('navigation').getByRole('button', { name: '記帳' }).click();
    await page.getByLabel('打字快記').fill('電費 132 Bank Transfer');
    await page.getByRole('button', { name: '記', exact: true }).click();
    assert.equal(await page.locator('[data-from][aria-pressed="true"]').innerText(), '銀行戶口（日常）');
    await page.getByRole('button', { name: 'TNG', exact: true }).click();
    assert.equal(await page.locator('[data-from][aria-pressed="true"]').innerText(), '不扣（月底一次算）');
    await page.getByRole('button', { name: 'Bank Transfer', exact: true }).click();
    await page.getByRole('button', { name: '存', exact: true }).click();
    await page.getByText('已存，從銀行戶口（日常）扣').waitFor();
    assert.equal(await bankText(page), 'RM 11,085.60');
    assert.deepEqual(app.errors, []);
  } finally { await app.close(); }
});

test('可扣稅的東西提醒附 receipt；電腦問個人還是生意', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.getByRole('navigation').getByRole('button', { name: '記帳' }).click();
    await page.getByLabel('打字快記').fill('MacBook laptop 4999 Credit Card');
    await page.getByRole('button', { name: '記', exact: true }).click();
    await page.getByText('建議附 receipt').waitFor();
    await page.getByRole('button', { name: '💼 生意用 → 器材' }).click();
    assert.equal(await page.locator('#fCat').inputValue(), 'BIZ_EQUIPMENT');
    assert.equal(await page.locator('[data-use][aria-pressed="true"]').innerText(), 'TheGuruboss');
    await page.getByRole('button', { name: '存', exact: true }).click();
    await page.getByText('記得之後補 receipt').waitFor();
  } finally { await app.close(); }
});

test('上傳兩張圖：AI 填好表單，存完自動讀下一張；圖片壓縮到 200KB 以下', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.getByRole('navigation').getByRole('button', { name: '記帳' }).click();
    const big = await page.evaluate(async () => {
      const c = document.createElement('canvas'); c.width = 2000; c.height = 2000;
      const g = c.getContext('2d'); const img = g.createImageData(2000, 2000);
      for (let i = 0; i < img.data.length; i++) img.data[i] = i % 4 === 3 ? 255 : Math.floor(Math.random() * 256);
      g.putImageData(img, 0, 0);
      const blob = await new Promise(r => c.toBlob(r, 'image/png'));
      const { compress } = await import('./js/image.js');
      const out = await compress(new File([blob], 'big.png', { type: 'image/png' }));
      return { before: blob.size, after: out.bytes, mime: out.mime };
    });
    assert.ok(big.before > 1000000);
    assert.ok(big.after <= 200 * 1024, 'after=' + big.after);
    assert.equal(big.mime, 'image/jpeg');

    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
    await page.locator('#rcFiles').setInputFiles([
      { name: 'a.png', mimeType: 'image/png', buffer: png },
      { name: 'b.png', mimeType: 'image/png', buffer: png }
    ]);
    await page.getByText('AI 已自動填好').waitFor();
    await page.getByText('還有 1 張等著讀').waitFor();
    assert.equal(await page.locator('#fAmt').inputValue(), '2899');
    await page.getByText('已附 receipt').waitFor();
    await page.getByRole('button', { name: '✓ 我確認過了' }).click();
    await page.getByRole('button', { name: '存', exact: true }).click();
    await page.getByText('等著讀').waitFor({ state: 'detached' });
    await page.getByText('AI 已自動填好').waitFor();
    assert.equal(await page.locator('#fAmt').inputValue(), '2899');
  } finally { await app.close(); }
});

test('上傳 PDF：不壓縮，原檔給 AI 讀，表單照樣填好', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.getByRole('navigation').getByRole('button', { name: '記帳' }).click();
    const out = await page.evaluate(async () => {
      const { compress } = await import('./js/image.js');
      const bytes = new Uint8Array([37, 80, 68, 70, 45, 49, 46, 52, 10, 37, 37, 69, 79, 70]);
      const r = await compress(new File([bytes], 'invoice.pdf', { type: 'application/pdf' }));
      let tooBig = '';
      try { await compress(new File([new Uint8Array(6 * 1024 * 1024)], 'huge.pdf', { type: 'application/pdf' })); } catch (e) { tooBig = e.message; }
      return { mime: r.mime, name: r.filename, bytes: r.bytes, tooBig };
    });
    assert.equal(out.mime, 'application/pdf');
    assert.equal(out.name, 'invoice.pdf');
    assert.equal(out.bytes, 14);
    assert.match(out.tooBig, /PDF 太大/);
    assert.match(await page.locator('#rcFiles').getAttribute('accept'), /application\/pdf/);
    await page.locator('#rcFiles').setInputFiles([{ name: 'invoice.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 %%EOF') }]);
    await page.getByText('AI 已自動填好').waitFor();
    assert.equal(await page.locator('#fAmt').inputValue(), '2899');
    await page.getByText('已附 receipt').waitFor();
  } finally { await app.close(); }
});

test('記收入：選 TheGuruboss 收入 → 戶口自動換', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.getByRole('navigation').getByRole('button', { name: '記帳' }).click();
    await page.getByRole('button', { name: '收入', exact: true }).click();
    await page.getByRole('button', { name: 'TheGuruboss 收入 💼' }).click();
    assert.equal(await page.locator('[data-into][aria-pressed="true"]').innerText(), 'TheGuruboss 戶口');
    await page.getByLabel('金額').fill('800');
    await page.getByRole('button', { name: '存收入' }).click();
    await page.getByRole('heading', { name: '10 月' }).waitFor();
    assert.match(await page.locator('.say').innerText(), /收到 RM 7,300/);
  } finally { await app.close(); }
});

test('轉帳 + 每月固定：兩邊戶口變，這個月不會重複提醒', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.getByRole('navigation').getByRole('button', { name: '記帳' }).click();
    await page.getByRole('button', { name: '轉帳', exact: true }).click();
    await page.getByLabel('金額').fill('200');
    await page.locator('[data-trto="Versa"]').click();
    await page.getByRole('button', { name: /每個月固定轉/ }).click();
    await page.getByRole('button', { name: '存轉帳' }).click();
    await page.getByRole('heading', { name: '我的戶口' }).waitFor();
    assert.match(await page.locator('.acrow', { hasText: 'Versa' }).innerText(), /4,300\.00/);
    await page.getByRole('navigation').getByRole('button', { name: '首頁' }).click();
    await page.getByText('🔁 每月固定轉帳').click();
    assert.equal(await page.locator('.sheet').getByText('Versa').count(), 0);
  } finally { await app.close(); }
});

test('轉去同一個戶口：按鈕不給選', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.getByRole('navigation').getByRole('button', { name: '記帳' }).click();
    await page.getByRole('button', { name: '轉帳', exact: true }).click();
    assert.equal(await page.locator('[data-trto="銀行戶口（日常）"]').count(), 0);
  } finally { await app.close(); }
});

test('點一筆帳 → 修改金額 → 刪除要按兩次', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.locator('.item', { hasText: '午餐 · Nasi Kandar' }).click();
    await page.getByText('修改這一筆').waitFor();
    await page.locator('#fAmt').fill('18');
    await page.getByRole('button', { name: '存', exact: true }).click();
    await page.locator('.item', { hasText: '午餐 · Nasi Kandar' }).getByText('RM 18').waitFor();
    await page.locator('.item', { hasText: '午餐 · Nasi Kandar' }).click();
    await page.getByRole('button', { name: '刪除這一筆' }).click();
    await page.getByRole('button', { name: '再按一次確認刪除' }).click();
    await page.getByRole('heading', { name: '10 月' }).waitFor();
    assert.equal(await page.getByText('午餐 · Nasi Kandar').count(), 0);
  } finally { await app.close(); }
});

test('流水裡點轉帳可以刪除', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.locator('.bank').click();
    await page.locator('.stmt .ln', { hasText: '↔ 轉去 MyASNB' }).click();
    await page.getByRole('button', { name: '刪除這筆轉帳' }).click();
    await page.getByRole('button', { name: '再按一次確認刪除' }).click();
    await page.getByText('已刪除').waitFor();
    assert.equal(await page.locator('.bank .v').innerText(), 'RM 11,717.60');
  } finally { await app.close(); }
});
