/* ҰБТ MONITOR 2027 — сайт беті */
'use strict';

// ---------- Тұрақтылар ----------
const SUBJ = {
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
const PROFILE = Object.keys(SUBJ).filter((k) => !SUBJ[k].mand);
const TOTAL_THR = 50;
const ROLES = { director: 'Директор', deputy: 'Оқу ісінің орынбасары', specialist: 'Кәсіби бағдар беруші', class_teacher: 'Сынып жетекшісі',
  subject_teacher: 'Пән мұғалімі', student: 'Оқушы', parent: 'Ата-ана' };
const SEE_ALL = ['director', 'deputy', 'specialist'];
// Мектеп пәні → ҰБТ пәндері (пән мұғалімдерінің көрсеткіші үшін)
const SCHOOL_SUBJ = {
  'Қазақ тілі': ['R', 'KT', 'KA'], 'Қазақ тілі мен әдебиеті': ['R', 'KT', 'KA'], 'Алгебра': ['M', 'MAT'], 'Математика': ['M', 'MAT'],
  'Қазақстан тарихы': ['H', 'DT'], 'Тарих': ['H', 'DT'], 'Дүниежүзі тарихы': ['DT'], 'Құқық': ['KN'], 'Құқық негіздері': ['KN'],
  'Шетел тілі': ['SHT'], 'Ағылшын тілі': ['SHT'], 'Информатика': ['INF'], 'Физика': ['FIZ'], 'Химия': ['HIM'], 'Биология': ['BIO'],
  'География': ['GEO'], 'Орыс тілі': ['RT', 'RA'], 'Орыс тілі мен әдебиеті': ['RT', 'RA'], 'Оқу сауаттылығы': ['R'], 'Математикалық сауаттылық': ['M'],
};
const SCHOOL_SUBJ_LIST = ['Қазақ тілі', 'Алгебра', 'Қазақстан тарихы', 'Дүниежүзі тарихы', 'Құқық', 'Шетел тілі', 'Информатика', 'Физика', 'Химия', 'Биология', 'География', 'Орыс тілі'];
const SPEC_SUBJ = { 'Математика': ['MAT'], 'Физика': ['FIZ'], 'Химия': ['HIM'], 'Биология': ['BIO'], 'География': ['GEO'], 'Дүниежүзі тарихы': ['DT'],
  'Құқық негіздері': ['KN'], 'Қазақ тілі': ['KT'], 'Қазақ әдебиеті': ['KA'], 'Орыс тілі': ['RT'], 'Орыс әдебиеті': ['RA'], 'Шетел тілі': ['SHT'],
  'Информатика': ['INF'], 'Қазақ/Орыс тілі': ['KT', 'RT'], 'Қазақ/Орыс әдебиеті': ['KA', 'RA'], 'Физика/Биология': ['FIZ', 'BIO'] };

// ---------- Күй ----------
const ST = { token: null, me: null, B: null, pub: null, grant: null, year: null, charts: [] };
try { ST.token = localStorage.getItem('ubt_token'); } catch (e) { /* */ }
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const kk = (a, b) => String(a).localeCompare(String(b), 'kk');
const r1 = (x) => (x == null || Number.isNaN(x) ? null : Math.round(x * 10) / 10);
const avg = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : null);
const fmt = (x) => (x == null ? '—' : String(r1(x)).replace('.', ','));
const pct = (a, b) => (b ? Math.round(a / b * 1000) / 10 : 0);
const fdate = (d) => (d ? d.split('-').reverse().join('.') : '');

// ---------- Браузердегі кэш (беттер лезде ашылуы үшін) ----------
const LS = {
  get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* толса — елемейміз */ } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { /* */ } },
};
const bootKey = () => 'ubt_boot_' + (ST.year || 'cur');
function clearCache() { try { Object.keys(localStorage).filter((k) => k.startsWith('ubt_boot_')).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* */ } }

// ---------- Сервермен байланыс ----------
async function call(action, data) {
  let res;
  try {
    const r = await fetch(window.UBT_API_URL, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ token: ST.token, action, data: data || {} }) });
    res = await r.json();
  } catch (e) {
    throw new Error('Байланыс қатесі. Интернетті тексеріп, қайталаңыз.');
  }
  if (!res.ok) {
    if (res.status === 401 && action !== 'login') { setToken(null); ST.me = null; ST.B = null; location.hash = '#/login'; }
    throw new Error(res.error || 'Қате');
  }
  return res.data;
}
function setToken(t) { ST.token = t; try { t ? localStorage.setItem('ubt_token', t) : localStorage.removeItem('ubt_token'); } catch (e) { /* */ } if (!t) clearCache(); }

function toast(msg, err) {
  const d = document.createElement('div'); d.className = 'toast' + (err ? ' err' : ''); d.textContent = msg;
  document.body.appendChild(d); setTimeout(() => d.remove(), err ? 5000 : 2600);
}
async function act(fn, okMsg) {
  try { const r = await fn(); if (okMsg) toast(okMsg); return r; } catch (e) { toast(e.message, true); throw e; }
}
function modal(html, onMount) {
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal" role="dialog">${html}</div>`;
  document.body.appendChild(bg);
  const close = () => bg.remove();
  bg.addEventListener('click', (e) => { if (e.target === bg || e.target.closest('[data-close]')) close(); });
  if (onMount) onMount(bg.firstChild, close);
  const f = bg.querySelector('input,select,textarea'); if (f) f.focus();
  return close;
}
function credModal(c, title) {
  modal(`<h2>${esc(title || 'Логин дайын')}</h2>
    <p class="muted small">Бұл деректерді иесіне беріңіз. Құпиясөз қайта көрсетілмейді. Алғаш кіргенде жүйе оны ауыстыруды сұрайды.</p>
    <div class="cred" id="credBox"><div><b>${esc(c.name)}</b> — ${esc(ROLES[c.role] || '')}</div><div>Сайт: ${esc(location.origin + location.pathname)}</div>
    <div>Логин: <b>${esc(c.login)}</b></div><div>Құпиясөз: <b>${esc(c.password)}</b></div></div>
    <div class="acts"><button class="btn ghost" id="cpy">Көшіру</button><button class="btn ghost" id="prn">Басып шығару</button><button class="btn" data-close>Дайын</button></div>`, (m) => {
    $('#cpy', m).onclick = () => { navigator.clipboard && navigator.clipboard.writeText($('#credBox', m).innerText); toast('Көшірілді'); };
    $('#prn', m).onclick = () => { const w = window.open('', '_blank'); w.document.write(`<pre style="font:16px monospace;padding:20px">${esc($('#credBox', m).innerText)}</pre>`); w.print(); };
  });
}

// ---------- Деректер көмекшілері ----------
let IDX = {};
function reindex() {
  const B = ST.B; IDX = { stu: {}, cls: {}, test: {}, res: {}, resByStu: {} };
  if (!B) return;
  B.students.forEach((s) => { IDX.stu[s.id] = s; });
  B.classes.forEach((c) => { IDX.cls[c.id] = c; });
  B.tests.forEach((t) => { IDX.test[t.id] = t; });
  B.results.forEach((r) => {
    (IDX.res[r.test_id] = IDX.res[r.test_id] || {})[r.student_id] = r;
    (IDX.resByStu[r.student_id] = IDX.resByStu[r.student_id] || []).push(r);
  });
}
const role = () => (ST.me ? ST.me.role : null);
const isRO = () => !!(ST.B && ST.B.readonly);
const canEditClass = (cid) => !isRO() && (['director', 'specialist'].includes(role()) || (role() === 'class_teacher' && ST.me.class_id === Number(cid)));
const canEnter = () => !isRO() && ['director', 'specialist', 'class_teacher'].includes(role());
const canTests = () => !isRO() && ['director', 'specialist'].includes(role());
const clsName = (id) => (IDX.cls[id] || {}).name || '—';
const sortedTests = () => [...ST.B.tests].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id - b.id));
const hasScores = (r) => r && !r.absent && ['h', 'r', 'm', 's1', 's2'].some((k) => r[k] != null);
function activeStudents(classId) {
  return ST.B.students.filter((s) => (ST.B.readonly ? true : s.status === 'active') && (classId ? s.class_id === Number(classId) : true))
    .sort((a, b) => kk(a.name, b.name));
}
function calc(r) {
  const cr = !!r.creative;
  const v = (k) => r[k] || 0;
  const total = cr ? v('h') + v('r') : v('h') + v('r') + v('m') + v('s1') + v('s2');
  const fails = [];
  if (v('h') < 5) fails.push({ k: 'H', s: v('h') });
  if (v('r') < 3) fails.push({ k: 'R', s: v('r') });
  if (!cr) {
    if (v('m') < 3) fails.push({ k: 'M', s: v('m') });
    if (v('s1') < 5) fails.push({ k: r.p1, s: v('s1'), p: 1 });
    if (v('s2') < 5) fails.push({ k: r.p2, s: v('s2'), p: 2 });
  }
  const totalFail = !cr && total < TOTAL_THR;
  return { total, max: cr ? 30 : 140, creative: cr, fails, totalFail, passed: !totalFail && !fails.length };
}
function lastResult(sid, uptoTestId) {
  const order = sortedTests().map((t) => t.id);
  const lim = uptoTestId ? order.indexOf(Number(uptoTestId)) : order.length - 1;
  for (let i = lim; i >= 0; i--) { const r = (IDX.res[order[i]] || {})[sid]; if (hasScores(r)) return { r, t: IDX.test[order[i]] }; }
  return null;
}
function pairText(o) {
  if (o.creative) return 'Шығармашылық';
  return [o.p1, o.p2].map((k) => (SUBJ[k] ? SUBJ[k].name : '—')).join(' + ');
}
function pill(total, max, passed) {
  if (total == null) return '<span class="pill n">—</span>';
  return `<span class="pill ${passed ? 'g' : 'r'}" title="${max} балдан">${total}</span>`;
}
// Сынақ бойынша жиынтық (ҰБТ-ға қатыспайтындар есепке кірмейді)
function testRows(testId, classIds) {
  const set = classIds ? new Set(classIds.map(Number)) : null;
  const studs = activeStudents().filter((s) => !s.no_ubt && (!set || set.has(s.class_id)));
  return studs.map((s) => { const r = (IDX.res[testId] || {})[s.id]; return { s, r: hasScores(r) ? r : null, c: hasScores(r) ? calc(r) : null, absent: r && r.absent }; });
}
function summary(rows) {
  const t = rows.filter((x) => x.r);
  const nor = t.filter((x) => !x.c.creative), cre = t.filter((x) => x.c.creative);
  const totalFail = t.filter((x) => x.c.totalFail);
  const subjFail = t.filter((x) => x.c.fails.length);
  const realFail = t.filter((x) => !x.c.passed);
  return { all: rows.length, tested: t.length, nor: nor.length, cre: cre.length,
    sumAll: t.reduce((a, x) => a + x.c.total, 0), sumNor: nor.reduce((a, x) => a + x.c.total, 0),
    avgAll: avg(t.map((x) => x.c.total)), avgNor: avg(nor.map((x) => x.c.total)), avgCre: avg(cre.map((x) => x.c.total)),
    totalFail: totalFail.length, subjFail: subjFail.length, realFail: realFail.length, passed: t.length - realFail.length,
    passPct: pct(t.length - realFail.length, t.length), over100: nor.filter((x) => x.c.total >= 100).length };
}
function visibleClasses() { return ST.B.classes.filter((c) => ST.B.students.some((s) => s.class_id === c.id) || SEE_ALL.includes(role()) || ST.me.class_id === c.id); }
function latestTestWithResults(classIds) {
  const ts = sortedTests();
  let any = null;
  for (let i = ts.length - 1; i >= 0; i--) {
    const rows = testRows(ts[i].id, classIds); const n = rows.filter((x) => x.r).length;
    if (n && n >= rows.length * 0.5) return ts[i];
    if (n && !any) any = ts[i];
  }
  return any || ts[ts.length - 1] || null;
}

// ---------- Грант мүмкіндігі ----------
async function loadGrant() {
  if (!ST.grant) ST.grant = await fetch('data/mamandyq_grant.json').then((r) => r.json());
  return ST.grant;
}
function specMatches(g, o) {
  if (o.creative) return !!g.creative;
  if (g.creative || !o.p1 || !o.p2) return false;
  const a = SPEC_SUBJ[g.s1] || [], b = SPEC_SUBJ[g.s2] || [];
  return (a.includes(o.p1) && b.includes(o.p2)) || (a.includes(o.p2) && b.includes(o.p1));
}
function chance(score, est, creative) {
  if (est == null || score == null) return { c: 'n', text: '—' };
  if (creative) {
    const need = est - score;
    if (need > 100) return { c: 'r', need, text: 'мүмкін емес (100-ден асады)' };
    return { c: need < 70 ? 'g' : need <= 90 ? 'y' : 'r', need, text: `шығармашылықтан ~${Math.max(need, 0)} балл керек` };
  }
  const gap = est - score;
  return { c: gap <= 0 ? 'g' : gap <= 10 ? 'y' : 'r', gap, text: gap <= 0 ? `шамамен ${-gap} балл артық` : `${gap} балл жетпейді` };
}
const chanceCell = (ch) => (ch.c === 'n' ? '<span class="muted">—</span>' : `<span class="dot ${ch.c}"></span> <span class="small">${esc(ch.text)}</span>`);

// ---------- Рендер ----------
function destroyCharts() { ST.charts.forEach((c) => c.destroy()); ST.charts = []; }
function chart(canvas, cfg) {
  if (!window.Chart || !canvas) return;
  Chart.defaults.font.family = 'Inter, system-ui, sans-serif'; Chart.defaults.color = '#5b7076';
  ST.charts.push(new Chart(canvas, cfg));
}
const PALETTE = ['#043f4d', '#f2a93b', '#0b9b8a', '#e4572e', '#6c63ff', '#8c6d1f'];
function setMain(html) { destroyCharts(); $('#main').innerHTML = html; markBadges($('#main')); window.scrollTo(0, 0); }
// Алтын белгі / үздік аттестат үміткерлерінің аты-жөнін барлық бетте ерекшелеу
function markBadges(root) {
  if (!IDX.stu) return;
  $$('a[href^="#/student/"]', root).forEach((a) => {
    const s = IDX.stu[Number(a.getAttribute('href').split('/')[2])];
    if (!s || !s.badge) return;
    a.classList.add(s.badge === 'altyn' ? 'nm-altyn' : 'nm-uzdik');
    a.title = s.badge === 'altyn' ? 'Алтын белгіге үміткер' : 'Үздік аттестатқа үміткер';
  });
}
function testSelect(id, tests, sel, extra) {
  return `<select id="${id}" ${extra || ''}>${tests.map((t) => `<option value="${t.id}" ${Number(sel) === t.id ? 'selected' : ''}>${esc(t.name)} · ${fdate(t.date)}${t.status === 'archived' ? ' (архив)' : ''}</option>`).join('')}</select>`;
}
function classSelect(id, classes, sel, all) {
  return `<select id="${id}">${all ? `<option value="">Барлық сынып</option>` : ''}${classes.map((c) => `<option value="${c.id}" ${Number(sel) === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>`;
}
const subjOptions = (sel) => `<option value="">—</option>` + PROFILE.map((k) => `<option value="${k}" ${sel === k ? 'selected' : ''}>${SUBJ[k].name}</option>`).join('');

function renderChrome() {
  const logged = !!(ST.me && ST.B);
  $('#wrap').classList.toggle('public', !logged);
  $('#side').classList.remove('hidden');
  const tr = $('#topRight');
  const L = (h, ico, t) => `<a href="${h}" data-h="${h}"><span class="ico">${ico}</span>${t}</a>`;
  const markOn = () => { const h = location.hash || '#/'; $$('#side a, #topRight a.navl').forEach((a) => a.classList.toggle('on', h === a.dataset.h || (a.dataset.h.length > 2 && a.dataset.h !== '#/dash' && h.startsWith(a.dataset.h + '/')) || (a.dataset.h === '#/news' && h.startsWith('#/post/') && ST.postType === 'news') || (a.dataset.h === '#/announce' && h.startsWith('#/post/') && ST.postType === 'announce'))); };
  if (!logged) {
    const P = [['#/news', 'Жаңалықтар'], ['#/announce', 'Хабарландырулар'], ['#/kesteler', 'Дайындық кестесі']];
    tr.innerHTML = `<span class="pub-links">${P.map(([h, t]) => `<a class="btn ghost sm navl" href="${h}" data-h="${h}">${t}</a>`).join('')}</span><a class="btn sm" href="#/login">Кіру</a>`;
    $('#side').innerHTML = L('#/', '🏠', 'Басты бет') + L('#/news', '📰', 'Жаңалықтар') + L('#/announce', '📢', 'Хабарландырулар') + L('#/kesteler', '🗓️', 'Дайындық кестесі') + L('#/login', '🔐', 'Жүйеге кіру');
    markOn();
    return;
  }
  const yrs = ST.B.years || [];
  tr.innerHTML = `${SEE_ALL.includes(role()) && yrs.length > 1 ? `<select id="yearSel" class="small" title="Оқу жылы">${yrs.map((y) => `<option ${y === ST.B.year ? 'selected' : ''}>${y}</option>`).join('')}</select>` : `<span class="chip">${esc(ST.B.year)}</span>`}
    ${isRO() ? '<span class="chip amber">Архив — тек қарау</span>' : ''}
    <span class="small muted nowrap" title="${esc(ST.me.role_name)}">${esc(ST.me.name)}</span>
    <button class="btn ghost sm" id="pwBtn" title="Құпиясөзді ауыстыру">🔑</button><button class="btn ghost sm" id="outBtn">Шығу</button>`;
  $('#outBtn').onclick = async () => { try { await call('logout'); } catch (e) { /* */ } setToken(null); ST.me = null; ST.B = null; location.hash = '#/'; render(); };
  $('#pwBtn').onclick = () => passwordModal(false);
  const ys = $('#yearSel'); if (ys) ys.onchange = () => { ST.year = ys.value; if (bootFromCache()) { render(); refreshInBackground(); } else boot().then(render); };
  const r = role();
  let nav = '';
  if (r === 'student' || r === 'parent') {
    const s = ST.B.students[0];
    nav = L('#/dash', '🏠', r === 'parent' ? 'Баламның нәтижесі' : 'Менің нәтижелерім') + (s ? L('#/student/' + s.id, '🎯', 'Мақсат және мамандық') : '') + L('#/kesteler', '🗓️', 'Дайындық кестесі') + L('#/plans', '📑', 'Дайындық жоспарлары')
      + L('#/news', '📰', 'Жаңалықтар') + L('#/announce', '📢', 'Хабарландырулар');
  } else {
    nav = L('#/dash', '🏠', 'Басты бет');
    nav += r === 'class_teacher' ? L('#/class/' + ST.me.class_id, '👥', 'Менің сыныбым') : L('#/classes', '👥', 'Сыныптар');
    if (canEnter()) nav += L('#/enter', '✍️', 'Нәтиже енгізу');
    if (myTeachGroups().length) nav += L('#/mysubj', '📘', 'Менің пәндерім');
    nav += L('#/tests', '📋', 'Сынақтар') + L('#/analysis', '📊', 'Талдау') + L('#/teachers', '👩‍🏫', 'Пән мұғалімдері');
    nav += L('#/badges', '🥇', 'Алтын белгі / ҮА');
    if (r !== 'subject_teacher') nav += L('#/career', '🎓', 'Кәсіби бағдар') + L('#/reports', '🖨️', 'Есептер');
    nav += `<div class="grp">Ақпарат</div>` + L('#/news', '📰', 'Жаңалықтар') + L('#/announce', '📢', 'Хабарландырулар');
    nav += `<div class="grp">Басқару</div>` + L('#/kesteler', '🗓️', 'Дайындық кестесі') + L('#/plans', '📑', 'Дайындық жоспарлары');
    if (['director', 'specialist', 'class_teacher'].includes(r)) nav += L('#/users', '🔐', r === 'director' ? 'Пайдаланушылар' : 'Логиндер');
    if (r === 'director') nav += L('#/log', '🧾', 'Өзгерістер журналы') + L('#/year', '📦', 'Оқу жылы және архив');
  }
  $('#side').innerHTML = nav + `<div class="grp">${esc(ST.me.role_name)}</div><div class="small muted" style="padding:0 12px">${esc(ST.me.name)}${ST.me.class_name ? ', ' + esc(ST.me.class_name) : ''}<br>Логин: ${esc(ST.me.login)}</div>`;
  markOn();
}

// ---------- Беттер ----------
const PAGES = {};

async function loadPublic() {
  if (ST.pub) return ST.pub;
  const c = LS.get('ubt_pub');
  if (c) {
    ST.pub = c;
    call('public').then((p) => { const ch = JSON.stringify(p) !== JSON.stringify(c); ST.pub = p; LS.set('ubt_pub', p); if (ch && safeToRerender() && !(ST.me && ST.B && location.hash.startsWith('#/dash'))) render(); }).catch(() => {});
    return c;
  }
  ST.pub = await call('public'); LS.set('ubt_pub', ST.pub); return ST.pub;
}
PAGES.home = async () => {
  await loadPublic();
  const P = ST.pub, L = P.latest;
  const podium = (arr, max) => (arr && arr.length ? `<div class="podium">${[1, 0, 2].map((i) => arr[i] ? `<div class="pod p${i + 1}"><div class="medal">${i + 1}</div>
    <div class="nm">${esc(arr[i].name)}</div><div class="small muted">${esc(arr[i].class_name)}</div><div class="sc">${arr[i].total}</div><div class="tiny muted">${max} балдан</div></div>` : '<div></div>').join('')}</div>` : '<div class="empty">Нәтиже әлі енгізілмеген</div>');
  setMain(`
  <section class="hero">
    <div>
      <span class="chip">${esc(P.year)} оқу жылы</span>
      <h1>ҰБТ MONITOR 2027</h1>
      <p class="muted" style="font-size:16px;margin:0 0 14px">${esc(P.school)}<br>11-сынып оқушыларының сынама ҰБТ нәтижелері, кәсіби бағдар және дайындық кестесі.</p>
      <div class="row"><a class="btn" href="#/login">Жүйеге кіру</a><a class="btn ghost" href="#/kesteler">ҰБТ-ға дайындық кестесі</a></div>
      <div class="row" style="margin-top:16px"><span class="chip grey">${P.classes.length} сынып</span><span class="chip grey">${P.students_total} оқушы</span><span class="chip grey">${P.tests_count} сынақ</span></div>
    </div>
    <div class="center"><img src="logo.png" alt="Мектеп логотипі"></div>
  </section>
  ${P.news ? `<div class="grid g2" style="margin-top:20px">
    <div class="card"><div class="row between"><h2>📰 Жаңалықтар</h2><a class="small" href="#/news">Барлығы →</a></div>${newsMini(P.news.news)}</div>
    <div class="card"><div class="row between"><h2>📢 Хабарландырулар</h2><a class="small" href="#/announce">Барлығы →</a></div>${newsMini(P.news.announce)}</div>
  </div>` : ''}
  <div class="grid g2" style="margin-top:20px">
    <div class="card"><div class="row between"><h2>🏆 Үздік үштік</h2>${L ? `<span class="chip amber">${esc(L.name)} · ${fdate(L.date)}</span>` : ''}</div>
      <p class="small muted" style="margin-top:-4px">Соңғы сынақтың ең жоғары 3 нәтижесі (140 балдан)</p>${podium(L && L.top, 140)}</div>
    <div class="card"><div class="row between"><h2>🎨 Шығармашылық: үздік 3</h2>${L ? `<span class="chip amber">${esc(L.name)}</span>` : ''}</div>
      <p class="small muted" style="margin-top:-4px">Шығармашылық емтихан таңдағандар: тарих + оқу сауаттылығы (30 балдан)</p>${podium(L && L.top_creative, 30)}</div>
  </div>
  ${L ? `<div class="grid g3 st3" style="margin-top:16px"><div class="stat"><b>${L.tested}</b><span>соңғы сынаққа қатысты</span></div>
    <div class="stat"><b>${fmt(L.avg)}</b><span>орташа балл (140 балдан)</span></div>
    <div class="stat amber"><b>${P.classes.map((c) => c.name.replace('11 ', '')).join(' · ')}</b><span>11-сыныптар</span></div></div>` : ''}
  <div class="foot">© ${esc(P.school)} · ҰБТ MONITOR 2027</div>`);
};

PAGES.kesteler = async (arg) => {
  const P = await loadPublic();
  const classes = P.classes;
  const cid = Number(arg) || (ST.me && ST.me.class_id) || (classes[0] && classes[0].id);
  const rows = P.schedule.filter((x) => x.class_id === cid).sort((a, b) => a.sort - b.sort);
  const editable = ST.me && ST.B && canEditClass(cid);
  setMain(`<div class="row between"><h1>🗓️ ҰБТ-ға дайындық кестесі</h1>${editable ? `<a class="btn" href="#/schedule-edit/${cid}">Кестені өзгерту</a>` : ''}</div>
    <p class="muted">Апталық дайындық сабақтары. Кестені барлығы көре алады.</p>
    <div class="tabs">${classes.map((c) => `<button class="${c.id === cid ? 'on' : ''}" data-c="${c.id}">${esc(c.name)}</button>`).join('')}</div>
    <div class="card">${P.responsible && P.responsible[cid] ? `<p><b>Жауапты:</b> ${esc(P.responsible[cid])}</p>` : ''}
    ${rows.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>№</th><th>Пән</th><th>Күндері</th><th>Уақыты</th><th>Мұғалім</th><th>Кабинет</th></tr></thead><tbody>
    ${rows.map((r, i) => `<tr><td>${i + 1}</td><td><b>${esc(r.subject)}</b></td><td>${esc(r.days)}</td><td class="nowrap">${esc(r.time)}</td><td>${esc(r.teachers)}</td><td>${esc(r.room || '')}</td></tr>`).join('')}
    </tbody></table></div>` : '<div class="empty">Кесте әлі енгізілмеген</div>'}</div>`);
  $$('.tabs button').forEach((b) => { b.onclick = () => { location.hash = '#/kesteler/' + b.dataset.c; }; });
};

// ---------- Жаңалықтар мен хабарландырулар ----------
const NEWS_T = { news: { one: 'Жаңалық', many: 'Жаңалықтар', ico: '📰' }, announce: { one: 'Хабарландыру', many: 'Хабарландырулар', ico: '📢' } };
const canNews = () => !!(ST.me && ST.B && ['director', 'specialist'].includes(role()));
const photoUrl = (id, w) => (window.UBT_PHOTO_BASE ? window.UBT_PHOTO_BASE + id : `https://lh3.googleusercontent.com/d/${encodeURIComponent(id)}=w${w || 1000}`);
const photoAlt = (id, w) => `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w${w || 1000}`;
const imgTag = (id, w, cls) => `<img class="${cls || ''}" loading="lazy" decoding="async" src="${photoUrl(id, w)}" data-alt="${photoAlt(id, w)}" onerror="if(this.dataset.alt){this.src=this.dataset.alt;this.dataset.alt=''}" alt="">`;
const MONTHS = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'];
const ndate = (d) => { if (!d) return ''; const [y, m, dd] = d.split('-').map(Number); return `${dd} ${MONTHS[m - 1]} ${y}`; };
function richText(t) {
  return String(t || '').split(/\n{2,}/).map((p) => '<p>' + esc(p).replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)»"'])/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, '<br>') + '</p>').join('');
}
function newsMini(items) {
  if (!items || !items.length) return '<div class="empty">Әзірге жазба жоқ</div>';
  return `<div class="nmini">${items.map((n) => `<a class="nmi" href="#/post/${n.id}">${n.photos[0] ? imgTag(n.photos[0], 200, 'th') : ''}<div><b>${esc(n.title)}</b><span class="tiny muted">${ndate(n.date)}</span></div></a>`).join('')}</div>`;
}
function newsCard(n) {
  return `<a class="ncard${n.photos[0] ? '' : ' nophoto'}" href="#/post/${n.id}">${n.photos[0] ? `<div class="nimg">${imgTag(n.photos[0], 600)}${n.photos.length > 1 ? `<span class="ncount">📷 ${n.photos.length}</span>` : ''}</div>` : ''}
    <div class="nbody"><span class="tiny muted">${ndate(n.date)}${n.source ? ' · ' + esc(n.source) : ''}</span><h3>${esc(n.title)}</h3><p class="small">${esc(n.excerpt)}</p><span class="small more">Толық оқу →</span></div></a>`;
}
async function newsListPage(type) {
  const T = NEWS_T[type], key = 'ubt_nl_' + type;
  const head = `<div class="row between"><h1>${T.ico} ${T.many}</h1>${canNews() ? `<a class="btn" href="#/news-edit/new-${type}">+ ${T.one} қосу</a>` : ''}</div>
    <p class="muted">${type === 'announce' ? 'Ұлттық тестілеу орталығының және мектептің оқушыларға арналған хабарландырулары.' : 'Мектеп өміріндегі жаңалықтар.'} Барлығына ашық.</p>`;
  let items = [], total = 0;
  const draw = () => {
    setMainKeep(head + (items.length ? `<div class="nlist">${items.map(newsCard).join('')}</div>` : '<div class="empty">Әзірге жазба жоқ</div>')
      + (items.length < total ? '<div class="center" style="margin-top:16px"><button class="btn ghost" id="more">Тағы көрсету</button></div>' : ''));
    const m = $('#more');
    if (m) m.onclick = async () => { m.disabled = true; m.textContent = 'Жүктелуде…'; try { const r = await call('newsList', { type, offset: items.length, limit: 10 }); items = items.concat(r.items); total = r.total; draw(); } catch (e) { toast(e.message, true); m.disabled = false; } };
  };
  const c = LS.get(key);
  if (c) { items = c.items; total = c.total; draw(); }
  else setMain(head + '<div class="loader">Жүктелуде…</div>');
  const hash = location.hash;
  try {
    const r = await call('newsList', { type, offset: 0, limit: 10 });
    LS.set(key, r);
    if (location.hash !== hash) return;
    if (!c || JSON.stringify(c) !== JSON.stringify(r)) { items = r.items; total = r.total; draw(); }
  } catch (e) { if (!c) setMain(head + `<div class="empty">Қате: ${esc(e.message)}</div>`); }
}
function setMainKeep(html) { const y = window.scrollY; setMain(html); window.scrollTo(0, y); }
PAGES.news = () => newsListPage('news');
PAGES.announce = () => newsListPage('announce');
PAGES.post = async (arg) => {
  setMain('<div class="loader">Жүктелуде…</div>');
  const n = await call('newsGet', { id: Number(arg) });
  ST.postType = n.type; renderChrome();
  const T = NEWS_T[n.type];
  const ph = n.photos;
  setMain(`<div class="post">
    <div class="row between"><a href="#/${n.type}" class="small">← ${T.many}</a>${canNews() ? `<a class="btn ghost sm" href="#/news-edit/${n.id}">✏️ Өзгерту</a>` : ''}</div>
    <span class="chip ${n.type === 'announce' ? 'amber' : ''}" style="margin-top:12px">${T.ico} ${T.one}</span>
    <h1 style="margin-top:10px">${esc(n.title)}</h1>
    <p class="muted small">${ndate(n.date)}</p>
    ${ph.length ? `<div class="gal g${Math.min(ph.length, 5)}">${ph.map((id, i) => `<button class="gi" data-i="${i}">${imgTag(id, i === 0 ? 1200 : 600)}</button>`).join('')}</div>` : ''}
    <div class="ptext">${richText(n.body)}</div>
    ${n.source || n.source_url ? `<p class="src small">Дереккөз: ${n.source_url ? `<a href="${esc(n.source_url)}" target="_blank" rel="noopener">${esc(n.source || n.source_url)}</a>` : esc(n.source)}</p>` : ''}
  </div>`);
  $$('.gal .gi').forEach((b) => { b.onclick = () => lightbox(ph, Number(b.dataset.i)); });
};
function lightbox(ph, i) {
  const bg = document.createElement('div'); bg.className = 'lb';
  const show = () => { bg.innerHTML = `<img src="${photoUrl(ph[i], 1600)}" data-alt="${photoAlt(ph[i], 1600)}" onerror="if(this.dataset.alt){this.src=this.dataset.alt;this.dataset.alt=''}" alt="">
    ${ph.length > 1 ? `<button class="lbn p">‹</button><button class="lbn n">›</button><span class="lbc">${i + 1} / ${ph.length}</span>` : ''}<button class="lbx">✕</button>`; };
  show(); document.body.appendChild(bg);
  const close = () => { bg.remove(); document.removeEventListener('keydown', key); };
  const go = (d) => { i = (i + d + ph.length) % ph.length; show(); };
  const key = (e) => { if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); };
  document.addEventListener('keydown', key);
  bg.onclick = (e) => { if (e.target.classList.contains('p')) go(-1); else if (e.target.classList.contains('n')) go(1); else if (e.target.tagName !== 'IMG') close(); };
}
// Фотоны телефонның өзінде кішірейту: ұзын жағы 1280px, JPEG, ~150–300 КБ
async function compressPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('Суретті ашу мүмкін болмады: ' + file.name)); im.src = url; });
    let w = img.naturalWidth, h = img.naturalHeight; const k = Math.min(1, 1280 / Math.max(w, h)); w = Math.round(w * k); h = Math.round(h * k);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h);
    let q = 0.82, out = cv.toDataURL('image/jpeg', q);
    while (out.length > 420000 && q > 0.5) { q -= 0.1; out = cv.toDataURL('image/jpeg', q); }
    return out;
  } finally { URL.revokeObjectURL(url); }
}
PAGES['news-edit'] = async (arg) => {
  if (!canNews()) { setMain('<div class="empty">Жаңалықты тек директор мен кәсіби бағдар беруші қоса алады</div>'); return; }
  const isNew = arg.startsWith('new');
  let n = { type: arg === 'new-announce' ? 'announce' : 'news', title: '', body: '', date: new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10), photos: [], source: '', source_url: '' };
  if (!isNew) { setMain('<div class="loader">Жүктелуде…</div>'); n = await call('newsGet', { id: Number(arg) }); }
  let keep = [...n.photos], add = [];
  setMain(`<div class="post"><a href="${isNew ? '#/' + n.type : '#/post/' + n.id}" class="small">← Артқа</a>
    <h1 style="margin-top:10px">${isNew ? 'Жаңа жазба' : 'Жазбаны өзгерту'}</h1>
    <form class="form card" id="nf">
      <div class="grid g2"><label class="f">Түрі<select name="type"><option value="news" ${n.type === 'news' ? 'selected' : ''}>📰 Жаңалық</option><option value="announce" ${n.type === 'announce' ? 'selected' : ''}>📢 Хабарландыру</option></select></label>
      <label class="f">Күні<input type="date" name="date" value="${esc(n.date)}" required></label></div>
      <label class="f">Тақырып<input name="title" maxlength="200" value="${esc(n.title)}" required></label>
      <label class="f">Мәтін<textarea name="body" rows="12" maxlength="20000" required placeholder="Абзацтарды бос жолмен бөліңіз. Сілтемелер өздігінен басылатын болады.">${esc(n.body)}</textarea></label>
      <div><div class="small muted" style="font-weight:600;margin-bottom:6px">Фото (ең көбі 5) — телефонда автоматты түрде кішірейтіледі</div>
        <div class="phs" id="phs"></div>
        <label class="btn ghost sm" id="addPh" style="margin-top:8px">📷 Фото қосу<input type="file" accept="image/*" multiple hidden id="phIn"></label></div>
      <div class="grid g2"><label class="f">Дереккөз (міндетті емес)<input name="source" maxlength="200" value="${esc(n.source)}" placeholder="мыс.: Ұлттық тестілеу орталығы"></label>
      <label class="f">Дереккөз сілтемесі<input name="source_url" maxlength="500" value="${esc(n.source_url)}" placeholder="https://..."></label></div>
      <div class="row between"><div>${isNew ? '' : '<button type="button" class="btn danger" id="arch">Архивке жіберу</button>'}</div>
        <button class="btn" type="submit" id="sv">Сақтау</button></div>
    </form></div>`);
  ST.dirty = true;
  const drawPh = () => {
    $('#phs').innerHTML = keep.map((id) => `<div class="ph">${imgTag(id, 300)}<button type="button" data-k="${esc(id)}">✕</button></div>`).join('')
      + add.map((d, i) => `<div class="ph"><img src="${d}" alt=""><button type="button" data-a="${i}">✕</button></div>`).join('');
    $('#addPh').classList.toggle('hidden', keep.length + add.length >= 5);
    $$('#phs button').forEach((b) => { b.onclick = () => { if (b.dataset.k) keep = keep.filter((x) => x !== b.dataset.k); else add.splice(Number(b.dataset.a), 1); drawPh(); }; });
  };
  drawPh();
  $('#phIn').onchange = async (e) => {
    const files = [...e.target.files].slice(0, 5 - keep.length - add.length); e.target.value = '';
    if (!files.length) return;
    toast('Фото дайындалуда…');
    for (const f of files) { try { add.push(await compressPhoto(f)); } catch (er) { toast(er.message, true); } drawPh(); }
  };
  $('#nf').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target), btn = $('#sv'); btn.disabled = true; btn.textContent = add.length ? 'Фото жүктелуде…' : 'Сақталуда…';
    try {
      const r = await call('saveNews', { id: isNew ? null : n.id, type: fd.get('type'), title: fd.get('title'), body: fd.get('body'), date: fd.get('date'),
        source: fd.get('source'), source_url: fd.get('source_url'), keep_photos: keep, new_photos: add });
      newsCacheReset(); ST.dirty = false; toast('Сақталды'); location.hash = '#/post/' + r.id;
    } catch (er) { toast(er.message, true); btn.disabled = false; btn.textContent = 'Сақтау'; }
  };
  const ar = $('#arch');
  if (ar) ar.onclick = () => modal(`<h2>Архивке жіберу</h2><p>«${esc(n.title)}» сайттан алынады, бірақ өшпейді — деректер архивте сақталады.</p>
    <div class="acts"><button class="btn ghost" data-close>Болдырмау</button><button class="btn danger" id="ok">Архивке жіберу</button></div>`, (m, close) => {
    $('#ok', m).onclick = async () => { try { await call('archiveNews', { id: n.id }); newsCacheReset(); ST.dirty = false; close(); toast('Архивке жіберілді'); location.hash = '#/' + n.type; } catch (er) { toast(er.message, true); } };
  });
};
function newsCacheReset() { ST.pub = null; LS.del('ubt_pub'); LS.del('ubt_nl_news'); LS.del('ubt_nl_announce'); }

PAGES.login = async () => {
  if (ST.me && ST.B) { location.hash = '#/dash'; return; }
  setMain(`<div class="login-box card"><div class="center"><img src="logo.png" alt="" style="width:96px;height:96px"></div>
    <h2 class="center">Жүйеге кіру</h2>
    <form class="form" id="lf"><label class="f">Логин<input name="login" autocomplete="username" required autocapitalize="off"></label>
    <label class="f">Құпиясөз<input name="password" type="password" autocomplete="current-password" required></label>
    <button class="btn" type="submit">Кіру</button>
    <p class="small muted center">Логинді оқушы мен ата-анаға сынып жетекшісі, қызметкерлерге директор береді.</p></form></div>`);
  $('#lf').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target), btn = $('button', e.target); btn.disabled = true;
    try {
      const r = await call('login', { login: fd.get('login'), password: fd.get('password') });
      setToken(r.token); ST.me = r.me; await boot();
      location.hash = '#/dash'; render();
      if (ST.me.must_change) passwordModal(true);
    } catch (err) { toast(err.message, true); btn.disabled = false; }
  };
};

function passwordModal(forced) {
  modal(`<h2>${forced ? 'Құпиясөзді ауыстырыңыз' : 'Құпиясөзді ауыстыру'}</h2>
  ${forced ? '<p class="note">Бұл уақытша құпиясөз. Жұмысты жалғастыру үшін өзіңіз ойлап тапқан жаңа құпиясөз қойыңыз.</p>' : ''}
  <form class="form" id="pf"><label class="f">Қазіргі құпиясөз<input type="password" name="old" required autocomplete="current-password"></label>
  <label class="f">Жаңа құпиясөз (кемінде 6 таңба)<input type="password" name="p1" required minlength="6" autocomplete="new-password"></label>
  <label class="f">Жаңа құпиясөзді қайталаңыз<input type="password" name="p2" required minlength="6" autocomplete="new-password"></label>
  <div class="acts">${forced ? '' : '<button type="button" class="btn ghost" data-close>Болдырмау</button>'}<button class="btn">Сақтау</button></div></form>`, (m, close) => {
    if (forced) m.parentNode.onclick = null;
    $('#pf', m).onsubmit = async (e) => {
      e.preventDefault(); const fd = new FormData(e.target);
      if (fd.get('p1') !== fd.get('p2')) return toast('Жаңа құпиясөздер сәйкес емес', true);
      await act(() => call('changePassword', { old: fd.get('old'), password: fd.get('p1') }), 'Құпиясөз ауыстырылды');
      ST.me.must_change = false; close();
    };
  });
}

// --- Басты бет (кіргеннен кейін) ---
PAGES.dash = async () => {
  const r = role();
  if (r === 'student' || r === 'parent') { const s = ST.B.students[0]; return s ? PAGES.student(s.id, true) : setMain('<div class="empty">Оқушы табылмады</div>'); }
  const classes = visibleClasses();
  const cids = classes.map((c) => c.id);
  const t = latestTestWithResults(cids);
  if (!t) {
    setMain(`<h1>Қош келдіңіз, ${esc(ST.me.name)}!</h1><div class="empty">Әзірге сынақ жоқ. ${canTests() ? '<a href="#/tests">Алғашқы сынақты құрыңыз</a>.' : 'Кәсіби бағдар беруші сынақ құрғанда нәтижелер осында шығады.'}</div>`);
    return;
  }
  const rows = testRows(t.id, cids), sm = summary(rows);
  const top = rows.filter((x) => x.r && !x.c.creative).sort((a, b) => b.c.total - a.c.total).slice(0, 10);
  const tests = sortedTests().filter((x) => testRows(x.id, cids).some((y) => y.r));
  const unconfirmed = r === 'class_teacher' && !(IDX.cls[ST.me.class_id] || {}).confirmed;
  setMain(`<div class="row between"><h1>Басты бет</h1><span class="chip amber">Соңғы сынақ: ${esc(t.name)} · ${fdate(t.date)}</span></div>
  ${unconfirmed ? `<div class="note" style="margin-bottom:14px">Сынып тізімі әлі бекітілмеген. <a href="#/class/${ST.me.class_id}">Тізімді тексеріп, бекітіңіз</a>.</div>` : ''}
  <div class="grid g4">
    <div class="stat"><b>${sm.tested}<span class="small muted"> / ${sm.all}</span></b><span>сынаққа қатысты</span></div>
    <div class="stat"><b>${fmt(sm.avgNor)}</b><span>орташа балл (140-тан, шығармашылықсыз)</span></div>
    <div class="stat"><b>${sm.passPct}%</b><span>үлгерім (${sm.passed} оқушы өтті)</span></div>
    <div class="stat amber"><b>${sm.realFail}</b><span>шекті балдан өтпеді</span></div>
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3>Сыныптардың орташа балы</h3><div class="chart-box"><canvas id="c1"></canvas></div></div>
    <div class="card"><h3>Сынақтан сынаққа өзгеріс</h3><div class="chart-box"><canvas id="c2"></canvas></div></div>
  </div>
  <div class="card" style="margin-top:16px"><div class="row between"><h3>Үздік 10 оқушы</h3><a href="#/analysis/${t.id}" class="small">Толық талдау →</a></div>
  <div class="tbl-wrap"><table class="t"><thead><tr><th>№</th><th>Оқушы</th><th>Сынып</th><th>Бейіндік пәндер</th><th class="num">Балл</th></tr></thead><tbody>
  ${top.map((x, i) => `<tr><td>${i + 1}</td><td><a href="#/student/${x.s.id}">${esc(x.s.name)}</a></td><td>${esc(clsName(x.s.class_id))}</td><td class="small">${esc(pairText(x.r))}</td><td class="num">${pill(x.c.total, 140, x.c.passed)}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">Жоқ</td></tr>'}
  </tbody></table></div></div>`);
  chart($('#c1'), { type: 'bar', data: { labels: classes.map((c) => c.name), datasets: [{ label: 'Орташа балл', data: classes.map((c) => r1(summary(testRows(t.id, [c.id])).avgNor)), backgroundColor: '#0b6e76', borderRadius: 8 }] },
    options: { maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, suggestedMax: 140 } } } });
  chart($('#c2'), { type: 'line', data: { labels: tests.map((x) => x.name), datasets: classes.map((c, i) => ({ label: c.name, data: tests.map((x) => r1(summary(testRows(x.id, [c.id])).avgNor)), borderColor: PALETTE[i % 6], backgroundColor: PALETTE[i % 6], tension: .3 })) },
    options: { maintainAspectRatio: false, scales: { y: { beginAtZero: true, suggestedMax: 140 } } } });
};

// --- Сыныптар ---
PAGES.classes = async () => {
  const classes = visibleClasses();
  const t = latestTestWithResults(classes.map((c) => c.id));
  setMain(`<h1>Сыныптар</h1><div class="grid g4">${classes.map((c) => {
    const st = activeStudents(c.id);
    const sm = t ? summary(testRows(t.id, [c.id])) : null;
    return `<a class="card" href="#/class/${c.id}" style="text-decoration:none;color:inherit"><h2>${esc(c.name)}</h2>
      <div class="small muted">Сынып жетекшісі: ${esc(c.teacher || '—')}<br>Орынбасар: ${esc(c.deputy || '—')}</div>
      <div class="row" style="margin-top:10px"><span class="chip">${st.length} оқушы</span>${st.filter((s) => s.no_ubt).length ? `<span class="chip grey">${st.filter((s) => s.no_ubt).length} ҰБТ-ға қатыспайды</span>` : ''}
      ${c.confirmed ? '<span class="chip green">тізім бекітілген</span>' : '<span class="chip yellow">тізім бекітілмеген</span>'}</div>
      ${sm ? `<p class="small" style="margin:10px 0 0">Соңғы сынақ: орташа <b>${fmt(sm.avgNor)}</b>, үлгерім <b>${sm.passPct}%</b></p>` : ''}</a>`;
  }).join('')}</div>
  ${SEE_ALL.includes(role()) && ST.B.students.some((s) => !s.class_id) ? `<div class="card" style="margin-top:16px"><h3>Сыныбы белгісіз оқушылар</h3>${ST.B.students.filter((s) => !s.class_id).map((s) => `<a href="#/student/${s.id}">${esc(s.name)}</a>`).join(', ')}</div>` : ''}`);
};

PAGES.class = async (id) => {
  const c = IDX.cls[id]; if (!c) return setMain('<div class="empty">Сынып табылмады</div>');
  const edit = canEditClass(c.id);
  const showLeft = sessionStorage.getItem('showLeft') === '1';
  const studs = ST.B.students.filter((s) => s.class_id === c.id && (ST.B.readonly || s.status === 'active' || showLeft)).sort((a, b) => kk(a.name, b.name));
  const users = ST.B.users || [];
  const loginOf = (sid, rl) => users.find((u) => u.student_id === sid && u.role === rl && u.active);
  const canLogins = edit && ['director', 'specialist', 'class_teacher'].includes(role());
  setMain(`<div class="row between"><div><h1>${esc(c.name)} сыныбы</h1><p class="muted" style="margin-top:-6px">Сынып жетекшісі: ${esc(c.teacher || '—')} · Орынбасар: ${esc(c.deputy || '—')}</p></div>
    <div class="row">${edit ? `<button class="btn ghost" id="addS">+ Оқушы қосу</button>` : ''}
    ${edit && !c.confirmed ? `<button class="btn amber" id="conf">Тізімді бекіту</button>` : ''}${c.confirmed ? `<span class="chip green">Тізім бекітілген ${esc(String(c.confirmed).slice(0, 10).split('-').reverse().join('.'))}</span>` : ''}</div></div>
  ${!c.confirmed && edit ? `<div class="note" style="margin-bottom:14px">Бұл тізім алдын ала жасалған. Өз сыныбыңыздың оқушыларын тексеріңіз: басқа сыныптың оқушысы болса — «Өзгерту» арқылы сыныбын ауыстырыңыз, жетпесе — «Оқушы қосу». Соңында «Тізімді бекіту» батырмасын басыңыз.</div>` : ''}
  <div class="row" style="margin-bottom:10px"><label class="small"><input type="checkbox" id="showLeft" ${showLeft ? 'checked' : ''}> Архивтегі (шыққан) оқушыларды көрсету</label></div>
  <div class="tbl-wrap"><table class="t"><thead><tr><th>№</th><th>Аты-жөні</th><th>Бағыты</th><th class="num">Соңғы балл</th><th>Белгілер</th>${canLogins ? '<th>Логин</th>' : ''}${edit ? '<th></th>' : ''}</tr></thead><tbody>
  ${studs.map((s, i) => {
    const lr = lastResult(s.id); const cc = lr ? calc(lr.r) : null;
    const su = loginOf(s.id, 'student'), pu = loginOf(s.id, 'parent');
    return `<tr class="${s.no_ubt || s.status !== 'active' ? 'dim' : ''}"><td>${i + 1}</td><td class="nowrap"><a href="#/student/${s.id}">${esc(s.name)}</a></td>
    <td class="small">${esc(pairText(s))}</td><td class="num">${cc ? pill(cc.total, cc.max, cc.passed) : pill(null)}</td>
    <td>${s.no_ubt ? '<span class="chip grey">ҰБТ-ға қатыспайды</span> ' : ''}${s.badge === 'altyn' ? '<span class="chip amber">Алтын белгі</span> ' : ''}${s.badge === 'uzdik' ? '<span class="chip red">Үздік аттестат</span> ' : ''}${s.status === 'left' ? '<span class="chip red">архивте</span>' : ''}</td>
    ${canLogins ? `<td class="small nowrap"><span title="Оқушы логині" class="${su ? 'good' : 'muted'}">👤 ${su ? '✓' : '—'}</span> &nbsp; <span title="Ата-ана логині" class="${pu ? 'good' : 'muted'}">👪 ${pu ? '✓' : '—'}</span></td>` : ''}
    ${edit ? `<td class="nowrap right"><button class="btn ghost sm" data-menu="${s.id}">Әрекеттер ▾</button></td>` : ''}</tr>`;
  }).join('') || `<tr><td colspan="7" class="muted">Оқушы жоқ</td></tr>`}
  </tbody></table></div>`);
  $('#showLeft').onchange = (e) => { sessionStorage.setItem('showLeft', e.target.checked ? '1' : '0'); render(); };
  if ($('#addS')) $('#addS').onclick = () => studentModal(null, c.id);
  if ($('#conf')) $('#conf').onclick = async () => { if (!confirm(`${c.name} сыныбының тізімі дұрыс па? Бекітесіз бе?`)) return; await act(() => call('confirmClass', { class_id: c.id }), 'Тізім бекітілді'); await reload(); };
  $$('[data-menu]').forEach((b) => { b.onclick = () => studentActions(IDX.stu[b.dataset.menu], canLogins, loginOf); });
  bindLoginButtons();
};
function studentActions(s, canLogins, loginOf) {
  const su = loginOf(s.id, 'student'), pu = loginOf(s.id, 'parent');
  modal(`<h2>${esc(s.name)}</h2><p class="muted small" style="margin-top:-8px">${esc(clsName(s.class_id))} · ${esc(pairText(s))}</p>
    <div class="form">
      <button class="btn ghost" data-a="edit">✏️ Өзгерту (аты-жөні, сыныбы, бейіндік пәндер)</button>
      ${s.status === 'active' ? `<button class="btn ghost" data-a="noubt">${s.no_ubt ? '✅ ҰБТ-ға қатысады деп белгілеу' : '🚫 ҰБТ-ға қатыспайды деп белгілеу'}</button>` : ''}
      ${canLogins ? `<div class="row">${su ? `<span class="small">👤 Оқушы: <code>${esc(su.login)}</code></span><button class="btn ghost sm" data-reset="${su.id}">жаңа құпиясөз</button>` : `<button class="btn ghost" data-login="student" data-s="${s.id}">👤 Оқушыға логин ашу</button>`}</div>
      <div class="row">${pu ? `<span class="small">👪 Ата-ана: <code>${esc(pu.login)}</code> (${esc(pu.name)})</span><button class="btn ghost sm" data-reset="${pu.id}">жаңа құпиясөз</button>` : `<button class="btn ghost" data-login="parent" data-s="${s.id}">👪 Ата-анаға логин ашу</button>`}</div>` : ''}
      ${s.status === 'active' ? '<button class="btn danger" data-a="leave">📦 Мектептен шықты — архивке</button>' : '<button class="btn ghost" data-a="back">↩ Архивтен қайтару</button>'}
    </div><div class="acts"><button class="btn" data-close>Жабу</button></div>`, (m, close) => {
    const A = (k, f) => { const b = $(`[data-a="${k}"]`, m); if (b) b.onclick = f; };
    A('edit', () => { close(); studentModal(s); });
    A('noubt', async () => { close(); await act(() => call('setStudentStatus', { id: s.id, no_ubt: !s.no_ubt }), 'Сақталды'); await reload(); });
    A('leave', async () => { if (!confirm(`${s.name} мектептен шықты ма? Оқушы архивке жіберіледі (деректері сақталады).`)) return; close(); await act(() => call('setStudentStatus', { id: s.id, status: 'left' }), 'Архивке жіберілді'); await reload(); });
    A('back', async () => { close(); await act(() => call('setStudentStatus', { id: s.id, status: 'active' }), 'Қайтарылды'); await reload(); });
    $$('[data-login],[data-reset]', m).forEach((b) => b.addEventListener('click', () => close()));
    bindLoginButtons(m);
  });
}
function bindLoginButtons(root) {
  $$('[data-login]', root || document).forEach((b) => {
    b.onclick = async () => {
      const s = IDX.stu[b.dataset.s];
      if (b.dataset.login === 'parent') {
        modal(`<h2>Ата-анаға логин</h2><p class="muted small">${esc(s.name)} — ${esc(clsName(s.class_id))}. Логин ата-ананың өз аты-жөнінен жасалады.</p>
          <form class="form" id="pf"><label class="f">Ата-ананың аты-жөні<input name="name" required value="${esc(s.parent_name || '')}" placeholder="Мысалы: Абаева Жанар"></label>
          <div class="acts"><button type="button" class="btn ghost" data-close>Болдырмау</button><button class="btn">Логин ашу</button></div></form>`, (m, close) => {
          $('#pf', m).onsubmit = async (e) => { e.preventDefault(); const c = await act(() => call('createLogin', { kind: 'parent', student_id: s.id, name: new FormData(e.target).get('name') })); close(); await reload(); credModal(c, 'Ата-ана логині дайын'); };
        });
      } else {
        if (!confirm(`${s.name} үшін логин ашылсын ба?`)) return;
        const c = await act(() => call('createLogin', { kind: 'student', student_id: s.id })); await reload(); credModal(c, 'Оқушы логині дайын');
      }
    };
  });
  $$('[data-reset]', root || document).forEach((b) => {
    b.onclick = async () => {
      const u = (ST.B.users || []).find((x) => x.id === Number(b.dataset.reset));
      if (!confirm(`${u ? u.name : ''}: жаңа құпиясөз жасалсын ба? Ескісі жұмыс істемей қалады.`)) return;
      const c = await act(() => call('resetPassword', { user_id: Number(b.dataset.reset) })); credModal(c, 'Жаңа құпиясөз');
    };
  });
}
function studentModal(s, classId) {
  const classes = SEE_ALL.includes(role()) || role() === 'class_teacher' ? ST.B.classes : ST.B.classes;
  const cur = s || { name: '', class_id: classId, creative: 0, p1: '', p2: '', parent_name: '' };
  modal(`<h2>${s ? 'Оқушыны өзгерту' : 'Жаңа оқушы'}</h2><form class="form" id="sf">
    <label class="f">Аты-жөні<input name="name" required value="${esc(cur.name)}" placeholder="Тегі Аты"></label>
    <label class="f">Сыныбы<select name="class_id">${classes.map((c) => `<option value="${c.id}" ${c.id === cur.class_id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
    <label class="small"><input type="checkbox" name="creative" ${cur.creative ? 'checked' : ''}> Шығармашылық емтихан таңдаған (тек тарих + оқу сауаттылығы)</label>
    <div class="grid g2" id="pp"><label class="f">1-бейіндік пән<select name="p1">${subjOptions(cur.p1)}</select></label><label class="f">2-бейіндік пән<select name="p2">${subjOptions(cur.p2)}</select></label></div>
    <label class="f">Ата-ананың аты-жөні (міндетті емес)<input name="parent_name" value="${esc(cur.parent_name || '')}"></label>
    ${s && role() === 'class_teacher' ? '<p class="small muted">Оқушы басқа сыныптікі болса, сыныбын ауыстырыңыз — ол сол сыныптың тізіміне өтеді.</p>' : ''}
    <div class="acts"><button type="button" class="btn ghost" data-close>Болдырмау</button><button class="btn">Сақтау</button></div></form>`, (m, close) => {
    const f = $('#sf', m), tog = () => { $('#pp', m).style.display = f.creative.checked ? 'none' : ''; };
    f.creative.onchange = tog; tog();
    f.onsubmit = async (e) => {
      e.preventDefault(); const fd = new FormData(f);
      await act(() => call('saveStudent', { id: s ? s.id : null, name: fd.get('name'), class_id: Number(fd.get('class_id')), creative: f.creative.checked, p1: fd.get('p1'), p2: fd.get('p2'), parent_name: fd.get('parent_name') }), 'Сақталды');
      close(); await reload();
    };
  });
}

// --- Оқушы профилі ---
function studentAttendCard(s) {
  const rows = (ST.B.attend || []).filter((a) => a.student_id === s.id);
  if (!rows.length) return '';
  const by = {}; rows.forEach((a) => { (by[a.k] = by[a.k] || []).push(a); });
  return `<div class="card" style="margin-top:16px"><h3>🗓 Дайындық сабақтарына қатысу</h3>
    <div class="tbl-wrap"><table class="t"><thead><tr><th>Пән</th><th>Мұғалім</th><th class="num">Келді</th><th class="num">Қатысуы</th><th>Соңғы сабақтар</th></tr></thead><tbody>
    ${Object.entries(by).sort((a, b) => kk(SUBJ[a[0]].name, SUBJ[b[0]].name)).map(([k, list]) => { list.sort((a, b) => (a.date < b.date ? 1 : -1));
      const n = list.filter((a) => a.present).length, p = Math.round(n * 100 / list.length);
      return `<tr><td>${esc(SUBJ[k].name)}</td><td class="small">${esc([...new Set(list.map((a) => a.teacher))].join(', '))}</td><td class="num">${n} / ${list.length}</td>
        <td class="num"><b class="${p < 50 ? 'bad' : p >= 80 ? 'good' : ''}">${p}%</b></td>
        <td class="small">${list.slice(0, 8).map((a) => `<span class="chip ${a.present ? '' : 'red'}" title="${a.present ? 'келді' : 'келмеді'}">${fdate(a.date).slice(0, 5)} ${a.present ? '✓' : '✗'}</span>`).join(' ')}</td></tr>`; }).join('')}
    </tbody></table></div></div>`;
}
PAGES.student = async (id, asHome) => {
  const s = IDX.stu[id]; if (!s) return setMain('<div class="empty">Оқушы табылмады</div>');
  const G = await loadGrant();
  const tests = sortedTests();
  const rs = tests.map((t) => ({ t, r: (IDX.res[t.id] || {})[s.id] })).filter((x) => x.r);
  const lr = lastResult(s.id); const lc = lr ? calc(lr.r) : null;
  const me = role() === 'student';
  const specs = String(s.specs || '').split(',').filter(Boolean);
  const pairO = lr ? lr.r : s;
  const scoreFor = lc ? (lc.creative ? lc.total : lc.total) : null;
  const suit = G.groups.filter((g) => specMatches(g, pairO));
  const row = (g) => {
    const chG = chance(scoreFor, g.general && g.general.est, pairO.creative), chR = chance(scoreFor, g.rural && g.rural.est, pairO.creative);
    return `<tr><td class="nowrap"><b>${esc(g.code)}</b></td><td>${esc(g.name)}${specs.includes(g.code) ? ' <span class="chip amber">таңдалған</span>' : ''}</td><td class="num">${g.g26 ?? '—'}</td>
      <td class="num">${g.general && g.general.est != null ? g.general.est : '—'}</td><td>${chanceCell(chG)}</td><td class="num">${g.rural && g.rural.est != null ? g.rural.est : '—'}</td><td>${chanceCell(chR)}</td>
      ${me ? `<td><input type="checkbox" data-spec="${g.code}" ${specs.includes(g.code) ? 'checked' : ''}></td>` : ''}</tr>`;
  };
  const sortRank = (g) => { const e = g.general && g.general.est != null ? g.general.est : (g.rural && g.rural.est); return e == null ? 9999 : e; };
  const chosen = suit.filter((g) => specs.includes(g.code)), others = suit.filter((g) => !specs.includes(g.code)).sort((a, b) => sortRank(a) - sortRank(b));
  const goalGap = s.goal != null && lc ? s.goal - lc.total : null;
  setMain(`<div class="row between"><div><h1>${esc(s.name)}</h1><div class="row"><span class="chip">${esc(clsName(s.class_id))}</span><span class="chip grey">${esc(pairText(s))}</span>
    ${s.no_ubt ? '<span class="chip grey">ҰБТ-ға қатыспайды</span>' : ''}${s.badge === 'altyn' ? '<span class="chip amber">Алтын белгіге үміткер</span>' : ''}${s.badge === 'uzdik' ? '<span class="chip red">Үздік аттестатқа үміткер</span>' : ''}${(() => { const ci = chronicInfo(s); return ci.chronic ? ` <span class="chip red" title="Кемінде 2 сынақта шекті балға жетпеген">⚠ Ұдайы шекке жетпейді: ${ci.failed.length} / ${ci.done} сынақта</span>` : ''; })()}</div></div>
    ${!asHome && ST.B.classes.length && role() !== 'student' && role() !== 'parent' ? `<a class="btn ghost" href="#/class/${s.class_id}">← Сыныпқа</a>` : ''}</div>
  <div class="grid g4" style="margin-top:14px">
    <div class="stat"><b>${lc ? lc.total : '—'}<span class="small muted"> / ${lc ? lc.max : (s.creative ? 30 : 140)}</span></b><span>соңғы сынақ${lr ? ': ' + esc(lr.t.name) : ''}</span></div>
    <div class="stat"><b>${rs.filter((x) => hasScores(x.r)).length ? Math.max(...rs.filter((x) => hasScores(x.r)).map((x) => calc(x.r).total)) : '—'}</b><span>ең жоғары балл</span></div>
    <div class="stat"><b>${s.goal ?? '—'}</b><span>мақсат${goalGap != null ? (goalGap > 0 ? ` — ${goalGap} балл қалды` : ' — орындалды ✓') : ''}</span></div>
    <div class="stat ${lc && !lc.passed ? 'amber' : ''}"><b>${lc ? (lc.passed ? 'Өтті' : 'Өтпеді') : '—'}</b><span>шекті балл ${lc && lc.fails.length ? '(пән: ' + lc.fails.map((f) => SUBJ[f.k] ? (SUBJ[f.k].short || SUBJ[f.k].name) : '?').join(', ') + ')' : ''}</span></div>
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3>Нәтижелер динамикасы</h3><div class="chart-box"><canvas id="sc"></canvas></div></div>
    <div class="card"><h3>Сынақтар</h3><div class="tbl-wrap"><table class="t"><thead><tr><th>Сынақ</th><th class="num">Қ/тар</th><th class="num">О/сау</th><th class="num">М/сау</th><th>Бейіндік 1</th><th>Бейіндік 2</th><th class="num">Жалпы</th></tr></thead><tbody>
    ${rs.map(({ t, r }) => { if (r.absent) return `<tr class="dim"><td>${esc(t.name)}</td><td colspan="6">қатыспады</td></tr>`; const c = calc(r); const bad = (k, v, thr) => `<td class="num ${v != null && v < thr ? 'bad' : ''}">${v ?? '—'}</td>`;
      return `<tr><td>${esc(t.name)}<div class="tiny muted">${fdate(t.date)}</div></td>${bad('h', r.h, 5)}${bad('r', r.r, 3)}${c.creative ? '<td class="num muted">—</td><td colspan="2" class="small muted">шығармашылық</td>' : `${bad('m', r.m, 3)}<td class="small">${SUBJ[r.p1] ? SUBJ[r.p1].name : '—'}: <b class="${r.s1 < 5 ? 'bad' : ''}">${r.s1 ?? '—'}</b></td><td class="small">${SUBJ[r.p2] ? SUBJ[r.p2].name : '—'}: <b class="${r.s2 < 5 ? 'bad' : ''}">${r.s2 ?? '—'}</b></td>`}<td class="num">${pill(c.total, c.max, c.passed)}</td></tr>`; }).join('') || '<tr><td colspan="7" class="muted">Нәтиже әлі жоқ</td></tr>'}
    </tbody></table></div></div>
  </div>
  ${studentAttendCard(s)}
  <div class="card" style="margin-top:16px">
    <div class="row between"><h2>🎓 Мамандықтар және грант мүмкіндігі</h2>${me ? '<button class="btn" id="savePlan">Мақсатты сақтау</button>' : ''}</div>
    ${me ? `<div class="row" style="margin-bottom:12px"><label class="f">Менің мақсатым (балл)<input type="number" id="goal" min="0" max="${s.creative ? 130 : 140}" value="${s.goal ?? ''}" style="width:120px"></label><span class="small muted">Төмендегі тізімнен 3 мамандыққа дейін белгілеңіз.</span></div>` : ''}
    <p class="small muted">${pairO.creative ? 'Шығармашылық емтихан: мектептегі сынақта тек тарих пен оқу сауаттылығы (30 балл). Грант үшін екі шығармашылық емтиханнан (100 балл) қанша керек екені көрсетілген.' : `Бейіндік пәндер: <b>${esc(pairText(pairO))}</b>. Соңғы балл: <b>${scoreFor ?? '—'}</b>.`}
    «Болжамды шекті балл» — биылғы (2026–2027) грант саны былтырғы грант иегерлерінің тізіміне қойылып есептелген шамамен бал. Бұл болжам, нақты бал емес.</p>
    <div class="row small" style="margin:6px 0 10px"><span><span class="dot g"></span> шекті балдан жоғары</span><span><span class="dot y"></span> 10 балға дейін жетпейді</span><span><span class="dot r"></span> 10 балдан көп жетпейді</span></div>
    ${suit.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>Код</th><th>Мамандық тобы</th><th class="num">Грант 2026</th><th class="num">Жалпы конкурс</th><th>Мүмкіндік</th><th class="num">Ауыл квотасы</th><th>Мүмкіндік</th>${me ? '<th>Таңдау</th>' : ''}</tr></thead>
    <tbody>${chosen.concat(others).map(row).join('')}</tbody></table></div>` : '<div class="empty">Бейіндік пәндер таңдалмаған немесе сәйкес мамандық табылмады</div>'}
  </div>`);
  const ok = rs.filter((x) => hasScores(x.r));
  chart($('#sc'), { type: 'line', data: { labels: ok.map((x) => x.t.name), datasets: [{ label: 'Балл', data: ok.map((x) => calc(x.r).total), borderColor: '#043f4d', backgroundColor: '#043f4d', tension: .3 },
    ...(s.goal ? [{ label: 'Мақсат', data: ok.map(() => s.goal), borderColor: '#f2a93b', borderDash: [6, 4], pointRadius: 0 }] : []),
    ...(!(lc && lc.creative) ? [{ label: 'Шекті балл (50)', data: ok.map(() => 50), borderColor: '#d64545', borderDash: [3, 3], pointRadius: 0 }] : [])] },
    options: { maintainAspectRatio: false, scales: { y: { beginAtZero: true, suggestedMax: lc && lc.creative ? 30 : 140 } } } });
  if (me) {
    $$('[data-spec]').forEach((cb) => { cb.onchange = () => { if ($$('[data-spec]:checked').length > 3) { cb.checked = false; toast('Ең көбі 3 мамандық', true); } }; });
    $('#savePlan').onclick = async () => {
      await act(() => call('studentPlan', { goal: $('#goal').value, specs: $$('[data-spec]:checked').map((x) => x.dataset.spec) }), 'Сақталды'); await reload();
    };
  }
};

// --- Нәтиже енгізу ---
PAGES.enter = async (arg) => {
  if (!canEnter()) return setMain('<div class="empty">Нәтижені сынып жетекшісі мен кәсіби бағдар беруші енгізеді.</div>');
  const tests = sortedTests().filter((t) => t.status !== 'archived');
  if (!tests.length) return setMain(`<h1>Нәтиже енгізу</h1><div class="empty">Ашық сынақ жоқ. ${canTests() ? '<a href="#/tests">Сынақ құрыңыз</a>' : 'Кәсіби бағдар беруші сынақ құруы керек.'}</div>`);
  const [ta, ca] = String(arg || '').split('/');
  const classes = role() === 'class_teacher' ? ST.B.classes.filter((c) => c.id === ST.me.class_id) : ST.B.classes;
  const tid = Number(ta) || tests[tests.length - 1].id, cid = Number(ca) || classes[0].id;
  const studs = activeStudents(cid);
  const res = IDX.res[tid] || {};
  const rowHtml = (s, i) => {
    const r = res[s.id] || {};
    const cr = r.id ? !!r.creative : !!s.creative;
    const p1 = r.id ? r.p1 : s.p1, p2 = r.id ? r.p2 : s.p2;
    if (s.no_ubt) return `<tr class="dim"><td>${i + 1}</td><td>${esc(s.name)}</td><td colspan="9" class="small">ҰБТ-ға қатыспайды</td></tr>`;
    const inp = (k, max, v) => `<input class="sc" data-k="${k}" type="number" min="0" max="${max}" step="1" inputmode="numeric" value="${v ?? ''}">`;
    return `<tr data-sid="${s.id}"><td>${i + 1}</td><td class="nowrap"><a href="#/student/${s.id}">${esc(s.name)}</a></td>
      <td><label class="small nowrap"><input type="checkbox" data-k="creative" ${cr ? 'checked' : ''}> шығ.</label></td>
      <td class="pp"><select data-k="p1">${subjOptions(p1)}</select></td><td class="pp"><select data-k="p2">${subjOptions(p2)}</select></td>
      <td>${inp('h', 20, r.h)}</td><td>${inp('r', 10, r.r)}</td><td class="pp">${inp('m', 10, r.m)}</td><td class="pp">${inp('s1', 50, r.s1)}</td><td class="pp">${inp('s2', 50, r.s2)}</td>
      <td><label class="small"><input type="checkbox" data-k="absent" ${r.absent ? 'checked' : ''}> жоқ</label></td><td class="num tot"></td></tr>`;
  };
  setMain(`<h1>✍️ Нәтиже енгізу</h1>
  <div class="card no-print"><div class="row"><label class="f">Сынақ${testSelect('tSel', tests, tid)}</label><label class="f">Сынып${classSelect('cSel', classes, cid)}</label>
    <div class="sp" style="flex:1"></div><button class="btn" id="saveR">Сақтау</button></div>
    <p class="small muted" style="margin:10px 0 0">Ұпайлар: Қазақстан тарихы 0–20 (шегі 5), оқу сауаттылығы 0–10 (шегі 3), мат. сауаттылық 0–10 (шегі 3), бейіндік пәндер 0–50 (шегі 5), жалпы шегі 50. Шығармашылық таңдаған оқушыға тек тарих пен оқу сауаттылығы енгізіледі. Бейіндік пәнді өзгертсеңіз, сақтағанда жүйе «бекіту немесе өзгерту» деп сұрайды.</p></div>
  <div class="tbl-wrap" style="margin-top:14px"><table class="t" id="rt"><thead><tr><th>№</th><th>Оқушы</th><th>Бағыт</th><th>1-бейіндік</th><th>2-бейіндік</th><th class="num">Қ/тар<br><span class="tiny">/20</span></th><th class="num">О/сау<br><span class="tiny">/10</span></th><th class="num">М/сау<br><span class="tiny">/10</span></th><th class="num">Бейін 1<br><span class="tiny">/50</span></th><th class="num">Бейін 2<br><span class="tiny">/50</span></th><th>Қатыспады</th><th class="num">Жалпы</th></tr></thead>
  <tbody>${studs.map(rowHtml).join('') || '<tr><td colspan="12" class="muted">Оқушы жоқ</td></tr>'}</tbody></table></div>`);
  const upd = (tr) => {
    const g = (k) => $(`[data-k="${k}"]`, tr);
    const cr = g('creative').checked, ab = g('absent').checked;
    $$('.pp', tr).forEach((td) => { td.style.visibility = cr ? 'hidden' : ''; });
    $$('input.sc', tr).forEach((x) => { x.disabled = ab; const v = x.value === '' ? null : Number(x.value); const mx = Number(x.max);
      x.classList.toggle('cell-bad', v != null && (v < 0 || v > mx || !Number.isInteger(v))); });
    const r = { creative: cr, p1: g('p1').value, p2: g('p2').value };
    ['h', 'r', 'm', 's1', 's2'].forEach((k) => { r[k] = g(k).value === '' ? null : Number(g(k).value); });
    const any = ['h', 'r', 'm', 's1', 's2'].some((k) => r[k] != null);
    const c = calc(r);
    $('.tot', tr).innerHTML = ab ? '<span class="muted small">—</span>' : any ? pill(c.total, c.max, c.passed) : '';
  };
  $$('#rt tbody tr[data-sid]').forEach((tr) => { upd(tr); tr.addEventListener('input', () => { ST.dirty = true; upd(tr); }); tr.addEventListener('change', () => { ST.dirty = true; upd(tr); }); });
  $$('#rt input.sc').forEach((x, i, all) => { x.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); const n = all[i + 5] || all[i + 1]; if (n) n.focus(); } }); });
  const go = () => { location.hash = `#/enter/${$('#tSel').value}/${$('#cSel').value}`; };
  $('#tSel').onchange = go; $('#cSel').onchange = go;
  $('#saveR').onclick = async () => {
    const rows = []; const changed = [];
    for (const tr of $$('#rt tbody tr[data-sid]')) {
      const s = IDX.stu[tr.dataset.sid]; const g = (k) => $(`[data-k="${k}"]`, tr);
      const row = { student_id: s.id, creative: g('creative').checked, p1: g('p1').value || null, p2: g('p2').value || null, absent: g('absent').checked };
      ['h', 'r', 'm', 's1', 's2'].forEach((k) => { row[k] = g(k).value === '' ? null : Number(g(k).value); });
      if ($$('.cell-bad', tr).length) { toast(`${s.name}: ұпай қате`, true); return; }
      if (!row.creative && row.p1 && row.p1 === row.p2) { toast(`${s.name}: екі бейіндік пән бірдей`, true); return; }
      const any = row.absent || ['h', 'r', 'm', 's1', 's2'].some((k) => row[k] != null);
      if (!any && !(res[s.id] && res[s.id].id)) continue;
      if (row.creative !== !!s.creative || (!row.creative && (row.p1 !== (s.p1 || null) || row.p2 !== (s.p2 || null)))) changed.push({ s, row });
      rows.push(row);
    }
    const send = async (update) => {
      rows.forEach((r) => { r.update_profile = update && changed.some((c) => c.row === r); });
      const out = await act(() => call('saveResults', { test_id: tid, rows }));
      toast(`Сақталды: ${out.saved} оқушы`); await reload();
    };
    if (changed.length) {
      modal(`<h2>Бейіндік пәндер: бекіту немесе өзгерту</h2><p>Мына оқушылардың бағыты профиліндегіден басқа:</p><ul>${changed.map((c) => `<li><b>${esc(c.s.name)}</b>: ${esc(pairText(c.s))} → <b>${esc(pairText(c.row))}</b></li>`).join('')}</ul>
        <p class="small muted">«Өзгерту» — оқушының бейіндік пәндері осы сынақтан бастап жаңарады. «Тек осы сынаққа» — профиль өзгермейді.</p>
        <div class="acts"><button class="btn ghost" data-close>Болдырмау</button><button class="btn ghost" id="once">Тек осы сынаққа</button><button class="btn" id="chg">Өзгерту</button></div>`, (m, close) => {
        $('#once', m).onclick = () => { close(); send(false); }; $('#chg', m).onclick = () => { close(); send(true); };
      });
    } else await send(false);
  };
};

// --- Сынақтар ---
PAGES.tests = async () => {
  const tests = sortedTests();
  const cnt = (tid) => Object.values(IDX.res[tid] || {}).filter(hasScores).length;
  setMain(`<div class="row between"><h1>📋 Сынақтар</h1>${canTests() ? '<button class="btn" id="newT">+ Жаңа сынақ</button>' : ''}</div>
  <p class="muted">Сынақты кәсіби бағдар беруші құрады. Жаңа сынақ төрт сыныпқа бірдей ашылады.</p>
  <div class="tbl-wrap"><table class="t"><thead><tr><th>№</th><th>Атауы</th><th>Күні</th><th class="num">Нәтиже саны</th><th>Күйі</th><th></th></tr></thead><tbody>
  ${tests.map((t, i) => `<tr class="${t.status === 'archived' ? 'dim' : ''}"><td>${i + 1}</td><td><b>${esc(t.name)}</b></td><td>${fdate(t.date)}</td><td class="num">${cnt(t.id)}</td>
    <td>${t.status === 'archived' ? '<span class="chip grey">архив</span>' : '<span class="chip green">ашық</span>'}</td>
    <td class="nowrap"><a class="btn ghost sm" href="#/analysis/${t.id}">Талдау</a> ${canEnter() && t.status !== 'archived' ? `<a class="btn ghost sm" href="#/enter/${t.id}">Енгізу</a>` : ''} ${canTests() ? `<button class="btn ghost sm" data-et="${t.id}">Өзгерту</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="6" class="muted">Сынақ жоқ</td></tr>'}
  </tbody></table></div>`);
  const edit = (t) => modal(`<h2>${t ? 'Сынақты өзгерту' : 'Жаңа сынақ'}</h2><form class="form" id="tf">
    <label class="f">Атауы<input name="name" required value="${esc(t ? t.name : '')}" placeholder="Мысалы: Едутест 5, Қаңтар ҰБТ 2027"></label>
    <label class="f">Күні<input type="date" name="date" required value="${t ? t.date : new Date().toISOString().slice(0, 10)}"></label>
    ${t ? `<label class="small"><input type="checkbox" name="arch" ${t.status === 'archived' ? 'checked' : ''}> Архивке жіберу (нәтиже енгізу жабылады, деректер сақталады)</label>` : ''}
    <div class="acts"><button type="button" class="btn ghost" data-close>Болдырмау</button><button class="btn">Сақтау</button></div></form>`, (m, close) => {
    $('#tf', m).onsubmit = async (e) => { e.preventDefault(); const f = e.target; await act(() => call('saveTest', { id: t ? t.id : null, name: f.name.value, date: f.date.value, status: f.arch && f.arch.checked ? 'archived' : 'active' }), 'Сақталды'); close(); await reload(); };
  });
  if ($('#newT')) $('#newT').onclick = () => edit(null);
  $$('[data-et]').forEach((b) => { b.onclick = () => edit(IDX.test[b.dataset.et]); });
};

// --- Талдау ---
PAGES.analysis = async (arg) => {
  const classes = visibleClasses(); const cidsAll = classes.map((c) => c.id);
  const tests = sortedTests();
  if (!tests.length) return setMain('<h1>Талдау</h1><div class="empty">Сынақ жоқ</div>');
  const [ta, ca] = String(arg || '').split('/');
  const t = IDX.test[ta] || latestTestWithResults(cidsAll);
  const cids = ca ? [Number(ca)] : cidsAll;
  const mode = ST.anaMode || 'all';
  const isCre = (x) => (x.r ? !!x.r.creative : !!x.s.creative);
  const modeOk = (x) => mode === 'all' || (mode === 'cre' ? isCre(x) : !isCre(x));
  const rows = testRows(t.id, cids).filter(modeOk), sm = summary(rows), tested = rows.filter((x) => x.r);
  const allTests = tests.filter((x) => x.status !== 'archived');
  const chron = activeStudents().filter((s) => !s.no_ubt && cids.includes(s.class_id)).map((s) => ({ s, ci: chronicInfo(s) }))
    .filter((x) => x.ci.chronic && (mode === 'all' || (mode === 'cre' ? !!(x.ci.last && x.ci.last.r.creative) : !(x.ci.last && x.ci.last.r.creative))))
    .sort((a, b) => b.ci.failed.length - a.ci.failed.length || kk(a.s.name, b.s.name));
  const prevT = tests[tests.indexOf(t) - 1];
  const subjStats = ['H', 'R', 'M', ...PROFILE].map((k) => {
    const vals = [];
    tested.forEach((x) => { const r = x.r; if (SUBJ[k].mand) { if (k === 'M' && r.creative) return; const v = r[{ H: 'h', R: 'r', M: 'm' }[k]]; vals.push(v || 0); } else { if (r.creative) return; if (r.p1 === k) vals.push(r.s1 || 0); if (r.p2 === k) vals.push(r.s2 || 0); } });
    return { k, n: vals.length, avg: avg(vals), low: vals.filter((v) => v < SUBJ[k].thr).length, pct: avg(vals) != null ? pct(avg(vals), SUBJ[k].max) : null };
  }).filter((x) => x.n);
  const buckets = (mode === 'cre' ? [[0, 9], [10, 14], [15, 19], [20, 24], [25, 30]] : [[0, 49], [50, 69], [70, 89], [90, 109], [110, 140]])
    .map(([a, b]) => ({ l: `${a}–${b}`, n: tested.filter((x) => (mode === 'cre' ? x.c.creative : !x.c.creative) && x.c.total >= a && x.c.total <= b).length }));
  const fails = tested.filter((x) => !x.c.passed).sort((a, b) => a.c.total - b.c.total);
  const prog = prevT ? tested.map((x) => { const p = (IDX.res[prevT.id] || {})[x.s.id]; return hasScores(p) && !!p.creative === !!x.r.creative ? { x, d: x.c.total - calc(p).total } : null; }).filter(Boolean).sort((a, b) => b.d - a.d) : [];
  setMain(`<h1>📊 Талдау</h1>
  <div class="card no-print"><div class="row"><label class="f">Сынақ${testSelect('tSel', tests, t.id)}</label><label class="f">Сынып${classSelect('cSel', classes, ca, cidsAll.length > 1)}</label><div style="flex:1"></div><button class="btn ghost" onclick="window.print()">Басып шығару</button></div>
    <div class="tabs" id="mTabs" style="margin-top:10px">${[['all', 'Жалпы'], ['nor', 'Шығармашылықсыз'], ['cre', 'Тек шығармашылық']].map(([m, l]) => `<button class="${mode === m ? 'on' : ''}" data-m="${m}">${l}</button>`).join('')}</div></div>
  ${mode !== 'all' ? `<p class="small muted" style="margin:8px 0 0">Көрсетілгені: <b>${mode === 'cre' ? 'тек шығармашылық бағыттағы оқушылар (30 балдан)' : 'шығармашылық бағыттағыларсыз (140 балдан)'}</b></p>` : ''}
  <div class="grid g4" style="margin-top:14px">
    <div class="stat"><b>${sm.tested}<span class="small muted"> / ${sm.all}</span></b><span>тапсырды (ҰБТ-ға қатыспайтындарсыз)</span></div>
    <div class="stat"><b>${fmt(sm.avgNor)}</b><span>орташа балл, шығармашылықсыз (${sm.nor} оқушы)</span></div>
    <div class="stat"><b>${fmt(sm.avgCre)}</b><span>шығармашылық орташасы /30 (${sm.cre} оқушы)</span></div>
    <div class="stat amber"><b>${sm.passPct}%</b><span>үлгерім · ${sm.realFail} өтпеді · ${sm.over100} оқушы 100+</span></div>
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3>Пәндер бойынша</h3><div class="tbl-wrap"><table class="t"><thead><tr><th>Пән</th><th class="num">Тапсырды</th><th class="num">Орташа</th><th class="num">Сапа %</th><th class="num">Шекке жетпеді</th></tr></thead><tbody>
      ${subjStats.map((x) => `<tr><td>${SUBJ[x.k].name}</td><td class="num">${x.n}</td><td class="num">${fmt(x.avg)} <span class="tiny muted">/${SUBJ[x.k].max}</span></td><td class="num">${x.pct}%</td><td class="num ${x.low ? 'bad' : ''}">${x.low}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="card"><h3>Балл бойынша бөлініс (${mode === 'cre' ? 'шығармашылық, 30 балдан' : '140 балдан'})</h3><div class="chart-box"><canvas id="bk"></canvas></div></div>
  </div>
  ${cidsAll.length > 1 && !ca ? `<div class="card" style="margin-top:16px"><h3>Сыныптарды салыстыру</h3><div class="tbl-wrap"><table class="t"><thead><tr><th>Сынып</th><th class="num">Оқушы</th><th class="num">Тапсырды</th><th class="num">Орташа</th><th class="num">Шығарм. орт.</th><th class="num">Шекті балдан өтпеді</th><th class="num">Пән бойынша</th><th class="num">Үлгерім %</th><th class="num">100+</th></tr></thead><tbody>
    ${classes.map((c) => { const q = summary(testRows(t.id, [c.id]).filter(modeOk)); return `<tr><td><a href="#/analysis/${t.id}/${c.id}">${esc(c.name)}</a></td><td class="num">${q.all}</td><td class="num">${q.tested}</td><td class="num"><b>${fmt(q.avgNor)}</b></td><td class="num">${fmt(q.avgCre)}</td><td class="num">${q.totalFail}</td><td class="num">${q.subjFail}</td><td class="num">${q.passPct}%</td><td class="num">${q.over100}</td></tr>`; }).join('')}
    <tr><td><b>Мектеп</b></td><td class="num">${sm.all}</td><td class="num">${sm.tested}</td><td class="num"><b>${fmt(sm.avgNor)}</b></td><td class="num">${fmt(sm.avgCre)}</td><td class="num">${sm.totalFail}</td><td class="num">${sm.subjFail}</td><td class="num">${sm.passPct}%</td><td class="num">${sm.over100}</td></tr></tbody></table></div></div>` : ''}
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3>Шекті балдан өтпегендер (${fails.length})</h3>
      <div class="tabs" id="fTabs"><button class="on" data-f="all">Барлығы (${fails.length})</button><button data-f="tot">Жалпы балл < 50 (${fails.filter((x) => x.c.totalFail).length})</button><button data-f="subj" title="Жалпы балы 50-ден жоғары, бірақ пәннен шекке жетпеген">Тек пән бойынша (${fails.filter((x) => !x.c.totalFail).length})</button></div>
      <div class="tbl-wrap"><table class="t" id="fTbl"><thead><tr><th>Оқушы</th><th>Сынып</th><th>Себебі</th><th class="num">Балл</th></tr></thead><tbody>
      ${fails.map((x) => `<tr data-f="${x.c.totalFail ? 'tot' : 'subj'}"><td><a href="#/student/${x.s.id}">${esc(x.s.name)}</a></td><td>${esc(clsName(x.s.class_id))}</td><td class="small">${[x.c.totalFail ? 'жалпы < 50' : '', ...x.c.fails.map((f) => `${SUBJ[f.k] ? (SUBJ[f.k].short || SUBJ[f.k].name) : 'бейін'}: ${f.s}`)].filter(Boolean).join('; ')}</td><td class="num">${pill(x.c.total, x.c.max, false)}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">Жоқ 🎉</td></tr>'}</tbody></table></div></div>
    <div class="card"><h3>Алдыңғы сынақпен салыстыру${prevT ? ` <span class="small muted">(${esc(prevT.name)})</span>` : ''}</h3>${prog.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>Оқушы</th><th>Сынып</th><th class="num">Балл</th><th class="num">Өзгеріс</th></tr></thead><tbody>
      ${(prog.length > 20 ? [...prog.slice(0, 10), null, ...prog.slice(-10)] : prog).map((p) => !p ? `<tr><td colspan="4" class="center muted small">… ${prog.length - 20} оқушы …</td></tr>` : `<tr><td><a href="#/student/${p.x.s.id}">${esc(p.x.s.name)}</a></td><td>${esc(clsName(p.x.s.class_id))}</td><td class="num">${p.x.c.total}</td><td class="num ${p.d > 0 ? 'good' : p.d < 0 ? 'bad' : ''}">${p.d > 0 ? '+' : ''}${p.d}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Салыстыратын алдыңғы нәтиже жоқ</div>'}</div>
  </div>
  <div class="card" style="margin-top:16px"><h3>⚠ Ұдайы шекке жетпейтіндер (${chron.length})</h3>
    <p class="small muted" style="margin-top:-6px">Кемінде 2 сынақта жалпы балы 50-ге жетпеген немесе бір пәннен шекті балға жетпеген оқушылар (барлық сынақтар бойынша).</p>
    <div class="tbl-wrap"><table class="t"><thead><tr><th>Оқушы</th><th>Сынып</th><th class="num">Өтпеген</th><th>Қай сынақтарда</th><th>Себебі (неше рет)</th><th class="num">Соңғы балл</th></tr></thead><tbody>
    ${chron.map(({ s, ci }) => `<tr><td><a href="#/student/${s.id}">${esc(s.name)}</a></td><td class="nowrap">${esc(clsName(s.class_id))}</td><td class="num"><b class="bad">${ci.failed.length}</b><span class="tiny muted"> / ${ci.done}</span></td>
      <td class="small">${ci.failed.map((x) => `№${allTests.indexOf(x.t) + 1}`).join(', ')}</td>
      <td class="small">${[ci.totalLow ? `жалпы < 50: ${ci.totalLow}` : '', ...Object.entries(ci.subj).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${(SUBJ[k] || {}).short || (SUBJ[k] || {}).name || 'бейін'}: ${n}`)].filter(Boolean).join('; ')}</td>
      <td class="num">${ci.last ? pill(ci.last.c.total, ci.last.c.max, ci.last.c.passed) : '—'}</td></tr>`).join('') || '<tr><td colspan="6" class="muted">Жоқ 🎉</td></tr>'}
    </tbody></table></div>
    <p class="tiny muted" style="margin-top:8px">${allTests.map((x, i) => `№${i + 1} — ${esc(x.name)}`).join(' · ')}</p></div>`);
  const go = () => { location.hash = `#/analysis/${$('#tSel').value}${$('#cSel').value ? '/' + $('#cSel').value : ''}`; };
  $$('#mTabs button').forEach((b) => { b.onclick = () => { ST.anaMode = b.dataset.m; render(); }; });
  $('#tSel').onchange = go; $('#cSel').onchange = go;
  $$('#fTabs button').forEach((b) => { b.onclick = () => { $$('#fTabs button').forEach((y) => y.classList.toggle('on', y === b)); $$('#fTbl tbody tr[data-f]').forEach((tr) => { tr.style.display = b.dataset.f === 'all' || tr.dataset.f === b.dataset.f ? '' : 'none'; }); }; });
  chart($('#bk'), { type: 'bar', data: { labels: buckets.map((b) => b.l), datasets: [{ label: 'Оқушы саны', data: buckets.map((b) => b.n), backgroundColor: ['#d64545', '#e8b021', '#0b9b8a', '#0b6e76', '#043f4d'], borderRadius: 8 }] },
    options: { maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } } });
};

// --- Пән мұғалімдері ---
function teacherIndicators(t, classIds) {
  const set = new Set(classIds);
  const tch = (ST.B.teachers || []).filter((x) => x.active !== 0 && set.has(x.class_id));
  const groups = {};
  tch.forEach((x) => {
    const keys = SCHOOL_SUBJ[x.subject] || [];
    keys.forEach((k) => { const g = (groups[x.name + '|' + k] = groups[x.name + '|' + k] || { name: x.name, k, classes: new Set() }); g.classes.add(x.class_id); });
  });
  return Object.values(groups).map((g) => {
    // Мұғалім тек өз пәнін тапсыратын оқушыларға жауап береді:
    // міндетті пәндер — барлығы (мат. сауаттылық — шығармашылықтан басқасы), бейіндік пән — сол пәнді таңдағандар ғана
    const mine = (x) => {
      const r = x.r, creative = r ? !!r.creative : !!x.s.creative;
      if (SUBJ[g.k].mand) return !(g.k === 'M' && creative);
      if (creative) return false;
      const p = r ? [r.p1, r.p2] : [x.s.p1, x.s.p2];
      return p.includes(g.k);
    };
    const rows = testRows(t.id, [...g.classes]).filter(mine).filter((x) => ownerOk(x.s.class_id, g.k, x.s.id, g.name));
    const vals = [];
    rows.forEach((x) => { if (!x.r) return; const r = x.r;
      if (SUBJ[g.k].mand) { const v = r[{ H: 'h', R: 'r', M: 'm' }[g.k]]; if (v != null) vals.push(v); }
      else { if (r.p1 === g.k && r.s1 != null) vals.push(r.s1); if (r.p2 === g.k && r.s2 != null) vals.push(r.s2); } });
    return { name: g.name, k: g.k, subject: SUBJ[g.k].name, classes: [...g.classes].map(clsName).join(', '), taught: rows.length, tested: vals.length, sum: vals.reduce((a, b) => a + b, 0), avg: avg(vals), low: vals.filter((v) => v < SUBJ[g.k].thr).length, ok: vals.filter((v) => v >= SUBJ[g.k].thr).length };
  }).filter((x) => x.taught > 0).sort((a, b) => kk(a.name, b.name) || kk(a.subject, b.subject));
}
// ---------- Алтын белгі / үздік аттестат үміткерлерінің мониторингі ----------
PAGES.badges = async () => {
  const tests = sortedTests().filter((t) => t.status !== 'archived');
  const vis = new Set(visibleClasses().map((c) => c.id));
  const cand = activeStudents().filter((s) => s.badge && vis.has(s.class_id));
  const info = (s) => {
    const seq = tests.map((t) => { const r = (IDX.res[t.id] || {})[s.id]; return { t, r, c: hasScores(r) ? calc(r) : null, absent: !!(r && r.absent) }; });
    const done = seq.filter((x) => x.c);
    const last = done[done.length - 1], prev = done[done.length - 2];
    const totals = done.map((x) => x.c.total);
    const flags = [];
    if (last && !last.c.passed) flags.push({ c: 'red', t: 'соңғы сынақта шекті балдан өтпеді' });
    if (last && last.c.fails.length) flags.push({ c: 'red', t: 'шекке жетпеген пән: ' + last.c.fails.map((f) => (SUBJ[f.k] || {}).short || (SUBJ[f.k] || {}).name || 'бейін').join(', ') });
    if (last && prev && last.c.total < prev.c.total) flags.push({ c: 'yellow', t: `балы төмендеді (${prev.c.total} → ${last.c.total})` });
    const miss = seq.filter((x) => !x.c).length;
    if (miss) flags.push({ c: 'grey', t: `${miss} сынаққа қатыспаған` });
    if (!done.length) flags.push({ c: 'grey', t: 'нәтиже жоқ' });
    return { s, seq, last, prev, avg: avg(totals), best: totals.length ? Math.max(...totals) : null, flags };
  };
  const cell = (x) => x.c ? `<td class="num">${pill(x.c.total, x.c.max, x.c.passed)}</td>` : `<td class="num muted small">${x.absent ? 'қ/м' : '—'}</td>`;
  const block = (badge, title, cls) => {
    const list = cand.filter((s) => s.badge === badge).map(info).sort((a, b) => kk(clsName(a.s.class_id), clsName(b.s.class_id)) || kk(a.s.name, b.s.name));
    const subjRow = (i) => { if (!i.last) return '<span class="muted">—</span>'; const r = i.last.r, c = i.last.c;
      const parts = [['Қ/тар', r.h, 5], ['О/сау', r.r, 3]].concat(c.creative ? [] : [['М/сау', r.m, 3], [(SUBJ[r.p1] || {}).name || '1-бейін', r.s1, 5], [(SUBJ[r.p2] || {}).name || '2-бейін', r.s2, 5]]);
      return parts.map(([n, v, thr]) => `<span class="${v != null && v < thr ? 'bad' : ''}">${esc(n)}: ${v ?? '—'}</span>`).join(' · '); };
    return `<div class="card" style="margin-top:16px"><div class="row between"><h2><span class="${cls}">${title}</span></h2><span class="chip ${badge === 'altyn' ? 'amber' : 'red'}">${list.length} оқушы</span></div>
    ${list.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>Оқушы</th><th>Сынып</th>${tests.map((t, i) => `<th class="num" title="${esc(t.name)}">№${i + 1}</th>`).join('')}<th class="num">Орташа</th><th class="num">Ең жоғары</th><th>Назар аудару керек</th></tr></thead><tbody>
    ${list.map((i) => `<tr><td><a href="#/student/${i.s.id}">${esc(i.s.name)}</a><div class="tiny muted">${esc(pairText(i.s))}</div></td><td class="nowrap">${esc(clsName(i.s.class_id))}</td>${i.seq.map(cell).join('')}<td class="num"><b>${fmt(i.avg)}</b></td><td class="num">${i.best ?? '—'}</td>
      <td class="small">${i.flags.length ? i.flags.map((f) => `<span class="chip ${f.c}" style="margin:1px 0">${esc(f.t)}</span>`).join(' ') : '<span class="chip green">тұрақты</span>'}</td></tr>
      <tr class="sub"><td colspan="${5 + tests.length}" class="tiny muted">Соңғы сынақ${i.last ? ` (${esc(i.last.t.name)})` : ''}: ${subjRow(i)}</td></tr>`).join('')}
    </tbody></table></div>
    <div class="chart-box" style="margin-top:14px"><canvas id="ch_${badge}"></canvas></div>` : '<div class="empty">Үміткер белгіленбеген</div>'}</div>`;
  };
  setMain(`<h1>🥇 Алтын белгі және үздік аттестат</h1>
  <p class="muted">Үміткерлердің әр сынақтағы жалпы балы (140 балдан; шығармашылықта — 30 балдан). Жасыл — шекті балдан өтті, қызыл — өтпеді, «қ/м» — қатыспады. Үміткерлерді кәсіби бағдар беруші «Кәсіби бағдар» бетінде белгілейді.</p>
  ${block('altyn', 'Алтын белгіге үміткерлер', 'nm-altyn')}
  ${block('uzdik', 'Үздік аттестатқа үміткерлер', 'nm-uzdik')}
  <p class="tiny muted" style="margin-top:8px">${tests.map((t, i) => `№${i + 1} — ${esc(t.name)}`).join(' · ')}</p>`);
  ['altyn', 'uzdik'].forEach((b) => {
    const cv = $('#ch_' + b); if (!cv) return;
    const list = cand.filter((s) => s.badge === b);
    chart(cv, { type: 'line', data: { labels: tests.map((t, i) => '№' + (i + 1)), datasets: list.map((s, k) => ({ label: s.name, data: tests.map((t) => { const r = (IDX.res[t.id] || {})[s.id]; return hasScores(r) ? calc(r).total : null; }), borderColor: PALETTE[k % PALETTE.length], backgroundColor: PALETTE[k % PALETTE.length], spanGaps: true, tension: 0.25 })) },
      options: { maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 12 } } }, scales: { y: { min: 0, max: 140 } } } });
  });
};
// Бір сыныпта бір пәнді бірнеше мұғалім жүргізсе: оқушы қай мұғалімнің тобында
function teachRows(classId, k) { return (ST.B.teachers || []).filter((t) => t.active !== 0 && t.class_id === classId && (SCHOOL_SUBJ[t.subject] || []).includes(k)); }
function ownerOk(classId, k, sid, name) {
  const rows = teachRows(classId, k);
  if (new Set(rows.map((t) => t.name)).size < 2) return true;
  const ids = new Set(rows.map((t) => t.id));
  const g = (ST.B.tgroups || []).find((x) => x.student_id === sid && ids.has(x.teacher_id));
  if (!g) return false; // әлі ешкім қабылдамаған — ешбір мұғалімнің көрсеткішіне кірмейді
  const t = rows.find((x) => x.id === g.teacher_id);
  return !!t && t.name === name;
}
function unassigned(classId, k, sids) {
  const rows = teachRows(classId, k);
  if (new Set(rows.map((t) => t.name)).size < 2) return 0;
  const ids = new Set(rows.map((t) => t.id));
  return sids.filter((sid) => !(ST.B.tgroups || []).some((x) => x.student_id === sid && ids.has(x.teacher_id))).length;
}
// Оқушы осы ҰБТ пәнін тапсыра ма (қазіргі бағыты немесе бұрынғы сынақтары бойынша)
function takesK(s, k) {
  if (SUBJ[k].mand) return !(k === 'M' && s.creative);
  if (!s.creative && [s.p1, s.p2].includes(k)) return true;
  return (IDX.resByStu[s.id] || []).some((r) => !r.creative && !r.absent && [r.p1, r.p2].includes(k));
}
// Екі мұғалімі бар пәндер: әр сынып/пән бойынша кім қабылдады, кім қабылданбаған
function groupState(classId, k) {
  const rows = teachRows(classId, k);
  if (new Set(rows.map((t) => t.name)).size < 2) return null;
  const ids = new Set(rows.map((t) => t.id));
  const pool = activeStudents().filter((s) => s.class_id === classId && !s.no_ubt && takesK(s, k));
  const own = {}; pool.forEach((s) => { const g = (ST.B.tgroups || []).find((x) => x.student_id === s.id && ids.has(x.teacher_id)); if (g) own[s.id] = rows.find((t) => t.id === g.teacher_id); });
  return { rows, pool, own, free: pool.filter((s) => !own[s.id]) };
}
// Ұдайы шекке жетпейтіндер: кемінде 2 сынақта жалпы балы < 50 немесе бір пәннен шекке жетпеген
function chronicInfo(s) {
  const tests = sortedTests().filter((t) => t.status !== 'archived');
  const seq = tests.map((t, i) => { const r = (IDX.res[t.id] || {})[s.id]; return hasScores(r) ? { i, t, r, c: calc(r) } : null; }).filter(Boolean);
  const failed = seq.filter((x) => !x.c.passed);
  const subj = {};
  seq.forEach((x) => x.c.fails.forEach((f) => { subj[f.k] = (subj[f.k] || 0) + 1; }));
  const totalLow = seq.filter((x) => x.c.totalFail).length;
  return { chronic: failed.length >= 2, failed, done: seq.length, subj, totalLow, last: seq[seq.length - 1] };
}
// ---------- Менің пәндерім (пән мұғаліміне) ----------
function myTeachGroups() {
  if (!ST.me) return [];
  const groups = {};
  (ST.B.teachers || []).filter((x) => x.active !== 0 && x.name === ST.me.name).forEach((x) => {
    (SCHOOL_SUBJ[x.subject] || []).forEach((k) => { const g = (groups[k] = groups[k] || { k, classes: new Set() }); g.classes.add(x.class_id); });
  });
  const order = ['H', 'R', 'M'];
  return Object.values(groups).sort((a, b) => (order.indexOf(a.k) + 1 || 9) - (order.indexOf(b.k) + 1 || 9) || kk(SUBJ[a.k].name, SUBJ[b.k].name));
}
function subjScore(r, k) {
  if (!r || r.absent) return { v: null, absent: !!(r && r.absent) };
  if (SUBJ[k].mand) { if (k === 'M' && r.creative) return { na: true }; return { v: r[{ H: 'h', R: 'r', M: 'm' }[k]] }; }
  if (r.creative) return { na: true };
  if (r.p1 === k) return { v: r.s1 }; if (r.p2 === k) return { v: r.s2 };
  return { na: true };
}
const todayKz = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
// Дайындыққа қатысу: { k: { dates:[...], by:{date:{sid:present}} } }
function attendFor(k, sids) {
  const set = sids ? new Set(sids) : null; const by = {};
  (ST.B.attend || []).filter((a) => a.k === k && (!set || set.has(a.student_id))).forEach((a) => { (by[a.date] = by[a.date] || {})[a.student_id] = a.present; });
  return { dates: Object.keys(by).sort().reverse(), by };
}
function attendCard(k, studs) {
  const A = attendFor(k, studs.map((s) => s.id)); const d0 = todayKz(); const ro = isRO();
  const last = A.dates.slice(0, 10).reverse();
  const pct = (s) => { const ds = A.dates.filter((d) => A.by[d][s.id] != null); const n = ds.filter((d) => A.by[d][s.id]).length; return ds.length ? { n, of: ds.length, p: Math.round(n * 100 / ds.length) } : null; };
  return `<div class="card" style="margin-top:12px" id="atCard"><div class="row between"><h3>🗓 Дайындық сабағына қатысу · ${esc(SUBJ[k].name)}</h3><span class="chip grey">${A.dates.length} сабақ белгіленген</span></div>
    <p class="small muted" style="margin-top:-6px">Сабаққа келген оқушыларды белгілеп, «Сақтау» басыңыз. Қатысу оқушы мен ата-анаға оқушы бетінде көрінеді.</p>
    ${ro ? '' : `<div class="row" style="gap:10px;align-items:flex-end"><label class="f">Сабақ күні<input type="date" id="atDate" value="${d0}" max="${d0}"></label>
      <button class="btn ghost sm" id="atAll">Бәрі келді</button><button class="btn ghost sm" id="atNone">Тазалау</button><div style="flex:1"></div><button class="btn" id="atSave">Сақтау</button></div>
    <div class="atlist" id="atList">${studs.map((s) => `<label><input type="checkbox" data-at="${s.id}"> ${esc(s.name)} <span class="tiny muted">${esc(clsName(s.class_id))}</span></label>`).join('') || '<span class="muted small">Оқушы жоқ</span>'}</div>`}
    ${A.dates.length ? `<div class="tbl-wrap" style="margin-top:12px"><table class="t"><thead><tr><th>Оқушы</th>${last.map((d) => `<th class="num">${fdate(d).slice(0, 5)}</th>`).join('')}<th class="num">Қатысуы</th></tr></thead><tbody>
      ${studs.map((s) => { const p = pct(s); return `<tr><td>${esc(s.name)}</td>${last.map((d) => { const v = A.by[d][s.id]; return `<td class="num">${v == null ? '<span class="muted">·</span>' : v ? '<span class="good">✓</span>' : '<span class="bad">✗</span>'}</td>`; }).join('')}
        <td class="num">${p ? `<b class="${p.p < 50 ? 'bad' : p.p >= 80 ? 'good' : ''}">${p.p}%</b> <span class="tiny muted">${p.n}/${p.of}</span>` : '—'}</td></tr>`; }).join('')}
      </tbody></table></div>${A.dates.length > 10 ? '<p class="tiny muted">Кестеде соңғы 10 сабақ, пайыз — барлық сабақ бойынша.</p>' : ''}` : ''}</div>`;
}
function bindAttend(k) {
  const dt = $('#atDate'); if (!dt) return;
  const fill = () => { const A = attendFor(k); const day = A.by[dt.value] || {}; $$('[data-at]').forEach((c) => { c.checked = !!day[Number(c.dataset.at)]; }); };
  dt.onchange = fill; fill();
  $('#atAll').onclick = () => $$('[data-at]').forEach((c) => { c.checked = true; });
  $('#atNone').onclick = () => $$('[data-at]').forEach((c) => { c.checked = false; });
  $('#atSave').onclick = async (e) => { const b = e.target; b.disabled = true;
    try { const marks = $$('[data-at]').map((c) => ({ student_id: Number(c.dataset.at), present: c.checked ? 1 : 0 }));
      await act(() => call('saveAttend', { k, date: dt.value, marks }), `Сақталды: ${marks.filter((m) => m.present).length} оқушы келді`); await reload();
    } finally { b.disabled = false; } };
}
PAGES.mysubj = async (arg) => {
  const groups = myTeachGroups();
  if (!groups.length) { setMain('<h1>📘 Менің пәндерім</h1><div class="empty">Сізге сынып пәні бекітілмеген. Сынып жетекшісі «Пән мұғалімдері» бетінен қосады.</div>'); return; }
  const k = groups.some((g) => g.k === arg) ? arg : groups[0].k;
  const g = groups.find((x) => x.k === k);
  const tests = sortedTests().filter((t) => t.status !== 'archived');
  const S = SUBJ[k];
  const studs = activeStudents().filter((s) => !s.no_ubt && g.classes.has(s.class_id) && ownerOk(s.class_id, k, s.id, ST.me.name))
    .filter((s) => S.mand ? !(k === 'M' && s.creative) || tests.some((t) => { const x = subjScore((IDX.res[t.id] || {})[s.id], k); return x.v != null; })
      : tests.some((t) => { const x = subjScore((IDX.res[t.id] || {})[s.id], k); return x.v != null; }) || (!s.creative && [s.p1, s.p2].includes(k)))
    .sort((a, b) => kk(clsName(a.class_id), clsName(b.class_id)) || kk(a.name, b.name));
  // Екі мұғалімі бар сыныптар: өз оқушыларын қабылдау / шығару
  const gcards = [...g.classes].map((cid) => { const st = groupState(cid, k); if (!st) return '';
    const myRow = st.rows.find((t) => t.name === ST.me.name);
    const mine = st.pool.filter((s) => st.own[s.id] && st.own[s.id].name === ST.me.name);
    const others = st.pool.filter((s) => st.own[s.id] && st.own[s.id].name !== ST.me.name);
    const nm = (s) => `<a href="#/student/${s.id}">${esc(s.name)}</a>`;
    return `<div class="card" style="margin-top:12px"><h3>👥 ${esc(clsName(cid))} · ${esc(S.name)}: менің тобым</h3>
      <p class="small muted" style="margin-top:-6px">Бұл пәнді сыныпта бірнеше мұғалім жүргізеді. Өзіңізге келетін оқушыларды қабылдаңыз — көрсеткіштеріңізге тек солар есептеледі. Бір оқушы бір пәннен бір ғана мұғалімде болады.</p>
      <div class="grid g3">
        <div><b class="small">Менің оқушыларым (${mine.length})</b><div class="glist">${mine.map((s) => `<div>${nm(s)} ${isRO() ? '' : `<button class="btn ghost sm" data-gout="${myRow.id}|${s.id}">Шығару</button>`}</div>`).join('') || '<div class="muted small">әлі жоқ</div>'}</div></div>
        <div><b class="small">Қабылданбаған (${st.free.length})</b><div class="glist">${st.free.map((s) => `<div>${nm(s)} ${isRO() ? '' : `<button class="btn sm" data-gin="${myRow.id}|${s.id}">Қабылдау</button>`}</div>`).join('') || '<div class="muted small">барлығы бөлінген</div>'}</div></div>
        <div><b class="small">Басқа мұғалімде (${others.length})</b><div class="glist">${others.map((s) => `<div class="muted">${esc(s.name)} <span class="tiny">— ${esc(st.own[s.id].name)}</span></div>`).join('') || '<div class="muted small">жоқ</div>'}</div></div>
      </div></div>`; }).join('');
  const cell = (s, t) => { const x = subjScore((IDX.res[t.id] || {})[s.id], k);
    if (x.absent) return '<td class="num muted small" title="Қатыспады">қ/м</td>';
    if (x.na || x.v == null) return '<td class="num muted">—</td>';
    return `<td class="num"><span class="pill ${x.v < S.thr ? 'r' : 'g'}">${x.v}</span></td>`; };
  const stat = tests.map((t) => { const v = studs.map((s) => subjScore((IDX.res[t.id] || {})[s.id], k).v).filter((x) => x != null);
    return { n: v.length, avg: avg(v), low: v.filter((x) => x < S.thr).length }; });
  setMain(`<h1>📘 Менің пәндерім</h1>
  <p class="muted">Тек өзіңіз сабақ беретін оқушылар: міндетті пәнде — сыныптың бәрі, бейіндік пәнде — сол пәнді тапсырғандар ғана. Шекті балл: ${S.thr} (${S.max} балдан). «қ/м» — қатыспады.</p>
  <div class="tabs">${groups.map((x) => `<button class="${x.k === k ? 'on' : ''}" data-k="${x.k}">${esc(SUBJ[x.k].name)}</button>`).join('')}</div>
  ${gcards}
  ${attendCard(k, studs)}
  <div class="card" style="margin-top:12px"><div class="row between"><h3>${esc(S.name)} · ${[...g.classes].map(clsName).join(', ')}</h3><span class="chip grey">${studs.length} оқушы</span></div>
  <div class="tbl-wrap"><table class="t"><thead><tr><th>№</th><th>Оқушы</th><th>Сынып</th>${tests.map((t, i) => `<th class="num" title="${esc(t.name)}">№${i + 1}<div class="tiny muted">${fdate(t.date).slice(0, 5)}</div></th>`).join('')}</tr></thead><tbody>
  ${studs.map((s, i) => { const low = tests.filter((t) => { const x = subjScore((IDX.res[t.id] || {})[s.id], k); return x.v != null && x.v < S.thr; }).length;
    return `<tr><td>${i + 1}</td><td><a href="#/student/${s.id}">${esc(s.name)}</a>${low >= 2 ? ` <span class="chip red" title="Осы пәннен ${low} сынақта шекке жетпеген">⚠ ${low} рет</span>` : ''}</td><td class="nowrap">${esc(clsName(s.class_id))}</td>${tests.map((t) => cell(s, t)).join('')}</tr>`; }).join('') || `<tr><td colspan="${3 + tests.length}" class="muted">Оқушы жоқ</td></tr>`}
  </tbody><tfoot><tr><th></th><th>Тапсырды</th><th></th>${stat.map((x) => `<th class="num">${x.n}</th>`).join('')}</tr>
  <tr><th></th><th>Орташа</th><th></th>${stat.map((x) => `<th class="num">${fmt(x.avg)}</th>`).join('')}</tr>
  <tr><th></th><th>Шекке жетпеді</th><th></th>${stat.map((x) => `<th class="num ${x.low ? 'bad' : ''}">${x.low}</th>`).join('')}</tr></tfoot></table></div>
  <p class="tiny muted" style="margin-top:8px">${tests.map((t, i) => `№${i + 1} — ${esc(t.name)}`).join(' · ')} · «⚠ N рет» — осы пәннен шекке N сынақта жетпеген</p></div>`);
  $$('.tabs button').forEach((b) => { b.onclick = () => { location.hash = '#/mysubj/' + b.dataset.k; }; });
  const grp = (btn, accept) => { const [tid, sid] = btn.dataset[accept ? 'gin' : 'gout'].split('|'); btn.onclick = async () => { btn.disabled = true; await act(() => call('myGroup', { teacher_id: Number(tid), student_id: Number(sid), accept }), accept ? 'Қабылданды' : 'Шығарылды'); await reload(); }; };
  $$('[data-gin]').forEach((b) => grp(b, true)); $$('[data-gout]').forEach((b) => grp(b, false));
  bindAttend(k);
};
// ---------- Дайындық жоспарлары ----------
const STAFF_ROLES = ['director', 'deputy', 'specialist', 'class_teacher', 'subject_teacher'];
const PLAN_P = { year: 'Жылдық', quarter: 'Тоқсандық', month: 'Айлық', week: 'Апталық' };
const fileUrl = (id) => `https://drive.google.com/file/d/${encodeURIComponent(id)}/view`;
async function readDataUrl(file) { return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(new Error('Файлды оқу мүмкін болмады')); r.readAsDataURL(file); }); }
PAGES.plans = async (arg) => {
  const all = ST.B.plans || [];
  const subs = [...new Set(all.map((p) => p.subject))].sort(kk);
  const f = subs.includes(decodeURIComponent(arg || '')) ? decodeURIComponent(arg) : '';
  const list = all.filter((p) => !f || p.subject === f);
  const canUp = !isRO() && STAFF_ROLES.includes(role());
  const mySubs = [...new Set((ST.B.teachers || []).filter((t) => t.active !== 0 && ST.me && t.name === ST.me.name).map((t) => t.subject))];
  const canDel = (p) => !isRO() && (p.teacher === ST.me.name || ['director', 'specialist'].includes(role()));
  setMain(`<div class="row between"><h1>📑 Дайындық жоспарлары</h1>${canUp ? '<button class="btn" id="plAdd">+ Жоспар жүктеу</button>' : ''}</div>
  <p class="muted">Пән мұғалімдерінің ҰБТ-ға дайындық жоспарлары (сурет не PDF). Барлық пайдаланушыға көрінеді.</p>
  ${subs.length > 1 ? `<div class="tabs"><button class="${f ? '' : 'on'}" data-pf="">Барлығы (${all.length})</button>${subs.map((x) => `<button class="${x === f ? 'on' : ''}" data-pf="${esc(x)}">${esc(x)} (${all.filter((p) => p.subject === x).length})</button>`).join('')}</div>` : ''}
  <div class="plgrid">${list.map((p) => `<div class="card plan">
    ${p.mime === 'pdf' ? `<a class="plthumb pdf" href="${fileUrl(p.files[0])}" target="_blank" rel="noopener">📄<span>PDF ашу</span></a>`
      : `<a class="plthumb" href="#" data-plimg="${p.id}"><img src="${photoUrl(p.files[0], 600)}" data-alt="${photoAlt(p.files[0], 600)}" onerror="if(this.dataset.alt){this.src=this.dataset.alt;this.dataset.alt=''}" alt="" loading="lazy">${p.files.length > 1 ? `<span class="plcnt">${p.files.length} бет</span>` : ''}</a>`}
    <div class="plbody"><b>${esc(p.title)}</b><div class="small">${esc(p.subject)} · <span class="chip grey">${esc(PLAN_P[p.period] || '')}</span></div>
    <div class="tiny muted">${esc(p.teacher)} · ${fdate(String(p.created_at).slice(0, 10))}</div>
    ${canDel(p) ? `<button class="btn ghost sm" data-pldel="${p.id}" style="margin-top:6px">Архивке</button>` : ''}</div></div>`).join('') || '<div class="empty">Әзірге жоспар жүктелмеген</div>'}</div>`);
  $$('[data-pf]').forEach((b) => { b.onclick = () => { location.hash = '#/plans/' + encodeURIComponent(b.dataset.pf); }; });
  $$('[data-plimg]').forEach((a) => { a.onclick = (e) => { e.preventDefault(); const p = all.find((x) => x.id === Number(a.dataset.plimg)); lightbox(p.files, 0); }; });
  $$('[data-pldel]').forEach((b) => { b.onclick = async () => { if (!confirm('Жоспар архивке жіберілсін бе? (сайттан жасырылады, файл сақталады)')) return; await act(() => call('archivePlan', { id: Number(b.dataset.pldel) }), 'Архивке жіберілді'); await reload(); }; });
  const up = $('#plAdd'); if (up) up.onclick = () => modal(`<h2>Дайындық жоспарын жүктеу</h2><form class="form" id="plf">
    <label class="f">Пән<select name="subject">${[...new Set([...mySubs, ...SCHOOL_SUBJ_LIST])].map((x) => `<option>${esc(x)}</option>`).join('')}</select></label>
    <label class="f">Кезеңі<select name="period">${Object.entries(PLAN_P).map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></label>
    <label class="f">Атауы<input name="title" required maxlength="200" placeholder="Мысалы: 11-сынып, математика бойынша ҰБТ-ға дайындық жоспары"></label>
    <label class="f">Файл: PDF (1 файл, 10 МБ-қа дейін) не сурет (10-ға дейін)<input type="file" name="file" accept="application/pdf,image/*" multiple required></label>
    <p class="tiny muted" id="plInfo"></p>
    <div class="acts"><button type="button" class="btn ghost" data-close>Болдырмау</button><button class="btn" id="plGo">Жүктеу</button></div></form>`, (m, close) => {
    $('#plf', m).onsubmit = async (e) => { e.preventDefault(); const fm = e.target; const fl = [...fm.file.files]; const btn = $('#plGo', m);
      if (!fl.length) return; const pdf = fl.filter((x) => x.type === 'application/pdf');
      if (pdf.length && fl.length > 1) return toast('PDF-ті жеке, бір файл етіп жүктеңіз', true);
      if (pdf.length && pdf[0].size > 10 * 1024 * 1024) return toast('PDF 10 МБ-тан аспауы керек', true);
      if (!pdf.length && fl.length > 10) return toast('Ең көбі 10 сурет', true);
      btn.disabled = true; $('#plInfo', m).textContent = 'Жүктелуде, күте тұрыңыз…';
      try { const files = pdf.length ? [await readDataUrl(pdf[0])] : await Promise.all(fl.map(compressPlanImg));
        await act(() => call('savePlan', { subject: fm.subject.value, period: fm.period.value, title: fm.title.value, files }), 'Жоспар жүктелді'); close(); await reload();
      } catch (er) { btn.disabled = false; $('#plInfo', m).textContent = ''; } };
  });
};
// Жоспар суреті: мәтін оқылатындай 2000px-ке дейін
async function compressPlanImg(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('Суретті ашу мүмкін болмады: ' + file.name)); im.src = url; });
    let w = img.naturalWidth, h = img.naturalHeight; const k = Math.min(1, 2000 / Math.max(w, h)); w = Math.round(w * k); h = Math.round(h * k);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h);
    let q = 0.85, out = cv.toDataURL('image/jpeg', q); while (out.length > 1000000 && q > 0.5) { q -= 0.1; out = cv.toDataURL('image/jpeg', q); }
    return out;
  } finally { URL.revokeObjectURL(url); }
}
PAGES.teachers = async (arg) => {
  const classes = visibleClasses(); const cids = classes.map((c) => c.id);
  const tests = sortedTests(); const t = IDX.test[arg] || latestTestWithResults(cids);
  const ind = t ? teacherIndicators(t, cids) : [];
  const users = ST.B.users || [];
  const canLogin = !isRO() && ['director', 'specialist', 'class_teacher'].includes(role());
  setMain(`<h1>👩‍🏫 Пән мұғалімдері</h1>
  ${t ? `<div class="card"><div class="row between"><div><h3>Көрсеткіштер: шекке жеткен / жетпеген</h3><p class="small muted" style="margin:-6px 0 0">Әр мұғалімге тек өз пәнін тапсыратын оқушылары есептеледі: бейіндік пәнде — сол пәнді таңдағандар ғана.</p></div>${testSelect('tSel', tests, t.id)}</div>
  <div class="tbl-wrap"><table class="t"><thead><tr><th>Мұғалім</th><th>ҰБТ пәні</th><th>Сыныптары</th><th class="num" title="Осы пәнді тапсыратын оқушылар (бейіндік пәнде — сол пәнді таңдағандар)">Оқушы саны</th><th class="num">Тапсырды</th><th class="num">Орташа</th><th class="num">Шекке жетті</th><th class="num">Жетпеді</th></tr></thead><tbody>
  ${ind.map((x) => `<tr><td>${esc(x.name)}</td><td>${esc(x.subject)}</td><td class="small">${esc(x.classes)}</td><td class="num">${x.taught}</td><td class="num">${x.tested}</td><td class="num">${fmt(x.avg)} <span class="tiny muted">/${SUBJ[x.k].max}</span></td><td class="num good">${x.ok}</td><td class="num ${x.low ? 'bad' : ''}">${x.low}</td></tr>`).join('') || '<tr><td colspan="8" class="muted">Дерек жоқ</td></tr>'}
  </tbody></table></div></div>` : ''}
  ${(() => { const warn = [];
    classes.forEach((c) => { const ks = new Set((ST.B.teachers || []).filter((x) => x.class_id === c.id && x.active !== 0).flatMap((x) => SCHOOL_SUBJ[x.subject] || []));
      ks.forEach((k) => { const st = groupState(c.id, k); if (st && st.free.length) warn.push({ c, k, st }); }); });
    return warn.length ? `<div class="card" style="margin-top:16px;border-color:#f0c36a;background:#fffaf0"><h3>⚠ Мұғалім әлі қабылдамаған оқушылар</h3>
      <p class="small muted" style="margin-top:-6px">Бұл пәндерді сыныпта бірнеше мұғалім жүргізеді. Оқушыны пән мұғалімі «Менің пәндерім» бетінде өзі қабылдайды; қабылданғанша ол ешбір мұғалімнің көрсеткішіне кірмейді.</p>
      <ul class="small" style="margin:0;padding-left:18px">${warn.map((w) => `<li><b>${esc(w.c.name)} · ${esc(SUBJ[w.k].name)}</b> (${w.st.rows.map((t) => esc(t.name)).join(', ')}): ${w.st.free.map((s) => esc(s.name)).join(', ')}</li>`).join('')}</ul></div>` : ''; })()}
  ${classes.map((c) => { const list = (ST.B.teachers || []).filter((x) => x.class_id === c.id && x.active !== 0).sort((a, b) => kk(a.subject, b.subject)); const ed = canEditClass(c.id);
    return `<div class="card" style="margin-top:16px"><div class="row between"><h3>${esc(c.name)}</h3>${ed ? `<button class="btn ghost sm" data-addt="${c.id}">+ Мұғалім қосу</button>` : ''}</div>
    <div class="tbl-wrap"><table class="t"><thead><tr><th>Пән</th><th>Мұғалім</th>${canLogin ? '<th>Логин</th>' : ''}${ed ? '<th></th>' : ''}</tr></thead><tbody>
    ${list.map((x) => { const u = users.find((y) => y.role === 'subject_teacher' && y.name === x.name && y.active);
      const st = !u && (ST.B.staff || []).find((y) => y.name === x.name && y.role !== 'subject_teacher');
      const dup = list.filter((y) => y.subject === x.subject).length > 1;
      const grpN = dup ? (ST.B.tgroups || []).filter((g) => g.teacher_id === x.id).length : 0;
      return `<tr><td>${esc(x.subject)}${dup ? `<div class="tiny muted">${grpN} оқушы қабылдаған</div>` : ''}</td><td>${esc(x.name)}</td>${canLogin ? `<td class="small">${u ? `${esc(u.login)} <button class="btn ghost sm" data-reset="${u.id}">жаңа құпиясөз</button>` : st ? `<span class="muted" title="Бұл логинмен өз пәнінің нәтижелерін де көреді">${esc(st.login)} · ${esc(ROLES[st.role])}</span>` : `<button class="btn ghost sm" data-tlogin="${esc(x.name)}">Логин ашу</button>`}</td>` : ''}
      ${ed ? `<td class="nowrap"><button class="btn ghost sm" data-et="${x.id}">Өзгерту</button> <button class="btn danger sm" data-rt="${x.id}">Шығару</button></td>` : ''}</tr>`; }).join('') || '<tr><td colspan="4" class="muted">Мұғалім енгізілмеген</td></tr>'}
    </tbody></table></div></div>`; }).join('')}`);
  if ($('#tSel')) $('#tSel').onchange = () => { location.hash = '#/teachers/' + $('#tSel').value; };
  const edit = (x, classId) => modal(`<h2>${x ? 'Мұғалімді өзгерту' : 'Пән мұғалімін қосу'}</h2><form class="form" id="tf">
    <label class="f">Пән<select name="subject">${SCHOOL_SUBJ_LIST.map((s) => `<option ${x && x.subject === s ? 'selected' : ''}>${s}</option>`).join('')}${x && !SCHOOL_SUBJ_LIST.includes(x.subject) ? `<option selected>${esc(x.subject)}</option>` : ''}</select></label>
    <label class="f">Аты-жөні<input name="name" required value="${esc(x ? x.name : '')}"></label>
    <div class="acts"><button type="button" class="btn ghost" data-close>Болдырмау</button><button class="btn">Сақтау</button></div></form>`, (m, close) => {
    $('#tf', m).onsubmit = async (e) => { e.preventDefault(); const f = e.target; await act(() => call('saveTeacher', { id: x ? x.id : null, class_id: classId, subject: f.subject.value, name: f.name.value }), 'Сақталды'); close(); await reload(); };
  });
  $$('[data-addt]').forEach((b) => { b.onclick = () => edit(null, Number(b.dataset.addt)); });
  $$('[data-et]').forEach((b) => { const x = ST.B.teachers.find((y) => y.id === Number(b.dataset.et)); b.onclick = () => edit(x, x.class_id); });
  $$('[data-rt]').forEach((b) => { b.onclick = async () => { const x = ST.B.teachers.find((y) => y.id === Number(b.dataset.rt)); if (!confirm(`${x.name} (${x.subject}) тізімнен шығарылсын ба? Дерек архивте сақталады.`)) return; await act(() => call('saveTeacher', { ...x, active: 0 }), 'Шығарылды'); await reload(); }; });
  $$('[data-tlogin]').forEach((b) => { b.onclick = async () => { if (!confirm(`${b.dataset.tlogin} үшін логин ашылсын ба?`)) return; const c = await act(() => call('createLogin', { kind: 'subject_teacher', name: b.dataset.tlogin })); await reload(); credModal(c, 'Пән мұғалімінің логині'); }; });
  bindLoginButtons();
};
// --- Кәсіби бағдар ---
PAGES.career = async (arg) => {
  const G = await loadGrant();
  const classes = visibleClasses(); const cids = classes.map((c) => c.id);
  const tab = arg === 'spec' ? 'spec' : 'stud';
  const badgeEdit = !isRO() && ['director', 'specialist'].includes(role());
  let body = '';
  if (tab === 'stud') {
    const studs = activeStudents().filter((s) => cids.includes(s.class_id));
    body = `<div class="tbl-wrap"><table class="t"><thead><tr><th>Оқушы</th><th>Сынып</th><th>Бағыты</th><th class="num">Соңғы балл</th><th class="num">Мақсат</th><th>Таңдаған мамандықтары</th><th>Грант мүмкіндігі<br><span class="tiny muted">сәйкес мамандықтар (жалпы конкурс)</span></th><th>Белгі</th></tr></thead><tbody>
    ${studs.map((s) => {
      const lr = lastResult(s.id), c = lr ? calc(lr.r) : null, o = lr ? lr.r : s;
      const suit = G.groups.filter((g) => specMatches(g, o));
      const cnt = { g: 0, y: 0, r: 0 }; if (c) suit.forEach((g) => { const ch = chance(c.total, g.general && g.general.est, o.creative); if (ch.c in cnt) cnt[ch.c]++; });
      const specs = String(s.specs || '').split(',').filter(Boolean);
      return `<tr class="${s.no_ubt ? 'dim' : ''}"><td><a href="#/student/${s.id}">${esc(s.name)}</a>${s.no_ubt ? '<div class="tiny">ҰБТ-ға қатыспайды</div>' : ''}</td><td>${esc(clsName(s.class_id))}</td><td class="small">${esc(pairText(o))}</td>
      <td class="num">${c ? pill(c.total, c.max, c.passed) : pill(null)}</td><td class="num">${s.goal ?? '—'}</td><td class="small">${specs.map((x) => { const g = G.groups.find((y) => y.code === x); return esc(g ? `${g.code} ${g.name}` : x); }).join('<br>') || '<span class="muted">—</span>'}</td>
      <td class="nowrap small">${c ? `<span class="dot g"></span> ${cnt.g} &nbsp; <span class="dot y"></span> ${cnt.y} &nbsp; <span class="dot r"></span> ${cnt.r}` : '<span class="muted">—</span>'}</td>
      <td>${badgeEdit ? `<select data-badge="${s.id}"><option value="">—</option><option value="altyn" ${s.badge === 'altyn' ? 'selected' : ''}>Алтын белгі</option><option value="uzdik" ${s.badge === 'uzdik' ? 'selected' : ''}>Үздік аттестат</option></select>` : (s.badge === 'altyn' ? 'Алтын белгі' : s.badge === 'uzdik' ? 'Үздік аттестат' : '—')}</td></tr>`;
    }).join('')}</tbody></table></div>`;
  } else {
    body = `<div class="row" style="margin-bottom:10px"><input id="q" placeholder="Іздеу: код, атау немесе пән" style="min-width:280px"><select id="pf"><option value="">Барлық пән комбинациясы</option>${[...new Set(G.groups.map((g) => g.creative ? 'Шығармашылық' : g.s1 + ' + ' + g.s2))].sort(kk).map((x) => `<option>${esc(x)}</option>`).join('')}</select></div>
    <div class="tbl-wrap"><table class="t" id="gt"><thead><tr><th>Код</th><th>Мамандық тобы</th><th>Бейіндік пәндер</th><th class="num">Грант 2026–27</th><th class="num">Былтыр соңғы грант<br><span class="tiny">жалпы / ауыл</span></th><th class="num">Болжам 2026–27<br><span class="tiny">жалпы / ауыл</span></th></tr></thead><tbody>
    ${G.groups.map((g) => `<tr data-q="${esc((g.code + ' ' + g.name + ' ' + g.s1 + ' ' + g.s2).toLowerCase())}" data-p="${esc(g.creative ? 'Шығармашылық' : g.s1 + ' + ' + g.s2)}"><td><b>${g.code}</b></td><td>${esc(g.name)}</td><td class="small">${esc(g.creative ? 'Шығармашылық емтихан' : g.s1 + ' + ' + g.s2)}</td><td class="num">${g.g26 ?? '—'}</td>
      <td class="num">${g.general ? g.general.min25 : '—'} / ${g.rural ? g.rural.min25 : '—'}</td><td class="num"><b>${g.general && g.general.est != null ? g.general.est : '—'}</b> / ${g.rural && g.rural.est != null ? g.rural.est : '—'}</td></tr>`).join('')}</tbody></table></div>
    <p class="small muted">Дереккөз: ҰТО, 2025–2026 оқу жылының грант иегерлерінің тізімі және 2026–2027 оқу жылына мемлекеттік білім беру тапсырысы (testcenter.kz, жоба). Болжам шамамен ғана.</p>`;
  }
  setMain(`<h1>🎓 Кәсіби бағдар</h1><div class="tabs"><button class="${tab === 'stud' ? 'on' : ''}" data-tab="">Оқушылар</button><button class="${tab === 'spec' ? 'on' : ''}" data-tab="spec">Мамандықтар мен гранттар</button></div>${body}`);
  $$('[data-tab]').forEach((b) => { b.onclick = () => { location.hash = '#/career' + (b.dataset.tab ? '/' + b.dataset.tab : ''); }; });
  $$('[data-badge]').forEach((sel) => { sel.onchange = async () => { await act(() => call('setBadge', { id: Number(sel.dataset.badge), badge: sel.value }), 'Сақталды'); await reload(false); }; });
  const q = $('#q'), pf = $('#pf');
  if (q) { const f = () => { const v = q.value.toLowerCase().trim(), p = pf.value; $$('#gt tbody tr').forEach((tr) => { tr.style.display = (!v || tr.dataset.q.includes(v)) && (!p || tr.dataset.p === p) ? '' : 'none'; }); }; q.oninput = f; pf.onchange = f; }
};

// --- Есептер (аудан үлгісі) ---
function reportData(t, classIds) {
  const SCH = ST.B.school.replace(/[«»]/g, '"');
  const rows = testRows(t.id, classIds);
  const sm = summary(rows);
  const tested = rows.filter((x) => x.r);
  const line = (x) => { const r = x.r || {}; const c = x.c; return [SCH, x.s.name, r.r ?? null, c && c.creative ? null : r.m ?? null, r.h ?? null, c ? (c.creative ? 'Шығармашылық' : (SUBJ[r.p1] || {}).name || null) : null, c && !c.creative ? r.s1 ?? null : null, c && !c.creative ? (SUBJ[r.p2] || {}).name || null : null, c && !c.creative ? r.s2 ?? null : null, c ? c.total : null]; };
  const H10 = ['мектеп', 'оқушының аты-жөні', 'о/сау ұпайы', 'м/сау ұпайы', 'Қ/тар ұпайы', '1-бейін пәні', 'ұпайы', '2-бейін пәні', 'ұпайы', 'жалпы ұпайы'];
  const byClassName = (a, b) => (IDX.cls[a.s.class_id] || {}).sort - (IDX.cls[b.s.class_id] || {}).sort || kk(a.s.name, b.s.name);
  const subjFails = [];
  tested.forEach((x) => x.c.fails.forEach((f) => subjFails.push([SCH, x.s.name, SUBJ[f.k] ? (SUBJ[f.k].short || SUBJ[f.k].name) : 'бейіндік пән', f.s, x.c.total])));
  const ind = teacherIndicators(t, classIds);
  return [
    { name: 'ЖМ', head: ['Мектеп', 'барлық оқушы саны', 'тест тапсырғаны', 'жалпы ұпай', 'орта ұпай', 'шығармашылық таңдаған о/с', 'ш-сыз жалпы ұпай', 'орта ұпай'],
      rows: [[SCH, sm.all, sm.tested, sm.sumAll, r1(sm.avgAll), sm.cre, sm.sumNor, r1(sm.avgNor)]] },
    { name: 'Үлгерім', head: ['мектеп', 'барлық оқушы саны', 'тест тапсырғаны', 'шектік ұпайдан өтпеген', 'пән бойынша өтпеген', 'нақты өтпеген', 'үлгермеуші%', 'нақты өткен', 'үлгерім%'],
      rows: [[SCH, sm.all, sm.tested, sm.totalFail, sm.subjFail, sm.realFail, pct(sm.realFail, sm.tested), sm.passed, sm.passPct]] },
    { name: 'АБ', head: H10, rows: rows.filter((x) => x.s.badge === 'altyn').sort(byClassName).map(line) },
    { name: 'ҮА', head: H10, rows: rows.filter((x) => x.s.badge === 'uzdik').sort(byClassName).map(line) },
    { name: 'ШҰЖ', head: H10, rows: tested.filter((x) => x.c.totalFail).sort((a, b) => a.c.total - b.c.total).map(line) },
    { name: 'ПБШҰЖ', head: ['мектеп', 'оқушының аты-жөні', 'пәні', 'ұпайы', 'жалпы ұпайы'], rows: subjFails },
    { name: 'ведомость', head: H10, rows: [...rows].sort(byClassName).map(line) },
    { name: '100+', head: H10, rows: tested.filter((x) => !x.c.creative && x.c.total >= 100).sort((a, b) => b.c.total - a.c.total).map(line) },
    { name: 'ПМ көрсеткіші', head: ['мектеп', 'мұғалімнің аты-жөні', 'пәні', 'барлық оқытатын о/с', 'тест тапсырғаны', 'жалпы ұпайы', 'орта ұпайы', 'шектік ұпайға жетпеген о/с'],
      rows: ind.map((x, i) => [i === 0 ? SCH : null, x.name, x.subject, x.taught, x.tested, x.sum, r1(x.avg), x.low || null]) },
  ];
}
PAGES.reports = async (arg) => {
  const classes = visibleClasses(); const cidsAll = classes.map((c) => c.id);
  const tests = sortedTests();
  if (!tests.length) return setMain('<h1>Есептер</h1><div class="empty">Сынақ жоқ</div>');
  const [ta, ca, sh] = String(arg || '').split('/');
  const t = IDX.test[ta] || latestTestWithResults(cidsAll);
  const cids = ca && ca !== 'all' ? [Number(ca)] : cidsAll;
  const data = reportData(t, cids);
  const cur = data.find((d) => d.name === decodeURIComponent(sh || '')) || data[0];
  setMain(`<h1>🖨️ Есептер</h1>
  <div class="card no-print"><div class="row"><label class="f">Сынақ${testSelect('tSel', tests, t.id)}</label><label class="f">Сынып${classSelect('cSel', classes, ca, cidsAll.length > 1)}</label><div style="flex:1"></div>
  <button class="btn" id="xl">⬇ Excel (аудан үлгісі)</button><button class="btn ghost" onclick="window.print()">Басып шығару</button></div>
  <p class="small muted" style="margin:10px 0 0">Excel файлы аудан үлгісіндегі 9 парақтан тұрады. ҰБТ-ға қатыспайтын оқушылар есепке кірмейді.</p></div>
  <div class="tabs no-print" style="margin-top:14px">${data.map((d) => `<button class="${d === cur ? 'on' : ''}" data-sh="${esc(d.name)}">${esc(d.name)} <span class="tiny">(${d.rows.length})</span></button>`).join('')}</div>
  <div class="card"><h3>${esc(t.name)} — ${esc(cur.name)}</h3><div class="tbl-wrap"><table class="t"><thead><tr>${cur.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>
  ${cur.rows.map((r) => `<tr>${r.map((v, i) => `<td class="${typeof v === 'number' ? 'num' : ''} ${i === 0 && cur.head.length > 6 ? 'small' : ''}">${v == null ? '' : esc(String(v).replace(/^(\d+)\.(\d)/, '$1,$2'))}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${cur.head.length}" class="muted">Бос</td></tr>`}
  </tbody></table></div></div>`);
  const go = (s) => { location.hash = `#/reports/${$('#tSel').value}/${$('#cSel').value || 'all'}${s ? '/' + encodeURIComponent(s) : ''}`; };
  $('#tSel').onchange = () => go(); $('#cSel').onchange = () => go();
  $$('[data-sh]').forEach((b) => { b.onclick = () => go(b.dataset.sh); });
  $('#xl').onclick = async () => {
    if (!window.ExcelJS) return toast('Excel кітапханасы жүктелмеді', true);
    const wb = new ExcelJS.Workbook();
    data.forEach((d) => {
      const ws = wb.addWorksheet(d.name);
      ws.addRow(d.head).eachCell((c) => { c.font = { bold: true }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE7F3F3' } }; c.alignment = { wrapText: true, vertical: 'middle' }; });
      d.rows.forEach((r) => ws.addRow(r));
      ws.columns.forEach((col, i) => { col.width = i === 0 ? 34 : i === 1 ? 28 : 14; });
      ws.eachRow((row) => row.eachCell({ includeEmpty: false }, (c) => { c.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } }; }));
    });
    const buf = await wb.xlsx.writeBuffer();
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
    a.download = `${t.name.replace(/[\\/:*?"<>|]/g, '_')}${ca && ca !== 'all' ? '_' + clsName(ca).replace(/[«»\s]/g, '') : ''}.xlsx`; a.click();
  };
};

// --- Дайындық кестесін өзгерту ---
PAGES['schedule-edit'] = async (arg) => {
  const cid = Number(arg); const c = IDX.cls[cid];
  if (!c || !canEditClass(cid)) return setMain('<div class="empty">Рұқсат жоқ</div>');
  const rows = ST.B.schedule.filter((x) => x.class_id === cid).sort((a, b) => a.sort - b.sort);
  const tr = (r) => `<tr><td><input data-f="subject" value="${esc(r.subject || '')}" placeholder="Пән"></td><td><input data-f="days" value="${esc(r.days || '')}" placeholder="Дүйсенбі, Жұма"></td><td><input data-f="time" value="${esc(r.time || '')}" placeholder="15:00–16:00" style="width:130px"></td><td><input data-f="teachers" value="${esc(r.teachers || '')}" placeholder="Мұғалім"></td><td><input data-f="room" value="${esc(r.room || '')}" style="width:80px"></td><td><button class="btn danger sm" data-del>×</button></td></tr>`;
  setMain(`<h1>${esc(c.name)}: дайындық кестесі</h1><div class="card">
    <label class="f" style="max-width:420px">Жауапты (МДОІЖО)<input id="resp" value="${esc(c.responsible || '')}"></label>
    <div class="tbl-wrap" style="margin-top:12px"><table class="t" id="st"><thead><tr><th>Пән</th><th>Күндері</th><th>Уақыты</th><th>Мұғалім</th><th>Кабинет</th><th></th></tr></thead><tbody>${rows.map(tr).join('')}</tbody></table></div>
    <div class="row" style="margin-top:12px"><button class="btn ghost" id="addR">+ Жол қосу</button><div style="flex:1"></div><a class="btn ghost" href="#/kesteler/${cid}">Болдырмау</a><button class="btn" id="saveS">Сақтау</button></div></div>`);
  const bind = () => $$('[data-del]').forEach((b) => { b.onclick = () => b.closest('tr').remove(); });
  bind();
  $('#addR').onclick = () => { $('#st tbody').insertAdjacentHTML('beforeend', tr({})); bind(); };
  $('#saveS').onclick = async () => {
    const data = $$('#st tbody tr').map((r) => Object.fromEntries($$('[data-f]', r).map((i) => [i.dataset.f, i.value])));
    await act(() => call('saveSchedule', { class_id: cid, rows: data, responsible: $('#resp').value }), 'Кесте сақталды');
    ST.pub = null; await reload(false); location.hash = '#/kesteler/' + cid;
  };
};

// --- Пайдаланушылар ---
PAGES.users = async () => {
  const r = role(); const users = ST.B.users || [];
  const staff = users.filter((u) => ['director', 'deputy', 'specialist', 'class_teacher', 'subject_teacher'].includes(u.role));
  const studs = users.filter((u) => ['student', 'parent'].includes(u.role));
  const ro = isRO();
  setMain(`<div class="row between"><h1>🔐 ${r === 'director' ? 'Пайдаланушылар' : 'Логиндер'}</h1>${r === 'director' && !ro ? '<button class="btn" id="newU">+ Қызметкерге логин</button>' : ''}</div>
  <p class="muted small">Құпиясөздер шифрланып сақталады, оларды ешкім көре алмайды. Ұмытып қалса — «жаңа құпиясөз» батырмасы: оқушы мен ата-анаға сынып жетекшісі, қызметкерлерге директор жаңартады.</p>
  ${staff.length ? `<div class="card"><h3>Қызметкерлер</h3><div class="tbl-wrap"><table class="t"><thead><tr><th>Аты-жөні</th><th>Рөлі</th><th>Сынып</th><th>Логин</th><th>Күйі</th><th></th></tr></thead><tbody>
  ${staff.sort((a, b) => kk(a.role, b.role) || kk(a.name, b.name)).map((u) => `<tr class="${u.active ? '' : 'dim'}"><td>${esc(u.name)}</td><td>${esc(ROLES[u.role])}</td><td>${esc(u.class_name || '')}</td><td><code>${esc(u.login)}</code></td>
    <td>${u.active ? (u.must_change ? '<span class="chip yellow">уақытша құпиясөз</span>' : '<span class="chip green">белсенді</span>') : '<span class="chip grey">бұғатталған</span>'}</td>
    <td class="nowrap">${!ro && (r === 'director' || u.role === 'subject_teacher') && u.id !== ST.me.id ? `<button class="btn ghost sm" data-reset="${u.id}">жаңа құпиясөз</button>` : ''} ${r === 'director' && !ro && u.id !== ST.me.id ? `<button class="btn ghost sm" data-act="${u.id}" data-v="${u.active ? 0 : 1}">${u.active ? 'бұғаттау' : 'ашу'}</button>` : ''}</td></tr>`).join('')}
  </tbody></table></div></div>` : ''}
  <div class="card"><h3>Оқушылар мен ата-аналар (${studs.length})</h3>${studs.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>Аты-жөні</th><th>Рөлі</th><th>Оқушы</th><th>Сынып</th><th>Логин</th><th>Күйі</th></tr></thead><tbody>
  ${studs.sort((a, b) => (a.class_id - b.class_id) || kk(a.name, b.name)).map((u) => `<tr class="${u.active ? '' : 'dim'}"><td>${esc(u.name)}</td><td>${esc(ROLES[u.role])}</td><td>${esc((IDX.stu[u.student_id] || {}).name || '')}</td><td>${esc(u.class_name || '')}</td><td><code>${esc(u.login)}</code></td><td>${u.active ? (u.must_change ? '<span class="chip yellow">уақытша</span>' : '<span class="chip green">белсенді</span>') : '<span class="chip grey">жабық</span>'}</td></tr>`).join('')}
  </tbody></table></div>` : '<div class="empty">Әлі логин ашылмаған. Оқушы мен ата-анаға логин сынып бетінде ашылады.</div>'}</div>`);
  if ($('#newU')) $('#newU').onclick = () => modal(`<h2>Қызметкерге логин</h2><form class="form" id="uf">
    <label class="f">Рөлі<select name="role">${['deputy', 'specialist', 'class_teacher', 'subject_teacher'].map((x) => `<option value="${x}">${ROLES[x]}</option>`).join('')}</select></label>
    <label class="f">Аты-жөні<input name="name" required></label><label class="f">Сыныбы (сынып жетекшісі, орынбасар үшін)<select name="class_id"><option value="">—</option>${ST.B.classes.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label>
    <p class="small muted">Пән мұғалімінің аты-жөні «Пән мұғалімдері» бөліміндегідей жазылуы керек — сонда ол өз сыныптарының нәтижесін көреді.</p>
    <div class="acts"><button type="button" class="btn ghost" data-close>Болдырмау</button><button class="btn">Логин ашу</button></div></form>`, (m, close) => {
    $('#uf', m).onsubmit = async (e) => { e.preventDefault(); const f = e.target; const c = await act(() => call('createLogin', { kind: f.role.value, name: f.name.value, class_id: f.class_id.value })); close(); await reload(); credModal(c); };
  });
  $$('[data-act]').forEach((b) => { b.onclick = async () => { await act(() => call('setUserActive', { user_id: Number(b.dataset.act), active: b.dataset.v === '1' }), 'Сақталды'); await reload(); }; });
  bindLoginButtons();
};
PAGES.log = async () => {
  setMain(`<h1>🧾 Өзгерістер журналы</h1><p class="muted small">Соңғы 300 өзгеріс. Толық тарих Google кестесінің «log» парағында сақталады.</p>
  <div class="tbl-wrap"><table class="t"><thead><tr><th>Уақыты</th><th>Кім</th><th>Әрекет</th><th>Толығырақ</th></tr></thead><tbody>
  ${(ST.B.log || []).map((x) => `<tr><td class="nowrap small">${esc(x.at)}</td><td>${esc(x.user_name)}</td><td>${esc(x.action)}</td><td class="small">${esc(x.details)}</td></tr>`).join('')}</tbody></table></div>`);
};
PAGES.year = async () => {
  setMain(`<h1>📦 Оқу жылы және архив</h1>
  <div class="card"><h3>Ағымдағы оқу жылы: ${esc(ST.B.current_year)}</h3>
  <p>Оқу жылы аяқталғанда «Оқу жылын жабу» батырмасын басыңыз. Сонда:</p>
  <ul><li>барлық оқушы, сынақ және нәтиже архивке көшеді (ештеңе өшпейді);</li><li>оқушы мен ата-ана логиндері жабылады;</li><li>жаңа оқу жылы басталады, жаңа 11-сынып оқушыларын енгізуге болады.</li></ul>
  <p>Архивті жоғарғы жолдағы оқу жылын таңдау арқылы кез келген уақытта ашып қарауға болады.</p>
  ${isRO() ? '' : `<div class="row"><input id="cy" placeholder="Растау үшін жазыңыз: ${esc(ST.B.current_year)}" style="min-width:300px"><button class="btn danger" id="closeY">Оқу жылын жабу</button></div>`}</div>`);
  if ($('#closeY')) $('#closeY').onclick = async () => {
    if ($('#cy').value.trim() !== ST.B.current_year) return toast('Оқу жылын дәл жазыңыз', true);
    if (!confirm('Оқу жылын жабасыз ба? Бұл әрекетті кері қайтару қиын.')) return;
    await act(() => call('closeYear', { confirm: $('#cy').value.trim() }), 'Оқу жылы жабылды'); ST.year = null; await reload();
  };
};

// ---------- Жүктеу және маршрут ----------
async function boot() {
  ST.B = await call('bootstrap', ST.year ? { year: ST.year } : {});
  ST.me = ST.B.me; reindex();
  LS.set(bootKey(), { token: ST.token, B: ST.B });
}
// Кэштегі деректермен бірден көрсету; жаңасын фонда алып, өзгерсе ғана қайта көрсету
function bootFromCache() {
  const c = LS.get(bootKey());
  if (!c || c.token !== ST.token || !c.B) return false;
  ST.B = c.B; ST.me = c.B.me; reindex(); return true;
}
function safeToRerender() {
  if (document.querySelector('.modal-bg')) return false;
  if (ST.dirty) return false;
  const a = document.activeElement;
  return !(a && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName));
}
async function refreshInBackground() {
  const before = JSON.stringify(ST.B);
  try { await boot(); } catch (e) { return; }
  if (JSON.stringify(ST.B) !== before && safeToRerender()) render();
}
async function reload(rerender = true) { ST.dirty = false; await boot(); ST.pub = null; LS.del('ubt_pub'); if (rerender) render(); }
async function render() {
  ST.dirty = false;
  const h = (location.hash || '#/').slice(2);
  const [name, ...rest] = h.split('/');
  const arg = rest.join('/');
  const publicPages = { '': 'home', kesteler: 'kesteler', login: 'login', news: 'news', announce: 'announce', post: 'post' };
  let page = publicPages[name] !== undefined ? publicPages[name] : name;
  if (!publicPages.hasOwnProperty(name) && !(ST.me && ST.B)) { location.hash = '#/login'; return; }
  renderChrome();
  $('#side').classList.remove('open');
  const fn = PAGES[page];
  if (!fn) { setMain('<div class="empty">Бет табылмады</div>'); return; }
  try { await fn(arg); } catch (e) { setMain(`<div class="empty">Қате: ${esc(e.message)}</div>`); }
}
window.addEventListener('hashchange', render);
window.addEventListener('unhandledrejection', (e) => e.preventDefault());
$('#menuBtn').onclick = () => $('#side').classList.toggle('open');
(async function start() {
  if (ST.token) {
    if (bootFromCache()) {
      await render();
      refreshInBackground();
      if (ST.me && ST.me.must_change) passwordModal(true);
      return;
    }
    try { await boot(); } catch (e) { setToken(null); ST.me = null; ST.B = null; }
  }
  await render();
  if (ST.me && ST.me.must_change) passwordModal(true);
})();
