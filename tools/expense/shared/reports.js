/* 三個自動產生的報表分頁。全部是純函式，回傳二維陣列；ReportsWriter（Apps Script）負責寫進 Sheet。 */
if (typeof Logic === 'undefined' && typeof require !== 'undefined') { var Logic = require('./logic.js'); }
var Reports = (function () {
  var TABS = { tax: '報稅總表', overview: '總覽', ledger: '戶口流水' };
  var AUTO = '這一頁由 App 自動產生，改了會被蓋掉。要改數字，請改「每日記帳 / 收入 / 轉帳 / 戶口調整 / 月頭盤點」。';

  function pad(rows) {
    var w = rows.reduce(function (m, r) { return Math.max(m, r.length); }, 0);
    return rows.map(function (r) { var c = r.slice(); while (c.length < w) c.push(''); return c; });
  }

  function taxReport(data, year) {
    var rows = [
      ['報稅總表 ' + year + '（YA' + year + '，' + (year + 1) + ' 年報稅）'],
      ['⚠️ 僅供整理，報稅前請自行確認。「需確認」的帳請自己再看一次。'],
      [AUTO],
      [],
      ['🧑 個人扣稅 relief', '上限', '已用', '剩下', '筆數', '需確認']
    ];
    Logic.taxProgress(data, year).forEach(function (p) { rows.push([p.name, p.cap, p.used, p.left, p.count, p.needsCheck]); });
    rows.push([]);
    rows.push(['💼 Freelance 生意開銷（Form B，直接從收入扣，沒有上限）', '合計', '', '', '筆數', '']);
    var biz = Logic.bizTotals(data, year);
    biz.forEach(function (b) { rows.push([b.name, b.total, '', '', b.count, '']); });
    rows.push(['生意開銷合計', Logic.sumBy(biz, function (b) { return b.total; }), '', '', '', '']);
    rows.push([]);
    rows.push(['📋 年底一次填（不用每筆記帳）', '上限', '說明']);
    var rules = Logic.rulesFor(data.categories, year);
    Object.keys(rules).map(function (k) { return rules[k]; }).filter(function (c) { return c.group === 'tax_yearly'; }).forEach(function (c) {
      rows.push([c.name, c.cap, [c.include, c.note].filter(Boolean).join('；')]);
    });
    return pad(rows);
  }

  function monthsWithData(data) {
    var set = {};
    ['entries', 'incomes', 'transfers', 'adjusts'].forEach(function (k) { data[k].forEach(function (r) { set[Logic.monthOf(r.date)] = 1; }); });
    data.stocktakes.forEach(function (s) { set[s.month] = 1; });
    return Object.keys(set).filter(Boolean).sort().reverse();
  }

  function overview(data) {
    var rows = [[AUTO], ['「差額」= 收入 − 花費 跟 資產變化 差多少。差很多代表可能有帳漏記了（還信用卡、充 TNG 沒記也會造成差額）。'], [],
      ['月份', '收入', '花費（不含 claim）', '生意收入', '生意花費', '我全部的錢（月頭盤點）', '下個月頭 − 這個月頭', '收入 − 花費', '差額（可能漏記）', '校正合計']];
    var months = monthsWithData(data);
    months.forEach(function (m) {
      var inc = Logic.monthIncome(data, m, 'all'), spend = Logic.monthSpend(data, m, 'all');
      var assets = Logic.stocktakeTotal(data, m, 'all');
      var nm = Logic.nextMonth(m);
      var hasNext = data.stocktakes.some(function (s) { return s.month === nm; });
      var change = hasNext ? Logic.round2(Logic.stocktakeTotal(data, nm, 'all') - assets) : '';
      var net = Logic.round2(inc - spend);
      var adj = Logic.sumBy(data.adjusts.filter(function (a) { return Logic.monthOf(a.date) === m; }), function (a) { return a.diff; });
      rows.push([m, inc, spend, Logic.monthIncome(data, m, 'biz'), Logic.monthSpend(data, m, 'biz'), assets, change, net,
        hasNext ? Logic.round2(Math.abs(net - change)) : '', adj]);
    });
    return pad(rows);
  }

  function ledger(data) {
    var rows = [[AUTO], [], ['戶口', '日期', '內容', '存入', '支出', '餘額', '備註']];
    var accounts = data.accounts.slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    accounts.forEach(function (acc, idx) {
      var events = Logic.movements(data, acc.name, null, null).map(function (m) { return { date: m.date, move: m }; });
      data.stocktakes.filter(function (s) { return s.account === acc.name; }).forEach(function (s) {
        events.push({ date: s.month + '-01', stock: s });
      });
      // 盤點排在同一天其他進出的前面
      events.sort(function (a, b) {
        if (a.date !== b.date) return a.date < b.date ? -1 : 1;
        return (a.stock ? 0 : 1) - (b.stock ? 0 : 1);
      });
      if (!events.length) return;
      var run = 0, started = false;
      events.forEach(function (ev) {
        if (ev.stock) {
          var real = Logic.round2(ev.stock.balance), diff = Logic.round2(real - run);
          var note = started ? 'App 算 ' + run.toFixed(2) + '，' + (diff === 0 ? '對得上' : '差 ' + diff.toFixed(2)) : '';
          rows.push([acc.name, ev.date, '📋 月頭盤點（真實餘額）', '', '', real, note]);
          run = real;
        } else {
          var a = ev.move.amount;
          run = Logic.round2(run + a);
          rows.push([acc.name, ev.date, ev.move.label, a > 0 ? a : '', a < 0 ? -a : '', run, ev.move.sub]);
        }
        started = true;
      });
      if (idx < accounts.length - 1) rows.push([]);
    });
    return pad(rows);
  }

  return { TABS: TABS, pad: pad, taxReport: taxReport, overview: overview, ledger: ledger };
})();
if (typeof module !== 'undefined') module.exports = Reports;
