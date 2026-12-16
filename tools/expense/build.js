/* 打包：dist/apps-script/Code.gs（Ginn 貼進 Apps Script 的唯一檔案）+ dist/pwa/（放上 GitHub Pages 的網站）。 */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const SHARED_FOR_SCRIPT = ['logic.js', 'seed.js', 'schema.js', 'gemini-core.js', 'reports.js', 'api-core.js'];
const SHARED_FOR_PWA = ['logic.js', 'seed.js', 'schema.js', 'memory-store.js', 'api-core.js'];
// setup.js 放最前面：Apps Script 的「執行」選單預設選檔案裡第一個函式
const APPS_SCRIPT_FIRST = 'setup.js';
const APPS_SCRIPT = ['sheet-store.js', 'drive.js', 'gemini.js', 'reports-writer.js', 'main.js'];

function read(...p) { return fs.readFileSync(path.join(ROOT, ...p), 'utf8'); }

function build() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(path.join(DIST, 'apps-script'), { recursive: true });
  const parts = ['// Ginn 記帳本 App 後台。由 tools/expense/build.js 自動產生，不要直接改這個檔案。'];
  parts.push('\n// ===== apps-script/' + APPS_SCRIPT_FIRST + ' =====\n' + read('apps-script', APPS_SCRIPT_FIRST));
  SHARED_FOR_SCRIPT.forEach(f => parts.push('\n// ===== shared/' + f + ' =====\n' + read('shared', f)));
  APPS_SCRIPT.forEach(f => parts.push('\n// ===== apps-script/' + f + ' =====\n' + read('apps-script', f)));
  fs.writeFileSync(path.join(DIST, 'apps-script', 'Code.gs'), parts.join('\n'));

  const pwaSrc = path.join(ROOT, 'pwa');
  if (fs.existsSync(pwaSrc)) {
    const out = path.join(DIST, 'pwa');
    fs.cpSync(pwaSrc, out, { recursive: true, filter: src => !src.endsWith('.py') });
    fs.mkdirSync(path.join(out, 'shared'), { recursive: true });
    SHARED_FOR_PWA.forEach(f => fs.copyFileSync(path.join(ROOT, 'shared', f), path.join(out, 'shared', f)));
    const sw = path.join(out, 'sw.js');
    if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace('__BUILD__', Date.now().toString(36)));
  }
}

if (require.main === module) { build(); console.log('built → ' + DIST); }
module.exports = build;
