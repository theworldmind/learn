/* learn — vize çalışma oyunu */
(function () {
  'use strict';
  const D = window.LEARN_DATA;
  const $app = document.getElementById('app');
  const $nav = document.getElementById('nav');
  const KEY = 'learn.v1';
  const COURSE = Object.fromEntries(D.courses.map(c => [c.id, c]));
  const ITEMS = {};
  D.mcq.forEach(q => ITEMS[q.id] = Object.assign({ type: 'mcq' }, q));
  D.tf.forEach(q => ITEMS[q.id] = Object.assign({ type: 'tf' }, q));

  /* ---------- storage ---------- */
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const defaults = () => ({ xp: 0, answered: 0, correct: 0, streak: { last: null, days: 0 }, daily: { date: today(), n: 0 }, goal: 20, perQ: {}, wrong: {}, best: {}, cards: {}, open: {}, badges: [], maxCombo: 0, settings: { sound: true, vib: true, theme: 'auto' } });
  let S;
  try { S = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = defaults(); }
  S.settings = Object.assign(defaults().settings, S.settings || {});
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  if (S.daily.date !== today()) { S.daily = { date: today(), n: 0 }; save(); }
  applyTheme();

  /* ---------- helpers ---------- */
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const level = xp => { let l = 1, need = 100, x = xp; while (x >= need) { x -= need; l++; need = Math.round(need * 1.25); } return { l, x, need }; };
  const pct = (a, b) => b ? Math.round(a * 100 / b) : 0;
  const L = 'ABCDE';

  function applyTheme() {
    const t = S.settings.theme;
    if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t);
  }

  /* sound + haptics */
  let actx;
  function beep(ok) {
    if (S.settings.vib && navigator.vibrate) navigator.vibrate(ok ? 18 : [40, 40, 40]);
    if (!S.settings.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
      o.type = ok ? 'sine' : 'triangle';
      o.frequency.setValueAtTime(ok ? 660 : 220, t);
      if (ok) o.frequency.setValueAtTime(880, t + .08);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.18, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + (ok ? .22 : .3));
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + .32);
    } catch (e) { }
  }

  /* ---------- progress ---------- */
  function record(id, ok, xpGain) {
    const p = S.perQ[id] || (S.perQ[id] = { s: 0, n: 0, c: 0 });
    p.n++; if (ok) { p.c++; p.s++; } else p.s = 0;
    S.answered++; if (ok) S.correct++;
    if (!ok) S.wrong[id] = 0;
    else if (id in S.wrong) { S.wrong[id]++; if (S.wrong[id] >= 2) delete S.wrong[id]; }
    if (ok) S.xp += xpGain || 10;
    if (S.daily.date !== today()) S.daily = { date: today(), n: 0 };
    S.daily.n++;
    const t = today();
    if (S.streak.last !== t) {
      const y = new Date(); y.setDate(y.getDate() - 1);
      const ys = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0');
      S.streak.days = S.streak.last === ys ? S.streak.days + 1 : 1; S.streak.last = t;
    }
    checkBadges(); save();
  }
  function courseItems(cid) { return D.mcq.filter(q => !cid || q.d === cid); }
  function mastery(list) {
    if (!list.length) return 0;
    let m = 0; list.forEach(q => { const p = S.perQ[q.id]; if (p && p.s >= 1) m++; });
    return pct(m, list.length);
  }
  function pickWeighted(pool, n) {
    // görülmemiş ve zayıf sorular öne
    const w = pool.map(q => { const p = S.perQ[q.id]; let k = !p ? 3 : p.s === 0 ? 4 : p.s === 1 ? 1.5 : .6; return { q, k: Math.random() * k }; });
    return w.sort((a, b) => b.k - a.k).slice(0, n).map(x => x.q);
  }

  /* ---------- badges ---------- */
  const BADGES = [
    { id: 'first', e: '🌱', n: 'İlk adım', t: () => S.answered >= 1 },
    { id: 'c100', e: '💯', n: '100 doğru', t: () => S.correct >= 100 },
    { id: 'c500', e: '🏛️', n: '500 doğru', t: () => S.correct >= 500 },
    { id: 's3', e: '🔥', n: '3 gün seri', t: () => S.streak.days >= 3 },
    { id: 's7', e: '⚡', n: '7 gün seri', t: () => S.streak.days >= 7 },
    { id: 'combo10', e: '🎯', n: '10\'lu kombo', t: () => S.maxCombo >= 10 },
    { id: 'perfect', e: '🏆', n: 'Kusursuz tur', t: () => !!S.perfect },
    { id: 'all', e: '🧭', n: '5 derse de göz at', t: () => D.courses.every(c => D.mcq.some(q => q.d === c.id && S.perQ[q.id])) },
    { id: 'blitz15', e: '⏱️', n: 'Blitz 15+', t: () => Object.values(S.best).some(v => v >= 15) },
    { id: 'lvl5', e: '🎓', n: 'Seviye 5', t: () => level(S.xp).l >= 5 },
    { id: 'cards', e: '🃏', n: '50 kart', t: () => Object.keys(S.cards).length >= 50 },
    { id: 'master', e: '👑', n: 'Bir dersi %80 bitir', t: () => D.courses.some(c => mastery(courseItems(c.id)) >= 80) },
  ];
  let newBadge = null;
  function checkBadges() {
    BADGES.forEach(b => { if (!S.badges.includes(b.id) && b.t()) { S.badges.push(b.id); newBadge = b; } });
  }

  /* ---------- router ---------- */
  let game = null;
  function go(h) { if (location.hash === h) render(); else location.hash = h; }
  window.addEventListener('hashchange', () => { if (game && location.hash !== '#/play') { stopTimer(); game = null; } render(); });

  function render() {
    const h = location.hash || '#/';
    const parts = h.slice(2).split('/');
    let tab = 'home';
    if (h === '#/play' && game) { $app.innerHTML = renderGame(); $nav.hidden = true; afterGame(); return; }
    if (h === '#/play' && !game) { go('#/'); return; }
    $nav.hidden = false;
    if (parts[0] === 'c' && COURSE[parts[1]]) $app.innerHTML = renderCourse(parts[1]);
    else if (parts[0] === 'review') { tab = 'review'; $app.innerHTML = renderReview(); }
    else if (parts[0] === 'stats') { tab = 'stats'; $app.innerHTML = renderStats(); }
    else if (parts[0] === 'settings') { tab = 'settings'; $app.innerHTML = renderSettings(); }
    else $app.innerHTML = renderHome();
    renderNav(tab);
    window.scrollTo(0, 0);
    if (newBadge) { const b = newBadge; newBadge = null; toast(b.e + ' Yeni rozet: ' + b.n); }
  }
  function renderNav(tab) {
    const wc = Object.keys(S.wrong).length;
    const it = [['home', '#/', '🏠', 'Ana sayfa'], ['review', '#/review', '🔁', 'Tekrar'], ['stats', '#/stats', '📊', 'İstatistik'], ['settings', '#/settings', '⚙️', 'Ayarlar']];
    $nav.innerHTML = '<div>' + it.map(([k, h, i, n]) => `<button data-go="${h}" class="${tab === k ? 'on' : ''}"><span class="i">${i}</span>${n}${k === 'review' && wc ? `<span class="dot">${wc}</span>` : ''}</button>`).join('') + '</div>';
  }

  /* ---------- screens ---------- */
  let installEvt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (!location.hash || location.hash === '#/') render(); });
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);

  function renderHome() {
    const lv = level(S.xp), dg = Math.min(100, pct(S.daily.n, S.goal));
    let ins = '';
    if (!standalone() && !S.hideInstall) {
      if (installEvt) ins = `<div class="install"><div style="flex:1"><b>Telefona yükle</b><span class="small">Uygulama gibi açılır, internetsiz çalışır.</span></div><button class="btn" data-act="install">Yükle</button></div>`;
      else if (isIOS) ins = `<div class="install"><div style="flex:1"><b>Ana ekrana ekle</b><span class="small">Safari'de Paylaş ⬆︎ → "Ana Ekrana Ekle"</span></div><button class="btn" data-act="hideinstall">Tamam</button></div>`;
    }
    const courses = D.courses.map(c => {
      const m = mastery(courseItems(c.id));
      return `<button class="course" data-go="#/c/${c.id}"><div><div class="badge" style="background:${c.color}">${c.short}</div><b>${esc(c.name)}</b></div><div><div class="tiny">%${m} hâkimiyet · ${courseItems(c.id).length} soru</div><div class="bar"><i style="width:${m}%;background:${c.color}"></i></div></div></button>`;
    }).join('');
    const wc = Object.keys(S.wrong).length;
    return `
    <div class="top"><div class="brand" style="flex:1">learn<span>.</span></div><span class="pill">🔥 ${S.streak.days}</span><span class="pill">⭐ ${S.xp}</span></div>
    ${ins}
    <div class="card hero">
      <div class="ring" style="--p:${dg}"><div>${S.daily.n}<small>/ ${S.goal}</small></div></div>
      <div style="flex:1;min-width:0"><b>${dg >= 100 ? 'Günlük hedef tamam! 🎉' : 'Bugünkü hedef'}</b><div class="small muted">${dg >= 100 ? 'Seriyi korudun. Devam etmek serbest.' : `Bugün ${S.goal - S.daily.n > 0 ? S.goal - S.daily.n : 0} soru daha çöz.`}</div>
      <div class="tiny" style="margin-top:8px">Seviye ${lv.l} · ${lv.x}/${lv.need} XP</div><div class="lvl"><i style="width:${pct(lv.x, lv.need)}%"></i></div></div>
    </div>
    <div class="sec">Hızlı başla</div>
    <div class="stack">
      <button class="mode" data-act="start" data-mode="quiz" data-c=""><span class="ic">🎲</span><span><b>Karışık quiz</b><span class="muted">Bütün derslerden 10 soru</span></span></button>
      <button class="mode" data-act="start" data-mode="blitz" data-c=""><span class="ic">⏱️</span><span><b>60 saniye blitz</b><span class="muted">Bütün derslerden, süreye karşı</span></span></button>
      ${wc ? `<button class="mode" data-act="start" data-mode="review" data-c=""><span class="ic">🔁</span><span><b>Yanlışlarını tekrar et</b><span class="muted">${wc} soru seni bekliyor</span></span></button>` : ''}
    </div>
    <div class="sec">Dersler</div>
    <div class="grid2">${courses}</div>
    <p class="tiny center" style="margin-top:24px">Sorular kendi notlarından ve pratik çalışmalardan hazırlandı.</p>`;
  }

  function renderCourse(cid) {
    const c = COURSE[cid];
    const all = courseItems(cid);
    const topics = [...new Set(all.map(q => q.t))];
    const sel = (S.topicSel && S.topicSel[cid]) || '';
    const tfN = D.tf.filter(q => q.d === cid).length, kN = D.cards.filter(q => q.d === cid).length;
    const caseN = all.filter(q => q.c).length, openN = D.open.filter(q => q.d === cid).length;
    const best = S.best['blitz:' + cid] || 0;
    const chips = `<button class="chip ${!sel ? 'on' : ''}" data-act="topic" data-c="${cid}" data-t="">Tüm konular</button>` + topics.map(t => `<button class="chip ${sel === t ? 'on' : ''}" data-act="topic" data-c="${cid}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
    const tlist = topics.map(t => { const l = all.filter(q => q.t === t), m = mastery(l); return `<div class="li"><span>${esc(t)}<div class="tiny">${l.length} soru</div></span><b style="color:${m >= 80 ? 'var(--ok)' : 'var(--ink2)'}">%${m}</b></div>`; }).join('');
    const M = (mode, ic, t, d, show = true) => show ? `<button class="mode" data-act="start" data-mode="${mode}" data-c="${cid}"><span class="ic">${ic}</span><span><b>${t}</b><span class="muted">${d}</span></span></button>` : '';
    return `
    <div class="top"><button class="back" data-go="#/">‹</button><h1>${esc(c.name)}</h1></div>
    <div class="chips">${chips}</div>
    <div class="stack" style="margin-top:6px">
      ${M('quiz', '🎯', 'Quiz', '10 soru, anında açıklama')}
      ${M('survive', '❤️', 'Hayatta kal', '3 canın var, ne kadar gidebilirsin?')}
      ${M('blitz', '⏱️', '60 saniye blitz', best ? `Rekorun: ${best}` : 'Süreye karşı yarış')}
      ${M('case', '⚖️', 'Olay çöz', `${caseN} pratik olay`, caseN > 0)}
      ${M('tf', '✅', 'Doğru mu, yanlış mı?', `${tfN} ifade`, tfN > 0)}
      ${M('cards', '🃏', 'Bilgi kartları', `${kN} kart`, kN > 0)}
      ${M('open', '✍️', 'Açık uçlu pratik', `${openN} soru, örnek cevap ve puan noktaları`, openN > 0)}
      ${M('exam', '📝', 'Deneme sınavı', '20 soru, süreli, sonuç sonda')}
    </div>
    <div class="sec">Konulara göre hâkimiyet</div>
    <div class="card list">${tlist}</div>`;
  }

  function renderReview() {
    const ids = Object.keys(S.wrong).filter(id => ITEMS[id]);
    if (!ids.length) return `<div class="top"><h1>Tekrar</h1></div><div class="card empty"><div class="e">🎉</div><b>Tekrar listen boş</b><p class="small">Yanlış yaptığın sorular burada birikir. Bir soru art arda 2 kez doğru cevaplanınca listeden çıkar.</p></div>`;
    const by = {}; ids.forEach(id => { const d = ITEMS[id].d; by[d] = (by[d] || 0) + 1; });
    return `<div class="top"><h1>Tekrar</h1></div>
    <div class="card"><b>${ids.length} soru tekrar bekliyor</b><p class="small muted" style="margin:4px 0 14px">Yanlış yaptığın sorular. Her biri art arda 2 doğruyla listeden çıkar.</p><button class="btn" data-act="start" data-mode="review" data-c="">Hepsini tekrar et</button></div>
    <div class="sec">Derslere göre</div><div class="stack">${D.courses.filter(c => by[c.id]).map(c => `<button class="mode" data-act="start" data-mode="review" data-c="${c.id}"><span class="ic" style="background:${c.color};color:#fff;font-weight:800;font-size:14px">${c.short}</span><span><b>${esc(c.name)}</b><span class="muted">${by[c.id]} soru</span></span></button>`).join('')}</div>`;
  }

  function renderStats() {
    const lv = level(S.xp);
    const rows = D.courses.map(c => {
      const l = courseItems(c.id); let n = 0, k = 0; l.forEach(q => { const p = S.perQ[q.id]; if (p) { n += p.n; k += p.c; } });
      const m = mastery(l);
      return `<div class="li"><span class="row"><span class="badge" style="width:30px;height:30px;border-radius:9px;background:${c.color};color:#fff;display:grid;place-items:center;font-weight:800;font-size:12px">${c.short}</span><span>${esc(c.name)}<div class="tiny">Doğruluk %${pct(k, n)} · ${n} cevap</div></span></span><b>%${m}</b></div>`;
    }).join('');
    return `<div class="top"><h1>İstatistik</h1></div>
    <div class="grid2">
      <div class="card"><div class="tiny">Seviye</div><div style="font-size:28px;font-weight:900">${lv.l}</div><div class="lvl"><i style="width:${pct(lv.x, lv.need)}%"></i></div></div>
      <div class="card"><div class="tiny">Seri</div><div style="font-size:28px;font-weight:900">🔥 ${S.streak.days} gün</div></div>
      <div class="card"><div class="tiny">Cevaplanan</div><div style="font-size:28px;font-weight:900">${S.answered}</div></div>
      <div class="card"><div class="tiny">Doğruluk</div><div style="font-size:28px;font-weight:900">%${pct(S.correct, S.answered)}</div></div>
    </div>
    <div class="sec">Ders hâkimiyeti</div><div class="card list">${rows}</div>
    <div class="sec">Rozetler</div><div class="card badges">${BADGES.map(b => `<div class="bdg ${S.badges.includes(b.id) ? 'on' : ''}"><div class="e">${b.e}</div>${b.n}</div>`).join('')}</div>`;
  }

  function renderSettings() {
    const sw = (k, on) => `<button class="switch ${on ? 'on' : ''}" data-act="toggle" data-k="${k}" aria-label="${k}"></button>`;
    const th = S.settings.theme;
    return `<div class="top"><h1>Ayarlar</h1></div>
    <div class="card list">
      <div class="li"><span>Ses efektleri</span>${sw('sound', S.settings.sound)}</div>
      <div class="li"><span>Titreşim</span>${sw('vib', S.settings.vib)}</div>
      <div class="li"><span>Tema</span><span class="row">${[['auto', 'Oto'], ['light', 'Açık'], ['dark', 'Koyu']].map(([k, n]) => `<button class="chip ${th === k ? 'on' : ''}" data-act="theme" data-k="${k}">${n}</button>`).join('')}</span></div>
      <div class="li"><span>Günlük hedef</span><span class="row">${[10, 20, 40].map(n => `<button class="chip ${S.goal === n ? 'on' : ''}" data-act="goal" data-k="${n}">${n}</button>`).join('')}</span></div>
    </div>
    <div class="sec">İçerik</div>
    <div class="card list">${D.courses.map(c => `<div class="li"><span>${esc(c.name)}</span><span class="tiny">${D.mcq.filter(q => q.d === c.id).length} soru · ${D.tf.filter(q => q.d === c.id).length} D/Y · ${D.cards.filter(q => q.d === c.id).length} kart</span></div>`).join('')}</div>
    <div class="sec">Veri</div>
    <button class="btn alt" data-act="reset">İlerlemeyi sıfırla</button>
    <p class="tiny center" style="margin-top:20px">learn · içerik sürümü ${D.version}<br>İlerlemen yalnızca bu cihazda saklanır.</p>`;
  }

  /* ---------- games ---------- */
  function buildItem(q) {
    if (q.type === 'tf' || q.s) return { kind: 'tf', id: q.id, q };
    const nums = q.o.every(o => /^[\d\-–]/.test(o.trim()));
    const order = nums ? q.o.map((_, i) => i) : shuffle(q.o.map((_, i) => i));
    return { kind: 'mcq', id: q.id, q, order };
  }
  function startGame(mode, cid) {
    const sel = cid && S.topicSel ? S.topicSel[cid] : '';
    let pool = courseItems(cid).filter(q => !sel || q.t === sel);
    const tfPool = D.tf.filter(q => !cid || q.d === cid).map(q => ITEMS[q.id]);
    let items = [], g = { mode, cid, i: 0, ok: 0, bad: 0, combo: 0, xp: 0, log: [], answered: false };
    if (mode === 'quiz') items = pickWeighted(pool, 10);
    else if (mode === 'survive') { items = pickWeighted(pool, pool.length); g.lives = 3; }
    else if (mode === 'case') items = shuffle(D.mcq.filter(q => q.c && (!cid || q.d === cid)));
    else if (mode === 'tf') items = shuffle(D.tf.filter(q => !cid || q.d === cid)).slice(0, 15).map(q => ITEMS[q.id]);
    else if (mode === 'blitz') { items = shuffle(pool.concat(tfPool)); g.time = 60; }
    else if (mode === 'exam') { items = shuffle(courseItems(cid)).slice(0, 20); g.time = 20 * 60; g.answers = {}; }
    else if (mode === 'review') items = shuffle(Object.keys(S.wrong).filter(id => ITEMS[id] && (!cid || ITEMS[id].d === cid)).map(id => ITEMS[id]));
    else if (mode === 'cards') { g.cards = shuffle(D.cards.filter(k => !cid || k.d === cid)); g.again = []; g.known = 0; g.flip = false; }
    else if (mode === 'open') { g.list = D.open.filter(o => !cid || o.d === cid); g.unit = null; }
    if (!['cards', 'open'].includes(mode)) {
      if (!items.length) { toast('Bu seçimde soru yok'); return; }
      g.items = items.map(buildItem);
    }
    game = g;
    if (g.time) startTimer();
    go('#/play');
  }

  let timerId = null;
  function startTimer() {
    stopTimer(); game.t0 = Date.now(); game.t1 = game.t0 + game.time * 1000;
    timerId = setInterval(() => {
      if (!game) return stopTimer();
      const left = Math.max(0, Math.ceil((game.t1 - Date.now()) / 1000));
      const el = document.getElementById('tm');
      if (el) { el.textContent = fmt(left); el.classList.toggle('low', left <= (game.mode === 'exam' ? 60 : 10)); }
      if (left <= 0) { stopTimer(); finish(); }
    }, 250);
  }
  function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; }
  const fmt = s => (s >= 60 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : String(s));

  const MODE_NAME = { quiz: 'Quiz', survive: 'Hayatta kal', blitz: 'Blitz', case: 'Olay çöz', tf: 'Doğru / Yanlış', exam: 'Deneme sınavı', review: 'Tekrar', cards: 'Bilgi kartları', open: 'Açık uçlu' };

  function header(progress, right) {
    return `<div class="gbar"><button class="x" data-act="quit">✕</button><div class="prog"><i style="width:${progress}%"></i></div><span class="stat">${right}</span></div>`;
  }

  function renderGame() {
    const g = game;
    if (g.done) return renderResult();
    if (g.mode === 'cards') return renderCards();
    if (g.mode === 'open') return renderOpen();
    const it = g.items[g.i];
    if (!it) { finish(); return renderResult(); }
    let right, progress;
    if (g.mode === 'blitz') { right = `<span class="timer" id="tm">${fmt(Math.max(0, Math.ceil((g.t1 - Date.now()) / 1000)))}</span> · ${g.ok}`; progress = Math.min(100, g.ok * 4); }
    else if (g.mode === 'survive') { right = '❤️'.repeat(g.lives) + '🤍'.repeat(3 - g.lives) + ' · ' + g.ok; progress = Math.min(100, g.ok * 3); }
    else if (g.mode === 'exam') { right = `<span class="timer" id="tm">${fmt(Math.max(0, Math.ceil((g.t1 - Date.now()) / 1000)))}</span>`; progress = pct(g.i, g.items.length); }
    else { right = `${g.i + 1}/${g.items.length}`; progress = pct(g.i, g.items.length); }
    const q = it.q, c = COURSE[q.d];
    const meta = `<div class="qmeta"><span class="tag" style="background:${c.color};color:#fff">${c.short}</span><span class="tag">${esc(q.t || '')}</span>${q.c ? '<span class="tag">Olay</span>' : ''}</div>`;
    let body;
    if (it.kind === 'tf') {
      const a = g.answered;
      body = `${meta}<div class="card tfcard">${esc(q.s)}</div>
      <div class="tfbtns"><button class="btn ${a ? (q.v ? 'ok' : 'alt') : 'alt'}" data-act="tf" data-v="1" ${a ? 'disabled' : ''}>✓ Doğru</button><button class="btn ${a ? (!q.v ? 'ok' : 'alt') : 'alt'}" data-act="tf" data-v="0" ${a ? 'disabled' : ''}>✗ Yanlış</button></div>`;
    } else {
      let stem = esc(q.q);
      if (q.c) { const m = q.q.match(/^(.*[.!])\s+([^.!]*\?)$/); if (m) stem = esc(m[1]) + `<span class="ask">${esc(m[2])}</span>`; }
      const examSel = g.mode === 'exam' ? g.answers[g.i] : undefined;
      body = `${meta}<div class="qtext ${q.c ? 'case' : ''}">${stem}</div><div class="opts">` + it.order.map((oi, k) => {
        let cls = '';
        if (g.answered && g.mode !== 'exam') { if (oi === q.a) cls = 'ok'; else if (oi === g.pick) cls = 'bad'; else cls = 'dim'; }
        if (g.mode === 'exam' && examSel === oi) cls = 'sel';
        return `<button class="opt ${cls}" data-act="pick" data-o="${oi}" ${g.answered && g.mode !== 'exam' ? 'disabled' : ''}><span class="k">${L[k]}</span><span>${esc(q.o[oi])}</span></button>`;
      }).join('') + '</div>';
    }
    let fb = '';
    if (g.answered && g.mode !== 'exam' && g.mode !== 'blitz') {
      const ok = g.lastOk;
      const ans = it.kind === 'tf' ? (q.v ? 'Doğru' : 'Yanlış') : q.o[q.a];
      fb = `<div class="fb ${ok ? 'ok' : 'bad'}"><b>${ok ? pick(['Harika!', 'Doğru!', 'Aynen böyle.', 'Süpersin!']) : 'Doğru cevap: ' + esc(ans)}</b>${q.e ? esc(q.e) : ''}</div>`;
    }
    let foot = '';
    if (g.mode === 'exam') {
      foot = `<div class="footer-act"><div class="row"><button class="btn alt" data-act="prev" ${g.i === 0 ? 'disabled' : ''} style="width:34%">‹ Önceki</button>${g.i < g.items.length - 1 ? '<button class="btn" data-act="next">Sonraki ›</button>' : '<button class="btn ok" data-act="finishexam">Sınavı bitir</button>'}</div></div>`;
    } else if (g.answered && g.mode !== 'blitz') {
      foot = `<div class="footer-act"><div><button class="btn ${g.lastOk ? 'ok' : ''}" data-act="next">${g.mode === 'survive' && g.lives <= 0 ? 'Sonucu gör' : 'Devam'}</button></div></div>`;
    }
    return header(progress, right) + body + fb + '<div style="height:90px"></div>' + foot;
  }
  const pick = a => a[Math.floor(Math.random() * a.length)];

  function answer(ok) {
    const g = game, it = g.items[g.i];
    g.answered = true; g.lastOk = ok;
    if (ok) { g.ok++; g.combo++; } else { g.bad++; g.combo = 0; if (g.mode === 'survive') g.lives--; }
    S.maxCombo = Math.max(S.maxCombo, g.combo);
    const gain = ok ? 10 + Math.min(10, Math.floor(g.combo / 3) * 2) : 0;
    g.xp += gain;
    record(it.id, ok, gain);
    g.log.push({ id: it.id, ok, pick: g.pick });
    beep(ok);
    if (ok && g.combo >= 3 && g.combo % 3 === 0) combo('🔥 ' + g.combo + ' kombo!');
    if (g.mode === 'blitz') {
      $app.innerHTML = renderGame();
      setTimeout(() => { if (game === g && !g.done) { g.i++; g.answered = false; g.pick = undefined; if (g.i >= g.items.length) { g.items = g.items.concat(shuffle(g.items)); } $app.innerHTML = renderGame(); } }, ok ? 350 : 900);
      return;
    }
    $app.innerHTML = renderGame();
    const el = $app.querySelector('.fb'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function next() {
    const g = game;
    if (g.mode === 'exam') { if (g.i < g.items.length - 1) g.i++; $app.innerHTML = renderGame(); window.scrollTo(0, 0); return; }
    if (g.mode === 'survive' && g.lives <= 0) return finish();
    g.i++; g.answered = false; g.pick = undefined;
    if (g.i >= g.items.length) {
      if (g.mode === 'survive') { g.items = g.items.concat(shuffle(g.items.map(x => buildItem(x.q)))); }
      else return finish();
    }
    $app.innerHTML = renderGame(); window.scrollTo(0, 0);
  }

  function finish() {
    const g = game; if (!g || g.done) return;
    stopTimer();
    if (g.mode === 'exam') {
      g.items.forEach((it, i) => { const ok = g.answers[i] === it.q.a; if (ok) g.ok++; else g.bad++; record(it.id, ok, ok ? 10 : 0); g.xp += ok ? 10 : 0; g.log.push({ id: it.id, ok, pick: g.answers[i] }); });
    }
    if (g.mode === 'blitz') { const k = 'blitz:' + (g.cid || 'all'); g.prevBest = S.best[k] || 0; if (g.ok > g.prevBest) S.best[k] = g.ok; }
    if ((g.mode === 'quiz' || g.mode === 'exam') && g.bad === 0 && g.ok >= 10) S.perfect = 1;
    checkBadges(); save();
    g.done = true;
    if (location.hash === '#/play') { $app.innerHTML = renderResult(); window.scrollTo(0, 0); }
  }

  function renderResult() {
    const g = game, total = g.ok + g.bad;
    let big, sub;
    if (g.mode === 'cards') { big = g.known + '/' + g.total; sub = 'kartı bildin'; }
    else if (g.mode === 'open') { big = '✍️'; sub = 'Açık uçlu pratik bitti'; }
    else if (g.mode === 'blitz') { big = g.ok; sub = g.ok > (g.prevBest || 0) ? '🏆 Yeni rekor!' : `doğru · rekor ${Math.max(g.prevBest || 0, g.ok)}`; }
    else if (g.mode === 'survive') { big = g.ok; sub = 'soru dayandın'; }
    else { big = '%' + pct(g.ok, total); sub = `${g.ok} doğru · ${g.bad} yanlış`; }
    const mood = g.mode === 'cards' || g.mode === 'open' ? '' : pct(g.ok, total) >= 85 ? 'Muhteşem, vizeye hazırsın! 🎉' : pct(g.ok, total) >= 60 ? 'İyi gidiyorsun, biraz daha tekrar! 💪' : 'Yanlışları tekrar et, açılacak. 📚';
    const wrongs = (g.log || []).filter(x => !x.ok);
    const list = wrongs.length ? `<div class="sec">Yanlışların</div><div class="card reslist">${wrongs.map(x => { const q = ITEMS[x.id]; const ans = q.type === 'tf' ? (q.v ? 'Doğru' : 'Yanlış') : q.o[q.a]; return `<div class="it"><b>${esc(q.q || q.s)}</b><div style="color:var(--ok);margin-top:4px">✓ ${esc(ans)}</div>${q.e ? `<div class="tiny" style="margin-top:4px">${esc(q.e)}</div>` : ''}</div>`; }).join('')}</div>` : '';
    return `<div style="height:20px"></div><div class="card center" style="padding:28px 16px">
      <div class="tiny">${MODE_NAME[g.mode]}${g.cid ? ' · ' + esc(COURSE[g.cid].name) : ''}</div>
      <div class="big pop" style="margin:12px 0 6px">${big}</div><div class="muted">${sub}</div>
      ${g.xp ? `<div class="pill" style="margin-top:14px">⭐ +${g.xp} XP</div>` : ''}
      ${mood ? `<p style="margin:14px 0 0;font-weight:600">${mood}</p>` : ''}
    </div>
    <div class="stack" style="margin-top:14px"><button class="btn" data-act="again">Tekrar oyna</button><button class="btn alt" data-act="quitdone">Bitir</button></div>
    ${list}`;
  }

  /* cards */
  function renderCards() {
    const g = game; g.total = g.total || g.cards.length;
    const k = g.cards[0];
    if (!k) { g.done = true; return renderResult(); }
    const done = g.total - g.cards.length;
    return header(pct(done, g.total), `${g.known}✓`) + `
      <div class="qmeta"><span class="tag" style="background:${COURSE[k.d].color};color:#fff">${COURSE[k.d].short}</span><span class="tag">${esc(k.t)}</span></div>
      <div class="flip ${g.flip ? 'on' : ''}" data-act="flip"><div class="in"><div class="f">${esc(k.f)}<span class="hint">Çevirmek için dokun</span></div><div class="b">${esc(k.b)}</div></div></div>
      ${g.flip ? '<div class="grid2"><button class="btn bad" data-act="card" data-v="0">↺ Tekrar göster</button><button class="btn ok" data-act="card" data-v="1">✓ Biliyorum</button></div>' : '<button class="btn alt" data-act="flip">Cevabı göster</button>'}`;
  }

  /* open-ended */
  function renderOpen() {
    const g = game;
    if (!g.unit) {
      const units = [...new Set(g.list.map(o => o.t))];
      return header(0, '') + `<h2 style="margin:4px 0 6px">Açık uçlu pratik</h2><p class="small muted">Soruyu oku, cevabını yaz ya da kafanda kur. Sonra örnek cevabı aç ve "puan getiren noktaları" işaretleyerek kendini puanla.</p>
      <div class="stack" style="margin-top:12px">${units.map(u => { const l = g.list.filter(o => o.t === u); const d = l.filter(o => S.open[o.id] != null).length; return `<button class="mode" data-act="unit" data-u="${esc(u)}"><span class="ic">✍️</span><span><b>${esc(u)}</b><span class="muted">${l.length} soru · ${d} çözüldü</span></span></button>`; }).join('')}</div>`;
    }
    const o = g.qs[g.oi];
    if (!o) { g.done = true; return renderResult(); }
    const st = g.st;
    let body = `<div class="qmeta"><span class="tag" style="background:${COURSE.iktisat.color};color:#fff">İK</span><span class="tag">Soru ${o.id.split('o')[1]}</span></div><div class="qtext" style="font-size:17px">${esc(o.q)}</div>`;
    if (!st.show) body += `<textarea id="oa" placeholder="Cevabını buraya yaz (isteğe bağlı)…">${esc(st.txt || '')}</textarea><div style="height:90px"></div><div class="footer-act"><div><button class="btn" data-act="reveal">Örnek cevabı göster</button></div></div>`;
    else {
      body += (st.txt ? `<div class="card small" style="margin-bottom:12px"><div class="tiny">Senin cevabın</div>${esc(st.txt)}</div>` : '') +
        `<div class="card" style="font-size:15px"><div class="tiny" style="margin-bottom:6px">Örnek cevap</div>${esc(o.a)}</div>
        <div class="sec">Puan getiren noktalar · cevabında olanları işaretle</div>
        <div class="card" style="padding:6px 14px">${o.p.map((p, i) => `<button class="chk ${st.chk[i] ? 'on' : ''}" data-act="chk" data-i="${i}"><span class="bx">${st.chk[i] ? '✓' : ''}</span><span>${esc(p)}</span></button>`).join('')}</div>
        <div style="height:90px"></div><div class="footer-act"><div><button class="btn" data-act="opennext">Puanla ve devam et (${st.chk.filter(Boolean).length}/${o.p.length})</button></div></div>`;
    }
    return header(pct(g.oi, g.qs.length), `${g.oi + 1}/${g.qs.length}`) + body;
  }

  function afterGame() { window.scrollTo(0, 0); }

  /* ---------- UI bits ---------- */
  function toast(msg) {
    const t = document.createElement('div'); t.className = 'combo'; t.textContent = msg; document.body.appendChild(t);
    setTimeout(() => t.remove(), 2200);
  }
  function combo(msg) { toast(msg); }
  function modal(html, onOk) {
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div>${html}<div class="grid2" style="margin-top:16px"><button class="btn alt" data-m="0">Vazgeç</button><button class="btn" data-m="1">Evet</button></div></div>`;
    m.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (e.target === m || b) { m.remove(); if (b && b.dataset.m === '1') onOk(); } });
    document.body.appendChild(m);
  }

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const goEl = e.target.closest('[data-go]');
    if (goEl) { go(goEl.dataset.go); return; }
    const el = e.target.closest('[data-act]'); if (!el) return;
    const a = el.dataset.act, g = game;
    switch (a) {
      case 'start': startGame(el.dataset.mode, el.dataset.c); break;
      case 'topic': S.topicSel = S.topicSel || {}; S.topicSel[el.dataset.c] = el.dataset.t; save(); render(); break;
      case 'pick':
        if (!g) return;
        if (g.mode === 'exam') { g.answers[g.i] = +el.dataset.o; $app.innerHTML = renderGame(); return; }
        if (g.answered) return;
        g.pick = +el.dataset.o; answer(g.pick === g.items[g.i].q.a); break;
      case 'tf': if (!g || g.answered) return; answer((el.dataset.v === '1') === g.items[g.i].q.v); break;
      case 'next': next(); break;
      case 'prev': if (g.i > 0) { g.i--; $app.innerHTML = renderGame(); } break;
      case 'finishexam': {
        const left = g.items.length - Object.keys(g.answers).length;
        if (left) modal(`<b>${left} soru boş.</b><p class="small muted">Yine de sınavı bitirmek istiyor musun?</p>`, finish); else finish();
        break;
      }
      case 'quit':
        if (g && !g.done && (g.ok + g.bad > 0 || g.mode === 'exam')) modal('<b>Oyundan çıkılsın mı?</b><p class="small muted">Şimdiye kadar verdiğin cevaplar kaydedildi.</p>', () => { stopTimer(); game = null; go('#/' + (g.cid ? 'c/' + g.cid : '')); });
        else { stopTimer(); game = null; history.length > 1 ? history.back() : go('#/'); }
        break;
      case 'quitdone': { const c = g && g.cid; game = null; go(c ? '#/c/' + c : '#/'); break; }
      case 'again': { const m = g.mode, c = g.cid; game = null; startGame(m, c); break; }
      case 'flip': g.flip = !g.flip; $app.innerHTML = renderGame(); break;
      case 'card': {
        const k = g.cards.shift();
        if (el.dataset.v === '1') { g.known++; S.cards[k.id] = (S.cards[k.id] || 0) + 1; S.xp += 3; g.xp += 3; beep(true); }
        else { g.cards.splice(Math.min(g.cards.length, 3), 0, k); g.total++; beep(false); }
        g.flip = false; checkBadges(); save(); $app.innerHTML = renderGame(); break;
      }
      case 'unit': g.unit = el.dataset.u; g.qs = g.list.filter(o => o.t === g.unit); g.oi = 0; g.st = { show: false, chk: [] }; $app.innerHTML = renderGame(); break;
      case 'reveal': { const ta = document.getElementById('oa'); g.st.txt = ta ? ta.value.trim() : ''; g.st.show = true; $app.innerHTML = renderGame(); window.scrollTo(0, 0); break; }
      case 'chk': g.st.chk[+el.dataset.i] = !g.st.chk[+el.dataset.i]; $app.innerHTML = renderGame(); break;
      case 'opennext': {
        const o = g.qs[g.oi], n = g.st.chk.filter(Boolean).length;
        S.open[o.id] = pct(n, o.p.length); const gain = n * 4; S.xp += gain; g.xp += gain; save();
        g.oi++; g.st = { show: false, chk: [] }; $app.innerHTML = renderGame(); window.scrollTo(0, 0); break;
      }
      case 'toggle': S.settings[el.dataset.k] = !S.settings[el.dataset.k]; save(); render(); break;
      case 'theme': S.settings.theme = el.dataset.k; save(); applyTheme(); render(); break;
      case 'goal': S.goal = +el.dataset.k; save(); render(); break;
      case 'reset': modal('<b>Tüm ilerleme silinsin mi?</b><p class="small muted">XP, seri, rozetler ve tekrar listesi sıfırlanır. Bu geri alınamaz.</p>', () => { const st = S.settings; S = defaults(); S.settings = st; save(); render(); toast('İlerleme sıfırlandı'); }); break;
      case 'install': if (installEvt) { installEvt.prompt(); installEvt.userChoice.finally(() => { installEvt = null; render(); }); } break;
      case 'hideinstall': S.hideInstall = 1; save(); render(); break;
    }
  });
  document.addEventListener('keydown', e => {
    if (!game || location.hash !== '#/play') return;
    const g = game;
    if (g.items && g.items[g.i] && !g.answered) {
      const it = g.items[g.i];
      if (it.kind === 'mcq') { const k = '12345abcde'.indexOf(e.key.toLowerCase()); if (k >= 0) { const idx = k % 5; if (idx < it.order.length) { const b = $app.querySelectorAll('.opt')[idx]; b && b.click(); } } }
      else if (it.kind === 'tf') { if (e.key === 'd' || e.key === 'ArrowLeft') $app.querySelector('[data-v="1"]').click(); if (e.key === 'y' || e.key === 'ArrowRight') $app.querySelector('[data-v="0"]').click(); }
    }
    if (e.key === 'Enter') { const b = $app.querySelector('.footer-act .btn:not([disabled]):last-child'); b && b.click(); }
  });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });
  render();
})();
