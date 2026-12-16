const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { openApp, PHONE, DESKTOP } = require('./helpers.js');

const SHOTS = path.join(__dirname, 'screenshots');
fs.mkdirSync(SHOTS, { recursive: true });

const PAGES = [
  ['home', null],
  ['add', '記帳'],
  ['accounts', '戶口'],
  ['settings', '設定']
];

for (const [label, viewport] of [['phone', PHONE], ['desktop', DESKTOP]]) {
  for (const scheme of ['light', 'dark']) {
    test(`${label} ${scheme}：每一頁都沒有橫向捲動、沒有 console 錯誤`, async () => {
      const app = await openApp(viewport);
      const { page } = app;
      try {
        await page.emulateMedia({ colorScheme: scheme });
        for (const [name, tab] of PAGES) {
          if (tab) await page.getByRole('navigation').getByRole('button', { name: tab }).click();
          await page.waitForTimeout(150);
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          assert.ok(overflow <= 0, `${name} 橫向多出 ${overflow}px`);
          await page.screenshot({ path: path.join(SHOTS, `${label}-${scheme}-${name}.png`), fullPage: true });
        }
        await page.getByRole('navigation').getByRole('button', { name: '戶口' }).click();
        await page.getByRole('button', { name: '📋 月頭盤點' }).click();
        await page.screenshot({ path: path.join(SHOTS, `${label}-${scheme}-stocktake.png`), fullPage: true });
        await page.getByRole('navigation').getByRole('button', { name: '首頁' }).click();
        await page.locator('.bank').click();
        await page.screenshot({ path: path.join(SHOTS, `${label}-${scheme}-statement.png`) });
        assert.deepEqual(app.errors, []);
      } finally { await app.close(); }
    });
  }
}
