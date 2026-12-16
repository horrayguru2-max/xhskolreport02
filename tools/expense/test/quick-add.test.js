const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const build = require('../build.js');
const { fakeServices } = require('./fake-apps-script.js');

build();
const CODE = fs.readFileSync(path.join(__dirname, '..', 'dist', 'apps-script', 'Code.gs'), 'utf8');

const BASE = { date: '2026-10-15', merchant: 'Luckin Coffee', amount: 6.35, category: 'FOOD', needsCheck: false, isPayment: true, pay: 'TNG', ref: 'TX123' };

function boot(ai, opts = {}) {
  const sent = [];
  const state = { ai: Object.assign({}, BASE, ai), status: opts.status || 200 };
  const f = fakeServices({
    fetch: (url, params) => {
      sent.push(JSON.parse(params.payload));
      return { getResponseCode: () => state.status, getContentText: () => JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(state.ai) }] } }] }) };
    }
  });
  vm.createContext(f.ctx);
  vm.runInContext(CODE, f.ctx);
  f.ctx.setup();
  f.props.GEMINI_API_KEY = 'k';
  const post = body => JSON.parse(f.ctx.doPost({ postData: { contents: JSON.stringify(body) } }).getContent());
  const quick = () => post({ token: f.props.APP_TOKEN, action: 'quickAdd', payload: { base64: 'QQ==', mime: 'image/jpeg' } });
  const entries = () => post({ token: f.props.APP_TOKEN, action: 'bootstrap' }).data.entries;
  return { f, state, sent, post, quick, entries };
}

test('quickAdd：讀截圖後直接記帳，標需確認，回一句通知', () => {
  const t = boot();
  const r = t.quick();
  assert.equal(r.ok, true);
  assert.equal(r.message, '✅ 已記 RM6.35 · Luckin Coffee（TNG）');
  const [e] = t.entries();
  assert.equal(e.amount, 6.35);
  assert.equal(e.pay, 'TNG');
  assert.equal(e.account, '');
  assert.equal(e.use, '自己');
  assert.equal(e.needsCheck, true);
  assert.match(e.note, /截圖自動記.*TX123/);
  assert.equal(Object.keys(t.f.files).length, 0, '普通花費不存截圖');
  const prompt = t.sent[0].contents[0].parts[0].text;
  assert.match(prompt, /TNG、Credit Card、Bank Transfer、Cash/);
});

test('quickAdd：Bank Transfer 會帶出扣款戶口', () => {
  const t = boot({ pay: 'Bank Transfer' });
  t.quick();
  assert.equal(t.entries()[0].account, '銀行戶口（日常）');
});

test('quickAdd：可扣稅的花費，截圖存進 Drive 當收據', () => {
  const t = boot({ category: 'LIFESTYLE' });
  t.quick();
  const [e] = t.entries();
  assert.match(e.receiptUrl, /drive\.google\.com/);
  assert.equal(t.f.files[e.receiptFileId].folder, 'LIFESTYLE');
});

test('quickAdd：付款方式認不出來 → 空白並提醒', () => {
  const t = boot({ pay: 'Boost' });
  const r = t.quick();
  assert.equal(t.entries()[0].pay, '');
  assert.match(r.message, /付款方式/);
});

test('quickAdd：同一張截圖點兩次只記一次；單號不同就是兩筆', () => {
  const t = boot();
  t.quick();
  const again = t.quick();
  assert.match(again.message, /記過了/);
  assert.equal(t.entries().length, 1);
  t.state.ai = Object.assign({}, BASE, { ref: 'TX999' });
  t.quick();
  assert.equal(t.entries().length, 2);
});

test('quickAdd：沒有單號時，10 分鐘內同金額同付款方式算重複', () => {
  const t = boot({ ref: '' });
  t.quick();
  t.quick();
  assert.equal(t.entries().length, 1);
});

test('quickAdd：讀不到金額、不是付款、Gemini 出錯 → 不記，通知說原因', () => {
  for (const [ai, opts, why] of [[{ amount: 0 }, {}, /看不到金額/], [{ isPayment: false }, {}, /不是付款/], [{}, { status: 429 }, /額度/]]) {
    const t = boot(ai, opts);
    const r = t.quick();
    assert.equal(r.ok, false);
    assert.match(r.message, /^⚠️ 沒記到/);
    assert.match(r.message, why);
    assert.equal(t.entries().length, 0);
  }
});

test('quickAdd：密碼錯也要有通知文字', () => {
  const t = boot();
  const r = t.post({ token: 'x', action: 'quickAdd', payload: {} });
  assert.equal(r.ok, false);
  assert.match(r.message, /App 密碼/);
});
