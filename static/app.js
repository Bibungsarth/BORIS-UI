const $ = s => document.querySelector(s);
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const api = (u, o) => fetch(u, o).then(r => r.json());
const post = (u, d) => api(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d || {}) });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ================= SVG icons (no fonts needed) ================= */
const IC = {
  up: '<polyline points="6 15 12 9 18 15"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  calc: '<rect x="5" y="2" width="14" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="8.01" y2="11"/><line x1="12" y1="11" x2="12.01" y2="11"/><line x1="16" y1="11" x2="16.01" y2="11"/><line x1="8" y1="15" x2="8.01" y2="15"/><line x1="12" y1="15" x2="12.01" y2="15"/><line x1="16" y1="15" x2="16.01" y2="15"/><line x1="8" y1="19" x2="8.01" y2="19"/><line x1="12" y1="19" x2="16" y2="19"/>',
  note: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
  cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>',
  sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  power: '<path d="M18.4 6.6a9 9 0 1 1-12.8 0"/><line x1="12" y1="2" x2="12" y2="12"/>',
  sun: '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/>',
  fan: '<circle cx="12" cy="12" r="2"/><path d="M12 10c0-4 1-7 4-7s2 4-4 7zM14 12c4 0 7 1 7 4s-4 2-7-4zM12 14c0 4-1 7-4 7s-2-4 4-7zM10 12c-4 0-7-1-7-4s4-2 7 4z"/>',
  plug: '<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4"/>',
  temp: '<path d="M14 14.8V4a2 2 0 0 0-4 0v10.8a4 4 0 1 0 4 0z"/>',
  dev: '<rect x="4" y="4" width="16" height="16" rx="3"/>',
};
const icon = n => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[n] || IC.dev}</svg>`;

/* ================= settings ================= */
let S = {};
const WALLS = {
  g1: 'linear-gradient(160deg,#0f2027,#203a43,#2c5364)',
  g2: 'linear-gradient(160deg,#41295a,#2f0743)',
  g3: 'linear-gradient(160deg,#134e5e,#2d6a4f)',
  g4: 'linear-gradient(160deg,#232526,#414345)',
  g5: 'linear-gradient(160deg,#7a1f3d,#3a0ca3)',
};
const ACCENTS = ['#4f8cff', '#2ecc71', '#f5a623', '#e74c3c', '#b36bff'];

function applySettings() {
  document.body.dataset.theme = S.theme;
  document.documentElement.style.setProperty('--accent', S.accent);
  const w = S.wallpaper || 'g1';
  $('#wall').style.background = w.startsWith('img:')
    ? `center / cover url(/static/wallpapers/${encodeURIComponent(w.slice(4))})` : (WALLS[w] || WALLS.g1);
  setDim();
  $('#saver').classList.toggle('black', S.saver_type === 'black');
  tick(); wake();
}
function setDim() {
  const o = (100 - S.brightness) / 100 * 0.85, d = $('#dim');
  d.classList.toggle('hidden', o <= 0.01);
  d.style.opacity = o;
}
function save(patch) { Object.assign(S, patch); applySettings(); post('/api/settings', patch); }

/* ================= modal ================= */
function ask(msg, yes) {
  const m = $('#modal');
  m.innerHTML = `<div class="box"><div>${msg}</div><div class="row"><button class="btn" id="mn">Cancel</button><button class="btn on" id="my">OK</button></div></div>`;
  m.classList.remove('hidden');
  $('#mn').onclick = () => m.classList.add('hidden');
  $('#my').onclick = () => { m.classList.add('hidden'); yes(); };
}

/* ================= clock / status bar ================= */
const timeStr = d => (d || new Date()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: !S.clock24 });
let lastT = '';
function tick() {
  const d = new Date(), t = timeStr(d);
  if (t === lastT) return;
  lastT = t;
  $('#time').textContent = t; $('#lt').textContent = t; $('#sbig').textContent = t;
  $('#ld').textContent = d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });
}
async function refreshStatus() {
  try {
    const s = await api('/api/stats');
    const txt = `${s.ip}  ·  ${s.temp}°C`;
    if ($('#sinfo').textContent !== txt) $('#sinfo').textContent = txt;
    const i = $('#sinfo2'); if (i) i.textContent = `${s.ip}  ·  CPU ${s.temp}°C  ·  RAM ${s.ram}%`;
  } catch (e) {}
}

/* ================= lock + screensaver ================= */
function lock() { closeShade(); closeApp(); $('#lock').classList.remove('hidden'); }
function unlock() { $('#lock').classList.add('hidden'); }
(() => {
  const L = $('#lock'); let y0 = null;
  L.addEventListener('pointerdown', e => { y0 = e.clientY; });
  L.addEventListener('pointerup', e => { if (y0 != null && (y0 - e.clientY > 25 || Math.abs(y0 - e.clientY) < 8)) unlock(); y0 = null; });
})();

let idleT, moveT, ignoreClick = 0;
function wake() { clearTimeout(idleT); if (S.saver_minutes > 0) idleT = setTimeout(showSaver, S.saver_minutes * 60000); }
function showSaver() {
  closeShade(); hideOSK();
  const place = () => { const b = $('#sbig'); b.style.left = (3 + Math.random() * 25) + 'vw'; b.style.top = (3 + Math.random() * 45) + 'vh'; };
  place(); clearInterval(moveT); moveT = setInterval(place, 30000);
  $('#saver').classList.remove('hidden');
}
document.addEventListener('pointerdown', e => {
  if (!$('#saver').classList.contains('hidden')) {
    e.stopPropagation(); e.preventDefault();
    $('#saver').classList.add('hidden'); clearInterval(moveT);
    ignoreClick = Date.now() + 500;
    if (S.lock) lock();
  }
  wake();
}, true);
document.addEventListener('click', e => { if (Date.now() < ignoreClick) { e.stopPropagation(); e.preventDefault(); } }, true);

/* ================= on-screen keyboard ================= */
const KB = {
  l: [[...'qwertyuiop'], [...'asdfghjkl'], ['SHIFT', ...'zxcvbnm', 'BACK'], ['SYM', ',', 'SPACE', '.', 'ENTER', 'DONE']],
  u: [[...'QWERTYUIOP'], [...'ASDFGHJKL'], ['SHIFT', ...'ZXCVBNM', 'BACK'], ['SYM', ',', 'SPACE', '.', 'ENTER', 'DONE']],
  s: [[...'1234567890'], [...'-/:;()$&@"'], [...'.,?!\'', 'BACK'], ['ABC', 'SPACE', 'ENTER', 'DONE']],
};
const KL = { SHIFT: 'Aa', BACK: 'Del', SPACE: 'space', ENTER: 'Ret', DONE: 'OK', SYM: '123', ABC: 'ABC' };
const osk = { mode: 'l', target: null };

function renderOSK() {
  const box = $('#osk'); box.innerHTML = '';
  KB[osk.mode].forEach(row => {
    const r = el('div', 'krow');
    row.forEach(k => {
      const b = el('button', 'k' + (k.length > 1 ? (k === 'SPACE' ? ' sp' : ' w') : ''), KL[k] || k);
      b.addEventListener('mousedown', e => e.preventDefault());
      b.addEventListener('pointerdown', e => { e.preventDefault(); press(k); });
      r.append(b);
    });
    box.append(r);
  });
}
function press(k) {
  const t = osk.target; if (!t) return;
  if (k === 'SHIFT') { osk.mode = osk.mode === 'u' ? 'l' : 'u'; return renderOSK(); }
  if (k === 'SYM') { osk.mode = 's'; return renderOSK(); }
  if (k === 'ABC') { osk.mode = 'l'; return renderOSK(); }
  if (k === 'ENTER' && t.tagName === 'INPUT') k = 'DONE';
  if (k === 'DONE') { t.blur(); return hideOSK(); }
  if (k === 'BACK') {
    if (t.selectionStart === t.selectionEnd && t.selectionStart > 0) t.setSelectionRange(t.selectionStart - 1, t.selectionStart);
    t.setRangeText('');
  } else {
    const c = k === 'SPACE' ? ' ' : k === 'ENTER' ? '\n' : k;
    t.setRangeText(c, t.selectionStart, t.selectionEnd, 'end');
    if (osk.mode === 'u') { osk.mode = 'l'; renderOSK(); }
  }
  t.dispatchEvent(new Event('input'));
}
function showOSK(t) { osk.target = t; osk.mode = 'l'; renderOSK(); $('#osk').classList.remove('hidden'); document.body.classList.add('osk'); }
function hideOSK() { osk.target = null; $('#osk').classList.add('hidden'); document.body.classList.remove('osk'); }
document.addEventListener('focusin', e => { if (e.target.matches('textarea, input[type=text]')) showOSK(e.target); });

/* ================= quick panel (drag down from the top bar) ================= */
function buildShade() {
  const s = $('#shade');
  s.innerHTML = `
    <div class="row"><span style="font-size:2rem;display:flex">${icon('sun')}</span><input id="bri" type="range" min="15" max="100"></div>
    <div class="row"><button class="btn" data-th="dark">Dark</button><button class="btn" data-th="light">Light</button><button class="btn" data-th="color">Colour</button></div>
    <div class="row"><button class="btn" id="qlock">${icon('lock')}Lock</button><button class="btn" id="qsleep">${icon('moon')}Sleep</button>
      <button class="btn red" id="qsd">${icon('power')}Off</button></div>
    <div class="info" id="sinfo2"></div><div class="grab">${icon('up')}</div>`;
  const bri = s.querySelector('#bri'); bri.value = S.brightness;
  bri.oninput = () => { S.brightness = +bri.value; setDim(); };
  bri.onchange = () => save({ brightness: +bri.value });
  s.querySelectorAll('[data-th]').forEach(b => {
    b.classList.toggle('on', S.theme === b.dataset.th);
    b.onclick = () => { save({ theme: b.dataset.th }); buildShade(); };
  });
  s.querySelector('#qlock').onclick = lock;
  s.querySelector('#qsleep').onclick = showSaver;
  s.querySelector('#qsd').onclick = () => ask('Reboot or shut down?', () => ask('OK = shut down', () => post('/api/power/shutdown')));
  s.querySelector('.grab').onclick = closeShade;
  refreshStatus();
}
function openShade() { buildShade(); $('#shade').classList.remove('hidden'); $('#scrim').classList.remove('hidden'); }
function closeShade() { $('#shade').classList.add('hidden'); $('#scrim').classList.add('hidden'); }
const shadeOpen = () => !$('#shade').classList.contains('hidden');
(() => {
  const st = $('#status'); let y0 = null, moved = false;
  st.addEventListener('pointerdown', e => { y0 = e.clientY; moved = false; });
  st.addEventListener('pointermove', e => { if (y0 != null && !moved && e.clientY - y0 > 14) { moved = true; openShade(); } });
  st.addEventListener('pointerup', () => { if (y0 != null && !moved) shadeOpen() ? closeShade() : openShade(); y0 = null; });
  st.addEventListener('pointercancel', () => { y0 = null; });
  const sh = $('#shade'); let sy = null;
  sh.addEventListener('pointerdown', e => { if (e.target.matches('input,button')) return; sy = e.clientY; });
  sh.addEventListener('pointerup', e => { if (sy != null && sy - e.clientY > 25) closeShade(); sy = null; });
  $('#scrim').onclick = closeShade;
})();

/* ================= apps framework ================= */
let cleanup = null;
function openApp(a) {
  closeShade();
  $('#apptitle').textContent = a.name;
  const b = $('#appbody'); b.innerHTML = '';
  $('#app').classList.remove('hidden');
  const r = a.open(b); cleanup = typeof r === 'function' ? r : null;
}
function closeApp() { hideOSK(); if (typeof cleanup === 'function') cleanup(); cleanup = null; $('#app').classList.add('hidden'); }
$('#back').onclick = closeApp;

/* ----- Devices ----- */
function openDevices(b) {
  const draw = async () => {
    const list = await api('/api/devices');
    b.innerHTML = ''; const g = el('div', 'dgrid');
    list.forEach(d => {
      const c = el('button', 'dev' + (d.on ? ' on' : ''),
        `<div class="di">${icon(d.type === 'light' ? 'bulb' : d.type === 'sensor' ? 'temp' : d.type)}</div><div>${esc(d.name)}</div><small>${d.type === 'sensor' ? esc(d.value) : (d.on ? 'On' : 'Off')}</small>`);
      if (d.type !== 'sensor') c.onclick = async () => { c.classList.toggle('on'); await post(`/api/devices/${d.id}/toggle`); draw(); };
      g.append(c);
    });
    b.append(g);
  };
  draw();
}

/* ----- Clock: clock / stopwatch / timer ----- */
function openClock(b) {
  b.innerHTML = `<div class="seg"><button class="btn" data-t="c">Clock</button><button class="btn" data-t="s">Stopwatch</button><button class="btn" data-t="t">Timer</button></div><div id="cv"></div>`;
  const cv = b.querySelector('#cv'), q = id => b.querySelector('#' + id);
  let tab = 'c', run = false, t0 = 0, acc = 0, trun = false, tend = 0, tl = 300;
  const fmt = ms => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${Math.floor(ms / 100) % 10}`;
  const fmtT = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const remain = () => trun ? Math.max(0, Math.ceil((tend - Date.now()) / 1000)) : tl;
  const set = (id, v) => { const e = q(id); if (e && e.textContent !== v) e.textContent = v; };

  const upd = () => {
    if (tab === 'c') { set('ck', timeStr()); set('cd', new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })); }
    if (tab === 's') { set('sw', fmt(run ? acc + Date.now() - t0 : acc)); set('ss', run ? 'Stop' : 'Start'); }
    if (tab === 't') {
      if (trun && remain() === 0) { trun = false; tl = 0; wake(); }
      set('tm', (!trun && tl === 0) ? 'Done!' : fmtT(remain())); set('ts', trun ? 'Pause' : 'Start');
    }
  };
  const draw = () => {
    b.querySelectorAll('.seg .btn').forEach(x => x.classList.toggle('on', x.dataset.t === tab));
    if (tab === 'c') cv.innerHTML = '<div class="clk"><div class="big" id="ck"></div><div id="cd"></div></div>';
    if (tab === 's') cv.innerHTML = '<div class="clk"><div class="big sm" id="sw"></div><div class="row c"><button id="ss" class="btn on"></button><button id="sr" class="btn">Reset</button></div></div>';
    if (tab === 't') cv.innerHTML = '<div class="clk"><div class="big sm" id="tm"></div><div class="row c"><button class="btn" id="tm1">-1 min</button><button class="btn" id="tp1">+1 min</button></div><div class="row c"><button id="ts" class="btn on"></button><button id="tr" class="btn">Reset</button></div></div>';
    if (tab === 's') {
      q('ss').onclick = () => { if (run) { acc += Date.now() - t0; run = false; } else { t0 = Date.now(); run = true; } upd(); };
      q('sr').onclick = () => { run = false; acc = 0; upd(); };
    }
    if (tab === 't') {
      q('tp1').onclick = () => { if (!trun) tl += 60; upd(); };
      q('tm1').onclick = () => { if (!trun) tl = Math.max(0, tl - 60); upd(); };
      q('ts').onclick = () => { if (trun) { tl = remain(); trun = false; } else if (tl > 0) { tend = Date.now() + tl * 1000; trun = true; } upd(); };
      q('tr').onclick = () => { trun = false; tl = 300; upd(); };
    }
    upd();
  };
  b.querySelectorAll('.seg .btn').forEach(x => x.onclick = () => { tab = x.dataset.t; draw(); });
  draw();
  const iv = setInterval(upd, 200);
  return () => clearInterval(iv);
}

/* ----- Calculator ----- */
function openCalc(b) {
  let expr = '';
  b.innerHTML = '<div class="calc"><div id="cdisp">0</div><div class="ckeys"></div></div>';
  const disp = b.querySelector('#cdisp'), keys = b.querySelector('.ckeys');
  const show = () => { disp.textContent = expr || '0'; };
  ['C', 'DEL', '(', ')', '7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '-', '0', '.', '=', '+'].forEach(k => {
    const x = el('button', '÷×-+='.includes(k) && k.length === 1 ? 'op' : '', k);
    x.onclick = () => {
      if (expr === 'Error') expr = '';
      if (k === 'C') expr = '';
      else if (k === 'DEL') expr = expr.slice(0, -1);
      else if (k === '=') {
        const e = expr.replace(/÷/g, '/').replace(/×/g, '*');
        if (/^[0-9+\-*/.() ]+$/.test(e)) {
          try { expr = String(Math.round(Function('"use strict";return (' + e + ')')() * 1e10) / 1e10); } catch (_) { expr = 'Error'; }
        }
      } else expr += k;
      show();
    };
    keys.append(x);
  });
}

/* ----- Notes ----- */
async function openNotes(b) {
  let notes = await api('/api/notes');
  const persist = () => post('/api/notes', notes);
  const list = () => {
    hideOSK(); b.innerHTML = '';
    const add = el('button', 'btn on', '+ New note'); add.onclick = () => edit(null); b.append(add);
    notes.forEach(n => { const c = el('button', 'note'); c.textContent = n.text.split('\n')[0] || '(empty)'; c.onclick = () => edit(n); b.append(c); });
  };
  const edit = n => {
    b.innerHTML = '';
    const ta = el('textarea'); ta.setAttribute('inputmode', 'none'); ta.value = n ? n.text : '';
    const row = el('div', 'row'); row.style.marginTop = '.8rem';
    const sv = el('button', 'btn on', 'Save'), bk = el('button', 'btn', 'Cancel'), del = el('button', 'btn red', 'Delete');
    sv.onclick = () => { if (n) n.text = ta.value; else if (ta.value.trim()) notes.unshift({ id: Date.now(), text: ta.value }); persist(); list(); };
    del.onclick = () => { notes = notes.filter(x => x !== n); persist(); list(); };
    bk.onclick = list;
    row.append(sv, bk, del); b.append(ta, row); ta.focus();
  };
  list();
}

/* ----- System ----- */
function openSystem(b) {
  const draw = async () => {
    const s = await api('/api/stats');
    b.innerHTML = ['CPU temperature|' + s.temp + '°C', 'RAM used|' + s.ram + '%', 'Disk used|' + s.disk + '%',
      'IP address|' + s.ip, 'Hostname|' + s.host, 'Uptime|' + s.uptime]
      .map(r => { const [k, v] = r.split('|'); return `<div class="kv"><span>${k}</span><b>${esc(v)}</b></div>`; }).join('');
  };
  draw(); const iv = setInterval(draw, 4000);
  return () => clearInterval(iv);
}

/* ----- Settings ----- */
function openSettings(b) {
  const draw = async () => {
    const keep = b.scrollTop; b.innerHTML = '';
    const sec = t => { b.append(el('h3', null, t)); const r = el('div', 'row wrap'); b.append(r); return r; };
    const chip = (r, label, on, fn) => { const x = el('button', 'btn' + (on ? ' on' : ''), label); x.onclick = () => { fn(); draw(); }; r.append(x); };

    let r = sec('Theme');
    [['dark', 'Dark'], ['light', 'Light'], ['color', 'Colourful']].forEach(([v, l]) => chip(r, l, S.theme === v, () => save({ theme: v })));

    r = sec('Accent colour');
    ACCENTS.forEach(c => { const x = el('button', 'sw' + (S.accent === c ? ' on' : '')); x.style.background = c; x.onclick = () => { save({ accent: c }); draw(); }; r.append(x); });

    r = sec('Wallpaper');
    const ups = await api('/api/wallpapers');
    Object.keys(WALLS).forEach(k => { const x = el('button', 'wsw' + (S.wallpaper === k ? ' on' : '')); x.style.background = WALLS[k]; x.onclick = () => { save({ wallpaper: k }); draw(); }; r.append(x); });
    ups.forEach(f => {
      const x = el('button', 'wsw' + (S.wallpaper === 'img:' + f ? ' on' : ''));
      x.style.backgroundImage = `url(/static/wallpapers/${encodeURIComponent(f)})`;
      x.onclick = () => { save({ wallpaper: 'img:' + f }); draw(); }; r.append(x);
    });
    if (S.wallpaper.startsWith('img:')) {
      const f = S.wallpaper.slice(4);
      const rm = el('button', 'btn red', 'Remove this wallpaper');
      rm.onclick = () => ask('Delete this wallpaper?', async () => { await fetch('/api/wallpaper/' + encodeURIComponent(f), { method: 'DELETE' }); save({ wallpaper: 'g1' }); draw(); });
      const w = el('div', 'row'); w.style.marginTop = '.6rem'; w.append(rm); b.append(w);
    }
    b.append(el('div', 'info', 'Add your own from a laptop: http://&lt;pi-ip&gt;:8000/upload'));

    r = sec('Screen saver');
    [[0, 'Off'], [1, '1 min'], [2, '2 min'], [5, '5 min']].forEach(([v, l]) => chip(r, l, S.saver_minutes === v, () => save({ saver_minutes: v })));
    r = el('div', 'row wrap'); r.style.marginTop = '.6rem'; b.append(r);
    [['clock', 'Clock'], ['black', 'Black']].forEach(([v, l]) => chip(r, l, S.saver_type === v, () => save({ saver_type: v })));

    r = sec('Lock screen');
    chip(r, 'On', S.lock, () => save({ lock: true })); chip(r, 'Off', !S.lock, () => save({ lock: false }));

    r = sec('Clock format');
    chip(r, '24 hour', S.clock24, () => save({ clock24: true })); chip(r, '12 hour', !S.clock24, () => save({ clock24: false }));

    r = sec('Time');
    [['Asia/Kolkata', 'India'], ['UTC', 'UTC'], ['Asia/Dubai', 'Dubai'], ['Europe/London', 'London']].forEach(([z, l]) => {
      const x = el('button', 'btn', l);
      x.onclick = async () => { await post('/api/timezone', { tz: z }); location.reload(); };
      r.append(x);
    });
    const sy = el('button', 'btn on', 'Sync now');
    sy.onclick = async () => { sy.textContent = 'Syncing...'; await post('/api/time/sync'); setTimeout(draw, 3000); };
    r.append(sy);
    try {
      const ti = await api('/api/time');
      b.append(el('div', 'info', `${esc(ti.tz)} · ${ti.ntp ? 'synced with internet' : 'NOT synced'} · RTC ${ti.rtc ? 'found' : 'not found'}`));
    } catch (e) {}

    r = sec('Fan');
    try {
      const f = await fanGet();
      if (!f.available) { b.append(el('div', 'info', 'No fan detected on the Pi 5 fan header')); }
      else {
        [['auto', 'Auto'], [0, 'Off'], [40, '40%'], [70, '70%'], [100, 'Max']].forEach(([v, l]) => {
          const on = v === 'auto' ? f.mode === 'auto' : (f.mode === 'manual' && f.speed === v);
          const x = el('button', 'btn' + (on ? ' on' : ''), l);
          x.onclick = async () => { await fanSet(v === 'auto' ? { mode: 'auto' } : { mode: 'manual', speed: v }); draw(); };
          r.append(x);
        });
        const r2 = el('div', 'row'); r2.style.marginTop = '.6rem';
        const sl = el('input'); sl.type = 'range'; sl.min = 0; sl.max = 100; sl.step = 5;
        sl.value = f.mode === 'auto' ? f.pwm : f.speed;
        sl.onchange = async () => { await fanSet({ mode: 'manual', speed: +sl.value }); draw(); };
        r2.append(sl); b.append(r2);
        b.append(el('div', 'info', `${f.mode === 'auto' ? 'Automatic' : 'Manual ' + f.speed + '%'} · ${f.pwm}% · ${f.rpm == null ? '-' : f.rpm} RPM · CPU ${f.temp}°C`));
      }
    } catch (e) {}

    r = sec('Brightness');
    const s = el('input'); s.type = 'range'; s.min = 15; s.max = 100; s.value = S.brightness;
    s.oninput = () => { S.brightness = +s.value; setDim(); }; s.onchange = () => save({ brightness: +s.value });
    r.append(s);

    r = sec('Power');
    const rb = el('button', 'btn', 'Reboot'), sd = el('button', 'btn red', 'Shut down');
    rb.onclick = () => ask('Reboot now?', () => post('/api/power/reboot'));
    sd.onclick = () => ask('Shut down?', () => post('/api/power/shutdown'));
    r.append(rb, sd);
    b.scrollTop = keep;
  };
  draw();
}

/* ================= app list (add new apps here) ================= */
const APPS = [
  { id: 'devices',  name: 'Devices',    ic: 'bulb',    color: '#f59e0b', open: openDevices },
  { id: 'clock',    name: 'Clock',      ic: 'clock',   color: '#ef4444', open: openClock },
  { id: 'calc',     name: 'Calculator', ic: 'calc',    color: '#22c55e', open: openCalc },
  { id: 'notes',    name: 'Notes',      ic: 'note',    color: '#eab308', open: openNotes },
  { id: 'system',   name: 'System',     ic: 'cpu',     color: '#3b82f6', open: openSystem },
  { id: 'settings', name: 'Settings',   ic: 'sliders', color: '#64748b', open: openSettings },
];

/* ================= home screen (instant page switch, no animation) ================= */
let page = 0, npages = 1;
function showPage(n) {
  page = Math.max(0, Math.min(npages - 1, n));
  [...$('#pages').children].forEach((p, i) => p.classList.toggle('hidden', i !== page));
  [...$('#dots').children].forEach((d, i) => d.classList.toggle('on', i === page));
}
function renderHome() {
  const pages = $('#pages'), dots = $('#dots');
  pages.innerHTML = ''; dots.innerHTML = '';
  npages = Math.max(1, Math.ceil(APPS.length / 8));
  for (let i = 0; i < APPS.length; i += 8) {
    const p = el('div', 'page');
    APPS.slice(i, i + 8).forEach(a => {
      const b = el('button', 'icon', `<div class="ico" style="background:${a.color}">${icon(a.ic)}</div><span>${a.name}</span>`);
      b.onclick = () => openApp(a); p.append(b);
    });
    pages.append(p); dots.append(el('i'));
  }
  showPage(0);
  let sx = null, sy = 0, swiped = false;
  pages.onpointerdown = e => { sx = e.clientX; sy = e.clientY; swiped = false; };
  pages.onpointerup = e => {
    if (sx == null) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) { swiped = true; showPage(page + (dx < 0 ? 1 : -1)); }
    sx = null;
  };
  pages.addEventListener('click', e => { if (swiped) { e.stopPropagation(); e.preventDefault(); swiped = false; } }, true);
}

/* ================= boot ================= */
(async () => {
  S = await api('/api/settings');
  applySettings(); renderHome(); refreshStatus();
  if (!S.lock) unlock();
  setInterval(tick, 1000); setInterval(refreshStatus, 10000);
})();
/* ===== swipe down anywhere = open quick panel, swipe up = close ===== */
(() => {
  let x0 = null, y0 = 0, atTop = true, done = false;
  const blocked = () =>
    !$('#lock').classList.contains('hidden') || !$('#saver').classList.contains('hidden') ||
    !$('#modal').classList.contains('hidden') || document.body.classList.contains('osk');
  document.addEventListener('touchstart', e => {
    const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; done = false;
    const sc = e.target.closest && e.target.closest('#appbody');
    atTop = !sc || sc.scrollTop <= 0;
  }, { passive: true, capture: true });
  document.addEventListener('touchmove', e => {
    if (x0 == null || done || blocked()) return;
    const t = e.touches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    if (Math.abs(dy) < 35 || Math.abs(dy) < Math.abs(dx) * 1.5) return;
    if (dy > 0 && !shadeOpen() && atTop) { done = true; openShade(); }
    else if (dy < 0 && shadeOpen()) { done = true; closeShade(); }
  }, { passive: true, capture: true });
  document.addEventListener('touchend', () => { x0 = null; }, true);
})();

/* ===== touch guard: stops ghost taps, noise, tap-through ===== */
const TG = { x: 0, y: 0, px: 0, py: 0, t: 0, moved: false, noisy: false, last: 0, block: 0 };
document.addEventListener('pointerdown', e => {
  TG.x = TG.px = e.clientX; TG.y = TG.py = e.clientY; TG.t = Date.now(); TG.moved = false; TG.noisy = false;
}, true);
document.addEventListener('pointermove', e => {
  if (Math.hypot(e.clientX - TG.x, e.clientY - TG.y) > 14) TG.moved = true;
  if (Math.hypot(e.clientX - TG.px, e.clientY - TG.py) > 90) TG.noisy = true;
  TG.px = e.clientX; TG.py = e.clientY;
}, true);
document.addEventListener('click', e => {
  const n = Date.now();
  if (TG.moved || TG.noisy || n < TG.block || n - TG.last < 250 || n - TG.t > 900) { e.stopPropagation(); e.preventDefault(); return; }
  TG.last = n;
}, true);
['#app', '#lock', '#shade', '#modal', '#saver'].forEach(sel =>
  new MutationObserver(() => { TG.block = Date.now() + 300; }).observe($(sel), { attributes: true, attributeFilter: ['class'] }));
{ const _p = press; let lt = 0; press = k => { const n = Date.now(); if (n - lt < 70) return; lt = n; _p(k); }; }

/* ===== time with seconds + AM/PM, screensaver with date ===== */
const pad2 = n => String(n).padStart(2, '0');
function timeParts(d) {
  let h = d.getHours(), ap = '';
  if (!S.clock24) { ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; } else h = pad2(h);
  return { t: `${h}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`, ap };
}
$('#sbig').innerHTML = '<div id="stime"></div><div id="sdate"></div>';
let lastFull = '';
tick = function () {
  const d = new Date(), p = timeParts(d), full = p.t + p.ap;
  if (full === lastFull) return;
  lastFull = full;
  $('#time').textContent = p.t + (p.ap ? ' ' + p.ap : '');
  $('#stime').innerHTML = p.t + (p.ap ? '<span class="ap">' + p.ap + '</span>' : '');
  const date = d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  $('#sdate').textContent = date;
  $('#ld').textContent = d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });
  const m = timeStr(d);
  if ($('#lt').textContent !== m) $('#lt').textContent = m;
};
setInterval(tick, 250);
tick();

/* ===== swipe guard: no taps during or right after a swipe ===== */
(() => {
  let touching = false, swiping = false, x0 = 0, y0 = 0, until = 0;
  document.addEventListener('touchstart', e => {
    touching = true; swiping = false;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
  }, { passive: true, capture: true });
  document.addEventListener('touchmove', e => {
    const t = e.touches[0];
    if (Math.hypot(t.clientX - x0, t.clientY - y0) > 10) { swiping = true; TG.moved = true; }
  }, { passive: true, capture: true });
  const end = () => {
    touching = false;
    if (swiping) until = Date.now() + 500;
    swiping = false;
  };
  document.addEventListener('touchend', end, true);
  document.addEventListener('touchcancel', end, true);
  // the panel opening or closing under a finger counts as a swipe
  ['#shade', '#scrim', '#app'].forEach(sel =>
    new MutationObserver(() => { if (touching) swiping = true; })
      .observe($(sel), { attributes: true, attributeFilter: ['class'] }));
  document.addEventListener('click', e => {
    if (swiping || Date.now() < until) { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);
})();

/* ===== fan control ===== */
const fanGet = () => api('/api/fan');
const fanSet = d => post('/api/fan', d);
let fanLast = 50;
const _bsFan = buildShade;
buildShade = function () {
  _bsFan();
  const s = $('#shade'), row = el('div', 'row');
  row.innerHTML = `<button class="btn" id="qfan" style="flex:0 0 40%">${icon('fan')}<span id="qfl">Fan</span></button><input id="qfs" type="range" min="0" max="100" step="5">`;
  s.insertBefore(row, s.querySelector('.info'));
  const btn = row.querySelector('#qfan'), lab = row.querySelector('#qfl'), sl = row.querySelector('#qfs');
  const show = f => {
    btn.classList.toggle('on', f.mode === 'auto');
    lab.textContent = f.mode === 'auto' ? 'Auto' : f.speed + '%';
    sl.value = f.mode === 'auto' ? (f.pwm || 0) : f.speed;
    if (f.mode === 'manual') fanLast = f.speed;
  };
  fanGet().then(f => { if (!f.available) row.remove(); else show(f); }).catch(() => row.remove());
  sl.oninput = () => { lab.textContent = sl.value + '%'; btn.classList.remove('on'); };
  sl.onchange = () => fanSet({ mode: 'manual', speed: +sl.value }).then(show);
  btn.onclick = async () => {
    const f = await fanGet();
    show(await fanSet(f.mode === 'auto' ? { mode: 'manual', speed: fanLast } : { mode: 'auto' }));
  };
};
