/* Gemini 讀 receipt：只負責組請求和解析回應（純函式）。真正呼叫 API 的是 apps-script/gemini.js。 */
if (typeof Logic === 'undefined' && typeof require !== 'undefined') { var Logic = require('./logic.js'); }
var GeminiCore = (function () {
  // 「最新的 flash」別名；Google 停用舊模型時，後台會用 pickModel 自己換一個能用的
  var DEFAULT_MODEL = 'gemini-flash-latest';
  function endpoint(model) { return 'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent'; }
  function listEndpoint() { return 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=200'; }

  /* 從 ListModels 的回應挑模型：flash 別名 > 正式版 flash（版本新的優先）> 預覽版 flash > flash-lite */
  function pickModel(bodyText) {
    var list;
    try { list = JSON.parse(bodyText).models || []; } catch (e) { return null; }
    var cands = list.filter(function (m) {
      return (m.supportedGenerationMethods || []).indexOf('generateContent') >= 0 && /flash/.test(m.name || '')
        && !/image|tts|audio|live|embedding|exp/.test(m.name);
    }).map(function (m) {
      var name = m.name.replace(/^models\//, '');
      var ver = Number((name.match(/gemini-(\d+(?:\.\d+)?)/) || [0, 0])[1]);
      var rank = /^gemini-flash-latest$/.test(name) ? 0 : /lite/.test(name) ? 3 : /preview/.test(name) ? 2 : 1;
      return { name: name, ver: ver, rank: rank };
    }).sort(function (a, b) { return a.rank - b.rank || b.ver - a.ver; });
    return cands.length ? cands[0].name : null;
  }

  /* pays 有給 = 點背面截圖自動記帳：多回答「是不是付款、付款方式、單號」 */
  function buildRequest(base64, mime, categories, today, pays) {
    var rules = Logic.rulesFor(categories, Number(today.slice(0, 4)));
    var list = Object.keys(rules).map(function (k) { return rules[k]; }).filter(function (c) { return c.group !== 'tax_yearly'; })
      .map(function (c) { return c.code + '｜' + c.name + '｜' + c.group + (c.include ? '｜包括：' + c.include : '') + (c.exclude ? '｜不包括：' + c.exclude : ''); })
      .join('\n');
    var prompt = [
      '你在幫一位馬來西亞的 freelancer 記帳。讀這張 receipt 或訂單截圖，回傳 JSON。',
      '今天是 ' + today + '。日期用 YYYY-MM-DD；看不到年份就用今年。金額是最後實際付的總額（RM），不要用單價。',
      'merchant 寫「商家 · 買了什麼」，例如「Shopee · Lenovo IdeaPad Slim 5」，簡短就好。',
      'category 只能從下面的代碼選一個：',
      list,
      '歸類規則：',
      '1. 電腦、手機、平板：先選 LIFESTYLE，needsCheck=true，checkReason 問「這是個人用，還是 TheGuruboss 接案用？」',
      '2. 書、Kindle、上網月費 → LIFESTYLE',
      '3. 運動器材、健身房、羽毛球場 → SPORTS',
      '4. 診所、藥房：一般看診選 OTHER 並 needsCheck=true；體檢 → MEDICAL_CHECKUP；牙醫 → MEDICAL',
      '5. 軟體訂閱（Canva、ChatGPT、Claude、Adobe 等）→ BIZ_SOFTWARE',
      '6. Shopee、淘寶、拼多多：看買的是什麼東西，不是看平台',
      '7. 不確定的一律 needsCheck=true，checkReason 用一句繁體中文說明要確認什麼。不要硬塞進可扣稅的類別。'
    ].join('\n');
    var req = {
      contents: [{ parts: [{ text: prompt }, { inlineData: { mimeType: mime, data: base64 } }] }],
      generationConfig: {
        temperature: 0,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            date: { type: 'STRING' }, merchant: { type: 'STRING' }, amount: { type: 'NUMBER' },
            category: { type: 'STRING' }, needsCheck: { type: 'BOOLEAN' }, checkReason: { type: 'STRING' }
          },
          required: ['date', 'merchant', 'amount', 'category', 'needsCheck']
        }
      }
    };
    if (pays) {
      req.contents[0].parts[0].text = [prompt,
        '這是手機螢幕截圖。另外回傳：',
        'isPayment：畫面是一筆已經付出去的消費才是 true。儲值（reload）、還信用卡、自己戶口互轉、收到錢、付款失敗、付款前的確認頁、不相干的畫面都是 false。',
        'pay：只能從這些付款方式選一個：' + pays.join('、') + '。看不出來就回空字串。Touch \'n Go 錢包或 GO+ 扣款選 TNG；透過 TnG 但直接扣信用卡的選信用卡。',
        'ref：畫面上的交易單號（Transaction No / Reference），沒有就回空字串。'
      ].join('\n');
      var schema = req.generationConfig.responseSchema;
      schema.properties.isPayment = { type: 'BOOLEAN' };
      schema.properties.pay = { type: 'STRING' };
      schema.properties.ref = { type: 'STRING' };
      schema.required = schema.required.concat(['isPayment', 'pay', 'ref']);
    }
    return req;
  }

  function parseResponse(status, bodyText, categories, today) {
    if (status === 429) return { ok: false, error: '今天的免費額度用完了，請手動填' };
    if (status === 503) return { ok: false, error: 'Gemini 現在太忙（503），請過一會兒再試，或先手動填' };
    if (status !== 200) return { ok: false, error: '讀不到這張圖（Gemini 錯誤 ' + status + '），請手動填' };
    var obj;
    try {
      var json = JSON.parse(bodyText);
      obj = JSON.parse(json.candidates[0].content.parts[0].text);
    } catch (e) {
      return { ok: false, error: '讀不到這張圖，請手動填' };
    }
    var rules = Logic.rulesFor(categories, Number(today.slice(0, 4)));
    var needsCheck = !!obj.needsCheck, reason = obj.checkReason ? String(obj.checkReason) : '';
    var category = String(obj.category || '');
    if (!rules[category] || rules[category].group === 'tax_yearly') { category = 'OTHER'; needsCheck = true; reason = 'AI 不確定類別，請自己選'; }
    var date = /^\d{4}-\d{2}-\d{2}$/.test(String(obj.date || '')) ? obj.date : today;
    if (date !== obj.date) needsCheck = true;
    var amount = Number(obj.amount) > 0 ? Logic.round2(obj.amount) : null;
    if (amount === null) needsCheck = true;
    var draft = { date: date, merchant: String(obj.merchant || '').trim() || '（未填）', amount: amount, category: category, needsCheck: needsCheck, checkReason: reason };
    if (obj.isPayment !== undefined) { draft.isPayment = !!obj.isPayment; draft.pay = String(obj.pay || ''); draft.ref = String(obj.ref || '').trim(); }
    return { ok: true, draft: draft };
  }

  return { DEFAULT_MODEL: DEFAULT_MODEL, endpoint: endpoint, listEndpoint: listEndpoint, pickModel: pickModel,
    buildRequest: buildRequest, parseResponse: parseResponse };
})();
if (typeof module !== 'undefined') module.exports = GeminiCore;
