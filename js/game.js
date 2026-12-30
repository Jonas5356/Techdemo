'use strict';
/* Spielfigur, Bewohner, Begleiter, Interaktion, Dialoge mit Übersetzung, Notizbuch, Nahansicht, Speichern, Schleife */
(() => {
  const $ = id => document.getElementById(id);
  let spur = []; const rooms = {}, keys = {}, DIRV = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  let room, mode = 'title', time = 0, last = performance.now(), fadeV = 1, fadeTo = 1, fadeCb = null, stepT = 0, cand = null, comp = null;

  /* ---------- Figuren ---------- */
  const sheets = {};
  const sheetOf = (id, sit, bar, saat) => { const k = id + (sit ? ':sit' : '') + (bar ? ':bar' : '') + (saat ? ':saat' : ''); return sheets[k] || (sheets[k] = id === 'cat' ? G.catSheet() : G.charSheet(bar ? Object.assign({}, G.CAST[id] || G.NEBEN[id], { hat: undefined }) : saat ? Object.assign({}, G.CAST[id], { saat: 1 }) : G.CAST[id] || G.NEBEN[id], { sit })); };
  const kleide = a => { a.sheet = sheetOf(a.id, a.sit, a.bar, a.def.saat); a.wb = null; a.sil = G.silhouette(a.sheet); };
  // Wer den Hut abgenommen hat, steht auch ohne ihn da: G.BAR nach Lage, { hut: [wer, 0|1] } im Gespräch
  const huete = a => { const b = !!(a.hut !== undefined ? !a.hut : room.d.barhaupt || G.BAR[a.id] && G.BAR[a.id](G.S)); if (b !== !!a.bar && !a.cat) { a.bar = b; kleide(a); } };
  function actor(id, o) {
    const isCat = id === 'cat', sheet = sheetOf(id, o.sit, false, o.saat);
    return { id, def: o, sheet, sil: G.silhouette(sheet), cat: isCat, sit: !!o.sit, tl: !!o.tl, keyOff: o.keyOff || 0, x: o.x, z: o.z, dir: o.dir || 0, fr: 6, anim: 0, idle: Math.random() * 3, wander: o.wander, wi: 0, wait: o.pause === 0 ? 0 : 1 + Math.random() * 3, spd: 1.25 * (o.slow ? .75 : 1), talkN: 0, r: isCat ? .22 : .3, sx: 0, sy: 0 };
  }
  function frame(a) {
    if (a.cat) { const d = a.dir === 3 ? 1 : a.dir === 2 ? 0 : (a.lastSide || 0); a.lastSide = d; a.sx = (a.moving ? a.fr % 4 : 4) * G.FW; a.sy = d * G.FH; }
    else { const f = a.moving && !a.sit ? a.fr : 6 + ((a.idle | 0) % 2); a.sx = f * G.FW; a.sy = a.dir * G.FH; }
  }
  // Arbeitet hier gerade jemand so? Wer Hollerer ansieht, hält inne
  G.amWerk = w => room.npcs.some(n => n.def.werk === w && !n.hidden && !(n.gz > 0));
  const player = G.player = actor('player', { x: 0, z: 0 });

  /* ---------- Kollision ---------- */
  const hit = (x, z, r, self) => {
    const d = room.d; if (x < r || z < r || x > d.W - r || z > d.D - r) return true;
    if (room.wet && (room.wet(x - r * .7, z) || room.wet(x + r * .7, z) || room.wet(x, z - r * .5) || room.wet(x, z + r * .4))) return true;
    for (const [a, b, w, h, c] of room.solids) if ((!c || cond(c)) && x + r > a && x - r < a + w && z + r > b && z - r < b + h) return true;
    for (const n of room.npcs) if (n !== self && n !== comp && self !== comp && n.zug === undefined && !n.hidden && Math.hypot(n.x - x, n.z - z) < r + n.r) return true;
    if (self !== player && self !== comp && Math.hypot(player.x - x, player.z - z) < r + player.r) return true;
    return false;
  };
  const moveA = (a, dx, dz) => { if (!hit(a.x + dx, a.z, a.r, a)) a.x += dx; if (!hit(a.x, a.z + dz, a.r, a)) a.z += dz; };
  const cond = c => c === undefined ? true : typeof c === 'function' ? !!c(G.S) : c[0] === '!' ? !G.flag(c.slice(1)) : G.flag(c);

  /* ---------- Räume ---------- */
  function syncNpcs(place) { // Bewohner nach Merkern ein- und ausblenden, Begleiter mitnehmen
    room.cache = room.cache || {};
    const before = room.npcs || []; if (place) { player.hut = undefined; huete(player); }
    room.npcs = [];
    for (const n of room.d.npc || []) {
      if (!cond(n.if) || n.id === G.S.companion || G.fehltHeute(G.S, n)) continue;
      const ck = n.key || n.id; if (place && room.cache[ck] && room.cache[ck].warMit) delete room.cache[ck]; // wer mitgegangen ist, steht beim nächsten Mal wieder an seinem Platz
      const a = room.cache[ck] || (room.cache[ck] = actor(n.id, n)); if (n.wo && !a.scripted) [a.x, a.z] = n.wo(G.S); if (place) a.hut = undefined; huete(a); frame(a); room.npcs.push(a);
    }
    if (G.S.companion) {
      let fresh = false;
      if (!comp || comp.id !== G.S.companion) { comp = before.find(n => n.id === G.S.companion) || null; if (!comp) { comp = actor(G.S.companion, { x: player.x, z: player.z }); fresh = true; } }
      comp.warMit = true; comp.sit = false; kleide(comp); comp.keyOff = 0; comp.tl = true; comp.wander = null; comp.talking = false; comp.def = Object.assign({}, comp.def, { reach: 0 });
      if (place || fresh) {
        comp.hidden = false; comp.path = null; comp.scripted = false;
        const [fx, fz] = DIRV[player.dir]; comp.x = player.x - fx * .9; comp.z = player.z - fz * .9;
        if (hit(comp.x, comp.z, comp.r, comp)) { comp.x = player.x + (player.x < room.d.W / 2 ? .8 : -.8); comp.z = player.z; }
        comp.dir = player.dir;
      }
      if (place || fresh) comp.hut = undefined; huete(comp); frame(comp); room.npcs.push(comp);
    } else comp = null;
    // Ein ganzer Zug von Leuten geht in Hollerers Spur: S.zug = [ids]. Wer noch nicht durch die Tür ist, ist nicht zu sehen
    (G.S.zug || []).forEach((id, k) => {
      let a = before.find(n => n.zug !== undefined && n.id === id);
      if (!a || place) { a = room.cache['zug:' + id] || (room.cache['zug:' + id] = actor(id, { x: player.x, z: player.z })); a.hidden = true; a.path = null; a.scripted = false; a.x = player.x; a.z = player.z; a.dir = player.dir; }
      a.zug = k; a.tl = id === 'ioann'; frame(a); room.npcs.push(a);
    });
  }
  function enter(id, sp) {
    if (!rooms[id]) rooms[id] = G.build(id);
    room = rooms[id]; G.S.room = id; G.S.seen[id] = 1; G.messung = null; G.zaehler(''); G.betreten(G.S, id);
    if (player.seat) standUp(true); if (player.sit) pose(player, false); // auch wer in einer Szene Platz genommen hat (Fuhrwerk), kommt stehend an
    player.x = sp[0]; player.z = sp[1]; player.dir = sp[2] ?? 0; player.moving = false; player.hidden = false; player.path = null; frame(player);
    room.idleT = 0; room.seats = room.seats || seatsOf(room.d);
    G.trainV = room.d.rock ? 1 : 0; G.trainPos = 0; G.trainBrake = false;
    spur = [[player.x, player.z]]; syncNpcs(true);
    if (room.d.startSeat && !G.flag('entered:' + id)) { const q = room.seats.find(q2 => q2.id === room.d.startSeat); if (q) sitDown(q, true); }
    camFollow(true);
    $('place').innerHTML = room.d.name + (room.d.valley ? `<small>Tag ${G.S.day}, ${G.TIMES[G.S.time].label}</small>` : ''); $('mapBtn').hidden = !room.d.valley; $('place').classList.remove('show'); void $('place').offsetWidth; $('place').classList.add('show');
    klang();
    if (mode === 'title') return;
    savePos(); G.save();
    if (room.d.onEnter && !G.stichZeit(G.S) && !G.flag('entered:' + id)) { G.set('entered:' + id); const r0 = room; setTimeout(() => room === r0 && run(r0.d.onEnter), 700); }
  }
  function klang() { G.au.amb(G.vogelTal(G.S) && room.d.amb === 'tal' ? 'out' : G.S.time === 'nacht' && room.d.ambNacht || room.d.amb || (room.d.ext ? 'out' : 'in')); }
  // Übergang mit Abblende; optional eine Texttafel (z. B. „Zwei Tage später“)
  function travel(to, spawn, o = {}) {
    mode = 'fade'; if (!o.quiet) G.au.door(); fadeTo = 0;
    fadeCb = () => {
      if (o.time) G.setTime(o.time);
      const goOn = () => { enter(to, spawn); fadeTo = 1; mode = 'play'; };
      if (o.card) showCard(o.card, goOn); else goOn();
    };
  }
  function go(ex) {
    { const st = G.stichTuer && G.stichTuer(G.S, room.d, ex); if (st) { const [fx, fz] = DIRV[player.dir]; player.x -= fx * .35; player.z -= fz * .35; run(st); return; } }
    if (!cond(ex.if)) { const [fx, fz] = DIRV[player.dir]; player.x -= fx * .35; player.z -= fz * .35; if (ex.no) run(typeof ex.no === 'string' ? [['', ex.no]] : ex.no); return; }
    if (ex.map) { const [fx, fz] = DIRV[player.dir]; player.x -= fx * .5; player.z -= fz * .5; openMap(); return; }
    if (ex.msg) { const [fx, fz] = DIRV[player.dir]; player.x -= fx * .35; player.z -= fz * .35; say([['', ex.msg]]); return; }
    if (ex.steps) { const [fx, fz] = DIRV[player.dir]; player.x -= fx * .35; player.z -= fz * .35; run(ex.steps); return; }
    if (ex.nachts && G.S.time === 'nacht') ex = Object.assign({}, ex, ex.nachts); // manche Tür führt nachts woandershin
    travel(ex.to, typeof ex.spawn === 'function' ? ex.spawn(player) : ex.spawn, ex);
  }
  /* ---------- Sitzen ---------- */
  // Sitzplätze: obj.seat = { id, x, z, dir, keyOff, stand: [x, z], onSit, if } oder room.d.seats
  function seatsOf(d) { return [...(d.obj || []).filter(o => o.seat).map(o => o.seat), ...(d.seats || [])]; }
  function sitDown(seat, quiet) {
    player.seat = seat; player.sit = true; kleide(player);
    player.x = seat.x; player.z = seat.z; player.dir = seat.dir ?? 0; player.keyOff = seat.keyOff || 0; player.moving = false; frame(player);
    if (!quiet) G.au.step('boards');
    if (!quiet && seat.onSit && cond(seat.onIf)) run(seat.onSit);
  }
  function standUp(quiet) {
    const seat = player.seat; if (!seat) return; player.seat = null; player.sit = false; kleide(player); player.keyOff = 0;
    if (seat.stand) { player.x = seat.stand[0]; player.z = seat.stand[1]; }
    if (seat.standDir !== undefined) player.dir = seat.standDir;
    frame(player); if (!quiet) G.au.step('boards');
  }

  function savePos() { G.S.pos = player.seat && player.seat.stand ? [player.seat.stand[0], player.seat.stand[1], player.dir] : [player.x, player.z, player.dir]; }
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
      if (!D.stack.length) { $('dlg').classList.remove('open'); if (mode === 'dialog' || mode === 'cut') mode = 'play'; if (room) room.idleT = 0; G.nachtragen(G.S); G.merke(G.S); const cb = D.onEnd; D.onEnd = null; G.save(); cb && cb(); return; }
      const top = D.stack[D.stack.length - 1], st = top.steps[top.i++];
      if (!st) continue;
      if (Array.isArray(st)) { line(st); return; }
      if (st.ask) { if (ask(st)) return; continue; }
      if (st.talk) { D.stack.push({ steps: talkOf(st.talk), i: 0 }); continue; }
      if (st.walk) { const specs = Array.isArray(st.walk[0]) ? st.walk : [st.walk]; for (const w of specs) walkTo(...w, st.speed); if (st.nowait) continue; return cut(); }
      if (st.face) { const [w, d] = st.face, a = who(w); if (a) faceTo(a, d); continue; }
      if (st.wait) { D.waitT = st.wait; return cut(); }
      if (st.pose) { const [w, p, x, z, dir, ko] = st.pose, a = who(w); if (a) pose(a, p === 'sit', x, z, dir, ko); continue; }
      if (st.sit) { const seat = room.seats.find(q => q.id === st.sit); if (seat) sitDown(seat, true); continue; }
      if (st.stand) { standUp(); continue; }
      if (st.hide || st.show) { for (const w of [].concat(st.hide || st.show)) { const a = who(w); if (a) a.hidden = !!st.hide; } continue; }
      if (st.sync) { syncNpcs(); continue; }
      if (st.hut) { const a = who(st.hut[0]); if (a) { a.hut = st.hut[1]; huete(a); } continue; }
      if (st.drive) { drive(...st.drive); if (st.nowait) continue; return cut(); }
      if (st.sound) { G.au[st.sound] && G.au[st.sound](); continue; }
      if (st.brake) { G.trainBrake = true; G.au.brake(); if (st.nowait) continue; D.waitBrake = true; return cut(); }
      if (st.amb) { G.au.amb(st.amb); continue; }
      if (st.title) { $('dlg').classList.remove('open'); D.stack = []; G.save(); showCard(st.title, () => { mode = 'fade'; fadeTo = 0; fadeCb = () => location.reload(); }); return; }
      if (st.go) { const [to, x, z, d] = st.go; $('dlg').classList.remove('open'); D.stack = []; const cb = D.onEnd; D.onEnd = null; travel(to, [x, z, d], st); cb && cb(); return; }
      if (st.set) { if (typeof st.set === 'string') G.set(st.set); else Object.assign(G.S.flags, st.set); continue; }
      if (st.herr) { G.S.herr += st.herr; continue; }
      if (st.time) { G.setTime(st.time); continue; }
      if (st.pass !== undefined) { // Zeit vergehen lassen: Minuten oder Name der Tageszeit
        $('dlg').classList.remove('open'); mode = 'fade'; fadeTo = 0;
        fadeCb = () => { if (typeof st.pass === 'string') G.setTime(st.pass); else if (st.pass) G.advance(st.pass); if (st.um) st.um(G.S, api); syncNpcs(); if (room.d.ambNacht) klang(); const s = player.seat; fadeTo = 1; mode = 'dialog'; toast(`Tag ${G.S.day}, ${G.TIMES[G.S.time].label}`); next(); }; return;
      }
      if (st.blende) { $('dlg').classList.remove('open'); mode = 'fade'; fadeTo = 0; fadeCb = () => { st.blende(G.S, api); camFollow(true); fadeTo = 1; mode = 'dialog'; next(); }; return; } // kurz abblenden und umstellen
      if (st.lantern !== undefined) { G.S.lantern = st.lantern; continue; }
      if (st.learn) { let n = 0; for (const [w, l, de, x] of st.learn) if (G.learn(w, l, de, x) && !x) n++; if (n) toast(`${n} ${n === 1 ? 'neues Wort' : 'neue Wörter'} im Wörterbuch`); continue; }
      if (st.note) { if (G.note(st.note)) toast('Ins Gutachten eingetragen: ' + st.note.name + G.abgehakt(st.note.id)); continue; }
      if (st.if !== undefined) { D.stack.push({ steps: cond(st.if) ? st.then || [] : st.else || [], i: 0 }); continue; }
      if (st.do) { st.do(G.S, api); continue; }
      if (st.companion !== undefined) { if (!st.companion && comp) { const nd = (room.d.npc || []).find(n => n.id === comp.id && cond(n.if)); if (nd) { room.cache[nd.key || nd.id] = comp; comp.def = nd; comp.path = null; comp.moving = false; } } G.S.companion = st.companion || null; syncNpcs(); continue; }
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
    const trs = Object.assign({}, o.trs || {}); if (o.tr) trs[o.by || 'ostrowski'] = o.tr;
    { const q = !o.still && D.cur[0] !== 'me' && G.satz(D.full); if (q) { if (present('ioann') && !trs.ioann) trs.ioann = q.wahr; if (G.flag('gestanden')) trs.ostrowski = q.wahr; } delete trs[D.cur[0]]; } // Ioann übersetzt jeden bekannten Satz, Ostrowski seit seinem Geständnis auch
    const by = Object.keys(trs).filter(present).sort((a, b) => (comp && comp.id === b) - (comp && comp.id === a));
    const u = by.length ? G.uebersetzt(D.full, by[0], trs[by[0]]) : null; if (D.cur[0] !== 'me') G.mitschreiben(G.S, D.cur[0], D.full, u && by[0], u && (u.weg ? '-' : u.text));
    if (u) { $('tr').innerHTML = `<b>${G.NAMES[by[0]]}${u.weg ? '' : ' übersetzt'}:</b> »${esc(u.text)}«`; $('tr').classList.add('on'); }
    else if (D.cur[0] !== 'me' && !o.still && !G.S.flags['hint:' + o.lang]) { G.S.flags['hint:' + o.lang] = 1; $('tr').innerHTML = `<i>Sie verstehen kein Wort. Das war ${LANG[o.lang] || 'fremd'}.</i>`; $('tr').classList.add('on'); }
  }
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // bekannte Wörter im Original hervorheben, mit Bedeutung
  function gloss(text) {
    const m = {}; for (const [w, v] of Object.entries(G.S.words)) for (const f of G.formen(w)) if (!m[f.toLowerCase()] || v.de) m[f.toLowerCase()] = v;
    const ws = Object.keys(m).sort((a, b) => b.length - a.length).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); if (!ws.length) return esc(text);
    return esc(text).replace(new RegExp(`(^|[^\\p{L}’])(${ws.join('|')})(?=[^\\p{L}’]|$)`, 'giu'), (q, a, b) => { const v = m[b.toLowerCase()], de = esc(v.de || (v.x === 2 ? '?' : 'gestrichen')); return `${a}<span class="kw${v.x ? ' weg' : ''}" title="${de}">${b}<sup>${de}</sup></span>`; });
  }
  const seenKey = (st, o) => 'seen:' + (st.id || '') + '|' + o[0];
  function ask(st) {
    const opts = st.ask.filter(o => cond(o[3]) && (o[2] || st.keep || !G.S.flags[seenKey(st, o)]));
    if (!opts.length || (opts.every(o => o[2]) && st.auto && opts.length === 1)) return false;
    $('dlg').classList.add('open');
    $('who').textContent = G.NAMES[st.als || 'me']; $('who').style.visibility = 'visible'; $('txt').textContent = ''; setPortrait(st.als || 'player'); D.typing = false; $('more').style.visibility = 'hidden';
    D.opts = opts; D.sel = 0; D.askStep = st;
    $('opts').innerHTML = D.opts.map((o, i) => `<button class="opt" data-i="${i}">${o[0]}</button>`).join('');
    [...$('opts').children].forEach(b => { b.onclick = () => choose(+b.dataset.i); b.onmouseenter = () => { D.sel = +b.dataset.i; markOpt(); }; });
    markOpt(); return true;
  }
  const ptx = $('pt').getContext('2d'); let ptId = null, ptF = -1;
  function setPortrait(id) { ptId = id && G.CAST[id] && G.PORTRAITS[id] && id !== 'cat' ? id : null; if (ptId && G.PORTRAITS[id + '_bar']) { const a = who(id === 'player' ? 'me' : id); if (a && a.bar) ptId += '_bar'; } ptF = -1; $('dlg').classList.toggle('pt', !!ptId); }
  function portraitTick() {
    if (!ptId || mode !== 'dialog') return;
    const f = time % 3.4 < .13 ? 2 : D.typing && (time * 8 | 0) % 2 ? 1 : 0; if (f === ptF) return; ptF = f;
    ptx.imageSmoothingEnabled = false; ptx.clearRect(0, 0, G.PW, G.PH); ptx.drawImage(G.portrait(ptId), f * G.PW, 0, G.PW, G.PH, 0, 0, G.PW, G.PH);
  }
  const markOpt = () => [...$('opts').children].forEach((b, i) => b.classList.toggle('sel', i === D.sel));
  function choose(i) { const o0 = D.opts[i], o = typeof o0[1] === 'function' ? [o0[0], o0[1](G.S), o0[2]] : o0; G.au.sel(); if (!o[2]) G.S.flags[seenKey(D.askStep, o)] = 1; D.opts = null; D.stack.push({ steps: o[2] ? o[1] : [...o[1], D.askStep], i: 0 }); next(); }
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

  /* ---------- Gespielte Szenen ---------- */
  // wer: 'me' oder die id einer Figur im Raum; Ziel 'me' heißt: neben die Spielfigur
  const who = w => w === 'me' ? player : room.npcs.find(n => n.id === w) || (room.cache && room.cache[w]) || null;
  const dirTo = (dx, dz) => Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 2 : 3) : (dz > 0 ? 0 : 1);
  function faceTo(a, d) {
    if (typeof d === 'number') a.dir = d; else { const b = who(d); if (b) a.dir = dirTo(b.x - a.x, b.z - a.z); }
    frame(a);
  }
  function walkTo(w, x, z, speed) {
    const a = who(w); if (!a) return;
    let pts = Array.isArray(x) ? x.map(q => q.slice()) : [[x, z]];
    if (x === 'me') { const dx = a.x - player.x, dz = a.z - player.z, d = Math.hypot(dx, dz) || 1; pts = [[player.x + dx / d * .8, player.z + dz / d * .8]]; }
    if (a === player && player.seat) standUp(true);
    if (a.sit && a !== player) pose(a, false);
    pts = umweg(a, pts);
    if (a.zug !== undefined) a.hidden = false; a.path = pts; a.scripted = true; a.wspd = speed || 1.6; a.talking = false;
  }
  // Szenen geben nur Ziele vor. Steht ein Haus oder ein Möbel auf der geraden Linie, führt der Weg außen herum
  function umweg(a, pts) {
    const r = .24, zu = (x, z) => (room.wet && room.wet(x, z)) || room.solids.some(([p, q, w, h, c]) => (!c || cond(c)) && x + r > p && x - r < p + w && z + r > q && z - r < q + h), out = []; let x = a.x, z = a.z;
    const quer = (x0, z0, x1, z1, rand) => { const d = Math.hypot(x1 - x0, z1 - z0); for (let q = rand; q < d - rand; q += .1) if (zu(x0 + (x1 - x0) * q / d, z0 + (z1 - z0) * q / d)) return true; return false; };
    for (const [tx, tz] of pts) { const um = quer(x, z, tx, tz, .5) && suche(x, z, tx, tz, zu); if (um) { // unnötige Ecken weglassen
        let i = 0, p = [x, z]; while (i < um.length - 1) { let k = um.length - 1; while (k > i && quer(p[0], p[1], um[k][0], um[k][1], 0)) k--; if (k === i) k = i + 1; p = um[k]; i = k; out.push(p); } if (!um.length || p !== um[um.length - 1]) out.push([tx, tz]); }
      else out.push([tx, tz]); x = tx; z = tz; }
    return out;
  }
  function suche(x0, z0, x1, z1, zu) { // A* auf einem Raster von einem Viertelfeld
    const Q = .25, W = Math.ceil(room.d.W / Q), D = Math.ceil(room.d.D / Q), n = v => Math.round(v / Q), key = (i, j) => (j + 40) * (W + 80) + i + 40, von = new Map(), g = new Map(), offen = [[0, n(x0), n(z0)]], ei = n(x1), ej = n(z1), nahe = (i, j) => Math.hypot(i - ei, j - ej);
    g.set(key(n(x0), n(z0)), 0); const frei = (i, j) => i > -20 && j > -20 && i < W + 20 && j < D + 20 && (!zu(i * Q, j * Q) || Math.hypot(i * Q - x0, j * Q - z0) < .5 || Math.hypot(i * Q - x1, j * Q - z1) < .5);
    for (let runde = 0; offen.length && runde < 24000; runde++) { let b = 0; for (let k = 1; k < offen.length; k++) if (offen[k][0] < offen[b][0]) b = k; const [, i, j] = offen[b]; offen[b] = offen[offen.length - 1]; offen.pop();
      if (i === ei && j === ej) { const w = [[x1, z1]]; let k = von.get(key(i, j)); while (k) { w.unshift([k[0] * Q, k[1] * Q]); k = von.get(key(k[0], k[1])); } return w; }
      const c = g.get(key(i, j)); for (const [a, b2] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const I2 = i + a, J2 = j + b2; if (!frei(I2, J2) || (a && b2 && (!frei(I2, j) || !frei(i, J2)))) continue; const nc = c + (a && b2 ? 1.414 : 1), k = key(I2, J2); if (g.has(k) && g.get(k) <= nc + 1e-6) continue; g.set(k, nc); von.set(k, [i, j]); offen.push([nc + nahe(I2, J2), I2, J2]); } }
    return null;
  }
  function walkTick(a, dt) {
    const [tx, tz] = a.path[0], dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz);
    if (d < .04) { a.x = tx; a.z = tz; a.path.shift(); if (!a.path.length) { a.path = null; a.moving = false; } return; }
    const s2 = Math.min(d, a.wspd * dt); a.x += dx / d * s2; a.z += dz / d * s2; a.moving = true; a.dir = dirTo(dx, dz);
    const before = a.fr; a.anim += dt * 8.5; a.fr = (a.anim | 0) % 6;
    if (a === player && a.fr !== before && a.fr % 3 === 1) G.au.step(room.surfAt ? room.surfAt(a.x, a.z) : room.d.floor);
  }
  function pose(a, sit, x, z, dir, ko) {
    a.sit = sit; kleide(a);
    if (x !== undefined && x !== null) a.x = x; if (z !== undefined && z !== null) a.z = z; if (dir !== undefined && dir !== null) a.dir = dir;
    a.keyOff = ko ?? (sit ? a.keyOff : 0); a.moving = false; frame(a);
  }
  // Requisiten mit tag bewegen (z. B. den Wagen davonfahren lassen)
  function drive(tag, dx, dz, secs, riders = []) {
    for (const it of room.items) if (it.tag === tag) { const bx = it.x, by = it.y; it.mv = { bx, by, dx: dx * G.T, dz: dz * G.T, t: 0, secs, riders: riders.map(who).filter(Boolean).map(a => [a, a.x, a.z]), tx: dx, tz: dz }; }
  }
  function cut() { $('dlg').classList.remove('open'); mode = 'cut'; }
  function cutTick(dt) {
    if (D.waitT > 0) D.waitT -= dt;
    if (D.waitBrake && G.trainV > .02) return;
    D.waitBrake = false;
    if (D.waitT > 0 || player.path || room.npcs.some(n => n.path) || room.items.some(it => it.mv && it.mv.t < it.mv.secs)) return;
    D.waitT = 0; mode = 'dialog'; next();
  }
  function talkOf(id) { const t = G.TALK[id]; if (!t) return []; return typeof t === 'function' ? t(G.S, who(id)) : t[0]; }
  // Auslöser: { id, if, zone: [x, z, w, h], idle: Sekunden, steps } – jeweils nur einmal
  function triggers() {
    for (const tr of [...(room.d.triggers || []), ...(G.UEBERALL || [])]) {
      if (G.stichZeit(G.S) && !tr.stich) continue; // am Stichtag und in den Epilogen gelten nur dessen eigene Szenen
      const mal = 'trig:' + tr.id + (tr.taeglich ? ':' + G.S.day : ''); if ((!tr.immer && G.S.flags[mal]) || !cond(tr.if)) continue;
      const [a, b, w, h] = tr.zone || [];
      const inZone = tr.zone && player.x > a && player.x < a + w && player.z > b && player.z < b + h, idle = tr.idle !== undefined && room.idleT >= tr.idle;
      if (tr.zone || tr.idle !== undefined ? inZone || idle : true) { if (!tr.immer) G.S.flags[mal] = 1; run(tr.steps); return; }
    }
  }

  /* ---------- Hinweise, Notizbuch, Nahansicht ---------- */
  let toastT = null;
  function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); G.au.sel(); }
  G.zaehler = t => { const e = $('zahl'); e.textContent = t; e.classList.toggle('on', !!t); }; // kleine Zahl am oberen Rand, während gezählt oder gemessen wird
  let bookTab = 'gut', prevMode = 'play';
  function openBook(tab) {
    if (mode !== 'play' && mode !== 'book') return; if (tab) bookTab = tab; if (G.flag('rundgang') && !G.flag('buch_rund')) { G.set('buch_rund'); bookTab = 'rund'; }
    if (mode === 'book' && !tab) return closeBook(); prevMode = 'play'; mode = 'book';
    const b = $('book'); b.classList.add('open'); renderBook();
  }
  function closeBook() { $('book').classList.remove('open'); mode = prevMode; }
  function renderBook() {
    const S = G.S, b = $('bookBody');
    document.querySelectorAll('#book .tab').forEach(t => t.classList.toggle('sel', t.dataset.tab === bookTab));
    $('tabRund').hidden = !G.flag('rundgang'); $('tabSkiz').hidden = !G.skizzen(S).length; $('tabMit').hidden = !G.schriften(S).length;
    if (bookTab === 'rund') {
      const punkt = r => { const n = r.was.filter(G.hat).length; return `<div class="punkt${n === r.was.length ? ' fertig' : ''}"><img src="${G.rundgangBild(r.id)}" alt=""><div><b>${r.name}</b>${r.was.map(w => { const e = S.notes.find(q => q.id === w); return `<p class="${e ? 'da' : ''}">${esc((e || G.POSTEN[w]).name)}</p>`; }).join('')}</div><span>${n} von ${r.was.length}</span></div>`; };
      b.innerHTML = `<h2>Rundgang</h2><p class="sub">Nach dem Zettel von Feliks Ostrowski. Eine Zeile ist nicht zu lesen.</p>` + G.RUNDGANG.map(punkt).join('') + (S.briefe.length ? '<h3>Briefe nach Wien</h3>' + S.briefe.map(q => `<div class="row"><div><b>${esc(G.briefKurz(q))}</b>${q.antwort ? `<p>Antwort: ${esc(q.antwort.join(' · '))}</p>` : ''}</div><span>Tag ${q.tag}</span></div>`).join('') : '');
    } else if (bookTab === 'mit') {
      const f = (wer, t) => t ? `<p><b>${esc(wer)}</b> ${t === '-' ? 'hat nicht übersetzt.' : `»${esc(t)}«`}</p>` : '';
      b.innerHTML = '<h2>Mitschrift</h2><p class="sub">Nach dem Gehör aufgeschrieben.</p>' + G.gruppen(S).map(([k, es]) => `<h3>${esc(k)}</h3>` + es.map(e => `<div class="satz"><div lang="${G.SAETZE[e.o].lang}">${gloss(e.o)}</div>${f('Ostrowski:', e.f.ostrowski)}${f('Ostrowski, später:', e.f.spaeter)}${f('Wechsler:', e.f.wechsler)}${f('Vater Ioann:', e.f.ioann)}</div>`).join('')).join('');
    } else if (bookTab === 'skiz') {
      b.innerHTML = '<h2>Skizzen</h2>'; for (const [id, name] of G.skizzen(S)) { const h = document.createElement('h3'), c = document.createElement('canvas'), v = G.VIEWS[id].paint(); h.textContent = name; c.width = v.width; c.height = v.height; c.getContext('2d').drawImage(v, 0, 0); c.className = 'skizze'; c.style.width = v.width * Math.max(1, Math.floor((b.clientWidth - 20) / v.width)) + 'px'; b.append(h, c); }
    } else if (bookTab === 'gut') {
      const secs = G.SECTIONS.map(sec => { const ns = S.notes.filter(n => n.sec === sec); if (!ns.length) return ''; return `<h3>${sec}</h3>` + ns.map(n => `<div class="row${n.val == null && sec !== 'Grundlagen' ? ' nv' : ''}"><div><b>${esc(n.name)}</b>${n.note ? `<p>${esc(n.note)}</p>` : ''}</div><span>${sec === 'Grundlagen' && n.val == null ? '' : G.kronen(n.val)}</span></div>`).join(''); }).join('');
      b.innerHTML = `<h2>Gutachten über das Gut Hlyboke</h2><p class="sub">Erstellt im Auftrag Sr. Hochgeboren Graf Teodor Wyszomirski · ${G.TIMES[S.time].label}${S.day ? ', Tag ' + S.day : ''}</p>` + (secs || '<p class="empty">Noch keine Einträge. Untersuchen Sie, was zum Gut gehört.</p>') + `<div class="sum"><span>Summe der Schätzungen</span><b>${G.kronen(G.total())}</b></div>`;
    } else {
      const ws = Object.entries(S.words);
      b.innerHTML = `<h2>Wörterbuch</h2><p class="sub">Was Sie verstanden zu haben glauben.</p>` + (ws.length ? ['uk', 'pl'].map(l => { const e = ws.filter(([, v]) => v.lang === l); return e.length ? `<h3>${l === 'uk' ? 'Ruthenisch' : 'Polnisch'}</h3>` + e.map(([w, v]) => `<div class="row"><div><b lang="${l}">${esc(w)}</b></div><span${v.x ? ' class="weg"' : ''}>${esc(v.de || (v.x === 2 ? 'ausgeschabt' : 'durchgestrichen'))}</span></div>`).join('') : ''; }).join('') : '<p class="empty">Noch leer.</p>');
    }
  }
  document.querySelectorAll('#book .tab').forEach(t => t.addEventListener('click', () => { bookTab = t.dataset.tab; renderBook(); }));
  $('bookClose').addEventListener('click', closeBook);
  let viewCb = null;
  function openView(id, cb) {
    const v = G.VIEWS[id], c = $('vc'), img = !v.frisch && v.img || (v.img = v.paint()); G.S.flags['view:' + id] = 1;
    c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0);
    if (v.pixel) { const k = Math.max(1, Math.floor(Math.min(innerWidth * .9 / img.width, innerHeight * .74 / img.height))); c.style.width = img.width * k + 'px'; c.style.height = img.height * k + 'px'; c.style.imageRendering = 'pixelated'; c.style.maxWidth = 'none'; c.style.maxHeight = 'none'; }
    else { c.style.width = c.style.height = c.style.imageRendering = c.style.maxWidth = c.style.maxHeight = ''; }
    $('vcap').textContent = v.cap || ''; $('view').classList.add('open'); viewCb = cb; mode = 'view'; G.au.sel();
  }
  function closeView() { $('view').classList.remove('open'); mode = 'dialog'; const cb = viewCb; viewCb = null; if (cb) cb(); else { mode = 'play'; } }
  $('view').addEventListener('click', closeView);

  /* ---------- Talkarte ---------- */
  // Übersicht über das Tal: ein Bereich wird gewählt, der Weg dorthin kostet Zeit
  const M = { sel: null, t: 0, go: null };
  function openMap() {
    if (mode !== 'play' || !room.d.valley) return; { const h = G.haltImHaus(G.S); if (h) return say([['', h]]); } if (room.d.zu && (room.d.zuWenn ? cond(room.d.zuWenn) : G.S.time === 'nacht')) return say([['', room.d.zu]]); if (player.seat) standUp(true);
    mode = 'map'; M.go = null; M.sel = room.d.valley; const c = $('mc'); c.width = G.MAPW; c.height = G.MAPH; mapSize(); $('tmap').classList.add('open'); G.au.sel(); mapInfo();
  }
  function closeMap() { if (M.go) return; $('tmap').classList.remove('open'); mode = 'play'; }
  function mapSize() { let k = Math.min((innerWidth - 60) / G.MAPW, innerHeight * .74 / G.MAPH); if (k >= 2) k = Math.floor(k); $('mc').style.width = G.MAPW * k + 'px'; $('mc').style.height = G.MAPH * k + 'px'; }
  function mapInfo() {
    const pl = G.PLACES[M.sel], here = M.sel === room.d.valley, r = here ? null : G.route(room.d.valley, M.sel), S = G.S; let sub, btn = '', can = false;
    if (here) sub = `Hier sind Sie. Tag ${S.day}, ${G.TIMES[S.time].label}.`;
    else if (!cond(pl.open)) sub = 'Es wird dunkel. Ostrowski geht zum Schloss.';
    else { sub = `${G.duration(r.min)} zu Fuß. Ankunft: ${G.TIMES[G.timeAt(G.uhrNach(r.min) % 1440)].label}.`; btn = 'Hingehen'; can = true; }
    $('mname').textContent = pl.name; $('msub').textContent = sub; $('mgo').textContent = btn; $('mgo').hidden = !can;
  }
  function mapPick(id) { if (M.go || !id) return; if (M.sel !== id) G.au.blip(); M.sel = id; mapInfo(); }
  function mapGo() {
    if (M.go || mode !== 'map') return; const pl = G.PLACES[M.sel]; if (M.sel === room.d.valley) return closeMap(); if (!cond(pl.open)) return;
    M.go = { r: G.route(room.d.valley, M.sel), t: 0, from: room.d.valley, to: M.sel }; M.go.secs = Math.min(3.2, 1.1 + M.go.r.min / 50); $('mgo').hidden = true; $('msub').textContent = 'Unterwegs …';
  }
  function mapTick(dt) {
    if (mode !== 'map') return; const g = M.go; if (g) g.t += dt;
    G.drawMap($('mc').getContext('2d'), time, room.d.valley, M.sel, g ? { r: g.r, u: Math.min(1, g.t / g.secs) } : null);
    if (!g || g.t < g.secs) return; const pl = G.PLACES[g.to]; M.go = null;
    G.advance(g.r.min); $('tmap').classList.remove('open');
    if (g.to === 'schloss' && !G.flag('nacht1')) { G.S.companion = null; G.set('e_ankunft'); travel('schloss', G.ERSTE_ANKUNFT, { quiet: true, time: 'abend' }); return; } // der erste Abend: js/ersternacht.js
    travel(pl.room, G.ROOMS[pl.room].arrive[g.from] || G.ROOMS[pl.room].arrive.any, { quiet: true });
  }
  function mapDir(dx, dy) { const a = G.PLACES[M.sel]; let b = null, bd = 1e9; for (const [id, q] of Object.entries(G.PLACES)) { const x = q.x - a.x, y = q.y - a.y, al = x * dx + y * dy; if (id === M.sel || al <= 4) continue; const s = Math.hypot(x, y) + Math.abs(x * dy - y * dx) * 1.2; if (s < bd) { bd = s; b = id; } } mapPick(b); }
  const mapHit = e => { const r = $('mc').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * G.MAPW, y = (e.clientY - r.top) / r.height * G.MAPH; let b = null, bd = 20; for (const [id, q] of Object.entries(G.PLACES)) { const d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; b = id; } } return b; };
  $('mc').addEventListener('mousemove', e => { $('mc').style.cursor = mapHit(e) ? 'pointer' : 'default'; });
  $('mc').addEventListener('click', e => mapPick(mapHit(e)));
  $('mgo').addEventListener('click', mapGo); $('mclose').addEventListener('click', closeMap); $('mapBtn').addEventListener('click', () => mode === 'map' ? closeMap() : openMap());
  addEventListener('resize', () => mode === 'map' && mapSize());

  /* ---------- Interaktion ---------- */
  function findCand() {
    const [fx, fz] = DIRV[player.dir]; let best = null, bd = 1e9;
    const test = (px, pz, item, prio = 0, reach = 0) => {
      const dx = px - player.x, dz = pz - player.z, dist = Math.hypot(dx, dz);
      if (dist > .85 + reach + (player.seat ? .6 : 0)) return; const dot = dist < .05 ? 1 : (dx * fx + dz * fz) / dist; if (dot < .3) return;
      const s = dist - prio - dot * .2; if (s < bd) { bd = s; best = item; }
    };
    for (const it of room.inter) { if (!cond(it.if)) continue; const [a, b, w, h] = it.rect; test(Math.max(a, Math.min(player.x, a + w)), Math.max(b, Math.min(player.z, b + h)), it, it.prio); }
    if (!player.seat) for (const q of room.seats) if (cond(q.if)) test(q.x, q.z, { seat: q }, -.05, q.reach || 0);
    for (const n of room.npcs) { if (n.hidden || n.path || (!G.TALK[n.id] && !n.cat) || (G.schweigt && G.schweigt(n))) continue; const dx = n.x - player.x, dz = n.z - player.z, d = Math.hypot(dx, dz) || 1; test(n.x - dx / d * n.r, n.z - dz / d * n.r, { npc: n }, n === comp ? -9 : .1, n.def.reach || 0); } // Wer mitkommt, zählt nur, wenn sonst nichts in Reichweite ist
    return best;
  }
  function talkSteps(n) {
    if (n === comp && room.d.compTalk && room.d.compTalk[n.id] && cond(room.d.compTalk.if)) return room.d.compTalk[n.id];
    const t = G.TALK[n.id]; if (!t) return [['', '…']];
    if (typeof t === 'function') return t(G.S, n);
    const k = n.talkN < t.length ? n.talkN : (t.length > 2 ? 1 + (n.talkN - 1) % (t.length - 1) : t.length - 1);
    return t[k];
  }
  function interact(it) {
    if (it.seat) { sitDown(it.seat); return; }
    if (it.npc) {
      const n = it.npc, steps = talkSteps(n);
      n.talkN++; n.talking = true;
      if (!n.cat && !n.sit && !n.def.starr) { const dx = player.x - n.x, dz = player.z - n.z; n.dir = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 2 : 3) : (dz > 0 ? 0 : 1); n.moving = false; frame(n); }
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
    if (it.view && !steps.some(q => q && q.view)) steps.push({ view: it.view });
    if (it.note) steps.push({ note: it.note });
    // Bemerkung des Begleiters, einmal je Gegenstand
    if (it.comp && comp && it.comp[comp.id] && !(comp.id === 'ostrowski' && G.flag('gestanden'))) { const k = 'cc:' + G.S.room + ':' + it.rect.map(v => v.toFixed(1)).join(','); if (!G.S.flags[k]) { G.S.flags[k] = 1; const c = it.comp[comp.id]; steps.push(...(typeof c === 'function' ? c(G.S) : c)); } }
    if (steps.length) run(steps);
  }

  /* ---------- Eingabe ---------- */
  const pressed = k => {
    if (mode === 'title') return;
    if (mode === 'card') { G._cardSkip && G._cardSkip(); return; }
    if (mode === 'view') { if (k === 'act' || k === 'esc') closeView(); return; }
    if (mode === 'book') { if (k === 'esc' || k === 'book') closeBook(); return; }
    if (mode === 'map') { if (k === 'act') mapGo(); else if (k === 'esc') closeMap(); return; }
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
    if (k === 'k') return mode === 'map' ? closeMap() : openMap();
    if (mode === 'map') { const v = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] }[k]; if (v) return mapDir(...v); }
    if (k === 'n' || k === 'i') return pressed('book');
    if (k === 'escape') return pressed('esc');
    if (mode === 'book' && (k === 'arrowleft' || k === 'arrowright' || k === 'a' || k === 'd')) { const tabs = ['rund', 'gut', 'skiz', 'mit', 'wort'].filter(t => t === 'rund' ? G.flag('rundgang') : t === 'mit' ? G.schriften(G.S).length : t !== 'skiz' || G.skizzen(G.S).length), d = k === 'arrowleft' || k === 'a' ? tabs.length - 1 : 1; bookTab = tabs[(tabs.indexOf(bookTab) + d) % tabs.length]; renderBook(); return; }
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
  $('dbgTime').addEventListener('change', e => { G.setTime(e.target.value); });
  $('dbgWipe').addEventListener('click', () => { G.wipe(); location.reload(); });

  /* ---------- Start ---------- */
  // Steht Hollerer laut Spielstand in einer Wand oder im Wasser, kommt er auf die nächste freie Stelle
  function befreien() {
    if (player.seat || !hit(player.x, player.z, player.r, player)) return; const x0 = Math.min(room.d.W, Math.max(0, player.x)), z0 = Math.min(room.d.D, Math.max(0, player.z));
    for (let r = .25; r < 60; r += .25) for (let k = 0; k < 32; k++) { const x = x0 + Math.cos(k * Math.PI / 16) * r, z = z0 + Math.sin(k * Math.PI / 16) * r; if (!hit(x, z, player.r, player)) { player.x = x; player.z = z; spur = [[x, z]]; syncNpcs(true); camFollow(true); savePos(); return; } }
  }
  const hud = $('hud');
  function startGame(cont) {
    if (mode !== 'title') return; G.au.init(); $('title').classList.add('gone');
    if (cont && G.load() && G.S.room && G.ROOMS[G.S.room]) { mode = 'play'; G.nachtragen(G.S); enter(G.S.room, G.S.pos || G.ROOMS[G.S.room].start || [2, 2, 0]); befreien(); if (G.flag('nacht1') && !G.flag('rundgang') && room.d.ext) toast('Im Schloss wartet man mit dem Frühstück auf Sie.'); return; }
    G.newGame(); mode = 'play'; const s = G.START;
    if (G.freeRoam) { G.S.day = 2; G.S.flags.rundgang_tag = 2; G.setTime('vormittag'); for (const f of ['frei', 'im_dorf', 'nacht1', 'rundgang', 'ostrowski', 'vname', 'trig:morgen_schloss', ...Object.keys(G.ROOMS).map(r => 'entered:' + r)]) G.set(f); enter('dorf', G.ROOMS.dorf.arrive.schloss); setTimeout(openMap, 500); return; }
    G.setTime(s.time); showCard(s.card, () => { enter(s.room, s.at); mode = 'play'; });
  }
  $('newBtn').addEventListener('click', () => { G.wipe(); startGame(false); });
  // Tal erkunden: ohne Prolog mitten hinein, alle gebauten Bereiche offen, eigener Spielstand bleibt unberührt
  $('valleyBtn').addEventListener('click', () => { G.freeRoam = true; startGame(false); });
  $('contBtn').addEventListener('click', () => startGame(true));
  $('vorBtn').addEventListener('click', () => { G.vorStichtag(); startGame(true); });

  /* ---------- Bewohner und Begleiter ---------- */
  function npcTick(n, dt) {
    if (n.path) { walkTick(n, dt); return; }
    if (n.zug !== undefined && !n.scripted) { // in der Spur: jeder um eine Schrittlänge weiter hinten
      let rest = (n.zug + 1) * .95, k = spur.length - 1, x = player.x, z = player.z;
      while (k >= 0) { const [a, b] = spur[k], d = Math.hypot(a - x, b - z); if (d >= rest) { x += (a - x) * rest / d; z += (b - z) * rest / d; rest = 0; break; } rest -= d; x = a; z = b; k--; }
      if (rest > .01) { if (n.hidden) return; }
      n.hidden = false; const dx = x - n.x, dz = z - n.z, d = Math.hypot(dx, dz), v = Math.min(d, 5 * dt); n.moving = d > .02 && player.moving; if (d > .001) { n.x += dx / d * v; n.z += dz / d * v; } if (d > 3) { n.x = x; n.z = z; }
      if (n.moving) { n.dir = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 2 : 3) : (dz > 0 ? 0 : 1); n.anim += dt * 9; n.fr = (n.anim | 0) % 6; } return;
    }
    if (n.scripted) { n.moving = false; return; }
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
    if (n.def.gaze) { // hält inne, solange Hollerer in der Nähe ist
      const dx = player.x - n.x, dz = player.z - n.z; if (Math.hypot(dx, dz) < n.def.gaze || (n.def.grp && room.npcs.some(q => q.def.grp === n.def.grp && Math.hypot(player.x - q.x, player.z - q.z) < n.def.gaze))) { n.moving = false; n.gz = 1.2; n.dir = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 2 : 3) : (dz > 0 ? 0 : 1); return; }
      if (n.gz > 0) { n.gz -= dt; if (n.gz <= 0) n.dir = n.def.dir ?? 0; n.moving = false; return; }
    }
    if (n.talking || !n.wander || n.sit) { n.moving = false; return; }
    if (n.wait > 0) { n.wait -= dt; n.moving = false; return; }
    const [tx, tz] = n.wander[n.wi], dx = tx - n.x, dz = tz - n.z, d = Math.hypot(dx, dz);
    if (d < .06) { n.wi = (n.wi + 1) % n.wander.length; n.wait = n.def.pause ?? 2 + Math.random() * 4; n.moving = false; return; }
    const s = Math.min(d, n.spd * dt), ox = n.x, oz = n.z; if (n.def.frei) { n.x += dx / d * s; n.z += dz / d * s; } else moveA(n, dx / d * s, dz / d * s);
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
    if (!player.path) player.moving = false;
    if (mode === 'cut' && room) { if (player.path) walkTick(player, dt); cutTick(dt); }
    if (mode === 'play') {
      let ix = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + stick.x, iz = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0) + stick.y;
      const m = Math.hypot(ix, iz);
      if (m > .2) room.idleT = 0; else room.idleT += dt;
      if (m > .2 && player.seat) { standUp(); keys.w = keys.a = keys.s = keys.d = keys.arrowup = keys.arrowdown = keys.arrowleft = keys.arrowright = false; }
      else if (m > .2) {
        ix /= Math.max(1, m); iz /= Math.max(1, m);
        const run = keys.shift || m > 2.2, sp = (run ? 4.4 : 2.7) * dt;
        player.dir = Math.abs(ix) > Math.abs(iz) ? (ix > 0 ? 2 : 3) : (iz > 0 ? 0 : 1);
        moveA(player, ix * sp, iz * sp); player.moving = true; { const l = spur[spur.length - 1]; if (Math.hypot(l[0] - player.x, l[1] - player.z) > .12) { spur.push([player.x, player.z]); if (spur.length > 90) spur.shift(); } }
        const before = player.fr; player.anim += dt * (run ? 13 : 9); player.fr = (player.anim | 0) % 6;
        if (player.fr !== before && player.fr % 3 === 1) G.au.step(room.surfAt ? room.surfAt(player.x, player.z) : room.d.floor);
        for (const ex of room.exits) { const [a, b, w, h] = ex.rect; if (player.x > a && player.x < a + w && player.z > b && player.z < b + h) { go(ex); break; } }
      } else { player.anim = 0; }
      saveT += dt; if (saveT > 5) { saveT = 0; savePos(); G.save(); }
      if (mode === 'play') triggers();
    }
    // fahrender Zug: Geschwindigkeit, Strecke, Bremsen
    if (room && room.d.rock) { if (G.trainBrake) G.trainV = Math.max(0, G.trainV - dt * .3 * (G.trainV > .3 ? 1 : .7)); G.trainPos += dt * G.trainV; }
    if (room) for (const it of room.items) if (it.mv && it.mv.t < it.mv.secs) { const m = it.mv; m.t = Math.min(m.secs, m.t + dt); const u = m.t / m.secs, e = u * u; it.x = Math.round(m.bx + m.dx * e); it.y = Math.round(m.by + m.dz * e); for (const [a, ax, az] of m.riders) { a.x = ax + m.tx * e; a.z = az + m.tz * e; } }
    player.idle += dt * 1.2; frame(player);
    if (room) {
      for (const n of room.npcs) { npcTick(n, dt); n.idle += dt * 1.1; frame(n); }
      if (G.messung && G.messung.tick) G.messung.tick();
      for (const u of room.upd) u(time, dt);
      if (!G.ruhig(G.S)) { if (room.d.takt && G.S.time === 'nacht' && mode !== 'title' && time % 5.712 < dt) G.au.schwengel(Math.max(0, 1 - Math.hypot(player.x - 29, player.z - 22) / 30));
      if (room.d.klopf && cond(room.d.klopfWenn) && G.S.time === 'nacht' && mode !== 'title' && time % 11.424 < dt) (G.au[room.d.klopf[3]] || G.au.amboss)(Math.max(.3, 1 - Math.hypot(player.x - room.d.klopf[0], player.z - room.d.klopf[1]) / room.d.klopf[2]));
      if (room.d.tuerklopf && mode !== 'title' && time % 3.2 < dt && cond(room.d.tuerklopf.if)) { const { pts, r } = room.d.tuerklopf, [kx, kz] = pts[Math.floor(time / 3.2) % pts.length], v = 1 - Math.hypot(player.x - kx, player.z - kz) / r; if (v > .05) G.au.knock(v); }
      if (room.d.puls && cond(room.d.pulsWenn) && (!room.d.pulsNachts || G.S.time === 'nacht') && mode !== 'title' && time % 11.424 < dt) G.au.tief(Math.max(.25, 1 - Math.hypot(player.x - room.d.puls[0], player.z - room.d.puls[1]) / room.d.puls[2])); }
      if (time % G.CHOP < dt && mode !== 'title') { let v = 0; for (const n of room.npcs) if (n.def.chop && !n.hidden && !(n.gz > 0)) v = Math.max(v, 1 - Math.hypot(player.x - n.x, player.z - n.z) / 34); if (v) G.au.chop(v * v); }
    }
    typeTick(dt); portraitTick(); mapTick(dt);
    // Steht jemand unter den Knöpfen, werden sie durchsichtig
    if (room) { const h = hud.getBoundingClientRect(); hud.classList.toggle('weg', mode === 'play' && [player, ...room.npcs].some(n => { if (n.hidden) return false; const q = G.screenOf(room, n.x, n.z, 0), hoch = q.y - G.screenOf(room, n.x, n.z, 70).y; return q.x > h.left - 24 && q.x < h.right + 24 && q.y > h.top && q.y - hoch < h.bottom; })); }
    cand = mode === 'play' && room ? findCand() : null;
    if (cand) {
      let p; if (cand.seat) p = G.screenOf(room, cand.seat.x, cand.seat.z, 30); else if (cand.npc) p = G.screenOf(room, cand.npc.x, cand.npc.z, cand.npc.cat ? 30 : cand.npc.sit ? 58 : 70); else { const [a, b, w, h] = cand.rect; p = G.screenOf(room, a + w / 2, b + h / 2, cand.act === 'lamp' ? 50 : 40); }
      bubble.style.left = Math.round(p.x) + 'px'; bubble.style.top = Math.round(p.y) + 'px'; bubble.classList.add('on');
      bubble.textContent = cand.seat ? '▾' : cand.npc ? (cand.npc.cat ? '♥' : '…') : cand.view || cand.nah ? '◉' : '!';
    } else bubble.classList.remove('on');
    fadeV += (fadeTo - fadeV) * Math.min(1, dt * 9); if (fadeCb && fadeV < .02) { const c = fadeCb; fadeCb = null; fadeV = 0; c(); }
    if (!room) return;
    camFollow(false);
    G.lanternAt = G.S.lantern || room.d.laterne ? [player.x, player.z] : null;
    if (G.stichTakt) G.stichTakt(G.S, time, dt, player); G.laternen = G.lichtzug(G.S, room, player);
    G.draw(room, [player, ...room.npcs].filter(a => !a.hidden), time, mode === 'card' ? 0 : fadeV);
    fpsN++; fpsT += dt; if (fpsT > .5) { $('stats').textContent = `${Math.round(fpsN / fpsT)} fps · intern ${G.VW}×${G.VHT} · ${room.items.length + room.npcs.length + 1} Sprites · ${G.S.room}`; fpsT = fpsN = 0; }
  }

  const api = { travel, sync: () => syncNpcs(), spur: () => { spur = [[player.x, player.z]]; }, klang: () => klang(), enter: (r, p) => enter(r, p), toast, openView, get room() { return room; }, player, sitDown, standUp, who, face: (a, b) => { a.dir = typeof b === 'number' ? b : dirTo(b.x - a.x, b.z - a.z); frame(a); }, walk: (w, pts, v) => walkTo(w, pts, 0, v) };
  G.cond = cond;
  addEventListener('resize', G.resize); G.resize();
  const ids = Object.keys(G.CAST), bar = $('bar'); let i = 0;
  (function prep() { // Porträts vorbereiten, dann den ersten Raum
    G.portrait(ids[i]); sheetOf(ids[i]); i++; bar.style.width = (i / (ids.length + 1) * 100) + '%';
    if (i < ids.length) return setTimeout(prep, 0);
    const s = G.START; G.S.time = s.time; enter(s.room, s.at); G.S.room = null; bar.style.width = '100%';
    $('contBtn').hidden = !G.hasSave(); $('vorBtn').hidden = !G.hatStichtag(); $('title').classList.add('ready'); requestAnimationFrame(loop); window.__ready = true;
  })();
  G.dbg = { hit, findCand, run, travel, openMap, mapGo, mapPick, M, rooms, get room() { return room; }, player, enter, get mode() { return mode; }, say, run, travel, openBook, closeBook, openView, get comp() { return comp; }, get cand() { return cand; }, D, sitDown, standUp, who };
})();
