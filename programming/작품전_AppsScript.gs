/**
 * 오류고 프로그래밍부 작품전 — 좋아요·응원 댓글·선착순 선물 이벤트 저장용 Google Apps Script
 *
 * 설치 방법 (VR 보물찾기 결과 수집과 같은 방식입니다)
 * 1. 구글 드라이브에서 새 구글 시트를 만들고 이름을 '프로그래밍부 작품전'으로 바꿉니다.
 * 2. 시트 메뉴 [확장 프로그램] → [Apps Script]를 엽니다.
 * 3. 편집기에 있던 내용을 모두 지우고 이 파일 내용을 그대로 붙여 넣은 뒤 저장합니다.
 * 4. 위쪽 함수 목록에서 setup 을 골라 [실행] → 권한 승인 창이 뜨면 본인 계정으로 허용합니다.
 *    시트에 '좋아요', '이벤트 참여', '댓글', '일별 요약' 탭이 생기면 정상입니다.
 * 5. 오른쪽 위 [배포] → [새 배포] → 유형 선택(톱니바퀴) → [웹 앱]
 *      - 다음 사용자 인증 정보로 실행: 나
 *      - 액세스 권한이 있는 사용자: 모든 사용자
 *    → [배포]를 누르고, 마지막에 나오는 "웹 앱 URL"(https://script.google.com/macros/s/.../exec)을 복사합니다.
 * 6. GitHub의 programming/index.html 에서
 *      const API_URL = '';
 *    의 따옴표 안에 그 주소를 붙여 넣고 저장(Commit changes)합니다.
 *
 * 연결 확인: 웹 앱 주소를 시크릿 창(로그인하지 않은 창)에서 열었을 때 {"ok":true,... 로 시작하는 글자가 보이면 정상입니다.
 *   로그인 화면이 나오면 배포의 '액세스 권한이 있는 사용자'를 '모든 사용자'로 바꿔야 합니다.
 *
 * 시트 보는 법 — 이 시트에는 학생 학번·이름이 들어가니 '공유'하지 말고 선생님만 보세요.
 *   - 이벤트 참여: 날짜별 선착순 순번, 학번, 이름, 참여 시각.
 *                  같은 날 같은 학번이 앞에 이미 있으면 '비고'에 표시됩니다(막지는 않습니다).
 *   - 일별 요약  : 이벤트 날짜마다 팀별 좋아요 수, 좋아요를 누른 기기 수(방문자 수), 이벤트 참여 수, 선착순이 다 찬 시각(DAILY_CAP번째 참여 시각).
 *   - 댓글       : '숨김' 칸을 체크하면 작품전 화면에서 그 댓글이 사라집니다(1분 안에 반영).
 *   - 좋아요     : 누른 시각과 팀이 한 줄씩 쌓입니다.
 * 행사 전에 시험해 본 기록은 각 탭에서 2행부터 아래 줄을 지우면 됩니다(1행 제목은 남겨 두세요).
 * 선물을 전달한 뒤에는 '이벤트 참여' 탭의 학번·이름을 지워 주세요(참여 화면에 그렇게 안내했습니다).
 *
 * 내용을 고친 뒤에는 [배포] → [배포 관리] → 연필 아이콘 → 버전 '새 버전' → [배포]를 눌러야 반영됩니다.
 * 웹 앱 주소는 그대로 유지됩니다.
 */

var TZ = 'Asia/Seoul';
// 시트의 [확장 프로그램]에서 이 스크립트를 만들었다면 비워 두세요.
// script.google.com에서 따로 만들었다면 기록할 구글 시트의 ID(주소의 /d/ 와 /edit 사이)를 넣으세요.
var SHEET_ID = '';

// ★ 선착순 선물 이벤트
// 날짜나 인원을 바꾼 뒤에는 저장하고 setup을 한 번 더 실행하세요. '일별 요약' 탭만 새로 만들고 다른 탭의 기록은 그대로 둡니다.
var EVENT_DAYS = ['2026-12-22', '2026-12-23', '2026-12-24', '2026-12-28', '2026-12-29'];  // 이벤트 날짜(25일 성탄절, 26·27일 주말은 쉼)
var EVENT_START = 8;   // 시작: 오전 8시
var EVENT_END = 13;    // 끝: 오후 1시(13시 정각부터는 참여할 수 없음)
var DAILY_CAP = 30;    // 하루 선착순 인원
// 시험용: true로 바꾸고 새 버전으로 배포하면 오늘을 이벤트 날로 보고 시간과 상관없이 참여할 수 있습니다.
// 작품전 화면의 이벤트 안내에 '[시험 중]'이 붙습니다. 시험이 끝나면 꼭 false로 되돌려 새 버전으로 배포하고 시험 기록을 지우세요.
var TEST_MODE = false;
// 댓글을 선생님이 본 뒤에 보이게 하려면 true: 새 댓글이 '숨김' 체크된 채로 들어오고, 체크를 풀면 화면에 나옵니다.
var REVIEW_COMMENTS = false;

var TEAMS = { 'team-1': '1팀', 'team-2': '2팀', 'team-3': '3팀' };

var L_SHEET = '좋아요', L_HEAD = ['기록 시각', '날짜', '팀', '기기', '확인용'];
var E_SHEET = '이벤트 참여', E_HEAD = ['날짜', '순번', '학번', '이름', '참여 시각', '비고', '기기', '확인용'];
var C_SHEET = '댓글', C_HEAD = ['ID', '기록 시각', '팀', '종류', '이름', '내용', '숨김', '비고', '기기', '삭제키'];
var S_SHEET = '일별 요약';

// ---------------- 공통 ----------------
function book_() {
  if (SHEET_ID) return SpreadsheetApp.openById(SHEET_ID);
  return SpreadsheetApp.getActiveSpreadsheet();
}

function sheet_(name, head) {
  var ss = book_();
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(head);
    sh.getRange(1, 1, 1, head.length).setFontWeight('bold').setBackground('#E3E7DF');
    sh.setFrozenRows(1);
  }
  return sh;
}

// c열 2행부터 마지막 행까지의 값을 글자로
function col_(sh, c) {
  var n = sh.getLastRow() - 1;
  if (n < 1) return [];
  var v = sh.getRange(2, c, n, 1).getValues(), out = [];
  for (var i = 0; i < v.length; i++) out.push(String(v[i][0]));
  return out;
}

// 받은 글자 정리(앞뒤 공백, 줄바꿈 외 제어문자 제거, 길이 제한)
function text_(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').replace(/^\s+|\s+$/g, '').slice(0, max);
}
// 시트에 적을 때 = + - @ 로 시작하면 수식으로 읽히지 않게 글자로 표시
function cell_(s) {
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function fmt_(d, f) { return Utilities.formatDate(d, TZ, f); }

function teamId_(label) {
  for (var t in TEAMS) if (TEAMS[t] === String(label) || t === String(label)) return t;
  return '';
}

// 지금이 이벤트의 어느 때인지: before 시작 전 / wait 오늘 시작 시각 전 / open 진행 중 / done 오늘 끝 / off 쉬는 날 / after 모두 끝
function state_(now) {
  var day = fmt_(now, 'yyyy-MM-dd');
  var min = Number(fmt_(now, 'H')) * 60 + Number(fmt_(now, 'm'));
  var first = EVENT_DAYS[0], last = EVENT_DAYS[EVENT_DAYS.length - 1];
  var s = EVENT_START * 60, e = EVENT_END * 60, p;
  if (TEST_MODE) p = 'open';
  else if (day < first) p = 'before';
  else if (day > last || (day === last && min >= e)) p = 'after';
  else if (EVENT_DAYS.indexOf(day) < 0) p = 'off';
  else if (min < s) p = 'wait';
  else if (min >= e) p = 'done';
  else p = 'open';
  return { day: day, phase: p };
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// ---------------- 읽기: 작품전 화면이 1분마다 부릅니다 ----------------
function doGet(e) {
  var now = new Date(), st = state_(now);
  var cache = CacheService.getScriptCache();
  var hit = cache.get('base'), base = hit ? JSON.parse(hit) : null;
  if (!base || base.day !== st.day) {
    base = build_(st.day);
    try { cache.put('base', JSON.stringify(base), 15); } catch (err) {}
  }
  var phase = st.phase === 'open' && base.count >= DAILY_CAP ? 'full' : st.phase;
  return json_({
    ok: true, now: now.getTime(), today: st.day,
    likes: base.likes, comments: base.comments,
    event: { days: EVENT_DAYS, start: EVENT_START, end: EVENT_END, cap: DAILY_CAP, test: TEST_MODE, phase: phase, count: base.count }
  });
}

// 팀별 좋아요 수, 오늘 이벤트 참여 수, 보이는 댓글 (학번·이름은 보내지 않습니다)
function build_(day) {
  var likes = {}, t, i;
  for (t in TEAMS) likes[t] = 0;
  var lk = col_(sheet_(L_SHEET, L_HEAD), 5);
  for (i = 0; i < lk.length; i++) {
    t = lk[i].split('|')[1];
    if (likes.hasOwnProperty(t)) likes[t]++;
  }
  var ek = col_(sheet_(E_SHEET, E_HEAD), 8), count = 0;
  for (i = 0; i < ek.length; i++) if (ek[i].indexOf(day + '|') === 0) count++;
  var cs = sheet_(C_SHEET, C_HEAD), n = cs.getLastRow() - 1, comments = [];
  if (n > 0) {
    var v = cs.getRange(2, 1, n, 7).getValues();
    for (i = 0; i < v.length; i++) {
      var r = v[i], team = teamId_(r[2]);
      if (!r[0] || !team || r[6] === true || String(r[6]).toUpperCase() === 'TRUE') continue;
      comments.push({
        id: String(r[0]), team: team, kind: String(r[3]) === '소감' ? 'review' : 'cheer',
        name: String(r[4]), text: String(r[5]),
        ts: r[1] instanceof Date ? r[1].getTime() : (Date.parse(r[1]) || 0)
      });
    }
  }
  return { day: day, likes: likes, count: count, comments: comments };
}

// ---------------- 쓰기: 좋아요 · 이벤트 참여 · 댓글 ----------------
function doPost(e) {
  var q;
  try { q = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, reason: 'bad' }); }
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return json_({ ok: false, reason: 'busy' });
  try {
    var out = handle_(q);
    CacheService.getScriptCache().remove('base');
    return json_(out);
  } catch (err) {
    return json_({ ok: false, reason: 'error', message: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

function handle_(q) {
  var now = new Date(), st = state_(now), dev = String(q && q.device || '');
  if (!/^[a-z0-9]{8,40}$/.test(dev)) return { ok: false, reason: 'bad' };
  if (q.a === 'like') return like_(q, dev, now, st);
  if (q.a === 'enter') return enter_(q, dev, now, st);
  if (q.a === 'comment') return comment_(q, dev, now);
  if (q.a === 'remove') return remove_(q);
  return { ok: false, reason: 'bad' };
}

// 좋아요: 한 기기에서 팀마다 하루에 한 번(하루 최대 3팀)
function like_(q, dev, now, st) {
  var team = String(q.team || '');
  if (!TEAMS.hasOwnProperty(team)) return { ok: false, reason: 'bad' };
  var sh = sheet_(L_SHEET, L_HEAD), keys = col_(sh, 5), key = st.day + '|' + team + '|' + dev, count = 0;
  for (var i = 0; i < keys.length; i++) if (keys[i].split('|')[1] === team) count++;
  if (keys.indexOf(key) >= 0) return { ok: true, already: true, team: team, count: count, day: st.day };
  sh.appendRow([now, st.day, TEAMS[team], dev, key]);
  return { ok: true, team: team, count: count + 1, day: st.day };
}

// 선착순 참여: 이벤트 시간에, 오늘 좋아요를 누른 기기만, 기기마다 하루 한 번
function enter_(q, dev, now, st) {
  var sid = String(q.sid || '').replace(/\s/g, ''), name = text_(q.name, 20);
  if (!/^\d{4,6}$/.test(sid) || !name) return { ok: false, reason: 'bad' };
  if (st.phase !== 'open') return { ok: false, reason: 'closed', phase: st.phase };
  var lk = col_(sheet_(L_SHEET, L_HEAD), 5), liked = false;
  for (var t in TEAMS) if (lk.indexOf(st.day + '|' + t + '|' + dev) >= 0) liked = true;
  if (!liked) return { ok: false, reason: 'nolike' };

  var sh = sheet_(E_SHEET, E_HEAD), n = sh.getLastRow() - 1;
  var rows = n > 0 ? sh.getRange(2, 1, n, 8).getValues() : [];
  var count = 0, mine = 0, dup = false;
  for (var i = 0; i < rows.length; i++) {
    var k = String(rows[i][7]);
    if (k.indexOf(st.day + '|') !== 0) continue;
    count++;
    if (k === st.day + '|' + dev) mine = Number(rows[i][1]) || count;
    if (String(rows[i][2]) === sid) dup = true;
  }
  if (mine) return { ok: false, reason: 'twice', order: mine, cap: DAILY_CAP };
  if (count >= DAILY_CAP) return { ok: false, reason: 'full', cap: DAILY_CAP };

  var order = count + 1, note = [];
  if (dup) note.push('같은 날 같은 학번이 앞에 있음');
  if (TEST_MODE) note.push('시험');
  sh.appendRow([st.day, order, sid, cell_(name), fmt_(now, 'HH:mm:ss'), note.join(', '), dev, st.day + '|' + dev]);
  return { ok: true, order: order, cap: DAILY_CAP, left: DAILY_CAP - order };
}

// 응원·소감 댓글
function comment_(q, dev, now) {
  var team = String(q.team || ''), kind = q.kind === 'review' ? '소감' : '응원';
  var name = text_(q.name, 12), body = text_(q.text, 200);
  if (!TEAMS.hasOwnProperty(team) || !name || !body) return { ok: false, reason: 'bad' };
  var sh = sheet_(C_SHEET, C_HEAD), ids = col_(sh, 1);
  // ID·삭제키 앞에 글자를 붙여 시트가 숫자로 바꾸지 않게 합니다
  var id = 'c' + (/^[a-z0-9]{6,24}$/.test(String(q.cid || '')) ? String(q.cid) : Utilities.getUuid().replace(/-/g, '').slice(0, 12));
  var at = ids.indexOf(id);
  if (at >= 0) {  // 같은 댓글을 두 번 보낸 경우(연결이 끊겨 다시 보낸 경우 등)
    var r = sh.getRange(at + 2, 1, 1, 10).getValues()[0];
    if (String(r[8]) !== dev) return { ok: false, reason: 'bad' };
    return { ok: true, key: String(r[9]), comment: { id: id, team: team, kind: q.kind === 'review' ? 'review' : 'cheer', name: String(r[4]), text: String(r[5]), ts: r[1] instanceof Date ? r[1].getTime() : now.getTime(), hidden: r[6] === true } };
  }
  var key = 'k' + Utilities.getUuid().replace(/-/g, '');
  sh.appendRow([id, now, TEAMS[team], kind, cell_(name), cell_(body), REVIEW_COMMENTS, '', dev, key]);
  sh.getRange(sh.getLastRow(), 7).setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build());
  return { ok: true, key: key, comment: { id: id, team: team, kind: q.kind === 'review' ? 'review' : 'cheer', name: name, text: body, ts: now.getTime(), hidden: REVIEW_COMMENTS } };
}

// 작성자가 자기 댓글 지우기: 줄을 없애지 않고 '숨김' 체크 + 비고에 남깁니다
function remove_(q) {
  var id = String(q.id || ''), key = String(q.key || '');
  if (!id || !key) return { ok: false, reason: 'bad' };
  var sh = sheet_(C_SHEET, C_HEAD), at = col_(sh, 1).indexOf(id);
  if (at < 0) return { ok: true };
  var row = at + 2;
  if (String(sh.getRange(row, 10).getValue()) !== key) return { ok: false, reason: 'denied' };
  sh.getRange(row, 7, 1, 2).setValues([[true, '작성자가 삭제']]);
  return { ok: true };
}

// ---------------- 처음 한 번 실행: 탭과 요약표 만들기 ----------------
function setup() {
  var ss = book_();
  try { ss.setSpreadsheetTimeZone(TZ); } catch (err) {}
  var l = sheet_(L_SHEET, L_HEAD), e = sheet_(E_SHEET, E_HEAD), c = sheet_(C_SHEET, C_HEAD);
  l.getRange('B:B').setNumberFormat('@');
  e.getRange('A:A').setNumberFormat('@');
  e.getRange('C:C').setNumberFormat('@');
  e.getRange('E:E').setNumberFormat('@');
  l.setColumnWidth(1, 150); l.setColumnWidth(4, 160); l.setColumnWidth(5, 260);
  e.setColumnWidth(5, 90); e.setColumnWidth(6, 200); e.setColumnWidth(7, 160); e.setColumnWidth(8, 260);
  c.setColumnWidth(6, 360); c.setColumnWidth(10, 220);
  if (c.getMaxRows() > 1) c.getRange(2, 7, c.getMaxRows() - 1, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build());
  summary_(ss);
  CacheService.getScriptCache().remove('base');
  return '준비 완료';
}

// 일별 요약: 수식이라 기록이 쌓이면 저절로 바뀝니다
function summary_(ss) {
  var sh = ss.getSheetByName(S_SHEET) || ss.insertSheet(S_SHEET);
  sh.clear();
  var head = ['날짜', '1팀 좋아요', '2팀 좋아요', '3팀 좋아요', '좋아요 합계', '좋아요 누른 기기 수', '이벤트 참여', DAILY_CAP + '번째 참여 시각'];
  sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#E3E7DF');
  sh.setFrozenRows(1);
  var L = "'" + L_SHEET + "'", E = "'" + E_SHEET + "'", rows = [];
  for (var i = 0; i < EVENT_DAYS.length; i++) {
    var d = EVENT_DAYS[i], r = i + 2;
    rows.push([
      d,
      '=COUNTIF(' + L + '!E:E,"' + d + '|team-1|*")',
      '=COUNTIF(' + L + '!E:E,"' + d + '|team-2|*")',
      '=COUNTIF(' + L + '!E:E,"' + d + '|team-3|*")',
      '=SUM(B' + r + ':D' + r + ')',
      '=IFERROR(COUNTUNIQUEIFS(' + L + '!D:D,' + L + '!E:E,"' + d + '|*"),0)',
      '=COUNTIF(' + E + '!H:H,"' + d + '|*")',
      '=IFERROR(INDEX(FILTER(' + E + '!E:E,LEFT(' + E + '!H:H,10)="' + d + '",' + E + '!B:B=' + DAILY_CAP + '),1),"")'
    ]);
  }
  var t = EVENT_DAYS.length + 2;
  rows.push([
    '전체 기간',
    '=COUNTIF(' + L + '!E:E,"*|team-1|*")',
    '=COUNTIF(' + L + '!E:E,"*|team-2|*")',
    '=COUNTIF(' + L + '!E:E,"*|team-3|*")',
    '=SUM(B' + t + ':D' + t + ')',
    '=IFERROR(COUNTUNIQUE(' + L + '!D2:D),0)',
    '=COUNTIF(' + E + '!H:H,"*|*")',
    ''
  ]);
  sh.getRange(2, 1, rows.length, 1).setNumberFormat('@');
  sh.getRange(2, 1, rows.length, head.length).setValues(rows);
  sh.getRange(t, 1, 1, head.length).setFontWeight('bold');
  sh.setColumnWidth(1, 110); sh.setColumnWidth(6, 150); sh.setColumnWidth(8, 140);
}
