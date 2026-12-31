/* 만다라트 앱과 이 구글 시트를 이어 주는 코드.
   앱은 아래 네 종류의 탭만 읽고, 체크칸(TRUE/FALSE)에만 쓸 수 있다. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('만다라트 앱').addItem('연결 주소 보기', 'showLink').addToUi();
}
function key_() {
  var p = PropertiesService.getScriptProperties(), k = p.getProperty('KEY');
  if (!k) { k = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''); p.setProperty('KEY', k); }
  return k;
}
function showLink() {
  var u = ScriptApp.getService().getUrl();
  var ui = SpreadsheetApp.getUi();
  if (!u) { ui.alert('아직 배포 전이에요. Apps Script 화면에서 배포 > 새 배포 > 웹 앱을 먼저 해 주세요.'); return; }
  u = u.replace(/\/dev$/, '/exec') + '?k=' + key_();
  var h = HtmlService.createHtmlOutput('<p style="font:15px sans-serif">아래 주소를 모두 복사해 앱에 붙여 넣으세요. 다른 사람에게는 보내지 마세요.</p><textarea readonly onclick="this.select()" style="width:100%;height:120px;font-size:14px">' + u + '</textarea>').setWidth(460).setHeight(230);
  ui.showModalDialog(h, '연결 주소');
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return out_({ ok: false, error: 'post' }); }
function doPost(e) {
  try {
    var q = JSON.parse(e.postData.contents);
    if (String(q.key) !== key_()) return out_({ ok: false, error: 'key' });
    var m = /^((?:[1-9]|1[0-2])월|체크리스트|만다라트|리스트)!([A-Z]{1,2}\d{1,3})(?::([A-Z]{1,2}\d{1,3}))?$/.exec(String(q.range));
    if (!m) return out_({ ok: false, error: 'range' });
    var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(m[1]);
    if (!sh) return out_({ ok: false, error: 'range' });
    if (q.op === 'get') {
      var a = pos_(m[2]), b = pos_(m[3] || m[2]);
      var r2 = Math.min(b[0], sh.getMaxRows()), c2 = Math.min(b[1], sh.getMaxColumns());
      return out_({ ok: true, values: sh.getRange(a[0], a[1], r2 - a[0] + 1, c2 - a[1] + 1).getDisplayValues() });
    }
    if (q.op === 'set') {
      if (m[1] === '만다라트' || m[1] === '리스트') return out_({ ok: false, error: 'range' });
      var lock = LockService.getScriptLock(); lock.waitLock(10000);
      try {
        var rg = sh.getRange(m[2] + (m[3] ? ':' + m[3] : '')), old = rg.getValues(), f = rg.getFormulas();
        var same = q.values.length === old.length && old.every(function (r, i) {
          return r.length === 1 && q.values[i].length === 1 && typeof r[0] === 'boolean' && typeof q.values[i][0] === 'boolean' && !f[i][0];
        });
        if (!same) return out_({ ok: false, error: 'cell' });
        rg.setValues(q.values); SpreadsheetApp.flush();
      } finally { lock.releaseLock(); }
      return out_({ ok: true });
    }
    return out_({ ok: false, error: 'op' });
  } catch (x) { return out_({ ok: false, error: 'server' }); }
}
function pos_(a) {
  var m = /^([A-Z]+)(\d+)$/.exec(a), c = 0;
  for (var i = 0; i < m[1].length; i++) c = c * 26 + m[1].charCodeAt(i) - 64;
  return [Number(m[2]), c];
}
