const test = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./helpers.js');

async function draft(page, text) {
  await page.getByRole('navigation').getByRole('button', { name: '記帳' }).click();
  await page.getByLabel('打字快記').fill(text);
  await page.getByRole('button', { name: '記', exact: true }).click();
  await page.locator('#fMer').waitFor();
}

test('在「商家 / 內容」打字，類別自動選好；運動鞋會提醒不能扣稅', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await draft(page, '30 TNG');
    const mer = page.locator('#fMer');
    await mer.fill('');
    await mer.type('Lenovo 電腦');
    assert.equal(await mer.inputValue(), 'Lenovo 電腦');               // 打字時游標沒跳掉
    assert.equal(await page.locator('#fCat').inputValue(), 'LIFESTYLE');
    await page.getByText('生意用？').waitFor();
    await mer.fill('');
    await mer.type('Nike 運動鞋');
    assert.equal(await page.locator('#fCat').inputValue(), 'SHOPPING');
    await page.getByText('2026 年算個人衣物').waitFor();
    assert.deepEqual(app.errors, []);
  } finally { await app.close(); }
});

test('自己選過類別之後，再打字不會被改掉', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await draft(page, '30 TNG');
    await page.locator('#fCat').selectOption('FOOD');
    await page.locator('#fMer').fill('');
    await page.locator('#fMer').type('買書');
    assert.equal(await page.locator('#fCat').inputValue(), 'FOOD');
  } finally { await app.close(); }
});

test('類別可以搜尋：打「牙」選到 Medical；也搜得到「包括」裡的字', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await draft(page, '30 TNG');
    const box = page.getByLabel('搜尋類別');
    await box.type('醫療');
    assert.equal(await page.locator('#fCat').inputValue(), 'MEDICAL');
    await box.fill('');
    await box.type('血壓計');
    assert.equal(await page.locator('#fCat').inputValue(), 'MEDICAL_CHECKUP');
    assert.equal(await box.inputValue(), '血壓計');
  } finally { await app.close(); }
});
