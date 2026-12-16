/* 測試用：模擬 Apps Script 的 SpreadsheetApp、DriveApp 等，只實作我們用到的部分。 */
function fakeSheet(name) {
  let data = [];
  const sh = {
    name, hidden: false,
    getName: () => name,
    getDataRange: () => ({ getValues: () => (data.length ? data.map(r => r.slice()) : [['']]) }),
    getLastRow: () => data.length,
    getMaxRows: () => 1000,
    appendRow: row => { data.push(row.slice()); },
    deleteRow: i => { data.splice(i - 1, 1); },
    clearContents: () => { data = []; },
    hideSheet: () => { sh.hidden = true; },
    setFrozenRows: () => {},
    getRange: (row, col, nr = 1, nc = 1) => {
      const range = {
        setValues: vals => {
          for (let r = 0; r < vals.length; r++) {
            while (data.length < row + r) data.push([]);
            const target = data[row - 1 + r];
            for (let c = 0; c < vals[r].length; c++) target[col - 1 + c] = vals[r][c];
          }
          return range;
        },
        clearContent: () => {
          for (let r = row - 1; r < Math.min(data.length, row - 1 + nr); r++) for (let c = col - 1; c < col - 1 + nc; c++) data[r][c] = '';
          return range;
        },
        setNumberFormat: () => range,
        setFontWeight: () => range
      };
      return range;
    },
    _data: () => data,
    _setData: d => { data = d; }
  };
  return sh;
}

function fakeServices(opts = {}) {
  const sheets = [fakeSheet('工作表1')];
  const ss = {
    getId: () => 'sheet-1',
    getSheetByName: n => sheets.find(s => s.name === n) || null,
    insertSheet: n => { const s = fakeSheet(n); sheets.push(s); return s; },
    getSheets: () => sheets.slice(),
    deleteSheet: s => { sheets.splice(sheets.indexOf(s), 1); },
    setSpreadsheetTimeZone: () => {},
    getSpreadsheetTimeZone: () => 'Asia/Kuala_Lumpur'
  };
  const props = {};
  const files = {};
  const triggers = opts.triggers || [];
  const fetches = [];
  let fileN = 0;
  const folder = name => ({
    name,
    getId: () => 'folder-' + name,
    getFoldersByName: () => ({ hasNext: () => false, next: () => null }),
    createFolder: n => folder(n),
    createFile: blob => { fileN += 1; const f = { id: 'file' + fileN, folder: name }; files[f.id] = f; return { getId: () => f.id, getUrl: () => 'https://drive.google.com/file/d/' + f.id }; }
  });
  const ctx = {
    console,
    SpreadsheetApp: { getActiveSpreadsheet: () => ss, openById: () => ss, getUi: () => ({ createMenu: () => ({ addItem() { return this; }, addToUi() {} }) }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => (k in props ? props[k] : null), setProperty: (k, v) => { props[k] = v; } }) },
    DriveApp: {
      createFolder: n => folder(n),
      getFolderById: () => folder('root'),
      getFileById: id => ({ moveTo: f => { files[id].folder = f.name; }, getUrl: () => 'https://drive.google.com/file/d/' + id })
    },
    Utilities: {
      getUuid: () => '12345678-aaaa-bbbb-cccc-1234567890ab',
      formatDate: (d, tz, pattern) => {
        if (Math.abs(d.getTime() - Date.now()) < 60000) return opts.today || '2026-10-15';   // todayStr_()
        const kl = new Date(d.getTime() + 8 * 3600e3).toISOString();                        // 只模擬 Asia/Kuala_Lumpur
        return pattern === 'yyyy-MM' ? kl.slice(0, 7) : kl.slice(0, 10);
      },
      newBlob: (bytes, mime, name) => ({ bytes, mime, name }),
      base64Decode: s => Buffer.from(s, 'base64'),
      sleep: () => {}
    },
    ScriptApp: {
      getProjectTriggers: () => triggers.slice(),
      deleteTrigger: t => { triggers.splice(triggers.indexOf(t), 1); },
      newTrigger: fn => {
        const t = { fn, every: '', getHandlerFunction: () => fn };
        const b = { timeBased() { return b; }, everyDays(n) { t.every = n + 'd'; return b; }, everyHours(n) { t.every = n + 'h'; return b; },
          atHour() { return b; }, create() { triggers.push(t); return t; } };
        return b;
      }
    },
    Logger: { log: () => {} },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: s => ({ setMimeType() { return this; }, getContent: () => s }) },
    UrlFetchApp: {
      fetch: (url, params) => {
        fetches.push(url);
        if (opts.fetch) return opts.fetch(url, params);
        return { getResponseCode: () => opts.geminiStatus || 200, getContentText: () => opts.geminiBody || '{}' };
      }
    }
  };
  return { ctx, ss, props, files, triggers, fetches };
}

module.exports = { fakeServices };
