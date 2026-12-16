/* 用跟馬來西亞不同的時區跑，確認 Sheet 回傳的 Date 物件照 Sheet 的時區（吉隆坡）轉成日期 */
process.env.TZ = 'America/New_York';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const build = require('../build.js');
const { fakeServices } = require('./fake-apps-script.js');

test('Apps Script 時區設錯也不會差一天：Date 照 Sheet 時區轉', () => {
  build();
  const code = fs.readFileSync(path.join(__dirname, '..', 'dist', 'apps-script', 'Code.gs'), 'utf8');
  const f = fakeServices();
  vm.createContext(f.ctx);
  vm.runInContext(code, f.ctx);
  f.ctx.setup();
  const sh = f.ss.getSheetByName('月頭盤點');
  const head = sh._data()[0];
  const row = head.map(() => '');
  row[head.indexOf('id')] = 's1';
  row[head.indexOf('月份')] = new Date(Date.UTC(2026, 9, 31, 16, 0));   // 吉隆坡 2026-11-01 00:00，紐約還是 10-31
  row[head.indexOf('戶口')] = 'MyASNB';
  row[head.indexOf('餘額')] = 100;
  sh.appendRow(row);
  const out = JSON.parse(f.ctx.doPost({ postData: { contents: JSON.stringify({ token: f.props.APP_TOKEN, action: 'bootstrap' }) } }).getContent());
  assert.equal(out.data.stocktakes[0].month, '2026-11');
});
