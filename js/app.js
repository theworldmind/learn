/* Learn — vize çalışma uygulaması */
(function () {
  'use strict';
  const D = window.LEARN_DATA;
  const $app = document.getElementById('app');
  const $tab = document.getElementById('tabbar');
  const KEY = 'learn.v1';

  /* ---------- ikonlar (SF Symbols tarzı) ---------- */
  const P = {
    house: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
    repeat: 'M20.5 12a8.5 8.5 0 1 1-2.5-6M20.5 3.5V9H15',
    chart: 'M6 20v-7M12 20V4M18 20v-10',
    person: 'M12 12.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5',
    chevR: 'M9 5.5 15.5 12 9 18.5', chevL: 'M15 5.5 8.5 12 15 18.5', x: 'M6.5 6.5l11 11M17.5 6.5l-11 11', check: 'M5 12.5l4.5 4.5L19 7.5',
    play: 'M8 5.5v13l10.5-6.5z', bolt: 'M13 2.5 5 13.5h6.5l-1 8 8-11H12z',
    heart: 'M12 20.5s-7.8-4.7-9.4-9.4C1.4 7.6 3.8 4.3 7.2 4.3c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.4 0 5.8 3.3 4.6 6.8-1.6 4.7-9.4 9.4-9.4 9.4z',
    scale: 'M12 3.5v17M7.5 20.5h9M4.5 7.5h15M4.5 7.5 2 14a2.6 2.6 0 0 0 5 0zM19.5 7.5 17 14a2.6 2.6 0 0 0 5 0z',
    tf: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l2.7 2.7L16 9.8',
    cards: 'M8 3.5h11a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 17V5A1.5 1.5 0 0 1 8 3.5zM3.5 7v12A1.5 1.5 0 0 0 5 20.5h11',
    pencil: 'M4 20h4.5L19.5 9a2.1 2.1 0 0 0-3-3L5.5 17zM14.5 8l2.5 2.5',
    doc: 'M6.5 2.5H14l5 5v13a1 1 0 0 1-1 1H6.5a1 1 0 0 1-1-1v-17a1 1 0 0 1 1-1zM14 2.5v5h5M8.5 13h7M8.5 16.5h5',
    shuffle: 'M16 3.5h4.5V8M4 20 20.5 3.5M20.5 16v4.5H16M14.5 14.5l6 6M4 4l5 5',
    flame: 'M12 21.5c3.9 0 6.5-2.6 6.5-6.4 0-3.6-2.5-5.8-3.6-9.1-1.8 1.6-2.7 3.3-2.8 5.2-.9-.8-1.6-2-1.7-3.7C8 9.2 5.5 11.6 5.5 15.1c0 3.8 2.6 6.4 6.5 6.4z',
    star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z',
    book: 'M12 6.5c-1.8-1.5-4.4-2-7.5-2v13c3.1 0 5.7.5 7.5 2 1.8-1.5 4.4-2 7.5-2v-13c-3.1 0-5.7.5-7.5 2zM12 6.5v13',
    cap: 'M2.5 9 12 4.5 21.5 9 12 13.5zM6.5 11v4.8c0 1.4 2.5 2.7 5.5 2.7s5.5-1.3 5.5-2.7V11M21.5 9v5',
    columns: 'M3 20.5h18M4 9.5h16M12 3 3.5 7.5h17zM6 9.5v8.5M10 9.5v8.5M14 9.5v8.5M18 9.5v8.5',
    laurel: 'M12 20.5c-4-2.5-6.3-6.6-6.3-11.5M12 20.5c4-2.5 6.3-6.6 6.3-11.5M5.7 9C4 8.6 3 7.1 3 5.5c1.7.1 3 1.2 3.4 2.8M18.3 9C20 8.6 21 7.1 21 5.5c-1.7.1-3 1.2-3.4 2.8M6.6 13.2c-1.8.1-3.2-.8-3.9-2.3 1.6-.4 3.2.2 4.1 1.5M17.4 13.2c1.8.1 3.2-.8 3.9-2.3-1.6-.4-3.2.2-4.1 1.5M8.8 16.8c-1.6.6-3.3.1-4.3-1.1 1.4-.8 3.1-.6 4.3.4M15.2 16.8c1.6.6 3.3.1 4.3-1.1-1.4-.8-3.1-.6-4.3.4',
    trend: 'M3 17.5 9 11.5l4 4 7.5-7.5M15 8h5.5v5.5',
    trophy: 'M8 20.5h8M12 16.5v4M7 3.5h10v5.5a5 5 0 0 1-10 0zM7 5.5H4a3 3 0 0 0 3.4 3.5M17 5.5h3a3 3 0 0 1-3.4 3.5',
    target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12 12.5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1z',
    leaf: 'M5 20.5c0-9 5.5-15 15.5-16-1 10.5-7 15.5-15.5 16zM5 20.5l7.5-7.5',
    crown: 'M3.5 8l4.5 4 4-6.5 4 6.5 4.5-4-1.8 10.5H5.3z',
    timer: 'M12 21.5a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9.5v4l2.5 2M9.5 2.5h5',
    speaker: 'M4 9.5v5h3.5l5 4v-13l-5 4zM16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11',
    phone: 'M8 2.5h8a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 20V4A1.5 1.5 0 0 1 8 2.5zM3 9v6M21 9v6',
    moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z',
    trash: 'M4 6.5h16M10 11v6M14 11v6M6 6.5l1 13.5a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13.5M9 6.5V3.5h6v3',
    sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
    hand: 'M9 11V5.5a1.5 1.5 0 0 1 3 0V11M12 10V4a1.5 1.5 0 0 1 3 0v6.5M15 10.5V6a1.5 1.5 0 0 1 3 0v8.5a7 7 0 0 1-7 7c-2.3 0-3.8-.8-5-2.4L3.5 15a1.6 1.6 0 0 1 2.5-2l3 3V8.5a1.5 1.5 0 0 1 3 0',
    list: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
    info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5.5M12 7.5h.01',
  };
  const I = (n, extra) => `<svg class="i${extra ? ' ' + extra : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.info}"/></svg>`;

  /* ---------- ders görünümü ---------- */
  const STYLE = {
    medeni: { c: 'var(--blue)', i: 'scale' },
    giris: { c: 'var(--purple)', i: 'cap' },
    anayasa: { c: 'var(--red)', i: 'columns' },
    roma: { c: 'var(--orange)', i: 'laurel' },
    iktisat: { c: 'var(--green)', i: 'trend' },
  };
  D.courses.forEach(c => Object.assign(c, STYLE[c.id] || { c: 'var(--blue)', i: 'book' }));
  const COURSE = Object.fromEntries(D.courses.map(c => [c.id, c]));
  const SHORT = { medeni: 'Medeni', giris: 'Giriş', anayasa: 'Anayasa', roma: 'Roma', iktisat: 'İktisat' };
  const ITEMS = {};
  D.mcq.forEach(q => ITEMS[q.id] = Object.assign({ type: 'mcq' }, q));
  D.tf.forEach(q => ITEMS[q.id] = Object.assign({ type: 'tf' }, q));

  /* ---------- depolama ---------- */
  const dstr = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => dstr(new Date());
  const defaults = () => ({ name: '', onboarded: false, xp: 0, answered: 0, correct: 0, streak: { last: null, days: 0 }, daily: { date: today(), n: 0 }, goal: 20, perQ: {}, wrong: {}, best: {}, cards: {}, open: {}, badges: [], maxCombo: 0, settings: { sound: true, vib: true, theme: 'auto' } });
  let S;
  try { S = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = defaults(); }
  S.settings = Object.assign(defaults().settings, S.settings || {});
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  if (S.daily.date !== today()) { S.daily = { date: today(), n: 0 }; save(); }

  /* ---------- tema ---------- */
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  function applyTheme() {
    const t = S.settings.theme === 'auto' ? (mq.matches ? 'dark' : 'light') : S.settings.theme;
    document.documentElement.setAttribute('data-theme', t);
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#000000' : '#f2f2f7';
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

  function ring(p, size, stroke, grad, inner) {
    const r = 50 - stroke / 2 - 1, C = 2 * Math.PI * r, id = 'g' + Math.random().toString(36).slice(2, 7);
    const off = C * (1 - Math.min(1, p / 100));
    return `<div class="ringwrap" style="width:${size}px;height:${size}px"><svg viewBox="0 0 100 100"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${grad[0]}"/><stop offset="1" stop-color="${grad[1]}"/></linearGradient></defs>
      <circle class="ring-track" cx="50" cy="50" r="${r}" stroke-width="${stroke}"/>
      <circle class="ring-val" cx="50" cy="50" r="${r}" stroke-width="${stroke}" stroke="url(#${id})" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-off="${off}"/></svg><div class="rv">${inner}</div></div>`;
  }
  function animateRings() { requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('.ring-val[data-off]').forEach(c => { c.style.strokeDashoffset = c.dataset.off; }))); }

  /* ses + dokunsal */
  let actx;
  function haptic(n) { if (S.settings.vib && navigator.vibrate) try { navigator.vibrate(n); } catch (e) { } }
  function beep(ok) {
    haptic(ok ? 12 : [30, 50, 30]);
    if (!S.settings.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime, g = actx.createGain(); g.connect(actx.destination);
      (ok ? [880, 1318.5] : [311, 233]).forEach((f, i) => { const o = actx.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(g); o.start(t + i * .08); o.stop(t + i * .08 + .18); });
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(ok ? .12 : .09, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .32);
    } catch (e) { }
  }

  /* ---------- ilerleme ---------- */
  function record(id, ok, xpGain) {
    const p = S.perQ[id] || (S.perQ[id] = { s: 0, n: 0, c: 0 });
    p.n++; if (ok) { p.c++; p.s++; } else p.s = 0;
    S.answered++; if (ok) S.correct++;
    if (!ok) S.wrong[id] = 0;
    else if (id in S.wrong) { S.wrong[id]++; if (S.wrong[id] >= 2) delete S.wrong[id]; }
    if (ok) S.xp += xpGain || 10;
    if (S.daily.date !== today()) S.daily = { date: today(), n: 0 };
    const before = S.daily.n; S.daily.n++;
    if (before < S.goal && S.daily.n >= S.goal) setTimeout(() => { toast('target', 'var(--green)', 'Günlük hedef tamam!'); confetti(); }, 400);
    const t = today();
    if (S.streak.last !== t) { const y = new Date(); y.setDate(y.getDate() - 1); S.streak.days = S.streak.last === dstr(y) ? S.streak.days + 1 : 1; S.streak.last = t; }
    checkBadges(); save();
  }
  const courseItems = cid => D.mcq.filter(q => !cid || q.d === cid);
  function mastery(list) { if (!list.length) return 0; let m = 0; list.forEach(q => { const p = S.perQ[q.id]; if (p && p.s >= 1) m++; }); return pct(m, list.length); }
  function pickWeighted(pool, n) {
    return pool.map(q => { const p = S.perQ[q.id]; const k = !p ? 3 : p.s === 0 ? 4 : p.s === 1 ? 1.5 : .6; return { q, k: Math.random() * k }; }).sort((a, b) => b.k - a.k).slice(0, n).map(x => x.q);
  }

  /* ---------- rozetler ---------- */
  const BADGES = [
    { id: 'first', i: 'leaf', c: 'var(--green)', n: 'İlk adım', t: () => S.answered >= 1 },
    { id: 'c100', i: 'check', c: 'var(--blue)', n: '100 doğru', t: () => S.correct >= 100 },
    { id: 'c500', i: 'columns', c: 'var(--indigo)', n: '500 doğru', t: () => S.correct >= 500 },
    { id: 's3', i: 'flame', c: 'var(--orange)', n: '3 gün seri', t: () => S.streak.days >= 3 },
    { id: 's7', i: 'bolt', c: 'var(--yellow)', n: '7 gün seri', t: () => S.streak.days >= 7 },
    { id: 'combo10', i: 'target', c: 'var(--pink)', n: '10\'lu kombo', t: () => S.maxCombo >= 10 },
    { id: 'perfect', i: 'trophy', c: 'var(--yellow)', n: 'Kusursuz tur', t: () => !!S.perfect },
    { id: 'all', i: 'sparkle', c: 'var(--teal)', n: 'Tüm dersler', t: () => D.courses.every(c => D.mcq.some(q => q.d === c.id && S.perQ[q.id])) },
    { id: 'blitz15', i: 'timer', c: 'var(--orange)', n: 'Blitz 15+', t: () => Object.values(S.best).some(v => v >= 15) },
    { id: 'lvl5', i: 'cap', c: 'var(--purple)', n: 'Seviye 5', t: () => level(S.xp).l >= 5 },
    { id: 'cards', i: 'cards', c: 'var(--teal)', n: '50 kart', t: () => Object.keys(S.cards).length >= 50 },
    { id: 'master', i: 'crown', c: 'var(--yellow)', n: 'Ders ustası', t: () => D.courses.some(c => mastery(courseItems(c.id)) >= 80) },
  ];
  let newBadge = null;
  function checkBadges() { BADGES.forEach(b => { if (!S.badges.includes(b.id) && b.t()) { S.badges.push(b.id); newBadge = b; } }); }
  function flushBadge(delay) { if (newBadge) { const b = newBadge; newBadge = null; setTimeout(() => toast(b.i, b.c, 'Yeni rozet: ' + b.n), delay); } }

  /* ---------- yönlendirme ---------- */
  let game = null, lastDepth = 0, lastTab = 'home';
  const depthOf = h => h === '#/play' ? 2 : h.startsWith('#/c/') ? 1 : 0;
  function go(h) { if (location.hash === h || (!location.hash && h === '#/')) render(); else location.hash = h; }
  window.addEventListener('hashchange', () => { if (game && location.hash !== '#/play') { stopTimer(); game = null; } render(); });

  function render() {
    const h = location.hash || '#/';
    const parts = h.slice(2).split('/');
    const depth = depthOf(h);
    let anim = depth > lastDepth ? '' : depth < lastDepth ? 'back' : 'fade';
    let tab = 'home', html;
    if (h === '#/play') {
      if (!game) { go('#/'); return; }
      $tab.classList.add('hide'); html = renderGame(); tab = null;
    } else {
      $tab.classList.remove('hide');
      if (parts[0] === 'c' && COURSE[parts[1]]) html = renderCourse(parts[1]);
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

  /* ---------- kurulum ---------- */
  let installEvt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if ((location.hash || '#/') === '#/') render(); });
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const UA = navigator.userAgent;
  const isIOS = /iphone|ipad|ipod/i.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /android/i.test(UA);
  const isSamsung = /SamsungBrowser/i.test(UA);
  const iosNotSafari = isIOS && /CriOS|FxiOS|EdgiOS|OPiOS|Instagram|FBAN|FBAV|Line\//i.test(UA);
  const inApp = /Instagram|FBAN|FBAV|Line\/|WhatsApp|Twitter|TikTok|Snapchat/i.test(UA);
  window.addEventListener('appinstalled', () => { installEvt = null; S.installed = 1; save(); toast('check', 'var(--green)', 'Learn ana ekrana eklendi'); });
  let evtWaiters = [];
  window.addEventListener('beforeinstallprompt', () => { evtWaiters.forEach(f => f()); evtWaiters = []; });
  function nativeInstall() {
    const e = installEvt; installEvt = null;
    e.prompt();
    e.userChoice.then(r => { if (r && r.outcome === 'accepted') { S.installed = 1; save(); } render(); }).catch(() => render());
  }
  function installSheet(btn) {
    if (installEvt) return nativeInstall();
    if (!isIOS && !inApp) {
      // Android/masaüstü: tarayıcının yükleme izni birkaç saniye içinde gelebilir, bekle ve direkt yükle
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
    const shareIc = '<span class="kbd"><svg class="i" viewBox="0 0 24 24"><path d="M12 15V3.5M8 7.5l4-4 4 4M5.5 11.5v8a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-8"/></svg></span>';
    const dots = '<span class="kbd">⋮</span>';
    let title, steps;
    if (inApp) { title = 'Önce tarayıcıda aç'; steps = step(1, 'Bu sayfayı bir uygulamanın içinden açtın. Sağ üstteki menüden <b>Tarayıcıda aç</b>\'ı seç.') + step(2, isIOS ? '<b>Safari</b>\'de açıldıktan sonra Paylaş ' + shareIc + ' → <b>Ana Ekrana Ekle</b>.' : '<b>Chrome</b>\'da açıldıktan sonra ' + dots + ' → <b>Uygulamayı yükle</b>.'); }
    else if (isIOS) { title = 'iPhone\'a yükle'; steps = (iosNotSafari ? step('!', 'En sorunsuz kurulum için sayfayı <b>Safari</b>\'de aç.') : '') + step(1, 'Alttaki (veya üstteki) <b>Paylaş</b> düğmesine dokun ' + shareIc) + step(2, 'Listeyi aşağı kaydır ve <b>Ana Ekrana Ekle</b>\'yi seç.') + step(3, 'Sağ üstte <b>Ekle</b>\'ye dokun. Learn ikonu ana ekranında belirir.'); }
    else if (isSamsung) { title = 'Telefona yükle'; steps = step(1, 'Alttaki menü ' + '<span class="kbd">≡</span>' + ' düğmesine dokun.') + step(2, '<b>Sayfayı ekle</b> → <b>Ana ekran</b>\'ı seç.') + step(3, 'Learn ikonu ana ekranında belirir.'); }
    else if (isAndroid) { title = 'Telefona yükle'; steps = step(1, 'Sağ üstteki ' + dots + ' menüsüne dokun.') + step(2, '<b>Uygulamayı yükle</b> ya da <b>Ana ekrana ekle</b>\'yi seç.') + step(3, '<b>Yükle</b>\'ye dokun. Learn uygulama çekmecende ve ana ekranında belirir.'); }
    else { title = 'Bilgisayara yükle'; steps = step(1, 'Chrome veya Edge\'de adres çubuğunun sağındaki <b>Yükle</b> simgesine tıkla.') + step(2, 'Telefonda kullanmak için bu sayfayı telefonundan aç: <b>theworldmind.github.io/learn</b>'); }
    const m = document.createElement('div'); m.className = 'scrim sheetwrap';
    m.innerHTML = `<div class="isheet"><div class="grab"></div><div class="ihead"><img src="icons/logo.png" alt=""><div><b>${title}</b><span>Uygulama gibi tam ekran açılır, internetsiz de çalışır. Ücretsiz.</span></div></div>${steps}<button class="btn" data-x>Anladım</button></div>`;
    m.addEventListener('click', e => { e.stopPropagation(); if (e.target === m || e.target.closest('[data-x]')) { m.classList.add('out'); setTimeout(() => m.remove(), 250); } });
    document.body.appendChild(m);
  }

  /* ---------- ekranlar ---------- */
  function renderHome() {
    const lv = level(S.xp), dg = pct(S.daily.n, S.goal);
    const date = new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
    const hour = new Date().getHours();
    const greet = hour < 5 ? 'İyi geceler' : hour < 12 ? 'Günaydın' : hour < 18 ? 'İyi günler' : 'İyi akşamlar';
    let ins = '';
    if (!standalone() && !S.hideInstall) {
      ins = `<div class="card install"><img src="icons/logo.png" alt=""><div class="body"><b>Learn uygulamasını indir</b><span>Ana ekrana ekle, internetsiz çalışsın.</span></div><button class="get" data-act="install">YÜKLE</button><button class="x" data-act="hideinstall" aria-label="Kapat">${I('x')}</button></div>`;
    }
    const wc = Object.keys(S.wrong).length;
    const feat = wc >= 3
      ? { e: 'Akıllı tekrar', h: 'Tekrar zamanı', p: `${wc} soru seni bekliyor. Yanlışları kapat, hâkimiyetin artsın.`, m: 'review', g: 'repeat', b: 'Tekrara başla' }
      : { e: 'Bugünün önerisi', h: 'Karışık quiz', p: 'Bütün derslerden, en çok çalışman gereken 10 soru.', m: 'quiz', g: 'shuffle', b: 'Başla' };
    const courses = D.courses.map(c => {
      const l = courseItems(c.id), m = mastery(l);
      return `<button class="cell ic lgi" data-go="#/c/${c.id}">${sq(c.i, c.c, 'lg')}<div class="body"><div class="t">${esc(c.name)}</div><div class="s">%${m} hâkimiyet · ${l.length} soru</div><div class="pbar"><i style="width:${m}%;background:${c.c}"></i></div></div>${I('chevR', 'chev')}</button>`;
    }).join('');
    const tiles = [['blitz', 'bolt', 'var(--orange)', '60 sn blitz', S.best['blitz:all'] ? 'Rekor ' + S.best['blitz:all'] : 'Süreye karşı'], ['survive', 'heart', 'var(--red)', 'Hayatta kal', '3 canla dayan'], ['case', 'scale', 'var(--indigo)', 'Olay çöz', D.mcq.filter(q => q.c).length + ' pratik olay'], ['cards', 'cards', 'var(--teal)', 'Kartlar', D.cards.length + ' kavram']]
      .map(([m, i, c, t, s]) => `<button class="tile press" data-act="start" data-mode="${m}" data-c="">${sq(i, c, 'lg')}<div><b>${t}</b><span>${s}</span></div></button>`).join('');
    return nav('Bugün', '', `<button class="avatar" data-go="#/profile" aria-label="Profil">${esc(initial())}</button>`) + `
    <div class="rise">
      <div><div class="large">${S.name ? greet + ', ' + esc(firstName()) : 'Bugün'}</div><div class="subhead">${esc(date.charAt(0).toLocaleUpperCase('tr') + date.slice(1))}</div></div>
      ${ins}
      <div class="card hero">
        ${ring(dg, 96, 12, ['#5ac8fa', '#007aff'], `<div><b>${S.daily.n}</b><small>/ ${S.goal}</small></div>`)}
        <div style="flex:1;min-width:0">
          <div style="font-weight:600;font-size:17px">${dg >= 100 ? 'Hedef tamam' : 'Günlük hedef'}</div>
          <div class="tiny" style="font-size:13px">${dg >= 100 ? 'Harika gidiyorsun. Devam etmek serbest.' : `${Math.max(0, S.goal - S.daily.n)} soru daha çöz.`}</div>
          <div class="kv"><div><b style="color:var(--orange)">${S.streak.days}</b>gün seri</div><div><b>${lv.l}</b>seviye</div><div><b>${S.xp}</b>XP</div></div>
        </div>
      </div>
      <div style="margin-top:14px"><button class="feature press" data-act="start" data-mode="${feat.m}" data-c="">${I(feat.g, 'glyph')}<div class="eyebrow">${feat.e}</div><h3>${feat.h}</h3><p>${feat.p}</p><span class="go">${I('play')} ${feat.b}</span></button></div>
      <div><div class="gh big">Dersler</div><div class="group">${courses}</div></div>
      <div><div class="gh big">Hızlı oyunlar</div><div class="hscroll">${tiles}</div></div>
    </div>`;
  }

  function renderCourse(cid, still) {
    const c = COURSE[cid], all = courseItems(cid);
    const topics = [...new Set(all.map(q => q.t))];
    const sel = (S.topicSel && S.topicSel[cid]) || '';
    const tfN = D.tf.filter(q => q.d === cid).length, kN = D.cards.filter(q => q.d === cid).length;
    const caseN = all.filter(q => q.c).length, openN = D.open.filter(q => q.d === cid).length;
    const best = S.best['blitz:' + cid] || 0, m = mastery(all), selN = sel ? all.filter(q => q.t === sel).length : all.length;
    const chips = `<button class="chip ${!sel ? 'on' : ''}" data-act="topic" data-c="${cid}" data-t="">Tüm konular</button>` + topics.map(t => `<button class="chip ${sel === t ? 'on' : ''}" data-act="topic" data-c="${cid}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
    const M = (mode, ic, col, t, d, show = true) => show ? `<button class="cell ic" data-act="start" data-mode="${mode}" data-c="${cid}">${sq(ic, col)}<div class="body"><div class="t">${t}</div><div class="s">${d}</div></div>${I('chevR', 'chev')}</button>` : '';
    const tlist = topics.map(t => { const l = all.filter(q => q.t === t), mm = mastery(l); return `<div class="cell"><div class="body"><div class="t" style="font-size:16px">${esc(t)}</div><div class="s">${l.length} soru</div><div class="pbar"><i style="width:${mm}%;background:${c.c}"></i></div></div><div class="v" style="font-size:15px;font-weight:600;color:${mm >= 80 ? 'var(--green)' : 'var(--label2)'}">%${mm}</div></div>`; }).join('');
    return nav(c.name, `<button class="nbtn" data-go="#/">${I('chevL')}Bugün</button>`) + `
    <div class="${still ? '' : 'rise'}">
      <div style="display:flex;gap:14px;align-items:center;margin:2px 0 16px">${sq(c.i, c.c, 'lg')}<div style="min-width:0"><div class="large" style="font-size:30px">${esc(c.name)}</div><div class="tiny" style="font-size:15px">${all.length} soru · %${m} hâkimiyet</div></div></div>
      <div class="chips">${chips}</div>
      <div><div class="gh"><span>Oyna${sel ? ' · ' + esc(sel) : ''}</span><span>${selN} soru</span></div><div class="group">
        ${M('quiz', 'play', 'var(--blue)', 'Quiz', '10 soru, her cevaptan sonra açıklama')}
        ${M('survive', 'heart', 'var(--red)', 'Hayatta kal', '3 canın var, ne kadar gidebilirsin?')}
        ${M('blitz', 'bolt', 'var(--orange)', '60 saniye blitz', best ? 'Rekorun ' + best : 'Süreye karşı hızlı tur')}
        ${M('case', 'scale', 'var(--indigo)', 'Olay çöz', caseN + ' pratik olay', caseN > 0)}
        ${M('tf', 'tf', 'var(--green)', 'Doğru mu, yanlış mı?', tfN + ' ifade', tfN > 0)}
        ${M('cards', 'cards', 'var(--teal)', 'Bilgi kartları', kN + ' kart', kN > 0)}
        ${M('open', 'pencil', 'var(--purple)', 'Açık uçlu pratik', openN + ' soru · örnek cevap ve puan noktaları', openN > 0)}
        ${M('exam', 'doc', '#8e8e93', 'Deneme sınavı', '20 soru · 20 dakika · sonuç sonda')}
      </div></div>
      <div><div class="gh">Konular</div><div class="group">${tlist}</div></div>
    </div>`;
  }

  function renderReview() {
    const ids = Object.keys(S.wrong).filter(id => ITEMS[id]);
    const head = nav('Tekrar') + '<div class="large">Tekrar</div><div class="subhead">Yanlış yaptığın sorular burada toplanır.</div>';
    if (!ids.length) return head + `<div class="card empty rise">${sq('check', 'var(--green)')}<h3>Her şey yolunda</h3><p>Tekrar listen boş. Yanlış yaptığın sorular buraya gelir; art arda 2 kez doğru cevaplayınca listeden çıkar.</p></div>`;
    const by = {}; ids.forEach(id => { const d = ITEMS[id].d; by[d] = (by[d] || 0) + 1; });
    return head + `<div class="rise">
      <div class="card" style="display:flex;gap:16px;align-items:center">${ring(100, 72, 12, ['#ffb340', '#ff3b30'], `<div><b style="font-size:20px">${ids.length}</b></div>`)}<div style="flex:1;min-width:0"><div style="font-weight:600">${ids.length} soru bekliyor</div><div class="tiny" style="font-size:13px;margin:2px 0 12px">Her biri art arda 2 doğruyla listeden çıkar.</div><button class="btn" style="height:44px;font-size:16px" data-act="start" data-mode="review" data-c="">${I('play')} Hepsini tekrar et</button></div></div>
      <div><div class="gh">Derslere göre</div><div class="group">${D.courses.filter(c => by[c.id]).map(c => `<button class="cell ic" data-act="start" data-mode="review" data-c="${c.id}">${sq(c.i, c.c)}<div class="body"><div class="t">${esc(c.name)}</div></div><div class="v">${by[c.id]}</div>${I('chevR', 'chev')}</button>`).join('')}</div></div>
    </div>`;
  }

  function renderStats() {
    const lv = level(S.xp);
    const rows = D.courses.map(c => {
      const l = courseItems(c.id); let n = 0, k = 0; l.forEach(q => { const p = S.perQ[q.id]; if (p) { n += p.n; k += p.c; } });
      const m = mastery(l);
      return `<div class="cell ic">${sq(c.i, c.c)}<div class="body"><div class="t">${esc(c.name)}</div><div class="s">Doğruluk %${pct(k, n)} · ${n} cevap</div><div class="pbar"><i style="width:${m}%;background:${c.c}"></i></div></div><div class="v" style="font-weight:600;font-size:15px">%${m}</div></div>`;
    }).join('');
    const box = (t, v, col, ic) => `<div class="card" style="padding:14px 16px"><div class="row" style="gap:6px;color:${col};font-size:13px;font-weight:600">${I(ic)} ${t}</div><div style="font-size:28px;font-weight:700;margin-top:6px;letter-spacing:-.02em">${v}</div></div>`;
    return nav('İstatistik') + `<div class="large">İstatistik</div><div class="subhead">Seviye ${lv.l} · sonraki seviyeye ${lv.need - lv.x} XP</div>
    <div class="rise">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">${box('Seri', S.streak.days + ' gün', 'var(--orange)', 'flame')}${box('Toplam XP', S.xp, 'var(--blue)', 'star')}${box('Cevaplanan', S.answered, 'var(--indigo)', 'list')}${box('Doğruluk', '%' + pct(S.correct, S.answered), 'var(--green)', 'target')}</div>
      <div><div class="gh">Ders hâkimiyeti</div><div class="group">${rows}</div><div class="gf">Hâkimiyet, son cevabını doğru verdiğin soruların oranıdır.</div></div>
      <div><div class="gh">Rozetler · ${S.badges.length}/${BADGES.length}</div><div class="group badges">${BADGES.map(b => { const on = S.badges.includes(b.id); return `<div class="bdg ${on ? 'on' : ''}"><div class="m" style="${on ? 'background:' + b.c : ''}">${I(b.i)}</div>${b.n}</div>`; }).join('')}</div></div>
    </div>`;
  }

  function renderProfile() {
    const lv = level(S.xp), th = S.settings.theme;
    const sw = (k, on) => `<button class="switch ${on ? 'on' : ''}" data-act="toggle" data-k="${k}" aria-label="${k}"></button>`;
    const seg = (act, cur, opts) => `<div class="seg" style="width:${opts.length * 54}px">${opts.map(([k, n]) => `<button class="${String(cur) === String(k) ? 'on' : ''}" data-act="${act}" data-k="${k}">${n}</button>`).join('')}</div>`;
    return nav('Profil') + `<div class="large">Profil</div><div style="height:14px"></div>
    <div class="rise">
      <div class="group"><div class="cell" style="padding:14px 16px;gap:16px"><div class="avatar xl">${esc(initial())}</div><div class="body" style="padding:0"><div class="t" style="font-size:22px;font-weight:600">${esc(S.name || 'Öğrenci')}</div><div class="s" style="font-size:15px">Seviye ${lv.l} · ${S.xp} XP</div><div class="lvlbar"><i style="width:${pct(lv.x, lv.need)}%"></i></div></div></div>
        <div class="cell"><div class="body" style="padding:8px 0"><div class="field" style="background:var(--fill2);height:44px"><input id="nm" value="${esc(S.name)}" placeholder="Adın" maxlength="30" enterkeyhint="done" autocomplete="given-name"></div></div><button class="nbtn" data-act="savename" style="font-weight:600">Kaydet</button></div></div>
      <div><div class="gh">Çalışma</div><div class="group">
        <div class="cell ic">${sq('target', 'var(--green)')}<div class="body"><div class="t">Günlük hedef</div></div>${seg('goal', S.goal, [[10, '10'], [20, '20'], [40, '40']])}</div>
      </div></div>
      <div><div class="gh">Uygulama</div><div class="group">
        <div class="cell ic">${sq('speaker', 'var(--pink)')}<div class="body"><div class="t">Ses efektleri</div></div>${sw('sound', S.settings.sound)}</div>
        <div class="cell ic">${sq('phone', 'var(--indigo)')}<div class="body"><div class="t">Titreşim</div></div>${sw('vib', S.settings.vib)}</div>
        <div class="cell ic">${sq('moon', '#5856d6')}<div class="body"><div class="t">Görünüm</div></div>${seg('theme', th, [['auto', 'Oto'], ['light', 'Açık'], ['dark', 'Koyu']])}</div>
      </div><div class="gf">Titreşim yalnızca destekleyen cihazlarda (Android) çalışır.</div></div>
      <div><div class="gh">İçerik</div><div class="group">${D.courses.map(c => { const o = D.open.filter(q => q.d === c.id).length; return `<div class="cell ic">${sq(c.i, c.c)}<div class="body"><div class="t">${esc(c.name)}</div><div class="s">${D.mcq.filter(q => q.d === c.id).length} soru · ${D.tf.filter(q => q.d === c.id).length} D/Y · ${D.cards.filter(q => q.d === c.id).length} kart${o ? ' · ' + o + ' açık uçlu' : ''}</div></div></div>`; }).join('')}</div></div>
      ${standalone() ? '' : `<div><div class="gh">Uygulama olarak kullan</div><div class="group"><button class="cell ic" data-act="install"><img src="icons/logo.png" width="30" height="30" alt="" style="flex:none"><div class="body"><div class="t">Learn'ü telefona yükle</div><div class="s">Ana ekrana ekle, internetsiz çalışsın</div></div><span class="get" style="background:var(--fill);color:var(--blue);font-weight:700;font-size:15px;padding:6px 16px;border-radius:999px">YÜKLE</span></button></div></div>`}
      <div><div class="gh">Diğer</div><div class="group">
        <button class="cell ic" data-act="intro">${sq('sparkle', 'var(--blue)')}<div class="body"><div class="t">Tanıtımı yeniden göster</div></div>${I('chevR', 'chev')}</button>
        <button class="cell ic" data-act="reset">${sq('trash', 'var(--red)')}<div class="body"><div class="t" style="color:var(--red)">İlerlemeyi sıfırla</div></div></button>
      </div><div class="gf">İlerlemen yalnızca bu cihazda saklanır. İçerik sürümü ${D.version}.</div></div>
      <div class="center" style="margin:34px 0 10px"><img src="icons/logo.png" width="48" height="48" alt=""><div style="font-weight:600;margin-top:6px">Learn</div><div class="tiny">Vizelerde başarılar.</div></div>
    </div>`;
  }

  /* ---------- oyunlar ---------- */
  function buildItem(q) {
    if (q.type === 'tf' || q.s) return { kind: 'tf', id: q.id, q };
    const nums = q.o.every(o => /^[\d\-–]/.test(o.trim()));
    return { kind: 'mcq', id: q.id, q, order: nums ? q.o.map((_, i) => i) : shuffle(q.o.map((_, i) => i)) };
  }
  function startGame(mode, cid) {
    const sel = cid && S.topicSel ? S.topicSel[cid] : '';
    const pool = courseItems(cid).filter(q => !sel || q.t === sel);
    const tfPool = D.tf.filter(q => !cid || q.d === cid).map(q => ITEMS[q.id]);
    let items = [];
    const g = { mode, cid, i: 0, ok: 0, bad: 0, combo: 0, best: 0, xp: 0, log: [], answered: false };
    if (mode === 'quiz') items = pickWeighted(pool, 10);
    else if (mode === 'survive') { items = pickWeighted(pool, pool.length); g.lives = 3; }
    else if (mode === 'case') items = shuffle(D.mcq.filter(q => q.c && (!cid || q.d === cid)));
    else if (mode === 'tf') items = shuffle(tfPool).slice(0, 15);
    else if (mode === 'blitz') { items = shuffle(pool.concat(sel ? [] : tfPool)); g.time = 60; }
    else if (mode === 'exam') { items = shuffle(courseItems(cid)).slice(0, 20); g.time = 20 * 60; g.answers = {}; }
    else if (mode === 'review') items = shuffle(Object.keys(S.wrong).filter(id => ITEMS[id] && (!cid || ITEMS[id].d === cid)).map(id => ITEMS[id]));
    else if (mode === 'cards') { g.cards = shuffle(D.cards.filter(k => !cid || k.d === cid)); g.known = 0; g.flip = false; g.total = g.cards.length; }
    else if (mode === 'open') { g.list = D.open.filter(o => !cid || o.d === cid); g.unit = null; }
    if (!['cards', 'open'].includes(mode)) {
      if (!items.length) { toast('info', 'var(--blue)', mode === 'review' ? 'Tekrar listen boş' : 'Bu seçimde soru yok'); return; }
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
      if (el) { el.querySelector('span').textContent = fmt(left); el.classList.toggle('low', left <= (game.mode === 'exam' ? 60 : 10)); }
      if (game.mode === 'blitz') { const p = document.querySelector('.gtop .prog i'); if (p) p.style.width = pct(game.t1 - Date.now(), 60000) + '%'; }
      if (left <= 0) { stopTimer(); finish(); }
    }, 200);
  }
  function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; }
  const MODE = { quiz: 'Quiz', survive: 'Hayatta kal', blitz: 'Blitz', case: 'Olay çöz', tf: 'Doğru / Yanlış', exam: 'Deneme sınavı', review: 'Tekrar', cards: 'Bilgi kartları', open: 'Açık uçlu' };

  const gtop = (progress, right) => `<div class="gtop"><button class="nbtn circle" data-act="quit" aria-label="Kapat">${I('x')}</button><div class="prog"><i style="width:${progress}%"></i></div>${right}</div>`;
  function repaint() { const v = $app.querySelector('.view'); if (v) { v.className = 'view none'; v.innerHTML = renderGame(); animateRings(); } }

  function renderGame() {
    const g = game;
    if (g.done) return renderResult();
    if (g.mode === 'cards') return renderCards();
    if (g.mode === 'open') return renderOpen();
    const it = g.items[g.i];
    if (!it) { setTimeout(finish); return ''; }
    const left = g.t1 ? Math.max(0, Math.ceil((g.t1 - Date.now()) / 1000)) : 0;
    let right, progress;
    if (g.mode === 'blitz') { right = `<div class="st" id="tm">${I('timer')}<span>${fmt(left)}</span></div><div class="st" style="color:var(--blue)">${g.ok}</div>`; progress = pct(g.t1 - Date.now(), 60000); }
    else if (g.mode === 'survive') { right = `<div class="hearts">${[0, 1, 2].map(k => `<span class="${k < g.lives ? '' : 'off'}">${I('heart')}</span>`).join('')}</div><div class="st">${g.ok}</div>`; progress = ((g.ok % 10) + (g.answered && g.lastOk && g.ok % 10 === 0 ? 10 : 0)) * 10; }
    else if (g.mode === 'exam') { right = `<div class="st" id="tm">${I('timer')}<span>${fmt(left)}</span></div>`; progress = pct(Object.keys(g.answers).length, g.items.length); }
    else { right = `<div class="st">${g.i + 1}/${g.items.length}</div>`; progress = pct(g.i + (g.answered ? 1 : 0), g.items.length); }
    const q = it.q, c = COURSE[q.d];
    const meta = `<div class="qmeta"><span class="tag c" style="background:${c.c}">${I(c.i)} ${SHORT[q.d] || c.name}</span>${q.t ? `<span class="tag">${esc(q.t)}</span>` : ''}${g.mode === 'exam' ? `<span class="tag">Soru ${g.i + 1}/${g.items.length}</span>` : ''}</div>`;
    let body;
    if (it.kind === 'tf') {
      const a = g.answered;
      body = `${meta}<div class="tfcard">${esc(q.s)}</div>
      <div class="tfbtns"><button class="btn t ${a && q.v ? 'on' : ''}" data-act="tf" data-v="1" ${a ? 'disabled' : ''}>${I('check')} Doğru</button><button class="btn f ${a && !q.v ? 'on' : ''}" data-act="tf" data-v="0" ${a ? 'disabled' : ''}>${I('x')} Yanlış</button></div>`;
    } else {
      let stem = esc(q.q);
      if (q.c) { const m = q.q.match(/^(.*[.!])\s+([^.!]*\?)$/); if (m) stem = esc(m[1]) + `<span class="ask">${esc(m[2])}</span>`; }
      const examSel = g.mode === 'exam' ? g.answers[g.i] : undefined;
      body = `${meta}<div class="qtext ${q.c ? 'case' : ''}">${stem}</div><div class="opts">` + it.order.map((oi, k) => {
        let cls = '';
        if (g.answered && g.mode !== 'exam') cls = oi === q.a ? 'ok' : oi === g.pick ? 'bad' : 'dim';
        if (g.mode === 'exam' && examSel === oi) cls = 'sel';
        const mark = cls === 'ok' ? I('check') : cls === 'bad' ? I('x') : L[k];
        return `<button class="opt ${cls}" data-act="pick" data-o="${oi}" ${g.answered && g.mode !== 'exam' ? 'disabled' : ''}><span class="k">${mark}</span><span>${esc(q.o[oi])}</span></button>`;
      }).join('') + '</div>';
    }
    let sheet = '';
    if (g.answered && g.mode !== 'exam' && g.mode !== 'blitz') {
      const ok = g.lastOk, ans = it.kind === 'tf' ? (q.v ? 'Doğru' : 'Yanlış') : q.o[q.a];
      const last = g.mode === 'survive' && g.lives <= 0;
      sheet = `<div class="sheet ${ok ? 'ok' : 'bad'}"><div><div class="hd">${sq(ok ? 'check' : 'x', ok ? 'var(--green)' : 'var(--red)')}${ok ? g.praise : 'Yanlış'}${ok && g.combo >= 3 ? `<span class="tag" style="margin-left:auto;background:rgba(255,149,0,.16);color:var(--orange)">${I('flame')} ${g.combo} seri</span>` : ''}</div>
        ${!ok ? `<div class="ans">Doğru cevap: ${esc(ans)}</div>` : ''}${q.e ? `<div class="ex">${esc(q.e)}</div>` : '<div style="height:8px"></div>'}
        <button class="btn ${ok ? 'green' : 'red'}" data-act="next">${last ? 'Sonucu gör' : 'Devam'}</button></div></div>`;
    }
    let foot = '';
    if (g.mode === 'exam') foot = `<div class="bottombar"><div class="row"><button class="btn gray" data-act="prev" style="width:40%" ${g.i === 0 ? 'disabled' : ''}>${I('chevL')} Önceki</button>${g.i < g.items.length - 1 ? `<button class="btn" data-act="next">Sonraki ${I('chevR')}</button>` : '<button class="btn green" data-act="finishexam">Sınavı bitir</button>'}</div></div>`;
    return gtop(progress, right) + body + `<div style="height:${sheet ? 320 : 100}px"></div>` + sheet + foot;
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
    beep(ok); repaint();
    if (g.mode === 'blitz') setTimeout(() => { if (game === g && !g.done) { g.i++; g.answered = false; g.pick = undefined; if (g.i >= g.items.length) g.items = g.items.concat(shuffle(g.items).map(x => buildItem(x.q))); repaint(); } }, ok ? 320 : 850);
    else flushBadge(500);
  }
  function next() {
    const g = game;
    if (g.mode === 'exam') { if (g.i < g.items.length - 1) g.i++; repaint(); window.scrollTo(0, 0); return; }
    if (g.mode === 'survive' && g.lives <= 0) return finish();
    g.i++; g.answered = false; g.pick = undefined;
    if (g.i >= g.items.length) { if (g.mode === 'survive') g.items = g.items.concat(shuffle(g.items.map(x => buildItem(x.q)))); else return finish(); }
    repaint(); window.scrollTo(0, 0);
  }
  function finish() {
    const g = game; if (!g || g.done) return;
    stopTimer();
    if (g.mode === 'exam') g.items.forEach((it, i) => { const ok = g.answers[i] === it.q.a; if (ok) g.ok++; else g.bad++; record(it.id, ok, ok ? 10 : 0); g.xp += ok ? 10 : 0; g.log.push({ id: it.id, ok }); });
    if (g.mode === 'blitz') { const k = 'blitz:' + (g.cid || 'all'); g.prevBest = S.best[k] || 0; if (g.ok > g.prevBest) S.best[k] = g.ok; }
    if ((g.mode === 'quiz' || g.mode === 'exam') && g.bad === 0 && g.ok >= 10) S.perfect = 1;
    checkBadges(); save();
    g.done = true;
    if (location.hash === '#/play') {
      const v = $app.querySelector('.view'); v.className = 'view fade'; v.innerHTML = renderResult();
      window.scrollTo(0, 0); animateRings(); flushBadge(900);
      const total = g.ok + g.bad;
      if ((total >= 5 && pct(g.ok, total) >= 85) || (g.mode === 'blitz' && g.ok > g.prevBest && g.ok >= 5) || (g.mode === 'cards' && g.known >= 10)) setTimeout(confetti, 450);
    }
  }

  function renderResult() {
    const g = game, total = g.ok + g.bad;
    let p = pct(g.ok, total), inner, title, sub;
    if (g.mode === 'cards') { p = pct(g.known, g.total); inner = `<div><b>${g.known}</b><small>/ ${g.total} kart</small></div>`; title = g.known === g.total ? 'Hepsini biliyorsun!' : 'Kartlar bitti'; sub = 'Bilmediğin kartlar tekrar karşına çıktı.'; }
    else if (g.mode === 'open') { const done = (g.qs || []).filter(o => S.open[o.id] != null); p = done.length ? Math.round(done.reduce((a, o) => a + S.open[o.id], 0) / done.length) : 0; inner = `<div><b>%${p}</b><small>puan</small></div>`; title = 'Ünite tamam'; sub = 'Puan getiren noktaları ne kadar yakaladığına göre.'; }
    else if (g.mode === 'blitz') { inner = `<div><b>${g.ok}</b><small>doğru</small></div>`; p = Math.min(100, g.ok * 5); const rec = g.ok > (g.prevBest || 0); title = rec ? 'Yeni rekor!' : 'Süre doldu'; sub = rec ? (g.prevBest ? `Önceki rekorun ${g.prevBest} idi.` : 'İlk rekorun kaydedildi.') : `Rekorun ${g.prevBest}. Bir daha dene!`; }
    else if (g.mode === 'survive') { inner = `<div><b>${g.ok}</b><small>soru</small></div>`; p = Math.min(100, g.ok * 4); title = g.ok >= 15 ? 'Efsane dayanıklılık!' : g.ok >= 7 ? 'Güzel seri!' : 'Canlar bitti'; sub = `En uzun serin ${g.best} doğru.`; }
    else { inner = `<div><b>%${p}</b><small>${g.ok}/${total}</small></div>`; title = p >= 85 ? 'Muhteşem!' : p >= 60 ? 'İyi gidiyorsun' : 'Biraz daha tekrar'; sub = p >= 85 ? 'Bu konuda vizeye hazırsın.' : p >= 60 ? 'Yanlışlarını tekrar edersen tamamdır.' : 'Yanlışlar tekrar listene eklendi.'; }
    const grad = p >= 85 ? ['#5ad97a', '#30b350'] : p >= 60 ? ['#5ac8fa', '#007aff'] : ['#ffb340', '#ff7a00'];
    const wrongs = (g.log || []).filter(x => !x.ok);
    const list = wrongs.length ? `<div class="gh">Yanlışların · ${wrongs.length}</div><div class="group rev">${wrongs.map(x => { const q = ITEMS[x.id]; const ans = q.type === 'tf' ? (q.v ? 'Doğru' : 'Yanlış') : q.o[q.a]; return `<div class="it"><div class="q">${esc(q.q || q.s)}</div><div class="a">${I('check')}<span>${esc(ans)}</span></div>${q.e ? `<div class="e">${esc(q.e)}</div>` : ''}</div>`; }).join('')}</div>` : '';
    const stats = ['cards', 'open'].includes(g.mode) ? '<div style="height:22px"></div>' : `<div class="stats3"><div><b style="color:var(--green)">${g.ok}</b><span>Doğru</span></div><div><b style="color:var(--red)">${g.bad}</b><span>Yanlış</span></div><div><b style="color:var(--blue)">+${g.xp}</b><span>XP</span></div></div>`;
    return `<div class="result rise">
      <div class="tiny" style="font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:.03em">${MODE[g.mode]}${g.cid ? ' · ' + esc(COURSE[g.cid].name) : ''}</div>
      <div>${ring(p, 170, 13, grad, inner)}</div>
      <div><h2>${title}</h2><div class="sub">${sub}</div></div>
      ${stats}
      <div style="display:flex;flex-direction:column;gap:10px"><button class="btn" data-act="again">${I('repeat')} Tekrar oyna</button><button class="btn gray" data-act="quitdone">Bitti</button></div>
      <div style="text-align:left">${list}</div>
    </div>`;
  }

  function renderCards() {
    const g = game, k = g.cards[0];
    if (!k) { setTimeout(finish); return ''; }
    const c = COURSE[k.d], done = g.total - g.cards.length;
    return gtop(pct(done, g.total), `<div class="st" style="color:var(--green)">${I('check')} ${g.known}</div>`) + `
      <div class="qmeta"><span class="tag c" style="background:${c.c}">${I(c.i)} ${SHORT[k.d]}</span><span class="tag">${esc(k.t)}</span></div>
      <div class="flip ${g.flip ? 'on' : ''}" data-act="flip"><div class="in"><div class="f"><span class="lab">Kavram</span>${esc(k.f)}<span class="hint">${I('hand')} Çevirmek için dokun</span></div><div class="b"><span class="lab">Tanım</span>${esc(k.b)}</div></div></div>
      ${g.flip ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><button class="btn gray" style="color:var(--red)" data-act="card" data-v="0">${I('repeat')} Tekrar</button><button class="btn green" data-act="card" data-v="1">${I('check')} Biliyorum</button></div>` : `<button class="btn" data-act="flip">Cevabı göster</button>`}`;
  }

  function renderOpen() {
    const g = game;
    if (!g.unit) {
      const units = [...new Set(g.list.map(o => o.t))];
      return gtop(0, '') + `<div class="large" style="font-size:30px;margin-top:8px">Açık uçlu pratik</div><div class="subhead" style="margin-top:6px;line-height:1.4">Soruyu oku, cevabını yaz ya da kafanda kur. Sonra örnek cevabı aç ve puan getiren noktaları işaretleyerek kendini puanla.</div>
      <div class="group rise">${units.map(u => { const l = g.list.filter(o => o.t === u); const d = l.filter(o => S.open[o.id] != null).length; return `<button class="cell ic" data-act="unit" data-u="${esc(u)}">${sq('pencil', 'var(--purple)')}<div class="body"><div class="t">${esc(u)}</div><div class="s">${l.length} soru · ${d} çözüldü</div></div>${I('chevR', 'chev')}</button>`; }).join('')}</div>`;
    }
    const o = g.qs[g.oi];
    if (!o) { setTimeout(finish); return ''; }
    const st = g.st;
    let body = `<div class="qmeta"><span class="tag c" style="background:var(--green)">${I('trend')} İktisat</span><span class="tag">${esc(o.t)}</span></div><div class="qtext" style="font-size:19px">${esc(o.q)}</div>`;
    if (!st.show) body += `<textarea id="oa" placeholder="Cevabını buraya yaz (isteğe bağlı)…">${esc(st.txt || '')}</textarea><div style="height:100px"></div><div class="bottombar"><div><button class="btn" data-act="reveal">Örnek cevabı göster</button></div></div>`;
    else body += (st.txt ? `<div class="gh">Senin cevabın</div><div class="card model" style="padding:14px 16px">${esc(st.txt)}</div>` : '') +
      `<div class="gh">Örnek cevap</div><div class="card model" style="padding:14px 16px">${esc(o.a)}</div>
      <div class="gh">Cevabında olanları işaretle</div><div class="group">${o.p.map((p, i) => `<button class="check ${st.chk[i] ? 'on' : ''}" data-act="chk" data-i="${i}"><span class="bx">${I('check')}</span><span>${esc(p)}</span></button>`).join('')}</div>
      <div style="height:100px"></div><div class="bottombar"><div><button class="btn" data-act="opennext">Puanla ve devam et · ${st.chk.filter(Boolean).length}/${o.p.length}</button></div></div>`;
    return gtop(pct(g.oi, g.qs.length), `<div class="st">${g.oi + 1}/${g.qs.length}</div>`) + body;
  }

  /* ---------- arayüz parçaları ---------- */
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
  function confetti() {
    const cv = document.createElement('canvas'); cv.className = 'confetti'; document.body.appendChild(cv);
    const dpr = window.devicePixelRatio || 1, W = innerWidth, H = innerHeight; cv.width = W * dpr; cv.height = H * dpr;
    const x = cv.getContext('2d'); x.scale(dpr, dpr);
    const cols = ['#007aff', '#34c759', '#ff9500', '#ff2d55', '#af52de', '#ffcc00', '#5ac8fa'];
    const ps = Array.from({ length: 140 }, () => ({ x: W / 2 + (Math.random() - .5) * 80, y: H * .35, vx: (Math.random() - .5) * 13, vy: -Math.random() * 13 - 5, r: Math.random() * 6 + 4, c: pick(cols), a: Math.random() * 6, va: (Math.random() - .5) * .3 }));
    let f = 0;
    (function loop() {
      x.clearRect(0, 0, W, H);
      ps.forEach(p => { p.vy += .35; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.globalAlpha = Math.max(0, 1 - f / 140); x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); });
      if (++f < 140) requestAnimationFrame(loop); else cv.remove();
    })();
  }

  /* ---------- açılış + tanıtım ---------- */
  function splash(done) {
    const s = document.createElement('div'); s.className = 'splash';
    s.innerHTML = '<img src="icons/logo.png" alt="Learn">'; document.body.appendChild(s);
    setTimeout(() => { s.classList.add('out'); done && done(); setTimeout(() => s.remove(), 500); }, 950);
  }
  function onboarding() {
    const o = document.createElement('div'); o.className = 'ob';
    const mock = (x, y, r, z, g) => `<div class="mock" style="transform:translate(calc(-50% + ${x}px),${y}px) rotate(${r}deg);z-index:${z}"><div class="l" style="width:40%"></div><div class="l" style="width:85%;height:12px;background:var(--label3)"></div><div class="o ${g === 0 ? 'g' : ''}"><i></i></div><div class="o ${g === 1 ? 'g' : ''}"><i></i></div><div class="o"><i></i></div></div>`;
    o.innerHTML = `<button class="skip" data-ob="skip">Atla</button><div class="pages">
      <section class="pg"><div class="wordmark"><img class="appicon" src="icons/logo.png" alt=""></div><h1>Learn'e<br>hoş geldin</h1><p class="lead">Vize notların artık bir oyun. Çalış, yarış, tekrar et ve konuları gerçekten öğren.</p>${standalone() ? '' : '<button class="btn plain" data-ob="install" style="margin-top:14px">Uygulamayı telefona yükle</button>'}</section>
      <section class="pg"><h1 style="margin-top:0">Öğrenmenin<br>dört yolu</h1><div class="flist">
        <div class="fi">${sq('play', 'var(--blue)')}<div><b>Quiz ve deneme sınavı</b><span>Her cevaptan sonra kısa, net bir açıklama.</span></div></div>
        <div class="fi">${sq('scale', 'var(--indigo)')}<div><b>Olay çöz</b><span>Pratik çalışmalardaki olaylarla sınav gibi düşün.</span></div></div>
        <div class="fi">${sq('bolt', 'var(--orange)')}<div><b>Blitz ve hayatta kal</b><span>Süreye ve canlara karşı oyna, rekorunu kır.</span></div></div>
        <div class="fi">${sq('cards', 'var(--teal)')}<div><b>Bilgi kartları</b><span>Latince terimler ve kavramlar cebinde.</span></div></div>
      </div></section>
      <section class="pg"><div class="stack3">${mock(-46, 26, -8, 1, -1)}${mock(46, 22, 7, 2, -1)}${mock(0, 0, 0, 3, 1)}</div><h1>Yanlışların<br>geri gelir</h1><p class="lead">Yanlış yaptığın her soru tekrar listene düşer ve art arda iki kez doğru yapana kadar karşına çıkar.</p></section>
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
      if (b.dataset.ob === 'install') return installSheet();
      const k = idx(); if (k < 3) return goTo(k + 1);
      S.name = (o.querySelector('#obn').value || '').trim().slice(0, 30); S.onboarded = true; save();
      o.style.transition = 'opacity .35s,transform .45s var(--ease)'; o.style.opacity = 0; o.style.transform = 'scale(1.04)';
      setTimeout(() => { o.remove(); lastDepth = 0; location.hash = '#/'; render(); if (S.name) toast('sparkle', 'var(--blue)', 'Hoş geldin, ' + firstName() + '!'); }, 380);
    });
    o.querySelector('#obn').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
  }

  /* ---------- olaylar ---------- */
  document.addEventListener('click', e => {
    const goEl = e.target.closest('[data-go]');
    if (goEl) { haptic(6); go(goEl.dataset.go); return; }
    const el = e.target.closest('[data-act]'); if (!el) return;
    const a = el.dataset.act, g = game;
    switch (a) {
      case 'start': startGame(el.dataset.mode, el.dataset.c); break;
      case 'topic': {
        S.topicSel = S.topicSel || {}; S.topicSel[el.dataset.c] = el.dataset.t; save(); haptic(6);
        const y = scrollY, ch = document.querySelector('.chips'), sx = ch ? ch.scrollLeft : 0;
        const v = $app.querySelector('.view'); v.className = 'view none'; v.innerHTML = renderCourse(el.dataset.c, true);
        const ch2 = document.querySelector('.chips'); if (ch2) ch2.scrollLeft = sx; scrollTo(0, y); onScroll(); break;
      }
      case 'pick':
        if (!g) return;
        if (g.mode === 'exam') { g.answers[g.i] = +el.dataset.o; haptic(8); repaint(); return; }
        if (g.answered) return;
        g.pick = +el.dataset.o; answer(g.pick === g.items[g.i].q.a); break;
      case 'tf': if (!g || g.answered) return; answer((el.dataset.v === '1') === g.items[g.i].q.v); break;
      case 'next': haptic(6); next(); break;
      case 'prev': if (g.i > 0) { g.i--; repaint(); } break;
      case 'finishexam': { const left = g.items.length - Object.keys(g.answers).length; if (left) alertBox('Sınav bitirilsin mi?', `${left} soruyu boş bıraktın.`, 'Bitir', finish); else finish(); break; }
      case 'quit':
        if (g && !g.done && (g.ok + g.bad > 0 || g.mode === 'exam' || (g.known || 0) > 0)) alertBox('Oyundan çıkılsın mı?', 'Şimdiye kadar verdiğin cevaplar kaydedildi.', 'Çık', () => { stopTimer(); game = null; go(g.cid ? '#/c/' + g.cid : '#/'); });
        else { stopTimer(); game = null; go(g && g.cid ? '#/c/' + g.cid : '#/'); }
        break;
      case 'quitdone': { const c = g && g.cid; game = null; go(c ? '#/c/' + c : '#/'); break; }
      case 'again': { const m = g.mode, c = g.cid; game = null; lastDepth = 1; startGame(m, c); break; }
      case 'flip': g.flip = !g.flip; haptic(6); repaint(); break;
      case 'card': {
        const k = g.cards.shift();
        if (el.dataset.v === '1') { g.known++; S.cards[k.id] = (S.cards[k.id] || 0) + 1; S.xp += 3; g.xp += 3; beep(true); }
        else { g.cards.splice(Math.min(g.cards.length, 3), 0, k); beep(false); }
        g.flip = false; checkBadges(); save(); repaint(); flushBadge(300); break;
      }
      case 'unit': g.unit = el.dataset.u; g.qs = g.list.filter(o => o.t === g.unit); g.oi = 0; g.st = { show: false, chk: [] }; repaint(); scrollTo(0, 0); break;
      case 'reveal': { const ta = document.getElementById('oa'); g.st.txt = ta ? ta.value.trim() : ''; g.st.show = true; repaint(); scrollTo(0, 0); break; }
      case 'chk': { g.st.chk[+el.dataset.i] = !g.st.chk[+el.dataset.i]; haptic(6); const y = scrollY; repaint(); scrollTo(0, y); break; }
      case 'opennext': { const o = g.qs[g.oi], n = g.st.chk.filter(Boolean).length; S.open[o.id] = pct(n, o.p.length); g.xp += n * 4; S.xp += n * 4; save(); g.oi++; g.st = { show: false, chk: [] }; repaint(); scrollTo(0, 0); break; }
      case 'toggle': S.settings[el.dataset.k] = !S.settings[el.dataset.k]; save(); el.classList.toggle('on'); haptic(8); break;
      case 'theme': S.settings.theme = el.dataset.k; save(); applyTheme(); el.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el)); break;
      case 'goal': S.goal = +el.dataset.k; save(); el.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el)); haptic(6); break;
      case 'savename': { S.name = document.getElementById('nm').value.trim().slice(0, 30); save(); if (document.activeElement) document.activeElement.blur(); render(); toast('check', 'var(--green)', 'Kaydedildi'); break; }
      case 'intro': onboarding(); break;
      case 'reset': alertBox('İlerleme sıfırlansın mı?', 'XP, seri, rozetler ve tekrar listesi silinir. Bu işlem geri alınamaz.', 'Sıfırla', () => { const st = S.settings, nm = S.name; S = defaults(); S.settings = st; S.name = nm; S.onboarded = true; save(); render(); toast('trash', 'var(--red)', 'İlerleme sıfırlandı'); }, true); break;
      case 'install': installSheet(el.classList.contains('get') ? el : el.querySelector('.get')); break;
      case 'hideinstall': S.hideInstall = 1; save(); render(); break;
    }
  });
  document.addEventListener('keydown', e => {
    if (e.target.id === 'nm' && e.key === 'Enter') { document.querySelector('[data-act=savename]').click(); return; }
    if (!game || location.hash !== '#/play' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
    const g = game;
    if (g.items && g.items[g.i] && !g.answered) {
      const it = g.items[g.i];
      if (it.kind === 'mcq') { const k = '12345abcde'.indexOf(e.key.toLowerCase()); if (k >= 0) { const b = $app.querySelectorAll('.opt')[k % 5]; b && b.click(); } }
      else if (e.key === 'd' || e.key === 'ArrowLeft') $app.querySelector('[data-v="1"]').click(); else if (e.key === 'y' || e.key === 'ArrowRight') $app.querySelector('[data-v="0"]').click();
    }
    if (e.key === 'Enter' || e.key === ' ') { const b = $app.querySelector('.sheet .btn, .bottombar .btn:last-child'); if (b) { e.preventDefault(); b.click(); } }
  });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });
  render();
  splash(() => { if (!S.onboarded) onboarding(); });
})();
