/* 讀寫 Google Sheet。按表頭名稱對應欄位（Schema.fromRow / toRow）。一次 doPost 內有快取，避免重複讀整張表。 */
function SheetStore_(ss) {
  var cache = {};
  var tz = ss.getSpreadsheetTimeZone();
  var opts = { formatDate: function (d, kind) { return Utilities.formatDate(d, tz, kind === 'month' ? 'yyyy-MM' : 'yyyy-MM-dd'); } };
  function keyOf(o) { return o.id ? 'id:' + o.id : 'name:' + o.name; }
  function isBlank(r) { return r.every(function (c) { return c === '' || c === null; }); }
  function table(kind) {
    if (cache[kind]) return cache[kind];
    var k = Schema.KINDS[kind];
    var sh = ss.getSheetByName(k.tab);
    if (!sh) throw new Error('找不到分頁「' + k.tab + '」，請先在 Apps Script 執行 setup');
    var values = sh.getDataRange().getValues();
    var head = values[0].map(String);
    Schema.headers(kind).forEach(function (h) {
      if (head.indexOf(h) < 0) throw new Error('「' + k.tab + '」分頁找不到欄位「' + h + '」，請把表頭改回來');
    });
    cache[kind] = { sh: sh, head: head, rows: values.slice(1) };
    return cache[kind];
  }
  function indexOfId(t, id) {
    var col = t.head.indexOf('id');
    if (col < 0) return -1;
    for (var i = 0; i < t.rows.length; i++) if (String(t.rows[i][col]) === String(id)) return i;
    return -1;
  }
  return {
    list: function (kind) {
      var t = table(kind);
      return t.rows.filter(function (r) { return !isBlank(r); }).map(function (r) { return Schema.fromRow(kind, r, t.head, opts); });
    },
    upsert: function (kind, obj) {
      var t = table(kind);
      var i = indexOfId(t, obj.id);
      var row = Schema.toRow(kind, obj, t.head, i >= 0 ? t.rows[i] : null);
      if (i >= 0) { t.sh.getRange(i + 2, 1, 1, row.length).setValues([row]); t.rows[i] = row; }
      else { t.sh.appendRow(row); t.rows.push(row); }
      return obj;
    },
    remove: function (kind, id) {
      var t = table(kind);
      var i = indexOfId(t, id);
      if (i < 0) return false;
      t.sh.deleteRow(i + 2);
      t.rows.splice(i, 1);
      return true;
    },
    replaceWhere: function (kind, pred, objs) {
      var t = table(kind);
      var original = {};
      var keep = t.rows.filter(function (r) {
        if (isBlank(r)) return false;
        var o = Schema.fromRow(kind, r, t.head, opts);
        if (pred(o)) { original[keyOf(o)] = r; return false; }
        return true;
      });
      var next = keep.concat(objs.map(function (o) { return Schema.toRow(kind, o, t.head, original[keyOf(o)] || null); }));
      var last = t.sh.getLastRow();
      if (last > 1) t.sh.getRange(2, 1, last - 1, t.head.length).clearContent();
      if (next.length) t.sh.getRange(2, 1, next.length, t.head.length).setValues(next);
      t.rows = next;
    }
  };
}
