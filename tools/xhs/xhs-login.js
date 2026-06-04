const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const COOKIES_PATH = path.join(__dirname, 'cookies.json');

async function login() {
  console.log('Opening browser for XiaoHongShu login...');
  const browser = await chromium.launch({
    headless: false,
    slowMo: 100,
  });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  });
  const page = await context.newPage();

  await page.goto('https://www.xiaohongshu.com', { waitUntil: 'networkidle' });
  console.log('Browser open. Please log in manually. Waiting up to 2 minutes...');

  try {
    await page.waitForFunction(
      () => document.cookie.includes('web_session'),
      { timeout: 120000, polling: 2000 }
    );
  } catch {
    await browser.close();
    console.error('Login timed out after 2 minutes. Please run again and log in faster.');
    process.exit(1);
  }

  const cookies = await context.cookies();
  fs.writeFileSync(COOKIES_PATH, JSON.stringify(cookies, null, 2));
  console.log('Login successful. Cookies saved to cookies.json');
  await browser.close();
}

login().catch(err => {
  console.error('Login failed:', err.message);
  process.exit(1);
});
