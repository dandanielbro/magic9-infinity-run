/**
 * 6K 公益路跑報名後台（Google Sheet ＋ Apps Script）
 * 安裝步驟見「後台安裝說明.md」。第一次請先執行 setup()。
 * @OnlyCurrentDoc 只要求存取這一份試算表
 */
const SHEET = '報名資料';
const SETTINGS = '設定';
const EVENT_DATE = '2027-02-20';
const EVENT_NAME = '讓愛無限・讓夢飛行 6K 公益路跑';
const HEADERS = ['報名編號', '報名時間', '狀態', '姓名', '性別', '出生日期', '手機', 'Email', 'T 恤尺寸',
  '緊急聯絡人', '緊急聯絡人電話', '法定代理人', '收件通知信', '確認信', '備註'];
const COL = { id: 0, status: 2, name: 3, birthday: 5, phone: 6, email: 7, receipt: 12, confirm: 13 };
const SIZES = ['兒童 120', '兒童 140', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];

/* ---------- 第一次安裝 ---------- */
function setup() {
  const ss = SpreadsheetApp.getActive();
  ss.setSpreadsheetTimeZone('Asia/Taipei');
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.getRange(1, 1, sh.getMaxRows(), HEADERS.length).setNumberFormat('@');
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold').setBackground('#F3E6F8');
    sh.setFrozenRows(1);
    sh.getRange(2, COL.status + 1, sh.getMaxRows() - 1, 1).setDataValidation(
      SpreadsheetApp.newDataValidation().requireValueInList(['待確認', '已確認', '取消'], true).setAllowInvalid(false).build());
  }
  let st = ss.getSheetByName(SETTINGS);
  if (!st) {
    st = ss.insertSheet(SETTINGS);
    st.getRange(1, 1, 4, 3).setValues([
      ['項目', '值', '說明'],
      ['人數上限', 500, '到達後網站按鈕自動反灰；「取消」不計入人數'],
      ['開放報名', '否', '填「是」才會開放'],
      ['報名截止日', '', '格式 2027-02-10，當天 23:59 截止；可留空']
    ]);
    st.getRange(1, 1, 1, 3).setFontWeight('bold').setBackground('#F3E6F8');
  }
  // 把狀態改成「已確認」時自動寄確認信
  const exists = ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'onStatusEdit');
  if (!exists) ScriptApp.newTrigger('onStatusEdit').forSpreadsheet(ss).onEdit().create();
}

/* ---------- 網站呼叫 ---------- */
function doGet() {
  return json_(Object.assign({ ok: true }, status_()));
}

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.action === 'register') return json_(register_(d));
    if (d.action === 'lookup') return json_(lookup_(d));
    return json_({ ok: false, message: '不支援的操作。' });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, message: '系統忙碌中，請稍後再試。' });
  }
}

function status_() {
  const s = settings_();
  const count = rows_().filter(active_).length;
  const today = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');
  let state = 'open';
  if (s.deadline && today > s.deadline) state = 'closed';
  else if (count >= s.capacity) state = 'full';
  else if (!s.open) state = 'paused';
  return { state: state, count: count, capacity: s.capacity, deadline: s.deadline };
}

function register_(d) {
  if (d.website) return { ok: false, message: '送出失敗，請重新整理後再試。' };
  const v = {};
  ['name', 'gender', 'birthday', 'phone', 'email', 'size', 'emergencyName', 'emergencyPhone', 'guardian']
    .forEach(k => { v[k] = String(d[k] == null ? '' : d[k]).trim().slice(0, 120); });
  const bad = validate_(v, d.consent);
  if (bad) return { ok: false, message: bad };

  let id;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return { ok: false, message: '目前報名人數較多，請稍後再試。' };
  try {
    // 名額一定在鎖定狀態下重新計算，避免同時送出而超收
    const st = status_();
    if (st.state !== 'open') return { ok: false, code: st.state, message: '目前無法報名。' };
    const rows = rows_();
    if (rows.some(r => active_(r) && r[COL.name] === v.name && r[COL.phone] === v.phone && r[COL.birthday] === v.birthday))
      return { ok: false, code: 'duplicate', message: '這位參加者已經報名過了，請用報名編號查詢狀態。' };
    id = newId_(rows);
    const now = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm:ss');
    const row = [id, now, '待確認', v.name, v.gender, v.birthday, v.phone, v.email, v.size,
      v.emergencyName, v.emergencyPhone, v.guardian, '', '', ''];
    const sh = sheet_();
    // 前面加 ' 強制存成文字：保留手機開頭的 0，也避免內容被當成公式執行
    sh.getRange(sh.getLastRow() + 1, 1, 1, row.length).setValues([row.map(x => x === '' ? '' : "'" + x)]);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  const result = mail_(v.email, '已收到你的報名｜' + EVENT_NAME,
    v.name + ' 你好：\n\n我們已收到你的報名。\n\n報名編號：' + id + '\n目前狀態：待確認\n\n主辦單位確認後會再寄信通知你。請保留報名編號，查詢時會用到。\n\n' + EVENT_NAME);
  try { mark_(id, COL.receipt, result); } catch (err) { console.error(err); }
  return { ok: true, id: id };
}

function lookup_(d) {
  const id = String(d.id || '').trim().toUpperCase(), phone = String(d.phone || '').trim();
  const r = id && phone && rows_().find(x => x[COL.id] === id && x[COL.phone] === phone);
  if (!r) return { ok: false, message: '查不到這筆報名，請確認報名編號與手機。' };
  const n = Array.from(r[COL.name]);
  const masked = n.length <= 2 ? n[0] + '○' : n[0] + '○'.repeat(n.length - 2) + n[n.length - 1];
  return { ok: true, id: id, name: masked, status: r[COL.status] };
}

/* ---------- 後台改狀態 → 寄確認信 ---------- */
function onStatusEdit(e) {
  const sh = e.range.getSheet();
  if (sh.getName() !== SHEET) return;
  const c = COL.status + 1;
  if (e.range.getColumn() > c || e.range.getLastColumn() < c) return;
  const lock = LockService.getDocumentLock();
  lock.waitLock(30000);
  try {
    const first = Math.max(2, e.range.getRow()), last = Math.min(e.range.getLastRow(), sh.getLastRow());
    for (let n = first; n <= last; n++) {
      const r = sh.getRange(n, 1, 1, HEADERS.length).getDisplayValues()[0];
      if (!r[COL.id] || r[COL.status] !== '已確認' || r[COL.confirm].indexOf('已寄出') === 0) continue;
      sh.getRange(n, COL.confirm + 1).setValue(mail_(r[COL.email], '報名已確認｜' + EVENT_NAME,
        r[COL.name] + ' 你好：\n\n你的報名已確認。\n\n報名編號：' + r[COL.id] + '\n活動日期：' + EVENT_DATE + '\n\n報到資訊會在活動前另行通知，期待和你一起跑。\n\n' + EVENT_NAME));
    }
  } finally {
    lock.releaseLock();
  }
}

/* ---------- 工具 ---------- */
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function sheet_() { return SpreadsheetApp.getActive().getSheetByName(SHEET); }
function rows_() {
  const sh = sheet_(), n = sh.getLastRow() - 1;
  return n > 0 ? sh.getRange(2, 1, n, HEADERS.length).getDisplayValues() : [];
}
function active_(r) { return !!r[COL.id] && r[COL.status] !== '取消'; }
function settings_() {
  const m = {};
  SpreadsheetApp.getActive().getSheetByName(SETTINGS).getDataRange().getValues().forEach(r => { m[r[0]] = r[1]; });
  let dl = m['報名截止日'];
  dl = dl instanceof Date ? Utilities.formatDate(dl, 'Asia/Taipei', 'yyyy-MM-dd') : String(dl || '').trim();
  if (dl && !/^\d{4}-\d{2}-\d{2}$/.test(dl)) throw new Error('報名截止日格式錯誤：' + dl);
  const cap = Number(m['人數上限']);
  if (!(cap > 0)) throw new Error('人數上限必須是大於 0 的數字');
  return { capacity: cap, open: String(m['開放報名']).trim() === '是', deadline: dl };
}
function newId_(rows) {
  const max = rows.reduce((a, r) => Math.max(a, Number((r[COL.id].match(/^M9-(\d+)-/) || [])[1]) || 0), 0);
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let s = '';
  for (let k = 0; k < 4; k++) s += abc[Math.floor(Math.random() * abc.length)];
  return 'M9-' + ('000' + (max + 1)).slice(-4) + '-' + s;
}
function validate_(v, consent) {
  if (!v.name || v.name.length > 40) return '請填寫姓名。';
  if (['男', '女', '其他'].indexOf(v.gender) < 0) return '請選擇性別。';
  const d = new Date(v.birthday + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.birthday) || isNaN(d) || d.toISOString().slice(0, 10) !== v.birthday || d > new Date() || v.birthday < '1920') return '出生日期不正確。';
  if (!/^09\d{8}$/.test(v.phone)) return '手機請輸入 09 開頭的 10 位數字。';
  if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(v.email)) return 'Email 格式不正確。';
  if (SIZES.indexOf(v.size) < 0) return '請選擇 T 恤尺寸。';
  if (!v.emergencyName || !/^0[\d-]{8,12}$/.test(v.emergencyPhone)) return '請填寫緊急聯絡人與電話。';
  // 日期字串可直接比較：生日加 18 年仍晚於活動日，表示活動當天未滿 18 歲
  const adult = (Number(v.birthday.slice(0, 4)) + 18) + v.birthday.slice(4);
  if (adult > EVENT_DATE && !v.guardian) return '未滿 18 歲請填寫法定代理人姓名。';
  if (consent !== true) return '請先勾選同意事項。';
  return '';
}
function mail_(to, subject, body) {
  try {
    if (MailApp.getRemainingDailyQuota() < 1) return '未寄出：今日寄信額度已用完';
    MailApp.sendEmail(to, subject, body);
    return '已寄出 ' + Utilities.formatDate(new Date(), 'Asia/Taipei', 'MM-dd HH:mm');
  } catch (err) {
    console.error(err);
    return '未寄出：寄送失敗';
  }
}
function mark_(id, col, text) {
  const n = rows_().findIndex(r => r[COL.id] === id);
  if (n >= 0) sheet_().getRange(n + 2, col + 1).setValue(text);
}
