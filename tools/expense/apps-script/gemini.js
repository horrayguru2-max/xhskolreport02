/* 呼叫 Gemini API。key 只放在 Script Properties。
   模型被 Google 停用時（404），自己去問 ListModels 有哪些能用，換一個重試，並記在 GEMINI_MODEL。 */
function GeminiClient_(props) {
  function once(model, key, body) {
    return UrlFetchApp.fetch(GeminiCore.endpoint(model), {
      method: 'post', contentType: 'application/json', headers: { 'x-goog-api-key': key },
      payload: body, muteHttpExceptions: true
    });
  }
  /* 503（Google 太忙）/ 500：等 1.5 秒、3 秒再試，最多 3 次 */
  function call(model, key, body) {
    var res = once(model, key, body);
    for (var i = 1; i <= 2 && (res.getResponseCode() === 503 || res.getResponseCode() === 500); i++) {
      Utilities.sleep(1500 * i);
      res = once(model, key, body);
    }
    return res;
  }
  return {
    read: function (base64, mime, categories, today, pays) {
      var key = props.getProperty('GEMINI_API_KEY');
      if (!key) return { ok: false, error: '還沒設定 Gemini key（Sheet 上方選單：記帳 App › 設定 Gemini key），這次請手動填' };
      var model = props.getProperty('GEMINI_MODEL') || GeminiCore.DEFAULT_MODEL;
      var reqObj = GeminiCore.buildRequest(base64, mime, categories, today, pays);
      /* 讀收據不需要「思考」，關掉可以快好幾秒；如果這個模型不接受就用原本的再試一次 */
      var plain = JSON.stringify(reqObj);
      reqObj.generationConfig.thinkingConfig = { thinkingBudget: 0 };
      var body = JSON.stringify(reqObj);
      var res = call(model, key, body);
      if (res.getResponseCode() === 400 && /think/i.test(res.getContentText())) { body = plain; res = call(model, key, body); }
      if (res.getResponseCode() === 404) {
        var list = UrlFetchApp.fetch(GeminiCore.listEndpoint(), { headers: { 'x-goog-api-key': key }, muteHttpExceptions: true });
        var next = list.getResponseCode() === 200 ? GeminiCore.pickModel(list.getContentText()) : null;
        if (next && next !== model) {
          props.setProperty('GEMINI_MODEL', next);
          res = call(next, key, body);
        }
      }
      return GeminiCore.parseResponse(res.getResponseCode(), res.getContentText(), categories, today);
    }
  };
}
