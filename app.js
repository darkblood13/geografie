/* Geografie světového hospodářství – výukový kurz (vanilla JS, bez build kroku) */
(() => {
  'use strict';

  // ---------- helpers ----------
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat(Infinity)) {
      if (kid == null || kid === false) continue;
      el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
    }
    return el;
  }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function md(s) {
    if (!s) return '';
    return String(s).split(/\n{2,}/).map((p) => {
      let t = esc(p.trim());
      t = t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, '$1<i>$2</i>').replace(/\n/g, '<br>');
      return '<p>' + t + '</p>';
    }).join('');
  }
  const mdInline = (s) => md(s).replace(/^<p>|<\/p>$/g, '');
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9%]+/g, ' ').trim();
  const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  const pct = (x) => Math.round(x * 100);
  const plural = (n, one, few, many) => (n === 1 ? one : n >= 2 && n <= 4 ? few : many);
  const fmtNum = (v) => (typeof v === 'number' ? v.toLocaleString('cs-CZ', { maximumFractionDigits: 2 }) : v);

  const ICON = {
    home: '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
    cards: '<rect x="3" y="6" width="14" height="15" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v13"/>',
    map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
    test: '<path d="M9 3h6l1 2h3v16H5V5h3z"/><path d="m9 13 2 2 4-4"/>',
    redo: '<path d="M4 4v6h6"/><path d="M4.5 15a8 8 0 1 0 1.9-8.4L4 10"/>',
    hash: '<path d="M5 9h14M5 15h14M10 3 8 21M16 3l-2 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    left: '<path d="m15 5-7 7 7 7"/>',
    right: '<path d="m9 5 7 7-7 7"/>',
    up: '<path d="m5 15 7-7 7 7"/>',
    down: '<path d="m5 9 7 7 7-7"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
    flag: '<path d="M5 21V4h11l-1.5 4L16 12H5"/>',
  };
  const icon = (n) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '1.8'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = ICON[n] || ''; return s; };

  let toastT;
  function toast(msg) {
    $('.toast')?.remove(); clearTimeout(toastT);
    const t = h('div', { class: 'toast', role: 'status' }, msg); document.body.append(t);
    toastT = setTimeout(() => t.remove(), 2600);
  }

  // ---------- data ----------
  let C = null; // course
  const IDX = { lessons: {}, questions: {}, cards: {}, topicOf: {}, lessonOrder: [] };

  function indexCourse() {
    for (const t of C.topics) {
      t.lessons.forEach((l, i) => { l._topic = t.id; l._n = i + 1; IDX.lessons[l.id] = l; IDX.topicOf[l.id] = t.id; IDX.lessonOrder.push(l.id); });
      for (const q of t.questions) { q._topic = t.id; IDX.questions[q.id] = q; }
      for (const c of t.flashcards) { c._topic = t.id; IDX.cards[c.id] = c; }
    }
  }
  const topicById = (id) => (id === 'mapa' ? MAPTOPIC : C.topics.find((t) => t.id === id));
  const SHORT = { 'm1-teorie': 'Teorie rozmístění', 'm1-mapa': 'Mapa světa a skupiny zemí', 'm2-obyvatelstvo': 'Obyvatelstvo', 'm2-migrace': 'Migrace a sídla', 'm3-suroviny': 'Suroviny a energetika' };
  const short = (t) => SHORT[t.id] || t.title;

  // ---------- state & sync ----------
  const LS_KEY = 'gsh-kurz-v1';
  const blank = () => ({ v: 1, lessons: {}, cards: {}, q: {}, wrong: {}, tests: [], map: {}, days: {}, settings: { testDate: '', newPerDay: 25, theme: 'system' }, sT: 0, resetAt: 0 });
  let S = blank();
  // signed in: every account keeps its own copy in this browser (gsh-kurz-v1:{uid}); without accounts the old key
  const Sync = { uid: null, email: '', created: 0, on: false, timer: null, pending: false, again: false };
  const lsKey = () => (Sync.uid ? LS_KEY + ':' + Sync.uid : LS_KEY);
  const readLocal = (key) => { try { const raw = localStorage.getItem(key); return raw ? Object.assign(blank(), JSON.parse(raw)) : null; } catch (e) { return null; } };
  function loadLocal() { S = readLocal(lsKey()) || blank(); }
  // merge two states entry-by-entry using per-entry timestamps; "Začít znovu" (resetAt) drops everything older
  function merge(a, b) {
    const out = blank();
    const tsOf = (e) => (typeof e === 'number' ? Math.abs(e) : e && e.t) || 0;
    const mapMerge = (x = {}, y = {}, ts = tsOf) => {
      const r = { ...x };
      for (const [k, v] of Object.entries(y)) if (!(k in r) || ts(v) > ts(r[k])) r[k] = v;
      return r;
    };
    out.resetAt = Math.max(a.resetAt || 0, b.resetAt || 0);
    const fresh = (o) => (out.resetAt ? Object.fromEntries(Object.entries(o).filter(([, v]) => tsOf(v) >= out.resetAt)) : o);
    out.lessons = fresh(mapMerge(a.lessons, b.lessons));
    out.cards = fresh(mapMerge(a.cards, b.cards));
    out.q = fresh(mapMerge(a.q, b.q));
    out.map = fresh(mapMerge(a.map, b.map));
    out.days = mapMerge(a.days, b.days, (e) => e || 0);
    // wrong pool: keep entries whose latest record says wrong
    const w = fresh(mapMerge(a.wrong, b.wrong, (e) => Math.abs(e || 0)));
    out.wrong = Object.fromEntries(Object.entries(w).filter(([, v]) => v > 0));
    const seen = new Set(); out.tests = [...(a.tests || []), ...(b.tests || [])].filter((t) => t.ts >= out.resetAt && (seen.has(t.ts) ? false : seen.add(t.ts))).sort((x, y) => x.ts - y.ts).slice(-40);
    out.settings = (b.sT || 0) > (a.sT || 0) ? { ...out.settings, ...b.settings } : { ...out.settings, ...a.settings };
    out.sT = Math.max(a.sT || 0, b.sT || 0);
    return out;
  }
  const writeLocal = () => { try { localStorage.setItem(lsKey(), JSON.stringify(S)); } catch (e) { /* ignore */ } };
  function save() {
    writeLocal();
    if (Sync.uid) { setSync(false, 'Ukládám…'); clearTimeout(Sync.timer); Sync.timer = setTimeout(pushRemote, 1500); }
  }
  // read the account's copy, merge it with this device's, write the result back (another device may have saved meanwhile)
  async function pushRemote() {
    if (!Sync.uid || !window.KurzCloud) return;
    if (Sync.pending) { Sync.again = true; return; }
    Sync.pending = true;
    const uid = Sync.uid;
    try {
      const remote = await window.KurzCloud.load(uid);
      if (uid !== Sync.uid) return;
      if (remote && remote.state) S = merge(S, Object.assign(blank(), JSON.parse(remote.state)));
      await window.KurzCloud.save(uid, JSON.stringify(S), Sync.email);
      writeLocal();
      setSync(true);
    } catch (e) { setSync(false, navigator.onLine === false ? 'Offline, uloží se po připojení' : 'Neuloženo, zkusím to znovu'); clearTimeout(Sync.timer); Sync.timer = setTimeout(pushRemote, 15000); }
    finally { Sync.pending = false; if (Sync.again) { Sync.again = false; pushRemote(); } }
  }
  // back in the window: pick up what another device saved
  async function pullRemote() {
    if (!Sync.uid || !window.KurzCloud || Sync.pending) return;
    try {
      const remote = await window.KurzCloud.load(Sync.uid);
      if (!remote || !remote.state) return;
      const before = JSON.stringify(S);
      S = merge(S, Object.assign(blank(), JSON.parse(remote.state)));
      if (JSON.stringify(S) !== before) { writeLocal(); applyTheme(); if (!/^(kviz|test|karticky)/.test(location.hash.slice(1))) route(); }
      setSync(true);
    } catch (e) { /* stay with the local copy */ }
  }
  function setSync(on, text) {
    Sync.on = on;
    const label = text || (on ? 'Uloženo v účtu' : Sync.uid ? 'Ukládám…' : 'Pokrok v tomto zařízení');
    for (const id of ['sync-side']) { const el = document.getElementById(id); if (!el) continue; el.dataset.on = on ? '1' : '0'; el.dataset.state = on ? 'ok' : /Neuloženo|Offline/.test(label) ? 'err' : 'busy'; el.querySelector('span').textContent = id === 'sync-top' ? (on ? 'Uloženo' : '') : label; el.title = label; }
  }

  // ---------- account (Firebase) ----------
  function authScreen() {
    $('.auth-screen')?.remove();
    let mode = 'in';
    const email = h('input', { type: 'email', id: 'auth-email', autocomplete: 'email', inputmode: 'email', autocapitalize: 'off', spellcheck: 'false', required: true });
    const pass = h('input', { type: 'password', id: 'auth-pass', autocomplete: 'current-password', minlength: 6, required: true });
    const msg = h('p', { class: 'auth-msg', role: 'status' });
    const submit = h('button', { class: 'btn primary', type: 'submit' });
    const swap = h('button', { class: 'btn ghost', type: 'button' });
    const forgot = h('button', { class: 'linkish', type: 'button' }, 'Zapomenuté heslo');
    const title = h('h1');
    const sub = h('p', { class: 'muted' });
    const draw = () => {
      title.textContent = mode === 'in' ? 'Přihlášení' : 'Nový účet';
      sub.textContent = 'Účet slouží k synchronizaci pokroku.';
      submit.textContent = mode === 'in' ? 'Přihlásit' : 'Vytvořit účet';
      swap.textContent = mode === 'in' ? 'Vytvořit nový účet' : 'Už mám účet';
      pass.autocomplete = mode === 'in' ? 'current-password' : 'new-password';
      forgot.hidden = mode !== 'in';
      msg.textContent = ''; msg.className = 'auth-msg';
    };
    const say = (text, ok) => { msg.textContent = text; msg.className = 'auth-msg ' + (ok ? 'ok' : 'bad'); };
    const busy = (on) => { submit.disabled = on; swap.disabled = on; };
    const form = h('form', { class: 'card stack auth-card', novalidate: true },
      h('div', { class: 'brand' }, $('.brand-mark') ? $('.brand-mark').cloneNode(true) : null, h('span', { class: 'eyebrow' }, 'Geografie světového hospodářství')),
      title, sub,
      h('div', { class: 'field' }, h('label', { for: 'auth-email' }, 'E-mail'), email),
      h('div', { class: 'field' }, h('label', { for: 'auth-pass' }, 'Heslo'), pass),
      msg, submit, h('div', { class: 'row', style: 'justify-content:space-between' }, swap, forgot));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!email.value.trim()) return say('Zadej e-mail.');
      if (pass.value.length < 6) return say('Heslo musí mít aspoň 6 znaků.');
      busy(true); say(mode === 'in' ? 'Přihlašuji…' : 'Zakládám účet…', true);
      try { await (mode === 'in' ? window.KurzCloud.signIn(email.value, pass.value) : window.KurzCloud.signUp(email.value, pass.value)); }
      catch (err) { say(err.message); busy(false); }
    });
    swap.addEventListener('click', () => { mode = mode === 'in' ? 'up' : 'in'; draw(); });
    forgot.addEventListener('click', async () => {
      if (!email.value.trim()) { email.focus(); return say('Napiš nahoru e-mail účtu a klepni znovu.'); }
      try { await window.KurzCloud.resetPassword(email.value); say('Odkaz na nové heslo je na cestě do e-mailu (koukni i do spamu).', true); } catch (err) { say(err.message); }
    });
    draw();
    const screen = h('div', { class: 'auth-screen' }, form);
    document.body.append(screen);
    document.documentElement.classList.add('auth-open');
    setTimeout(() => email.focus({ preventScroll: true }), 60);
  }

  // ---------- "add to home screen" guide ----------
  let installEvt = null; // Android/Chrome/Edge offer a direct install prompt
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; });
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const platform = () => { const ua = navigator.userAgent; if (/iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios'; if (/Android/.test(ua)) return 'android'; return 'pc'; };
  // icons of the real browser buttons: Material Symbols by Google, Apache License 2.0 (fonts.google.com/icons)
  const UI_ICON = {"ios_share":"M220-80q-24 0-42-18t-18-42v-469q0-24 18-42t42-18h169v60H220v469h520v-469H569v-60h171q24 0 42 18t18 42v469q0 24-18 42t-42 18H220Zm229-267v-457l-88 88-43-43 161-161 161 161-43 43-88-88v457h-60Z","add_box":"M450-280h60v-170h170v-60H510v-170h-60v170H280v60h170v170ZM180-120q-24 0-42-18t-18-42v-600q0-24 18-42t42-18h600q24 0 42 18t18 42v600q0 24-18 42t-42 18H180Zm0-60h600v-600H180v600Zm0-600v600-600Z","more_vert":"M479.86-160Q460-160 446-174.14t-14-34Q432-228 446.14-242t34-14Q500-256 514-241.86t14 34Q528-188 513.86-174t-34 14Zm0-272Q460-432 446-446.14t-14-34Q432-500 446.14-514t34-14Q500-528 514-513.86t14 34Q528-460 513.86-446t-34 14Zm0-272Q460-704 446-718.14t-14-34Q432-772 446.14-786t34-14Q500-800 514-785.86t14 34Q528-732 513.86-718t-34 14Z","mobile_arrow_down":"M260-40q-24.75 0-42.37-17.63Q200-75.25 200-100v-760q0-24 18-42t42-18h438q24.75 0 42.38 17.62Q758-884.75 758-860v150q18 3 30 16.95 12 13.96 12 31.63V-587q0 19-12 33t-30 17v437q0 24.75-17.62 42.37Q722.75-40 698-40H260Zm0-60h438v-760H260v760Zm0 0v-760 760Zm220-218 155-155-43-43-82 82v-194h-60v194l-82-82-43 43 155 155Z","install_desktop":"M330-120v-80H140q-24 0-42-18t-18-42v-520q0-24 18-42t42-18h360v60H140v520h680v-140h60v140q0 24-18 42t-42 18H630v80H330Zm350-294L494-600l42-42 114 114v-312h60v312l114-114 42 42-186 186Z","more_horiz":"M207.86-432Q188-432 174-446.14t-14-34Q160-500 174.14-514t34-14Q228-528 242-513.86t14 34Q256-460 241.86-446t-34 14Zm272 0Q460-432 446-446.14t-14-34Q432-500 446.14-514t34-14Q500-528 514-513.86t14 34Q528-460 513.86-446t-34 14Zm272 0Q732-432 718-446.14t-14-34Q704-500 718.14-514t34-14Q772-528 786-513.86t14 34Q800-460 785.86-446t-34 14Z"};
  const uiIcon = (n) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 -960 960 960'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<path fill="currentColor" d="' + UI_ICON[n] + '"/>'; return s; };
  // a step is a list of parts: plain text, or [icon, label] drawn like the real button
  const key = (ic, label) => h('span', { class: 'ui-key' }, ic ? uiIcon(ic) : null, label || null);
  function installGuide() {
    const steps = {
      ios: ['iPhone a iPad', 'Safari', [
        ['Klepni na', ['ios_share', 'Sdílet'], 'dole na liště (na iPadu vpravo nahoře). V novém Safari je schované pod', ['more_horiz', null], '.'],
        ['Sjeď dolů a vyber', ['add_box', 'Přidat na plochu'], '.'],
        ['Vpravo nahoře potvrď', [null, 'Přidat'], '. Na ploše přibude ikonka se špendlíkem.'],
      ]],
      android: ['Android', 'Chrome', [
        ['Vpravo nahoře klepni na', ['more_vert', null], '.'],
        ['Vyber', ['mobile_arrow_down', 'Přidat na plochu'], 'nebo', ['mobile_arrow_down', 'Instalovat aplikaci'], '.'],
        ['Potvrď', [null, 'Instalovat'], '. Ikonka se objeví na ploše.'],
      ]],
      pc: ['Počítač', 'Chrome nebo Edge', [
        ['Vpravo v adresním řádku klikni na', ['install_desktop', null], '.'],
        ['Když tam není, otevři', ['more_vert', null], '(v Edgi', ['more_horiz', null], ') → „Uložit a sdílet“ → „Nainstalovat stránku jako aplikaci“ (v Edgi „Aplikace“ → „Nainstalovat tento web jako aplikaci“).'],
        ['Potvrď', [null, 'Nainstalovat'], '. Kurz se pak otevírá ve vlastním okně.'],
      ]],
    };
    const mine = platform();
    const part = (p) => (Array.isArray(p) ? key(p[0], p[1]) : (/^[.,)]/.test(p) ? '' : ' ') + p + (/[(]$/.test(p) ? '' : ' '));
    const block = (k) => h('div', { class: 'guide-block', 'data-os': k },
      h('div', { class: 'guide-head' }, h('b', null, steps[k][0]), h('span', { class: 'muted' }, steps[k][1])),
      h('ol', { class: 'guide-steps' }, steps[k][2].map((st, i) => h('li', null, h('span', { class: 'guide-n' }, i + 1), h('span', { class: 'guide-t' }, st.map(part))))));
    const others = Object.keys(steps).filter((k) => k !== mine);
    return h('div', { class: 'stack', style: 'gap:14px' },
      installEvt ? h('button', { class: 'btn primary', type: 'button', onclick: async () => { installEvt.prompt(); try { await installEvt.userChoice; } catch (e) { /* ignore */ } installEvt = null; } }, 'Nainstalovat na plochu') : null,
      block(mine),
      h('details', { class: 'old-import' }, h('summary', null, 'Jiné zařízení'), ...others.map(block)));
  }
  function maybeInstallTip() {
    let seen = false; try { seen = !!localStorage.getItem('gsh-install-tip'); } catch (e) { /* ignore */ }
    if (seen || isStandalone() || $('.modal')) return;
    const close = () => { try { localStorage.setItem('gsh-install-tip', '1'); } catch (e) { /* ignore */ } modal.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    const modal = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'install-title' },
      h('div', { class: 'card stack modal-card' },
        h('span', { class: 'eyebrow' }, 'Tip'),
        h('h2', { id: 'install-title' }, 'Přidej si kurz na plochu'),
        h('p', { class: 'muted' }, 'Pak se otevře jedním klepnutím jako aplikace, bez adresního řádku. Návod najdeš i později v Nastavení.'),
        installGuide(),
        h('button', { class: 'btn', type: 'button', onclick: close }, 'Rozumím')));
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    document.addEventListener('keydown', onKey);
    document.body.append(modal);
  }
  // hide the start-up loader once fonts are in (or after 1.5 s at most), so the first frame is the finished page
  function appReady() {
    const root = document.documentElement;
    if (root.classList.contains('ready')) return;
    let done = false;
    const go = () => { if (done) return; done = true; root.classList.add('ready'); const b = $('#boot-screen'); if (b) { b.classList.add('out'); setTimeout(() => b.remove(), 400); } };
    Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 1500))]).then(() => setTimeout(go, 30), go);
    setTimeout(go, 3000);
  }
  function closeAuth() { $('.auth-screen')?.remove(); document.documentElement.classList.remove('auth-open'); }
  async function onUser(user) {
    if (!user) {
      trackFlush(); clearTimeout(Sync.timer); Sync.uid = null; Sync.email = ''; Admin.ok = null;
      S = blank(); applyTheme(); setSync(false, 'Nepřihlášeno');
      $('#main')?.replaceChildren(); authScreen(); appReady();
      return;
    }
    if (user.uid === Sync.uid) return;
    trackFlush(); Admin.ok = null;
    Sync.uid = user.uid; Sync.email = user.email; Sync.created = user.created || 0;
    loadLocal();
    // progress from before accounts existed on this device goes into the first account that signs in here
    const legacy = readLocal(LS_KEY);
    if (legacy) { S = merge(S, legacy); try { localStorage.removeItem(LS_KEY); } catch (e) { /* ignore */ } }
    closeAuth(); applyTheme(); route(); appReady();
    setTimeout(maybeInstallTip, 900);
    trackFlush(true); // the account shows up in the overview (e-mail, since when) even before any time is counted
    setSync(false, 'Načítám z účtu…');
    await pushRemote();
    applyTheme(); if (!/^(kviz|test|karticky)/.test(location.hash.slice(1))) route();
  }
  function initSync() {
    if (!window.KurzCloud) { setSync(false); return; }
    window.KurzCloud.onUser(onUser);
    initTracking();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pullRemote(); else if (Sync.timer && Sync.uid) { clearTimeout(Sync.timer); pushRemote(); } });
    window.addEventListener('online', () => { if (Sync.uid) pushRemote(); });
  }

  // ---------- time spent in the course ----------
  // Counts only real use: the page is on screen and the person touched, scrolled or typed recently. Reading a lesson
  // or thinking over a test question may take a while without input, so those areas allow a longer pause.
  // Seconds per day and area go to stats/{uid} (only the account itself and the course admin can read them).
  const AREA_PAUSE = { lekce: 180, test: 180, kviz: 120, karticky: 90, mapa: 90, jine: 60 };
  const Track = { secs: {}, day: '', n: 0, input: Date.now(), last: 0 };
  const dayKey = (d = today()) => new Date(d * 86400000).toISOString().slice(0, 10);
  function area() {
    const hs = decodeURIComponent(location.hash.slice(1)) || 'domu', head = hs.split('-')[0];
    if (hs === 'sprava') return null;
    if (head === 'l' || head === 'tema' || hs === 'lekce') return 'lekce';
    if (head === 'kviz' || hs === 'chyby') return 'kviz';
    if (hs === 'test') return 'test';
    if (head === 'karticky') return 'karticky';
    if (hs === 'mapa') return 'mapa';
    return 'jine';
  }
  function trackFlush(force) {
    const uid = Sync.uid; if (!uid || !window.KurzCloud || !window.KurzCloud.track) return;
    if (!Track.n && !force) return;
    const secs = Track.secs, day = Track.day, n = Track.n;
    Track.secs = {}; Track.n = 0;
    window.KurzCloud.track(uid, { email: Sync.email, created: Sync.created }, n ? day : '', secs).catch(() => {
      // offline: keep the seconds for the next try (same account and day only)
      if (Sync.uid !== uid || Track.day !== day) return;
      for (const [k, v] of Object.entries(secs)) Track.secs[k] = (Track.secs[k] || 0) + v;
      Track.n += n;
    });
  }
  function trackTick() {
    const now = Date.now(), step = Math.min(15, Math.round((now - (Track.last || now)) / 1000)); Track.last = now;
    const a = area();
    if (!Sync.uid || !a || !step || document.visibilityState !== 'visible' || document.documentElement.classList.contains('auth-open')) return;
    const pause = document.hasFocus() ? AREA_PAUSE[a] : 30;
    if (now - Track.input > pause * 1000) return;
    const d = dayKey();
    if (Track.day && d !== Track.day && Track.n) trackFlush();
    Track.day = d;
    Track.secs[a] = (Track.secs[a] || 0) + step; Track.n += step;
    if (Track.n >= 90) trackFlush();
  }
  function initTracking() {
    const seen = () => { Track.input = Date.now(); };
    for (const ev of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll', 'input']) document.addEventListener(ev, seen, { passive: true, capture: true });
    window.addEventListener('hashchange', seen);
    setInterval(trackTick, 5000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { trackTick(); trackFlush(); } else { Track.last = Date.now(); seen(); } });
    window.addEventListener('pagehide', () => { trackTick(); trackFlush(); });
  }

  function markActivity(n = 1) { const d = today(); S.days[d] = (S.days[d] || 0) + n; }
  function streak() { let d = today(), n = 0; if (!S.days[d]) d--; while (S.days[d]) { n++; d--; } return n; }

  // ---------- mastery ----------
  function qMastered(id) { const r = S.q[id]; return r && r.last === 1 && r.ok >= 1 ? (r.st >= 2 ? 1 : 0.7) : 0; }
  function cardScore(id) { const c = S.cards[id]; if (!c) return 0; return Math.min(1, c.b / 4); }
  function topicStats(t) {
    const L = t.lessons.length, done = t.lessons.filter((l) => S.lessons[l.id]).length;
    const qs = t.questions.length ? t.questions.reduce((s, q) => s + qMastered(q.id), 0) / t.questions.length : 0;
    const cs = t.flashcards.length ? t.flashcards.reduce((s, c) => s + cardScore(c.id), 0) / t.flashcards.length : 0;
    const score = (L ? done / L : 0) * 0.2 + qs * 0.5 + cs * 0.3;
    return { L, done, qs, cs, score };
  }
  function overall() { const s = C.topics.map(topicStats); return s.reduce((a, b) => a + b.score, 0) / s.length; }

  // ---------- flashcards (Leitner) ----------
  const INTERVAL = [0, 1, 2, 4, 7, 14];
  // New cards per day: the user's setting, raised automatically so every card is seen
  // before the test date (the last day before the test stays free for review).
  function newPerDay() {
    const base = S.settings.newPerDay || 25;
    if (!S.settings.testDate) return base;
    const days = Math.ceil((new Date(S.settings.testDate + 'T08:00') - Date.now()) / 86400000);
    if (days <= 0) return base;
    const d = today();
    const total = C.topics.reduce((s, t) => s + t.flashcards.length, 0);
    const seenBeforeToday = Object.entries(S.cards).filter(([id, c]) => IDX.cards[id] && c.f !== d).length;
    return Math.max(base, Math.ceil((total - seenBeforeToday) / Math.max(1, days - 1)));
  }
  function dueCards(topicId) {
    const d = today();
    const all = C.topics.filter((t) => !topicId || t.id === topicId).flatMap((t) => t.flashcards);
    const due = all.filter((c) => S.cards[c.id] && S.cards[c.id].d <= d);
    const newToday = Object.values(S.cards).filter((c) => c.f === d).length;
    const allowNew = Math.max(0, newPerDay() - newToday);
    const fresh = all.filter((c) => !S.cards[c.id] && (!topicId || true)).filter((c) => S.lessons[c.lesson] || topicId).slice(0, allowNew);
    return { due, fresh };
  }
  function dueCount() { const d = today(); return Object.values(S.cards).filter((c) => c.d <= d).length; }
  function rateCard(id, r) {
    const d = today(), now = Date.now();
    const c = S.cards[id] || { b: 0, d, f: d, n: 0 };
    if (r === 1) { c.b = 1; c.d = d; } else if (r === 2) { c.b = Math.max(1, c.b); c.d = d + 1; } else { c.b = Math.min(5, c.b + 1); c.d = d + INTERVAL[c.b]; }
    c.n = (c.n || 0) + 1; c.t = now; S.cards[id] = c; markActivity(); save();
  }

  // ---------- question grading record ----------
  function recordAnswer(qid, ok) {
    const r = S.q[qid] || { ok: 0, bad: 0, st: 0 };
    if (ok) { r.ok++; r.st = (r.st || 0) + 1; } else { r.bad++; r.st = 0; }
    r.last = ok ? 1 : 0; r.t = Date.now(); S.q[qid] = r;
    if (!ok) S.wrong[qid] = Date.now();
    else if (S.wrong[qid] && r.st >= 2) S.wrong[qid] = -Date.now();
    markActivity(); save();
  }
  const wrongList = () => Object.entries(S.wrong).filter(([id, v]) => v > 0 && IDX.questions[id]).map(([id]) => IDX.questions[id]);

  // ---------- router ----------
  const NAV = [
    { id: 'domu', label: 'Přehled', icon: 'home', tab: true },
    { id: 'lekce', label: 'Lekce', icon: 'book', tab: true },
    { id: 'karticky', label: 'Kartičky', icon: 'cards', tab: true, badge: () => dueCount() },
    { id: 'mapa', label: 'Mapa světa', icon: 'map', tab: true },
    { id: 'test', label: 'Test nanečisto', icon: 'test', tab: true },
    { id: 'chyby', label: 'Moje chyby', icon: 'redo', badge: () => wrongList().length },
    { id: 'cisla', label: 'Čísla a data', icon: 'hash' },
    { id: 'pojmy', label: 'Slovníček pojmů', icon: 'search' },
    { id: 'nastaveni', label: 'Nastavení', icon: 'gear' },
  ];
  let cleanup = null;
  function renderNav(cur) {
    const tp = document.getElementById('top-profile'); if (tp) { if (cur === 'nastaveni') tp.setAttribute('aria-current', 'page'); else tp.removeAttribute('aria-current'); }
    const side = $('#sidenav'), tab = $('#tabbar');
    side.replaceChildren(...NAV.map((n) => {
      const b = n.badge ? n.badge() : 0;
      return h('a', { class: 'nav-link', href: '#' + n.id, 'aria-current': cur === n.id ? 'page' : null }, icon(n.icon), n.label, b ? h('span', { class: 'badge' + (n.id === 'chyby' ? ' soft' : '') }, b) : null);
    }));
    tab.replaceChildren(...NAV.filter((n) => n.tab).map((n) => {
      const b = n.badge ? n.badge() : 0;
      return h('a', { href: '#' + n.id, 'aria-current': cur === n.id ? 'page' : null }, icon(n.icon), n.id === 'test' ? 'Test' : n.id === 'mapa' ? 'Mapa' : n.label, b ? h('span', { class: 'badge' }, b > 99 ? '99+' : b) : null);
    }));
  }
  function route() {
    if (!C || (window.KurzCloud && !Sync.uid)) return;
    if (cleanup) { try { cleanup(); } catch (e) { /* ignore */ } cleanup = null; }
    const hash = decodeURIComponent(location.hash.slice(1)) || 'domu';
    const main = $('#main');
    main.replaceChildren();
    let nav = hash;
    const [head, ...rest] = hash.split('-');
    const arg = rest.join('-');
    if (hash === 'domu') viewHome(main);
    else if (hash === 'lekce') viewLessons(main);
    else if (head === 'tema' && topicById(arg)) { nav = 'lekce'; viewTopic(main, topicById(arg)); }
    else if (head === 'l' && IDX.lessons[arg]) { nav = 'lekce'; viewLesson(main, IDX.lessons[arg]); }
    else if (head === 'kviz' && topicById(arg)) { nav = 'lekce'; viewTopicQuiz(main, topicById(arg)); }
    else if (head === 'karticky') { nav = 'karticky'; viewCards(main, arg && topicById(arg) ? arg : ''); }
    else if (hash === 'test') viewTestSetup(main);
    else if (hash === 'chyby') viewWrong(main);
    else if (hash === 'mapa') { cleanup = viewMap(main); }
    else if (hash === 'cisla') viewNumbers(main);
    else if (hash === 'pojmy') viewGlossary(main);
    else if (hash === 'nastaveni') viewSettings(main);
    else if (hash === 'sprava') { nav = 'nastaveni'; cleanup = viewAdmin(main); }
    else { nav = 'domu'; viewHome(main); }
    renderNav(nav);
    window.scrollTo(0, 0);
  }
  const go = (h) => { if (location.hash === '#' + h) route(); else location.hash = h; };

  // ---------- views: home ----------
  function nextStep() {
    const due = dueCount();
    if (due >= 15) return { e: 'Opakování', t: `Máš ${due} kartiček k zopakování`, p: 'Rozložené opakování je nejúčinnější způsob, jak si látku udržet. Začni jím.', href: 'karticky', b: 'Opakovat kartičky' };
    const nextL = IDX.lessonOrder.find((id) => !S.lessons[id]);
    if (nextL) { const l = IDX.lessons[nextL], t = topicById(l._topic); return { e: `${t.title} · lekce ${l._n}`, t: l.title, p: 'Přečti si lekci a hned si ověř pár otázkami, co si z ní pamatuješ.', href: 'l-' + l.id, b: 'Otevřít lekci' }; }
    const weakest = C.topics.map((t) => ({ t, s: topicStats(t).qs })).sort((a, b) => a.s - b.s)[0];
    if (weakest && weakest.s < 0.8) return { e: 'Procvičování', t: weakest.t.title, p: `Tady máš zatím zvládnuto ${pct(weakest.s)} % otázek. Projeď kvíz z tohoto tématu.`, href: 'kviz-' + weakest.t.id, b: 'Spustit kvíz' };
    return { e: 'Generálka', t: 'Test nanečisto', p: 'Látku máš prošlou. Zkus si celý test s časovým limitem jako ve škole.', href: 'test', b: 'Spustit test' };
  }
  function viewHome(main) {
    const ns = nextStep();
    const days = S.settings.testDate ? Math.ceil((new Date(S.settings.testDate + 'T08:00') - Date.now()) / 86400000) : null;
    const ov = overall();
    const lessonsLeft = IDX.lessonOrder.filter((id) => !S.lessons[id]).length;
    const st = streak();
    const lastTest = S.tests[S.tests.length - 1];
    const wrap = h('div', { class: 'wrap' },
      h('div', { class: 'page-head' }, h('h1', null, 'Příprava na průběžný test')),
      h('section', { class: 'hero' },
        h('div', { class: 'card next-step' }, h('span', { class: 'eyebrow' }, 'Doporučený další krok'), h('h3', null, ns.t), h('p', null, ns.p), h('a', { class: 'btn', href: '#' + ns.href }, ns.b, icon('right'))),
        h('div', { class: 'card countdown' },
          days != null && days >= 0
            ? [h('span', { class: 'eyebrow' }, 'Do testu zbývá'), h('div', { class: 'big' }, days), h('span', { class: 'muted' }, plural(days, 'den', 'dny', 'dní') + ' · ' + new Date(S.settings.testDate).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'long' }))]
            : [h('span', { class: 'eyebrow' }, 'Termín testu'), h('p', null, 'Zadej datum testu a kurz ti rozplánuje učení na každý den.'), h('a', { class: 'btn small', href: '#nastaveni' }, 'Nastavit datum')],
          h('div', { class: 'row', style: 'margin-top:8px' }, h('div', { class: 'bar ok', style: 'flex:1' }, h('i', { style: `width:${pct(ov)}%` })), h('b', { class: 'num' }, pct(ov) + ' %')),
          h('span', { class: 'muted', style: 'font-size:var(--t-xs)' }, 'celkem zvládnuto' + (st ? ` · ${st} ${plural(st, 'den', 'dny', 'dní')} v řadě` : '')))),
    );
    if (days != null && days > 0) {
      const due = dueCount();
      const perDay = Math.ceil(lessonsLeft / Math.max(1, days - 1));
      const items = [];
      if (lessonsLeft) items.push(['Dnes', `${Math.min(perDay, lessonsLeft)} ${plural(Math.min(perDay, lessonsLeft), 'nová lekce', 'nové lekce', 'nových lekcí')} + krátký kvíz po každé`]);
      items.push(['Dnes', `${due} ${plural(due, 'kartička', 'kartičky', 'kartiček')} k opakování${due ? '' : ' – zatím nic, nové kartičky se otevřou s lekcemi'}`]);
      if (!lessonsLeft) items.push(['Dnes', 'kvíz z nejslabšího tématu a 1 kolo slepé mapy']);
      if (days > 1) items.push(['Den před', 'test nanečisto + projít „Moje chyby“']);
      wrap.append(h('section', { class: 'card stack' }, h('h3', null, 'Plán na dnešek'), h('ul', { class: 'plan-list' }, items.map(([a, b]) => h('li', null, h('span', { class: 'mono' }, a), h('span', null, b))))));
    }
    wrap.append(
      h('section', { class: 'stack' }, h('h2', null, 'Témata'),
        h('div', { class: 'grid' }, C.topics.map((t) => {
          const s = topicStats(t);
          return h('a', { class: 'card topic-card', href: '#tema-' + t.id },
            h('div', { class: 'row' }, h('span', { class: 'eyebrow' }, 'Modul ' + t.module), h('span', { class: 'pct' }, pct(s.score) + ' %')),
            h('h3', null, t.title), h('p', null, t.summary),
            h('div', { class: 'bar' }, h('i', { style: `width:${pct(s.score)}%` })),
            h('span', { class: 'mono muted' }, `${s.done}/${s.L} lekcí · ${t.questions.length} otázek · ${t.flashcards.length} kartiček`));
        }),
        h('a', { class: 'card topic-card', href: '#mapa' }, h('div', { class: 'row' }, h('span', { class: 'eyebrow' }, 'Všechny moduly'), h('span', { class: 'pct' }, mapStats().pct + ' %')), h('h3', null, 'Politická mapa světa'), h('p', null, 'Najdi stát na slepé mapě, poznej zvýrazněný stát a nauč se skupiny G7, BRICS, EU a další.'), h('div', { class: 'bar' }, h('i', { style: `width:${mapStats().pct}%` })), h('span', { class: 'mono muted' }, `${mapStats().known} států zvládnuto`)))),
      h('section', { class: 'stack' }, h('h2', null, 'Procvičování'),
        h('div', { class: 'tiles' },
          tile('cards', 'Kartičky', `${dueCount()} k opakování dnes`, '#karticky'),
          tile('test', 'Test nanečisto', lastTest ? `poslední ${lastTest.score} %` : '30 otázek s časem', '#test'),
          tile('redo', 'Moje chyby', `${wrongList().length} otázek k opravě`, '#chyby'),
          tile('map', 'Slepá mapa', 'najdi a poznej státy', '#mapa'),
          tile('hash', 'Čísla a data', 'WPDS 2026 a další údaje', '#cisla'),
          tile('search', 'Slovníček', 'všechny pojmy na jednom místě', '#pojmy'))),
    );
    main.append(wrap);
  }
  const tile = (ic, t, s, href) => h('a', { class: 'tile', href }, icon(ic), h('b', null, t), h('span', null, s));

  // ---------- views: lessons ----------
  function viewLessons(main) {
    main.append(h('div', { class: 'wrap' },
      h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Obsah kurzu'), h('h1', null, 'Lekce'), h('p', null, 'Látka k průběžnému testu: moduly 1 a 2 celé a z modulu 3 těžba surovin a energetika. Každou lekci zakončuje krátké ověření.')),
      C.topics.map((t) => topicBlock(t))));
  }
  function topicBlock(t, open) {
    const s = topicStats(t);
    return h('section', { class: 'stack' },
      h('div', { class: 'row' }, h('div', { class: 'stack', style: 'gap:2px;flex:1;min-width:0' }, h('span', { class: 'eyebrow' }, 'Modul ' + t.module + ' · ' + pct(s.score) + ' % zvládnuto'), h('h2', null, h('a', { href: '#tema-' + t.id, style: 'color:inherit;text-decoration:none' }, t.title))),
        h('a', { class: 'btn small', href: '#kviz-' + t.id }, 'Kvíz'), h('a', { class: 'btn small', href: '#karticky-' + t.id }, 'Kartičky')),
      h('div', { class: 'lesson-list' }, t.lessons.map((l) => h('a', { class: 'lesson-row', href: '#l-' + l.id },
        h('span', { class: 'idx' }, String(l._n).padStart(2, '0')),
        h('div', { style: 'min-width:0' }, h('div', { class: 't' }, l.title), h('div', { class: 's' }, l.source || '')),
        h('span', { class: 'check', 'data-done': S.lessons[l.id] ? '1' : '0', 'aria-label': S.lessons[l.id] ? 'hotovo' : 'nezačato' }, S.lessons[l.id] ? icon('check') : null)))));
  }
  function viewTopic(main, t) {
    const s = topicStats(t);
    main.append(h('div', { class: 'wrap' },
      h('a', { class: 'back', href: '#lekce' }, icon('left'), 'Všechny lekce'),
      h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Modul ' + t.module), h('h1', null, t.title), h('p', null, t.summary)),
      h('div', { class: 'tiles' },
        h('div', { class: 'tile stat' }, h('span', null, 'Lekce'), h('b', { class: 'num' }, `${s.done} / ${s.L}`)),
        h('div', { class: 'tile stat' }, h('span', null, 'Otázky zvládnuté'), h('b', { class: 'num' }, pct(s.qs) + ' %')),
        h('div', { class: 'tile stat' }, h('span', null, 'Kartičky zapamatované'), h('b', { class: 'num' }, pct(s.cs) + ' %'))),
      topicBlock(t)));
  }

  function renderBlock(b) {
    switch (b.type) {
      case 'text': return h('div', { class: 'blk-text', html: md(b.md) });
      case 'keypoints': return h('div', { class: 'blk-key' }, h('h4', null, b.title || 'Zapamatuj si'), h('ul', null, (b.items || []).map((i) => h('li', { html: mdInline(i) }))));
      case 'definition': return h('dl', { class: 'blk-def' }, h('dt', null, b.term), h('dd', { html: mdInline(b.md) }));
      case 'table': return h('div', { class: 'blk-table' }, b.title ? h('h4', null, b.title) : null, h('div', { class: 'tbl' }, h('table', null, h('thead', null, h('tr', null, (b.headers || []).map((x) => h('th', { html: mdInline(x) })))), h('tbody', null, (b.rows || []).map((r) => h('tr', null, r.map((x) => h('td', { html: mdInline(x) }))))))));
      case 'steps': return h('div', { class: 'blk-steps' }, b.title ? h('h4', null, b.title) : null, h('ol', null, (b.items || []).map((i) => h('li', null, h('div', null, i.label ? h('b', null, i.label) : null, h('span', { html: mdInline(i.md || i.text || '') }))))));
      case 'compare': return h('div', { class: 'blk-compare' }, [b.left, b.right].filter(Boolean).map((s) => h('div', null, h('h4', null, s.title), h('ul', null, (s.items || []).map((i) => h('li', { html: mdInline(i) }))))));
      case 'tip': return h('div', { class: 'blk-tip' }, icon('bulb'), h('div', { html: mdInline(b.md || b.text || '') }));
      default: return b.md ? h('div', { class: 'blk-text', html: md(b.md) }) : null;
    }
  }
  function viewLesson(main, l) {
    const t = topicById(l._topic);
    const idx = t.lessons.indexOf(l);
    const prev = t.lessons[idx - 1], next = t.lessons[idx + 1];
    const checkQs = shuffle(t.questions.filter((q) => q.lesson === l.id)).slice(0, 5);
    const wrap = h('div', { class: 'wrap' },
      h('a', { class: 'back', href: '#tema-' + t.id }, icon('left'), t.title),
      h('article', { class: 'lesson lesson-sheet' },
        h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, `Modul ${t.module} · lekce ${l._n} z ${t.lessons.length}`), h('h1', null, l.title), l.source ? h('span', { class: 'src' }, 'Zdroj: ' + l.source) : null),
        (l.blocks || []).map(renderBlock),
        h('div', { class: 'lesson-foot' },
          prev ? h('a', { class: 'btn ghost', href: '#l-' + prev.id }, icon('left'), 'Předchozí') : h('span'),
          checkQs.length
            ? h('button', { class: 'btn accent', onclick: () => startCheck() }, 'Ověřit si lekci (' + checkQs.length + ' ' + plural(checkQs.length, 'otázka', 'otázky', 'otázek') + ')')
            : h('button', { class: 'btn accent', onclick: () => { S.lessons[l.id] = Date.now(); markActivity(); save(); go(next ? 'l-' + next.id : 'tema-' + t.id); } }, 'Označit jako hotové'))));
    main.append(wrap);
    function startCheck() {
      main.replaceChildren();
      runQuiz(main, {
        title: 'Ověření: ' + l.title, back: { href: 'l-' + l.id, label: 'Zpět do lekce' }, questions: checkQs, mode: 'practice',
        onDone: (res) => {
          S.lessons[l.id] = Date.now(); save();
          return [
            next ? h('a', { class: 'btn primary', href: '#l-' + next.id }, 'Další lekce: ' + next.title, icon('right')) : h('a', { class: 'btn primary', href: '#kviz-' + t.id }, 'Kvíz z celého tématu', icon('right')),
            h('a', { class: 'btn', href: '#l-' + l.id, onclick: (e) => { e.preventDefault(); route(); } }, 'Zpět do lekce'),
          ];
        },
      });
    }
  }

  // ---------- quiz engine ----------
  const TYPE_LABEL = { mc: 'Vyber jednu odpověď', multi: 'Vyber všechny správné', tf: 'Pravda, nebo nepravda?', match: 'Přiřaď dvojice', order: 'Seřaď správně', cloze: 'Doplň' };
  function makeQuestion(q, opts) {
    const exam = opts.mode === 'exam';
    const box = h('div', { class: 'opts' });
    let answer = opts.saved ?? null; // current answer
    let locked = false;
    const onChange = () => opts.onChange && opts.onChange(answer);
    let grade = () => false, reveal = () => {}, answered = () => answer != null;
    const letters = 'ABCDEFGH';

    if (q.type === 'mc' || q.type === 'multi') {
      const order = opts.order || shuffle(q.options.map((_, i) => i));
      opts.setOrder && opts.setOrder(order);
      const multi = q.type === 'multi';
      if (multi && !Array.isArray(answer)) answer = answer ? answer : [];
      const btns = order.map((oi, k) => {
        const b = h('button', { class: 'opt', type: 'button', 'aria-pressed': multi ? String(answer.includes(oi)) : String(answer === oi) }, h('span', { class: 'k' }, letters[k]), h('span', { html: mdInline(q.options[oi]) }));
        b.addEventListener('click', () => {
          if (locked) return;
          if (multi) { answer = answer.includes(oi) ? answer.filter((x) => x !== oi) : [...answer, oi]; b.setAttribute('aria-pressed', String(answer.includes(oi))); }
          else { answer = oi; btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); if (!exam && opts.instant) opts.instant(); }
          onChange();
        });
        b._oi = oi; return b;
      });
      box.append(...btns);
      answered = () => (multi ? answer && answer.length > 0 : answer != null);
      grade = () => (multi ? answer.length === q.answers.length && q.answers.every((a) => answer.includes(a)) : answer === q.answer);
      reveal = () => { locked = true; btns.forEach((b) => { const right = multi ? q.answers.includes(b._oi) : b._oi === q.answer; const chosen = multi ? answer.includes(b._oi) : answer === b._oi; if (right) b.classList.add('is-ok'); else if (chosen) b.classList.add('is-bad'); b.disabled = true; }); };
    } else if (q.type === 'tf') {
      box.className = 'tf';
      const mk = (val, label) => { const b = h('button', { class: 'opt', type: 'button', 'aria-pressed': String(answer === val) }, label); b.addEventListener('click', () => { if (locked) return; answer = val; [bt, bf].forEach((x) => x.setAttribute('aria-pressed', String(x === b))); onChange(); if (!exam && opts.instant) opts.instant(); }); b._v = val; return b; };
      const bt = mk(true, 'Pravda'), bf = mk(false, 'Nepravda');
      box.append(bt, bf);
      grade = () => answer === q.answer;
      reveal = () => { locked = true; [bt, bf].forEach((b) => { if (b._v === q.answer) b.classList.add('is-ok'); else if (answer === b._v) b.classList.add('is-bad'); b.disabled = true; }); };
    } else if (q.type === 'match') {
      box.className = 'match';
      const n = q.pairs.length;
      const rightOrder = opts.order || shuffle(q.pairs.map((_, i) => i));
      opts.setOrder && opts.setOrder(rightOrder);
      if (!Array.isArray(answer)) answer = new Array(n).fill(null); // answer[leftIndex] = rightIndex (original)
      let selLeft = null;
      const L = q.pairs.map((p, i) => h('button', { class: 'opt', type: 'button' }, h('span', { class: 'k' }), h('span', { html: mdInline(p[0]) })));
      const R = rightOrder.map((ri) => { const b = h('button', { class: 'opt', type: 'button' }, h('span', { class: 'k' }), h('span', { html: mdInline(q.pairs[ri][1]) })); b._ri = ri; return b; });
      const paint = () => {
        L.forEach((b, i) => { b.classList.toggle('sel', selLeft === i); b.querySelector('.k').textContent = answer[i] != null ? String(i + 1) : ''; });
        R.forEach((b) => { const li = answer.indexOf(b._ri); b.querySelector('.k').textContent = li >= 0 ? String(li + 1) : ''; });
      };
      L.forEach((b, i) => b.addEventListener('click', () => { if (locked) return; if (answer[i] != null) { answer[i] = null; selLeft = i; } else selLeft = selLeft === i ? null : i; paint(); onChange(); }));
      R.forEach((b) => b.addEventListener('click', () => { if (locked) return; const cur = answer.indexOf(b._ri); if (cur >= 0) { answer[cur] = null; paint(); onChange(); return; } if (selLeft == null) { const free = answer.indexOf(null); if (free < 0) return; selLeft = free; } answer[selLeft] = b._ri; selLeft = answer.indexOf(null) >= 0 ? answer.indexOf(null) : null; paint(); onChange(); }));
      L.forEach((b, i) => { b.querySelector('.k').textContent = ''; });
      selLeft = answer.indexOf(null) >= 0 ? answer.indexOf(null) : null;
      box.append(h('div', { class: 'match-col' }, L), h('div', { class: 'match-col' }, R));
      paint();
      answered = () => answer.every((x) => x != null);
      grade = () => answer.every((ri, li) => ri === li);
      reveal = () => { locked = true; L.forEach((b, i) => { b.classList.add(answer[i] === i ? 'is-ok' : 'is-bad'); b.disabled = true; }); R.forEach((b) => { const li = answer.indexOf(b._ri); b.classList.add(li === b._ri ? 'is-ok' : 'is-bad'); b.disabled = true; }); };
      opts.extraReveal = () => h('div', { class: 'stack', style: 'gap:4px;font-size:var(--t-sm)' }, h('b', null, 'Správně:'), q.pairs.map((p) => h('div', { html: `${mdInline(p[0])} → ${mdInline(p[1])}` })));
    } else if (q.type === 'order') {
      box.className = 'order-list';
      if (!Array.isArray(answer)) { let o = shuffle(q.items.map((_, i) => i)); if (o.every((x, i) => x === i) && o.length > 1) o = o.reverse(); answer = o; }
      const draw = () => {
        box.replaceChildren(...answer.map((ii, pos) => {
          const row = h('div', { class: 'order-item' }, h('span', { class: 'mono muted' }, pos + 1 + '.'), h('span', { class: 't', html: mdInline(q.items[ii]) }),
            h('span', { class: 'mv' },
              h('button', { type: 'button', 'aria-label': 'Posunout nahoru', disabled: locked || pos === 0, onclick: () => { [answer[pos - 1], answer[pos]] = [answer[pos], answer[pos - 1]]; draw(); onChange(); } }, icon('up')),
              h('button', { type: 'button', 'aria-label': 'Posunout dolů', disabled: locked || pos === answer.length - 1, onclick: () => { [answer[pos + 1], answer[pos]] = [answer[pos], answer[pos + 1]]; draw(); onChange(); } }, icon('down'))));
          if (locked) row.classList.add(ii === pos ? 'is-ok' : 'is-bad');
          return row;
        }));
      };
      draw();
      answered = () => true;
      grade = () => answer.every((ii, pos) => ii === pos);
      reveal = () => { locked = true; draw(); };
      opts.extraReveal = () => h('div', { class: 'stack', style: 'gap:2px;font-size:var(--t-sm)' }, h('b', null, 'Správné pořadí:'), q.items.map((it, i) => h('div', { html: `${i + 1}. ${mdInline(it)}` })));
      setTimeout(onChange, 0);
    } else if (q.type === 'cloze') {
      box.className = 'stack';
      const inp = h('input', { class: 'cloze-in', id: 'cloze-' + q.id, type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'Napiš odpověď…', value: answer || '' });
      inp.addEventListener('input', () => { answer = inp.value; onChange(); });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !exam && opts.instant) { e.preventDefault(); opts.instant(); } });
      box.append(inp);
      answered = () => answer && answer.trim().length > 0;
      grade = () => { const a = norm(answer || ''); return [q.answer, ...(q.accept || [])].some((x) => norm(x) === a); };
      reveal = () => { locked = true; inp.disabled = true; inp.classList.add(grade() ? 'is-ok' : 'is-bad'); };
      opts.extraReveal = () => h('div', null, 'Správná odpověď: ', h('b', null, q.answer));
      setTimeout(() => { if (!exam) inp.focus({ preventScroll: true }); }, 50);
    }
    const qtext = q.type === 'cloze' ? q.q.replace(/_{3,}/g, '______') : q.q;
    const el = h('div', { class: 'qcard' }, h('span', { class: 'qtype' }, TYPE_LABEL[q.type] || ''), h('div', { class: 'qtext', html: mdInline(qtext) }), box);
    return { el, grade, reveal, answered: () => !!answered(), get answer() { return answer; }, opts };
  }

  function runQuiz(main, cfg) {
    const qs = cfg.questions;
    const exam = cfg.mode === 'exam';
    const answers = new Array(qs.length).fill(null);
    const orders = new Array(qs.length).fill(null);
    const results = new Array(qs.length).fill(null);
    let i = 0, timerId = null, endAt = exam && cfg.minutes ? Date.now() + cfg.minutes * 60000 : 0;
    const wrap = h('div', { class: 'wrap' });
    main.append(wrap);
    const top = h('div', { class: 'quiz-top' });
    const body = h('div', { class: 'card stack', style: 'gap:18px' });
    const navEl = exam ? h('div', { class: 'qnav' }) : null;
    wrap.append(
      h('a', { class: 'back', href: '#' + cfg.back.href }, icon('left'), cfg.back.label),
      h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, exam ? 'Test nanečisto' : 'Procvičování'), h('h2', null, cfg.title)),
      top, body, navEl || '');
    // the top row is built once and only its texts change, so the timer never blinks out and nothing shifts
    const counter = h('span', { class: 'mono qcount' });
    const barFill = h('i');
    const timerEl = exam && endAt ? h('span', { class: 'timer', role: 'timer' }) : null;
    const scoreEl = timerEl ? null : h('span', { class: 'mono muted qscore' });
    top.append(counter, h('div', { class: 'bar' }, barFill), timerEl || scoreEl);
    if (timerEl) {
      const tick = () => { const left = Math.max(0, endAt - Date.now()); timerEl.textContent = `${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}`; timerEl.classList.toggle('low', left < 120000); if (left <= 0) { clearInterval(timerId); finish(); } };
      tick();
      timerId = setInterval(tick, 1000);
      cleanup = () => clearInterval(timerId);
    }
    function drawTop() {
      const done = exam ? answers.filter((a, k) => a != null && (!Array.isArray(a) || a.length)).length : results.filter((r) => r != null).length;
      counter.textContent = `${i + 1} / ${qs.length}`;
      barFill.style.width = `${(done / qs.length) * 100}%`;
      if (scoreEl) scoreEl.textContent = `${results.filter((r) => r === true).length} ✓`;
      if (navEl) navEl.replaceChildren(...qs.map((_, k) => h('button', { type: 'button', 'data-a': answers[k] != null && (!Array.isArray(answers[k]) || answers[k].some((x) => x != null)) ? '1' : '0', 'aria-current': k === i ? 'true' : 'false', onclick: () => { i = k; show(); } }, k + 1)));
    }
    function show() {
      const q = qs[i];
      let checked = results[i] != null;
      const qo = { mode: cfg.mode, saved: answers[i], order: orders[i], setOrder: (o) => (orders[i] = o), onChange: (a) => { answers[i] = Array.isArray(a) ? a.slice() : a; if (exam) drawTop(); updateBtn(); } };
      const Q = makeQuestion(q, qo);
      const fb = h('div');
      const actions = h('div', { class: 'qactions' });
      const checkBtn = h('button', { class: 'btn primary', type: 'button' }, 'Zkontrolovat');
      const nextBtn = h('button', { class: 'btn primary', type: 'button' }, i < qs.length - 1 ? 'Další otázka' : 'Výsledky', icon('right'));
      const prevBtn = h('button', { class: 'btn ghost', type: 'button', disabled: i === 0 }, icon('left'), 'Předchozí');
      const doCheck = () => {
        if (checked || !Q.answered()) return;
        checked = true;
        const ok = Q.grade(); results[i] = ok; Q.reveal();
        if (!cfg.noRecord) recordAnswer(q.id, ok);
        fb.replaceChildren(h('div', { class: 'feedback ' + (ok ? 'ok' : 'bad'), role: 'status' }, h('b', null, ok ? 'Správně!' : 'Špatně'), !ok && Q.opts.extraReveal ? Q.opts.extraReveal() : null, q.explain ? h('div', { html: mdInline(q.explain) }) : null));
        actions.replaceChildren(nextBtn); nextBtn.focus({ preventScroll: true }); drawTop();
      };
      qo.instant = doCheck;
      const updateBtn = () => { checkBtn.disabled = !Q.answered(); };
      checkBtn.addEventListener('click', doCheck);
      nextBtn.addEventListener('click', () => { if (exam) { if (i < qs.length - 1) { i++; show(); } else finish(); } else if (i < qs.length - 1) { i++; show(); } else finish(); });
      prevBtn.addEventListener('click', () => { if (i > 0) { i--; show(); } });
      if (exam) {
        actions.replaceChildren(prevBtn, h('span', { class: 'spacer' }), i < qs.length - 1 ? nextBtn : h('button', { class: 'btn accent', type: 'button', onclick: () => confirmFinish() }, 'Odevzdat test'));
        if (i < qs.length - 1) actions.append(h('button', { class: 'btn ghost', type: 'button', onclick: () => confirmFinish() }, 'Odevzdat'));
      } else if (checked) { Q.reveal(); actions.replaceChildren(nextBtn); } else {
        const instantType = q.type === 'mc' || q.type === 'tf';
        actions.replaceChildren(...(instantType ? [] : [checkBtn]));
        if (instantType) actions.append(h('span', { class: 'muted', style: 'font-size:var(--t-xs);align-self:center' }, 'Klepni na odpověď'));
      }
      updateBtn();
      body.replaceChildren(Q.el, fb, actions);
      drawTop();
    }
    function confirmFinish() {
      const unanswered = answers.filter((a) => a == null || (Array.isArray(a) && (!a.length || a.some((x) => x == null)))).length;
      if (!unanswered) return finish();
      const box = h('div', { class: 'feedback bad' }, h('b', null, `Nemáš zodpovězeno ${unanswered} ${plural(unanswered, 'otázku', 'otázky', 'otázek')}.`), h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: () => box.remove() }, 'Pokračovat v testu'), h('button', { class: 'btn small accent', onclick: () => finish() }, 'Přesto odevzdat')));
      body.append(box);
    }
    function finish() {
      clearInterval(timerId);
      if (exam) {
        qs.forEach((q, k) => { const Q = makeQuestion(q, { mode: 'exam', saved: answers[k], order: orders[k] }); const ok = Q.answered() ? Q.grade() : false; results[k] = ok; recordAnswer(q.id, ok); });
      }
      const ok = results.filter((r) => r === true).length;
      const score = pct(ok / qs.length);
      const byTopic = {};
      qs.forEach((q, k) => { const t = q._topic; byTopic[t] = byTopic[t] || { ok: 0, n: 0 }; byTopic[t].n++; if (results[k]) byTopic[t].ok++; });
      if (exam) { S.tests.push({ ts: Date.now(), score, ok, n: qs.length, byTopic }); S.tests = S.tests.slice(-40); save(); }
      const grade = score >= 90 ? ['1', 'Výborně'] : score >= 75 ? ['2', 'Velmi dobře'] : score >= 60 ? ['3', 'Dobře'] : ['4', 'Nedostatečně'];
      wrap.replaceChildren(...[
        h('a', { class: 'back', href: '#' + cfg.back.href }, icon('left'), cfg.back.label),
        h('div', { class: 'card result-hero' }, ring(ok / qs.length, score + ' %'),
          h('div', { class: 'stack', style: 'gap:6px' }, h('span', { class: 'eyebrow' }, exam ? 'Výsledek testu nanečisto' : 'Výsledek'), h('div', { class: 'grade' }, `${ok} z ${qs.length} správně`),
            exam ? h('div', null, `Podle stupnice předmětu: `, h('b', null, `${grade[0]} – ${grade[1]}`)) : null,
            h('div', { class: 'row' }, cfg.onDone ? cfg.onDone({ ok, n: qs.length }) : null, results.some((r) => r === false) ? h('button', { class: 'btn', onclick: () => { main.replaceChildren(); runQuiz(main, { ...cfg, mode: 'practice', title: 'Oprava chyb', questions: qs.filter((_, k) => results[k] === false) }); } }, 'Zopakovat chybné') : null))),
        Object.keys(byTopic).length > 1 ? h('section', { class: 'card stack' }, h('h3', null, 'Podle témat'), Object.entries(byTopic).map(([tid, v]) => h('div', { class: 'stack', style: 'gap:4px' }, h('div', { class: 'row' }, h('span', { style: 'flex:1;min-width:0' }, topicById(tid).title), h('b', { class: 'num' }, `${v.ok}/${v.n}`)), h('div', { class: 'bar ' + (v.ok / v.n >= 0.75 ? 'ok' : '') }, h('i', { style: `width:${(v.ok / v.n) * 100}%` }))))) : null,
        exam ? h('section', { class: 'stack' }, h('h3', null, 'Projdi si odpovědi'), qs.map((q, k) => { const Q = makeQuestion(q, { mode: 'exam', saved: answers[k], order: orders[k] }); Q.reveal(); return h('div', { class: 'card stack' }, h('span', { class: 'mono ' + (results[k] ? '' : 'muted') }, `${k + 1}. ${results[k] ? '✓ správně' : '✗ špatně'}`), Q.el, !results[k] && Q.opts.extraReveal ? Q.opts.extraReveal() : null, q.explain ? h('div', { class: 'muted', html: mdInline(q.explain) }) : null); })) : null,
      ].filter(Boolean));
      window.scrollTo(0, 0);
      renderNav(location.hash.slice(1).split('-')[0] === 'test' ? 'test' : '');
    }
    show();
  }
  function ring(frac, label) {
    const r = 54, c = 2 * Math.PI * r;
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 132 132'); s.setAttribute('class', 'ring');
    s.innerHTML = `<circle cx="66" cy="66" r="${r}" fill="none" stroke="var(--surface-2)" stroke-width="12"/><circle cx="66" cy="66" r="${r}" fill="none" stroke="${frac >= 0.6 ? 'var(--ok)' : 'var(--bad)'}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${c * frac} ${c}" transform="rotate(-90 66 66)"/><text x="66" y="74" text-anchor="middle" font-size="26">${esc(label)}</text>`;
    return s;
  }

  function viewTopicQuiz(main, t) {
    // prefer questions not yet mastered, then mix in the rest
    const weak = shuffle(t.questions.filter((q) => !qMastered(q.id)));
    const strong = shuffle(t.questions.filter((q) => qMastered(q.id)));
    const qs = [...weak, ...strong].slice(0, 15);
    runQuiz(main, { title: t.title, back: { href: 'tema-' + t.id, label: t.title }, questions: shuffle(qs), mode: 'practice', onDone: () => [h('a', { class: 'btn primary', href: '#kviz-' + t.id, onclick: (e) => { e.preventDefault(); route(); } }, 'Další kolo')] });
  }

  // ---------- test nanečisto ----------
  function viewTestSetup(main) {
    let n = 30, minutes = 30, scope = 'all';
    const last = S.tests.slice(-5).reverse();
    const wrap = h('div', { class: 'wrap' },
      h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Generálka'), h('h1', null, 'Test nanečisto'), h('p', null, 'Náhodné otázky ze všech témat. Výsledek uvidíš až po odevzdání, stejně jako ve škole. Hodnotí se podle stupnice předmětu: 90 % výborně, 75 % velmi dobře, 60 % dobře.')),
      h('div', { class: 'card stack', style: 'gap:18px' },
        segField('Počet otázek', [[15, '15'], [30, '30'], [45, '45']], n, (v) => (n = v)),
        segField('Časový limit', [[0, 'bez limitu'], [20, '20 min'], [30, '30 min'], [45, '45 min']], minutes, (v) => (minutes = v)),
        segField('Rozsah', [['all', 'vše'], ...C.topics.map((t) => [t.id, short(t)]), ['mapa', 'Politická mapa']], scope, (v) => (scope = v)),
        h('div', null, h('button', { class: 'btn accent', onclick: () => start() }, 'Spustit test', icon('right')))),
      last.length ? h('section', { class: 'card stack' }, h('h3', null, 'Poslední pokusy'), h('table', { class: 'num-table' }, h('tbody', null, last.map((t) => h('tr', null, h('td', null, new Date(t.ts).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })), h('td', null, `${t.ok}/${t.n}`), h('td', { class: 'v' }, t.score + ' %')))))) : null);
    main.append(wrap);
    async function start() {
      try { await loadWorld(); registerMapQuestions(); } catch (e) { /* map questions optional */ }
      if (scope === 'mapa') {
        const qs = mapExamQuestions(n);
        main.replaceChildren();
        runQuiz(main, { title: `${qs.length} otázek z politické mapy`, back: { href: 'test', label: 'Test nanečisto' }, questions: qs, mode: 'exam', minutes, onDone: () => [h('a', { class: 'btn primary', href: '#test' }, 'Nový test')] });
        return;
      }
      const pool = C.topics.filter((t) => scope === 'all' || t.id === scope);
      // political map (regions + territories) makes ~15 % of a full test
      const mapQs = scope === 'all' ? mapExamQuestions(Math.round(n * 0.15)) : [];
      const m = n - mapQs.length;
      const total = pool.reduce((s, t) => s + t.questions.length, 0);
      let qs = [];
      pool.forEach((t) => { const k = Math.max(1, Math.round((m * t.questions.length) / total)); qs.push(...shuffle(t.questions).slice(0, k)); });
      if (qs.length < m) { const have = new Set(qs.map((q) => q.id)); qs.push(...shuffle(pool.flatMap((t) => t.questions).filter((q) => !have.has(q.id))).slice(0, m - qs.length)); }
      qs = shuffle([...shuffle(qs).slice(0, m), ...mapQs]);
      main.replaceChildren();
      runQuiz(main, { title: `${qs.length} otázek`, back: { href: 'test', label: 'Test nanečisto' }, questions: qs, mode: 'exam', minutes, onDone: () => [h('a', { class: 'btn primary', href: '#test' }, 'Nový test')] });
    }
  }
  function segField(label, options, cur, onSel) {
    const seg = h('div', { class: 'seg', role: 'group', 'aria-label': label });
    options.forEach(([v, l]) => { const b = h('button', { type: 'button', 'aria-pressed': String(v === cur) }, l); b.addEventListener('click', () => { $$('button', seg).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); onSel(v); }); seg.append(b); });
    return h('div', { class: 'field' }, h('label', null, label), seg);
  }

  // ---------- wrong answers ----------
  function viewWrong(main) {
    const list = wrongList();
    if (!list.length) {
      main.append(h('div', { class: 'wrap' }, h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Oprava chyb'), h('h1', null, 'Moje chyby')), h('div', { class: 'card empty' }, h('b', null, 'Zatím žádné chyby k opravě.'), h('p', null, 'Každá otázka, kterou zodpovíš špatně, se sem uloží. Odsud zmizí, až ji dvakrát za sebou zodpovíš správně.'), h('a', { class: 'btn', href: '#lekce' }, 'K lekcím'))));
      return;
    }
    runQuiz(main, { title: `${list.length} ${plural(list.length, 'otázka', 'otázky', 'otázek')} k opravě`, back: { href: 'domu', label: 'Přehled' }, questions: shuffle(list).slice(0, 20), mode: 'practice', onDone: () => [h('a', { class: 'btn primary', href: '#chyby', onclick: (e) => { e.preventDefault(); route(); } }, 'Další kolo')] });
  }

  // ---------- flashcards view ----------
  function viewCards(main, topicId) {
    const { due, fresh } = dueCards(topicId);
    let queue = shuffle(due).concat(fresh);
    const total = queue.length;
    let done = 0;
    const wrap = h('div', { class: 'wrap' });
    main.append(wrap);
    const boxesCount = [0, 0, 0, 0, 0, 0];
    C.topics.filter((t) => !topicId || t.id === topicId).forEach((t) => t.flashcards.forEach((c) => { const s = S.cards[c.id]; boxesCount[s ? s.b : 0]++; }));
    const head = h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Rozložené opakování'), h('h1', null, topicId ? 'Kartičky: ' + topicById(topicId).title : 'Kartičky'),
      h('p', null, 'Kartička se otočí klepnutím. Pak ohodnoť, jak dobře odpověď umíš: co nevíš, uvidíš brzy znovu, co umíš, až za několik dní. Nové kartičky se odemykají s přečtenými lekcemi.'));
    const filt = h('div', { class: 'chips' }, h('a', { class: 'chip', href: '#karticky', 'aria-pressed': String(!topicId) }, 'Všechna témata'), C.topics.map((t) => h('a', { class: 'chip', href: '#karticky-' + t.id, 'aria-pressed': String(topicId === t.id) }, short(t))));
    const boxes = h('div', { class: 'boxes' }, ['nové', '1', '2', '3', '4', 'umím'].map((l, k) => h('div', null, h('b', null, boxesCount[k]), h('span', null, k === 0 ? 'nenaučené' : k === 5 ? 'umím' : 'přihrádka ' + l))));
    const stage = h('div', { class: 'stack', style: 'gap:16px' });
    wrap.append(head, filt, stage, h('div', { class: 'card stack' }, h('span', { class: 'eyebrow' }, 'Přihrádky (Leitnerův systém)'), boxes));
    function next() {
      if (!queue.length) {
        const none = total === 0;
        stage.replaceChildren(h('div', { class: 'card empty' }, h('b', null, none ? 'Na dnes je hotovo.' : `Hotovo! Za tebou: ${done} ${plural(done, 'kartička', 'kartičky', 'kartiček')}.`),
          h('p', null, none ? (Object.keys(S.lessons).length || topicId ? 'Žádné kartičky teď nečekají na opakování. Přijď zítra, nebo si přečti další lekci.' : 'Kartičky se odemknou, až si přečteš první lekci. Nebo si vyber téma nahoře a začni rovnou.') : 'Další opakování ti kurz připraví podle tvých odpovědí.'),
          h('div', { class: 'row', style: 'justify-content:center' }, h('a', { class: 'btn', href: '#domu' }, 'Přehled'), !none ? null : h('a', { class: 'btn primary', href: '#lekce' }, 'K lekcím'))));
        renderNav('karticky');
        return;
      }
      const c = queue.shift();
      const t = topicById(c._topic);
      const isNew = !S.cards[c.id];
      const fc = h('button', { class: 'fc', type: 'button', 'aria-label': 'Otočit kartičku' },
        h('div', { class: 'fc-face front' }, h('div', { class: 'eyebrow' }, h('span', null, short(t)), h('span', null, isNew ? 'nová' : `přihrádka ${S.cards[c.id].b}`)), h('div', { class: 'fc-front', html: mdInline(c.front) }), h('div', { class: 'fc-hint' }, 'Klepni pro otočení')),
        h('div', { class: 'fc-face back' }, h('div', { class: 'eyebrow' }, h('span', null, 'Odpověď'), h('span', null, `${done + 1}/${total}`)), h('div', { class: 'fc-back', html: md(c.back) }), h('div', { class: 'fc-hint' }, '← nevím · potáhni kartičku · vím →')));
      const rate = h('div', { class: 'rate', hidden: true },
        h('button', { class: 'btn r1', type: 'button', onclick: () => doRate(1) }, 'Nevím', h('small', null, 'znovu teď')),
        h('button', { class: 'btn r2', type: 'button', onclick: () => doRate(2) }, 'Napůl', h('small', null, 'zítra')),
        h('button', { class: 'btn r3', type: 'button', onclick: () => doRate(3) }, 'Vím', h('small', null, 'za ' + INTERVAL[Math.min(5, (S.cards[c.id]?.b || 0) + 1)] + ' ' + plural(INTERVAL[Math.min(5, (S.cards[c.id]?.b || 0) + 1)], 'den', 'dny', 'dní'))));
      let suppressClick = false, drag = null, rated = false;
      const flip = (instant) => { if (suppressClick) return; fc.style.transform = ''; fc.style.transition = ''; fc.classList.toggle('instant', instant === true); fc.classList.toggle('flipped'); if (fc.classList.contains('flipped')) rate.hidden = false; };
      fc.addEventListener('click', flip);
      // Direct manipulation (after flip): card follows the finger 1:1; release velocity is projected forward
      // (Apple's deceleration projection) to decide throw vs. spring back. Right = knew, left = didn't.
      const [r1, , r3] = rate.children;
      const base = () => (fc.classList.contains('flipped') ? ' rotateY(180deg)' : '');
      const project = (v, d = 0.99) => ((v / 1000) * d) / (1 - d);
      const settle = () => fc.addEventListener('transitionend', () => { if (!drag) { fc.style.transform = ''; fc.style.transition = ''; } }, { once: true });
      fc.addEventListener('pointerdown', (e) => {
        if (drag || !fc.classList.contains('flipped') || e.button > 0 || rated) return;
        drag = { x0: e.clientX, id: e.pointerId, hist: [[e.clientX, e.timeStamp]], live: false };
      });
      fc.addEventListener('pointermove', (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const dx = e.clientX - drag.x0;
        if (!drag.live) { if (Math.abs(dx) < 10) return; drag.live = true; try { fc.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } fc.style.transition = 'none'; }
        drag.hist.push([e.clientX, e.timeStamp]); if (drag.hist.length > 6) drag.hist.shift();
        fc.style.transform = `translateX(${dx}px) rotate(${dx / 30}deg)` + base();
        r1.classList.toggle('lit', dx < -60); r3.classList.toggle('lit', dx > 60);
      });
      const endDrag = (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag; drag = null;
        if (!d.live) return;
        suppressClick = true; setTimeout(() => (suppressClick = false), 350);
        r1.classList.remove('lit'); r3.classList.remove('lit');
        const dx = e.clientX - d.x0;
        const [xa, ta] = d.hist[0], [xb, tb] = d.hist[d.hist.length - 1];
        const v = tb > ta ? ((xb - xa) / (tb - ta)) * 1000 : 0;
        const landing = dx + project(v);
        if (Math.abs(landing) > 160) {
          const dir = Math.sign(landing);
          fc.style.transition = 'transform .32s cubic-bezier(.2, .8, .2, 1), opacity .3s ease';
          fc.style.transform = `translateX(${dir * window.innerWidth}px) rotate(${dir * 16}deg)` + base();
          fc.style.opacity = '0';
          setTimeout(() => doRate(dir > 0 ? 3 : 1), 240);
        } else {
          fc.style.transition = 'transform .5s cubic-bezier(.34, 1.4, .64, 1)';
          fc.style.transform = base().trim() || 'none';
          settle();
        }
      };
      fc.addEventListener('pointerup', endDrag);
      fc.addEventListener('pointercancel', endDrag);
      const onKey = (e) => { if (e.target.closest && e.target.closest('input,textarea')) return; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(true); } else if (fc.classList.contains('flipped') && ['1', '2', '3'].includes(e.key)) doRate(+e.key); };
      document.addEventListener('keydown', onKey);
      cleanup = () => document.removeEventListener('keydown', onKey);
      function doRate(r) {
        if (rated) return; rated = true;
        document.removeEventListener('keydown', onKey);
        rateCard(c.id, r); done++;
        if (r === 1) queue.splice(Math.min(queue.length, 4), 0, c);
        next();
      }
      const remaining = queue.length + 1;
      stage.replaceChildren(h('div', { class: 'quiz-top' }, h('span', { class: 'mono' }, `zbývá ${remaining}`), h('div', { class: 'bar' }, h('i', { style: `width:${total ? (done / (done + remaining)) * 100 : 0}%` }))), h('div', { class: 'fc-stage' }, fc), rate);
    }
    next();
  }

  // ---------- numbers ----------
  function viewNumbers(main) {
    const nums = C.topics.flatMap((t) => (t.numbers || []).map((n) => ({ ...n, _topic: t.id })));
    const wrap = h('div', { class: 'wrap' }, h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Data'), h('h1', null, 'Čísla a data'), h('p', null, 'Údaje, které se v testu hodí: hlavně z World Population Data Sheet 2026. Nejdřív si je projdi, pak si zahraj odhadovačku.')));
    main.append(wrap);
    if (!nums.length) { wrap.append(h('div', { class: 'card empty' }, 'Čísla se doplňují.')); return; }
    const game = h('div', { class: 'card stack' });
    wrap.append(game, h('section', { class: 'card' }, h('h3', null, 'Tahák'), h('table', { class: 'num-table' }, h('tbody', null, nums.map((n) => h('tr', null, h('td', null, n.label, h('div', { class: 'mono muted' }, n.source || '')), h('td', { class: 'v' }, fmtNum(n.value) + (n.unit ? ' ' + n.unit : ''))))))));
    let score = 0, round = 0;
    const play = () => {
      const n = nums[Math.floor(Math.random() * nums.length)];
      const v = n.value;
      if (typeof v !== 'number') return play();
      const dec = String(v).includes('.') ? String(v).split('.')[1].length : 0;
      const fm = (x) => Number(x.toFixed(dec));
      const set = new Set([v]);
      const factors = shuffle([0.5, 0.7, 1.35, 1.6, 2, 0.8, 1.2]);
      for (const f of factors) { if (set.size >= 4) break; const c = fm(v * f); if (c !== v && c > 0) set.add(c); }
      const opts = shuffle([...set]);
      round++;
      game.replaceChildren(h('div', { class: 'row' }, h('span', { class: 'eyebrow', style: 'flex:1' }, 'Odhadovačka · kolo ' + round), h('span', { class: 'mono' }, `${score} ✓`)), h('div', { class: 'qtext' }, n.label + '?'),
        h('div', { class: 'opts', style: 'grid-template-columns:repeat(auto-fit,minmax(140px,1fr))' }, opts.map((o) => { const b = h('button', { class: 'opt', type: 'button', style: 'justify-content:center;font-family:var(--f-mono)' }, fmtNum(o) + (n.unit ? ' ' + n.unit : '')); b.addEventListener('click', () => { $$('.opt', game).forEach((x) => (x.disabled = true)); if (o === v) { score++; b.classList.add('is-ok'); } else { b.classList.add('is-bad'); $$('.opt', game).find((x) => x.textContent.startsWith(fmtNum(v) + (n.unit ? ' ' : '')) || x.textContent === fmtNum(v))?.classList.add('is-ok'); } markActivity(); save(); game.append(h('div', { class: 'qactions' }, h('button', { class: 'btn primary', onclick: play }, 'Další', icon('right')))); }); return b; })));
    };
    play();
  }

  // ---------- glossary ----------
  function viewGlossary(main) {
    const items = [];
    for (const t of C.topics) for (const l of t.lessons) for (const b of l.blocks || []) if (b.type === 'definition') items.push({ term: b.term, md: b.md, l });
    const seenT = new Set(items.map((i) => norm(i.term)));
    for (const t of C.topics) for (const c of t.flashcards) { const m = /^(co je|co jsou|co znamená|co znamena|definuj)\s+(.+?)\??$/i.exec(c.front.trim()); if (m && !seenT.has(norm(m[2]))) { items.push({ term: m[2].replace(/^„|“$/g, ''), md: c.back, l: IDX.lessons[c.lesson] }); seenT.add(norm(m[2])); } }
    items.sort((a, b) => a.term.localeCompare(b.term, 'cs'));
    const list = h('div');
    const inp = h('input', { class: 'search', id: 'gl-search', type: 'search', placeholder: `Hledej mezi ${items.length} pojmy…`, autocomplete: 'off' });
    const draw = () => { const q = norm(inp.value); const f = items.filter((i) => !q || norm(i.term + ' ' + i.md).includes(q)); list.replaceChildren(...(f.length ? f.map((i) => h('div', { class: 'gl-item' }, h('b', null, i.term), h('div', { html: mdInline(i.md) }), i.l ? h('a', { href: '#l-' + i.l.id }, '→ ' + i.l.title) : null)) : [h('p', { class: 'muted' }, 'Nic nenalezeno.')])); };
    inp.addEventListener('input', draw);
    main.append(h('div', { class: 'wrap' }, h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Rejstřík'), h('h1', null, 'Slovníček pojmů')), inp, h('div', { class: 'card' }, list)));
    draw();
  }

  // ---------- settings ----------
  function applyTheme() {
    const t = S.settings.theme; if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t); else document.documentElement.removeAttribute('data-theme');
    document.documentElement.setAttribute('data-glass', S.settings.glass === 'frost' ? 'frost' : 'clear');
  }
  function viewSettings(main) {
    const date = h('input', { type: 'date', id: 'set-date', value: S.settings.testDate || '' });
    date.addEventListener('change', () => { S.settings.testDate = date.value; S.sT = Date.now(); save(); toast('Datum testu uloženo'); });
    const per = h('select', { id: 'set-new' }, [10, 15, 25, 40, 60].map((v) => h('option', { value: v, selected: v === S.settings.newPerDay }, v)));
    per.addEventListener('change', () => { S.settings.newPerDay = +per.value; S.sT = Date.now(); save(); toast('Uloženo'); });
    const imp = h('textarea', { id: 'set-import', placeholder: 'Sem vlož kód ze staré verze' });
    let resetArmed = false;
    // the admin account gets a link to the overview (the server decides who is admin)
    const adminSlot = h('div', { hidden: true }, h('a', { class: 'btn primary', href: '#sprava' }, 'Přehled návštěvnosti'));
    checkAdmin().then((ok) => { if (ok) adminSlot.hidden = false; });
    const resetBtn = h('button', { class: 'btn', type: 'button' }, 'Smazat veškerý pokrok');
    resetBtn.addEventListener('click', () => { if (!resetArmed) { resetArmed = true; resetBtn.textContent = 'Opravdu smazat? Klepni znovu'; resetBtn.classList.add('accent'); return; } const keep = S.settings; S = blank(); S.settings = keep; S.resetAt = Date.now(); save(); toast('Pokrok smazán'); go('domu'); });
    main.append(h('div', { class: 'wrap' },
      h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Nastavení'), h('h1', null, 'Nastavení')),
      h('div', { class: 'card stack', style: 'gap:18px' },
        h('div', { class: 'field' }, h('label', { for: 'set-date' }, 'Datum průběžného testu'), date),
        h('div', { class: 'field' }, h('label', { for: 'set-new' }, 'Nových kartiček denně (nejméně)'), per,
          newPerDay() > (S.settings.newPerDay || 25) ? h('span', { class: 'muted', style: 'font-size:var(--t-xs)' }, `Podle data testu kurz dnes pustí až ${newPerDay()} nových kartiček, aby do testu přišly na řadu všechny.`) : null),
        segField('Vzhled', [['system', 'podle systému'], ['light', 'světlý'], ['dark', 'tmavý']], S.settings.theme || 'system', (v) => { S.settings.theme = v; S.sT = Date.now(); applyTheme(); save(); }),
        segField('Sklo', [['clear', 'průhledné'], ['frost', 'matné']], S.settings.glass === 'frost' ? 'frost' : 'clear', (v) => { S.settings.glass = v; S.sT = Date.now(); applyTheme(); save(); })),
      Sync.uid ? h('div', { class: 'card stack' }, h('h3', null, 'Účet'),
        h('p', null, 'E-mail účtu: ', h('b', null, Sync.email)),
        h('p', { class: 'muted' }, 'Pokrok se ukládá do účtu a po přihlášení je stejný na každém zařízení.'),
        h('div', { class: 'row' },
          h('button', { class: 'btn', type: 'button', onclick: async (e) => { e.currentTarget.disabled = true; try { await window.KurzCloud.resetPassword(Sync.email); toast('Odkaz na nové heslo je v e-mailu'); } catch (err) { toast(err.message); e.currentTarget.disabled = false; } } }, 'Změnit heslo e-mailem'),
          h('button', { class: 'btn', type: 'button', onclick: async () => { trackTick(); trackFlush(); clearTimeout(Sync.timer); if (Sync.uid) { try { await pushRemote(); } catch (err) { /* ignore */ } try { localStorage.removeItem(lsKey()); } catch (err) { /* ignore */ } } location.hash = 'domu'; await window.KurzCloud.signOut(); } }, 'Odhlásit')),
        adminSlot,
        h('details', { class: 'old-import' }, h('summary', null, 'Jak přidat kurz na plochu'), installGuide()),
        h('details', { class: 'old-import' }, h('summary', null, 'Přenést pokrok ze staré verze kurzu'),
          h('p', { class: 'muted' }, 'Ve staré verzi otevři Nastavení → „Vytvořit kód pokroku“, kód sem vlož a potvrď.'),
          imp, h('div', null, h('button', { class: 'btn', type: 'button', onclick: () => { try { const other = JSON.parse(decodeURIComponent(escape(atob(imp.value.trim())))); S = merge(S, Object.assign(blank(), other)); save(); toast('Pokrok přenesen'); go('domu'); } catch (e) { toast('Kód se nepodařilo načíst. Zkontroluj, že je celý.'); } } }, 'Přenést pokrok'))))
        : h('div', { class: 'card stack' }, h('h3', null, 'Uložení pokroku'), h('p', { class: 'muted' }, 'Pokrok se ukládá jen v tomto prohlížeči.')),
      h('div', { class: 'card stack' }, h('h3', null, 'Začít znovu'), h('p', { class: 'muted' }, 'Smaže přečtené lekce, kartičky, odpovědi i výsledky testů. Datum testu zůstane.'), h('div', null, resetBtn)),
      h('p', { class: 'muted', style: 'font-size:var(--t-xs)' }, 'Obsah vychází ze sylabu 2SE102, studijní opory doc. Vošty, shrnutí opory, poznámek z přednášek, knihy Toušek, Kunc, Vystoupil: Ekonomická a sociální geografie a z 2026 World Population Data Sheet.')));
  }

  // ---------- admin overview: who uses the course and for how long ----------
  // Only the admin account may read everyone's users/{uid} and stats/{uid} (Firestore rules enforce it, not this code).
  const Admin = { ok: null, range: 30, data: null, at: 0 };
  async function checkAdmin() { if (Admin.ok === null && Sync.uid && window.KurzCloud && window.KurzCloud.isAdmin) Admin.ok = await window.KurzCloud.isAdmin(); return !!Admin.ok; }
  const AREAS = [['lekce', 'Lekce'], ['kviz', 'Kvízy a Moje chyby'], ['test', 'Test nanečisto'], ['karticky', 'Kartičky'], ['mapa', 'Mapa'], ['jine', 'Ostatní stránky']];
  const sumOf = (o) => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0);
  const fmtDur = (sec) => { const m = Math.round(sec / 60); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : ''); };
  const fmtDay = (k) => { const [, m, d] = k.split('-'); return +d + '. ' + +m + '.'; };
  const fmtDate = (ms) => (ms ? new Date(ms).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric' }) : '–');
  const dayOfMs = (ms) => Math.floor((ms - new Date(ms).getTimezoneOffset() * 60000) / 86400000);

  // single-series bar chart: one bar per day, 2px gaps, 4px rounded tops on the baseline, hover/tap tooltip
  function barChart(rows, label, fmtV, tipOf) {
    const box = h('div', { class: 'chart' });
    const tip = h('div', { class: 'chart-tip', hidden: true });
    const draw = () => {
      const W = Math.max(260, Math.floor(box.clientWidth || 600)), H = 190, m = { l: 34, r: 14, t: 10, b: 24 };
      const max = Math.max(1, ...rows.map((r) => r.v));
      const y = d3.scaleLinear().domain([0, max]).nice(4).range([H - m.b, m.t]);
      const step = (W - m.l - m.r) / rows.length, bw = Math.max(1, step - 2);
      const every = Math.max(1, Math.ceil(rows.length / Math.max(1, Math.floor((W - m.l) / 62))));
      let s = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">`;
      for (const t of y.ticks(4)) { const l = fmtV(t); if (l === null) continue; s += `<line class="gl" x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}"/><text x="${m.l - 6}" y="${y(t) + 4}" text-anchor="end">${esc(l)}</text>`; }
      rows.forEach((r, i) => {
        const x0 = m.l + i * step + 1, x1 = x0 + bw, base = y(0);
        if (r.v > 0) { const top = Math.min(y(r.v), base - 1.5), rr = Math.min(4, bw / 2, base - top); s += `<path class="bm" data-i="${i}" d="M${x0},${base}V${top + rr}Q${x0},${top} ${x0 + rr},${top}H${x1 - rr}Q${x1},${top} ${x1},${top + rr}V${base}Z"/>`; }
        if ((rows.length - 1 - i) % every === 0) s += `<text x="${x0 + bw / 2}" y="${H - 6}" text-anchor="middle">${esc(r.label)}</text>`;
      });
      s += `<line class="axis" x1="${m.l}" x2="${W - m.r}" y1="${y(0)}" y2="${y(0)}"/></svg>`;
      box.innerHTML = s; box.append(tip);
      const svg = box.querySelector('svg');
      const show = (e) => {
        const r = svg.getBoundingClientRect();
        const i = Math.max(0, Math.min(rows.length - 1, Math.floor((e.clientX - r.left - m.l) / step)));
        box.classList.add('hover'); $$('.bm', box).forEach((b) => b.classList.toggle('on', +b.dataset.i === i));
        tip.replaceChildren(...tipOf(rows[i]).filter(Boolean)); tip.hidden = false;
        const cx = m.l + i * step + step / 2, tw = tip.offsetWidth;
        tip.style.left = Math.max(0, Math.min(W - tw, cx - tw / 2)) + 'px';
      };
      const hide = () => { box.classList.remove('hover'); tip.hidden = true; };
      svg.addEventListener('pointermove', show); svg.addEventListener('pointerdown', show); svg.addEventListener('pointerleave', hide);
    };
    box._draw = draw;
    return box;
  }

  function adminPeople(data) {
    const byId = {};
    const get = (id) => byId[id] || (byId[id] = { id, email: '', created: 0, last: 0, st: null, days: {} });
    for (const u of data.users) { const p = get(u.id); p.email = u.email || p.email; p.last = Math.max(p.last, u.at || 0); try { p.st = JSON.parse(u.state || 'null'); } catch (e) { /* ignore */ } }
    for (const x of data.stats) { const p = get(x.id); p.email = x.email || p.email; p.created = x.created || 0; p.last = Math.max(p.last, x.last || 0); for (const [k, v] of Object.entries(x.days || {})) p.days[k] = v || {}; }
    for (const p of Object.values(byId)) {
      // active day = time was measured, or the progress shows answers, cards or lessons from that day (also before measuring began)
      p.active = new Set(Object.entries(p.days).filter(([, v]) => sumOf(v) > 0).map(([k]) => k));
      if (p.st && p.st.days) for (const [n, c] of Object.entries(p.st.days)) if (c > 0) p.active.add(dayKey(+n));
      p.total = Object.values(p.days).reduce((a, v) => a + sumOf(v), 0);
      const lastActive = [...p.active].sort().pop();
      p.lastAny = Math.max(p.last, lastActive ? Date.parse(lastActive + 'T12:00') : 0);
    }
    return Object.values(byId);
  }

  function viewAdmin(main) {
    const body = h('div', { class: 'stack', style: 'gap:18px' }, h('p', { class: 'muted' }, 'Načítám data všech účtů…'));
    main.append(h('div', { class: 'wrap' },
      h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Správa kurzu'), h('h1', null, 'Přehled návštěvnosti')),
      body));
    let alive = true, charts = [], lastW = 0;
    const ro = new ResizeObserver(() => { const w = body.clientWidth; if (w && Math.abs(w - lastW) > 4) { lastW = w; charts.forEach((c) => c._draw()); } });
    const load = () => window.KurzCloud.adminData().then((d) => { if (!alive) return; Admin.data = d; Admin.at = Date.now(); draw(); }).catch(() => {
      if (alive) body.replaceChildren(h('div', { class: 'card stack' }, h('h3', null, 'Sem nemáš přístup'), h('p', { class: 'muted' }, 'Přehled vidí jen účet správce kurzu.'), h('div', null, h('a', { class: 'btn', href: '#domu' }, 'Zpět na přehled'))));
    });
    function draw() {
      const ps = adminPeople(Admin.data), N = Admin.range, end = today();
      const keys = Array.from({ length: N }, (_, i) => dayKey(end - N + 1 + i)), inRange = new Set(keys);
      const days = keys.map((k) => {
        const act = ps.filter((p) => p.active.has(k)), t = {};
        for (const p of ps) for (const [a, sec] of Object.entries(p.days[k] || {})) t[a] = (t[a] || 0) + (+sec || 0);
        return { k, label: fmtDay(k), act, t, tt: sumOf(t), timed: ps.filter((p) => sumOf(p.days[k]) > 0).length };
      });
      const time = days.reduce((a, d) => a + d.tt, 0), personDays = days.reduce((a, d) => a + d.timed, 0);
      const activeN = ps.filter((p) => keys.some((k) => p.active.has(k))).length;
      const fresh = ps.filter((p) => p.created && inRange.has(dayKey(dayOfMs(p.created)))).length;
      const firstMeasured = ps.flatMap((p) => Object.keys(p.days)).sort()[0];
      const who = (list) => { const names = list.map((p) => p.email || 'účet bez e-mailu'); return names.length > 6 ? [...names.slice(0, 6), `a ${names.length - 6} dalších`] : names; };
      const lidi = (n) => plural(n, 'člověk', 'lidé', 'lidí');
      const kpi = (l, v, s) => h('div', { class: 'card kpi' }, h('span', { class: 'eyebrow' }, l), h('b', { class: 'num' }, v), h('span', { class: 'muted' }, s));
      const c1 = barChart(days.map((d) => ({ ...d, v: d.act.length })), 'Aktivní lidé po dnech', (v) => (Number.isInteger(v) ? String(v) : null),
        (r) => [h('b', null, fmtDay(r.k) + ': ' + r.v + ' ' + lidi(r.v)), ...who(r.act).map((n) => h('div', null, n))]);
      const c2 = barChart(days.map((d) => ({ ...d, v: Math.round(d.tt / 60) })), 'Čas v kurzu po dnech v minutách', (v) => (Number.isInteger(v) ? String(v) : null),
        (r) => [h('b', null, fmtDay(r.k) + ': ' + fmtDur(r.tt)),
          ...(r.tt ? AREAS.filter(([a]) => r.t[a] >= 30).map(([a, l]) => h('div', null, l + ' · ' + fmtDur(r.t[a]))) : [h('div', null, 'nic naměřeno')]),
          r.timed ? h('div', { class: 'muted' }, 'průměr ' + fmtDur(r.tt / r.timed) + ' na člověka') : null]);
      charts = [c1, c2];
      const areaT = AREAS.map(([a, l]) => ({ l, v: days.reduce((s, d) => s + (d.t[a] || 0), 0) })), areaMax = Math.max(1, ...areaT.map((x) => x.v));
      const rows = ps.slice().sort((a, b) => b.lastAny - a.lastAny);
      const lessonsN = IDX.lessonOrder.length, cardsN = Object.keys(IDX.cards).length;
      body.replaceChildren(
        h('div', { class: 'row', style: 'justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px' },
          segField('Období', [[7, '7 dní'], [30, '30 dní'], [90, '90 dní']], N, (v) => { Admin.range = v; draw(); }),
          h('button', { class: 'btn small', type: 'button', onclick: (e) => { e.currentTarget.disabled = true; load(); } }, 'Načíst znovu')),
        h('div', { class: 'kpis' },
          kpi('Účty', ps.length, fresh ? `${fresh} ${plural(fresh, 'nový', 'nové', 'nových')} za ${N} dní` : `za ${N} dní žádný nový`),
          kpi('Dnes v kurzu', days[N - 1].act.length, lidi(days[N - 1].act.length)),
          kpi(`Aktivní za ${N} dní`, activeN, lidi(activeN)),
          kpi('Čas v kurzu', fmtDur(time), `za ${N} dní`),
          kpi('Průměrně', personDays ? fmtDur(time / personDays) : '–', 'na člověka a den')),
        h('section', { class: 'card stack' }, h('h3', null, 'Aktivní lidé po dnech'), h('p', { class: 'muted' }, 'Počet lidí s nějakou aktivitou v kurzu: čtení lekcí, odpovědi na otázky, opakování kartiček.'), c1),
        h('section', { class: 'card stack' }, h('h3', null, 'Čas v kurzu po dnech (minuty)'),
          h('p', { class: 'muted' }, 'Počítá se jen čas, kdy je kurz na obrazovce a člověk s ním pracuje. U lekcí a testu stačí pohyb jednou za 3 minuty, jinde zhruba jednou za minutu. ' + (firstMeasured ? `Měří se od ${fmtDate(Date.parse(firstMeasured + 'T12:00'))}.` : 'Zatím nic naměřeno.')), c2),
        h('section', { class: 'card stack' }, h('h3', null, `Kde lidé tráví čas (${N} dní)`),
          h('div', { class: 'area-rows' }, areaT.map((x) => [h('span', null, x.l), h('div', { class: 'bar' }, h('i', { style: `width:${(x.v / areaMax) * 100}%` })), h('b', { class: 'num' }, fmtDur(x.v))]))),
        h('section', { class: 'card stack' }, h('h3', null, 'Lidé'),
          h('div', { class: 'admin-tbl' }, h('table', { class: 'admin-table' },
            h('thead', null, h('tr', null, ['Účet', 'Od', 'Naposledy', `Čas (${N} dní)`, 'Čas celkem', 'Lekce', 'Testy', 'Kartičky'].map((x, i) => h('th', { class: i > 2 ? 'n' : null }, x)))),
            h('tbody', null, rows.map((p) => {
              const st = p.st || {}, tests = st.tests || [], lastT = tests[tests.length - 1];
              const tRange = keys.reduce((a, k) => a + sumOf(p.days[k]), 0);
              return h('tr', null,
                h('td', null, p.email || h('span', { class: 'muted' }, 'e-mail zatím neznámý')),
                h('td', null, fmtDate(p.created)), h('td', null, fmtDate(p.lastAny)),
                h('td', { class: 'n' }, fmtDur(tRange)), h('td', { class: 'n' }, fmtDur(p.total)),
                h('td', { class: 'n' }, Object.keys(st.lessons || {}).filter((id) => IDX.lessons[id]).length + '/' + lessonsN),
                h('td', { class: 'n' }, tests.length ? tests.length + ' · posl. ' + lastT.score + ' %' : '–'),
                h('td', { class: 'n' }, Object.keys(st.cards || {}).filter((id) => IDX.cards[id]).length + '/' + cardsN));
            }))))),
        h('p', { class: 'muted', style: 'font-size:var(--t-xs)' }, `Načteno v ${new Date(Admin.at).toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' })}. U účtů, které od zavedení přehledu kurz neotevřely, se e-mail a datum založení doplní při příští návštěvě.`));
      lastW = body.clientWidth; charts.forEach((c) => c._draw());
    }
    ro.observe(body);
    if (Admin.data) draw(); else load();
    return () => { alive = false; ro.disconnect(); };
  }

  // ---------- map ----------
  let WORLD = null;
  const GROUPS = [
    ['g7', 'G7'], ['brics', 'BRICS'], ['eu', 'EU'], ['ez', 'Eurozóna'], ['imf', 'Vyspělé (IMF)'], ['aniz', 'ANIZ'], ['mist', 'MIST'], ['e7', 'E7'],
  ];
  const GROUP_INFO = {
    g7: 'Sedm nejvyspělejších ekonomik: USA, Kanada, Japonsko, Německo, Spojené království, Francie, Itálie.',
    brics: 'Brazílie, Rusko, Indie, Čína, JAR a od rozšíření také Egypt, Etiopie, Írán, Indonésie, SAE a Saúdská Arábie (podle shrnutí opory).',
    eu: '27 členských států Evropské unie.',
    ez: 'Státy EU platící eurem. Mimo eurozónu: Česko, Dánsko, Maďarsko, Polsko, Rumunsko, Švédsko. Bulharsko přijalo euro 1. 1. 2026 (starší podklady ho uvádějí mimo eurozónu).',
    imf: 'Advanced economies podle Mezinárodního měnového fondu (41 ekonomik, stav 04/2025).',
    aniz: 'Asijské nově industrializované země („asijští tygři“): Singapur, Hongkong, Jižní Korea, Tchaj-wan.',
    mist: 'Mexiko, Indonésie, Jižní Korea, Turecko.',
    e7: 'Sedm velkých rozvíjejících se ekonomik: Brazílie, Čína, Indie, Indonésie, Mexiko, Rusko, Turecko.',
  };
  // 6 regions as used in the lecture (and in the World Population Data Sheet); Cyprus belongs to Asia
  const REG6 = ['Severní Amerika', 'Latinská Amerika a Karibik', 'Evropa', 'Afrika', 'Asie', 'Oceánie'];
  // states named in the lecture example + typical traps
  const REG_TRICKY = ['UY', 'GT', 'SV', 'MD', 'CY', 'BW', 'ZM', 'GH', 'GW', 'SR', 'SO', 'SZ', 'SY', 'TR', 'RU', 'GE', 'AM', 'AZ', 'KZ', 'EG', 'MX', 'PG', 'ID', 'TL', 'GY', 'BZ', 'TT', 'IL', 'IS', 'MT', 'LB', 'SD', 'MA'];
  // dependent / overseas territories: [name, owner, lat, lon, iso on map]
  const TERR = [
    ['Grónsko', 'Dánsko', 72, -40, 'GL'], ['Faerské ostrovy', 'Dánsko', 62, -6.8, 'FO'],
    ['Špicberky', 'Norsko', 78.2, 16],
    ['Madeira', 'Portugalsko', 32.7, -16.9], ['Azory', 'Portugalsko', 38.5, -28],
    ['Kanárské ostrovy', 'Španělsko', 28.3, -15.6], ['Ceuta', 'Španělsko', 35.89, -5.32], ['Melilla', 'Španělsko', 35.29, -2.94],
    ['Aruba', 'Nizozemsko', 12.5, -69.97, 'AW'], ['Curaçao', 'Nizozemsko', 12.17, -68.98, 'CW'], ['Sint Maarten', 'Nizozemsko', 18.04, -63.05, 'SX'], ['Bonaire', 'Nizozemsko', 12.15, -68.27],
    ['Nová Kaledonie', 'Francie', -21.3, 165.5, 'NC'], ['Francouzská Polynésie', 'Francie', -17.6, -149.4, 'PF'], ['Réunion', 'Francie', -21.1, 55.5], ['Mayotte', 'Francie', -12.8, 45.15],
    ['Martinik', 'Francie', 14.64, -61.02], ['Guadeloupe', 'Francie', 16.25, -61.55], ['Francouzská Guyana', 'Francie', 4, -53], ['Saint-Pierre a Miquelon', 'Francie', 46.9, -56.3, 'PM'],
    ['Wallis a Futuna', 'Francie', -13.3, -176.2, 'WF'], ['Korsika', 'Francie', 42.15, 9.1],
    ['Bermudy', 'Spojené království', 32.3, -64.75, 'BM'], ['Falklandy', 'Spojené království', -51.8, -59.5, 'FK'], ['Gibraltar', 'Spojené království', 36.14, -5.35],
    ['Kajmanské ostrovy', 'Spojené království', 19.3, -81.25, 'KY'], ['Britské Panenské ostrovy', 'Spojené království', 18.43, -64.62, 'VG'], ['Svatá Helena', 'Spojené království', -15.97, -5.7, 'SH'],
    ['Turks a Caicos', 'Spojené království', 21.7, -71.8, 'TC'], ['Anguilla', 'Spojené království', 18.22, -63.05, 'AI'], ['Ostrov Man', 'Spojené království', 54.24, -4.55, 'IM'], ['Jersey', 'Spojené království', 49.21, -2.13, 'JE'],
    ['Portoriko', 'Spojené státy americké', 18.22, -66.5, 'PR'], ['Guam', 'Spojené státy americké', 13.44, 144.79, 'GU'], ['Americká Samoa', 'Spojené státy americké', -14.3, -170.7, 'AS'],
    ['Americké Panenské ostrovy', 'Spojené státy americké', 18.34, -64.9, 'VI'], ['Severní Mariany', 'Spojené státy americké', 15.2, 145.75, 'MP'], ['Havaj', 'Spojené státy americké', 20.8, -156.3],
    ['Hongkong', 'Čína', 22.3, 114.17, 'HK'], ['Macao', 'Čína', 22.17, 113.55, 'MO'],
    ['Alandy', 'Finsko', 60.2, 20, 'AX'], ['Galapágy', 'Ekvádor', -0.8, -91], ['Velikonoční ostrov', 'Chile', -27.1, -109.35],
    ['Cookovy ostrovy', 'Nový Zéland', -21.2, -159.8, 'CK'], ['Niue', 'Nový Zéland', -19.05, -169.87, 'NU'], ['Tokelau', 'Nový Zéland', -9.2, -171.8],
    ['Norfolk', 'Austrálie', -29.04, 167.95, 'NF'], ['Vánoční ostrov', 'Austrálie', -10.49, 105.62], ['Tasmánie', 'Austrálie', -42, 146.8],
    ['Andamany a Nikobary', 'Indie', 11.7, 92.7], ['Kaliningradská oblast', 'Rusko', 54.7, 20.5], ['Sachalin', 'Rusko', 50.5, 142.8],
    ['Sardinie', 'Itálie', 40.1, 9], ['Kréta', 'Řecko', 35.2, 24.9],
  ];
  const TERR_LECTURE = ['Madeira', 'Aruba', 'Špicberky', 'Faerské ostrovy', 'Nová Kaledonie', 'Bermudy', 'Melilla'];
  const OWNERS = [...new Set(TERR.map((t) => t[1]))];
  const MAPTOPIC = { id: 'mapa', title: 'Politická mapa světa', module: '', summary: '', lessons: [], flashcards: [], questions: [] };
  function terrQuestion(t, i) {
    const others = shuffle(OWNERS.filter((o) => o !== t[1])).slice(0, 3);
    return { id: 'map-ter-' + i, _topic: 'mapa', type: 'mc', q: `Kterému státu patří území **${t[0]}**?`, options: [t[1], ...others], answer: 0, explain: `${t[0]} → ${t[1]}.`, _terr: i };
  }
  function regionQuestion(f) {
    const w = f.properties.w;
    return { id: 'map-reg-' + f.iso, _topic: 'mapa', type: 'mc', q: `Do kterého ze 6 regionů světa patří **${f.properties.n}**?`, options: REG6.slice(), answer: REG6.indexOf(w), explain: `${f.properties.n} patří do regionu ${w}.` + (f.iso === 'CY' ? ' Kypr je člen EU, ale geograficky patří do Asie (jak zaznělo na přednášce).' : f.iso === 'MX' ? ' Mexiko se řadí do Latinské Ameriky, ne do Severní Ameriky.' : f.iso === 'RU' ? ' Rusko se v tomto členění počítá do Evropy.' : f.iso === 'TR' ? ' Turecko se v tomto členění počítá do Asie.' : '') };
  }
  function registerMapQuestions() {
    if (MAPTOPIC.questions.length || !WORLD) return;
    const regs = WORLD.features.filter((f) => f.properties.ind && f.properties.w).map(regionQuestion);
    const terrs = TERR.map(terrQuestion);
    MAPTOPIC.questions = [...regs, ...terrs];
    for (const q of MAPTOPIC.questions) IDX.questions[q.id] = q;
    renderNav(location.hash.slice(1) || 'domu');
  }
  function mapExamQuestions(k) {
    if (!MAPTOPIC.questions.length) return [];
    const regs = MAPTOPIC.questions.filter((q) => q.id.startsWith('map-reg-'));
    const tricky = shuffle(regs.filter((q) => REG_TRICKY.includes(q.id.slice(8))));
    const terrs = shuffle(MAPTOPIC.questions.filter((q) => q.id.startsWith('map-ter-')));
    const nr = Math.ceil(k * 0.6);
    return shuffle([...tricky.slice(0, Math.ceil(nr / 2)), ...shuffle(regs).filter((q) => !REG_TRICKY.includes(q.id.slice(8))).slice(0, Math.floor(nr / 2)), ...terrs.slice(0, k - nr)]);
  }
  function mapStats() {
    const ids = Object.keys(S.map);
    const known = ids.filter((k) => { const m = S.map[k]; return m.ok >= 1 && m.last === 1; }).length;
    return { known, pct: Math.min(100, Math.round((known / 150) * 100)) };
  }
  async function loadWorld() {
    if (WORLD) return WORLD;
    const res = await fetch('data/world.json', { cache: 'no-cache' });
    const topo = await res.json();
    const fc = topojson.feature(topo, topo.objects.countries);
    fc.features.forEach((f) => { f.properties = f.properties || {}; f.iso = f.id; });
    WORLD = { features: fc.features, byIso: Object.fromEntries(fc.features.map((f) => [f.iso, f])) };
    return WORLD;
  }
  function viewMap(main) {
    let alive = true;
    const wrap = h('div', { class: 'wrap map-wrap' }, h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Znalost politické mapy světa'), h('h1', null, 'Mapa světa')));
    main.append(wrap);
    if (!window.d3 || !window.topojson) { wrap.append(h('div', { class: 'card empty' }, 'Mapu se nepodařilo načíst. Zkontroluj připojení k internetu a obnov stránku.')); return null; }
    const modeSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Režim' });
    const box = h('div', { class: 'map-box' });
    const side = h('div', { class: 'map-side' });
    wrap.append(modeSeg, h('div', { class: 'map-shell' }, h('div', { class: 'stack' }, box), side));
    box.append(h('div', { class: 'loading', style: 'min-height:0;height:100%' }, 'Načítám mapu…'));

    let mode = 'explore';
    const MODES = [['explore', 'Prozkoumat'], ['region', '6 regionů'], ['terr', 'Komu patří?'], ['find', 'Najdi stát'], ['name', 'Poznej stát'], ['group', 'Skupiny']];
    MODES.forEach(([id, l]) => { const b = h('button', { type: 'button', 'aria-pressed': String(id === mode) }, l); b.addEventListener('click', () => { mode = id; $$('button', modeSeg).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); setup(); }); modeSeg.append(b); });

    let svg, g, paths, dots, zoom, projection, pathGen, W = 960, H = 560;
    let onPick = () => {};
    let onClose = () => {};
    const prompt = h('div', { class: 'map-prompt' });
    // live content (tapped state, answers, feedback) sits over the bottom of the map so it is always in view, also on phones
    const sheet = h('div', { class: 'map-sheet', hidden: true });
    new MutationObserver(() => {
      const was = sheet.hidden;
      sheet.hidden = !sheet.textContent.trim() && !sheet.querySelector('button');
      // on a phone the bottom of the map can sit under the tab bar: scroll just enough to show the panel
      if (was && !sheet.hidden) requestAnimationFrame(() => {
        const bar = $('.tabbar'); const barTop = bar && getComputedStyle(bar).display !== 'none' ? bar.getBoundingClientRect().top : innerHeight;
        const over = sheet.getBoundingClientRect().bottom - (barTop - 10);
        if (over > 0) window.scrollBy({ top: over, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      });
    }).observe(sheet, { childList: true, subtree: true, characterData: true });
    loadWorld().then((world) => {
      if (!alive) return;
      box.replaceChildren();
      const d3 = window.d3;
      projection = d3.geoNaturalEarth1();
      pathGen = d3.geoPath(projection);
      // draw in the box's own pixels; a box narrower than the world (phone) gets the map fitted to its
      // height, north to south, and the rest is reached by panning sideways
      const rect = box.getBoundingClientRect();
      if (rect.width > 50 && rect.height > 50) { W = Math.round(rect.width); H = Math.round(rect.height); }
      const all = { type: 'FeatureCollection', features: world.features };
      let panX = [0, W];
      projection.fitExtent([[8, 8], [W - 8, H - 8]], all);
      const [[, by0], [, by1]] = pathGen.bounds(all);
      if (by1 - by0 < H - 24) { // width-limited: empty sea above and below, so fit the height instead
        projection.fitHeight(H - 12, all);
        const [, ty] = projection.translate();
        const [cx] = projection([15, 0]); // start centred on Europe and Africa
        projection.translate([projection.translate()[0] + W / 2 - cx, ty + 6]);
        const [[x0], [x1]] = pathGen.bounds(all);
        panX = [Math.min(0, x0 - 6), Math.max(W, x1 + 6)];
      }
      svg = d3.select(box).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('preserveAspectRatio', 'xMidYMid meet').attr('role', 'img').attr('aria-label', 'Mapa světa');
      g = svg.append('g');
      g.append('path').attr('class', 'graticule').attr('d', pathGen(d3.geoGraticule10()));
      paths = g.selectAll('path.country').data(world.features).join('path').attr('class', 'country').attr('d', pathGen).attr('data-iso', (d) => d.iso)
        .on('click', (ev, d) => { if (!moved) onPick(d); });
      // tappable markers for small states
      const small = world.features.filter((f) => f.properties.n && d3.geoArea(f) < 0.00006 && (f.properties.ind || (f.properties.g || []).length));
      dots = g.selectAll('circle.dot').data(small).join('circle').attr('class', 'dot').attr('r', 4).attr('cx', (d) => projection(d3.geoCentroid(d))[0]).attr('cy', (d) => projection(d3.geoCentroid(d))[1]).attr('data-iso', (d) => d.iso)
        .on('click', (ev, d) => { if (!moved) onPick(d); });
      let moved = false, startXY = null;
      zoom = d3.zoom().scaleExtent([1, 14]).translateExtent([[panX[0], 0], [panX[1], H]])
        .on('start', (ev) => { moved = false; startXY = ev.sourceEvent ? [ev.sourceEvent.clientX, ev.sourceEvent.clientY] : null; })
        .on('zoom', (ev) => { g.attr('transform', ev.transform); dots.attr('r', 4 / Math.sqrt(ev.transform.k)); g.selectAll('.pin').attr('r', 9 / Math.sqrt(ev.transform.k)); if (ev.sourceEvent && startXY && ev.sourceEvent.clientX != null && Math.hypot(ev.sourceEvent.clientX - startXY[0], ev.sourceEvent.clientY - startXY[1]) > 6) moved = true; if (ev.sourceEvent && ev.sourceEvent.type === 'wheel') moved = true; })
        .on('end', () => { setTimeout(() => (moved = false), 0); });
      svg.call(zoom).on('dblclick.zoom', null);
      box.append(prompt, sheet, h('div', { class: 'map-tools' },
        h('button', { type: 'button', 'aria-label': 'Přiblížit', onclick: () => svg.transition().duration(250).call(zoom.scaleBy, 1.6) }, '+'),
        h('button', { type: 'button', 'aria-label': 'Oddálit', onclick: () => svg.transition().duration(250).call(zoom.scaleBy, 1 / 1.6) }, '−'),
        h('button', { type: 'button', 'aria-label': 'Celý svět', onclick: () => resetZoom() }, '⟲')));
      setup();
    }).catch(() => { box.replaceChildren(h('div', { class: 'empty' }, 'Mapu se nepodařilo načíst.')); });

    const resetZoom = () => svg && svg.transition().duration(400).call(zoom.transform, window.d3.zoomIdentity);
    function zoomToPoint(lon, lat, k = 3.5) {
      const [x, y] = projection([lon, lat]);
      svg.transition().duration(600).call(zoom.transform, window.d3.zoomIdentity.translate(W / 2, H / 2).scale(k).translate(-x, -y));
    }
    function setPin(lon, lat) {
      g.selectAll('.pin').remove();
      if (lon == null) return;
      const [x, y] = projection([lon, lat]);
      g.append('circle').attr('class', 'pin').attr('cx', x).attr('cy', y).attr('r', 9 / Math.sqrt(window.d3.zoomTransform(svg.node()).k));
    }
    const regCls = (d) => (d.properties.w ? 'reg-' + REG6.indexOf(d.properties.w) : '');
    const regLegend = () => h('div', { class: 'legend' }, REG6.map((r, k) => h('span', null, h('i', { class: 'sw reg-' + k }), r)));
    function zoomTo(f, maxK = 6) {
      const [[x0, y0], [x1, y1]] = pathGen.bounds(f);
      const k = Math.min(maxK, 0.5 / Math.max((x1 - x0) / W, (y1 - y0) / H));
      const d3 = window.d3;
      svg.transition().duration(600).call(zoom.transform, d3.zoomIdentity.translate(W / 2, H / 2).scale(Math.max(1, k)).translate(-(x0 + x1) / 2, -(y0 + y1) / 2));
    }
    const setCls = (pred) => { paths.attr('class', (d) => 'country ' + (pred(d) || '')); dots.attr('class', (d) => 'dot ' + (pred(d) || '')); };
    const quizzable = (filter) => WORLD.features.filter((f) => f.properties.n && f.properties.ind && (!filter || filter(f)));
    const recordMap = (iso, ok) => { const m = S.map[iso] || { ok: 0, bad: 0 }; if (ok) m.ok++; else m.bad++; m.last = ok ? 1 : 0; m.t = Date.now(); S.map[iso] = m; markActivity(); save(); };

    const REGIONS = [['', 'Celý svět'], ['Evropa', 'Evropa'], ['Asie', 'Asie'], ['Afrika', 'Afrika'], ['Amerika', 'Amerika'], ['Oceánie', 'Oceánie'], ['g:g7', 'G7'], ['g:brics', 'BRICS'], ['g:eu', 'EU']];
    let region = '';
    const regionFilter = () => (region.startsWith('g:') ? (f) => (f.properties.g || []).includes(region.slice(2)) : region ? (f) => f.properties.r === region : null);
    const regionFocus = () => { if (!region || region.startsWith('g:')) return resetZoom(); const feats = WORLD.features.filter((f) => f.properties.r === region && f.iso !== 'RU' && f.iso !== 'GL' && !(region === 'Evropa' && ['FR'].includes(f.iso) && false)); zoomTo({ type: 'FeatureCollection', features: region === 'Evropa' ? feats.filter((f) => window.d3.geoCentroid(f)[0] > -25) : feats }, 8); };
    const regionChips = (onChange) => h('div', { class: 'chips' }, REGIONS.map(([v, l]) => { const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(v === region) }, l); b.addEventListener('click', () => { region = v; $$('.chip', b.parentNode).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); onChange(); }); return b; }));

    function infoCard(f) {
      const p = f.properties;
      return h('div', { class: 'info stack' }, h('div', { class: 'row', style: 'justify-content:space-between;flex-wrap:nowrap' }, h('h3', null, p.n || 'Území'), h('button', { class: 'sheet-x', type: 'button', 'aria-label': 'Zavřít', onclick: () => { sheet.replaceChildren(); onClose(); } }, '✕')), h('dl', null, h('dt', null, 'Region'), h('dd', null, [p.r, p.s].filter(Boolean).join(' · ')), h('dt', null, 'Skupiny'), h('dd', null, (p.g || []).length ? (p.g || []).map((x) => GROUPS.find((y) => y[0] === x)?.[1]).join(', ') : '–')));
    }

    let setupTok = 0;
    function setup() {
      const tok = ++setupTok;
      if (!paths) return;
      prompt.replaceChildren(); side.replaceChildren(); sheet.replaceChildren(); onPick = () => {}; onClose = () => {}; setPin(null);
      if (mode === 'explore') {
        let grp = '';
        const ginfo = h('p', { class: 'muted', style: 'font-size:var(--t-sm)' });
        const paint = (sel) => setCls((d) => [grp === 'reg6' ? regCls(d) : grp && (d.properties.g || []).includes(grp) ? 'member' : '', sel && d.iso === sel ? 'hl' : ''].join(' '));
        const chips = h('div', { class: 'chips' }, [['', 'Bez skupiny'], ['reg6', '6 regionů'], ...GROUPS].map(([v, l]) => { const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(v === grp) }, l); b.addEventListener('click', () => { grp = v; $$('.chip', chips).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); ginfo.replaceChildren(v === 'reg6' ? regLegend() : v ? GROUP_INFO[v] : ''); paint(); }); return b; }));
        side.append(h('div', { class: 'card stack' }, h('b', null, 'Zvýraznit skupinu států'), chips, ginfo));
        paint();
        onPick = (d) => { sheet.replaceChildren(infoCard(d)); paint(d.iso); };
        onClose = () => paint();
        resetZoom();
      } else if (mode === 'find' || mode === 'name') {
        let target = null, tries = 0, score = 0, asked = 0, roundLen = 10, queue = [];
        const msg = h('div', { class: 'map-msg', role: 'status' });
        const start = () => {
          queue = shuffle(quizzable(regionFilter())).sort((a, b) => ((S.map[a.iso]?.last === 1 ? 1 : 0) - (S.map[b.iso]?.last === 1 ? 1 : 0))).slice(0, roundLen);
          queue = shuffle(queue); score = 0; asked = 0; regionFocus(); nextQ();
        };
        const opts = h('div', { class: 'opts' });
        sheet.append(msg, mode === 'name' ? opts : '');
        side.append(h('div', { class: 'card stack' }, h('b', null, 'Oblast'), regionChips(start)), h('div', { class: 'card' }, h('p', { class: 'muted', style: 'font-size:var(--t-sm)' }, mode === 'find' ? 'Klepni na mapě na hledaný stát. Malé státy jsou označené kroužkem.' : 'Který stát je zvýrazněný? Odpověď vyber dole na mapě.')));
        const nextQ = () => {
          if (!queue.length) {
            prompt.replaceChildren(h('div', { class: 'q' }, `Hotovo: ${score} z ${asked}`));
            msg.className = 'map-msg'; msg.replaceChildren(h('button', { class: 'btn primary', onclick: start }, 'Nové kolo'));
            opts.replaceChildren(); setCls(() => ''); return;
          }
          target = queue.shift(); tries = 0; asked++;
          msg.className = 'map-msg'; msg.textContent = '';
          if (mode === 'find') {
            setCls(() => '');
            prompt.replaceChildren(h('div', { class: 'q' }, target.properties.n), h('span', { class: 'score mono' }, `${asked}/${asked + queue.length} · ${score} ✓`));
          } else {
            setCls((d) => (d.iso === target.iso ? 'target' : ''));
            zoomTo(target, 4);
            prompt.replaceChildren(h('div', { class: 'q' }, 'Který stát to je?'), h('span', { class: 'score mono' }, `${asked}/${asked + queue.length} · ${score} ✓`));
            const pool = quizzable((f) => f.properties.r === target.properties.r && f.iso !== target.iso);
            const choices = shuffle([target, ...shuffle(pool).slice(0, 3)]);
            opts.replaceChildren(...choices.map((c) => { const b = h('button', { class: 'opt', type: 'button' }, c.properties.n); b.addEventListener('click', () => { $$('.opt', opts).forEach((x) => (x.disabled = true)); const ok = c.iso === target.iso; b.classList.add(ok ? 'is-ok' : 'is-bad'); if (!ok) $$('.opt', opts)[choices.indexOf(target)].classList.add('is-ok'); if (ok) score++; recordMap(target.iso, ok); setCls((d) => (d.iso === target.iso ? (ok ? 'ok' : 'bad') : '')); msg.className = 'map-msg ' + (ok ? 'ok' : 'bad'); msg.textContent = ok ? 'Správně!' : `Je to ${target.properties.n}.`; setTimeout(() => alive && tok === setupTok && nextQ(), ok ? 900 : 1800); }); return b; }));
          }
        };
        if (mode === 'find') onPick = (d) => {
          if (!target) return;
          if (d.iso === target.iso) {
            if (tries === 0) score++;
            recordMap(target.iso, tries === 0);
            setCls((x) => (x.iso === target.iso ? 'ok' : ''));
            msg.className = 'map-msg ok'; msg.textContent = tries === 0 ? 'Správně!' : 'Ano, to je ono.';
            target = null; setTimeout(() => alive && tok === setupTok && nextQ(), 900);
          } else {
            tries++;
            setCls((x) => (x.iso === d.iso ? 'bad' : ''));
            msg.className = 'map-msg bad'; msg.textContent = `To je ${d.properties.n || 'jiné území'}.`;
            if (tries >= 2) { recordMap(target.iso, false); const t = target; setCls((x) => (x.iso === t.iso ? 'target' : x.iso === d.iso ? 'bad' : '')); msg.textContent = `To je ${d.properties.n || 'jiné území'}. ${t.properties.n} bliká.`; zoomTo(t, 4); target = null; setTimeout(() => { if (alive && tok === setupTok) { regionFocus(); nextQ(); } }, 2600); }
          }
        };
        start();
      } else if (mode === 'region' || mode === 'terr') {
        const isReg = mode === 'region';
        let queue = [], cur = null, score = 0, asked = 0, total = 0;
        const msg = h('div', { class: 'map-msg', role: 'status' });
        const opts = h('div', { class: 'opts' });
        const qid = (item) => (isReg ? 'map-reg-' + item.iso : 'map-ter-' + TERR.indexOf(item));
        const known = (item) => S.q[qid(item)] && S.q[qid(item)].last === 1;
        const start = () => {
          if (isReg) {
            const all = quizzable((f) => f.properties.w);
            const tricky = shuffle(all.filter((f) => REG_TRICKY.includes(f.iso))).sort((a, b) => known(a) - known(b)).slice(0, 7);
            const rest = shuffle(all.filter((f) => !REG_TRICKY.includes(f.iso))).sort((a, b) => known(a) - known(b)).slice(0, 5);
            queue = shuffle([...tricky, ...rest]);
          } else {
            const lect = TERR.filter((t) => TERR_LECTURE.includes(t[0]));
            const rest = shuffle(TERR.filter((t) => !TERR_LECTURE.includes(t[0]))).sort((a, b) => known(a) - known(b)).slice(0, 7);
            queue = shuffle([...shuffle(lect).sort((a, b) => known(a) - known(b)).slice(0, 5), ...rest]);
          }
          total = queue.length; score = 0; asked = 0; next();
        };
        const finishRound = () => {
          cur = null; setPin(null); setCls((d) => (isReg ? regCls(d) : ''));
          prompt.replaceChildren(h('div', { class: 'q' }, `Hotovo: ${score} z ${total}`));
          opts.replaceChildren(); msg.className = 'map-msg'; msg.replaceChildren(h('button', { class: 'btn primary', type: 'button', onclick: start }, 'Nové kolo'));
          resetZoom();
        };
        const next = () => {
          if (!queue.length) return finishRound();
          cur = queue.shift(); asked++;
          msg.className = 'map-msg'; msg.textContent = '';
          let answerOpts, correct, label;
          if (isReg) {
            setPin(null); setCls((d) => (d.iso === cur.iso ? 'target' : 'dim'));
            zoomTo(cur, 3.2);
            label = cur.properties.n; correct = cur.properties.w; answerOpts = REG6;
            prompt.replaceChildren(h('div', { class: 'q' }, label + ' → region?'), h('span', { class: 'score mono' }, `${asked}/${total} · ${score} ✓`));
          } else {
            const [name, owner, lat, lon, iso] = cur;
            setCls((d) => (iso && d.iso === iso ? 'target' : ''));
            setPin(lon, lat); zoomToPoint(lon, lat, 3);
            label = name; correct = owner; answerOpts = shuffle([owner, ...shuffle(OWNERS.filter((o) => o !== owner)).slice(0, 3)]);
            prompt.replaceChildren(h('div', { class: 'q' }, 'Komu patří: ' + name + '?'), h('span', { class: 'score mono' }, `${asked}/${total} · ${score} ✓`));
          }
          opts.replaceChildren(...answerOpts.map((o) => {
            const b = h('button', { class: 'opt', type: 'button' }, o);
            b.addEventListener('click', () => {
              $$('.opt', opts).forEach((x) => { x.disabled = true; if (x.textContent === correct) x.classList.add('is-ok'); });
              const ok = o === correct;
              if (!ok) b.classList.add('is-bad'); else score++;
              recordAnswer(qid(cur), ok);
              if (isReg) { recordMap(cur.iso, ok); setCls((d) => (d.iso === cur.iso ? (ok ? 'ok' : 'bad') : 'dim')); }
              msg.className = 'map-msg ' + (ok ? 'ok' : 'bad');
              msg.textContent = isReg ? `${label} patří do regionu ${correct}.` : `${label} → ${correct}.`;
              const extra = isReg && cur.iso === 'CY' ? ' Kypr je v EU, ale geograficky je to Asie.' : isReg && cur.iso === 'MX' ? ' Mexiko je Latinská Amerika.' : '';
              if (extra) msg.textContent += extra;
              setTimeout(() => alive && tok === setupTok && cur && next(), ok ? 1100 : 2400);
            });
            return b;
          }));
        };
        sheet.append(msg, opts);
        side.append(
          h('div', { class: 'card stack' }, isReg
            ? [h('b', null, 'Regiony podle přednášky'), h('p', { class: 'muted', style: 'font-size:var(--t-sm)' }, 'Na testu se zařazuje stát do jednoho ze 6 regionů. Pozor na chytáky: Kypr patří do Asie, Mexiko do Latinské Ameriky, Turecko a Kavkaz do Asie, Rusko do Evropy.'), regLegend()]
            : [h('b', null, 'Politická příslušnost území'), h('p', { class: 'muted', style: 'font-size:var(--t-sm)' }, 'Na testu se ptá, kterému státu území patří (příklady z přednášky: Madeira, Aruba, Špicberky, Faerské ostrovy, Nová Kaledonie, Bermudy). Místo ukazuje špendlík.')]));
        onPick = (d) => { if (!cur && d.properties.n) { msg.className = 'map-msg'; msg.textContent = isReg ? `${d.properties.n}: ${d.properties.w || '–'}` : d.properties.n; } };
        start();
      } else if (mode === 'group') {
        let grp = 'g7', sel = new Set(), checked = false;
        const msg = h('div', { class: 'map-msg', role: 'status' });
        const actions = h('div', { class: 'row' });
        const paint = () => setCls((d) => { const mem = (d.properties.g || []).includes(grp); if (!checked) return sel.has(d.iso) ? 'sel' : ''; if (mem && sel.has(d.iso)) return 'ok'; if (mem) return 'target'; if (sel.has(d.iso)) return 'bad'; return ''; });
        const reset = () => { sel = new Set(); checked = false; msg.textContent = ''; msg.className = 'map-msg'; prompt.replaceChildren(h('div', { class: 'q' }, 'Označ všechny státy: ' + GROUPS.find((x) => x[0] === grp)[1]), h('span', { class: 'score mono' }, `${sel.size} označeno`)); actions.replaceChildren(h('button', { class: 'btn primary', onclick: check }, 'Zkontrolovat')); paint(); grp === 'eu' || grp === 'ez' ? zoomTo({ type: 'FeatureCollection', features: WORLD.features.filter((f) => (f.properties.g || []).includes('eu') && f.iso !== 'FR') }, 6) : resetZoom(); };
        const check = () => {
          checked = true;
          const members = WORLD.features.filter((f) => (f.properties.g || []).includes(grp));
          const hit = members.filter((f) => sel.has(f.iso)).length, extra = [...sel].filter((iso) => !(WORLD.byIso[iso]?.properties.g || []).includes(grp));
          members.forEach((f) => recordMap(f.iso, sel.has(f.iso)));
          msg.className = 'map-msg ' + (hit === members.length && !extra.length ? 'ok' : 'bad');
          msg.replaceChildren(h('div', null, `Správně ${hit} z ${members.length}${extra.length ? `, navíc ${extra.length}` : ''}.`), hit < members.length ? h('div', { class: 'muted', style: 'font-weight:400' }, 'Chybí (bliká): ' + members.filter((f) => !sel.has(f.iso)).map((f) => f.properties.n).join(', ')) : null, extra.length ? h('div', { class: 'muted', style: 'font-weight:400' }, 'Nepatří sem: ' + extra.map((i) => WORLD.byIso[i]?.properties.n).join(', ')) : null);
          actions.replaceChildren(h('button', { class: 'btn primary', onclick: reset }, 'Zkusit znovu'));
          paint();
        };
        const chips = h('div', { class: 'chips' }, GROUPS.map(([v, l]) => { const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(v === grp) }, l); b.addEventListener('click', () => { grp = v; $$('.chip', chips).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); reset(); }); return b; }));
        sheet.append(msg, actions);
        side.append(h('div', { class: 'card stack' }, h('b', null, 'Skupina'), chips), h('div', { class: 'card' }, h('p', { class: 'muted', style: 'font-size:var(--t-sm)' }, 'Klepáním označ na mapě všechny členy vybrané skupiny a pak dole na mapě zkontroluj.')));
        onPick = (d) => { if (checked) return; sel.has(d.iso) ? sel.delete(d.iso) : sel.add(d.iso); $('.score', prompt) && ($('.score', prompt).textContent = `${sel.size} označeno`); paint(); };
        reset();
      }
    }
    // turning the phone/iPad: redraw the map for the new box shape
    let rz = 0;
    const onResize = () => { clearTimeout(rz); rz = setTimeout(() => { if (alive && svg && Math.abs(box.clientWidth - W) > 40) route(); }, 250); };
    window.addEventListener('resize', onResize);
    return () => { alive = false; window.removeEventListener('resize', onResize); };
  }

  // ---------- boot ----------
  async function boot() {
    loadLocal(); applyTheme();
    try {
      const res = await fetch('data/course.json', { cache: 'no-cache' });
      C = await res.json();
      // no typed (open) answers anywhere: only click/tap question types
      C.topics.forEach((t) => { t.questions = t.questions.filter((q) => q.type !== 'cloze'); });
    } catch (e) {
      $('#boot').textContent = 'Kurz se nepodařilo načíst. Obnov stránku.';
      const bs = $('#boot-screen'); if (bs) { bs.querySelector('.spinner')?.remove(); bs.append(h('p', { class: 'boot-msg' }, 'Kurz se nepodařilo načíst. Zkontroluj internet a obnov stránku.')); }
      return;
    }
    indexCourse();
    window.addEventListener('hashchange', route);
    // a link to the page we are already on (e.g. "Zpět do lekce" from that lesson's check) fires no hashchange: re-render instead
    document.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (a && !e.defaultPrevented && a.getAttribute('href') === (location.hash || '#domu')) { e.preventDefault(); route(); }
    });
    if (window.topojson) loadWorld().then(registerMapQuestions).catch(() => {});
    if (window.KurzCloud) { const b = $('#boot'); if (b) b.textContent = 'Přihlašování…'; initSync(); } else { route(); setSync(false); appReady(); }
  }
  // Safari ignores user-scalable=no: stop page pinch-zoom here (the map handles its own two-finger zoom via touch events)
  for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, (x) => { if (!(x.target.closest && x.target.closest('.map-box'))) x.preventDefault(); }, { passive: false });
  window.addEventListener('error', () => appReady());
  window.addEventListener('unhandledrejection', () => appReady());
  boot().catch(() => appReady());
})();
