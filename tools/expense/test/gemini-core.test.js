const test = require('node:test');
const assert = require('node:assert/strict');
const GeminiCore = require('../shared/gemini-core.js');

const CATS = [
  { year: 2026, code: 'LIFESTYLE', name: 'Lifestyle 生活方式', group: 'tax', cap: 2500, include: '書本' },
  { year: 2026, code: 'EPF', name: 'EPF', group: 'tax_yearly', cap: 4000 },
  { year: 2026, code: 'OTHER', name: '其他', group: 'plain' }
];
function body(obj) {
  return JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(obj) }] } }] });
}

test('請求：帶圖片、JSON schema、類別清單（不含年底填的）', () => {
  const req = GeminiCore.buildRequest('QUJD', 'image/jpeg', CATS, '2026-10-15');
  const parts = req.contents[0].parts;
  assert.equal(parts[1].inlineData.mimeType, 'image/jpeg');
  assert.equal(parts[1].inlineData.data, 'QUJD');
  assert.match(parts[0].text, /LIFESTYLE/);
  assert.doesNotMatch(parts[0].text, /EPF/);
  assert.match(parts[0].text, /2026-10-15/);
  assert.equal(req.generationConfig.responseMimeType, 'application/json');
  assert.deepEqual(req.generationConfig.responseSchema.required, ['date', 'merchant', 'amount', 'category', 'needsCheck']);
  assert.equal(GeminiCore.endpoint('gemini-2.5-flash'), 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent');
});

test('正常回應', () => {
  const r = GeminiCore.parseResponse(200, body({ date: '2026-10-14', merchant: 'Shopee · Kindle', amount: 499, category: 'LIFESTYLE', needsCheck: false }), CATS, '2026-10-15');
  assert.deepEqual(r, { ok: true, draft: { date: '2026-10-14', merchant: 'Shopee · Kindle', amount: 499, category: 'LIFESTYLE', needsCheck: false, checkReason: '' } });
});

test('類別亂寫、日期亂寫、金額 0 → 標需確認', () => {
  const r = GeminiCore.parseResponse(200, body({ date: '14/10/2026', merchant: '', amount: 0, category: 'NOT_A_CODE', needsCheck: false }), CATS, '2026-10-15');
  assert.equal(r.ok, true);
  assert.deepEqual(r.draft, { date: '2026-10-15', merchant: '（未填）', amount: null, category: 'OTHER', needsCheck: true, checkReason: 'AI 不確定類別，請自己選' });
});

test('額度用完、伺服器錯誤、亂碼', () => {
  assert.deepEqual(GeminiCore.parseResponse(429, '{}', CATS, '2026-10-15'), { ok: false, error: '今天的免費額度用完了，請手動填' });
  assert.deepEqual(GeminiCore.parseResponse(500, 'x', CATS, '2026-10-15'), { ok: false, error: '讀不到這張圖（Gemini 錯誤 500），請手動填' });
  assert.deepEqual(GeminiCore.parseResponse(200, 'not json', CATS, '2026-10-15'), { ok: false, error: '讀不到這張圖，請手動填' });
  assert.deepEqual(GeminiCore.parseResponse(200, JSON.stringify({ candidates: [] }), CATS, '2026-10-15'), { ok: false, error: '讀不到這張圖，請手動填' });
});

test('pickModel：從 Google 的模型清單挑一個能讀圖的 flash 模型', () => {
  const list = { models: [
    { name: 'models/gemini-3.1-pro-preview', supportedGenerationMethods: ['generateContent'] },
    { name: 'models/gemini-3.0-flash-preview', supportedGenerationMethods: ['generateContent'] },
    { name: 'models/gemini-3.0-flash', supportedGenerationMethods: ['generateContent', 'countTokens'] },
    { name: 'models/gemini-3.1-flash-lite', supportedGenerationMethods: ['generateContent'] },
    { name: 'models/text-embedding-004', supportedGenerationMethods: ['embedContent'] }
  ] };
  assert.equal(GeminiCore.pickModel(JSON.stringify(list)), 'gemini-3.0-flash');
  const alias = { models: [{ name: 'models/gemini-flash-latest', supportedGenerationMethods: ['generateContent'] }, list.models[2]] };
  assert.equal(GeminiCore.pickModel(JSON.stringify(alias)), 'gemini-flash-latest');
  const onlyPreview = { models: [list.models[1]] };
  assert.equal(GeminiCore.pickModel(JSON.stringify(onlyPreview)), 'gemini-3.0-flash-preview');
  assert.equal(GeminiCore.pickModel('garbage'), null);
  assert.equal(GeminiCore.listEndpoint(), 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=200');
});

test('503（Gemini 太忙）：清楚的提示', () => {
  assert.deepEqual(GeminiCore.parseResponse(503, '{}', CATS, '2026-10-15'), { ok: false, error: 'Gemini 現在太忙（503），請過一會兒再試，或先手動填' });
});
