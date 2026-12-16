/* 把三個報表整張重寫。報稅總表放今年 + 去年（報稅季節看的是去年）。 */
var ReportsWriter = {
  write: function (ss, data, today) {
    var year = Number(String(today).slice(0, 4));
    var tax = Reports.taxReport(data, year).concat([[]], Reports.taxReport(data, year - 1));
    ReportsWriter.put(ss, Reports.TABS.tax, Reports.pad(tax));
    ReportsWriter.put(ss, Reports.TABS.overview, Reports.overview(data));
    ReportsWriter.put(ss, Reports.TABS.ledger, Reports.ledger(data));
  },
  put: function (ss, name, rows) {
    var sh = ss.getSheetByName(name) || ss.insertSheet(name);
    sh.clearContents();
    if (rows.length && rows[0].length) sh.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  }
};
