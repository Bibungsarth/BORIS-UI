const $ = s => document.querySelector(s);
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const api = (u, o) => fetch(u, o).then(r => r.json());
const post = (u, d) => api(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d || {}) });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ================= settings ================= */
let S = {};
const WALLS = {
  g1: 'linear-gradient(160deg,#0f2027,#203a43,#2c5364)',
  g2: 'linear-gradient(160deg,#41295a,#2f0743)',
  g3: 'linear-gradient(160deg,#134e5e,#71b280)',
  g4: 'linear-gradient(160deg,#232526,#414345)',
  g5: 'linear-gradient(160deg,#ff512f,#dd2476)',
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
const setDim = () => { $('#dim').style.opacity = (100 - S.brightness) / 100 * 0.85; };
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
function tick() {
  const d = new Date(), t = timeStr(d);
  $('#time').textContent = t; $('#lt').textContent = t; $('#sbig').textContent = t;
  $('#ld').textContent = d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });
}
async function refreshStatus() {
  try {
    const s = await api('/api/stats');
    $('#sinfo').textContent = `${s.ip}  ·  ${s.temp}°C`;
    const i = $('#sinfo2'); if (i) i.textContent = `${s.ip}  ·  CPU ${s.temp}°C  ·  RAM ${s.ram}%`;
  } catch (e) {}
}

/* ================= lock + screensaver ================= */
function lock() { closeShade(); closeApp(); $('#lock').classList.remove('up'); }
function unlock() { $('#lock').classList.add('up'); }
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
  s: [[...'1234567890'], [...'-/:;()$&@"'], ['SHIFT', ...'.,?!\'', 'BACK'], ['ABC', 'SPACE', 'ENTER', 'DONE']],
};
const KL = { SHIFT: '⇧', BACK: '⌫', SPACE: 'space', ENTER: '↵', DONE: '✓', SYM: '123', ABC: 'ABC' };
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

/* ================= quick panel (drag down from the status bar) ================= */
function buildShade() {
  const s = $('#shade');
  s.innerHTML = `
    <div class="row"><span>☀</span><input id="bri" type="range" min="15" max="100"></div>
    <div class="row"><button class="btn" data-th="dark">Dark</button><button class="btn" data-th="light">Light</button><button class="btn" data-th="color">Colour</button></div>
    <div class="row"><button class="btn" id="qlock">🔒 Lock</button><button class="btn" id="qsleep">🌙 Sleep</button>
      <button class="btn" id="qrb">Reboot</button><button class="btn red" id="qsd">Off</button></div>
    <div class="info" id="sinfo2"></div><div class="grab">⌃</div>`;
  const bri = s.querySelector('#bri'); bri.value = S.brightness;
  bri.oninput = () => { S.brightness = +bri.value; setDim(); };
  bri.onchange = () => save({ brightness: +bri.value });
  s.querySelectorAll('[data-th]').forEach(b => {
    b.classList.toggle('on', S.theme === b.dataset.th);
    b.onclick = () => { save({ theme: b.dataset.th }); buildShade(); };
  });
  s.querySelector('#qlock').onclick = lock;
  s.querySelector('#qsleep').onclick = showSaver;
  s.querySelector('#qrb').onclick = () => ask('Reboot now?', () => post('/api/power/reboot'));
  s.querySelector('#qsd').onclick = () => ask('Shut down?', () => post('/api/power/shutdown'));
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
  cleanup = a.open(b) || null;
}
function closeApp() { hideOSK(); if (cleanup) cleanup(); cleanup = null; $('#app').classList.add('hidden'); }
$('#back').onclick = closeApp;

/* ----- Devices ----- */
const DICON = { light: '💡', fan: '🌀', plug: '🔌', sensor: '🌡️' };
function openDevices(b) {
  const draw = async () => {
    const list = await api('/api/devices');
    b.innerHTML = ''; const g = el('div', 'dgrid');
    list.forEach(d => {
      const c = el('button', 'dev' + (d.on ? ' on' : ''),
        `<div class="di">${DICON[d.type] || '📟'}</div><div>${esc(d.name)}</div><small>${d.type === 'sensor' ? esc(d.value) : (d.on ? 'On' : 'Off')}</small>`);
      if (d.type !== 'sensor') c.onclick = async () => { await post(`/api/devices/${d.id}/toggle`); draw(); };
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

  const upd = () => {
    if (tab === 'c') { q('ck').textContent = timeStr(); q('cd').textContent = new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' }); }
    if (tab === 's') { q('sw').textContent = fmt(run ? acc + Date.now() - t0 : acc); q('ss').textContent = run ? 'Stop' : 'Start'; }
    if (tab === 't') {
      if (trun && remain() === 0) { trun = false; tl = 0; wake(); }
      const r = remain(); q('tm').textContent = (!trun && tl === 0) ? 'Done!' : fmtT(r); q('ts').textContent = trun ? 'Pause' : 'Start';
    }
  };
  const draw = () => {
    b.querySelectorAll('.seg .btn').forEach(x => x.classList.toggle('on', x.dataset.t === tab));
    if (tab === 'c') cv.innerHTML = '<div class="clk"><div class="big" id="ck"></div><div id="cd"></div></div>';
    if (tab === 's') cv.innerHTML = '<div class="clk"><div class="big sm" id="sw"></div><div class="row c"><button id="ss" class="btn on"></button><button id="sr" class="btn">Reset</button></div></div>';
    if (tab === 't') cv.innerHTML = '<div class="clk"><div class="big sm" id="tm"></div><div class="row c"><button class="btn" id="tm1">−1 min</button><button class="btn" id="tp1">+1 min</button></div><div class="row c"><button id="ts" class="btn on"></button><button id="tr" class="btn">Reset</button></div></div>';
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
  [...'C⌫()789÷456×123−0.=+'].forEach(k => {
    const x = el('button', '÷×−+='.includes(k) ? 'op' : '', k);
    x.onclick = () => {
      if (expr === 'Error') expr = '';
      if (k === 'C') expr = '';
      else if (k === '⌫') expr = expr.slice(0, -1);
      else if (k === '=') {
        const e = expr.replace(/÷/g, '/').replace(/×/g, '*').replace(/−/g, '-');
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
    const add = el('button', 'btn on', '＋ New note'); add.onclick = () => edit(null); b.append(add);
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
  draw(); const iv = setInterval(draw, 3000);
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
      b.append(el('div', 'row')).append(rm);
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
  { id: 'devices',  name: 'Devices',    icon: '💡', color: 'linear-gradient(135deg,#f5a623,#f76b1c)', open: openDevices },
  { id: 'clock',    name: 'Clock',      icon: '⏰', color: 'linear-gradient(135deg,#ef5350,#c62828)', open: openClock },
  { id: 'calc',     name: 'Calculator', icon: '🧮', color: 'linear-gradient(135deg,#43e97b,#1e9e57)', open: openCalc },
  { id: 'notes',    name: 'Notes',      icon: '📝', color: 'linear-gradient(135deg,#f9d423,#e6a100)', open: openNotes },
  { id: 'system',   name: 'System',     icon: '📊', color: 'linear-gradient(135deg,#4facfe,#2563eb)', open: openSystem },
  { id: 'settings', name: 'Settings',   icon: '⚙️', color: 'linear-gradient(135deg,#9aa5b1,#5b6570)', open: openSettings },
];

function renderHome() {
  const pages = $('#pages'), dots = $('#dots');
  pages.innerHTML = ''; dots.innerHTML = '';
  for (let i = 0; i < APPS.length; i += 8) {
    const p = el('div', 'page');
    APPS.slice(i, i + 8).forEach(a => {
      const b = el('button', 'icon', `<div class="ico" style="background:${a.color}">${a.icon}</div><span>${a.name}</span>`);
      b.onclick = () => openApp(a); p.append(b);
    });
    pages.append(p); dots.append(el('i'));
  }
  pages.onscroll = () => { const n = Math.round(pages.scrollLeft / pages.clientWidth); [...dots.children].forEach((d, i) => d.classList.toggle('on', i === n)); };
  pages.onscroll();
}

/* ================= boot ================= */
(async () => {
  S = await api('/api/settings');
  applySettings(); renderHome(); refreshStatus();
  if (!S.lock) unlock();
  setInterval(tick, 1000); setInterval(refreshStatus, 5000);
})();