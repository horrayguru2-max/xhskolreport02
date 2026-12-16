/* 用真的 receipt 測 Gemini 讀圖（不經過 App）。
   用法（Git Bash）：GEMINI_API_KEY=你的key node try-gemini.js 圖1.jpg 圖2.png
   key 只在這次指令裡用，不會存檔。 */
const fs = require('fs');
const path = require('path');
const GeminiCore = require('./shared/gemini-core.js');
const Seed = require('./shared/seed.js');

(async () => {
  const key = process.env.GEMINI_API_KEY;
  if (!key) { console.error('請先設定 GEMINI_API_KEY'); process.exit(1); }
  const files = process.argv.slice(2);
  if (!files.length) { console.error('用法：node try-gemini.js 圖片1 圖片2 …'); process.exit(1); }
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur' }).format(new Date());
  const cats = Seed.categories();
  const model = process.env.GEMINI_MODEL || GeminiCore.DEFAULT_MODEL;
  for (const f of files) {
    const mime = /\.png$/i.test(f) ? 'image/png' : /\.webp$/i.test(f) ? 'image/webp' : 'image/jpeg';
    const body = JSON.stringify(GeminiCore.buildRequest(fs.readFileSync(f).toString('base64'), mime, cats, today));
    const res = await fetch(GeminiCore.endpoint(model), { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body });
    const out = GeminiCore.parseResponse(res.status, await res.text(), cats, today);
    console.log('\n=== ' + path.basename(f) + ' ===');
    console.log(JSON.stringify(out, null, 2));
  }
})();
