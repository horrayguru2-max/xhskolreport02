/* 打字時輸入框不能被換掉：中文輸入法（選字中）和手機鍵盤都靠同一個輸入框 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./helpers.js');

async function typeKeepsBox(page, selector, text) {
  await page.locator(selector).click();
  await page.evaluate(sel => { window.__box = document.querySelector(sel); }, selector);
  await page.locator(selector).pressSequentially(text);
  return page.evaluate(sel => window.__box === document.querySelector(sel) && document.activeElement === window.__box, selector);
}

// 模擬中文輸入法：compositionstart → 選字中的 input（isComposing）→ compositionend
async function imeType(page, selector, finalText) {
  await page.locator(selector).click();
  await page.evaluate(({ sel, text }) => {
    const el = document.querySelector(sel);
    window.__box = el;
    el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    el.value = el.value + 'shu';
    el.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
    el.value = el.value.replace(/shu$/, text);
    el.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
    el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: text }));
  }, { sel: selector, text: finalText });
  return page.evaluate(sel => window.__box === document.querySelector(sel), selector);
}

test('搜尋框：英文一個一個打不會被換掉；中文輸入法打完才搜尋', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.getByRole('button', { name: '🔍 搜尋' }).click();
    assert.equal(await typeKeepsBox(page, '#srch', 'shopee'), true);
    assert.equal(await page.locator('#srch').inputValue(), 'shopee');
    await page.getByText('共 2 筆').waitFor();
    await page.locator('#srch').fill('');
    assert.equal(await imeType(page, '#srch', '午餐'), true);
    assert.equal(await page.locator('#srch').inputValue(), '午餐');
    await page.getByText('共 1 筆').waitFor();
  } finally { await app.close(); }
});

test('記帳的商家 / 內容、類別搜尋：打字時輸入框不被換掉，自動分類照樣運作', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.getByRole('navigation').getByRole('button', { name: '記帳' }).click();
    await page.getByLabel('打字快記').fill('30 TNG');
    await page.getByRole('button', { name: '記', exact: true }).click();
    await page.locator('#fMer').fill('');
    assert.equal(await typeKeepsBox(page, '#fMer', 'Lenovo laptop'), true);
    assert.equal(await page.locator('#fMer').inputValue(), 'Lenovo laptop');
    assert.equal(await page.locator('#fCat').inputValue(), 'LIFESTYLE');
    await page.locator('#fMer').fill('');
    assert.equal(await imeType(page, '#fMer', '買書'), true);
    assert.equal(await page.locator('#fCat').inputValue(), 'LIFESTYLE');
    assert.equal(await imeType(page, '#catQ', '牙'), true);
    assert.equal(await page.locator('#fCat').inputValue(), 'MEDICAL');
    assert.equal(await page.locator('#catQ').inputValue(), '牙');
    assert.deepEqual(app.errors, []);
  } finally { await app.close(); }
});

test('月頭盤點：打數字時輸入框不被換掉，總數照樣更新', async () => {
  const app = await openApp();
  const { page } = app;
  try {
    await page.getByRole('navigation').getByRole('button', { name: '戶口' }).click();
    await page.getByRole('button', { name: '📋 月頭盤點' }).click();
    const id = await page.getByLabel(/^MyASNB/).getAttribute('id');
    const before = await page.locator('#stTotal').innerText();
    await page.locator('#' + id).fill('');
    assert.equal(await typeKeepsBox(page, '#' + id, '5200'), true);
    assert.equal(await page.locator('#' + id).inputValue(), '5200');
    assert.notEqual(await page.locator('#stTotal').innerText(), before);
  } finally { await app.close(); }
});
