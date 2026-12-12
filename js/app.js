/* Mekteb-i Hukuk — vize çalışma uygulaması */
(function () {
  'use strict';
  const D = window.LEARN_DATA, P = window.ICONS;
  const $app = document.getElementById('app');
  const $tab = document.getElementById('tabbar');
  const KEY = 'learn.v1';
  const I = (n, extra) => `<svg class="i${extra ? ' ' + extra : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.info}"/></svg>`;

  /* ---------- dersler ---------- */
  const STYLE = { medeni: 'scale', giris: 'cap', anayasa: 'columns', roma: 'laurel', iktisat: 'trend', siyasi: 'globe', felsefe: 'bulb' };
  D.courses.forEach(c => { c.i = STYLE[c.id] || 'book'; c.c = `var(--c-${c.id})`; });
  const COURSE = Object.fromEntries(D.courses.map(c => [c.id, c]));
  const SHORT = { medeni: 'Medeni', giris: 'Giriş', anayasa: 'Anayasa', roma: 'Roma', iktisat: 'İktisat', siyasi: 'Siyasi T.', felsefe: 'Felsefe' };
  const ITEMS = {};
  D.mcq.forEach(q => ITEMS[q.id] = Object.assign({ type: 'mcq' }, q));
  D.tf.forEach(q => ITEMS[q.id] = Object.assign({ type: 'tf' }, q));
  (D.fb || []).forEach(q => ITEMS[q.id] = Object.assign({ type: 'fb' }, q));
  D.fb = D.fb || []; D.lessons = D.lessons || [];
  const LESSON = Object.fromEntries(D.lessons.map(l => [l.id, l]));

  /* ---------- depolama ---------- */
  const dstr = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => dstr(new Date());
  const defaults = () => ({ name: '', onboarded: false, xp: 0, answered: 0, correct: 0, streak: { last: null, days: 0 }, daily: { date: today(), n: 0 }, goal: 20, perQ: {}, wrong: {}, best: {}, cards: {}, open: {}, openTxt: {}, lessons: {}, konu: {}, reports: {}, ctab: {}, badges: [], maxCombo: 0, hist: {}, exams: {}, notes: {}, qotd: null, lastTest: null, testPref: { cid: '', n: 20, mode: 'learn', pick: 'smart' }, settings: { sound: true, tick: true, vib: true, theme: 'light', style: 'paper', fs: 'm' } });
  let S;
  try { S = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = defaults(); }
  S.settings = Object.assign(defaults().settings, S.settings || {});
  S.testPref = Object.assign(defaults().testPref, S.testPref || {});
  if (!S.mig2) { S.settings.theme = 'light'; S.settings.style = 'paper'; S.mig2 = 1; }
  ['hist', 'exams', 'notes'].forEach(k => { if (!S[k] || typeof S[k] !== 'object') S[k] = {}; });
  ['openTxt', 'lessons', 'reports', 'ctab'].forEach(k => { if (!S[k] || typeof S[k] !== 'object') S[k] = {}; });
  /* otomatik çift yedek: localStorage + IndexedDB + günlük ikinci kopya */
  let idbP = null;
  const idb = () => idbP || (idbP = new Promise(r => { try { const q = indexedDB.open('mektebi', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => r(q.result); q.onerror = () => r(null); } catch (e) { r(null); } }));
  const idbPut = v => idb().then(db => { if (!db) return; try { db.transaction('kv', 'readwrite').objectStore('kv').put(v, KEY); } catch (e) { } });
  const idbGet = () => idb().then(db => db ? new Promise(r => { try { const q = db.transaction('kv').objectStore('kv').get(KEY); q.onsuccess = () => r(q.result || null); q.onerror = () => r(null); } catch (e) { r(null); } }) : null);
  let idbT = 0;
  const save = () => {
    S.savedAt = Date.now(); const js = JSON.stringify(S);
    try { localStorage.setItem(KEY, js); } catch (e) { }
    try { const bk = localStorage.getItem(KEY + '.bak.d'); if (bk !== today()) { localStorage.setItem(KEY + '.bak', js); localStorage.setItem(KEY + '.bak.d', today()); } } catch (e) { }
    clearTimeout(idbT); idbT = setTimeout(() => idbPut(js), 400);
  };
  function restoreFrom(js) { try { const o = JSON.parse(js); if (!o || typeof o !== 'object') return false; S = Object.assign(defaults(), o); S.settings = Object.assign(defaults().settings, S.settings || {}); S.testPref = Object.assign(defaults().testPref, S.testPref || {}); ['hist', 'exams', 'notes', 'openTxt', 'lessons', 'reports', 'ctab'].forEach(k => { if (!S[k] || typeof S[k] !== 'object') S[k] = {}; }); return true; } catch (e) { return false; } }
  // ana kopya bozuk/boşsa: önce IndexedDB, sonra günlük kopya
  (function recover() {
    const empty = () => !S.answered && !S.onboarded;
    if (empty()) { try { const b = localStorage.getItem(KEY + '.bak'); if (b && restoreFrom(b) && !empty()) save(); } catch (e) { } }
    idbGet().then(js => { if (!js) { if (!empty()) idbPut(JSON.stringify(S)); return; } try { const o = JSON.parse(js); if ((o.savedAt || 0) > (S.savedAt || 0) && (o.answered || 0) >= (S.answered || 0) && restoreFrom(js)) { save(); const ob = document.querySelector('.ob'); if (ob && S.onboarded) ob.remove(); applyTheme(); render(); } } catch (e) { } });
  })();
  let persistAsked = false;
  function askPersist() { if (persistAsked) return; persistAsked = true; try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().then(v => { S.persisted = !!v; }); } catch (e) { } }
  if (S.daily.date !== today()) { S.daily = { date: today(), n: 0 }; save(); }

  /* ---------- tema ---------- */
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  function applyTheme() {
    const mode = S.settings.theme === 'auto' ? (mq.matches ? 'dark' : 'light') : S.settings.theme;
    const t = (S.settings.style === 'ios' ? 'ios-' : 'paper-') + mode;
    document.documentElement.setAttribute('data-theme', t);
    document.documentElement.setAttribute('data-fs', S.settings.fs || 'm');
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    const m = document.querySelector('meta[name=theme-color]'); if (m && bg) m.content = bg;
  }
  mq.addEventListener ? mq.addEventListener('change', applyTheme) : mq.addListener(applyTheme);
  applyTheme();

  /* ---------- yardımcılar ---------- */
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const level = xp => { let l = 1, need = 100, x = xp; while (x >= need) { x -= need; l++; need = Math.round(need * 1.25); } return { l, x, need }; };
  const pct = (a, b) => b ? Math.max(0, Math.min(100, Math.round(a * 100 / b))) : 0;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const L = 'ABCDE';
  const initial = () => (S.name || 'L').trim().charAt(0).toLocaleUpperCase('tr');
  const firstName = () => (S.name || '').trim().split(/\s+/)[0];
  const sq = (icon, color, cls = '') => `<span class="sq ${cls}" style="background:${color}">${I(icon)}</span>`;
  const RANKS = [[12, 'Şeyhülislam'], [9, 'Kazasker'], [7, 'Müderris'], [5, 'Muid'], [3, 'Kalfa'], [1, 'Talebe']];
  const RANK = l => RANKS.find(r => l >= r[0])[1];

  function ring(p, size, stroke, grad, inner) {
    const r = 50 - stroke / 2 - 1, C = 2 * Math.PI * r, id = 'g' + Math.random().toString(36).slice(2, 7);
    const off = C * (1 - Math.min(1, p / 100));
    return `<div class="ringwrap" style="width:${size}px;height:${size}px"><svg viewBox="0 0 100 100"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${grad[0]}"/><stop offset="1" stop-color="${grad[1]}"/></linearGradient></defs>
      <circle class="ring-track" cx="50" cy="50" r="${r}" stroke-width="${stroke}"/>
      <circle class="ring-val" cx="50" cy="50" r="${r}" stroke-width="${stroke}" stroke="url(#${id})" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-off="${off}"/></svg><div class="rv">${inner}</div></div>`;
  }
  const accentGrad = () => S.settings.style === 'ios' ? ['#5ac8fa', '#007aff'] : ['#c0606b', '#8c2f39'];
  function animateRings() {
    requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('.ring-val[data-off]').forEach(c => { c.style.strokeDashoffset = c.dataset.off; })));
    document.querySelectorAll('.result .rv b').forEach(b => {
      const m = b.textContent.match(/^(%?)(\d+)$/); if (!m) return; const end = +m[2], pre = m[1]; if (!end) return;
      const t0 = performance.now(), dur = 1150; let lastStep = -1;
      (function f(now) { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = Math.round(end * e); b.textContent = pre + v; const st = Math.floor(e * 10); if (st !== lastStep) { lastStep = st; if (k < 1) { sfx('count'); haptic(3); } } if (k < 1) requestAnimationFrame(f); })(t0);
    });
  }
  function stampIt(text, big) {
    const host = document.querySelector('.result .ringwrap'); if (!host) return;
    const el = document.createElement('div'); el.className = 'stamp' + (big ? ' big' : ''); el.innerHTML = `<span>${text}</span>`;
    host.appendChild(el); setTimeout(() => { sfx('stamp'); haptic([18, 30, 10]); }, 260);
  }

  /* ses + dokunsal */
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let hsw = null;
  function iosTick() {
    if (!hsw) { hsw = document.createElement('label'); hsw.setAttribute('aria-hidden', 'true'); hsw.style.cssText = 'position:fixed;left:-200px;top:0;opacity:0;pointer-events:none'; const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1; hsw.appendChild(i); document.body.appendChild(hsw); }
    try { hsw.click(); } catch (e) { }
  }
  function haptic(n) {
    if (!S.settings.vib) return;
    if (navigator.vibrate) { try { navigator.vibrate(n); } catch (e) { } return; }
    if (IOS) { iosTick(); if (Array.isArray(n)) setTimeout(iosTick, 90); }
  }
  let actx = null, out = null, rev = null, nbuf = null;
  function ac() {
    if (!actx) {
      try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) { }
      actx = new (window.AudioContext || window.webkitAudioContext)();
      const comp = actx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(actx.destination);
      out = actx.createGain(); out.gain.value = .9; out.connect(comp);
      const len = actx.sampleRate * 1.1, ir = actx.createBuffer(2, len, actx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
      const cv = actx.createConvolver(); cv.buffer = ir; rev = actx.createGain(); rev.gain.value = .22; rev.connect(cv); cv.connect(comp);
      nbuf = actx.createBuffer(1, actx.sampleRate, actx.sampleRate); const nd = nbuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    }
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }
  function env(g, t, a, peak, dur) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur); }
  function tone(f, t, dur, o = {}) {
    const x = actx, os = x.createOscillator(), g = x.createGain();
    os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur * .6));
    env(g, t, o.a || .006, o.v || .1, dur); os.connect(g); g.connect(out); if (o.rev) { const r = x.createGain(); r.gain.value = o.rev; g.connect(r); r.connect(rev); }
    os.start(t); os.stop(t + dur + .05);
  }
  function noise(t, dur, o = {}) {
    const x = actx, src = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain();
    src.buffer = nbuf; f.type = o.ft || 'bandpass'; f.frequency.setValueAtTime(o.f || 3000, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur); f.Q.value = o.q || 1;
    env(g, t, o.a || .002, o.v || .1, dur); src.connect(f); f.connect(g); g.connect(out); if (o.rev) { const r = x.createGain(); r.gain.value = o.rev; g.connect(r); r.connect(rev); }
    src.start(t, Math.random() * .5); src.stop(t + dur + .05);
  }
  const SFX = {
    tap() { noise(actx.currentTime, .018, { f: 4200, q: 1.4, v: .16 }); tone(1750, actx.currentTime, .02, { v: .025 }); },
    select() { const t = actx.currentTime; tone(560, t, .09, { to: 840, glide: .05, v: .1 }); noise(t, .02, { f: 3500, v: .08 }); },
    toggle() { const t = actx.currentTime; noise(t, .015, { f: 3000, q: 2, v: .14 }); noise(t + .045, .015, { f: 4200, q: 2, v: .1 }); },
    ok(combo) { const t = actx.currentTime, k = Math.pow(2, Math.min(6, Math.max(0, (combo || 1) - 1)) * 2 / 12); [[1046.5, 0], [1568, .085]].forEach(([f, d]) => { tone(f * k, t + d, .55, { v: .1, rev: .5 }); tone(f * 2 * k, t + d, .25, { v: .025, type: 'triangle' }); }); },
    bad() { const t = actx.currentTime; tone(330, t, .2, { to: 233, type: 'triangle', v: .13 }); tone(262, t + .12, .28, { to: 185, type: 'triangle', v: .11 }); noise(t, .05, { ft: 'lowpass', f: 600, v: .1 }); },
    tick(hi, urgent) { const t = actx.currentTime; noise(t, .012, { f: hi ? 2900 : 2200, q: 9, v: urgent ? .5 : .28 }); tone(hi ? 1900 : 1450, t, .03, { v: urgent ? .07 : .035 }); },
    whoosh() { noise(actx.currentTime, .26, { f: 500, to: 2600, q: .8, v: .05, a: .08 }); },
    flip() { const t = actx.currentTime; noise(t, .14, { ft: 'highpass', f: 1200, to: 5000, v: .07, a: .03 }); noise(t + .1, .02, { f: 2600, v: .1 }); },
    win() { const t = actx.currentTime; [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => { tone(f, t + i * .085, .7, { v: .085, rev: .6 }); tone(f * 2, t + i * .085, .3, { v: .02, type: 'triangle' }); }); },
    level() { const t = actx.currentTime; [1318.5, 1568, 1975.5, 2637, 3136].forEach((f, i) => tone(f, t + i * .055, .5, { v: .05, rev: .8 })); noise(t, .6, { ft: 'highpass', f: 6000, v: .03, a: .2, rev: .5 }); },
    stamp() { const t = actx.currentTime; tone(92, t, .22, { to: 48, v: .32 }); noise(t, .09, { ft: 'lowpass', f: 900, v: .38 }); noise(t + .01, .05, { f: 2400, q: 1.2, v: .07 }); },
    count() { const t = actx.currentTime; noise(t, .008, { f: 3200, q: 8, v: .16 }); tone(2100, t, .018, { v: .02 }); },
    timeup() { const t = actx.currentTime; [784, 659.25, 523.25].forEach((f, i) => tone(f, t + i * .16, .4, { v: .1, type: 'triangle', rev: .3 })); }
  };
  function sfx(name, ...a) { if (!S.settings.sound) return; try { ac(); SFX[name](...a); } catch (e) { } }
  function beep(ok, combo) { haptic(ok ? 12 : [30, 50, 30]); sfx(ok ? 'ok' : 'bad', combo); }
  ['touchstart', 'pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { if (S.settings.sound) try { ac(); } catch (e) { } }, { passive: true, capture: true }));

  /* ---------- aralıklı tekrar ---------- */
  const INT = [1, 1, 3, 7, 21, 60];
  const addDays = (ds, n) => { const d = new Date(ds + 'T12:00:00'); d.setDate(d.getDate() + n); return dstr(d); };
  const ivl = p => INT[Math.min(p.s, INT.length - 1)];
  const dueOf = p => p.d ? addDays(p.d, ivl(p)) : today();
  const isDue = p => p && dueOf(p) <= today();
  // hâkimiyet: doğru bilinen ve tekrar zamanı bir aralıktan fazla geçmemiş sorular (unutma göstergesi)
  const held = p => p && p.s >= 1 && (!p.d || addDays(dueOf(p), ivl(p)) >= today());
  const dueIds = cid => Object.keys(S.perQ).filter(id => ITEMS[id] && (!cid || ITEMS[id].d === cid) && isDue(S.perQ[id]));

  /* ---------- ilerleme ---------- */
  function record(id, ok, xpGain) {
    const lv0 = level(S.xp).l;
    const p = S.perQ[id] || (S.perQ[id] = { s: 0, n: 0, c: 0 });
    p.n++; if (ok) { p.c++; p.s++; } else p.s = 0; p.d = today(); askPersist();
    S.answered++; if (ok) S.correct++;
    if (!ok) S.wrong[id] = 0;
    else if (id in S.wrong) { S.wrong[id]++; if (S.wrong[id] >= 2) delete S.wrong[id]; }
    if (ok) S.xp += xpGain || 10;
    const t = today();
    if (S.daily.date !== t) S.daily = { date: t, n: 0 };
    const before = S.daily.n; S.daily.n++;
    S.hist[t] = (S.hist[t] || 0) + 1;
    if (before < S.goal && S.daily.n >= S.goal) setTimeout(() => { toast('target', 'var(--green)', 'Günlük hedef tamam!'); confetti(); sfx('win'); }, 400);
    if (S.streak.last !== t) { const y = new Date(); y.setDate(y.getDate() - 1); S.streak.days = S.streak.last === dstr(y) ? S.streak.days + 1 : 1; S.streak.last = t; }
    const lv1 = level(S.xp).l;
    if (lv1 > lv0) { setTimeout(() => sfx('level'), 650); setTimeout(() => toast('crown', 'var(--yellow)', RANK(lv1) !== RANK(lv0) ? 'Yeni unvan: ' + RANK(lv1) : 'Seviye ' + lv1), 700); }
    checkBadges(); save();
  }
  const courseItems = cid => D.mcq.filter(q => !cid || q.d === cid);
  const allItems = cid => D.mcq.concat(D.tf, D.fb).filter(q => !cid || q.d === cid);
  function mastery(list) { if (!list.length) return 0; let m = 0; list.forEach(q => { if (held(S.perQ[q.id])) m++; }); return pct(m, list.length); }
  function pickWeighted(pool, n) {
    return pool.map(q => { const p = S.perQ[q.id]; const k = !p ? 3 : p.s === 0 ? 4 : p.s === 1 ? 1.5 : .6; return { q, k: Math.random() * k }; }).sort((a, b) => b.k - a.k).slice(0, n).map(x => x.q);
  }

  /* ---------- rozetler ---------- */
  const BADGES = [
    { id: 'first', i: 'leaf', c: 'var(--green)', n: 'İlk adım', t: () => S.answered >= 1 },
    { id: 'test1', i: 'doc', c: 'var(--blue)', n: 'İlk test', t: () => !!S.lastTest },
    { id: 'c100', i: 'check', c: 'var(--teal)', n: '100 doğru', t: () => S.correct >= 100 },
    { id: 'c500', i: 'columns', c: 'var(--indigo)', n: '500 doğru', t: () => S.correct >= 500 },
    { id: 's3', i: 'flame', c: 'var(--orange)', n: '3 gün seri', t: () => S.streak.days >= 3 },
    { id: 's7', i: 'bolt', c: 'var(--yellow)', n: '7 gün seri', t: () => S.streak.days >= 7 },
    { id: 'perfect', i: 'trophy', c: 'var(--yellow)', n: 'Kusursuz test', t: () => !!S.perfect },
    { id: 'all', i: 'sparkle', c: 'var(--teal)', n: 'Tüm dersler', t: () => D.courses.every(c => D.mcq.some(q => q.d === c.id && S.perQ[q.id])) },
    { id: 'combo10', i: 'target', c: 'var(--pink)', n: '10\'lu seri', t: () => S.maxCombo >= 10 },
    { id: 'lvl5', i: 'cap', c: 'var(--purple)', n: 'Seviye 5', t: () => level(S.xp).l >= 5 },
    { id: 'lesson1', i: 'cap', c: 'var(--teal)', n: 'İlk ders', t: () => Object.keys(S.lessons).length >= 1 },
    { id: 'master', i: 'crown', c: 'var(--yellow)', n: 'Ders ustası', t: () => D.courses.some(c => mastery(courseItems(c.id)) >= 80) },
  ];
  let newBadge = null;
  function checkBadges() { BADGES.forEach(b => { if (!S.badges.includes(b.id) && b.t()) { S.badges.push(b.id); newBadge = b; } }); }
  function flushBadge(delay) { if (newBadge) { const b = newBadge; newBadge = null; setTimeout(() => toast(b.i, b.c, 'Yeni rozet: ' + b.n), delay); } }

  /* ---------- yönlendirme ---------- */
  let game = null, lastDepth = 0, lastTab = 'home';
  const depthOf = h => h === '#/play' ? 3 : (h === '#/test' || h.startsWith('#/duel') || h.startsWith('#/ozet') || h.startsWith('#/k/')) ? 2 : h.startsWith('#/c/') ? (h.split('/').length > 3 ? 2 : 1) : 0;
  function go(h) { if (location.hash === h || (!location.hash && h === '#/')) render(); else location.hash = h; }
  window.addEventListener('hashchange', () => { if (game && location.hash !== '#/play') { stopTimer(); game = null; } render(); });

  function render() {
    const h = location.hash || '#/';
    const parts = h.slice(2).split('/');
    const depth = depthOf(h);
    const anim = depth > lastDepth ? '' : depth < lastDepth ? 'back' : 'fade';
    let tab = 'home', html;
    if (h === '#/play') {
      if (!game) { go('#/'); return; }
      $tab.classList.add('hide'); html = renderGame(); tab = null;
    } else {
      $tab.classList.remove('hide');
      if (parts[0] === 'c' && COURSE[parts[1]]) html = ['learn', 'test', 'open'].includes(parts[2]) ? renderCourse(parts[1], parts[2]) : renderHub(parts[1]);
      else if (parts[0] === 'ozet' && COURSE[parts[1]]) { html = renderSummary(parts[1]); tab = null; }
      else if (parts[0] === 'k' && COURSE[parts[1]]) { html = renderKonu(parts[1], +parts[2] || 0); tab = null; }
      else if (parts[0] === 'test') { html = renderTestSetup(); tab = null; }
      else if (parts[0] === 'duel') { html = renderDuelIntro(parts); tab = null; }
      else if (parts[0] === 'review') { tab = 'review'; html = renderReview(); }
      else if (parts[0] === 'stats') { tab = 'stats'; html = renderStats(); }
      else if (parts[0] === 'profile') { tab = 'profile'; html = renderProfile(); }
      else html = renderHome();
    }
    $app.innerHTML = `<div class="view ${anim}">${html}</div>`;
    lastDepth = depth; if (tab) lastTab = tab;
    renderTab(tab || lastTab);
    window.scrollTo(0, 0); onScroll(); animateRings();
    flushBadge(350);
  }
  function renderTab(tab) {
    const wc = Object.keys(S.wrong).length;
    const it = [['home', '#/', 'house', 'Bugün'], ['review', '#/review', 'repeat', 'Tekrar'], ['stats', '#/stats', 'chart', 'İstatistik'], ['profile', '#/profile', 'person', 'Profil']];
    $tab.innerHTML = '<div>' + it.map(([k, h, i, n]) => `<button data-go="${h}" class="${tab === k ? 'on' : ''}" aria-label="${n}">${I(i)}<span>${n}</span>${k === 'review' && wc ? `<span class="badge">${wc > 99 ? '99+' : wc}</span>` : ''}</button>`).join('') + '</div>';
  }
  function onScroll() { const n = document.querySelector('.nav'); if (n) n.classList.toggle('solid', window.scrollY > 34); }
  window.addEventListener('scroll', onScroll, { passive: true });
  const nav = (title, left = '', right = '') => `<div class="nav">${left}<div class="ttl">${esc(title)}</div><div class="sp"></div>${right}</div>`;

  /* ---------- yedek dosyası ---------- */
  async function exportBackup() {
    const js = JSON.stringify({ app: 'mektebi', v: 1, at: new Date().toISOString(), S });
    const name = `Mekteb-i-Hukuk-yedek-${today()}.json`;
    S.lastExport = Date.now(); save();
    try { const f = new File([js], name, { type: 'application/json' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Mekteb-i Hukuk yedeği' }); toast('check', 'var(--green)', 'Yedek hazır'); render(); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([js], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast('check', 'var(--green)', 'Yedek dosyası indirildi'); render();
  }
  document.addEventListener('change', e => {
    if (e.target.id !== 'impf' || !e.target.files || !e.target.files[0]) return;
    const r = new FileReader();
    r.onload = () => { try { const o = JSON.parse(r.result); const st = o && o.app === 'mektebi' ? o.S : o; if (!st || typeof st !== 'object' || !('perQ' in st)) throw 0; alertBox('Yedek geri yüklensin mi?', `${(st.answered || 0).toLocaleString('tr-TR')} cevaplık ilerleme yüklenecek. Bu cihazdaki ilerlemenin yerine geçer.`, 'Yükle', () => { restoreFrom(JSON.stringify(st)); S.onboarded = true; save(); applyTheme(); render(); toast('check', 'var(--green)', 'Yedek geri yüklendi'); }); } catch (x) { toast('x', 'var(--red)', 'Bu dosya bir Mekteb-i Hukuk yedeği değil'); } };
    r.readAsText(e.target.files[0]); e.target.value = '';
  });

  /* ---------- kurulum (PWA) ---------- */
  let installEvt = null, evtWaiters = [];
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; evtWaiters.forEach(f => f()); evtWaiters = []; });
  window.addEventListener('appinstalled', () => { installEvt = null; S.installed = 1; save(); toast('check', 'var(--green)', 'Mekteb-i Hukuk ana ekrana eklendi'); });
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const UA = navigator.userAgent;
  const isIOS = /iphone|ipad|ipod/i.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /android/i.test(UA), isSamsung = /SamsungBrowser/i.test(UA);
  const iosNotSafari = isIOS && /CriOS|FxiOS|EdgiOS|OPiOS/i.test(UA);
  const inApp = /Instagram|FBAN|FBAV|Line\/|WhatsApp|Twitter|TikTok|Snapchat/i.test(UA);
  function nativeInstall() { const e = installEvt; installEvt = null; e.prompt(); e.userChoice.then(r => { if (r && r.outcome === 'accepted') { S.installed = 1; save(); } render(); }).catch(() => render()); }
  function installSheet(btn) {
    if (installEvt) return nativeInstall();
    if (!isIOS && !inApp) {
      if (btn) { btn.dataset.label = btn.textContent; btn.textContent = '…'; }
      let done = false;
      const t = setTimeout(() => { if (done) return; done = true; if (btn) btn.textContent = btn.dataset.label; showGuide(); }, 2500);
      evtWaiters.push(() => { if (done) return; done = true; clearTimeout(t); if (btn) btn.textContent = btn.dataset.label; nativeInstall(); });
      return;
    }
    showGuide();
  }
  function showGuide() {
    const step = (n, html) => `<div class="istep"><span class="n">${n}</span><div>${html}</div></div>`;
    const shareIc = `<span class="kbd">${I('share')}</span>`, dots = '<span class="kbd">⋮</span>';
    let title, steps;
    if (inApp) { title = 'Önce tarayıcıda aç'; steps = step(1, 'Sağ üstteki menüden <b>Tarayıcıda aç</b>\'ı seç.') + step(2, isIOS ? '<b>Safari</b>\'de Paylaş ' + shareIc + ' → <b>Ana Ekrana Ekle</b>.' : '<b>Chrome</b>\'da ' + dots + ' → <b>Uygulamayı yükle</b>.'); }
    else if (isIOS) { title = 'iPhone\'a yükle'; steps = (iosNotSafari ? step('!', 'En sorunsuz kurulum için sayfayı <b>Safari</b>\'de aç.') : '') + step(1, '<b>Paylaş</b> düğmesine dokun ' + shareIc) + step(2, 'Aşağı kaydır, <b>Ana Ekrana Ekle</b>\'yi seç.') + step(3, 'Sağ üstte <b>Ekle</b>\'ye dokun.'); }
    else if (isSamsung) { title = 'Telefona yükle'; steps = step(1, 'Alttaki <span class="kbd">≡</span> menüsüne dokun.') + step(2, '<b>Sayfayı ekle</b> → <b>Ana ekran</b>.'); }
    else if (isAndroid) { title = 'Telefona yükle'; steps = step(1, 'Sağ üstteki ' + dots + ' menüsüne dokun.') + step(2, '<b>Uygulamayı yükle</b>\'yi seç.'); }
    else { title = 'Bilgisayara yükle'; steps = step(1, 'Adres çubuğundaki <b>Yükle</b> simgesine tıkla.'); }
    sheet(`<div class="ihead"><img src="icons/logo.png" alt=""><div><b>${title}</b><span>Uygulama gibi tam ekran açılır, internetsiz çalışır.</span></div></div>${steps}<button class="btn" data-x>Anladım</button>`);
  }

  /* ---------- ekranlar ---------- */
  function nextExam() {
    const t = today(); let best = null;
    Object.entries(S.exams).forEach(([cid, d]) => { if (d && d >= t && COURSE[cid]) { const days = Math.round((new Date(d) - new Date(t)) / 864e5); if (!best || days < best.days) best = { cid, days, d }; } });
    return best;
  }
  function renderHome() {
    const lv = level(S.xp), dg = pct(S.daily.n, S.goal);
    const date = new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
    const hour = new Date().getHours();
    const greet = hour < 5 ? 'İyi geceler' : hour < 12 ? 'Günaydın' : hour < 18 ? 'İyi günler' : 'İyi akşamlar';
    const ins = !standalone() && !S.hideInstall ? `<div class="card install"><img src="icons/logo.png" alt=""><div class="body"><b>Mekteb-i Hukuk'u indir</b><span>Ana ekrana ekle, internetsiz çalışsın.</span></div><button class="get" data-act="install">YÜKLE</button><button class="x" data-act="hideinstall" aria-label="Kapat">${I('x')}</button></div>` : '';
    const ne = nextExam();
    const count = ne ? (() => { const c = COURSE[ne.cid], m = mastery(courseItems(ne.cid)); return `<div class="card countdown press" data-go="#/c/${ne.cid}" style="margin-bottom:14px"><div class="dd" style="background:${c.c}"><div><b>${ne.days}</b><small>${ne.days === 0 ? 'bugün' : 'gün'}</small></div></div><div style="flex:1;min-width:0"><div style="font-weight:600;font-size:17px">${esc(c.name)} vizesi</div><div class="sub2">${ne.days === 0 ? 'Sınav bugün, başarılar!' : ne.days === 1 ? 'Yarın sınav var.' : ne.days + ' gün kaldı'} · hazırlık %${m}</div><div class="pbar"><i style="width:${m}%;background:${c.c}"></i></div></div>${I('chevR', 'chev')}</div>`; })() : '';
    const tp = S.testPref, tcourse = tp.cid && COURSE[tp.cid] ? COURSE[tp.cid].name : 'Karma (tüm dersler)';
    const last = S.lastTest && (!S.lastTest.cid || COURSE[S.lastTest.cid]) ? S.lastTest : null;
    const lastCard = last ? `<div><div class="gh">Son test</div><div class="group"><div class="cell ic">${sq('doc', last.cid ? COURSE[last.cid].c : 'var(--blue)')}<div class="body"><div class="t">${esc(last.cid ? COURSE[last.cid].name : 'Karma test')} · %${pct(last.ok, last.total)}</div><div class="s">${last.ok}/${last.total} doğru · ${last.mode === 'exam' ? 'Sınav modu' : 'Öğrenme modu'} · ${new Date(last.at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}</div></div>${last.wrongIds && last.wrongIds.length ? `<button class="pillbtn" data-act="retrywrong">Yanlışlar ${last.wrongIds.length}</button>` : ''}</div></div></div>` : '';
    const courses = D.courses.map(c => {
      const h = hubStats(c.id), ex = S.exams[c.id], days = ex && ex >= today() ? Math.round((new Date(ex) - new Date(today())) / 864e5) : null;
      return `<button class="dcard press" data-go="#/c/${c.id}" style="--cc:${c.c}">
        <div class="dtop">${sq(c.i, c.c, 'lg')}${days != null ? `<span class="dexam">${days === 0 ? 'bugün' : days + ' gün'}</span>` : ''}</div>
        <b>${esc(c.name)}</b>
        <span class="dmeta">${h.lessons.length} ders · ${h.mc + h.tf + h.fb} soru · ${h.opens.length} klasik</span>
        <div class="dbar"><div class="pbar"><i style="width:${h.m}%;background:${c.c}"></i></div><em>%${h.m}</em></div></button>`;
    }).join('');
    const bankN = D.mcq.length, unseen = D.mcq.filter(q => !S.perQ[q.id]).length;
    const bank = S.bankSeen !== bankN ? `<div class="card bank rise">${sq('sparkle', 'var(--blue)', 'lg')}<div class="body"><b>Soru bankası büyüdü</b><span>Toplam ${bankN.toLocaleString('tr-TR')} test sorusu · ${unseen.toLocaleString('tr-TR')} tanesini henüz görmedin</span><div class="row2"><button class="btn" data-act="newtest" data-c="" style="height:38px;font-size:15px">Yeni sorulardan test</button><button class="btn gray" data-act="bankok" style="height:38px;font-size:15px;width:auto;padding:0 16px">Tamam</button></div></div></div>` : '';
    const qd = qotdItem(), qdone = S.qotd && S.qotd.date === today();
    const qcard = qd ? `<div><div class="gh">Günün sorusu</div><button class="card qotd press" data-act="${qdone ? 'qotdrev' : 'qotd'}">${sq('sparkle', 'var(--orange)')}<div style="flex:1;min-width:0"><div class="t">${qdone ? (S.qotd.ok ? 'Bugünü kazandın' : 'Bugünün sorusu çözüldü') : 'Olay sorusu · +20 XP'}</div><div class="s">${qdone ? 'Yarın yeni bir olay seni bekliyor. Çözümü tekrar görmek için dokun.' : esc(qd.q.slice(0, 110)) + '…'}</div></div>${qdone ? I('check', 'chev') : I('chevR', 'chev')}</button></div>` : '';
    const due = dueIds().length, wrongN = Object.keys(S.wrong).filter(id => ITEMS[id]).length;
    const srsCard = due || wrongN ? `<div><div class="gh">Bugün tekrar</div><div class="group">${due ? `<button class="cell ic" data-act="srs" data-c="">${sq('repeat', 'var(--blue)')}<div class="body"><div class="t">Tekrar zamanı gelen ${due} soru</div><div class="s">Unutmadan hemen önce tekrar: kalıcı öğrenmenin en etkili yolu</div></div>${I('chevR', 'chev')}</button>` : ''}${wrongN ? `<button class="cell ic" data-act="wrongtest" data-c="">${sq('x', 'var(--red)')}<div class="body"><div class="t">Hata defteri · ${wrongN} soru</div><div class="s">Yanlış yaptıkların; 2 kez üst üste doğru yapınca çıkar</div></div>${I('chevR', 'chev')}</button>` : ''}</div></div>` : '';
    const lessonNext = D.lessons.find(l => !S.lessons[l.id]);
    const lcard = lessonNext ? `<button class="card qotd press" data-act="lesson" data-id="${lessonNext.id}">${sq('cap', COURSE[lessonNext.d].c)}<div style="flex:1;min-width:0"><div class="t">Etkileşimli ders · ${esc(SHORT[lessonNext.d])}</div><div class="s">${esc(lessonNext.title)} · ~${lessonNext.min || 6} dk</div></div>${I('chevR', 'chev')}</button>` : '';
    const expCard = S.answered >= 30 && (!S.lastExport || Date.now() - S.lastExport > 7 * 864e5) && S.expSnooze !== today() ? `<div class="card bank rise">${sq('download', 'var(--green)', 'lg')}<div class="body"><b>Haftalık yedek</b><span>İlerlemen bu cihazda otomatik olarak iki kopya hâlinde saklanıyor. Telefon değişirse diye bir kopyasını da Dosyalar'a kaydet.</span><div class="row2"><button class="btn" data-act="export" style="height:38px;font-size:15px">Yedeği kaydet</button><button class="btn gray" data-act="snoozeexp" style="height:38px;font-size:15px;width:auto;padding:0 16px">Sonra</button></div></div></div>` : '';
    const tiles = [['duel', 'target', 'var(--pink)', 'Düello', 'Arkadaşına meydan oku'], ['blitz', 'bolt', 'var(--orange)', '60 sn blitz', S.best['blitz:all'] ? 'Rekor ' + S.best['blitz:all'] : 'Süreye karşı'], ['survive', 'heart', 'var(--red)', 'Hayatta kal', '3 canla dayan'], ['case', 'scale', 'var(--indigo)', 'Olay çöz', D.mcq.filter(q => q.c).length + ' pratik olay'], ['tf', 'tf', 'var(--green)', 'Doğru / Yanlış', D.tf.length + ' ifade'], ['fb', 'pencil', 'var(--teal)', 'Boşluk doldurma', D.fb.length + ' cümle']]
      .map(([m, i, c, t, s]) => `<button class="tile press" data-act="${m === 'duel' ? 'newduel' : 'start'}" data-mode="${m}" data-c="">${sq(i, c, 'lg')}<div><b>${t}</b><span>${s}</span></div></button>`).join('');
    return nav('Bugün', '<div class="wm">Mekteb-i Hukuk</div>', `<button class="avatar" data-go="#/profile" aria-label="Profil">${esc(initial())}</button>`) + `
    <div class="rise">
      <div><div class="large">${S.name ? greet + ', ' + esc(firstName()) : 'Bugün'}</div><div class="subhead">${esc(date.charAt(0).toLocaleUpperCase('tr') + date.slice(1))}</div></div>
      ${ins}
      <div><div class="gh big" style="margin-top:4px">Derslerim</div><div class="dgrid">${courses}</div></div>
      ${srsCard}${count}${bank}${expCard}
      <div><button class="feature press" data-act="quicktest">${I('doc', 'glyph')}<div class="eyebrow">Test</div><h3>Teste başla</h3><p>${esc(tcourse)} · ${tp.n} soru · ${tp.mode === 'exam' ? 'sınav modu' : 'her sorudan sonra şık şık çözüm'}</p><span class="go">${I('play')} Başla</span></button>
        <div style="display:flex;justify-content:center;margin-top:6px"><button class="btn plain" data-go="#/test" style="height:38px;font-size:15px;width:auto">Testi ayarla</button></div></div>
      <div class="card hero" style="margin-top:6px">
        ${ring(dg, 92, 12, accentGrad(), `<div><b>${S.daily.n}</b><small>/ ${S.goal}</small></div>`)}
        <div style="flex:1;min-width:0">
          <div style="font-weight:600;font-size:17px">${dg >= 100 ? 'Hedef tamam' : 'Günlük hedef'}</div>
          <div class="sub2">${dg >= 100 ? 'Harika gidiyorsun.' : `${Math.max(0, S.goal - S.daily.n)} soru daha çöz.`}</div>
          <div class="kv"><div><b style="color:var(--orange)">${S.streak.days}</b>gün seri</div><div><b>${lv.l}</b>seviye</div><div><b>${S.xp}</b>XP</div></div>
        </div>
      </div>
      ${lcard ? `<div><div class="gh">Öğren</div>${lcard}</div>` : ''}${qcard}${lastCard}
      <div><div class="gh big">Hızlı oyunlar</div><div class="hscroll">${tiles}</div></div>
    </div>`;
  }

  const topicsOf = cid => { const seen = []; allItems(cid).forEach(q => { if (q.t && q.t !== 'Karma' && !seen.includes(q.t)) seen.push(q.t); }); return seen; };
  function renderSummary(cid) {
    const c = COURSE[cid];
    const lessons = D.lessons.filter(l => l.d === cid);
    const weak = t => courseItems(cid).filter(q => q.t === t && S.wrong[q.id]).length;
    const secs = topicsOf(cid).map((t, n) => {
      const tips = [...new Set(D.mcq.filter(q => q.d === cid && q.t === t && q.tip).map(q => q.tip))];
      const hooks = lessons.filter(l => l.t === t || (l.ts || []).includes(t)).flatMap(l => l.steps.filter(x => x.k === 'hook').flatMap(x => x.items));
      if (!tips.length && !hooks.length) return '';
      const w = weak(t);
      return `<div class="sumsec"><div class="sumh"><span class="sumn">${n + 1}</span><b>${esc(t)}</b>${w ? `<span class="sumw">${w} yanlış</span>` : ''}</div>
        ${hooks.length ? `<div class="hooks">${[...new Set(hooks)].map(x => `<div class="hk">${I('bulb')}<span>${md(x).replace(/^<p>|<\/p>$/g, '')}</span></div>`).join('')}</div>` : ''}
        <ul class="sumlist">${tips.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <button class="pillbtn" data-act="topictest" data-c="${cid}" data-t="${esc(t)}">${I('play')} Bu konudan 10 soru</button></div>`;
    }).join('');
    return nav('Son gece', `<button class="nbtn" data-go="#/c/${cid}">${I('chevL')}${esc(SHORT[cid] || c.name)}</button>`) + `<div class="rise">
      <div style="display:flex;gap:14px;align-items:center;margin:4px 0 10px">${sq('moon', c.c, 'lg')}<div><div class="large" style="font-size:28px">Son gece özeti</div><div class="sub2">${esc(c.name)} · konu sırasıyla bütün ezber noktaları</div></div></div>
      <div class="gf" style="margin:0 4px 6px">Sınavdan önceki gece bir kez baştan sona oku. Yanlış yaptığın konular kırmızı etiketle işaretli; oradan hemen 10 soru çözebilirsin.</div>
      ${secs}</div>`;
  }

  const konuOf = cid => (D.konu || []).filter(k => k.d === cid);
  function renderKonu(cid, n) {
    const c = COURSE[cid], list = konuOf(cid), k = list[n];
    if (!k) return renderHub(cid);
    if (!S.konu) S.konu = {};
    const ts = k.ts.filter(t => D.mcq.some(q => q.d === cid && q.t === t));
    const qn = D.mcq.filter(q => q.d === cid && k.ts.includes(q.t)).length + D.tf.filter(q => q.d === cid && k.ts.includes(q.t)).length + D.fb.filter(q => q.d === cid && k.ts.includes(q.t)).length;
    const read = S.konu[k.id];
    const prev = n > 0 ? `<button class="btn gray" data-go="#/k/${cid}/${n - 1}">${I('chevL')} Önceki</button>` : '<span></span>';
    const next = n < list.length - 1 ? `<button class="btn gray" data-go="#/k/${cid}/${n + 1}">Sonraki ${I('chevR')}</button>` : '<span></span>';
    return nav('Konu anlatımı', `<button class="nbtn" data-go="#/c/${cid}/learn">${I('chevL')}Öğren</button>`) + `<div class="rise konu">
      <div class="khead" style="--cc:${c.c}"><span class="kno">${n + 1}/${list.length}</span><h1>${esc(k.title)}</h1><div class="sub2">${esc(c.name)} · ~${k.min} dk okuma${qn ? ` · ${qn} soru` : ''}</div></div>
      <article class="kbody">${k.html}</article>
      <div class="kact">
        <button class="btn ${read ? 'gray' : ''}" data-act="konuread" data-id="${k.id}">${I('check')} ${read ? 'Okundu olarak işaretli' : 'Okudum, işaretle'}</button>
        ${ts.length ? `<div class="pills" style="justify-content:center;margin-top:10px">${ts.map(t => `<button class="pillbtn" data-act="topictest" data-c="${cid}" data-t="${esc(t)}">${I('play')} ${esc(t)} · 10 soru</button>`).join('')}</div>` : ''}
        <div class="knav">${prev}${next}</div>
      </div></div>`;
  }
  const secOf = g => g.mode === 'lesson' ? 'learn' : g.mode === 'open' ? 'open' : 'test';
  function hubStats(cid) {
    const lessons = D.lessons.filter(l => l.d === cid), opens = D.open.filter(o => o.d === cid), every = allItems(cid);
    const mc = D.mcq.filter(q => q.d === cid).length, tf = D.tf.filter(q => q.d === cid).length, fb = D.fb.filter(q => q.d === cid).length;
    return { lessons, opens, every, mc, tf, fb, ld: lessons.filter(l => S.lessons[l.id]).length, od: opens.filter(o => S.open[o.id] != null).length, m: mastery(every) };
  }
  function renderHub(cid) {
    const c = COURSE[cid], h = hubStats(cid), ex = S.exams[cid];
    const days = ex && ex >= today() ? Math.round((new Date(ex) - new Date(today())) / 864e5) : null;
    const seenN = h.every.filter(q => S.perQ[q.id]).length, due = dueIds(cid).length;
    const card = (k, ic, title, desc, stat, p) => `<button class="sec press" data-go="#/c/${cid}/${k}" style="--cc:${c.c}">
        <div class="secic">${I(ic)}</div>
        <div class="secb"><b>${title}</b><span>${desc}</span>
        <div class="secst"><i>${stat}</i>${p != null ? `<div class="pbar"><i style="width:${p}%;background:${c.c}"></i></div>` : ''}</div></div>${I('chevR', 'chev')}</button>`;
    return nav(c.name, `<button class="nbtn" data-go="#/">${I('chevL')}Dersler</button>`) + `<div class="rise">
      <div class="hubhead" style="--cc:${c.c}">${sq(c.i, c.c, 'xl')}<div style="min-width:0"><div class="large" style="font-size:30px;line-height:1.1">${esc(c.name)}</div>
        <div class="sub2" style="font-size:15px;margin-top:4px">%${h.m} hâkimiyet · ${seenN}/${h.every.length} soru görüldü${days != null ? ` · <b style="color:var(--red)">sınava ${days === 0 ? 'bugün' : days + ' gün'}</b>` : ''}</div>
        <div class="pbar" style="margin-top:8px"><i style="width:${h.m}%;background:${c.c}"></i></div></div></div>
      <div class="secs">
        ${card('learn', 'cap', 'Öğren', 'Konu anlatımı ve etkileşimli dersler: anlatım, tablolar, örnek olay, mini sorular', `${konuOf(cid).length ? konuOf(cid).filter(k => (S.konu || {})[k.id]).length + '/' + konuOf(cid).length + ' konu okundu · ' : ''}${h.ld}/${h.lessons.length} ders tamamlandı`, pct(h.ld, h.lessons.length || 1))}
        ${card('test', 'doc', 'Test', 'Çoktan seçmeli, doğru-yanlış, boşluk doldurma, deneme sınavı', `${h.mc} test · ${h.tf} D/Y · ${h.fb} boşluk`, h.m)}
        ${card('open', 'pencil', 'Açık Uçlu', 'Klasik ve olay soruları; yaz, puan noktalarıyla değerlendir', `${h.od}/${h.opens.length} soru çözüldü`, pct(h.od, h.opens.length || 1))}
      </div>
      ${due ? `<div class="group" style="margin-top:14px"><button class="cell ic" data-act="srs" data-c="${cid}">${sq('repeat', 'var(--blue)')}<div class="body"><div class="t">Tekrar zamanı gelen ${due} soru</div><div class="s">Unutmadan hemen önce tekrar</div></div>${I('chevR', 'chev')}</button></div>` : ''}
      <button class="card press sumcard" data-go="#/ozet/${cid}">${sq('moon', c.c)}<div><b>Son gece özeti</b><span>Bütün konuların ezber noktaları tek sayfada</span></div>${I('chevR', 'chev')}</button>
    </div>`;
  }
  function renderCourse(cid, tab) {
    const c = COURSE[cid], all = courseItems(cid), every = allItems(cid);
    const lessons = D.lessons.filter(l => l.d === cid), opens = D.open.filter(o => o.d === cid);
    const still = false;
    const m = mastery(every), seenN = every.filter(q => S.perQ[q.id]).length, due = dueIds(cid).length;
    const ex = S.exams[cid];
    const TT = { learn: ['cap', 'Öğren'], test: ['doc', 'Test'], open: ['pencil', 'Açık Uçlu'] };
    const seg = `<div class="seg ctabs">${Object.entries(TT).map(([k, [, n]]) => `<button class="${tab === k ? 'on' : ''}" data-act="ctab" data-c="${cid}" data-k="${k}">${n}</button>`).join('')}</div>`;
    const head = `<div style="display:flex;gap:14px;align-items:center;margin:2px 0 6px">${sq(TT[tab][0], c.c, 'lg')}<div style="min-width:0"><div class="large" style="font-size:30px">${TT[tab][1]}</div><div class="sub2" style="font-size:15px">${esc(c.name)} · %${m} hâkimiyet</div></div></div>`;
    let body = '';
    if (tab === 'learn') {
      const lt = lessons.map(l => { const st = S.lessons[l.id]; return `<button class="cell ic lesson" data-act="lesson" data-id="${l.id}">${sq(st ? 'check' : 'cap', st ? 'var(--green)' : c.c)}<div class="body"><div class="t">${esc(l.title)}</div><div class="s">${l.steps.length} adım · ~${l.min || 6} dk${st ? ' · tamamlandı' : ''}</div></div>${I('chevR', 'chev')}</button>`; }).join('');
      const covered = new Set(lessons.flatMap(l => [l.t].concat(l.ts || []))); const rest = topicsOf(cid).filter(t => !covered.has(t));
      const kl = konuOf(cid), kd = kl.filter(k => (S.konu || {})[k.id]).length;
      const kt = kl.map((k, n) => { const st = (S.konu || {})[k.id]; return `<button class="cell ic" data-go="#/k/${cid}/${n}">${sq(st ? 'check' : 'doc', st ? 'var(--green)' : c.c)}<div class="body"><div class="t">${n + 1}. ${esc(k.title)}</div><div class="s">~${k.min} dk okuma${st ? ' · okundu' : ''}</div></div>${I('chevR', 'chev')}</button>`; }).join('');
      body = `${kt ? `<div><div class="gh">Konu anlatımı · ${kd}/${kl.length} okundu</div><div class="group">${kt}</div><div class="gf">Kitap gibi oku: anlatım, tablolar, örnek olay ve sınav uyarıları. Sonunda o konudan hemen test çöz.</div></div>` : ''}
        <div class="gf" style="margin:14px 4px 0">Etkileşimli dersler: olay, kısa anlatım, mini sorular, sürükle-yerleştir, zaman çizelgesi ve özet.</div>
        ${lt ? `<div><div class="gh">Etkileşimli dersler</div><div class="group">${lt}</div></div>` : ''}
        ${rest.length ? `<div><div class="gh">Hazırlanıyor · ${rest.length} konu</div><div class="group">${rest.map(t => `<div class="cell soon"><div class="body"><div class="t">${esc(t)}</div></div><span class="tiny">yakında</span></div>`).join('')}</div><div class="gf">Bu konuların etkileşimli dersleri sıradaki güncellemelerde gelecek. Şimdilik Test bölümünden çalışabilirsin.</div></div>` : ''}`;
    } else if (tab === 'test') {
      const tfAll = D.tf.filter(q => q.d === cid), fbAll = D.fb.filter(q => q.d === cid);
      const pill = (act, t, n, lab) => n ? `<button class="pillbtn" data-act="${act}" data-c="${cid}" data-t="${esc(t)}">${lab} <span class="pn">${n}</span></button>` : '';
      const tlist = topicsOf(cid).map(t => {
        const mc = all.filter(q => q.t === t), tf = tfAll.filter(q => q.t === t), fb = fbAll.filter(q => q.t === t), mm = mastery(mc.concat(tf, fb));
        return `<div class="cell topic"><div class="body"><div class="t">${esc(t)}</div><div class="s">${mc.length + tf.length + fb.length} soru · %${mm}</div><div class="pbar"><i style="width:${mm}%;background:${c.c}"></i></div><div class="pills">${pill('topictest', t, mc.length, 'Test')}${pill('topictf', t, tf.length, 'D/Y')}${pill('topicfb', t, fb.length, 'Boşluk')}</div></div></div>`;
      }).join('');
      const M = (mode, ic, col, t, d, show = true) => show ? `<button class="cell ic" data-act="start" data-mode="${mode}" data-c="${cid}">${sq(ic, col)}<div class="body"><div class="t">${t}</div><div class="s">${d}</div></div>${I('chevR', 'chev')}</button>` : '';
      const caseN = all.filter(q => q.c).length, best = S.best['blitz:' + cid] || 0;
      body = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px">
          <button class="btn" data-act="coursetest" data-c="${cid}" data-mode="learn">${I('doc')} Test çöz</button>
          <button class="btn gray" data-act="coursetest" data-c="${cid}" data-mode="exam">${I('timer')} Deneme sınavı</button>
        </div>
        ${due ? `<button class="btn plain" data-act="srs" data-c="${cid}" style="margin-top:8px;height:40px;font-size:15px">${I('repeat')} Tekrar zamanı gelen ${due} soru</button>` : ''}
        ${all.length - all.filter(q => S.perQ[q.id]).length > 0 ? `<button class="btn plain" data-act="newtest" data-c="${cid}" style="margin-top:4px;height:40px;font-size:15px">${I('sparkle')} Görmediğin ${all.length - all.filter(q => S.perQ[q.id]).length} sorudan test</button>` : ''}
        <div><div class="gh">Konu konu</div><div class="group">${tlist}</div><div class="gf">Test: çoktan seçmeli · D/Y: doğru-yanlış · Boşluk: boşluk doldurma. Hepsi o konudan gelir.</div></div>
        <div><div class="gh">Karışık</div><div class="group">
          ${M('tf', 'tf', 'var(--green)', 'Doğru mu, yanlış mı?', tfAll.length + ' ifade · bütün konular', tfAll.length > 0)}
          ${M('fb', 'pencil', 'var(--teal)', 'Boşluk doldurma', fbAll.length + ' cümle · bütün konular', fbAll.length > 0)}
          ${M('case', 'scale', 'var(--indigo)', 'Olay çöz', caseN + ' pratik olay', caseN > 0)}
          ${M('survive', 'heart', 'var(--red)', 'Hayatta kal', '3 canın var, ne kadar gidebilirsin?')}
          ${M('blitz', 'bolt', 'var(--orange)', '60 saniye blitz', best ? 'Rekorun ' + best : 'Süreye karşı hızlı tur')}
        </div></div>`;
    } else {
      const units = [...new Set(opens.map(o => o.t))];
      body = `<div class="gf" style="margin:14px 4px 0">Cevabını sınav kâğıdına yazar gibi yaz. Sonra puan noktalarını gör, kendini puanla. İstersen "Hocaya sor" ile cevabını kopyalayıp sohbette değerlendirt.</div>
        ${units.length ? `<div><div class="gh">Konular</div><div class="group">${units.map(u => { const l = opens.filter(o => o.t === u), d = l.filter(o => S.open[o.id] != null).length; return `<button class="cell ic" data-act="openunit" data-c="${cid}" data-u="${esc(u)}">${sq('pencil', 'var(--purple)')}<div class="body"><div class="t">${esc(u)}</div><div class="s">${l.length} soru · ${d} çözüldü</div></div>${I('chevR', 'chev')}</button>`; }).join('')}</div></div>` : `<div class="card empty">${sq('pencil', 'var(--label3)')}<h3>Hazırlanıyor</h3><p>Bu dersin açık uçlu ve olay soruları sıradaki güncellemelerde eklenecek.</p></div>`}`;
    }
    return nav(TT[tab][1], `<button class="nbtn" data-go="#/c/${cid}">${I('chevL')}${esc(SHORT[cid] || c.name)}</button>`) + `
    <div class="rise">${head}${seg}${body}</div>`;
  }

  /* --- test kurulumu --- */
  function renderTestSetup() {
    const tp = S.testPref;
    const chips = `<button class="chip ${!tp.cid ? 'on' : ''}" data-act="tpc" data-k="">Karma</button>` + D.courses.map(c => `<button class="chip ${tp.cid === c.id ? 'on' : ''}" data-act="tpc" data-k="${c.id}">${SHORT[c.id]}</button>`).join('');
    const topics = tp.cid ? [...new Set(courseItems(tp.cid).map(q => q.t))] : [];
    const tchips = tp.cid ? `<div class="gh">Konu</div><div class="chips"><button class="chip ${!tp.t ? 'on' : ''}" data-act="tpt" data-k="">Tüm konular</button>${topics.map(t => `<button class="chip ${tp.t === t ? 'on' : ''}" data-act="tpt" data-k="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : '';
    const pool = poolFor(tp);
    const seg = (act, cur, opts) => `<div class="seg">${opts.map(([k, n]) => `<button class="${String(cur) === String(k) ? 'on' : ''}" data-act="${act}" data-k="${k}">${n}</button>`).join('')}</div>`;
    const ch = (k, t, d) => `<button class="choice ${tp.mode === k ? 'on' : ''}" data-act="tpm" data-k="${k}"><span class="rd"></span><span><b>${t}</b><span>${d}</span></span></button>`;
    return nav('Yeni test', `<button class="nbtn" data-act="back">${I('chevL')}Geri</button>`) + `
    <div class="rise">
      <div><div class="large">Yeni test</div><div class="subhead">Testini ayarla, sonra başla.</div></div>
      <div><div class="gh" style="margin-top:6px">Ders</div><div class="chips">${chips}</div></div>
      ${tchips ? `<div>${tchips}</div>` : ''}
      <div><div class="gh">Soru sayısı</div>${seg('tpn', tp.n, [[10, '10'], [20, '20'], [40, '40'], [60, '60']])}</div>
      <div><div class="gh">Soru seçimi</div>${seg('tpp', tp.pick, [['smart', 'Akıllı'], ['new', 'Yeni'], ['random', 'Rastgele'], ['wrong', 'Yanlış']])}<div class="gf">${tp.pick === 'smart' ? 'Görmediğin ve yanlış yaptığın sorular öne alınır.' : tp.pick === 'new' ? 'Yalnızca daha önce hiç çözmediğin sorular gelir.' : tp.pick === 'wrong' ? 'Yalnızca tekrar listendeki sorular gelir.' : 'Sorular tamamen rastgele seçilir.'}</div></div>
      <div><div class="gh">Mod</div>${ch('learn', 'Öğrenme modu', 'Her sorudan sonra tüm şıkların açıklaması ve sınav ipucu.')}${ch('exam', 'Sınav modu', 'Süre işler (soru başına 1,5 dk). Çözümler test bitince açılır.')}</div>
      <div style="margin-top:22px"><button class="btn" data-act="starttest" ${pool.length ? '' : 'disabled'}>${I('play')} ${pool.length ? `Testi başlat · ${Math.min(tp.n, pool.length)} soru` : 'Bu seçimde soru yok'}</button></div>
    </div>`;
  }
  function poolFor(tp) {
    let pool = courseItems(tp.cid).filter(q => !tp.t || q.t === tp.t);
    if (tp.pick === 'wrong') pool = pool.filter(q => q.id in S.wrong);
    if (tp.pick === 'new') pool = pool.filter(q => !S.perQ[q.id]);
    return pool;
  }

  function renderReview() {
    const ids = Object.keys(S.wrong).filter(id => ITEMS[id]);
    const head = nav('Tekrar') + '<div class="large">Tekrar</div><div class="subhead">Yanlış yaptığın sorular burada toplanır.</div>';
    if (!ids.length) return head + notesGroup() + `<div class="card empty rise">${sq('check', 'var(--green)')}<h3>Her şey yolunda</h3><p>Tekrar listen boş. Yanlış yaptığın sorular buraya gelir; art arda 2 kez doğru cevaplayınca listeden çıkar.</p></div>`;
    const by = {}; ids.forEach(id => { const d = ITEMS[id].d; by[d] = (by[d] || 0) + 1; });
    const mcqN = ids.length; const due = dueIds().length;
    return head + `<div class="rise">
      <div class="card" style="display:flex;gap:16px;align-items:center">${ring(100, 72, 12, ['#e0a24f', '#b0373a'], `<div><b style="font-size:20px">${ids.length}</b></div>`)}<div style="flex:1;min-width:0"><div style="font-weight:600">Hata defteri · ${ids.length} soru</div><div class="sub2" style="margin:2px 0 12px">Her biri art arda 2 doğruyla listeden çıkar.</div><button class="btn" style="height:44px;font-size:16px" data-act="wrongtest" data-c="" ${mcqN ? '' : 'disabled'}>${I('doc')} Yanlışlardan test</button></div></div>
      ${due ? `<div><div class="gh">Aralıklı tekrar</div><div class="group"><button class="cell ic" data-act="srs" data-c="">${sq('repeat', 'var(--blue)')}<div class="body"><div class="t">Tekrar zamanı gelen ${due} soru</div><div class="s">Doğru bildiklerin 1, 3, 7, 21 ve 60 gün arayla geri gelir</div></div>${I('chevR', 'chev')}</button></div></div>` : ''}
      ${notesGroup()}
      <div><div class="gh">Derslere göre</div><div class="group">${D.courses.filter(c => by[c.id]).map(c => `<button class="cell ic" data-act="wrongtest" data-c="${c.id}">${sq(c.i, c.c)}<div class="body"><div class="t">${esc(c.name)}</div></div><div class="v">${by[c.id]}</div>${I('chevR', 'chev')}</button>`).join('')}</div></div>
    </div>`;
  }

  function renderStats() {
    const lv = level(S.xp);
    const rows = D.courses.map(c => {
      const l = courseItems(c.id); let n = 0, k = 0; l.forEach(q => { const p = S.perQ[q.id]; if (p) { n += p.n; k += p.c; } });
      const m = mastery(l);
      return `<div class="cell ic">${sq(c.i, c.c)}<div class="body"><div class="t">${esc(c.name)}</div><div class="s">Doğruluk %${pct(k, n)} · ${n} cevap</div><div class="pbar"><i style="width:${m}%;background:${c.c}"></i></div></div><div class="v" style="font-weight:600;font-size:15px">%${m}</div></div>`;
    }).join('');
    const days = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(d); }
    const vals = days.map(d => S.hist[dstr(d)] || 0), mx = Math.max(10, ...vals), tot = vals.reduce((a, b) => a + b, 0);
    const week = `<div class="week">${days.map((d, i) => `<div class="d ${i === 6 ? 'today' : ''}"><i class="${vals[i] ? '' : 'zero'}" style="height:${Math.max(4, vals[i] / mx * 100)}%" title="${vals[i]}"></i><span>${d.toLocaleDateString('tr-TR', { weekday: 'short' }).slice(0, 2)}</span></div>`).join('')}</div>`;
    const box = (t, v, col, ic) => `<div class="card" style="padding:14px 16px"><div class="row" style="gap:6px;color:${col};font-size:13px;font-weight:600">${I(ic)} ${t}</div><div style="font-size:28px;font-weight:700;margin-top:6px;letter-spacing:-.02em">${v}</div></div>`;
    return nav('İstatistik') + `<div class="large">İstatistik</div><div class="subhead">${RANK(lv.l)} · Seviye ${lv.l} · sonraki seviyeye ${lv.need - lv.x} XP</div>
    <div class="rise">
      <div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline"><b>Bu hafta</b><span class="sub2">${tot} soru</span></div>${week}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px">${box('Seri', S.streak.days + ' gün', 'var(--orange)', 'flame')}${box('Toplam XP', S.xp, 'var(--blue)', 'star')}${box('Cevaplanan', S.answered, 'var(--indigo)', 'list')}${box('Doğruluk', '%' + pct(S.correct, S.answered), 'var(--green)', 'target')}</div>
      <div><div class="gh">Ders hâkimiyeti</div><div class="group">${rows}</div><div class="gf">Hâkimiyet, son cevabını doğru verdiğin soruların oranıdır.</div></div>
      <div><div class="gh">Rozetler · ${S.badges.length}/${BADGES.length}</div><div class="group badges">${BADGES.map(b => { const on = S.badges.includes(b.id); return `<div class="bdg ${on ? 'on' : ''}"><div class="m" style="${on ? 'background:' + b.c : ''}">${I(b.i)}</div>${b.n}</div>`; }).join('')}</div></div>
    </div>`;
  }

  function renderProfile() {
    const lv = level(S.xp), st = S.settings;
    const sw = (k, on) => `<button class="switch ${on ? 'on' : ''}" data-act="toggle" data-k="${k}" aria-label="${k}"></button>`;
    const seg = (act, cur, opts, w = 54) => `<div class="seg" style="width:${opts.length * w}px">${opts.map(([k, n]) => `<button class="${String(cur) === String(k) ? 'on' : ''}" data-act="${act}" data-k="${k}">${n}</button>`).join('')}</div>`;
    return nav('Profil') + `<div class="large">Profil</div><div style="height:14px"></div>
    <div class="rise">
      <div class="group"><div class="cell" style="padding:14px 16px;gap:16px"><div class="avatar xl">${esc(initial())}</div><div class="body" style="padding:0"><div class="t" style="font-size:22px;font-weight:600">${esc(S.name || 'Öğrenci')}</div><div class="s" style="font-size:15px">${RANK(lv.l)} · Seviye ${lv.l}</div><div class="lvlbar"><i style="width:${pct(lv.x, lv.need)}%"></i></div></div></div>
        <div class="cell"><div class="body" style="padding:8px 0"><div class="field" style="background:var(--fill2);height:44px"><input id="nm" value="${esc(S.name)}" placeholder="Adın" maxlength="30" enterkeyhint="done" autocomplete="given-name"></div></div><button class="nbtn" data-act="savename" style="font-weight:600">Kaydet</button></div></div>
      <div><div class="gh">Sınav tarihleri</div><div class="group">${D.courses.map(c => `<div class="cell ic">${sq(c.i, c.c)}<div class="body"><div class="t">${esc(c.name)}</div></div><input type="date" class="datein" data-exam="${c.id}" value="${S.exams[c.id] || ''}"></div>`).join('')}</div><div class="gf">Tarih girersen ana ekranda en yakın sınava kalan gün görünür.</div></div>
      <div><div class="gh">Görünüm</div><div class="group">
        <div class="cell ic">${sq('pencil', 'var(--teal)')}<div class="body"><div class="t">Boşluk doldurma</div><div class="s">Yaz: sınav gibi · Seç: kelime bankası</div></div>${seg('fbmode', st.fbBank ? 'bank' : 'type', [['type', 'Yaz'], ['bank', 'Seç']])}</div>
        <div class="cell ic">${sq('palette', 'var(--blue)')}<div class="body"><div class="t">Tema</div></div>${seg('style', st.style, [['paper', 'Kâğıt'], ['ios', 'iOS']], 62)}</div>
        <div class="cell ic">${sq('moon', 'var(--indigo)')}<div class="body"><div class="t">Mod</div></div>${seg('theme', st.theme, [['auto', 'Oto'], ['light', 'Açık'], ['dark', 'Koyu']])}</div>
        <div class="cell ic">${sq('textsize', 'var(--teal)')}<div class="body"><div class="t">Soru yazısı</div></div>${seg('fs', st.fs, [['m', 'A'], ['l', 'A+'], ['xl', 'A++']])}</div>
      </div></div>
      <div><div class="gh">Çalışma</div><div class="group">
        <div class="cell ic">${sq('target', 'var(--green)')}<div class="body"><div class="t">Günlük hedef</div></div>${seg('goal', S.goal, [[10, '10'], [20, '20'], [40, '40']])}</div>
        <div class="cell ic">${sq('speaker', 'var(--pink)')}<div class="body"><div class="t">Ses efektleri</div></div>${sw('sound', st.sound)}</div>
        <div class="cell ic">${sq('timer', 'var(--orange)')}<div class="body"><div class="t">Saat tik sesi</div><div class="s">Blitz'de her saniye, testte son 1 dakikada</div></div>${sw('tick', st.tick)}</div>
        <div class="cell ic">${sq('phone', 'var(--indigo)')}<div class="body"><div class="t">Titreşim</div></div>${sw('vib', st.vib)}</div>
      </div></div>
      ${standalone() ? '' : `<div><div class="gh">Uygulama</div><div class="group"><button class="cell ic" data-act="install"><img src="icons/logo.png" width="30" height="30" alt="" style="flex:none"><div class="body"><div class="t">Mekteb-i Hukuk'u telefona yükle</div><div class="s">Ana ekrana ekle, internetsiz çalışsın</div></div><span class="get" style="background:var(--fill);color:var(--blue);font-weight:700;font-size:15px;padding:6px 16px;border-radius:999px">YÜKLE</span></button></div></div>`}
      <div><div class="gh">Yedek</div><div class="group">
        <div class="cell ic">${sq('check', 'var(--green)')}<div class="body"><div class="t">Otomatik yedek açık</div><div class="s">Her cevap cihazında iki ayrı yere kaydedilir${S.persisted ? ' · kalıcı depolama izni verildi' : ''}${S.lastExport ? ' · son dosya yedeği ' + new Date(S.lastExport).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : ''}</div></div></div>
        <button class="cell ic" data-act="export">${sq('download', 'var(--blue)')}<div class="body"><div class="t">Yedeği dosyaya kaydet</div><div class="s">Dosyalar uygulamasına kaydet; telefon değişirse geri yükle</div></div>${I('chevR', 'chev')}</button>
        <button class="cell ic" data-act="import">${sq('repeat', 'var(--indigo)')}<div class="body"><div class="t">Yedekten geri yükle</div></div>${I('chevR', 'chev')}</button>
      </div><input type="file" id="impf" accept="application/json,.json" hidden><div class="gf">İnternet gerekmez. Uygulamayı ana ekrandan aç; böylece telefon verileri silmez.</div></div>
      <div><div class="gh">Hata bildirimleri</div><div class="group"><button class="cell ic" data-act="reports">${sq('flag', 'var(--orange)')}<div class="body"><div class="t">Bildirdiğin sorular</div><div class="s">${Object.keys(S.reports).length} soru işaretli · listeyi kopyalayıp bana gönder</div></div>${I('chevR', 'chev')}</button></div></div>
      <div><div class="gh">İçerik</div><div class="group">${D.courses.map(c => { const o = D.open.filter(q => q.d === c.id).length, l = D.lessons.filter(q => q.d === c.id).length, b = D.fb.filter(q => q.d === c.id).length; return `<div class="cell ic">${sq(c.i, c.c)}<div class="body"><div class="t">${esc(c.name)}</div><div class="s">${D.mcq.filter(q => q.d === c.id).length} test · ${D.tf.filter(q => q.d === c.id).length} D/Y${b ? ' · ' + b + ' boşluk' : ''}${o ? ' · ' + o + ' açık uçlu' : ''}${l ? ' · ' + l + ' ders' : ''}</div></div></div>`; }).join('')}</div><div class="gf">Bütün sorularda her şıkkın açıklaması ve sınav ipucu var.</div></div>
      <div><div class="gh">Diğer</div><div class="group">
        <button class="cell ic" data-act="intro">${sq('sparkle', 'var(--blue)')}<div class="body"><div class="t">Tanıtımı yeniden göster</div></div>${I('chevR', 'chev')}</button>
        <button class="cell ic" data-act="reset">${sq('trash', 'var(--red)')}<div class="body"><div class="t" style="color:var(--red)">İlerlemeyi sıfırla</div></div></button>
      </div><div class="gf">İlerlemen yalnızca bu cihazda saklanır. İçerik sürümü ${D.version}.</div></div>
      <div class="center" style="margin:34px 0 10px"><img src="icons/logo.png" width="48" height="48" alt=""><div class="brandword" style="font-size:22px;color:var(--blue);margin-top:8px">Mekteb-i Hukuk</div><div class="tiny">Vizelerde başarılar.</div></div>
    </div>`;
  }

  /* ---------- TEST motoru ---------- */
  function startTest(opts) {
    const tp = Object.assign({}, S.testPref, opts || {});
    let pool = opts && opts.ids ? opts.ids.map(id => ITEMS[id]).filter(q => q && q.type === 'mcq') : poolFor(tp);
    if (!pool.length) { toast('info', 'var(--blue)', 'Bu seçimde soru yok'); return; }
    const n = Math.min(tp.n || 20, pool.length);
    let items = opts && opts.ids ? (opts.keep ? pool : shuffle(pool)) : tp.pick === 'random' ? shuffle(pool).slice(0, n) : pickWeighted(pool, n);
    items = items.slice(0, n).map(buildItem);
    game = { mode: 'test', duel: opts && opts.duel, qotd: opts && opts.qotd, tmode: tp.mode || 'learn', cid: tp.cid || '', topic: tp.t || '', items, i: 0, ans: {}, flags: {}, ok: 0, bad: 0, xp: 0, combo: 0, best: 0, t0: Date.now(), log: [] };
    if (game.tmode === 'exam') { game.time = Math.round(n * 90); startTimer(); }
    haptic(8); go('#/play');
  }
  function testTitle(g) { if (g.duel) return 'Düello'; if (g.qotd) return 'Günün sorusu'; return (g.cid ? COURSE[g.cid].name : 'Karma test') + (g.topic ? ' · ' + g.topic : ''); }
  function renderTest() {
    const g = game, it = g.items[g.i], q = it.q, c = COURSE[q.d];
    const learn = g.tmode === 'learn', review = !!g.done;
    const answered = g.ans[g.i] !== undefined;
    const showSol = review || (learn && answered);
    const left = g.t1 ? Math.max(0, Math.ceil((g.t1 - Date.now()) / 1000)) : 0;
    const sub = review ? 'Çözüm incelemesi' : g.tmode === 'exam' ? `<span id="tm" class="${left <= 60 ? 'low' : ''}">${fmt(left)}</span> kaldı` : `${Object.keys(g.ans).length}/${g.items.length} cevaplandı`;
    const progress = pct(review ? g.i + 1 : Object.keys(g.ans).length, g.items.length);
    let stem = esc(q.q);
    if (q.c) { const m = q.q.match(/^(.*[.!])\s+([^.!]*\?)$/); if (m) stem = esc(m[1]) + `<span class="ask">${esc(m[2])}</span>`; }
    const top = `<div class="ttop"><div class="r1"><button class="nbtn circle" data-act="${review ? 'backres' : 'quit'}" aria-label="Kapat">${I(review ? 'chevL' : 'x')}</button><div class="ti"><b>${esc(testTitle(g))}</b><span class="tm">${sub}</span></div><button class="nbtn circle" data-act="map" aria-label="Soru haritası">${I('grid')}</button></div><div class="prog"><i style="width:${progress}%"></i></div></div>`;
    const head = `<div class="qhead"><span class="qnum">Soru ${g.i + 1} / ${g.items.length}</span><span class="tag c" style="background:${c.c}">${I(c.i)} ${SHORT[q.d]}</span><span class="sp"></span>${review ? '' : `<button class="flag ${g.flags[g.i] ? 'on' : ''}" data-act="flagq">${I('flag')} ${g.flags[g.i] ? 'İşaretli' : 'İşaretle'}</button>`}</div><div class="tiny" style="margin:-2px 0 10px">${esc(q.t)}</div>`;
    let body = `<div class="qtext ${q.c ? 'case' : ''}">${stem}</div>${q.g ? graphSVG(q.g) : ''}`;
    const sel = g.ans[g.i];
    if (!showSol) {
      body += `<div class="opts${q.o.some(o => o[0] === '§') ? ' gopts' : ''}">` + it.order.map((oi, k) => `<button class="opt ${sel === oi ? 'sel' : ''}" data-act="tpick" data-o="${oi}"><span class="k">${L[k]}</span><span>${optH(q.o[oi])}</span></button>`).join('') + '</div>';
    } else {
      const ok = sel === q.a, empty = sel === undefined;
      const fr = g.fresh === g.i ? ' fresh' : '';
      body += `<div class="verdict ${empty ? 'empty' : ok ? 'ok' : 'bad'}${fr}">${sq(empty ? 'info' : ok ? 'check' : 'x', empty ? 'var(--label3)' : ok ? 'var(--green)' : 'var(--red)')}${empty ? 'Boş bıraktın' : ok ? 'Doğru cevap' : 'Yanlış cevap'}</div>`;
      body += `<div class="opts sol${fr}${q.o.some(o => o[0] === '§') ? ' gopts' : ''}">` + it.order.map((oi, k) => {
        const isA = oi === q.a, isP = oi === sel;
        const cls = isA ? 'ok' : isP ? 'bad' : '';
        const mark = isA ? I('check') : isP ? I('x') : L[k];
        const lab = isA ? (isP ? 'Senin cevabın · doğru' : 'Doğru cevap') : isP ? 'Senin cevabın' : '';
        const x = q.x && q.x[oi] ? q.x[oi] : (isA && q.e ? q.e : '');
        return `<div class="opt ${cls}${isP ? ' pk' : ''}" style="--d:${k}"><div class="row1"><span class="k">${mark}</span><span>${optH(q.o[oi])}</span></div>${lab ? `<div class="badge2">${lab}</div>` : ''}${x ? `<div class="xp">${esc(x)}</div>` : ''}</div>`;
      }).join('') + '</div>';
      if (q.tip) body += `<div class="tip"><b>${I('bulb')} Sınav ipucu</b>${esc(q.tip)}</div>`;
      const nt = S.notes[q.id];
      body += nt ? `<div class="note"><b>${I('pencil')} Notum</b>${esc(nt)}<button class="pillbtn" data-act="note" data-id="${q.id}" style="margin-top:8px">Düzenle</button></div>` : `<div style="margin-top:12px"><button class="pillbtn" data-act="note" data-id="${q.id}">${I('pencil')} Bu soruya not ekle</button></div>`;
    }
    const isLast = g.i === g.items.length - 1;
    let nextBtn;
    if (review) nextBtn = isLast ? `<button class="btn" data-act="backres">Sonuçlara dön</button>` : `<button class="btn" data-act="tnext">Sonraki ${I('chevR')}</button>`;
    else if (learn && !answered) nextBtn = `<button class="btn gray" data-act="tnext" style="flex:1">Atla ${I('chevR')}</button>`;
    else nextBtn = isLast ? `<button class="btn green" data-act="tfinish">Testi bitir</button>` : `<button class="btn" data-act="tnext">Sonraki ${I('chevR')}</button>`;
    const foot = `<div class="navbar2"><div><button class="btn gray" data-act="tprev" ${g.i === 0 ? 'disabled' : ''}>${I('chevL')}</button>${nextBtn}</div></div>`;
    return top + head + body + '<div style="height:110px"></div>' + foot;
  }
  function testPick(oi) {
    const g = game; if (g.done) return;
    const learn = g.tmode === 'learn';
    if (learn && g.ans[g.i] !== undefined) return;
    g.ans[g.i] = oi; haptic(8); if (!learn) sfx('select');
    if (learn) {
      const q = g.items[g.i].q, ok = oi === q.a;
      if (ok) { g.ok++; g.combo++; g.best = Math.max(g.best, g.combo); } else { g.bad++; g.combo = 0; }
      S.maxCombo = Math.max(S.maxCombo, g.combo);
      let gain = ok ? 10 : 0;
      if (g.qotd && !(S.qotd && S.qotd.date === today())) { S.qotd = { date: today(), ok }; if (ok) { gain += 20; setTimeout(() => toast('sparkle', 'var(--orange)', 'Günün sorusu: +20 XP'), 500); } }
      g.xp += gain; record(q.id, ok, gain); beep(ok, g.combo); if (ok) flyXP(gain);
      g.fresh = g.i; repaint(); g.fresh = -1; const s = $app.querySelector('.verdict'); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' });
      flushBadge(400);
    } else repaint(true);
  }
  function testFinish() {
    const g = game; if (g.done) return;
    stopTimer();
    if (g.tmode === 'exam') { g.ok = 0; g.bad = 0; g.items.forEach((it, i) => { if (g.ans[i] === undefined) return; const ok = g.ans[i] === it.q.a; ok ? g.ok++ : g.bad++; record(it.id, ok, ok ? 10 : 0); g.xp += ok ? 10 : 0; }); }
    g.empty = g.items.length - g.ok - g.bad;
    g.secs = Math.round((Date.now() - g.t0) / 1000);
    g.done = true; g.i = 0;
    const wrongIds = g.items.filter((it, i) => g.ans[i] !== it.q.a).map(it => it.id);
    S.lastTest = { cid: g.cid, ok: g.ok, total: g.items.length, mode: g.tmode, at: Date.now(), wrongIds };
    if (g.ok === g.items.length && g.items.length >= 10) S.perfect = 1;
    checkBadges(); save();
    g.view = 'result';
    { const p = pct(g.ok, g.items.length); setTimeout(() => { if (p >= 70) { sfx('win'); haptic([12, 60, 12]); } else sfx('whoosh'); }, 250); }
    const v = $app.querySelector('.view'); v.className = 'view fade'; v.innerHTML = renderTestResult(); window.scrollTo(0, 0); animateRings(); flushBadge(900);
    if (pct(g.ok, g.items.length) >= 85 && g.items.length >= 5) setTimeout(confetti, 450);
  }
  function renderTestResult() {
    const g = game, n = g.items.length, p = pct(g.ok, n);
    const paper = S.settings.style === 'paper';
    const grad = paper ? (p >= 85 ? ['#a3303f', '#5a0f1b'] : p >= 60 ? ['#d6ad62', '#a77a2c'] : ['#cf7b48', '#9a4a24']) : (p >= 85 ? ['#5ad97a', '#2f7a4c'] : p >= 60 ? accentGrad() : ['#e0a24f', '#b5761c']);
    const title = p >= 85 ? 'Muhteşem!' : p >= 70 ? 'Çok iyi' : p >= 50 ? 'İyi gidiyorsun' : 'Biraz daha tekrar';
    const topics = {}; g.items.forEach((it, i) => { const t = it.q.t; topics[t] = topics[t] || { ok: 0, bad: 0, e: 0 }; const a = g.ans[i]; if (a === undefined) topics[t].e++; else if (a === it.q.a) topics[t].ok++; else topics[t].bad++; });
    const tb = Object.entries(topics).sort((a, b) => pct(a[1].ok, a[1].ok + a[1].bad + a[1].e) - pct(b[1].ok, b[1].ok + b[1].bad + b[1].e)).map(([t, v]) => { const tot = v.ok + v.bad + v.e; return `<div class="tb"><div class="h"><b style="font-weight:500">${esc(t)}</b><span>${v.ok}/${tot} · %${pct(v.ok, tot)}</span></div><div class="bar"><i style="width:${v.ok / tot * 100}%;background:var(--green)"></i><i style="width:${v.bad / tot * 100}%;background:var(--red)"></i></div></div>`; }).join('');
    const weak = Object.entries(topics).filter(([t, v]) => v.bad + v.e > 0).sort((a, b) => (b[1].bad + b[1].e) - (a[1].bad + a[1].e)).slice(0, 2).map(([t]) => t);
    const list = g.items.map((it, i) => { const a = g.ans[i], st = a === undefined ? 'e' : a === it.q.a ? 'ok' : 'bad'; return `<button class="ri" data-act="rev" data-i="${i}"><span class="n" style="background:${st === 'ok' ? 'var(--green)' : st === 'bad' ? 'var(--red)' : 'var(--label3)'}">${i + 1}</span><span class="q">${esc(it.q.q)}</span>${I('chevR', 'chev')}</button>`; }).join('');
    const mm = Math.floor(g.secs / 60), ss = g.secs % 60;
    const wrongN = g.items.filter((it, i) => g.ans[i] !== it.q.a).length;
    return `<div class="result rise">
      <div class="tiny" style="font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:.04em">${esc(testTitle(g))} · ${g.tmode === 'exam' ? 'Sınav modu' : 'Öğrenme modu'}</div>
      <div>${ring(p, 170, 13, grad, `<div><b>%${p}</b><small>${g.ok}/${n} doğru</small></div>`)}</div>
      <div><h2>${title}</h2><div class="sub">${weak.length ? 'Çalışman gereken: ' + esc(weak.join(', ')) : 'Bütün konularda başarılısın.'}</div></div>
      <div class="stats3" style="grid-template-columns:repeat(4,1fr)"><div><b style="color:var(--green)">${g.ok}</b><span>Doğru</span></div><div><b style="color:var(--red)">${g.bad}</b><span>Yanlış</span></div><div><b style="color:var(--label2)">${g.empty}</b><span>Boş</span></div><div><b>${mm}:${String(ss).padStart(2, '0')}</b><span>Süre</span></div></div>
      ${g.duel ? duelCard(g) : ''}
      <div style="display:flex;flex-direction:column;gap:10px">${g.duel ? `<button class="btn" data-act="shareduel">${I('share')} ${g.duel.opp ? 'Sonucu paylaş' : 'Arkadaşına meydan oku'}</button>` : ''}<button class="btn${g.duel ? ' gray' : ''}" data-act="rev" data-i="0">${I('eye')} Çözümleri incele</button>${wrongN ? `<button class="btn gray" data-act="retrytest">${I('repeat')} Yanlış ve boşlardan yeni test (${wrongN})</button>` : ''}<button class="btn plain" data-act="quitdone">Bitti</button></div>
      <div style="text-align:left"><div class="gh">Konu analizi</div><div class="group tbars">${tb}</div>
      <div class="gh">Sorular</div><div class="group rlist">${list}</div></div>
    </div>`;
  }
  function mapSheet() {
    const g = game, review = !!g.done, learn = g.tmode === 'learn';
    const cells = g.items.map((it, i) => { const a = g.ans[i]; let cls = ''; if (a !== undefined) cls = (review || learn) ? (a === it.q.a ? 'ok' : 'bad') : 'ans'; return `<button class="${cls} ${i === g.i ? 'cur' : ''}" data-act="jump" data-i="${i}">${i + 1}${g.flags[i] ? '<span class="fl"></span>' : ''}</button>`; }).join('');
    const leg = (review || learn) ? `<span><i style="background:var(--green)"></i>Doğru</span><span><i style="background:var(--red)"></i>Yanlış</span>` : `<span><i style="background:var(--blue)"></i>Cevaplı</span>`;
    const left = g.items.length - Object.keys(g.ans).length;
    sheet(`<h3>Soru haritası</h3><div class="sub2" style="margin-bottom:14px">${review ? 'Bir soruya dokunup çözümünü aç.' : left ? left + ' soru boş' : 'Bütün soruları cevapladın.'}</div><div class="legend">${leg}<span><i style="background:var(--fill)"></i>Boş</span><span><i style="background:var(--orange);border-radius:50%"></i>İşaretli</span></div><div class="mapgrid">${cells}</div>${review ? '<button class="btn gray" data-x>Kapat</button>' : '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><button class="btn gray" data-x>Kapat</button><button class="btn green" data-act="tfinish" data-x>Testi bitir</button></div>'}`);
  }

  /* ---------- günün sorusu, düello, notlar ---------- */
  const hashStr = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  function qotdItem() { const pool = D.mcq.filter(q => q.c); return pool.length ? pool[hashStr(today()) % pool.length] : null; }
  function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function duelIds(seed) { const r = mulberry(seed), all = D.mcq.map(q => q.id), out = []; while (out.length < 10 && out.length < all.length) { const id = all[Math.floor(r() * all.length)]; if (!out.includes(id)) out.push(id); } return out; }
  function startDuel(seed, opp) { startTest({ ids: duelIds(seed), keep: true, cid: '', n: 10, mode: 'exam', duel: { seed, opp } }); }
  function renderDuelIntro(parts) {
    const seed = parseInt(parts[1], 36) || 0, sc = parseInt(parts[2], 10), nm = decodeURIComponent(parts[3] || '').slice(0, 30) || 'Arkadaşın';
    return nav('Düello', `<button class="nbtn" data-go="#/">${I('chevL')}Bugün</button>`) + `<div class="rise" style="text-align:center;padding-top:20px">
      <div class="duelvs"><div class="avatar xl">${esc(nm.charAt(0).toLocaleUpperCase('tr'))}</div><span class="vs">VS</span><div class="avatar xl" style="background:var(--fill);color:var(--label2)">${esc(initial())}</div></div>
      <div class="large" style="font-size:30px;margin-top:18px">${esc(nm)} seni düelloya çağırdı</div>
      <div class="subhead" style="margin-top:8px">Aynı 10 soru · sınav modu · 15 dakika. ${esc(nm)}'in skoru test bitince açılacak.</div>
      <div style="max-width:420px;margin:24px auto 0"><button class="btn" data-act="acceptduel" data-seed="${seed}" data-sc="${isNaN(sc) ? '' : sc}" data-nm="${esc(nm)}">${I('target')} Meydan okumayı kabul et</button></div>
    </div>`;
  }
  function duelCard(g) {
    const o = g.duel.opp;
    if (!o) return `<div class="card duelres"><div class="sub2">Aynı 10 soruyu arkadaşına gönder; o da çözsün, skorlarınızı karşılaştırın.</div></div>`;
    const me = g.ok, him = +o.score, res = me > him ? 'Kazandın!' : me < him ? esc(o.name) + ' kazandı' : 'Berabere';
    return `<div class="card duelres"><div class="duelrow"><div><div class="avatar">${esc(initial())}</div><b>${me}</b><span>Sen</span></div><div class="vs">VS</div><div><div class="avatar" style="background:var(--fill);color:var(--label)">${esc(o.name.charAt(0).toLocaleUpperCase('tr'))}</div><b>${isNaN(him) ? '?' : him}</b><span>${esc(o.name)}</span></div></div><div style="font-weight:700;font-size:18px;margin-top:10px;font-family:var(--serif)">${res}</div></div>`;
  }
  async function shareDuel(g) {
    const url = location.origin + location.pathname + `#/duel/${g.duel.seed.toString(36)}/${g.ok}/${encodeURIComponent(firstName() || 'Arkadaşın')}`;
    const text = `Mekteb-i Hukuk'ta seni düelloya çağırıyorum! Ben 10 sorudan ${g.ok} yaptım, sen kaç yaparsın?`;
    try { if (navigator.share) { await navigator.share({ title: 'Mekteb-i Hukuk düello', text, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text + ' ' + url); toast('check', 'var(--green)', 'Düello linki kopyalandı'); } catch (e) { sheet(`<h3>Düello linki</h3><div class="sub2" style="margin-bottom:10px">Linki kopyalayıp arkadaşına gönder.</div><textarea readonly style="min-height:90px">${esc(text + ' ' + url)}</textarea><button class="btn" data-x style="margin-top:12px">Tamam</button>`); }
  }
  function notesGroup() {
    const ids = Object.keys(S.notes).filter(id => ITEMS[id] && S.notes[id]);
    if (!ids.length) return '';
    return `<div><div class="gh">Notlarım</div><div class="group"><button class="cell ic" data-act="notetest">${sq('pencil', 'var(--purple)')}<div class="body"><div class="t">Not aldığın sorulardan test</div><div class="s">${ids.length} soru</div></div>${I('chevR', 'chev')}</button></div></div>`;
  }
  function noteSheet(id) {
    sheet(`<h3>Notum</h3><div class="sub2" style="margin-bottom:10px">Bu soruya kendine bir not yaz. Tekrar ederken görürsün.</div><textarea id="notetx" placeholder="Örn. Hoca bunu derste özellikle vurguladı…" style="min-height:120px">${esc(S.notes[id] || '')}</textarea><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px"><button class="btn gray" data-x>Vazgeç</button><button class="btn" data-act="savenote" data-id="${id}">Kaydet</button></div>`);
    setTimeout(() => { const t = document.getElementById('notetx'); if (t) t.focus(); }, 350);
  }

  /* ---------- oyunlar ---------- */
  function buildItem(q) {
    if (q.type === 'fb') { const bank = shuffle([q.a[0]].concat((q.w && q.w.length ? q.w : shuffle(D.fb.filter(x => x.d === q.d && x.id !== q.id).map(x => x.a[0])).slice(0, 3)))); return { kind: 'fb', id: q.id, q, bank }; }
    if (q.type === 'tf' || q.s) return { kind: 'tf', id: q.id, q };
    const num = o => { const m = o.trim().replace(/[−–]/g, '-').replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1').match(/^-?\d+(?:[.,]\d+)?/); return m ? parseFloat(m[0].replace(',', '.')) : NaN; };
    const nums = q.o.every(o => !isNaN(num(o)));
    const idx = q.o.map((_, i) => i);
    return { kind: 'mcq', id: q.id, q, order: nums ? idx.sort((a, b) => num(q.o[a]) - num(q.o[b])) : shuffle(idx) };
  }
  function startGame(mode, cid, topic, ids) {
    const pool = courseItems(cid).filter(q => !topic || q.t === topic);
    const tfPool = D.tf.filter(q => (!cid || q.d === cid) && (!topic || q.t === topic)).map(q => ITEMS[q.id]);
    const fbPool = D.fb.filter(q => (!cid || q.d === cid) && (!topic || q.t === topic)).map(q => ITEMS[q.id]);
    let items = [];
    const g = { mode, cid, topic, i: 0, ok: 0, bad: 0, combo: 0, best: 0, xp: 0, log: [], answered: false };
    if (mode === 'survive') { items = pickWeighted(pool, pool.length); g.lives = 3; }
    else if (mode === 'case') items = shuffle(D.mcq.filter(q => q.c && (!cid || q.d === cid)));
    else if (mode === 'tf') items = pickWeighted(tfPool, 15);
    else if (mode === 'fb') items = pickWeighted(fbPool, 12);
    else if (mode === 'mix') items = shuffle((ids || []).map(id => ITEMS[id]).filter(Boolean)).slice(0, 25);
    else if (mode === 'blitz') { items = shuffle(pool.concat(tfPool)); g.time = 60; }
    else if (mode === 'quiz') items = pickWeighted(pool, 10);
    else if (mode === 'lesson') { g.L = LESSON[ids]; if (!g.L) return; g.si = 0; g.st = {}; g.score = 0; g.max = 0; }
    else if (mode === 'open') { g.qs = D.open.filter(o => o.d === cid && o.t === topic); g.oi = 0; g.ost = { show: false, chk: [] }; if (!g.qs.length) return; }
    if (!['open', 'lesson'].includes(mode)) {
      if (!items.length) { toast('info', 'var(--blue)', 'Bu seçimde soru yok'); return; }
      g.items = items.map(buildItem);
    }
    game = g; haptic(8);
    if (g.time) startTimer();
    go('#/play');
  }

  let timerId = null;
  const fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  function startTimer() {
    stopTimer(); game.t1 = Date.now() + game.time * 1000;
    timerId = setInterval(() => {
      if (!game) return stopTimer();
      const left = Math.max(0, Math.ceil((game.t1 - Date.now()) / 1000));
      const el = document.getElementById('tm');
      if (left !== game.lastLeft && left > 0) {
        game.lastLeft = left;
        const lim = game.mode === 'test' ? 60 : 1e9, urgent = left <= 10;
        if (S.settings.tick && left <= lim) { sfx('tick', left % 2 === 0, urgent); if (urgent) haptic(4); }
        if (el && urgent) { el.classList.remove('tk'); void el.offsetWidth; el.classList.add('tk'); }
      }
      if (el) { const sp = el.querySelector('span') || el; sp.textContent = fmt(left); el.classList.toggle('low', left <= (game.mode === 'test' ? 60 : 10)); }
      if (game.mode === 'blitz') { const p = document.querySelector('.gtop .prog i'); if (p) p.style.width = pct(game.t1 - Date.now(), 60000) + '%'; }
      if (left <= 0) { stopTimer(); sfx('timeup'); haptic([40, 60, 40]); if (game.mode === 'test') { toast('timer', 'var(--red)', 'Süre doldu'); testFinish(); } else finish(); }
    }, 250);
  }
  function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; }
  const MODE = { quiz: 'Quiz', survive: 'Hayatta kal', blitz: 'Blitz', case: 'Olay çöz', tf: 'Doğru / Yanlış', fb: 'Boşluk doldurma', mix: 'Tekrar', review: 'Tekrar', open: 'Açık uçlu', lesson: 'Ders' };

  const gtop = (progress, right) => `<div class="gtop"><button class="nbtn circle" data-act="quit" aria-label="Kapat">${I('x')}</button><div class="prog"><i style="width:${progress}%"></i></div>${right}</div>`;
  function repaint(keepScroll) { const y = scrollY; const v = $app.querySelector('.view'); if (v) { v.className = 'view none'; v.innerHTML = renderGame(); animateRings(); } if (keepScroll) scrollTo(0, y); }

  function renderGame() {
    const g = game;
    if (g.mode === 'test') return g.view === 'result' ? renderTestResult() : renderTest();
    if (g.done) return renderResult();
    if (g.mode === 'lesson') return renderLesson();
    if (g.mode === 'open') return renderOpen();
    const it = g.items[g.i];
    if (!it) { setTimeout(finish); return ''; }
    const left = g.t1 ? Math.max(0, Math.ceil((g.t1 - Date.now()) / 1000)) : 0;
    let right, progress;
    if (g.mode === 'blitz') { right = `<div class="st" id="tm">${I('timer')}<span>${fmt(left)}</span></div><div class="st" style="color:var(--blue)">${g.ok}</div>`; progress = pct(g.t1 - Date.now(), 60000); }
    else if (g.mode === 'survive') { right = `<div class="hearts">${[0, 1, 2].map(k => `<span class="${k < g.lives ? '' : 'off'}">${I('heart')}</span>`).join('')}</div><div class="st">${g.ok}</div>`; progress = (g.ok % 10) * 10; }
    else { right = `<div class="st">${g.i + 1}/${g.items.length}</div>`; progress = pct(g.i + (g.answered ? 1 : 0), g.items.length); }
    const q = it.q, c = COURSE[q.d];
    const meta = `<div class="qmeta"><span class="tag c" style="background:${c.c}">${I(c.i)} ${SHORT[q.d]}</span>${q.t ? `<span class="tag">${esc(q.t)}</span>` : ''}</div>`;
    let body;
    if (it.kind === 'fb') {
      const a = g.answered, bankMode = S.settings.fbBank || g.bankOn;
      const parts = esc(q.s).split('___');
      const blank = a ? `<span class="blank ${g.lastOk ? 'ok' : 'bad'}">${esc(g.lastOk ? (g.typed || q.a[0]) : (g.typed || '—'))}</span>` : `<span class="blank cur">${esc(g.typed || '') || '&nbsp;'}</span>`;
      body = `${meta}<div class="fbcard">${parts[0]}${blank}${parts[1] || ''}</div>`;
      if (!a) body += bankMode ? `<div class="bank">${it.bank.map(w => `<button class="bw" data-act="fbw" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div>`
        : `<div class="fbin"><input id="fbin" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Boşluğa ne gelir?"><button class="btn" data-act="fbcheck">Kontrol et</button></div><div style="text-align:center;margin-top:10px"><button class="btn plain" data-act="fbbank" style="height:36px;font-size:15px;width:auto">Seçenekleri göster</button></div>`;
    } else if (it.kind === 'tf') {
      const a = g.answered;
      body = `${meta}<div class="tfcard">${esc(q.s)}</div><div class="tfbtns"><button class="btn t ${a && q.v ? 'on' : ''}" data-act="tf" data-v="1" ${a ? 'disabled' : ''}>${I('check')} Doğru</button><button class="btn f ${a && !q.v ? 'on' : ''}" data-act="tf" data-v="0" ${a ? 'disabled' : ''}>${I('x')} Yanlış</button></div>`;
    } else {
      let stem = esc(q.q);
      if (q.c) { const m = q.q.match(/^(.*[.!])\s+([^.!]*\?)$/); if (m) stem = esc(m[1]) + `<span class="ask">${esc(m[2])}</span>`; }
      body = `${meta}<div class="qtext ${q.c ? 'case' : ''}">${stem}</div>${q.g ? graphSVG(q.g) : ''}<div class="opts${q.o.some(o => o[0] === '§') ? ' gopts' : ''}">` + it.order.map((oi, k) => {
        let cls = ''; if (g.answered) cls = oi === q.a ? 'ok' : oi === g.pick ? 'bad' : 'dim';
        const mark = cls === 'ok' ? I('check') : cls === 'bad' ? I('x') : L[k];
        return `<button class="opt ${cls}${g.answered && oi === g.pick ? ' pk' : ''}" data-act="pick" data-o="${oi}" ${g.answered ? 'disabled' : ''}><span class="k">${mark}</span><span>${optH(q.o[oi])}</span></button>`;
      }).join('') + '</div>';
    }
    let sh = '';
    if (g.answered && g.mode !== 'blitz') {
      const ok = g.lastOk, ans = it.kind === 'tf' ? (q.v ? 'Doğru' : 'Yanlış') : it.kind === 'fb' ? q.a[0] : q.o[q.a];
      const last = g.mode === 'survive' && g.lives <= 0;
      let ex = '';
      if (it.kind === 'mcq' && q.x) { ex = (!ok ? `<div class="ex"><b style="color:var(--red)">Senin cevabın:</b> ${esc(q.x[g.pick] || '')}</div>` : '') + `<div class="ex"><b style="color:var(--green)">Doğru cevap:</b> ${esc(q.x[q.a] || q.e || '')}</div>` + (q.tip ? `<div class="ex" style="color:var(--tipfg)"><b>İpucu:</b> ${esc(q.tip)}</div>` : ''); }
      else ex = (g.near ? `<div class="ex"><b>Doğru sayıldı.</b> Doğru yazımı: <b>${esc(q.a[0])}</b></div>` : '') + (q.e ? `<div class="ex">${esc(q.e)}</div>` : '<div style="height:8px"></div>');
      ex += `<div style="text-align:right;margin:-2px 0 8px"><button class="rep ${S.reports[q.id] ? 'on' : ''}" data-act="report" data-id="${q.id}">${I('flag')} ${S.reports[q.id] ? 'Bildirildi' : 'Hata bildir'}</button></div>`;
      sh = `<div class="sheet ${ok ? 'ok' : 'bad'}"><div><div class="hd">${sq(ok ? 'check' : 'x', ok ? 'var(--green)' : 'var(--red)')}${ok ? g.praise : 'Yanlış'}${ok && g.combo >= 3 ? `<span class="tag" style="margin-left:auto;background:rgba(255,149,0,.16);color:var(--orange)">${I('flame')} ${g.combo} seri</span>` : ''}</div>
        ${!ok ? `<div class="ans">Doğru cevap: ${esc(ans)}</div>` : ''}${ex}
        <button class="btn ${ok ? 'green' : 'red'}" data-act="next">${last ? 'Sonucu gör' : 'Devam'}</button></div></div>`;
    }
    return gtop(progress, right) + body + `<div style="height:${sh ? 380 : 100}px"></div>` + sh;
  }

  function answer(ok) {
    const g = game, it = g.items[g.i];
    g.answered = true; g.lastOk = ok;
    if (ok) { g.ok++; g.combo++; g.best = Math.max(g.best, g.combo); g.praise = pick(['Doğru!', 'Harika!', 'Aynen böyle.', 'Mükemmel!', 'Çok iyi!']); }
    else { g.bad++; g.combo = 0; if (g.mode === 'survive') g.lives--; }
    S.maxCombo = Math.max(S.maxCombo, g.combo);
    const gain = ok ? 10 + Math.min(10, Math.floor(g.combo / 3) * 2) : 0;
    g.xp += gain; record(it.id, ok, gain);
    g.log.push({ id: it.id, ok });
    beep(ok, g.combo); repaint(); if (ok) flyXP(gain);
    if (g.mode === 'blitz') setTimeout(() => { if (game === g && !g.done) { g.i++; g.answered = false; g.pick = undefined; if (g.i >= g.items.length) g.items = g.items.concat(shuffle(g.items).map(x => buildItem(x.q))); repaint(); } }, ok ? 320 : 850);
    else flushBadge(500);
  }
  function next() {
    const g = game;
    if (g.mode === 'survive' && g.lives <= 0) return finish();
    g.i++; g.answered = false; g.pick = undefined; g.typed = ''; g.near = false; g.bankOn = false;
    if (g.i >= g.items.length) { if (g.mode === 'survive') g.items = g.items.concat(shuffle(g.items.map(x => buildItem(x.q)))); else return finish(); }
    repaint(); window.scrollTo(0, 0);
  }
  function finish() {
    const g = game; if (!g || g.done) return;
    stopTimer();
    if (g.mode === 'blitz') { const k = 'blitz:' + (g.cid || 'all'); g.prevBest = S.best[k] || 0; if (g.ok > g.prevBest) S.best[k] = g.ok; }
    checkBadges(); save();
    g.done = true;
    if (location.hash === '#/play') {
      const v = $app.querySelector('.view'); v.className = 'view fade'; v.innerHTML = renderResult();
      window.scrollTo(0, 0); animateRings(); flushBadge(1900);
      const total = g.ok + g.bad;
      { const pp = g.mode === 'lesson' ? pct(g.score, g.max) : g.mode === 'open' ? null : pct(g.ok, total); const okk = g.mode === 'lesson' || g.mode === 'open' || (pp != null && pp >= 60) || (g.mode === 'blitz' && g.ok > (g.prevBest || 0)) || (g.mode === 'survive' && g.ok >= 7); if (okk && total + (g.max || 0) > 0 || g.mode === 'open') setTimeout(() => stampIt(pp != null && pp >= 85 ? 'TAKDİR' : 'TAMAM', pp != null && pp >= 85), 1250); }
      if ((total >= 5 && pct(g.ok, total) >= 85) || (g.mode === 'blitz' && g.ok > g.prevBest && g.ok >= 5) || (g.mode === 'lesson' && g.max && g.score / g.max >= .7)) { setTimeout(confetti, 450); setTimeout(() => sfx('win'), 380); }
    }
  }

  function renderResult() {
    const g = game, total = g.ok + g.bad;
    let p = pct(g.ok, total), inner, title, sub;
    if (g.mode === 'lesson') { p = pct(g.score, g.max); inner = `<div><b>%${p}</b><small>ilk denemede</small></div>`; title = 'Ders tamamlandı'; sub = p >= 70 ? 'Şimdi bu konunun testini çöz, öğrendiğin kalıcı olsun.' : 'Testi çözmeden önce özete bir kez daha göz atabilirsin.'; }
    else if (g.mode === 'open') { const done = (g.qs || []).filter(o => S.open[o.id] != null); p = done.length ? Math.round(done.reduce((a, o) => a + S.open[o.id], 0) / done.length) : 0; inner = `<div><b>%${p}</b><small>puan</small></div>`; title = 'Konu tamam'; sub = 'Puan getiren noktaları ne kadar yakaladığına göre.'; }
    else if (g.mode === 'blitz') { inner = `<div><b>${g.ok}</b><small>doğru</small></div>`; p = Math.min(100, g.ok * 5); const rec = g.ok > (g.prevBest || 0); title = rec ? 'Yeni rekor!' : 'Süre doldu'; sub = rec ? (g.prevBest ? `Önceki rekorun ${g.prevBest} idi.` : 'İlk rekorun kaydedildi.') : `Rekorun ${g.prevBest}. Bir daha dene!`; }
    else if (g.mode === 'survive') { inner = `<div><b>${g.ok}</b><small>soru</small></div>`; p = Math.min(100, g.ok * 4); title = g.ok >= 15 ? 'Efsane dayanıklılık!' : g.ok >= 7 ? 'Güzel seri!' : 'Canlar bitti'; sub = `En uzun serin ${g.best} doğru.`; }
    else { inner = `<div><b>%${p}</b><small>${g.ok}/${total}</small></div>`; title = p >= 85 ? 'Muhteşem!' : p >= 60 ? 'İyi gidiyorsun' : 'Biraz daha tekrar'; sub = p >= 85 ? 'Bu konuda vizeye hazırsın.' : 'Yanlışlar tekrar listene eklendi.'; }
    const grad = p >= 85 ? ['#5ad97a', '#2f7a4c'] : p >= 60 ? accentGrad() : ['#e0a24f', '#b5761c'];
    const wrongs = (g.log || []).filter(x => !x.ok);
    const list = wrongs.length ? `<div class="gh">Yanlışların · ${wrongs.length}</div><div class="group rev">${wrongs.map(x => { const q = ITEMS[x.id]; const ans = q.type === 'tf' ? (q.v ? 'Doğru' : 'Yanlış') : q.type === 'fb' ? q.a[0] : q.o[q.a]; const e = q.type === 'mcq' && q.x ? q.x[q.a] : q.e; return `<div class="it"><div class="q">${esc(q.q || q.s)}</div><div class="a">${I('check')}<span>${esc(ans)}</span></div>${e ? `<div class="e">${esc(e)}</div>` : ''}</div>`; }).join('')}</div>` : '';
    const stats = ['lesson', 'open'].includes(g.mode) ? '<div style="height:22px"></div>' : `<div class="stats3"><div><b style="color:var(--green)">${g.ok}</b><span>Doğru</span></div><div><b style="color:var(--red)">${g.bad}</b><span>Yanlış</span></div><div><b style="color:var(--blue)">+${g.xp}</b><span>XP</span></div></div>`;
    return `<div class="result rise">
      <div class="tiny" style="font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:.03em">${MODE[g.mode]}${g.cid ? ' · ' + esc(COURSE[g.cid].name) : ''}</div>
      <div>${ring(p, 170, 13, grad, inner)}</div>
      <div><h2>${title}</h2><div class="sub">${sub}</div></div>
      ${stats}
      <div style="display:flex;flex-direction:column;gap:10px">${g.mode === 'lesson' ? `<button class="btn" data-act="topictest" data-c="${g.L.d}" data-t="${esc(g.L.t)}">${I('doc')} Bu konunun testi</button>${D.fb.some(q => q.t === g.L.t) ? `<button class="btn gray" data-act="topicfb" data-c="${g.L.d}" data-t="${esc(g.L.t)}">${I('pencil')} Boşluk doldurma</button>` : ''}` : `<button class="btn" data-act="again">${I('repeat')} Tekrar oyna</button>`}<button class="btn gray" data-act="quitdone">Bitti</button></div>
      <div style="text-align:left">${list}</div>
    </div>`;
  }

  /* ---------- etkileşimli ders ---------- */
  const md = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>').split(/\n\n+/).map(x => `<p>${x.replace(/\n/g, '<br>')}</p>`).join('');
  const stepDone = (k, st) => ['read', 'compare', 'hook', 'dhondt', 'market'].includes(k) || !!(st && st.done);
  function renderLesson() {
    const g = game, L = g.L, step = L.steps[g.si], st = g.st[g.si] || (g.st[g.si] = {}), c = COURSE[L.d];
    const last = g.si === L.steps.length - 1, done = stepDone(step.k, st);
    const h = step.h ? `<div class="lh">${esc(step.h)}</div>` : '';
    const ord = (key, n) => { st.ord = st.ord || {}; return st.ord[key] || (st.ord[key] = shuffle([...Array(n).keys()])); };
    const optBtn = (o, i, act, extra = '', pos = i) => { const tried = st.tried && st.tried.includes(i); const cls = tried ? (o.ok ? 'ok' : 'bad') : ''; return `<button class="opt ${cls}${extra}" data-act="${act}" data-i="${i}" ${tried || (st.done && !['olay'].includes(step.k)) ? 'disabled' : ''}><span class="k">${tried ? I(o.ok ? 'check' : 'x') : L_(pos)}</span><span>${esc(o.t)}</span></button>${tried ? `<div class="lfb ${o.ok ? 'ok' : 'bad'}">${esc(o.fb || '')}</div>` : ''}`; };
    let b = '';
    switch (step.k) {
      case 'olay': b = `${h}<div class="qtext case">${esc(step.text)}<span class="ask">${esc(step.ask)}</span></div><div class="opts">${ord('m', step.opts.length).map((i, pos) => optBtn(step.opts[i], i, 'lpick', '', pos)).join('')}</div>`; break;
      case 'read': b = `${h}<div class="lread">${md(step.text)}</div>`; break;
      case 'mcq': b = `${h || '<div class="lh">Hemen dene</div>'}<div class="qtext">${esc(step.q)}</div><div class="opts">${ord('m', step.opts.length).map((i, pos) => optBtn(step.opts[i], i, 'lpick', '', pos)).join('')}</div>`; break;
      case 'sort': {
        const placed = st.placed || {};
        const left = step.items.map((it, i) => i).filter(i => placed[i] === undefined);
        b = `${h}<div class="sub2" style="margin-bottom:12px">${esc(step.q)}</div>
          <div class="pool">${left.map(i => `<button class="chipc ${st.sel === i ? 'on' : ''} ${st.wrong === i ? 'shake' : ''}" data-act="lsel" data-i="${i}">${esc(step.items[i].t)}</button>`).join('') || '<div class="tiny" style="padding:8px">Hepsi yerleşti.</div>'}</div>
          ${st.msg ? `<div class="lfb ${st.msgOk ? 'ok' : 'bad'}" style="margin:10px 0 0">${esc(st.msg)}</div>` : ''}
          <div class="bins">${step.bins.map((bn, k) => `<button class="bin ${st.sel !== undefined ? 'ready' : ''}" data-act="lbin" data-k="${k}"><b>${esc(bn)}</b>${step.items.map((it, i) => placed[i] === k ? `<span class="pl">${I('check')} ${esc(it.t)}</span>` : '').join('')}</button>`).join('')}</div>`;
        break;
      }
      case 'order': {
        const seq = st.seq || [], left = ord('o', step.items.length).filter(i => !seq.includes(i));
        b = `${h}<div class="sub2" style="margin-bottom:12px">${esc(step.q)}</div>
          <div class="oseq">${seq.map((i, n) => `<div class="oit"><span class="on2">${n + 1}</span><span class="oy">${esc(step.items[i].y || '')}</span><span>${esc(step.items[i].t)}</span></div>`).join('') || '<div class="tiny" style="padding:6px 2px">İlk olayı seç.</div>'}</div>
          ${st.msg ? `<div class="lfb ${st.msgOk ? 'ok' : 'bad'}" style="margin:10px 0">${esc(st.msg)}</div>` : ''}
          <div class="pool" style="margin-top:12px">${left.map(i => `<button class="chipc ${st.wrong === i ? 'shake' : ''}" data-act="lord" data-i="${i}">${esc(step.items[i].t)}</button>`).join('') || `<div class="tiny" style="padding:8px">${I('check')} Sıra tamam.</div>`}</div>`;
        break;
      }
      case 'timeline': {
        const v = st.v || 0;
        b = `${h}<div class="sub2" style="margin-bottom:14px">${esc(step.q)}</div>
          <div class="card tl"><div class="tlv"><b id="tlv">${String(v).replace('.', ',')}</b> ${esc(step.unit)} geçti</div>
          <input type="range" min="0" max="${step.max}" step="0.5" value="${v}" id="tlr" class="tlr">
          ${step.tracks.map((t, i) => { const okk = v >= t.need; return `<div class="trk" data-need="${t.need}"><div class="tt"><b>${esc(t.label)}</b><span>${esc(t.from)} en az ${t.need} ${esc(step.unit)}</span></div><div class="tb2"><i style="width:${Math.min(100, v / t.need * 100)}%"></i></div><div class="ts ${okk ? 'ok' : ''}">${okk ? `${I('check')} Gaiplik istenebilir (${esc(t.art)})` : `Henüz erken: ${String(Math.max(0, t.need - v)).replace('.', ',')} ${esc(step.unit)} daha`}</div></div>`; }).join('')}
          </div>${step.note ? `<div class="tip" style="margin-top:12px"><b>${I('bulb')} Not</b>${esc(step.note)}</div>` : ''}`;
        break;
      }
      case 'tree': {
        const k = st.k || 0;
        b = `${h}<div class="qtext case">${esc(step.text)}</div>` + step.steps.slice(0, k + 1).map((q, j) => {
          const s2 = (st.s && st.s[j]) || { tried: [] };
          return `<div class="tstep"><div class="ta">${esc(q.ask)}</div><div class="opts">${ord('t' + j, q.opts.length).map((i, pos) => { const o = q.opts[i]; const tried = s2.tried.includes(i); return `<button class="opt sm ${tried ? (o.ok ? 'ok' : 'bad') : ''}" data-act="ltree" data-j="${j}" data-i="${i}" ${tried || s2.ok ? 'disabled' : ''}><span class="k">${tried ? I(o.ok ? 'check' : 'x') : L_(pos)}</span><span>${esc(o.t)}</span></button>${tried ? `<div class="lfb ${o.ok ? 'ok' : 'bad'}">${esc(o.fb)}</div>` : ''}`; }).join('')}</div></div>`;
        }).join('') + (st.done ? `<div class="tip" style="margin-top:14px"><b>${I('scale')} Sonuç</b>${esc(step.result)}</div>` : '');
        break;
      }
      case 'dhondt': {
        if (!st.v) { st.v = step.votes.slice(); st.s = step.seats; st.b = step.baraj || 0; st.m = 'd'; }
        b = `${h}<div class="sub2" style="margin-bottom:12px">${esc(step.q)}</div>
          <div class="card dh"><div class="dhv">${step.parties.map((p, i) => `<label><span>${esc(p)}</span><input class="dhin" data-i="${i}" inputmode="numeric" value="${st.v[i]}"></label>`).join('')}</div>
          <div class="dhrow"><span>Sandalye</span><input type="range" class="dhr" data-k="s" min="1" max="10" value="${st.s}"><b id="dhs">${st.s}</b></div>
          <div class="dhrow"><span>Baraj</span><input type="range" class="dhr" data-k="b" min="0" max="25" value="${st.b}"><b id="dhb">%${st.b}</b></div>
          <div class="seg" style="margin-top:10px"><button class="${st.m === 'd' ? 'on' : ''}" data-act="dhm" data-k="d">d'Hondt (1, 2, 3)</button><button class="${st.m === 's' ? 'on' : ''}" data-act="dhm" data-k="s">Sainte-Laguë (1, 3, 5)</button></div>
          <div id="dhout">${dhOut(step, st)}</div></div>${step.note ? `<div class="tip" style="margin-top:12px"><b>${I('bulb')} Dene</b>${esc(step.note)}</div>` : ''}`;
        break;
      }
      case 'market': {
        if (st.d === undefined) { st.d = 0; st.s = 0; }
        b = `${h}<div class="sub2" style="margin-bottom:12px">${esc(step.q)}</div><div class="card dh"><div id="mkout">${mkOut(st)}</div>
          <div class="dhrow"><span>Talep</span><input type="range" class="mkr" data-k="d" min="-3" max="3" step="0.5" value="${st.d}"><b id="mkd">${st.d > 0 ? '+' : ''}${st.d}</b></div>
          <div class="dhrow"><span>Arz</span><input type="range" class="mkr" data-k="s" min="-3" max="3" step="0.5" value="${st.s}"><b id="mks">${st.s > 0 ? '+' : ''}${st.s}</b></div></div>${step.note ? `<div class="tip" style="margin-top:12px"><b>${I('bulb')} Dene</b>${esc(step.note)}</div>` : ''}`;
        break;
      }
      case 'compare': b = `${h}<div class="cmp"><table><thead><tr>${step.cols.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${step.rows.map(r => `<tr>${r.map((x, i) => i ? `<td>${esc(x)}</td>` : `<th>${esc(x)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`; break;
      case 'hook': b = `${h}<div class="hooks">${step.items.map(x => `<div class="hk">${I('bulb')}<span>${md(x).replace(/^<p>|<\/p>$/g, '')}</span></div>`).join('')}</div>`; break;
      case 'check': {
        const k = st.k || 0, q = step.qs[Math.min(k, step.qs.length - 1)], s2 = (st.s && st.s[k]) || { tried: [] };
        b = `${h}<div class="sub2" style="margin-bottom:6px">Soru ${Math.min(k + 1, step.qs.length)} / ${step.qs.length}</div><div class="qtext">${esc(q.q)}</div><div class="opts">${ord('c' + k, q.opts.length).map((i, pos) => { const o = q.opts[i]; const tried = s2.tried.includes(i), show = s2.ans !== undefined && (tried || o.ok); return `<button class="opt ${show ? (o.ok ? 'ok' : 'bad') : ''}" data-act="lcheck" data-i="${i}" ${s2.ans !== undefined ? 'disabled' : ''}><span class="k">${show ? I(o.ok ? 'check' : 'x') : L_(pos)}</span><span>${esc(o.t)}</span></button>${tried ? `<div class="lfb ${o.ok ? 'ok' : 'bad'}">${esc(o.fb)}</div>` : ''}`; }).join('')}</div>`;
        break;
      }
    }
    const nextLbl = step.k === 'check' && !st.done && (st.k || 0) < step.qs.length - 1 ? 'Sonraki soru' : last ? 'Dersi bitir' : 'Devam';
    const canNext = done || (step.k === 'check' && st.s && st.s[st.k || 0] && st.s[st.k || 0].ans !== undefined);
    const foot = `<div class="navbar2"><div><button class="btn gray" data-act="lprev" ${g.si === 0 ? 'disabled' : ''}>${I('chevL')}</button><button class="btn" data-act="lnext" ${canNext ? '' : 'disabled'}>${nextLbl} ${I('chevR')}</button></div></div>`;
    return gtop(pct(g.si + (done ? 1 : 0), L.steps.length), `<div class="st">${g.si + 1}/${L.steps.length}</div>`) + `<div class="qmeta"><span class="tag c" style="background:${c.c}">${I(c.i)} ${SHORT[L.d]}</span><span class="tag">${esc(L.title)}</span></div><div class="lesson-step fresh">${b}</div><div style="height:120px"></div>` + foot;
  }
  /* ---------- iktisat grafik motoru ---------- */
  function optH(o) { if (o && o[0] === '§') { try { return graphSVG(JSON.parse(o.slice(1)), true); } catch (e) { return esc(o); } } return esc(o); }
  function graphSVG(sp, small) {
    const W = 300, H = 244, x0 = 34, y0 = 214, xw = 250, yh = 180;
    const X = q => x0 + q / 10 * xw, Y = p => y0 - p / 10 * yh;
    const col = { D: 'var(--blue)', S: 'var(--green)', C: 'var(--orange)', X: 'var(--label2)' };
    let o = `<line x1="${x0}" y1="${y0}" x2="${x0 + xw + 6}" y2="${y0}" class="ax"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0 - yh - 8}" class="ax"/>`;
    const ax = sp.ax || ['Miktar (Q)', 'Fiyat (P)'];
    o += `<text x="${x0 + xw}" y="${y0 + 18}" class="axl" text-anchor="end">${esc(ax[0])}</text><text x="${x0 - 6}" y="${y0 - yh - 12}" class="axl">${esc(ax[1])}</text>`;
    const line = (k, s, m) => { // pivot (5+s, 5)
      if (m === 'v') return [[5 + s, 0], [5 + s, 10]];
      if (m === 0) return [[0, 5 + s], [10, 5 + s]];
      const sg = k === 'D' ? -1 : 1, pts = []; for (const q of [0, 10]) { let p = 5 + sg * m * (q - 5 - s); pts.push([q, p]); }
      // clip to box
      const clip = ([a, b], [c, d]) => { const res = []; const f = t => [a + (c - a) * t, b + (d - b) * t]; let t0 = 0, t1 = 1; const lim = (pp, qq) => { if (pp === 0) return qq >= 0; const r = qq / pp; if (pp < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } return true; }; const dx = c - a, dy = d - b; if (lim(-dx, a) && lim(dx, 10 - a) && lim(-dy, b) && lim(dy, 10 - b)) return [f(t0), f(t1)]; return null; };
      return clip(pts[0], pts[1]);
    };
    const eqOf = (A, B) => { // D: p=5-mA(q-5-sA), S: p=5+mB(q-5-sB)
      if (A.m === 'v') { const q = 5 + A.s; return [q, 5 + B.m * (q - 5 - B.s)]; }
      if (B.m === 'v') { const q = 5 + B.s; return [q, 5 - A.m * (q - 5 - A.s)]; }
      const q = (A.m * (5 + A.s) + B.m * (5 + B.s)) / (A.m + B.m); return [q, 5 - A.m * (q - 5 - A.s)];
    };
    (sp.ppf || []).forEach((r, i) => { const pts = []; for (let a = 0; a <= 90; a += 5) { const t = a * Math.PI / 180; pts.push(`${X(r * Math.cos(t))},${Y(r * Math.sin(t))}`); } o += `<polyline points="${pts.join(' ')}" class="cv" style="stroke:${i ? 'var(--orange)' : 'var(--blue)'}" fill="none"${i ? ' stroke-dasharray="6 4"' : ''}/><text x="${X(r * .72) + 6}" y="${Y(r * .72) - 6}" class="lb" style="fill:${i ? 'var(--orange)' : 'var(--blue)'}">ÜİS${sp.ppf.length > 1 ? (i + 1) : ''}</text>`; });
    (sp.c || []).forEach(c => { const m = c.m === undefined ? 1 : c.m, seg = line(c.k, c.s || 0, m); if (!seg) return; const cl = col[c.k] || col.X; o += `<line x1="${X(seg[0][0])}" y1="${Y(seg[0][1])}" x2="${X(seg[1][0])}" y2="${Y(seg[1][1])}" class="cv" style="stroke:${cl}"${c.d ? ' stroke-dasharray="6 4"' : ''}/>`; const e = c.k === 'D' ? seg[1] : seg[1]; o += `<text x="${Math.min(X(e[0]) + 4, W - 24)}" y="${Math.max(Y(e[1]) + (c.k === 'D' ? -4 : 12), 12)}" class="lb" style="fill:${cl}">${esc(c.lab || c.k)}</text>`; });
    (sp.h || []).forEach(([p, lab]) => { o += `<line x1="${x0}" y1="${Y(p)}" x2="${x0 + xw}" y2="${Y(p)}" class="cv" style="stroke:var(--orange)" stroke-dasharray="4 4"/><text x="${x0 + xw}" y="${Y(p) - 5}" class="lb" text-anchor="end" style="fill:var(--orange)">${esc(lab)}</text>`; });
    (sp.eq || []).forEach(([a, b, lab]) => { const A = Object.assign({ s: 0, m: 1 }, sp.c[a]), B = Object.assign({ s: 0, m: 1 }, sp.c[b]); const [q, p] = eqOf(A, B); o += `<line x1="${X(q)}" y1="${Y(p)}" x2="${X(q)}" y2="${y0}" class="gd"/><line x1="${x0}" y1="${Y(p)}" x2="${X(q)}" y2="${Y(p)}" class="gd"/><circle cx="${X(q)}" cy="${Y(p)}" r="4.5" class="pt"/>${lab ? `<text x="${X(q) + 7}" y="${Y(p) - 7}" class="lb">${esc(lab)}</text>` : ''}`; });
    (sp.pts || []).forEach(([q, p, lab]) => { o += `<circle cx="${X(q)}" cy="${Y(p)}" r="4.5" class="pt"/><text x="${X(q) + 7}" y="${Y(p) - 7}" class="lb">${esc(lab)}</text>`; });
    (sp.arrow || []).forEach(([a, b, c, d]) => { o += `<line x1="${X(a)}" y1="${Y(b)}" x2="${X(c)}" y2="${Y(d)}" class="ar" marker-end="url(#ah)"/>`; });
    return `<svg class="gsvg${small ? ' sm' : ''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik"><defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--label2)"/></marker></defs>${o}</svg>`;
  }
  const L_ = i => 'ABCDE'[i];
  function dhCalc(votes, seats, baraj, m) {
    const tot = votes.reduce((a, b) => a + b, 0), ok = votes.map(v => tot > 0 && v * 100 >= baraj * tot && v > 0);
    const div = k => m === 's' ? 2 * k + 1 : k + 1, got = votes.map(() => 0), wins = [];
    for (let n = 0; n < seats; n++) { let bi = -1, bq = -1; votes.forEach((v, i) => { if (!ok[i]) return; const q = v / div(got[i]); if (q > bq) { bq = q; bi = i; } }); if (bi < 0) break; wins.push(bi + ':' + got[bi]); got[bi]++; }
    return { ok, got, wins: new Set(wins), div, tot };
  }
  function dhOut(step, st) {
    const r = dhCalc(st.v, st.s, st.b, st.m), cols = 5, fmt = x => Math.round(x).toLocaleString('tr-TR');
    return `<div class="dht"><table><thead><tr><th></th>${[...Array(cols).keys()].map(k => `<th>÷${r.div(k)}</th>`).join('')}</tr></thead><tbody>${step.parties.map((p, i) => `<tr class="${r.ok[i] ? '' : 'out'}"><th>${esc(p)}</th>${[...Array(cols).keys()].map(k => `<td class="${r.wins.has(i + ':' + k) ? 'win' : ''}">${fmt(st.v[i] / r.div(k))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <div class="dhres">${step.parties.map((p, i) => `<span class="${r.ok[i] ? '' : 'out'}"><b>${esc(p)}</b> ${r.got[i]}${r.ok[i] ? '' : ' · baraj altı'}</span>`).join('')}</div>`;
  }
  function mkOut(st) {
    const sp = { c: [{ k: 'D', s: 0, lab: 'D₁' }, { k: 'S', s: 0, lab: 'S₁' }], eq: [[0, 1, 'E₁']] };
    if (st.d) sp.c.push({ k: 'D', s: st.d, lab: 'D₂', d: 1 }); if (st.s) sp.c.push({ k: 'S', s: st.s, lab: 'S₂', d: 1 });
    if (st.d || st.s) sp.eq.push([st.d ? 2 : 0, st.s ? sp.c.length - 1 : 1, 'E₂']);
    const q = 5 + (st.d + st.s) / 2, p = 5 + (st.d - st.s) / 2;
    const ar = v => Math.abs(v) < .01 ? 'değişmez' : v > 0 ? `artar (${String(+v.toFixed(2)).replace('.', ',')})` : `azalır (${String(+v.toFixed(2)).replace('.', ',')})`;
    return graphSVG(sp) + `<div class="dhres"><span><b>Fiyat</b> ${ar(p - 5)}</span><span><b>Miktar</b> ${ar(q - 5)}</span></div>`;
  }
  function dhUpdate() {
    const g = game; if (!g || g.mode !== 'lesson') return; const step = g.L.steps[g.si], st = g.st[g.si];
    const o = document.getElementById('dhout'); if (o) o.innerHTML = dhOut(step, st);
    const a = document.getElementById('dhs'), b2 = document.getElementById('dhb'); if (a) a.textContent = st.s; if (b2) b2.textContent = '%' + st.b;
    if (!st.done) { st.done = true; const nb = document.querySelector('[data-act=lnext]'); if (nb) nb.disabled = false; }
  }
  function lessonAct(a, el) {
    const g = game, step = g.L.steps[g.si], st = g.st[g.si] || (g.st[g.si] = {});
    const firstTry = (arr, ok) => { if (!arr.length) { g.max++; if (ok) g.score++; } };
    if (a === 'lpick') {
      const i = +el.dataset.i, o = step.opts[i]; st.tried = st.tried || [];
      if (step.k === 'olay') { if (st.done) return; st.tried.push(i); if (!o.ok) { const ci = step.opts.findIndex(x => x.ok); if (ci >= 0 && !st.tried.includes(ci)) st.tried.push(ci); } st.done = true; sfx(o.ok ? 'ok' : 'select'); haptic(8); }
      else { if (st.done || st.tried.includes(i)) return; firstTry(st.tried, o.ok); st.tried.push(i); beep(!!o.ok); if (o.ok) st.done = true; }
    } else if (a === 'lsel') { st.sel = +el.dataset.i; st.wrong = undefined; haptic(6); sfx('select'); }
    else if (a === 'lord') {
      const i = +el.dataset.i; st.seq = st.seq || []; st.miss = st.miss || {}; if (st.done || st.seq.includes(i)) return;
      const want = st.seq.length, ok = i === want;
      if (!(want in st.miss)) { g.max++; if (ok) g.score++; }
      if (ok) { st.seq.push(i); st.wrong = undefined; st.msg = step.items[i].fb || ''; st.msgOk = true; beep(true); if (st.seq.length === step.items.length) st.done = true; }
      else { st.miss[want] = 1; st.wrong = i; st.msg = 'Daha önce gelen bir olay var.' + (step.items[i].y ? ` Bu olayın tarihi: ${step.items[i].y}.` : ''); st.msgOk = false; beep(false); }
    }
    else if (a === 'lbin') {
      if (st.sel === undefined) return; const k = +el.dataset.k, it = step.items[st.sel]; st.placed = st.placed || {}; st.miss = st.miss || {};
      if (!(st.sel in st.miss)) { g.max++; if (it.b === k) g.score++; }
      if (it.b === k) { st.placed[st.sel] = k; st.msg = it.fb; st.msgOk = true; st.sel = undefined; beep(true); }
      else { st.miss[st.sel] = 1; st.wrong = st.sel; st.msg = 'Bu kutu değil. ' + it.fb; st.msgOk = false; beep(false); }
      if (Object.keys(st.placed).length === step.items.length) st.done = true;
    } else if (a === 'ltree') {
      const j = +el.dataset.j, i = +el.dataset.i, o = step.steps[j].opts[i]; st.s = st.s || {}; const s2 = st.s[j] || (st.s[j] = { tried: [] });
      if (s2.ok || s2.tried.includes(i)) return; firstTry(s2.tried, o.ok); s2.tried.push(i); beep(!!o.ok);
      if (o.ok) { s2.ok = true; if (j === step.steps.length - 1) st.done = true; else st.k = j + 1; setTimeout(() => { const el2 = st.done ? document.querySelector('.lesson-step .tip') : [...document.querySelectorAll('.tstep')].pop(); if (el2) el2.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 60); }
    } else if (a === 'lcheck') {
      const k = st.k || 0, q = step.qs[k], i = +el.dataset.i; st.s = st.s || {}; const s2 = st.s[k] || (st.s[k] = { tried: [] });
      if (s2.ans !== undefined) return; s2.ans = i; s2.tried.push(i); g.max++; if (q.opts[i].ok) g.score++; beep(!!q.opts[i].ok);
      if (k === step.qs.length - 1) st.done = true;
    } else if (a === 'lnext') {
      if (step.k === 'check' && !st.done) { st.k = (st.k || 0) + 1; repaint(); scrollTo(0, 0); return; }
      if (g.si < g.L.steps.length - 1) { g.si++; sfx('whoosh'); repaint(); scrollTo(0, 0); return; }
      // ders bitti
      const first = !S.lessons[g.L.id]; S.lessons[g.L.id] = { d: today(), p: pct(g.score, g.max) };
      if (first) { S.xp += 30; g.xp = 30; }
      g.ok = g.score; g.bad = g.max - g.score; finish(); return;
    } else if (a === 'lprev') { if (g.si > 0) { g.si--; repaint(); scrollTo(0, 0); } return; }
    repaint(true);
  }
  function tlInput(v) {
    const g = game, step = g.L.steps[g.si], st = g.st[g.si] || (g.st[g.si] = {});
    const prev = st.v || 0; st.v = v; if (v >= Math.max(...step.tracks.map(t => t.need))) st.done = true;
    const lab = document.getElementById('tlv'); if (lab) lab.textContent = String(v).replace('.', ',');
    document.querySelectorAll('.trk').forEach((el, i) => { const t = step.tracks[i], okk = v >= t.need; el.querySelector('.tb2 i').style.width = Math.min(100, v / t.need * 100) + '%'; const ts = el.querySelector('.ts'); ts.className = 'ts' + (okk ? ' ok' : ''); ts.innerHTML = okk ? `${I('check')} Gaiplik istenebilir (${esc(t.art)})` : `Henüz erken: ${String(Math.max(0, t.need - v)).replace('.', ',')} ${esc(step.unit)} daha`; if (okk && prev < t.need) { sfx('ok'); haptic(10); } });
    if (Math.floor(v) !== Math.floor(prev)) sfx('tick', true, false);
    const nb = document.querySelector('[data-act=lnext]'); if (nb && st.done) nb.disabled = false;
  }

  /* ---------- açık uçlu ---------- */
  const trMap = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
  const NUMW = [['on beş', '15'], ['onbeş', '15'], ['yüz', '100'], ['sıfır', '0'], ['bir', '1'], ['iki', '2'], ['üç', '3'], ['dört', '4'], ['beş', '5'], ['altı', '6'], ['yedi', '7'], ['sekiz', '8'], ['dokuz', '9'], ['on', '10'], ['yirmi', '20'], ['otuz', '30']];
  function norm(x) {
    let t = ' ' + String(x).toLocaleLowerCase('tr').replace(/[’'`´]/g, '') + ' ';
    t = t.replace(/\btmk\b|\bm\.\s*|\bmadde(si)?\b/g, ' ');
    NUMW.forEach(([w, n]) => { t = t.replace(new RegExp('(^|[^a-zçğıöşü])' + w + '(?=$|[^a-zçğıöşü])', 'g'), '$1' + n); });
    return t.replace(/[çğıöşüâîû]/g, ch => trMap[ch]).replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function lev(a, b) { const m = a.length, n = b.length; if (!m) return n; if (!n) return m; let p = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; }
  function fbCheck(input, answers) {
    const x = norm(input).replace(/ /g, ''); if (!x) return { ok: false };
    for (const a of answers) { const y = norm(a).replace(/ /g, ''); if (x === y || (/^\d+$/.test(y) && x.replace(/(yil|ay|gun|yas\w*|kez|kisi)$/, '') === y)) return { ok: true }; }
    for (const a of answers) {
      const y = norm(a).replace(/ /g, '');
      if (/^\d+$/.test(y)) continue;
      if (y.length >= 5 && (x.startsWith(y) || y.startsWith(x)) && Math.abs(x.length - y.length) <= 3 && Math.min(x.length, y.length) >= 5) return { ok: true, near: x !== y };
      const d = lev(x, y); if ((y.length >= 5 && d <= 1) || (y.length >= 9 && d <= 2)) return { ok: true, near: true };
    }
    return { ok: false };
  }
  function renderOpen() {
    const g = game, o = g.qs[g.oi];
    if (!o) { setTimeout(finish); return ''; }
    const st = g.ost, c = COURSE[o.d], W = o.w && o.w.length ? o.w : o.p.map(() => 1), tot = W.reduce((a, b) => a + b, 0);
    const got = o.p.reduce((a, _, i) => a + (st.chk[i] ? W[i] : 0), 0);
    let body = `<div class="qmeta"><span class="tag c" style="background:${c.c}">${I(c.i)} ${SHORT[o.d]}</span><span class="tag">${esc(o.t)}</span></div><div class="qtext case">${esc(o.q)}</div>`;
    if (!st.show) body += `<div class="gh" style="margin-top:6px">Cevabın</div><textarea id="oa" class="exam" placeholder="Sınav kâğıdına yazar gibi yaz: tespit, ilgili madde, olaya uygulama, sonuç…">${esc(st.txt != null ? st.txt : (S.openTxt[o.id] || ''))}</textarea><div style="height:100px"></div><div class="bottombar"><div><button class="btn" data-act="reveal">Kontrol et</button></div></div>`;
    else body += (st.txt ? `<div class="gh">Senin cevabın</div><div class="card model exam">${esc(st.txt)}</div>` : '') +
      `<div class="gh">Puan noktaları · ${got}/${tot}</div><div class="group">${o.p.map((p, i) => `<button class="check ${st.chk[i] ? 'on' : ''}" data-act="chk" data-i="${i}"><span class="bx">${I('check')}</span><span>${esc(p)} <b class="pw">${W[i]}p</b>${st.auto && st.auto[i] ? ' <span class="autotag">metninde bulundu</span>' : ''}</span></button>`).join('')}</div>
      <div class="gf">Uygulama, yazdığın metinde anahtar kavramları arayıp bazı noktaları önceden işaretledi. Son kontrol sende: dokunarak düzelt.</div>
      <div class="gh">Örnek cevap</div><div class="card model exam">${esc(o.a)}</div>
      <button class="btn gray" data-act="askhoca" style="margin-top:14px">${I('share')} Hocaya sor: cevabımı kopyala</button>
      <div class="gf">Kopyaladığın metni sohbete yapıştır; cevabını bir hoca gibi puanlayıp eksiklerini söylerim.</div>
      <div style="height:100px"></div><div class="bottombar"><div><button class="btn" data-act="opennext">Puanla ve devam et · ${pct(got, tot)} puan</button></div></div>`;
    return gtop(pct(g.oi, g.qs.length), `<div class="st">${g.oi + 1}/${g.qs.length}</div>`) + body;
  }
  function hocaText(o, txt) {
    return `Aşağıdaki 1. sınıf hukuk sınavı sorusuna verdiğim cevabı bir hoca gibi 100 üzerinden puanla. Eksiklerimi, hatalarımı ve kanun maddelerini madde madde göster.\n\nDERS: ${COURSE[o.d].name} · ${o.t}\n\nSORU:\n${o.q}\n\nBENİM CEVABIM:\n${txt || '(boş)'}\n\nPUAN NOKTALARI:\n${o.p.map((p, i) => '- ' + p + ' (' + ((o.w && o.w[i]) || 1) + 'p)').join('\n')}\n\nÖRNEK CEVAP:\n${o.a}`;
  }
  async function copyText(t, okMsg) {
    try { await navigator.clipboard.writeText(t); toast('check', 'var(--green)', okMsg); }
    catch (e) { sheet(`<h3>Kopyala</h3><div class="sub2" style="margin-bottom:10px">Metni seçip kopyala.</div><textarea readonly style="min-height:200px">${esc(t)}</textarea><button class="btn" data-x style="margin-top:12px">Tamam</button>`); }
  }

  /* ---------- arayüz parçaları ---------- */
  function flyXP(n) {
    if (!n) return;
    requestAnimationFrame(() => {
      const o = $app.querySelector('.verdict.ok') || $app.querySelector('.opt.ok.pk') || $app.querySelector('.tfbtns .btn.on'); if (!o) return;
      const f = document.createElement('span'); f.className = 'xpfly'; f.textContent = '+' + n + ' XP';
      o.appendChild(f); setTimeout(() => f.remove(), 1300);
    });
  }
  let toastEl = null, toastT = 0;
  function toast(icon, color, msg) {
    if (toastEl) toastEl.remove();
    const el = toastEl = document.createElement('div'); el.className = 'toast';
    el.innerHTML = sq(icon, color) + esc(msg); document.body.appendChild(el);
    clearTimeout(toastT);
    toastT = setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 2300);
  }
  function alertBox(title, msg, okText, onOk, destructive) {
    const m = document.createElement('div'); m.className = 'scrim';
    m.innerHTML = `<div class="alert"><div class="ab"><h4>${title}</h4><p>${msg}</p></div><div class="aa"><button data-m="0">Vazgeç</button><button data-m="1" class="${destructive ? 'destr' : ''}">${okText}</button></div></div>`;
    m.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-m]'); if (e.target === m || b) { m.remove(); if (b && b.dataset.m === '1') onOk(); } });
    document.body.appendChild(m);
  }
  function sheet(html) {
    const m = document.createElement('div'); m.className = 'scrim sheetwrap';
    m.innerHTML = `<div class="isheet"><div class="grab"></div>${html}</div>`; sfx('whoosh');
    const close = () => { m.classList.add('out'); setTimeout(() => m.remove(), 250); };
    m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-x]')) { const act = e.target.closest('[data-act]'); if (!act) e.stopPropagation(); close(); } else if (e.target.closest('[data-act]')) close(); });
    document.body.appendChild(m);
  }
  function confetti() {
    const cv = document.createElement('canvas'); cv.className = 'confetti'; document.body.appendChild(cv);
    const dpr = window.devicePixelRatio || 1, W = innerWidth, H = innerHeight; cv.width = W * dpr; cv.height = H * dpr;
    const x = cv.getContext('2d'); x.scale(dpr, dpr);
    const cols = S.settings.style === 'paper' ? ['#6e1423', '#8e2433', '#b08d57', '#d6b77a', '#f3e6c9', '#4a0e18', '#c9a46a'] : ['#007aff', '#34c759', '#ff9500', '#ff2d55', '#af52de', '#ffcc00'];
    const ps = Array.from({ length: 140 }, () => ({ x: W / 2 + (Math.random() - .5) * 80, y: H * .35, vx: (Math.random() - .5) * 13, vy: -Math.random() * 13 - 5, r: Math.random() * 6 + 4, c: pick(cols), a: Math.random() * 6, va: (Math.random() - .5) * .3 }));
    let f = 0;
    (function loop() {
      x.clearRect(0, 0, W, H);
      ps.forEach(p => { p.vy = Math.min(p.vy + .3, 4.2); p.vx *= .982; p.x += p.vx + Math.sin((f + p.a * 20) / 9) * .9; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.scale(1, Math.cos(f / 6 + p.a)); x.fillStyle = p.c; x.globalAlpha = Math.max(0, 1 - f / 190); x.fillRect(-p.r / 2, -p.r / 3, p.r, p.r * .66); x.restore(); });
      if (++f < 190) requestAnimationFrame(loop); else cv.remove();
    })();
  }

  /* ---------- açılış + tanıtım ---------- */
  function splash(done) {
    const s = document.createElement('div'); s.className = 'splash';
    s.innerHTML = '<div class="sp-in"><img src="icons/logo.png" alt="Mekteb-i Hukuk"><div class="sp-word">Mekteb-i Hukuk</div><div class="sp-tag">Hukuk vize defteri</div></div>'; document.body.appendChild(s);
    setTimeout(() => { s.classList.add('out'); done && done(); setTimeout(() => s.remove(), 500); }, 950);
  }
  function onboarding() {
    const o = document.createElement('div'); o.className = 'ob';
    const mock = (x, y, r, z, g) => `<div class="mock" style="transform:translate(calc(-50% + ${x}px),${y}px) rotate(${r}deg);z-index:${z}"><div class="l" style="width:40%"></div><div class="l" style="width:85%;height:12px;background:var(--label3)"></div><div class="o ${g === 0 ? 'g' : ''}"><i></i></div><div class="o ${g === 1 ? 'g' : ''}"><i></i></div><div class="o"><i></i></div></div>`;
    o.innerHTML = `<button class="skip" data-ob="skip">Atla</button><div class="pages">
      <section class="pg"><div class="wordmark"><img class="appicon" src="icons/logo.png" alt=""></div><h1>Mekteb-i Hukuk'a<br>hoş geldin</h1><p class="lead">Vize notların artık bir test kitabı. Çöz, her şıkkın açıklamasını oku, konuları gerçekten öğren.</p>${standalone() ? '' : '<button class="btn plain" data-ob="install" style="margin-top:14px">Uygulamayı telefona yükle</button>'}</section>
      <section class="pg"><h1 style="margin-top:0">Sınav gibi<br>çalış</h1><div class="flist">
        <div class="fi">${sq('doc', 'var(--blue)')}<div><b>Profesyonel testler</b><span>Öğrenme ya da sınav modu, soru haritası, işaretleme ve süre.</span></div></div>
        <div class="fi">${sq('bulb', 'var(--orange)')}<div><b>Şık şık çözüm</b><span>Her şıkkın neden doğru ya da yanlış olduğu ve sınav ipucu.</span></div></div>
        <div class="fi">${sq('scale', 'var(--indigo)')}<div><b>Olay soruları</b><span>Pratik çalışmalardaki olaylarla hukukçu gibi düşün.</span></div></div>
        <div class="fi">${sq('chart', 'var(--green)')}<div><b>Konu analizi</b><span>Hangi konuda zayıfsın, tek bakışta gör.</span></div></div>
      </div></section>
      <section class="pg"><div class="stack3">${mock(-46, 26, -8, 1, -1)}${mock(46, 22, 7, 2, -1)}${mock(0, 0, 0, 3, 1)}</div><h1>Yanlışların<br>geri gelir</h1><p class="lead">Yanlış yaptığın her soru tekrar listene düşer; tek dokunuşla yanlışlarından yeni bir test oluşturursun.</p></section>
      <section class="pg"><div class="wordmark">${sq('target', 'var(--green)', 'lg')}</div><h1 style="margin-top:18px">Seni tanıyalım</h1><p class="lead">Adını ve günlük hedefini seç. İstediğin zaman Profil'den değiştirebilirsin.</p>
        <div class="lbl">Adın</div><div class="field"><input id="obn" placeholder="Örn. Elif" maxlength="30" autocomplete="given-name" enterkeyhint="done" value="${esc(S.name)}"></div>
        <div class="lbl">Günde kaç soru?</div><div class="seg">${[[10, 'Rahat · 10'], [20, 'Normal · 20'], [40, 'Yoğun · 40']].map(([k, n]) => `<button data-g="${k}" class="${S.goal === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      </section></div>
      <div class="foot"><div class="dots">${[0, 1, 2, 3].map(k => `<i class="${k === 0 ? 'on' : ''}"></i>`).join('')}</div><button class="btn" data-ob="next">Devam</button></div>`;
    document.body.appendChild(o);
    const pages = o.querySelector('.pages'), dots = o.querySelectorAll('.dots i'), btn = o.querySelector('[data-ob=next]'), skip = o.querySelector('.skip');
    const idx = () => Math.round(pages.scrollLeft / pages.clientWidth);
    const upd = () => { const k = idx(); dots.forEach((d, j) => d.classList.toggle('on', j === k)); btn.textContent = k === 3 ? 'Başlayalım' : 'Devam'; skip.style.opacity = k === 3 ? 0 : 1; skip.style.pointerEvents = k === 3 ? 'none' : ''; };
    pages.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
    const goTo = k => pages.scrollTo({ left: k * pages.clientWidth, behavior: 'smooth' });
    o.addEventListener('click', e => {
      e.stopPropagation();
      const g = e.target.closest('[data-g]');
      if (g) { S.goal = +g.dataset.g; o.querySelectorAll('[data-g]').forEach(b => b.classList.toggle('on', b === g)); haptic(8); return; }
      const b = e.target.closest('[data-ob]'); if (!b) return;
      haptic(8);
      if (b.dataset.ob === 'skip') return goTo(3);
      if (b.dataset.ob === 'install') return installSheet(b);
      const k = idx(); if (k < 3) return goTo(k + 1);
      S.name = (o.querySelector('#obn').value || '').trim().slice(0, 30); S.onboarded = true; save();
      o.style.transition = 'opacity .35s,transform .45s var(--ease)'; o.style.opacity = 0; o.style.transform = 'scale(1.04)';
      setTimeout(() => { o.remove(); lastDepth = 0; if (!(location.hash || '').startsWith('#/duel')) location.hash = '#/'; render(); if (S.name) toast('sparkle', 'var(--blue)', 'Hoş geldin, ' + firstName() + '!'); }, 380);
    });
    o.querySelector('#obn').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
  }

  /* ---------- olaylar ---------- */
  document.addEventListener('change', e => {
    const d = e.target.closest('[data-exam]');
    if (d) { if (d.value) S.exams[d.dataset.exam] = d.value; else delete S.exams[d.dataset.exam]; save(); toast('calendar', 'var(--blue)', 'Vize tarihi kaydedildi'); }
  });
  document.addEventListener('input', e => {
    if (e.target.id === 'tlr' && game && game.mode === 'lesson') tlInput(+e.target.value);
    if (game && game.mode === 'lesson' && (e.target.classList.contains('dhin') || e.target.classList.contains('dhr') || e.target.classList.contains('mkr'))) {
      const st = game.st[game.si]; if (!st) return;
      if (e.target.classList.contains('mkr')) { st[e.target.dataset.k] = +e.target.value; const o = document.getElementById('mkout'); if (o) o.innerHTML = mkOut(st); const l = document.getElementById('mk' + e.target.dataset.k); if (l) l.textContent = (+e.target.value > 0 ? '+' : '') + e.target.value; sfx('tick', true, false); if (!st.done) { st.done = true; const nb = document.querySelector('[data-act=lnext]'); if (nb) nb.disabled = false; } return; }
      if (e.target.classList.contains('dhin')) st.v[+e.target.dataset.i] = Math.max(0, parseInt(String(e.target.value).replace(/\D/g, '')) || 0);
      else { st[e.target.dataset.k] = +e.target.value; sfx('tick', true, false); }
      dhUpdate();
    }
  });
  const NOTAP = new Set(['tpick', 'pick', 'tf', 'toggle', 'lpick', 'lsel', 'lbin', 'ltree', 'lcheck', 'fbw', 'fbcheck', 'chk']);
  document.addEventListener('click', e => {
    const goEl = e.target.closest('[data-go]');
    if (goEl) { haptic(6); sfx('tap'); go(goEl.dataset.go); return; }
    const el = e.target.closest('[data-act]'); if (!el) return;
    const a = el.dataset.act, g = game, tp = S.testPref;
    if (!NOTAP.has(a)) sfx('tap');
    const refreshSetup = () => { const v = $app.querySelector('.view'); const y = scrollY; const cx = [...document.querySelectorAll('.chips')].map(c => c.scrollLeft); v.className = 'view none'; v.innerHTML = renderTestSetup(); document.querySelectorAll('.chips').forEach((c, i) => c.scrollLeft = cx[i] || 0); scrollTo(0, y); onScroll(); haptic(6); };
    switch (a) {
      /* test kurulumu */
      case 'quicktest': startTest(); break;
      case 'qotd': case 'qotdrev': { const q = qotdItem(); if (q) startTest({ ids: [q.id], keep: true, cid: '', n: 1, mode: 'learn', qotd: true }); break; }
      case 'newduel': startDuel(Math.floor(Math.random() * 2147483647), null); break;
      case 'acceptduel': startDuel(+el.dataset.seed, { name: el.dataset.nm, score: el.dataset.sc }); break;
      case 'shareduel': shareDuel(g); break;
      case 'note': noteSheet(el.dataset.id); break;
      case 'savenote': { const v = (document.getElementById('notetx') || {}).value || ''; if (v.trim()) S.notes[el.dataset.id] = v.trim().slice(0, 1000); else delete S.notes[el.dataset.id]; save(); toast('pencil', 'var(--purple)', v.trim() ? 'Not kaydedildi' : 'Not silindi'); setTimeout(() => { if (game && game.mode === 'test') repaint(true); }, 260); break; }
      case 'notetest': { const ids = Object.keys(S.notes).filter(id => ITEMS[id] && S.notes[id]); if (ids.length) startTest({ ids, cid: '', n: ids.length, mode: 'learn' }); break; }
      case 'coursetest': S.testPref = Object.assign(tp, { cid: el.dataset.c, t: '', mode: el.dataset.mode, n: el.dataset.mode === 'exam' ? 20 : tp.n, pick: 'smart' }); save(); go('#/test'); break;
      case 'topictest': game = null; startTest({ cid: el.dataset.c, t: el.dataset.t, n: 10, mode: 'learn', pick: 'smart' }); break;
      case 'topictf': game = null; startGame('tf', el.dataset.c, el.dataset.t); break;
      case 'topicfb': game = null; startGame('fb', el.dataset.c, el.dataset.t); break;
      case 'ctab': go('#/c/' + el.dataset.c + '/' + el.dataset.k); break;
      case 'lesson': startGame('lesson', null, null, el.dataset.id); break;
      case 'openunit': startGame('open', el.dataset.c, el.dataset.u); break;
      case 'srs': { const ids = dueIds(el.dataset.c || null); if (!ids.length) { toast('check', 'var(--green)', 'Bugün tekrar edecek soru kalmadı'); break; } startGame('mix', el.dataset.c || '', null, ids); break; }
      case 'dhm': if (g && g.mode === 'lesson') { const st = g.st[g.si]; st.m = el.dataset.k; el.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === el)); sfx('select'); dhUpdate(); } break;
      case 'lpick': case 'lsel': case 'lord': case 'lbin': case 'ltree': case 'lcheck': case 'lnext': case 'lprev': if (g && g.mode === 'lesson') lessonAct(a, el); break;
      case 'fbw': if (!g || g.answered) return; { const it = g.items[g.i]; g.typed = el.dataset.w; g.bankOn = true; const r = fbCheck(g.typed, it.q.a); g.near = false; answer(r.ok); } break;
      case 'fbcheck': if (!g || g.answered) return; { const inp = document.getElementById('fbin'); const v = inp ? inp.value.trim() : ''; if (!v) { if (inp) { inp.focus(); inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); } return; } const it = g.items[g.i], r = fbCheck(v, it.q.a); g.typed = v; g.near = !!r.near; if (document.activeElement) document.activeElement.blur(); answer(r.ok); } break;
      case 'fbbank': g.bankOn = true; repaint(true); break;
      case 'konuread': { if (!S.konu) S.konu = {}; const id = el.dataset.id; if (S.konu[id]) delete S.konu[id]; else { S.konu[id] = today(); toast('check', 'var(--green)', 'Konu okundu olarak işaretlendi'); } save(); render(); break; }
      case 'report': { const id = el.dataset.id; if (S.reports[id]) delete S.reports[id]; else S.reports[id] = today(); save(); el.classList.toggle('on', !!S.reports[id]); el.innerHTML = I('flag') + (S.reports[id] ? ' Bildirildi' : ' Hata bildir'); toast('flag', 'var(--orange)', S.reports[id] ? 'Soru işaretlendi. Profil > Hata bildirimleri' : 'İşaret kaldırıldı'); break; }
      case 'reports': { const ids = Object.keys(S.reports).filter(id => ITEMS[id]); const t = 'Mekteb-i Hukuk hata bildirimleri:\n\n' + ids.map(id => { const q = ITEMS[id]; return `[${id}] ${COURSE[q.d].name} · ${q.t}\n${q.q || q.s}`; }).join('\n\n'); sheet(`<h3>Hata bildirimleri</h3><div class="sub2" style="margin-bottom:10px">${ids.length} soru işaretli. Listeyi kopyalayıp sohbete yapıştır; inceleyip düzeltirim.</div><textarea readonly style="min-height:180px">${esc(t)}</textarea><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px"><button class="btn gray" data-act="clearreports">Listeyi temizle</button><button class="btn" data-act="copyreports">Kopyala</button></div>`); break; }
      case 'copyreports': { const ids = Object.keys(S.reports).filter(id => ITEMS[id]); copyText('Mekteb-i Hukuk hata bildirimleri:\n\n' + ids.map(id => { const q = ITEMS[id]; return `[${id}] ${COURSE[q.d].name} · ${q.t}\n${q.q || q.s}`; }).join('\n\n'), 'Liste kopyalandı'); break; }
      case 'clearreports': S.reports = {}; save(); render(); break;
      case 'askhoca': { const o = g.qs[g.oi]; copyText(hocaText(o, g.ost.txt), 'Kopyalandı. Sohbete yapıştır.'); break; }
      case 'export': exportBackup(); break;
      case 'import': { const f = document.getElementById('impf'); if (f) f.click(); break; }
      case 'snoozeexp': S.expSnooze = today(); save(); render(); break;
      case 'wrongtest': { const ids = Object.keys(S.wrong).filter(id => ITEMS[id] && (!el.dataset.c || ITEMS[id].d === el.dataset.c)); const mc = ids.filter(id => ITEMS[id].type === 'mcq'); if (mc.length === ids.length && ids.length) { startTest({ ids, cid: el.dataset.c, n: Math.min(40, ids.length), mode: 'learn' }); break; } if (ids.length) startGame('mix', el.dataset.c || '', null, ids); break; }
      case 'retrywrong': if (S.lastTest && S.lastTest.wrongIds.length) startTest({ ids: S.lastTest.wrongIds, cid: S.lastTest.cid, n: S.lastTest.wrongIds.length, mode: 'learn' }); break;
      case 'tpc': tp.cid = el.dataset.k; tp.t = ''; save(); refreshSetup(); break;
      case 'tpt': tp.t = el.dataset.k; save(); refreshSetup(); break;
      case 'tpn': tp.n = +el.dataset.k; save(); refreshSetup(); break;
      case 'tpp': tp.pick = el.dataset.k; save(); refreshSetup(); break;
      case 'bankok': S.bankSeen = D.mcq.length; save(); render(); break;
      case 'newtest': { S.bankSeen = D.mcq.length; save(); const cid = el.dataset.c || null; const ids = shuffle(courseItems(cid).filter(q => !S.perQ[q.id]).map(q => q.id)).slice(0, 20); if (!ids.length) { toast('check', 'var(--green)', 'Görmediğin soru kalmadı'); break; } startTest({ ids, cid, n: ids.length, mode: 'learn' }); break; }
      case 'tpm': tp.mode = el.dataset.k; save(); refreshSetup(); break;
      case 'starttest': startTest(); break;
      case 'back': history.length > 1 ? history.back() : go('#/'); break;
      /* test ekranı */
      case 'tpick': testPick(+el.dataset.o); break;
      case 'tnext': if (g.i < g.items.length - 1) { g.i++; repaint(); scrollTo(0, 0); } break;
      case 'tprev': if (g.i > 0) { g.i--; repaint(); scrollTo(0, 0); } break;
      case 'flagq': g.flags[g.i] = !g.flags[g.i]; haptic(8); repaint(true); break;
      case 'map': mapSheet(); break;
      case 'jump': g.i = +el.dataset.i; repaint(); scrollTo(0, 0); break;
      case 'tfinish': { if (g.done) break; const left = g.items.length - Object.keys(g.ans).length; if (left) alertBox('Test bitirilsin mi?', `${left} soruyu boş bıraktın.`, 'Bitir', testFinish); else testFinish(); break; }
      case 'rev': g.view = 'review'; g.i = +el.dataset.i; repaint(); scrollTo(0, 0); break;
      case 'backres': g.view = 'result'; { const v = $app.querySelector('.view'); v.className = 'view back'; v.innerHTML = renderTestResult(); animateRings(); scrollTo(0, 0); } break;
      case 'retrytest': { const ids = g.items.filter((it, i) => g.ans[i] !== it.q.a).map(it => it.id); const c = g.cid; game = null; lastDepth = 1; startTest({ ids, cid: c, n: ids.length, mode: 'learn' }); break; }
      /* oyunlar */
      case 'start': startGame(el.dataset.mode, el.dataset.c); break;
      case 'pick': if (!g || g.answered) return; g.pick = +el.dataset.o; answer(g.pick === g.items[g.i].q.a); break;
      case 'tf': if (!g || g.answered) return; answer((el.dataset.v === '1') === g.items[g.i].q.v); break;
      case 'next': haptic(6); next(); break;
      case 'quit':
        if (g && !g.done && (g.mode === 'test' ? Object.keys(g.ans).length > 0 : (g.ok + g.bad > 0 || (g.known || 0) > 0))) alertBox(g.mode === 'test' ? 'Testten çıkılsın mı?' : 'Oyundan çıkılsın mı?', g.mode === 'test' && g.tmode === 'exam' ? 'Sınav modundaki cevapların kaydedilmez.' : 'Şimdiye kadar verdiğin cevaplar kaydedildi.', 'Çık', () => { stopTimer(); game = null; go(g.cid ? '#/c/' + g.cid : '#/'); }, true);
        else { stopTimer(); game = null; go(g && g.cid ? '#/c/' + g.cid + '/' + secOf(g) : '#/'); }
        break;
      case 'quitdone': { const c = g && g.cid, sc = g && secOf(g); game = null; go(c ? '#/c/' + c + '/' + sc : '#/'); break; }
      case 'again': { const m = g.mode, c = g.cid, t = g.topic; game = null; lastDepth = 1; startGame(m, c, t); break; }
      case 'reveal': { const ta = document.getElementById('oa'), o = g.qs[g.oi]; const txt = ta ? ta.value.trim() : ''; g.ost.txt = txt; S.openTxt[o.id] = txt; const nt = ' ' + norm(txt) + ' '; g.ost.auto = {}; o.p.forEach((_, i) => { const kw = (o.k && o.k[i]) || []; if (txt && kw.some(k => { const nk = norm(k); return nk && nt.includes(nk.length <= 3 ? ' ' + nk + ' ' : nk); })) { g.ost.chk[i] = true; g.ost.auto[i] = true; } }); g.ost.show = true; save(); sfx('whoosh'); repaint(); scrollTo(0, 0); break; }
      case 'chk': g.ost.chk[+el.dataset.i] = !g.ost.chk[+el.dataset.i]; haptic(6); sfx('select'); repaint(true); break;
      case 'opennext': { const o = g.qs[g.oi], W = o.w && o.w.length ? o.w : o.p.map(() => 1), tot = W.reduce((a, b) => a + b, 0), got = o.p.reduce((a, _, i) => a + (g.ost.chk[i] ? W[i] : 0), 0); S.open[o.id] = pct(got, tot); g.xp += got * 3; S.xp += got * 3; save(); g.oi++; g.ost = { show: false, chk: [] }; if (g.oi >= g.qs.length) { finish(); break; } repaint(); scrollTo(0, 0); break; }
      /* profil */
      case 'toggle': S.settings[el.dataset.k] = !S.settings[el.dataset.k]; save(); el.classList.toggle('on'); haptic(8); sfx('toggle'); break;
      case 'theme': case 'style': case 'fs': S.settings[a] = el.dataset.k; save(); applyTheme(); el.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el)); haptic(6); break;
      case 'fbmode': S.settings.fbBank = el.dataset.k === 'bank'; save(); el.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el)); haptic(6); break;
      case 'goal': S.goal = +el.dataset.k; save(); el.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el)); haptic(6); break;
      case 'savename': { S.name = document.getElementById('nm').value.trim().slice(0, 30); save(); if (document.activeElement) document.activeElement.blur(); render(); toast('check', 'var(--green)', 'Kaydedildi'); break; }
      case 'intro': onboarding(); break;
      case 'reset': alertBox('İlerleme sıfırlansın mı?', 'XP, seri, rozetler ve tekrar listesi silinir. Bu işlem geri alınamaz.', 'Sıfırla', () => { const st = S.settings, nm = S.name, ex = S.exams; S = defaults(); S.settings = st; S.name = nm; S.exams = ex; S.onboarded = true; save(); render(); toast('trash', 'var(--red)', 'İlerleme sıfırlandı'); }, true); break;
      case 'install': installSheet(el.classList.contains('get') ? el : el.querySelector('.get')); break;
      case 'hideinstall': S.hideInstall = 1; save(); render(); break;
    }
  });
  document.addEventListener('keydown', e => {
    if (e.target.id === 'nm' && e.key === 'Enter') { document.querySelector('[data-act=savename]').click(); return; }
    if (!game || location.hash !== '#/play' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
    if (game.mode === 'lesson') { if (e.key === 'Enter' || e.key === 'ArrowRight') { const b = $app.querySelector('[data-act=lnext]:not([disabled])'); if (b) b.click(); } return; }
    const k = '12345abcde'.indexOf(e.key.toLowerCase());
    if (k >= 0) { const b = $app.querySelectorAll('[data-act=pick],[data-act=tpick]')[k % 5]; if (b) { b.click(); return; } }
    if (e.key === 'ArrowRight') { const b = $app.querySelector('[data-act=tnext]'); if (b) b.click(); }
    if (e.key === 'ArrowLeft') { const b = $app.querySelector('[data-act=tprev]'); if (b) b.click(); }
    if (e.key === 'Enter') { const b = $app.querySelector('.sheet .btn, .bottombar .btn:last-child, .navbar2 .btn:last-child'); if (b) { e.preventDefault(); b.click(); } }
  });
  document.addEventListener('keydown', e => {
    if (e.target.id === 'fbin' && e.key === 'Enter') { e.preventDefault(); const b = $app.querySelector('[data-act=fbcheck]'); if (b) b.click(); }
  });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });
  render();
  splash(() => { if (!S.onboarded) onboarding(); });
})();
