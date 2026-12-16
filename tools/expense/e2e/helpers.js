const { chromium } = require('playwright');
const { startServer } = require('../serve.js');

const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1280, height: 800 };

async function openApp(viewport = PHONE, { demo = true, today = '2026-10-15', apiTimeout } = {}) {
  const server = await startServer(0);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport });
  // 測試不靠外部網路：擋掉 Google 字型（網路慢時每個測試會卡很久），用備用字型就好
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)|ERR_FAILED/.test(m.text() + JSON.stringify(m.location()))) errors.push(m.text()); });
  await page.goto(`http://localhost:${server.port}/?today=${today}${apiTimeout ? '&apiTimeout=' + apiTimeout : ''}`);
  if (demo) await page.getByRole('button', { name: '先用示範資料試試' }).click();
  return {
    page, errors,
    async close() { await browser.close(); await server.close(); }
  };
}

module.exports = { openApp, PHONE, DESKTOP };
