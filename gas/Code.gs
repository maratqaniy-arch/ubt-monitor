/**
 * ҰБТ MONITOR 2027 — сервер бөлігі (Google Apps Script)
 * «Сайын Шапағатов атындағы жалпы білім беретін мектеп» КММ
 *
 * Деректер осы скриптке байланған Google кестесінде сақталады.
 * Кестедегі деректерді қолмен өзгертпеңіз — барлық өзгерісті сайт арқылы енгізіңіз.
 * Ешбір дерек өшірілмейді: «өшіру» әрекеттерінің бәрі архивке жібереді.
 */

const SCHOOL_NAME = '«Сайын Шапағатов атындағы жалпы білім беретін мектеп» КММ';
// SPREADSHEET_ID тұрақтысы Config.gs файлында
const SESSION_SECONDS = 6 * 60 * 60;
const TZ = 'Asia/Almaty';

// Міндетті пәндер және бейіндік пәндер
const SUBJECTS = {
  H: { name: 'Қазақстан тарихы', short: 'Қ/тарих', max: 20, thr: 5, mand: true },
  R: { name: 'Оқу сауаттылығы', short: 'О/сау', max: 10, thr: 3, mand: true },
  M: { name: 'Математикалық сауаттылық', short: 'М/сау', max: 10, thr: 3, mand: true },
  MAT: { name: 'Математика', max: 50, thr: 5 }, FIZ: { name: 'Физика', max: 50, thr: 5 },
  HIM: { name: 'Химия', max: 50, thr: 5 }, BIO: { name: 'Биология', max: 50, thr: 5 },
  GEO: { name: 'География', max: 50, thr: 5 }, DT: { name: 'Дүниежүзі тарихы', max: 50, thr: 5 },
  KN: { name: 'Құқық негіздері', max: 50, thr: 5 }, KT: { name: 'Қазақ тілі', max: 50, thr: 5 },
  KA: { name: 'Қазақ әдебиеті', max: 50, thr: 5 }, RT: { name: 'Орыс тілі', max: 50, thr: 5 },
  RA: { name: 'Орыс әдебиеті', max: 50, thr: 5 }, SHT: { name: 'Шетел тілі', max: 50, thr: 5 },
  INF: { name: 'Информатика', max: 50, thr: 5 },
};
const TOTAL_THR = 50;

const ROLES = {
  director: 'Директор (бас әкімші)', deputy: 'Оқу ісінің орынбасары', specialist: 'Кәсіби бағдар беруші',
  class_teacher: 'Сынып жетекшісі', subject_teacher: 'Пән мұғалімі', student: 'Оқушы', parent: 'Ата-ана',
};
const STAFF = ['director', 'deputy', 'specialist', 'class_teacher', 'subject_teacher'];
const SEE_ALL = ['director', 'deputy', 'specialist'];

const SCHEMA = {
  settings: { cols: ['key', 'value'], num: [] },
  users: { cols: ['id', 'login', 'pass', 'name', 'role', 'class_id', 'student_id', 'active', 'must_change', 'created_at', 'created_by'], num: ['id', 'class_id', 'student_id', 'active', 'must_change'] },
  classes: { cols: ['id', 'name', 'sort', 'confirmed'], num: ['id', 'sort'] },
  students: { cols: ['id', 'name', 'class_id', 'status', 'grad_year', 'no_ubt', 'creative', 'p1', 'p2', 'goal', 'specs', 'badge', 'parent_name', 'created_at'], num: ['id', 'class_id', 'no_ubt', 'creative', 'goal'] },
  tests: { cols: ['id', 'name', 'date', 'year', 'status', 'created_by', 'created_at'], num: ['id', 'created_by'] },
  results: { cols: ['id', 'test_id', 'student_id', 'class_id', 'creative', 'p1', 'p2', 'h', 'r', 'm', 's1', 's2', 'absent', 'by', 'at'], num: ['id', 'test_id', 'student_id', 'class_id', 'creative', 'h', 'r', 'm', 's1', 's2', 'absent', 'by'] },
  teachers: { cols: ['id', 'class_id', 'subject', 'name', 'active'], num: ['id', 'class_id', 'active'] },
  schedule: { cols: ['id', 'class_id', 'days', 'time', 'subject', 'teachers', 'room', 'sort'], num: ['id', 'class_id', 'sort'] },
  log: { cols: ['id', 'at', 'user_id', 'user_name', 'action', 'details'], num: ['id', 'user_id'] },
  tgroups: { cols: ['id', 'teacher_id', 'student_id', 'updated_at'], num: ['id', 'teacher_id', 'student_id'] },
  attend: { cols: ['id', 'date', 'k', 'class_id', 'student_id', 'present', 'teacher', 'at'], num: ['id', 'class_id', 'student_id', 'present'] },
  plans: { cols: ['id', 'teacher', 'subject', 'title', 'period', 'files', 'mime', 'active', 'created_at', 'created_by'], num: ['id', 'active', 'created_by'] },
  news: { cols: ['id', 'type', 'title', 'body', 'date', 'photos', 'source', 'source_url', 'active', 'created_at', 'created_by', 'updated_at'], num: ['id', 'active', 'created_by'] },
};

const S = {};
const DIRTY = {};
let ME = null;

class ApiError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const fail = (status, msg) => { throw new ApiError(status, msg); };
const now = () => Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss');
const kk = (a, b) => String(a).localeCompare(String(b), 'kk');

// ---------- Кесте ----------
function ss_() {
  const id = PropertiesService.getScriptProperties().getProperty('SS_ID') || SPREADSHEET_ID;
  return SpreadsheetApp.openById(id);
}
function sheet_(name) {
  const ss = ss_();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, SCHEMA[name].cols.length).setNumberFormat('@').setValues([SCHEMA[name].cols]);
    sh.setFrozenRows(1);
  }
  return sh;
}
// ---------- Кэш (оқу жылдамдығы үшін) ----------
// Оқу сұраулары деректерді кэштен алады; жазу сұраулары әрқашан кестенің өзінен оқиды,
// сондықтан кестеге қолмен енгізілген түзету ешқашан үстінен жазылып кетпейді.
const CACHE_TTL = 900;       // 15 минут
const CACHE_CHUNK = 40000;   // бір бөлік (кирилл таңбалары 2 байт, шегі 100 КБ)
function cacheGet_(name) {
  try {
    const c = CacheService.getScriptCache();
    const n = Number(c.get('tbl_' + name));
    if (!n) return null;
    const keys = []; for (let i = 0; i < n; i++) keys.push('tbl_' + name + '_' + i);
    const got = c.getAll(keys);
    let str = '';
    for (const k of keys) { if (got[k] == null) return null; str += got[k]; }
    return JSON.parse(str);
  } catch (e) { return null; }
}
function cachePut_(name, rows) {
  try {
    const str = JSON.stringify(rows);
    if (str.length > CACHE_CHUNK * 60) return;
    const c = CacheService.getScriptCache();
    const obj = {}; let n = 0;
    for (let i = 0; i < str.length; i += CACHE_CHUNK) obj['tbl_' + name + '_' + (n++)] = str.slice(i, i + CACHE_CHUNK);
    c.putAll(obj, CACHE_TTL);
    c.put('tbl_' + name, String(n), CACHE_TTL);
  } catch (e) { /* кэш міндетті емес */ }
}
function readSheet_(name) {
  const values = sheet_(name).getDataRange().getValues();
  const head = (values[0] || []).map(String);
  const { cols, num } = SCHEMA[name];
  return values.slice(1).filter((r) => r.some((c) => c !== '' && c != null)).map((r) => {
    const o = {};
    cols.forEach((c) => {
      const i = head.indexOf(c);
      let v = i >= 0 ? r[i] : '';
      if (v instanceof Date) v = Utilities.formatDate(v, TZ, 'yyyy-MM-dd');
      if (v === '' || v == null) v = null;
      else if (num.includes(c)) { const n = Number(v); v = Number.isNaN(n) ? null : n; }
      else v = String(v);
      o[c] = v;
    });
    return o;
  });
}
// useCache=true — тек оқу үшін; log парағы қажет болғанда ғана оқылады
function load_(useCache, withLog) {
  for (const name of Object.keys(SCHEMA)) {
    DIRTY[name] = false;
    if (name === 'log' && useCache && !withLog) { S.log = null; continue; }
    let rows = useCache ? cacheGet_(name) : null;
    if (!rows) { rows = readSheet_(name); cachePut_(name, rows); }
    S[name] = rows;
  }
}
function ensureLog_() { if (!S.log) S.log = readSheet_('log'); }
function flush_() {
  let any = false;
  for (const name of Object.keys(SCHEMA)) {
    if (!DIRTY[name]) continue;
    any = true;
    const sh = sheet_(name);
    const cols = SCHEMA[name].cols;
    const rows = [cols].concat(S[name].map((o) => cols.map((c) => (o[c] == null ? '' : String(o[c])))));
    sh.clearContents();
    sh.getRange(1, 1, rows.length, cols.length).setNumberFormat('@').setValues(rows);
    DIRTY[name] = false;
    cachePut_(name, S[name]);
  }
  if (any) { SpreadsheetApp.flush(); CacheService.getScriptCache().remove('public_v1'); }
}
let NEXT_ID = 0;
function newId_() {
  if (!NEXT_ID) {
    let m = 100;
    for (const name of Object.keys(SCHEMA)) for (const o of (S[name] || [])) if (typeof o.id === 'number' && o.id > m) m = o.id;
    NEXT_ID = m;
  }
  return ++NEXT_ID;
}
function put_(col, obj) {
  const clean = {};
  SCHEMA[col].cols.forEach((c) => { clean[c] = obj[c] === undefined ? null : obj[c]; });
  if (clean.id == null && col !== 'settings') clean.id = newId_();
  const key = col === 'settings' ? 'key' : 'id';
  const i = S[col].findIndex((x) => String(x[key]) === String(clean[key]));
  if (i >= 0) S[col][i] = clean; else S[col].push(clean);
  DIRTY[col] = true;
  return clean;
}
function setting_(k, def) { const s = S.settings.find((x) => x.key === k); return s ? s.value : def; }
function log_(action, details) {
  put_('log', { at: now(), user_id: ME ? ME.id : null, user_name: ME ? ME.name : 'жүйе', action, details: String(details || '').slice(0, 500) });
}

// ---------- Құпиясөз, логин ----------
function hash_(password, saltHex) {
  const salt = saltHex || Utilities.getUuid().replace(/-/g, '');
  let h = salt + '|' + password;
  for (let i = 0; i < 200; i++) {
    h = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, h, Utilities.Charset.UTF_8)
      .map((b) => ((b + 256) % 256).toString(16).padStart(2, '0')).join('');
  }
  return 'sha256$' + salt + '$' + h;
}
function verify_(password, stored) {
  const p = String(stored || '').split('$');
  return p.length === 3 && hash_(String(password), p[1]) === stored;
}
function genPassword_() {
  const a = 'abcdefghjkmnpqrstuvwxyz23456789';
  let s = '';
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid());
  for (let i = 0; i < 8; i++) s += a[((bytes[i] + 256) % 256) % a.length];
  return s;
}
const TR = { а: 'a', ә: 'a', б: 'b', в: 'v', г: 'g', ғ: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'i', к: 'k', қ: 'q', л: 'l', м: 'm', н: 'n', ң: 'n', о: 'o', ө: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ұ: 'u', ү: 'u', ф: 'f', х: 'h', һ: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'y', і: 'i', ь: '', э: 'e', ю: 'iu', я: 'ia' };
function translit_(s) {
  return String(s || '').toLowerCase().split('').map((ch) => (TR[ch] !== undefined ? TR[ch] : (/[a-z0-9]/.test(ch) ? ch : ' '))).join('')
    .trim().split(/\s+/).filter(Boolean);
}
function makeLogin_(name, suffix) {
  const w = translit_(name);
  let base = (w.slice(0, 2).join('.') || 'user') + (suffix || '');
  let login = base, i = 2;
  while (S.users.some((u) => u.login === login)) login = base + i++;
  return login;
}
function publicUser_(u) {
  const c = u.class_id ? S.classes.find((x) => x.id === u.class_id) : null;
  return { id: u.id, login: u.login, name: u.name, role: u.role, role_name: ROLES[u.role], class_id: u.class_id,
    class_name: c ? c.name : null, student_id: u.student_id, active: !!u.active, must_change: !!u.must_change, created_at: u.created_at };
}

// ---------- Кіру нүктелері ----------
function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true, app: 'ҰБТ MONITOR 2027', school: SCHOOL_NAME }))
    .setMimeType(ContentService.MimeType.JSON);
}
function doPost(e) {
  let out;
  try {
    const req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    out = rpc(req.token || null, String(req.action || ''), req.data || {});
  } catch (err) {
    out = JSON.stringify({ ok: false, status: 400, error: 'Сұрау қате' });
  }
  return ContentService.createTextOutput(out).setMimeType(ContentService.MimeType.JSON);
}

const PUBLIC = ['public', 'login', 'newsList', 'newsGet'];
const READ = ['public', 'login', 'me', 'bootstrap', 'logout', 'newsList', 'newsGet'];

function rpc(token, action, data) {
  let lock = null;
  try {
    const fn = ACTIONS[action];
    if (!fn) fail(404, 'Белгісіз әрекет');
    if (action === 'public') {
      const c = CacheService.getScriptCache().get('public_v1');
      if (c) return c;
    }
    if (!READ.includes(action)) {
      lock = LockService.getScriptLock();
      if (!lock.tryLock(25000)) fail(503, 'Жүйе бос емес, біраздан соң қайталаңыз');
    }
    load_(READ.includes(action), false);
    ME = null;
    if (token) {
      const uid = CacheService.getScriptCache().get('sess_' + token);
      const u = uid ? S.users.find((x) => x.id === Number(uid) && x.active) : null;
      if (u) ME = u;
    }
    if (!PUBLIC.includes(action) && !ME) fail(401, 'Жүйеге қайта кіріңіз');
    if (ME && ME.must_change && !['me', 'logout', 'changePassword', 'bootstrap', 'public'].includes(action)) fail(403, 'Алдымен құпиясөзді ауыстырыңыз');
    const res = fn(data || {}, token);
    flush_();
    const out = JSON.stringify({ ok: true, data: res === undefined ? null : res });
    if (action === 'public') CacheService.getScriptCache().put('public_v1', out, 300);
    return out;
  } catch (e) {
    const status = e instanceof ApiError ? e.status : 500;
    if (!(e instanceof ApiError)) console.error(e && e.stack || e);
    return JSON.stringify({ ok: false, status, error: e instanceof ApiError ? e.message : 'Сервер қатесі: ' + (e && e.message || e) });
  } finally {
    if (lock) lock.releaseLock();
  }
}

// ---------- Көмекшілер ----------
const year_ = () => setting_('year', '2026-2027');
const cls_ = (id) => S.classes.find((c) => c.id === Number(id));
const stu_ = (id) => S.students.find((s) => s.id === Number(id));
const test_ = (id) => S.tests.find((t) => t.id === Number(id));
const role = () => ME.role;
function need_(...roles) { if (!roles.includes(ME.role)) fail(403, 'Бұл әрекетке рұқсат жоқ'); }
function canClass_(classId) {
  if (['director', 'specialist'].includes(ME.role)) return true;
  if (ME.role === 'class_teacher' && ME.class_id === Number(classId)) return true;
  return false;
}
function needClass_(classId) { if (!canClass_(classId)) fail(403, 'Бұл сыныпқа рұқсат жоқ'); }
const str_ = (v, max) => String(v == null ? '' : v).trim().slice(0, max || 200);
function score_(v, max, label) {
  if (v === '' || v == null) return null;
  const n = Number(v);
  if (!Number.isInteger(n) || n < 0 || n > max) fail(400, `${label}: ұпай 0–${max} аралығында бүтін сан болуы керек`);
  return n;
}
function teacherClassIds_(u) {
  return S.teachers.filter((t) => t.active !== 0 && t.name === u.name).map((t) => t.class_id);
}
function visibleClassIds_() {
  if (SEE_ALL.includes(ME.role)) return S.classes.map((c) => c.id);
  if (ME.role === 'class_teacher') return [...new Set([ME.class_id, ...teacherClassIds_(ME)])];
  if (ME.role === 'subject_teacher') return teacherClassIds_(ME);
  return [];
}
const resTotal_ = (r) => (r.creative ? (r.h || 0) + (r.r || 0) : (r.h || 0) + (r.r || 0) + (r.m || 0) + (r.s1 || 0) + (r.s2 || 0));
const hasScores_ = (r) => !r.absent && ['h', 'r', 'm', 's1', 's2'].some((k) => r[k] != null);

// ---------- Әрекеттер ----------
const ACTIONS = {};

ACTIONS.public = function () {
  const year = year_();
  const tests = S.tests.filter((t) => t.year === year && t.status !== 'archived').sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id));
  const active = S.students.filter((s) => s.status === 'active');
  let latest = null;
  const eligible = active.filter((s) => !s.no_ubt).length;
  const cover = (t) => S.results.filter((r) => r.test_id === t.id && hasScores_(r)).length;
  const pick = tests.filter((t) => cover(t) >= eligible * 0.5).concat(tests.filter((t) => cover(t) > 0 && cover(t) < eligible * 0.5));
  for (const t of pick) {
    const rows = S.results.filter((r) => r.test_id === t.id && hasScores_(r)).map((r) => ({ r, s: stu_(r.student_id) }))
      .filter((x) => x.s && x.s.status === 'active' && !x.s.no_ubt);
    if (!rows.length) continue;
    const top = (crea) => rows.filter((x) => !!x.r.creative === crea).map((x) => ({ name: x.s.name, class_name: (cls_(x.r.class_id) || {}).name || '', total: resTotal_(x.r) }))
      .sort((a, b) => b.total - a.total || kk(a.name, b.name)).slice(0, 3);
    const normal = rows.filter((x) => !x.r.creative);
    latest = { name: t.name, date: t.date, top: top(false), top_creative: top(true), tested: rows.length,
      avg: normal.length ? Math.round(normal.reduce((a, x) => a + resTotal_(x.r), 0) / normal.length * 10) / 10 : null };
    break;
  }
  return {
    school: SCHOOL_NAME, year,
    classes: [...S.classes].sort((a, b) => a.sort - b.sort).map((c) => ({ id: c.id, name: c.name, count: active.filter((s) => s.class_id === c.id).length })),
    schedule: S.schedule.map((x) => ({ class_id: x.class_id, days: x.days, time: x.time, subject: x.subject, teachers: x.teachers, room: x.room, sort: x.sort })),
    responsible: Object.fromEntries(S.classes.map((c) => [c.id, setting_('responsible_' + c.id, '')])),
    students_total: active.length, tests_count: tests.length, latest,
    news: { news: newsOf_('news').slice(0, 3).map(newsBrief_), announce: newsOf_('announce').slice(0, 3).map(newsBrief_) },
  };
};

ACTIONS.login = function (d) {
  const login = str_(d.login, 60).toLowerCase();
  const cache = CacheService.getScriptCache();
  const fk = 'fail_' + login;
  const fails = Number(cache.get(fk) || 0);
  if (fails >= 8) fail(429, 'Тым көп қате әрекет. 5 минуттан кейін қайталаңыз');
  const u = S.users.find((x) => x.login === login && x.active);
  if (!u || !verify_(String(d.password || ''), u.pass)) {
    cache.put(fk, String(fails + 1), 300);
    fail(401, 'Логин немесе құпиясөз қате');
  }
  cache.remove(fk);
  const token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  cache.put('sess_' + token, String(u.id), SESSION_SECONDS);
  return { token, me: publicUser_(u) };
};
ACTIONS.logout = function (d, token) { if (token) CacheService.getScriptCache().remove('sess_' + token); return true; };
ACTIONS.me = () => publicUser_(ME);

ACTIONS.changePassword = function (d) {
  if (!verify_(String(d.old || ''), ME.pass)) fail(400, 'Ескі құпиясөз қате');
  const p = String(d.password || '');
  if (p.length < 6) fail(400, 'Жаңа құпиясөз кемінде 6 таңба болсын');
  put_('users', { ...ME, pass: hash_(p), must_change: 0 });
  log_('Құпиясөз ауыстырылды', ME.login);
  return true;
};

ACTIONS.bootstrap = function (d) {
  const year = d.year && SEE_ALL.includes(ME.role) ? String(d.year) : year_();
  const isCurrent = year === year_();
  const base = {
    me: publicUser_(ME), year, current_year: year_(), school: SCHOOL_NAME, readonly: !isCurrent,
    years: [...new Set([year_(), ...S.tests.map((t) => t.year), ...S.students.map((s) => s.grad_year)].filter(Boolean))].sort().reverse(),
    classes: [...S.classes].sort((a, b) => a.sort - b.sort).map((c) => ({ ...c, teacher: (S.users.find((u) => u.role === 'class_teacher' && u.class_id === c.id && u.active) || {}).name || '',
      deputy: (S.users.find((u) => u.role === 'deputy' && u.class_id === c.id && u.active) || {}).name || '', responsible: setting_('responsible_' + c.id, '') })),
    tests: S.tests.filter((t) => t.year === year).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id - b.id)),
    schedule: S.schedule,
  };
  const inYear = (s) => (isCurrent ? s.status !== 'graduated' : s.grad_year === year);
  const testIds = new Set(base.tests.map((t) => t.id));
  if (ME.role === 'student' || ME.role === 'parent') {
    const s = stu_(ME.student_id);
    if (!s) return { ...base, students: [], results: [] };
    return { ...base, schedule: S.schedule.filter((x) => x.class_id === s.class_id), students: [s],
      results: S.results.filter((r) => r.student_id === s.id && testIds.has(r.test_id)),
      attend: S.attend.filter((a) => a.student_id === s.id).map(attendOut_), plans: plansOut_() };
  }
  const ids = new Set(visibleClassIds_());
  const students = S.students.filter((s) => inYear(s) && (ids.has(s.class_id) || s.class_id == null && SEE_ALL.includes(ME.role)));
  const sids = new Set(students.map((s) => s.id));
  const out = { ...base, students, results: S.results.filter((r) => sids.has(r.student_id) && testIds.has(r.test_id)),
    teachers: S.teachers.filter((t) => ids.has(t.class_id)) };
  const tids = new Set(out.teachers.map((t) => t.id));
  out.attend = S.attend.filter((a) => sids.has(a.student_id)).map(attendOut_);
  out.plans = plansOut_();
  out.tgroups = S.tgroups.filter((g) => tids.has(g.teacher_id) && sids.has(g.student_id)).map((g) => ({ teacher_id: g.teacher_id, student_id: g.student_id }));
  // Логиндер (құпиясөзсіз)
  if (ME.role === 'director') out.users = S.users.map(publicUser_);
  else if (ME.role === 'specialist') out.users = S.users.filter((u) => ['student', 'parent', 'subject_teacher'].includes(u.role)).map(publicUser_);
  else if (ME.role === 'class_teacher') out.users = S.users.filter((u) => (['student', 'parent'].includes(u.role) && sids.has(u.student_id)) || u.role === 'subject_teacher').map(publicUser_);
  out.staff = S.users.filter((u) => u.active && STAFF.includes(u.role)).map((u) => ({ name: u.name, role: u.role, login: u.login }));
  if (ME.role === 'director') { ensureLog_(); out.log = S.log.slice(-300).reverse(); }
  return out;
};

// --- Оқушылар ---
ACTIONS.saveStudent = function (d) {
  need_('director', 'specialist', 'class_teacher');
  const name = str_(d.name, 120);
  if (name.length < 3) fail(400, 'Оқушының аты-жөнін толық жазыңыз');
  const classId = d.class_id ? Number(d.class_id) : null;
  if (classId && !cls_(classId)) fail(400, 'Сынып табылмады');
  const old = d.id ? stu_(d.id) : null;
  if (old) { if (old.class_id) needClass_(old.class_id); } else needClass_(classId);
  if (classId && classId !== (old && old.class_id) && ME.role === 'class_teacher' && old && old.class_id !== ME.class_id) fail(403, 'Рұқсат жоқ');
  const p1 = d.p1 && SUBJECTS[d.p1] && !SUBJECTS[d.p1].mand ? d.p1 : null;
  const p2 = d.p2 && SUBJECTS[d.p2] && !SUBJECTS[d.p2].mand ? d.p2 : null;
  if (p1 && p1 === p2) fail(400, 'Екі бейіндік пән бірдей болмауы керек');
  const s = put_('students', { ...(old || { status: 'active', created_at: now(), no_ubt: 0, goal: null, specs: '', badge: '' }),
    id: old ? old.id : null, name, class_id: classId, creative: d.creative ? 1 : 0, p1: d.creative ? null : p1, p2: d.creative ? null : p2,
    parent_name: d.parent_name !== undefined ? str_(d.parent_name, 120) : (old ? old.parent_name : '') });
  const moved = old && old.class_id !== classId ? ` (${(cls_(old.class_id) || {}).name || '—'} → ${(cls_(classId) || {}).name || '—'})` : '';
  log_(old ? 'Оқушы өзгертілді' : 'Оқушы қосылды', s.name + moved);
  return s;
};
ACTIONS.setStudentStatus = function (d) {
  const s = stu_(d.id); if (!s) fail(404, 'Оқушы табылмады');
  need_('director', 'specialist', 'class_teacher'); needClass_(s.class_id);
  const patch = {};
  if (d.no_ubt !== undefined) patch.no_ubt = d.no_ubt ? 1 : 0;
  if (d.status !== undefined) { if (!['active', 'left'].includes(d.status)) fail(400, 'Қате'); patch.status = d.status; }
  put_('students', { ...s, ...patch });
  log_('Оқушы күйі', `${s.name}: ${d.no_ubt !== undefined ? (d.no_ubt ? 'ҰБТ-ға қатыспайды' : 'ҰБТ-ға қатысады') : (d.status === 'left' ? 'архивке шықты' : 'қайта қосылды')}`);
  return true;
};
ACTIONS.setBadge = function (d) {
  need_('director', 'specialist');
  const s = stu_(d.id); if (!s) fail(404, 'Оқушы табылмады');
  const badge = ['altyn', 'uzdik', ''].includes(d.badge) ? d.badge : '';
  put_('students', { ...s, badge });
  log_('Белгі', `${s.name}: ${badge === 'altyn' ? 'Алтын белгі' : badge === 'uzdik' ? 'Үздік аттестат' : 'алынды'}`);
  return true;
};
ACTIONS.confirmClass = function (d) {
  const c = cls_(d.class_id); if (!c) fail(404, 'Сынып табылмады');
  need_('class_teacher', 'specialist', 'director'); needClass_(c.id);
  put_('classes', { ...c, confirmed: now() });
  log_('Сынып тізімі бекітілді', c.name);
  return true;
};
ACTIONS.studentPlan = function (d) {
  need_('student');
  const s = stu_(ME.student_id); if (!s) fail(404, 'Оқушы табылмады');
  const goal = d.goal === '' || d.goal == null ? null : Number(d.goal);
  const max = s.creative ? 130 : 140;
  if (goal != null && (!Number.isInteger(goal) || goal < 0 || goal > max)) fail(400, `Мақсат 0–${max} аралығында болсын`);
  const specs = (Array.isArray(d.specs) ? d.specs : []).map((x) => str_(x, 8)).filter((x) => /^BM?\d{3}$/.test(x)).slice(0, 3);
  put_('students', { ...s, goal, specs: specs.join(',') });
  log_('Оқушы мақсаты', `${s.name}: ${goal ?? '—'}; ${specs.join(', ')}`);
  return true;
};

// --- Сынақтар ---
ACTIONS.saveTest = function (d) {
  need_('director', 'specialist');
  const name = str_(d.name, 80);
  if (name.length < 2) fail(400, 'Сынақ атауын жазыңыз');
  const date = str_(d.date, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail(400, 'Күнін көрсетіңіз');
  const old = d.id ? test_(d.id) : null;
  if (old && old.year !== year_()) fail(400, 'Өткен оқу жылының сынағын өзгертуге болмайды');
  if (S.tests.some((t) => t.year === year_() && t.name.toLowerCase() === name.toLowerCase() && (!old || t.id !== old.id))) fail(400, 'Осындай атаулы сынақ бар');
  const t = put_('tests', { ...(old || { year: year_(), status: 'active', created_by: ME.id, created_at: now() }), id: old ? old.id : null, name, date,
    status: d.status === 'archived' ? 'archived' : 'active' });
  log_(old ? 'Сынақ өзгертілді' : 'Сынақ құрылды', `${t.name} (${t.date})${t.status === 'archived' ? ' — архивте' : ''}`);
  return t;
};

ACTIONS.saveResults = function (d) {
  need_('director', 'specialist', 'class_teacher');
  const t = test_(d.test_id); if (!t) fail(404, 'Сынақ табылмады');
  if (t.year !== year_()) fail(400, 'Өткен оқу жылының нәтижелерін өзгертуге болмайды');
  if (t.status === 'archived') fail(400, 'Бұл сынақ архивте');
  const rows = Array.isArray(d.rows) ? d.rows : [];
  let n = 0;
  for (const row of rows) {
    const s = stu_(row.student_id); if (!s) continue;
    needClass_(s.class_id);
    const old = S.results.find((r) => r.test_id === t.id && r.student_id === s.id);
    const creative = row.creative ? 1 : 0;
    const p1 = creative ? null : (row.p1 && SUBJECTS[row.p1] && !SUBJECTS[row.p1].mand ? row.p1 : null);
    const p2 = creative ? null : (row.p2 && SUBJECTS[row.p2] && !SUBJECTS[row.p2].mand ? row.p2 : null);
    if (p1 && p1 === p2) fail(400, `${s.name}: екі бейіндік пән бірдей`);
    const rec = {
      h: score_(row.h, 20, s.name + ', Қазақстан тарихы'), r: score_(row.r, 10, s.name + ', оқу сауаттылығы'),
      m: creative ? null : score_(row.m, 10, s.name + ', мат. сауаттылық'),
      s1: creative ? null : score_(row.s1, 50, s.name + ', 1-бейіндік пән'), s2: creative ? null : score_(row.s2, 50, s.name + ', 2-бейіндік пән'),
      absent: row.absent ? 1 : 0,
    };
    const empty = !rec.absent && ['h', 'r', 'm', 's1', 's2'].every((k) => rec[k] == null);
    if (empty && !old) continue;
    if (!creative && (rec.s1 != null && !p1 || rec.s2 != null && !p2)) fail(400, `${s.name}: бейіндік пәнді таңдаңыз`);
    const same = old && ['h', 'r', 'm', 's1', 's2', 'absent'].every((k) => (old[k] ?? null) === (rec[k] ?? null)) && old.p1 === p1 && old.p2 === p2 && old.creative === creative;
    if (same) continue;
    put_('results', { ...(old || {}), id: old ? old.id : null, test_id: t.id, student_id: s.id, class_id: s.class_id, creative, p1, p2, ...rec, by: ME.id, at: now() });
    // бейіндік пәндер «өзгерту» таңдалса — оқушының ағымдағы пәндері де жаңарады
    if (row.update_profile && (s.p1 !== p1 || s.p2 !== p2 || s.creative !== creative)) {
      log_('Бейіндік пән ауысты', `${s.name}: ${[s.p1, s.p2].map((x) => (SUBJECTS[x] || {}).name || (s.creative ? 'Шығармашылық' : '—')).join(' + ')} → ${creative ? 'Шығармашылық' : [p1, p2].map((x) => (SUBJECTS[x] || {}).name || '—').join(' + ')}`);
      put_('students', { ...stu_(s.id), p1, p2, creative });
    }
    n++;
  }
  if (n) log_('Нәтиже енгізілді', `${t.name}: ${n} оқушы`);
  return { saved: n };
};

// --- Пән мұғалімдері, кесте ---
ACTIONS.saveTeacher = function (d) {
  need_('director', 'specialist', 'class_teacher');
  const old = d.id ? S.teachers.find((x) => x.id === Number(d.id)) : null;
  const classId = Number(old ? old.class_id : d.class_id);
  needClass_(classId);
  const name = str_(d.name, 120), subject = str_(d.subject, 60);
  if (!name || !subject) fail(400, 'Мұғалімнің аты-жөні мен пәнін жазыңыз');
  const t = put_('teachers', { ...(old || {}), id: old ? old.id : null, class_id: classId, name, subject, active: d.active === 0 ? 0 : 1 });
  log_(old ? (t.active ? 'Пән мұғалімі өзгертілді' : 'Пән мұғалімі архивке') : 'Пән мұғалімі қосылды', `${(cls_(classId) || {}).name}: ${subject} — ${name}`);
  return t;
};
// Бір сыныпта бір пәнді екі (не одан көп) мұғалім жүргізсе — пән мұғалімі өз оқушыларын өзі қабылдайды.
// Бір оқушы бір пәннен тек бір мұғалімнің тобында болады.
ACTIONS.myGroup = function (d) {
  if (!STAFF.includes(ME.role)) fail(403, 'Рұқсат жоқ');
  const t = S.teachers.find((x) => x.id === Number(d.teacher_id) && x.active !== 0);
  if (!t || t.name !== ME.name) fail(403, 'Бұл сіздің пәніңіз емес');
  const peers = S.teachers.filter((x) => x.class_id === t.class_id && x.subject === t.subject && x.active !== 0);
  if (new Set(peers.map((x) => x.name)).size < 2) fail(400, 'Бұл пәнді сыныпта жалғыз өзіңіз жүргізесіз — оқушылар өздігінен сізде');
  const st = stu_(Number(d.student_id));
  if (!st || st.class_id !== t.class_id) fail(400, 'Оқушы бұл сыныпта емес');
  const peerIds = new Set(peers.map((x) => x.id));
  const cur = S.tgroups.find((g) => g.student_id === st.id && peerIds.has(g.teacher_id));
  if (d.accept) {
    if (cur && cur.teacher_id !== t.id) {
      const other = peers.find((x) => x.id === cur.teacher_id);
      fail(400, `${st.name} — ${other ? other.name : 'басқа мұғалімнің'} тобында`);
    }
    if (!cur) put_('tgroups', { id: null, teacher_id: t.id, student_id: st.id, updated_at: now() });
    log_('Оқушы топқа қабылданды', `${(cls_(t.class_id) || {}).name}, ${t.subject}: ${st.name} → ${t.name}`);
  } else {
    if (cur && cur.teacher_id === t.id) { S.tgroups = S.tgroups.filter((g) => g !== cur); DIRTY.tgroups = true; }
    log_('Оқушы топтан шығарылды', `${(cls_(t.class_id) || {}).name}, ${t.subject}: ${st.name} ← ${t.name}`);
  }
  return true;
};

// --- Дайындық сабағына қатысу (пән мұғалімі белгілейді, ата-ана көреді) ---
const SCHOOL_SUBJ_ = {
  'Қазақ тілі': ['R', 'KT', 'KA'], 'Қазақ тілі мен әдебиеті': ['R', 'KT', 'KA'], 'Алгебра': ['M', 'MAT'], 'Математика': ['M', 'MAT'],
  'Қазақстан тарихы': ['H', 'DT'], 'Тарих': ['H', 'DT'], 'Дүниежүзі тарихы': ['DT'], 'Құқық': ['KN'], 'Құқық негіздері': ['KN'],
  'Шетел тілі': ['SHT'], 'Ағылшын тілі': ['SHT'], 'Информатика': ['INF'], 'Физика': ['FIZ'], 'Химия': ['HIM'], 'Биология': ['BIO'],
  'География': ['GEO'], 'Орыс тілі': ['RT', 'RA'], 'Орыс тілі мен әдебиеті': ['RT', 'RA'], 'Оқу сауаттылығы': ['R'], 'Математикалық сауаттылық': ['M'],
};
const attendOut_ = (a) => ({ date: a.date, k: a.k, student_id: a.student_id, present: a.present, teacher: a.teacher });
function myRowsFor_(classId, k) {
  return S.teachers.filter((t) => t.active !== 0 && t.name === ME.name && t.class_id === classId && (SCHOOL_SUBJ_[t.subject] || []).includes(k));
}
ACTIONS.saveAttend = function (d) {
  if (!STAFF.includes(ME.role)) fail(403, 'Рұқсат жоқ');
  const k = String(d.k || '');
  if (!SUBJECTS[k]) fail(400, 'Пән қате');
  const date = String(d.date || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail(400, 'Күнді таңдаңыз');
  if (date > now().slice(0, 10)) fail(400, 'Келер күнге белгі қоюға болмайды');
  const marks = Array.isArray(d.marks) ? d.marks : [];
  if (!marks.length) fail(400, 'Оқушы жоқ');
  let n = 0;
  marks.forEach((m) => {
    const st = stu_(Number(m.student_id));
    if (!st) fail(400, 'Оқушы табылмады');
    const mine = myRowsFor_(st.class_id, k);
    if (!mine.length) fail(403, `${st.name}: бұл сыныпқа ${SUBJECTS[k].name} пәнін сіз жүргізбейсіз`);
    const peers = S.teachers.filter((t) => t.active !== 0 && t.class_id === st.class_id && (SCHOOL_SUBJ_[t.subject] || []).includes(k));
    if (new Set(peers.map((t) => t.name)).size > 1) {
      const ids = new Set(peers.map((t) => t.id));
      const g = S.tgroups.find((x) => x.student_id === st.id && ids.has(x.teacher_id));
      if (!g || !mine.some((t) => t.id === g.teacher_id)) fail(403, `${st.name} сіздің тобыңызда емес`);
    }
    const old = S.attend.find((a) => a.date === date && a.k === k && a.student_id === st.id);
    const present = m.present ? 1 : 0;
    if (old && old.present === present) return;
    put_('attend', { ...(old || {}), id: old ? old.id : null, date, k, class_id: st.class_id, student_id: st.id, present, teacher: ME.name, at: now() });
    n++;
  });
  log_('Дайындыққа қатысу белгіленді', `${SUBJECTS[k].name}, ${date}: ${marks.filter((m) => m.present).length}/${marks.length} келді`);
  return { changed: n };
};

// --- Мұғалімдердің дайындық жоспарлары (сурет не PDF, бәрі көреді) ---
const PLAN_PERIODS = { year: 'Жылдық', quarter: 'Тоқсандық', month: 'Айлық', week: 'Апталық' };
function plansOut_() {
  return S.plans.filter((p) => p.active !== 0).map((p) => ({ id: p.id, teacher: p.teacher, subject: p.subject, title: p.title, period: p.period,
    files: String(p.files || '').split(',').filter(Boolean), mime: p.mime, created_at: p.created_at }))
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
}
function plansFolder_() {
  const id = setting_('plans_folder', '');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* жаңасын ашамыз */ } }
  const f = DriveApp.createFolder('ҰБТ MONITOR — дайындық жоспарлары');
  put_('settings', { key: 'plans_folder', value: f.getId() });
  return f;
}
ACTIONS.savePlan = function (d) {
  if (!STAFF.includes(ME.role)) fail(403, 'Рұқсат жоқ');
  const subject = str_(d.subject, 80), title = str_(d.title, 200);
  if (!subject) fail(400, 'Пәнді таңдаңыз');
  if (!title) fail(400, 'Атауын жазыңыз');
  const period = PLAN_PERIODS[d.period] ? d.period : 'year';
  const files = Array.isArray(d.files) ? d.files : [];
  if (!files.length) fail(400, 'Файлды таңдаңыз (сурет не PDF)');
  if (files.length > 10) fail(400, 'Ең көбі 10 сурет');
  const parsed = files.map((x) => /^data:(image\/(?:jpeg|png|webp)|application\/pdf);base64,([A-Za-z0-9+/=]+)$/.exec(String(x || '')));
  if (parsed.some((m) => !m)) fail(400, 'Тек сурет (JPEG/PNG) не PDF жүктеуге болады');
  const isPdf = parsed.some((m) => m[1] === 'application/pdf');
  if (isPdf && parsed.length > 1) fail(400, 'PDF-ті жеке, бір файл етіп жүктеңіз');
  if (parsed.reduce((a, m) => a + m[2].length, 0) > 14000000) fail(400, 'Файл тым үлкен (ең көбі 10 МБ)');
  const folder = plansFolder_();
  const stamp = now().replace(/\D/g, '');
  const ids = parsed.map((m, i) => {
    const ext = m[1] === 'application/pdf' ? 'pdf' : m[1] === 'image/png' ? 'png' : 'jpg';
    const file = folder.createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], `plan_${stamp}_${i}.${ext}`));
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return file.getId();
  });
  const p = put_('plans', { id: null, teacher: ME.name, subject, title, period, files: ids.join(','), mime: isPdf ? 'pdf' : 'image', active: 1, created_at: now(), created_by: ME.id });
  log_('Дайындық жоспары жүктелді', `${subject}: ${title}`);
  return p.id;
};
ACTIONS.archivePlan = function (d) {
  const p = S.plans.find((x) => x.id === Number(d.id) && x.active !== 0);
  if (!p) fail(404, 'Жоспар табылмады');
  if (!(p.teacher === ME.name || ['director', 'specialist'].includes(ME.role))) fail(403, 'Тек өз жоспарыңызды өшіре аласыз');
  put_('plans', { ...p, active: 0 });
  log_('Дайындық жоспары архивке жіберілді', `${p.subject}: ${p.title}`);
  return true;
};
ACTIONS.saveSchedule = function (d) {
  need_('director', 'specialist', 'class_teacher');
  const classId = Number(d.class_id); needClass_(classId);
  const rows = (Array.isArray(d.rows) ? d.rows : []).slice(0, 40);
  S.schedule = S.schedule.filter((x) => x.class_id !== classId); DIRTY.schedule = true;
  rows.forEach((r, i) => {
    if (!str_(r.subject)) return;
    put_('schedule', { id: null, class_id: classId, days: str_(r.days, 80), time: str_(r.time, 60), subject: str_(r.subject, 80), teachers: str_(r.teachers, 160), room: str_(r.room, 30), sort: i + 1 });
  });
  if (d.responsible !== undefined) put_('settings', { key: 'responsible_' + classId, value: str_(d.responsible, 120) });
  log_('Дайындық кестесі жаңартылды', (cls_(classId) || {}).name);
  return true;
};

// --- Логиндер ---
ACTIONS.createLogin = function (d) {
  const kind = String(d.kind || '');
  let u;
  if (kind === 'student' || kind === 'parent') {
    need_('director', 'specialist', 'class_teacher');
    const s = stu_(d.student_id); if (!s) fail(404, 'Оқушы табылмады');
    needClass_(s.class_id);
    if (S.users.some((x) => x.role === kind && x.student_id === s.id && x.active)) fail(400, kind === 'student' ? 'Оқушының логині бар. Құпиясөзді жаңартыңыз' : 'Ата-ана логині бар. Құпиясөзді жаңартыңыз');
    let name = s.name;
    if (kind === 'parent') {
      name = str_(d.name, 120);
      if (name.length < 3) fail(400, 'Ата-ананың аты-жөнін жазыңыз');
      put_('students', { ...s, parent_name: name });
    }
    u = { name, role: kind, class_id: s.class_id, student_id: s.id };
  } else {
    if (kind === 'subject_teacher') need_('director', 'specialist', 'class_teacher');
    else need_('director');
    if (!STAFF.includes(kind) || kind === 'director') fail(400, 'Рөл қате');
    const name = str_(d.name, 120);
    if (name.length < 3) fail(400, 'Аты-жөнін жазыңыз');
    const classId = ['class_teacher', 'deputy'].includes(kind) ? Number(d.class_id) || null : null;
    if (kind === 'class_teacher' && !classId) fail(400, 'Сыныпты таңдаңыз');
    if (S.users.some((x) => x.role === kind && x.name === name && x.active)) fail(400, 'Бұл адамның логині бар');
    const other = S.users.find((x) => x.active && x.name === name && STAFF.includes(x.role));
    if (other) fail(400, `${name} — ${ROLES[other.role]}, оның логині бар (${other.login}). Екінші логин қажет емес: сол логинмен кіреді`);
    u = { name, role: kind, class_id: classId, student_id: null };
  }
  const password = genPassword_();
  const rec = put_('users', { ...u, id: null, login: makeLogin_(u.name, u.role === 'parent' ? '' : ''), pass: hash_(password), active: 1, must_change: 1, created_at: now(), created_by: ME.id });
  log_('Логин ашылды', `${ROLES[rec.role]}: ${rec.name} (${rec.login})`);
  return { login: rec.login, password, name: rec.name, role: rec.role };
};
ACTIONS.resetPassword = function (d) {
  const u = S.users.find((x) => x.id === Number(d.user_id)); if (!u) fail(404, 'Табылмады');
  if (u.role === 'director' && ME.role !== 'director') fail(403, 'Рұқсат жоқ');
  if (ME.role !== 'director') {
    if (['student', 'parent'].includes(u.role)) { need_('class_teacher', 'specialist'); const s = stu_(u.student_id); needClass_(s && s.class_id); }
    else if (u.role === 'subject_teacher') need_('specialist', 'class_teacher');
    else fail(403, 'Қызметкердің құпиясөзін директор жаңартады');
  }
  const password = genPassword_();
  put_('users', { ...u, pass: hash_(password), must_change: 1, active: 1 });
  log_('Құпиясөз жаңартылды', `${u.name} (${u.login})`);
  return { login: u.login, password, name: u.name, role: u.role };
};
ACTIONS.setUserActive = function (d) {
  need_('director');
  const u = S.users.find((x) => x.id === Number(d.user_id)); if (!u) fail(404, 'Табылмады');
  if (u.id === ME.id) fail(400, 'Өзіңізді бұғаттай алмайсыз');
  put_('users', { ...u, active: d.active ? 1 : 0 });
  log_(d.active ? 'Логин ашылды (қайта)' : 'Логин бұғатталды', `${u.name} (${u.login})`);
  return true;
};
ACTIONS.updateStaff = function (d) {
  need_('director');
  const u = S.users.find((x) => x.id === Number(d.user_id)); if (!u) fail(404, 'Табылмады');
  if (!STAFF.includes(u.role)) fail(400, 'Қате');
  const name = str_(d.name, 120) || u.name;
  const classId = ['class_teacher', 'deputy'].includes(u.role) ? (Number(d.class_id) || null) : null;
  put_('users', { ...u, name, class_id: classId });
  log_('Қызметкер өзгертілді', `${name}`);
  return true;
};

// --- Оқу жылын жабу ---
ACTIONS.closeYear = function (d) {
  need_('director');
  const year = year_();
  if (String(d.confirm || '') !== year) fail(400, 'Растау үшін оқу жылын дәл жазыңыз');
  const m = year.match(/^(\d{4})-(\d{4})$/);
  const next = m ? `${Number(m[1]) + 1}-${Number(m[2]) + 1}` : year + '+';
  S.students.filter((s) => s.status !== 'graduated' && !s.grad_year).forEach((s) => put_('students', { ...s, status: 'graduated', grad_year: year }));
  S.tests.filter((t) => t.year === year).forEach((t) => put_('tests', { ...t, status: 'archived' }));
  S.users.filter((u) => ['student', 'parent'].includes(u.role) && u.active).forEach((u) => put_('users', { ...u, active: 0 }));
  S.classes.forEach((c) => put_('classes', { ...c, confirmed: null }));
  put_('settings', { key: 'year', value: next });
  log_('Оқу жылы жабылды', `${year} → архив; жаңа жыл ${next}`);
  return { year: next };
};

// ---------- Жаңалықтар мен хабарландырулар ----------
// Барлығына ашық. Тек директор мен кәсіби бағдар беруші қосады/өзгертеді.
// Фотолар мектептің Google Drive-ындағы жеке бумада сақталады (кестеге кірмейді).
const NEWS_TYPES = { news: 'Жаңалық', announce: 'Хабарландыру' };
const NEWS_MAX_PHOTOS = 5;
const newsOf_ = (type) => S.news.filter((n) => n.active !== 0 && n.type === type)
  .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id));
const photoIds_ = (n) => String(n.photos || '').split(',').map((x) => x.trim()).filter(Boolean);
function newsBrief_(n) {
  const body = String(n.body || '').replace(/\s+/g, ' ').trim();
  return { id: n.id, type: n.type, title: n.title, date: n.date, photos: photoIds_(n), source: n.source || '',
    excerpt: body.length > 260 ? body.slice(0, 250).replace(/\s+\S*$/, '') + '…' : body };
}
function newsFull_(n) {
  return { id: n.id, type: n.type, title: n.title, body: n.body || '', date: n.date, photos: photoIds_(n), source: n.source || '', source_url: n.source_url || '', updated_at: n.updated_at };
}
ACTIONS.newsList = function (d) {
  const type = NEWS_TYPES[d.type] ? d.type : 'news';
  const all = newsOf_(type);
  const offset = Math.max(0, Number(d.offset) || 0), limit = Math.min(30, Math.max(1, Number(d.limit) || 10));
  return { type, total: all.length, items: all.slice(offset, offset + limit).map(newsBrief_) };
};
ACTIONS.newsGet = function (d) {
  const n = S.news.find((x) => x.id === Number(d.id) && x.active !== 0);
  if (!n) fail(404, 'Жазба табылмады');
  return newsFull_(n);
};
function newsFolder_() {
  const id = setting_('news_folder', '');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* жаңасын ашамыз */ } }
  const f = DriveApp.createFolder('ҰБТ MONITOR — жаңалық фотолары');
  put_('settings', { key: 'news_folder', value: f.getId() });
  return f;
}
function savePhoto_(dataUrl, i) {
  const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ''));
  if (!m) fail(400, 'Фото пішімі қате (JPEG/PNG керек)');
  if (m[2].length > 1600000) fail(400, 'Фото тым үлкен');
  const blob = Utilities.newBlob(Utilities.base64Decode(m[2]), 'image/' + m[1], 'news_' + now().replace(/\D/g, '') + '_' + i + '.' + (m[1] === 'jpeg' ? 'jpg' : m[1]));
  const file = newsFolder_().createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return file.getId();
}
ACTIONS.saveNews = function (d) {
  need_('director', 'specialist');
  const old = d.id ? S.news.find((x) => x.id === Number(d.id)) : null;
  if (d.id && !old) fail(404, 'Жазба табылмады');
  const type = NEWS_TYPES[d.type] ? d.type : (old ? old.type : 'news');
  const title = str_(d.title, 200), body = String(d.body == null ? '' : d.body).replace(/\r/g, '').trim().slice(0, 20000);
  if (!title) fail(400, 'Тақырыпты жазыңыз');
  if (!body) fail(400, 'Мәтінді жазыңыз');
  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(d.date || '')) ? String(d.date) : now().slice(0, 10);
  const had = old ? photoIds_(old) : [];
  const keep = (Array.isArray(d.keep_photos) ? d.keep_photos : had).map(String).filter((x) => had.includes(x));
  const add = Array.isArray(d.new_photos) ? d.new_photos : [];
  if (keep.length + add.length > NEWS_MAX_PHOTOS) fail(400, `Ең көбі ${NEWS_MAX_PHOTOS} фото қосуға болады`);
  const photos = keep.concat(add.map((p, i) => savePhoto_(p, i)));
  const srcUrl = str_(d.source_url, 500);
  if (srcUrl && !/^https?:\/\//.test(srcUrl)) fail(400, 'Дереккөз сілтемесі http:// немесе https:// деп басталуы керек');
  const n = put_('news', { ...(old || {}), id: old ? old.id : null, type, title, body, date, photos: photos.join(','),
    source: str_(d.source, 200), source_url: srcUrl, active: 1,
    created_at: old ? old.created_at : now(), created_by: old ? old.created_by : ME.id, updated_at: old ? now() : null });
  log_(old ? `${NEWS_TYPES[type]} өзгертілді` : `${NEWS_TYPES[type]} қосылды`, title);
  return newsFull_(n);
};
ACTIONS.archiveNews = function (d) {
  need_('director', 'specialist');
  const n = S.news.find((x) => x.id === Number(d.id));
  if (!n) fail(404, 'Жазба табылмады');
  put_('news', { ...n, active: 0, updated_at: now() });
  log_(`${NEWS_TYPES[n.type] || 'Жазба'} архивке жіберілді`, n.title);
  return true;
};
// Бір рет қолмен: Drive-қа рұқсат беру және фото бумасын ашу
function authorizeDrive() {
  load_(false, false); ME = null;
  const f = newsFolder_(); flush_();
  Logger.log('Дайын: фото бумасы — ' + f.getUrl());
}
// Бір рет қолмен: testcenter.kz хабарландыруларын қосу (бұрын қосылғандары қайталанбайды)
function seedNews() {
  load_(false, false); ME = null;
  let n = 0;
  NEWS_SEED.forEach((x) => {
    const url = 'https://testcenter.kz/?custom_news_section=' + encodeURIComponent(x.slug) + '&lang=kk';
    if (S.news.some((y) => y.source_url === url)) return;
    put_('news', { type: 'announce', title: x.title, body: x.body, date: x.date, photos: '', source: 'Ұлттық тестілеу орталығы (testcenter.kz)',
      source_url: url, active: 1, created_at: now(), created_by: null, updated_at: null });
    n++;
  });
  if (n) log_('ҰТО хабарландырулары қосылды', n + ' жазба');
  flush_();
  Logger.log('Дайын: ' + n + ' хабарландыру қосылды');
}

// ---------- Бірінші орнату (бір рет қолмен іске қосылады) ----------
function setup() {
  // Ескі нұсқаның парақтары болса, оларды өшірмей атын өзгертеміз
  const ss0 = ss_();
  Object.keys(SCHEMA).forEach((name) => {
    const sh = ss0.getSheetByName(name);
    if (!sh) return;
    const head = (sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0] || []).map(String);
    if (sh.getLastRow() > 0 && head.join('|') !== SCHEMA[name].cols.join('|')) sh.setName(name + '_ескі_v1');
  });
  load_(false, true);
  ME = null;
  if (!S.settings.some((x) => x.key === 'year')) put_('settings', { key: 'year', value: '2026-2027' });
  const out = [];
  if (typeof SEED !== 'undefined' && !S.classes.length) {
    SEED.classes.forEach((c, i) => put_('classes', { id: i + 1, name: c.name, sort: i + 1, confirmed: null }));
    SEED.classes.forEach((c, i) => {
      const cid = i + 1;
      c.students.forEach((name) => put_('students', { name, class_id: cid, status: 'active', no_ubt: 0, creative: 0, specs: '', badge: '', created_at: now() }));
      Object.entries(c.teachers).forEach(([subject, names]) => names.forEach((name) => put_('teachers', { class_id: cid, subject, name, active: 1 })));
      (c.schedule || []).forEach((r, k) => put_('schedule', { class_id: cid, days: r.days, time: r.time, subject: r.subject, teachers: r.teachers.join(', '), room: '', sort: k + 1 }));
      if (c.responsible) put_('settings', { key: 'responsible_' + cid, value: c.responsible });
    });
    const mk = (name, role, classId) => {
      const password = genPassword_();
      const u = put_('users', { name, role, class_id: classId || null, student_id: null, login: makeLogin_(name), pass: hash_(password), active: 1, must_change: 1, created_at: now(), created_by: null });
      out.push(`${ROLES[role]} | ${name} | логин: ${u.login} | уақытша құпиясөз: ${password}`);
    };
    mk(SEED.director, 'director');
    mk(SEED.specialist, 'specialist');
    SEED.classes.forEach((c, i) => { mk(c.teacher, 'class_teacher', i + 1); mk(c.deputy, 'deputy', i + 1); });
    log_('Жүйе орнатылды', 'бастапқы деректер жүктелді');
  }
  flush_();
  const ss = ss_();
  const def = ss.getSheetByName('Sheet1') || ss.getSheetByName('Лист1') || ss.getSheetByName('Парақ1');
  if (def && ss.getSheets().length > 1 && def.getLastRow() === 0) ss.deleteSheet(def);
  if (out.length) {
    // Логиндер тізімі кестенің жеке парағына жазылады (директор басып шығарып, таратады, кейін парақты өшіреді)
    let sh = ss.getSheetByName('LOGINS_ӨШІРІҢІЗ') || ss.insertSheet('LOGINS_ӨШІРІҢІЗ');
    sh.clear();
    sh.getRange(1, 1, out.length + 1, 1).setValues([['Уақытша логиндер — таратқаннан кейін осы парақты өшіріңіз']].concat(out.map((x) => [x])));
  }
  Logger.log('Дайын! ' + out.length + ' логин жасалды. Кесте: ' + ss.getUrl());
}

// ---------- Скриптті «ояу» ұстау ----------
// warm() әр 10 минут сайын іске қосылып, кестені қайта оқиды және кэшті жаңартады
// (кестеге қолмен енгізілген түзету де 10 минут ішінде сайтқа шығады).
function warm() {
  load_(false, false);
  CacheService.getScriptCache().remove('public_v1');
}
// Бір рет қолмен іске қосылады: warm() үшін 10 минуттық таймер орнатады
function installWarmup() {
  ScriptApp.getProjectTriggers().filter((t) => t.getHandlerFunction() === 'warm').forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('warm').timeBased().everyMinutes(10).create();
  warm();
  Logger.log('Дайын: warm() әр 10 минут сайын іске қосылады');
}

// ---------- ҰТО хабарландырулары (testcenter.kz, 2026 ж. қыркүйектен; мәтін қысқартылып, өз сөзімен берілген) ----------
const NEWS_SEED = [
{
"date": "2026-09-14",
"slug": "🖐🏻сәлем-2027-жылғы-талапкерлер-сіздер",
"title": "ҰБТ-ға дайындық: аймақтық орталықтарда офлайн байқау сынағы",
"body": "Ұлттық тестілеу орталығы 2027 жылғы талапкерлерге жаңа мүмкіндік ашты: ҰБТ-ға дайындыққа арналған байқау сынағын енді ҰТО-ның аймақтық тестілеу орталықтарында, нақты емтихан жағдайында тапсыруға болады.\n\nМерзімдер:\n• өтінім қабылдау — 16–29 қыркүйек 2026 ж.;\n• байқау сынағы — 21–30 қыркүйек 2026 ж.\n\nҚұны — 1 500 теңге.\n\nӨтінім беру тәртібі:\n1. app.testcenter.kz сайтында тіркеліп, жеке кабинетке кіресіз.\n2. «Байқау сынағы» бөлімін ашып, «ҰБТ байқау сынағы» → «ҰТО-ның аймақтық тестілеу орталықтарындағы байқау сынағы» тармағын таңдайсыз.\n3. Тестілеу мүмкіндігін сатып алу батырмасын басып, офертамен танысқаннан кейін төлем жасайсыз.\n\nЕскерту: берілген өтінімді «Байқау сынағы» бөлімінде түзетуге болады, бірақ оны жою мүмкін емес."
},
{
"date": "2026-09-15",
"slug": "🖥app-testcenter-kz-сайтына-тіркелу-бойынша-нұсқау",
"title": "app.testcenter.kz сайтына қалай тіркелуге болады",
"body": "ҰБТ-ға және байқау сынақтарына өтінім app.testcenter.kz сайты арқылы беріледі. Сайтқа тіркелу реті:\n\n1. app.testcenter.kz сайтын ашып, интерфейс тілін таңдаңыз.\n2. «Тіркелу» бөліміне өтіп, электрондық поштаңызды жазыңыз.\n3. Поштаңызға Ұлттық тестілеу орталығынан хат келеді. Хаттағы «Электронды мекен-жайды растау» батырмасын басыңыз.\n4. Ашылған парақшаға ЖСН-іңізді енгізіп, «Сақтау» батырмасын басыңыз.\n\nМаңызды: сайтқа кіретін логин мен құпиясөз ҰТО-дан келген хатта жазылады. Хат «Кіріс» бумасында болмаса, «Спам» мен «Барлық пошта» бумаларын қараңыз."
},
{
"date": "2026-09-16",
"slug": "📣құрметті-тестіленушілер",
"title": "app.testcenter.kz: логин немесе құпиясөзді ұмытсаңыз",
"body": "Егер app.testcenter.kz сайтына кіретін логин не құпиясөзді ұмытып қалсаңыз, оны UTO мобильді қосымшасы арқылы қалпына келтіруге болады:\n\n1. UTO қосымшасын AppStore немесе PlayMarket-тен жүктеп алыңыз.\n2. «Құпия сөзді ұмыттыңыз ба?» батырмасын басыңыз.\n3. «Face ID арқылы құпия сөзді қалпына келтіру» тәсілін таңдаңыз.\n4. ЖСН-іңізді енгізіп, идентификациядан өтіңіз.\n5. Жаңа құпиясөз ойлап табыңыз.\n6. «Кіру» бөлімінде ЖСН, телефон нөмірі және жаңа құпиясөзді жазып, «Кіру» батырмасын басыңыз."
},
{
"date": "2026-09-18",
"slug": "🎓құрметті-2027-жылғы-талапкерлер",
"title": "2027 жылғы ҰБТ: пәндер, тапсырмалар саны және шекті балдар",
"body": "2027 жылғы ҰБТ 5 пәннен тұрады: 3 міндетті пән және таңдау бойынша 2 бейіндік пән.\n\nӘр пән бойынша тапсырма саны және шекті балл:\n• Математикалық сауаттылық — 10 тапсырма, шекті балл — 3;\n• Оқу сауаттылығы — 10 тапсырма, шекті балл — 3;\n• Қазақстан тарихы — 20 тапсырма, шекті балл — 5;\n• 1-бейіндік пән — 40 тапсырма (50 балл), шекті балл — 5;\n• 2-бейіндік пән — 40 тапсырма (50 балл), шекті балл — 5.\n\nӘр пәннен шекті балды жинау міндетті. Бұл мәліметті сақтап қойыңыз."
},
{
"date": "2026-09-23",
"slug": "қазақстан-тарихы",
"title": "ҰБТ: «Қазақстан тарихы» пәнінің құрылымы",
"body": "«Қазақстан тарихы» пәнін ҰБТ-да қандастардан басқа барлық талапкер тапсырады.\n\n• Барлығы 20 тапсырма, ең жоғары балл — 20, шекті балл — 5.\n• 10 тапсырмада бір дұрыс жауапты таңдау керек.\n• Қалған 10 тапсырма мәнмәтінге негізделген: 2 мәнмәтін беріледі, әрқайсысына 5 тапсырмадан."
},
{
"date": "2026-09-23",
"slug": "оқу-сауаттылығы",
"title": "ҰБТ: «Оқу сауаттылығы» пәнінің құрылымы",
"body": "«Оқу сауаттылығы» пәнін ҰБТ-да барлық талапкер тапсырады.\n\n• Тест 10 тапсырмадан тұрады, әрқайсысында бір дұрыс жауапты таңдау керек.\n• Ең жоғары балл — 10, шекті балл — 3."
},
{
"date": "2026-09-23",
"slug": "математикалық-сауаттылық",
"title": "ҰБТ: «Математикалық сауаттылық» пәнінің құрылымы",
"body": "«Математикалық сауаттылық» пәнін шығармашылық бағытқа түсетіндер мен қандастардан басқа барлық талапкер тапсырады.\n\n• Тест 10 тапсырмадан тұрады, әрқайсысында бір дұрыс жауапты таңдау керек.\n• Ең жоғары балл — 10, шекті балл — 3."
},
{
"date": "2026-09-30",
"slug": "бейіндік-пәндер",
"title": "ҰБТ: бейіндік пәндер тестінің құрылымы",
"body": "Бейіндік пәндер комбинациясын шығармашылық бағытқа түсетіндерден басқа барлық талапкер тапсырады.\n\nӘр бейіндік пән бойынша — 40 тапсырма, ең жоғары балл — 50, шекті балл — 5. Тапсырмалар түрі:\n• 25 тапсырма — бір дұрыс жауапты таңдау;\n• 5 тапсырма — контекст (мәтін, сурет, кесте) негізінде;\n• 5 тапсырма — сәйкестікті анықтау;\n• 5 тапсырма — бір немесе бірнеше дұрыс жауапты таңдау."
},
{
"date": "2026-10-06",
"slug": "ұбт-ға-дайындалып-жүрсіз-бе",
"title": "ҰБТ-ға дайындық материалдарын қайдан табуға болады",
"body": "ҰБТ-ға дайындалуға керекті негізгі материалдардың бәрі Ұлттық тестілеу орталығының ресми сайтында (testcenter.kz) жинақталған:\n• тест спецификациялары;\n• оқулықтар тізімі;\n• тест тапсырмаларының үлгілері;\n• контекстік тапсырмалардың мысалдары;\n• қосымша материалдар;\n• тегін және ақылы сынақ тестілеулері.\n\nМатериалдарды табу жолы: testcenter.kz → «Тестіленушілерге» → «Ұлттық бірыңғай тестілеу» → оқу жылын таңдаңыз → «Тестілеуге дайындық» бөлімі.\n\nДайындықты ертерек бастаған жөн."
},
{
"date": "2026-10-07",
"slug": "қазақстан-тарихынан-100-дата",
"title": "Қазақстан тарихынан 100 маңызды дата",
"body": "Ұлттық тестілеу орталығы ҰБТ-ға дайындалушыларға Қазақстан тарихындағы маңызды оқиғалардың хронологиялық кестесін — 100 датаны ұсынды.\n\nҰТО-ның хабарлауынша, бұл даталар 2027 жылғы ҰБТ тапсырмаларының жауап нұсқаларында кездеседі. Сондықтан кестені дайындыққа міндетті түрде пайдаланған жөн.\n\nКестені testcenter.kz сайтынан жүктеп алуға болады."
},
{
"date": "2026-10-07",
"slug": "📢дүниежүзі-тарихынан-100-дата",
"title": "Дүниежүзі тарихынан 100 маңызды дата",
"body": "Ұлттық тестілеу орталығы «Дүниежүзі тарихы» пәнін таңдаған талапкерлерге маңызды оқиғалардың хронологиялық кестесін — 100 датаны жариялады.\n\nҰТО-ның айтуынша, бұл даталар 2027 жылғы ҰБТ тапсырмаларының жауап нұсқаларында кездеседі.\n\nКестені testcenter.kz сайтынан жүктеп алуға болады."
},
{
"date": "2026-11-03",
"slug": "онлайн-байқау-сынағы-орысша",
"title": "Офлайн байқау сынағы жалғасып жатыр",
"body": "ҰТО-ның өңірлік тестілеу орталықтарында ҰБТ-ға дайындыққа арналған офлайн байқау сынағы әлі де өтіп жатыр. Бұл — өз деңгейіңізді тексеріп, қай тақырыпқа көбірек көңіл бөлу керегін анықтауға жақсы мүмкіндік.\n\nҚұны — 1 500 теңге.\n\nӨтінім беру:\n1. app.testcenter.kz сайтында тіркеліп, жеке кабинетке кіріңіз.\n2. «Байқау сынағы» → «ҰБТ байқау сынағы» → «ҰТО-ның аймақтық тестілеу орталықтарындағы байқау сынағы» бөліміне өтіңіз.\n3. Тестілеу мүмкіндігін сатып алу батырмасын басып, мәліметтерді толтырыңыз, офертамен танысып, төлем жасаңыз."
},
{
"date": "2026-11-03",
"slug": "🎨-шығармашылық-бағытты-таңдаған-тал",
"title": "Шығармашылық бағытқа түсетін талапкерлерге",
"body": "Шығармашылық бағытқа түсуді жоспарлап жүрсеңіз, ҰБТ-да тек екі пән тапсырасыз: «Қазақстан тарихы» және «Оқу сауаттылығы».\n\n• Шекті балл: Қазақстан тарихы — кемінде 5, Оқу сауаттылығы — кемінде 3.\n• Тестілеу уақыты — 70 минут.\n• Шығармашылық емтиханды өзіңіз таңдаған ЖОО-да тапсырасыз. Оның форматы мен күнін университеттің қабылдау комиссиясынан алдын ала біліп алыңыз.\n\nЕскеретін жайттар:\n• Шығармашылық емтихан нәтижесімен грант конкурсына қатысатын талапкер тек бір ЖОО мен бір білім беру бағдарламасын таңдай алады.\n• 5 пәннен ҰБТ тапсырған талапкер де университетте шығармашылық емтихан тапсыра алады. Бірақ грантқа құжат тапсырғанда не 5 пәндік ҰБТ нәтижесімен, не шығармашылық бағыт бойынша қатысатынын таңдауы керек.\n\nТалаптарды алдын ала мұқият оқып, шешімді ойланып қабылдаңыз."
},
{
"date": "2026-11-23",
"slug": "химиялық-инженерия-және-процестер",
"title": "«Химиялық инженерия және процестер»: 2027 жылы екі комбинация да сақталады",
"body": "2027 жылғы ҰБТ-да «Химиялық инженерия және процестер» білім беру бағдарламалары тобына түсетін талапкерлер бейіндік пәндердің екі комбинациясының бірін таңдай алады: «Химия – Физика» немесе «Химия – Биология». Бұл шешім талапкерлердің өтініштерін ескере отырып қабылданды, яғни 2027 жыл — өтпелі кезең.\n\n«Химия – Биология» комбинациясына көшуді Республикалық оқу-әдістемелік кеңес пен саладағы жұмыс берушілер ұсынған. ҰТО-ның мәліметінше, бұл комбинациямен талапкер төрт бағыттағы 18 білім беру бағдарламасына грант конкурсына қатыса алады, ал «Химия – Физика» бойынша мұндай мүмкіндік бір бағытпен ғана шектеледі.\n\n«Химия – Биология» комбинациясына толық көшу 2028 жылғы ҰБТ-дан бастап жоспарланып отыр."
},
{
"date": "2026-11-30",
"slug": "байқау-сынағы-мен-ұбт-ның-айырмашылығ",
"title": "Байқау сынағы мен ҰБТ-ның айырмашылығы неде",
"body": "Байқау сынағы — дайындық деңгейін тексеруге, емтихан форматына үйренуге және білімдегі олқылықты табуға арналған. Оны кез келген адам онлайн немесе офлайн тапсыра алады. Байқау сынағының нәтижесі бойынша сертификат берілмейді.\n\nҰБТ жылына төрт рет өтеді: қаңтарда, наурызда, негізгі кезеңде және тамызда. ҰБТ-дан кейін сертификат беріледі.\n• Шекті балды жинаса, кез келген кезеңнің сертификатымен ЖОО-ға ақылы негізде түсуге болады.\n• Грант конкурсына тек негізгі ҰБТ сертификатымен қатысуға болады."
},
{
"date": "2026-12-07",
"slug": "📣-қаңтар-ұбт-сы-қарсаңында-талапкерл",
"title": "Қаңтар ҰБТ-сы алдында: тестілеу ережесі және академиялық адалдық",
"body": "Ұлттық тестілеу орталығы қаңтар ҰБТ-сы қарсаңында талапкерлерге тестілеу ережелерін сақтау мен академиялық адалдықтың маңызын еске салады.\n\nҰТО тестілеудің барлық қатысушы үшін әділ, ашық және тең жағдайда өтуін қамтамасыз етуге міндеттенеді, адал талапкерлердің құқығын қорғайды және ереже бұзушылық туралы әр хабарды тексереді.\n\nТестілеу кезінде ереже бұзылғаны туралы мәлімет болса, ҰТО-ның комплаенс қызметіне электрондық пошта арқылы хабарлауға болады: g.muhamediyarov@testcenter.kz. Әр өтініш белгіленген тәртіппен қаралады."
},
{
"date": "2026-12-08",
"slug": "⚜️қазтест-нәтижесін-қазақ-тілі-пә",
"title": "ҚАЗТЕСТ нәтижесін «Қазақ тілі» пәнінің ҰБТ балына ауыстыру",
"body": "ҚАЗТЕСТ сертификатының балын «Қазақ тілі» (бейіндік немесе арнайы пән) бойынша ҰБТ балына app.testcenter.kz сайтында ауыстыруға болады.\n\nҚалай ауыстырады:\n1. Жеке кабинетте «Өтініш беру» бөлімінен «ҚАЗТЕСТ балын ҰБТ балына аудару» батырмасын басыңыз.\n2. Жеке мәліметтеріңізді тексеріңіз.\n3. Ауыстырылатын ҰБТ сертификаты мен ҚАЗТЕСТ сертификатын таңдаңыз.\n4. «Балдарды аудару» батырмасын басып, жаңартылған сертификатты жүктеп алыңыз.\n\nАуыстыру шкаласы:\n• ҚАЗТЕСТ B1 деңгейі — ҰБТ бойынша 42 балл;\n• B2 деңгейі — 46 балл;\n• C1 деңгейі — 50 балл.\n\nЕскеретін жайттар:\n• Бір ҚАЗТЕСТ сертификатын барлық ҰБТ сертификатыңызға қолдануға болады.\n• ҰБТ-ға толық 4 сағат беріледі; «Қазақ тілі» тапсырмаларын орындау-орындамау өз еркіңізде.\n• ҚАЗТЕСТ-ті ҰБТ-дан кейін тапсырсаңыз да, балын ауыстыруға болады.\n• ҚАЗТЕСТ сертификатын ҰБТ-ға алып барудың қажеті жоқ."
},
{
"date": "2026-12-10",
"slug": "📕ielts-және-toefl-халықаралық-емтихандардың",
"title": "IELTS және TOEFL сертификатын «Ағылшын тілі» пәнінің ҰБТ балына ауыстыру",
"body": "Грант конкурсына және ЖОО-ға ақылы негізде түсу кезінде IELTS және TOEFL сертификаттарының балы арнайы шкала бойынша «Ағылшын тілі» пәнінің ҰБТ балына ауыстырылады.\n\nНе істеу керек:\n• Тестілеуге немесе конкурсқа өтінім бергенде IELTS не TOEFL сертификатының балын және алған күнін көрсетіңіз.\n• Балды жазда ЖОО-ның қабылдау комиссиясы ауыстырады, сондықтан сертификат ЖОО-ға құжат тапсырғанға дейін қолыңызда болуы керек.\n\nЕскеретін жайттар:\n• ҰБТ-ға толық 4 сағат беріледі; «Ағылшын тілі» тапсырмаларын орындау-орындамау өз еркіңізде.\n• Халықаралық сертификатты ҰБТ-ға алып барудың қажеті жоқ.\n• IELTS-тің бір бөлімін қайта тапсырсаңыз (One Skill Retake), жаңа жалпы балл көрсетілген жаңа сертификат беріледі. Оны да ҰБТ балына ауыстыруға болады."
},
{
"date": "2026-12-14",
"slug": "📒аст-халықаралық-емтиханының-серти",
"title": "ACT сертификатын ҰБТ балына ауыстыру",
"body": "ACT балын ҰБТ балына тек негізгі ҰБТ кезінде ауыстыруға болады. Қаңтар, наурыз және тамыз ҰБТ-сында мұндай ауыстыру жасалмайды.\n\nНе істеу керек:\n• Негізгі ҰБТ-ға өтінім бергенде халықаралық сертификатыңыз бар екенін белгілеп, оның скан көшірмесін жүйеге жүктеңіз.\n• ACT-тің әр бөлімі бойынша балл 36-дан кемінде 19 болуы керек. Бір бөлімнің балы жетпесе, сертификат ҰБТ балына ауыстырылмайды.\n• ACT Science бөлімі белгіленген шкала бойынша биология, география, химия және физика пәндеріне ауыстырылады.\n• Нәтижені my.act.org сайты арқылы Ұлттық тестілеу орталығына жіберу қажет. ACT-ке тіркелгенде нәтиже алушылардың бірі ретінде Kazakhstan National Testing Center мекемесін (коды — 8399) көрсетуге болады.\n• Нәтижені емтиханнан кейінгі бейсенбіге дейін тегін жіберуге болады, одан кейін — 20 АҚШ доллары. Нәтиже әдетте 10 жұмыс күні ішінде жеткізіледі.\n\nЕскеретін жайттар:\n• ACT-ке тіркелгенде жеке деректерді құжатыңызға дәл сәйкес жазыңыз.\n• ҰБТ-ға толық 4 сағат беріледі; балы ауыстырылатын пәндердің тапсырмаларын орындау-орындамау өз еркіңізде.\n• Балдар грант конкурсына немесе ақылы оқуға құжат қабылдау аяқталғанға дейін ауыстырылады."
},
{
"date": "2026-12-17",
"slug": "📗ib-және-a-level-халықаралық-емтиханының-сер",
"title": "IB және A Level сертификатын ҰБТ балына ауыстыру",
"body": "IB және A Level балдарын ҰБТ балына тек негізгі ҰБТ кезінде ауыстыруға болады. Қаңтар, наурыз және тамыз ҰБТ-сында ауыстыру жасалмайды.\n\nНе істеу керек:\n• Негізгі ҰБТ-ға өтінім бергенде халықаралық сертификатыңыз бар екенін белгілеп, скан көшірмесін жүйеге жүктеңіз.\n\nШарттары:\n• IB балдары талапкер «Қазақстан тарихы» мен «Оқу сауаттылығы» пәндерінен ҰБТ тапсырған және бейіндік пәндері сәйкес келген жағдайда ғана ауыстырылады.\n• A Level дипломы не сертификаты бар талапкерге де дәл осындай шарт қойылады: «Қазақстан тарихы» мен «Оқу сауаттылығы» бойынша ҰБТ тапсыруы және бейіндік пәндерінің сәйкес келуі керек.\n\nЕскеретін жайттар:\n• ҰБТ-ға толық 4 сағат беріледі; балы ауыстырылатын пәндердің тапсырмаларын орындау-орындамау өз еркіңізде.\n• IB мен A Level балдары жекелеген пәндер бойынша бөлек ауыстырылмайды.\n• Балдар грант конкурсына немесе ақылы оқуға құжат қабылдау аяқталғанға дейін ауыстырылады."
},
{
"date": "2026-12-18",
"slug": "қаңтар-айында-өтетін-ұбт-ға-қатысу-үші-2",
"title": "Қаңтар ҰБТ-сына өтінім қабылдау: 20–30 желтоқсан",
"body": "Қаңтарда өтетін ҰБТ-ға өтінім қабылдау 20 желтоқсанда басталып, 30 желтоқсан сағат 18:00-ге дейін жалғасады. Өтінім app.testcenter.kz сайтында немесе UTO мобильді қосымшасында беріледі. Өтінім бергенде тестілеу пунктін, күн мен уақытты талапкер өзі таңдайды.\n\nТестілеу 10 қаңтар мен 10 ақпан аралығында өтеді.\n\n2027 жылғы ҰБТ форматы өзгермейді:\n• 3 міндетті пән және таңдау бойынша 2 бейіндік пән;\n• барлығы 120 тапсырма: Қазақстан тарихы — 20, Оқу сауаттылығы — 10, Математикалық сауаттылық — 10, әр бейіндік пән — 40;\n• ең жоғары балл — 140;\n• тестілеу уақыты — 4 сағат (240 минут); мүгедектігі бар талапкерлерге қосымша 40 минут беріледі.\n\nТестілеу бағдарламасында барлық талапкерге калькулятор, химиялық элементтердің периодтық кестесі және тұздардың ерігіштік кестесі қолжетімді болады.\n\nДайындыққа көмек ретінде ҰТО сайтында ұсынылатын әдебиеттер тізімі, Қазақстан тарихы мен Дүниежүзі тарихынан 100 негізгі дата, информатика терминдері, қазақ және орыс әдебиетінен міндетті шығармалар тізбесі жарияланған. Онлайн және офлайн байқау сынақтары да бар.\n\nШекті балды жинаса, қаңтар ҰБТ-сының сертификатымен ЖОО-ға ақылы негізде түсуге болады."
},
{
"date": "2026-12-20",
"slug": "ұбт-ға-тіркелу-бойынша-нұсқаулық-2",
"title": "ҰБТ-ға тіркелу нұсқаулығы",
"body": "Ұлттық тестілеу орталығы ҰБТ-ға өтінім беру (тіркелу) бойынша суретті нұсқаулық жариялады. Онда app.testcenter.kz сайтында өтінімді қадам-қадаммен қалай толтыру керегі көрсетілген.\n\nҚаңтар ҰБТ-сына өтінім 30 желтоқсан сағат 18:00-ге дейін қабылданады. Нұсқаулықты төмендегі дереккөз сілтемесі арқылы ашып көріңіз."
}
];
