'use strict';
/* Spielfigur, Bewohner, Begleiter, Interaktion, Dialoge mit Übersetzung, Notizbuch, Nahansicht, Speichern, Schleife */
(() => {
  const $ = id => document.getElementById(id);
  const rooms = {}, keys = {}, DIRV = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  let room, mode = 'title', time = 0, last = performance.now(), fadeV = 1, fadeTo = 1, fadeCb = null, stepT = 0, cand = null, comp = null;

  /* ---------- Figuren ---------- */
  const sheets = {};
  const sheetOf = (id, sit) => sheets[id + (sit ? ':sit' : '')] || (sheets[id + (sit ? ':sit' : '')] = id === 'cat' ? G.catSheet() : G.charSheet(G.CAST[id], { sit }));
  function actor(id, o) {
    const isCat = id === 'cat', sheet = sheetOf(id, o.sit);
    return { id, def: o, sheet, sil: G.silhouette(sheet), cat: isCat, sit: !!o.sit, tl: !!o.tl, keyOff: o.keyOff || 0, x: o.x, z: o.z, dir: o.dir || 0, fr: 6, anim: 0, idle: Math.random() * 3, wander: o.wander, wi: 0, wait: 1 + Math.random() * 3, spd: 1.25 * (o.slow ? .75 : 1), talkN: 0, r: isCat ? .22 : .3, sx: 0, sy: 0 };
  }
  function frame(a) {
    if (a.cat) { const d = a.dir === 3 ? 1 : a.dir === 2 ? 0 : (a.lastSide || 0); a.lastSide = d; a.sx = (a.moving ? a.fr % 4 : 4) * G.FW; a.sy = d * G.FH; }
    else { const f = a.moving && !a.sit ? a.fr : 6 + ((a.idle | 0) % 2); a.sx = f * G.FW; a.sy = a.dir * G.FH; }
  }
  const player = actor('player', { x: 0, z: 0 });

  /* ---------- Kollision ---------- */
  const hit = (x, z, r, self) => {
    const d = room.d; if (x < r || z < r || x > d.W - r || z > d.D - r) return true;
    for (const [a, b, w, h] of room.solids) if (x + r > a && x - r < a + w && z + r > b && z - r < b + h) return true;
    for (const n of room.npcs) if (n !== self && n !== comp && self !== comp && Math.hypot(n.x - x, n.z - z) < r + n.r) return true;
    if (self !== player && self !== comp && Math.hypot(player.x - x, player.z - z) < r + player.r) return true;
    return false;
  };
  const moveA = (a, dx, dz) => { if (!hit(a.x + dx, a.z, a.r, a)) a.x += dx; if (!hit(a.x, a.z + dz, a.r, a)) a.z += dz; };
  const cond = c => c === undefined ? true : typeof c === 'function' ? !!c(G.S) : c[0] === '!' ? !G.flag(c.slice(1)) : G.flag(c);

  /* ---------- Räume ---------- */
  function syncNpcs() { // Bewohner nach Merkern ein- und ausblenden, Begleiter mitnehmen
    room.cache = room.cache || {};
    room.npcs = [];
    for (const n of room.d.npc || []) {
      if (!cond(n.if) || n.id === G.S.companion) continue;
      const a = room.cache[n.id] || (room.cache[n.id] = actor(n.id, n)); frame(a); room.npcs.push(a);
    }
    if (G.S.companion) {
      if (!comp || comp.id !== G.S.companion) comp = actor(G.S.companion, { x: player.x, z: player.z });
      comp.sit = false; comp.sheet = sheetOf(comp.id, false); comp.sil = G.silhouette(comp.sheet); comp.keyOff = 0; comp.tl = true; comp.wander = null; comp.talking = false;
      const [fx, fz] = DIRV[player.dir]; comp.x = player.x - fx * .9; comp.z = player.z - fz * .9;
      if (hit(comp.x, comp.z, comp.r, comp)) { comp.x = player.x + (player.x < room.d.W / 2 ? .8 : -.8); comp.z = player.z; }
      comp.dir = player.dir; frame(comp); room.npcs.push(comp);
    } else comp = null;
  }
  function enter(id, sp) {
    if (!rooms[id]) rooms[id] = G.build(id);
    room = rooms[id]; G.S.room = id;
    player.x = sp[0]; player.z = sp[1]; player.dir = sp[2] ?? 0; player.moving = false; frame(player);
    syncNpcs(); camFollow(true);
    $('place').textContent = room.d.name; $('place').classList.remove('show'); void $('place').offsetWidth; $('place').classList.add('show');
    G.au.amb(room.d.amb || (room.d.ext ? 'out' : 'in'));
    if (mode === 'title') return;
    G.S.pos = [player.x, player.z, player.dir]; G.save();
    if (room.d.onEnter && !G.flag('entered:' + id)) { G.set('entered:' + id); setTimeout(() => run(room.d.onEnter), 700); }
  }
  // Übergang mit Abblende; optional eine Texttafel (z. B. „Zwei Tage später“)
  function travel(to, spawn, o = {}) {
    mode = 'fade'; if (!o.quiet) G.au.door(); fadeTo = 0;
    fadeCb = () => {
      if (o.time) G.S.time = o.time;
      const goOn = () => { enter(to, spawn); fadeTo = 1; mode = 'play'; };
      if (o.card) showCard(o.card, goOn); else goOn();
    };
  }
  function go(ex) {
    if (!cond(ex.if)) { const [fx, fz] = DIRV[player.dir]; player.x -= fx * .35; player.z -= fz * .35; if (ex.no) run(typeof ex.no === 'string' ? [['', ex.no]] : ex.no); return; }
    if (ex.msg) { const [fx, fz] = DIRV[player.dir]; player.x -= fx * .35; player.z -= fz * .35; say([['', ex.msg]]); return; }
    if (ex.steps) { const [fx, fz] = DIRV[player.dir]; player.x -= fx * .35; player.z -= fz * .35; run(ex.steps); return; }
    travel(ex.to, ex.spawn, ex);
  }
  function camFollow(snap) { G.camTo(room, room.sx(player.x), room.sy(player.z) - 30, snap); }
  function showCard(text, cb) {
    const c = $('card'); c.innerHTML = text.split('\n').map((l, i) => `<p${i ? '' : ' class="big"'}>${l}</p>`).join(''); c.classList.add('on'); mode = 'card';
    let done = false; const fin = () => { if (done) return; done = true; c.classList.remove('on'); setTimeout(cb, 400); };
    G._cardSkip = fin; setTimeout(fin, 2600 + text.length * 25);
  }

  /* ---------- Dialoge ---------- */
  // Schritte: [wer, Text], [wer, Original, { lang, tr, by }], { ask: [[Antwort, Schritte, Ende?, Bedingung?]] },
  // { set }, { learn: [[Wort, Sprache, Bedeutung]] }, { note }, { if, then, else }, { view }, { go: [Raum, x, z, Richtung], card, time },
  // { companion }, { do: fn }, { time }, { lantern }
  const D = { stack: [], typing: false, full: '', shown: 0, opts: null, sel: 0, onEnd: null, cur: null };
  const LANG = { pl: 'polnisch', uk: 'ruthenisch' };
  function run(steps, onEnd) { if (typeof steps === 'function') steps = steps(G.S); D.stack = [{ steps, i: 0 }]; D.onEnd = onEnd; mode = 'dialog'; next(); }
  const say = run;
  const present = by => (comp && comp.id === by) || room.npcs.some(n => n.id === by && n.tl);
  function next() {
    $('opts').innerHTML = ''; D.opts = null; $('tr').textContent = ''; $('tr').classList.remove('on');
    for (;;) {
      while (D.stack.length && D.stack[D.stack.length - 1].i >= D.stack[D.stack.length - 1].steps.length) D.stack.pop();
      if (!D.stack.length) { $('dlg').classList.remove('open'); if (mode === 'dialog') mode = 'play'; const cb = D.onEnd; D.onEnd = null; G.save(); cb && cb(); return; }
      const top = D.stack[D.stack.length - 1], st = top.steps[top.i++];
      if (Array.isArray(st)) { line(st); return; }
      if (st.ask) { ask(st); return; }
      if (st.go) { const [to, x, z, d] = st.go; $('dlg').classList.remove('open'); D.stack = []; const cb = D.onEnd; D.onEnd = null; travel(to, [x, z, d], st); cb && cb(); return; }
      if (st.set) { if (typeof st.set === 'string') G.set(st.set); else Object.assign(G.S.flags, st.set); continue; }
      if (st.herr) { G.S.herr += st.herr; continue; }
      if (st.time) { G.S.time = st.time; continue; }
      if (st.lantern !== undefined) { G.S.lantern = st.lantern; continue; }
      if (st.learn) { let n = 0; for (const [w, l, de] of st.learn) if (G.learn(w, l, de)) n++; if (n) toast(`${n} ${n === 1 ? 'neues Wort' : 'neue Wörter'} im Wörterbuch`); continue; }
      if (st.note) { if (G.note(st.note)) toast('Ins Gutachten eingetragen: ' + st.note.name); continue; }
      if (st.if !== undefined) { D.stack.push({ steps: cond(st.if) ? st.then || [] : st.else || [], i: 0 }); continue; }
      if (st.do) { st.do(G.S, api); continue; }
      if (st.companion !== undefined) { G.S.companion = st.companion || null; syncNpcs(); continue; }
      if (st.view) { $('dlg').classList.remove('open'); openView(st.view, () => next()); return; }
      if (st.card) { $('dlg').classList.remove('open'); showCard(st.card, () => { mode = 'dialog'; next(); }); return; }
    }
  }
  function line(st) {
    const [who, text, o] = st; $('dlg').classList.add('open');
    const nm = who ? G.NAMES[who] || who : '';
    $('who').textContent = nm; $('who').style.visibility = nm ? 'visible' : 'hidden'; setPortrait(who === 'me' ? 'player' : who);
    D.cur = st; D.full = text; D.shown = 0; D.typing = true; $('txt').textContent = ''; $('more').style.visibility = 'hidden';
    $('txt').classList.toggle('narr', !who || who === 'me'); $('txt').classList.toggle('foreign', !!(o && o.lang));
    $('txt').lang = o && o.lang ? o.lang : 'de';
  }
  function finishLine() {
    D.typing = false; $('more').style.visibility = 'visible';
    const o = D.cur && D.cur[2]; if (!o || !o.lang) { $('txt').textContent = D.full; return; }
    $('txt').innerHTML = gloss(D.full);
    if (o.tr && present(o.by || 'ostrowski')) { $('tr').innerHTML = `<b>${G.NAMES[o.by || 'ostrowski']} übersetzt:</b> »${esc(o.tr)}«`; $('tr').classList.add('on'); }
    else if (D.cur[0] !== 'me' && !G.S.flags['hint:' + o.lang]) { G.S.flags['hint:' + o.lang] = 1; $('tr').innerHTML = `<i>Sie verstehen kein Wort. Das war ${LANG[o.lang] || 'fremd'}.</i>`; $('tr').classList.add('on'); }
  }
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // bekannte Wörter im Original hervorheben, mit Bedeutung
  function gloss(text) {
    const ws = Object.keys(G.S.words).sort((a, b) => b.length - a.length); let h = esc(text);
    for (const w of ws) { const re = new RegExp(`(^|[^\\p{L}])(${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?=[^\\p{L}]|$)`, 'giu'); h = h.replace(re, (m, a, b) => `${a}<span class="kw" title="${esc(G.S.words[w].de)}">${b}<sup>${esc(G.S.words[w].de)}</sup></span>`); }
    return h;
  }
  function ask(st) {
    $('dlg').classList.add('open');
    $('who').textContent = G.NAMES.me; $('who').style.visibility = 'visible'; $('txt').textContent = ''; setPortrait('player'); D.typing = false; $('more').style.visibility = 'hidden';
    D.opts = st.ask.filter(o => cond(o[3])); D.sel = 0; D.askStep = st;
    $('opts').innerHTML = D.opts.map((o, i) => `<button class="opt" data-i="${i}">${o[0]}</button>`).join('');
    [...$('opts').children].forEach(b => { b.onclick = () => choose(+b.dataset.i); b.onmouseenter = () => { D.sel = +b.dataset.i; markOpt(); }; });
    markOpt();
  }
  const ptx = $('pt').getContext('2d'); let ptId = null, ptF = -1;
  function setPortrait(id) { ptId = id && G.CAST[id] && id !== 'cat' ? id : null; ptF = -1; $('dlg').classList.toggle('pt', !!ptId); }
  function portraitTick() {
    if (!ptId || mode !== 'dialog') return;
    const f = time % 3.4 < .13 ? 2 : D.typing && (time * 8 | 0) % 2 ? 1 : 0; if (f === ptF) return; ptF = f;
    ptx.imageSmoothingEnabled = false; ptx.clearRect(0, 0, G.PW, G.PH); ptx.drawImage(G.portrait(ptId), f * G.PW, 0, G.PW, G.PH, 0, 0, G.PW, G.PH);
  }
  const markOpt = () => [...$('opts').children].forEach((b, i) => b.classList.toggle('sel', i === D.sel));
  function choose(i) { const o = D.opts[i]; G.au.sel(); D.stack.push({ steps: o[2] ? o[1] : [...o[1], D.askStep], i: 0 }); next(); }
  function advance() {
    if (D.opts) { choose(D.sel); return; }
    if (D.typing) { D.shown = D.full.length; finishLine(); return; }
    next();
  }
  function typeTick(dt) {
    if (!D.typing) return; const before = D.shown | 0; D.shown += dt * 52; const n = Math.min(D.full.length, D.shown | 0);
    if (n !== before) { $('txt').textContent = D.full.slice(0, n); if (n % 3 === 0) G.au.blip(); }
    if (n >= D.full.length) finishLine();
  }

  /* ---------- Hinweise, Notizbuch, Nahansicht ---------- */
  let toastT = null;
  function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); G.au.sel(); }
  let bookTab = 'gut', prevMode = 'play';
  function openBook(tab) {
    if (mode !== 'play' && mode !== 'book') return; if (tab) bookTab = tab;
    if (mode === 'book' && !tab) return closeBook(); prevMode = 'play'; mode = 'book';
    const b = $('book'); b.classList.add('open'); renderBook();
  }
  function closeBook() { $('book').classList.remove('open'); mode = prevMode; }
  function renderBook() {
    const S = G.S, b = $('bookBody');
    document.querySelectorAll('#book .tab').forEach(t => t.classList.toggle('sel', t.dataset.tab === bookTab));
    if (bookTab === 'gut') {
      const secs = G.SECTIONS.map(sec => { const ns = S.notes.filter(n => n.sec === sec); if (!ns.length) return ''; return `<h3>${sec}</h3>` + ns.map(n => `<div class="row${n.val == null && sec !== 'Grundlagen' ? ' nv' : ''}"><div><b>${esc(n.name)}</b>${n.note ? `<p>${esc(n.note)}</p>` : ''}</div><span>${sec === 'Grundlagen' && n.val == null ? '' : G.kronen(n.val)}</span></div>`).join(''); }).join('');
      b.innerHTML = `<h2>Gutachten über das Gut Hlyboke</h2><p class="sub">Erstellt im Auftrag Sr. Hochgeboren Graf Teodor Wyszomirski · ${G.TIMES[S.time].label}${S.day ? ', Tag ' + S.day : ''}</p>` + (secs || '<p class="empty">Noch keine Einträge. Untersuchen Sie, was zum Gut gehört.</p>') + `<div class="sum"><span>Summe der Schätzungen</span><b>${G.kronen(G.total())}</b></div>`;
    } else {
      const ws = Object.entries(S.words);
      b.innerHTML = `<h2>Wörterbuch</h2><p class="sub">Was Sie verstanden zu haben glauben.</p>` + (ws.length ? ['uk', 'pl'].map(l => { const e = ws.filter(([, v]) => v.lang === l); return e.length ? `<h3>${l === 'uk' ? 'Ruthenisch' : 'Polnisch'}</h3>` + e.map(([w, v]) => `<div class="row"><div><b lang="${l}">${esc(w)}</b></div><span>${esc(v.de)}</span></div>`).join('') : ''; }).join('') : '<p class="empty">Noch leer.</p>');
    }
  }
  document.querySelectorAll('#book .tab').forEach(t => t.addEventListener('click', () => { bookTab = t.dataset.tab; renderBook(); }));
  $('bookClose').addEventListener('click', closeBook);
  let viewCb = null;
  function openView(id, cb) {
    const v = G.VIEWS[id], c = $('vc'), img = v.img || (v.img = v.paint());
    c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0);
    $('vcap').textContent = v.cap || ''; $('view').classList.add('open'); viewCb = cb; mode = 'view'; G.au.sel();
  }
  function closeView() { $('view').classList.remove('open'); mode = 'dialog'; const cb = viewCb; viewCb = null; if (cb) cb(); else { mode = 'play'; } }
  $('view').addEventListener('click', closeView);

  /* ---------- Interaktion ---------- */
  function findCand() {
    const [fx, fz] = DIRV[player.dir]; let best = null, bd = 1e9;
    const test = (px, pz, item, prio = 0, reach = 0) => {
      const dx = px - player.x, dz = pz - player.z, dist = Math.hypot(dx, dz);
      if (dist > .85 + reach) return; const dot = dist < .05 ? 1 : (dx * fx + dz * fz) / dist; if (dot < .3) return;
      const s = dist - prio - dot * .2; if (s < bd) { bd = s; best = item; }
    };
    for (const it of room.inter) { if (!cond(it.if)) continue; const [a, b, w, h] = it.rect; test(Math.max(a, Math.min(player.x, a + w)), Math.max(b, Math.min(player.z, b + h)), it, it.prio); }
    for (const n of room.npcs) { const dx = n.x - player.x, dz = n.z - player.z, d = Math.hypot(dx, dz) || 1; test(n.x - dx / d * n.r, n.z - dz / d * n.r, { npc: n }, .1 + (n.def.reach || 0), n.def.reach || 0); }
    return best;
  }
  function talkSteps(n) {
    const t = G.TALK[n.id]; if (!t) return [['', '…']];
    if (typeof t === 'function') return t(G.S, n);
    const k = n.talkN < t.length ? n.talkN : (t.length > 2 ? 1 + (n.talkN - 1) % (t.length - 1) : t.length - 1);
    return t[k];
  }
  function interact(it) {
    if (it.npc) {
      const n = it.npc, steps = talkSteps(n);
      n.talkN++; n.talking = true;
      if (!n.cat && !n.sit) { const dx = player.x - n.x, dz = player.z - n.z; n.dir = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 2 : 3) : (dz > 0 ? 0 : 1); n.moving = false; frame(n); }
      if (n.cat) { G.au.purr(); n.moving = false; n.wait = 4; frame(n); }
      run(steps, () => { n.talking = false; n.wait = 2 + Math.random() * 2; });
      return;
    }
    const A = G.au;
    switch (it.act) {
      case 'lamp': it.lamp.on = !it.lamp.on; A.lampSound(it.lamp.on); return;
      case 'piano': A.piano(); break;
      case 'clock': A.chime(); break;
      case 'gramo': A.gramo(); break;
      case 'fire': A.crackle(); break;
      case 'globe': it.item.spin = 9; A.click(); break;
      case 'whistle': A.whistle(); break;
    }
    const steps = [];
    if (it.steps) steps.push(...(typeof it.steps === 'function' ? it.steps(G.S) : it.steps));
    else if (it.say) steps.push(['', it.say]);
    if (it.view) steps.push({ view: it.view });
    if (it.note) steps.push({ note: it.note });
    if (steps.length) run(steps);
  }

  /* ---------- Eingabe ---------- */
  const pressed = k => {
    if (mode === 'title') return;
    if (mode === 'card') { G._cardSkip && G._cardSkip(); return; }
    if (mode === 'view') { if (k === 'act' || k === 'esc') closeView(); return; }
    if (mode === 'book') { if (k === 'esc' || k === 'book') closeBook(); return; }
    if (k === 'book') return openBook();
    if (k === 'act') { if (mode === 'dialog') advance(); else if (mode === 'play' && cand) interact(cand); }
  };
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase(); keys[k] = true;
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(k)) e.preventDefault();
    if (e.repeat) return;
    if (mode === 'title') { if (k === 'enter' || k === ' ' || k === 'e') startGame(G.hasSave()); return; }
    if (k === 'tab' || k === 'f2') { $('dbg').classList.toggle('open'); return; }
    if (k === 'm') { G.au.mute(G.au.on); $('mute').textContent = G.au.on ? 'Ton an' : 'Ton aus'; return; }
    if (k === 'n' || k === 'i') return pressed('book');
    if (k === 'escape') return pressed('esc');
    if (mode === 'book' && (k === 'arrowleft' || k === 'arrowright' || k === 'a' || k === 'd')) { bookTab = bookTab === 'gut' ? 'wort' : 'gut'; renderBook(); return; }
    if (mode === 'dialog' && D.opts) {
      if (k === 'arrowup' || k === 'w') { D.sel = (D.sel + D.opts.length - 1) % D.opts.length; markOpt(); G.au.blip(); return; }
      if (k === 'arrowdown' || k === 's') { D.sel = (D.sel + 1) % D.opts.length; markOpt(); G.au.blip(); return; }
    }
    if (k === 'e' || k === ' ' || k === 'enter') pressed('act');
  });
  addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  $('dlg').addEventListener('click', e => { if (!e.target.classList.contains('opt')) pressed('act'); });
  $('card').addEventListener('click', () => pressed('act'));
  const stick = { on: false, x: 0, y: 0, sx: 0, sy: 0, id: null };
  $('game').addEventListener('touchstart', e => { const t = e.changedTouches[0]; if (mode !== 'play') return pressed('act'); stick.on = true; stick.id = t.identifier; stick.sx = t.clientX; stick.sy = t.clientY; stick.x = stick.y = 0; }, { passive: true });
  $('game').addEventListener('touchmove', e => { for (const t of e.changedTouches) if (t.identifier === stick.id) { stick.x = (t.clientX - stick.sx) / 40; stick.y = (t.clientY - stick.sy) / 40; } }, { passive: true });
  $('game').addEventListener('touchend', e => { for (const t of e.changedTouches) if (t.identifier === stick.id) { stick.on = false; stick.x = stick.y = 0; } }, { passive: true });
  $('tact').addEventListener('click', () => pressed('act'));
  $('bookBtn').addEventListener('click', () => pressed('book'));
  $('fxbtn').addEventListener('click', () => $('dbg').classList.toggle('open'));
  $('mute').addEventListener('click', () => { G.au.mute(G.au.on); $('mute').textContent = G.au.on ? 'Ton an' : 'Ton aus'; });
  for (const inp of document.querySelectorAll('#dbg input[type=checkbox]')) { if (inp.name === 'lantern') { inp.addEventListener('change', () => { G.S.lantern = inp.checked; }); continue; } inp.checked = G.fx[inp.name]; inp.addEventListener('change', () => { G.fx[inp.name] = inp.checked; }); }
  $('dbgTime').innerHTML = Object.entries(G.TIMES).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('');
  $('dbgTime').addEventListener('change', e => { G.S.time = e.target.value; });
  $('dbgWipe').addEventListener('click', () => { G.wipe(); location.reload(); });

  /* ---------- Start ---------- */
  function startGame(cont) {
    if (mode !== 'title') return; G.au.init(); $('title').classList.add('gone');
    if (cont && G.load() && G.S.room && G.ROOMS[G.S.room]) { mode = 'play'; enter(G.S.room, G.S.pos || G.ROOMS[G.S.room].start || [2, 2, 0]); return; }
    G.newGame(); mode = 'play'; const s = G.START;
    G.S.time = s.time; showCard(s.card, () => { enter(s.room, s.at); mode = 'play'; });
  }
  $('newBtn').addEventListener('click', () => { G.wipe(); startGame(false); });
  $('contBtn').addEventListener('click', () => startGame(true));

  /* ---------- Bewohner und Begleiter ---------- */
  function npcTick(n, dt) {
    if (n === comp && mode === 'play') { // folgt mit Abstand
      const [fx, fz] = DIRV[player.dir], tx = player.x - fx * .95, tz = player.z - fz * .95, dx = tx - n.x, dz = tz - n.z, d = Math.hypot(dx, dz);
      if (d > .35 && Math.hypot(player.x - n.x, player.z - n.z) > 1) {
        const s = Math.min(d, (d > 2.5 ? 4.4 : 2.8) * dt), ox = n.x, oz = n.z; moveA(n, dx / d * s, dz / d * s);
        n.moving = Math.hypot(n.x - ox, n.z - oz) > 1e-4;
        if (n.moving) { n.dir = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 2 : 3) : (dz > 0 ? 0 : 1); n.anim += dt * 9; n.fr = (n.anim | 0) % 6; }
        if (d > 4) { n.x = tx; n.z = tz; }
      } else n.moving = false;
      return;
    }
    if (n.talking || !n.wander || n.sit) { n.moving = false; return; }
    if (n.wait > 0) { n.wait -= dt; n.moving = false; return; }
    const [tx, tz] = n.wander[n.wi], dx = tx - n.x, dz = tz - n.z, d = Math.hypot(dx, dz);
    if (d < .06) { n.wi = (n.wi + 1) % n.wander.length; n.wait = 2 + Math.random() * 4; n.moving = false; return; }
    const s = Math.min(d, n.spd * dt), ox = n.x, oz = n.z; moveA(n, dx / d * s, dz / d * s);
    n.moving = Math.hypot(n.x - ox, n.z - oz) > 1e-4; if (!n.moving) { n.wait = .6; return; }
    n.dir = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 2 : 3) : (dz > 0 ? 0 : 1);
    n.anim += dt * 8; n.fr = n.cat ? (n.anim | 0) % 4 : (n.anim | 0) % 6;
  }

  /* ---------- Schleife ---------- */
  const bubble = $('bubble');
  let fpsT = 0, fpsN = 0, saveT = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt;
    player.moving = false;
    if (mode === 'play') {
      let ix = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + stick.x, iz = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0) + stick.y;
      const m = Math.hypot(ix, iz);
      if (m > .2) {
        ix /= Math.max(1, m); iz /= Math.max(1, m);
        const run = keys.shift || m > 2.2, sp = (run ? 4.4 : 2.7) * dt;
        player.dir = Math.abs(ix) > Math.abs(iz) ? (ix > 0 ? 2 : 3) : (iz > 0 ? 0 : 1);
        moveA(player, ix * sp, iz * sp); player.moving = true;
        const before = player.fr; player.anim += dt * (run ? 13 : 9); player.fr = (player.anim | 0) % 6;
        if (player.fr !== before && player.fr % 3 === 1) G.au.step(room.surfAt ? room.surfAt(player.x, player.z) : room.d.floor);
        for (const ex of room.exits) { const [a, b, w, h] = ex.rect; if (player.x > a && player.x < a + w && player.z > b && player.z < b + h) { go(ex); break; } }
      } else { player.anim = 0; }
      saveT += dt; if (saveT > 5) { saveT = 0; G.S.pos = [player.x, player.z, player.dir]; G.save(); }
    }
    player.idle += dt * 1.2; frame(player);
    if (room) {
      for (const n of room.npcs) { npcTick(n, dt); n.idle += dt * 1.1; frame(n); }
      for (const u of room.upd) u(time, dt);
    }
    typeTick(dt); portraitTick();
    cand = mode === 'play' && room ? findCand() : null;
    if (cand) {
      let p; if (cand.npc) p = G.screenOf(room, cand.npc.x, cand.npc.z, cand.npc.cat ? 30 : cand.npc.sit ? 58 : 70); else { const [a, b, w, h] = cand.rect; p = G.screenOf(room, a + w / 2, b + h / 2, cand.act === 'lamp' ? 50 : 40); }
      bubble.style.left = Math.round(p.x) + 'px'; bubble.style.top = Math.round(p.y) + 'px'; bubble.classList.add('on');
      bubble.textContent = cand.npc ? (cand.npc.cat ? '♥' : '…') : cand.view ? '◉' : '!';
    } else bubble.classList.remove('on');
    fadeV += (fadeTo - fadeV) * Math.min(1, dt * 9); if (fadeCb && fadeV < .02) { const c = fadeCb; fadeCb = null; fadeV = 0; c(); }
    if (!room) return;
    camFollow(false);
    G.lanternAt = G.S.lantern ? [player.x, player.z] : null;
    G.draw(room, [player, ...room.npcs], time, mode === 'card' ? 0 : fadeV);
    fpsN++; fpsT += dt; if (fpsT > .5) { $('stats').textContent = `${Math.round(fpsN / fpsT)} fps · intern ${G.VW}×${G.VHT} · ${room.items.length + room.npcs.length + 1} Sprites · ${G.S.room}`; fpsT = fpsN = 0; }
  }

  const api = { travel, toast, openView, get room() { return room; }, player };
  addEventListener('resize', G.resize); G.resize();
  const ids = Object.keys(G.CAST), bar = $('bar'); let i = 0;
  (function prep() { // Porträts vorbereiten, dann den ersten Raum
    G.portrait(ids[i]); sheetOf(ids[i]); i++; bar.style.width = (i / (ids.length + 1) * 100) + '%';
    if (i < ids.length) return setTimeout(prep, 0);
    const s = G.START; G.S.time = s.time; enter(s.room, s.at); G.S.room = null; bar.style.width = '100%';
    $('contBtn').hidden = !G.hasSave(); $('title').classList.add('ready'); requestAnimationFrame(loop); window.__ready = true;
  })();
  G.dbg = { rooms, get room() { return room; }, player, enter, get mode() { return mode; }, say, run, travel, openBook, closeBook, openView, get comp() { return comp; }, get cand() { return cand; }, D };
})();
