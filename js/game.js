'use strict';
/* Spielfigur, Bewohner, Interaktion, Dialoge, Schleife */
(() => {
  const $ = id => document.getElementById(id);
  const rooms = {}, keys = {}, DIRV = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  let room, mode = 'title', time = 0, last = performance.now(), fadeV = 1, fadeTo = 1, fadeCb = null, stepT = 0, cand = null;
  const camT = new THREE.Vector3(), camOff = new THREE.Vector3(0, 9.4, 11.6), extOff = new THREE.Vector3(0, 12.2, 15.4);

  /* ---------- Figuren ---------- */
  function actor(id, o) {
    const isCat = id === 'cat', sheet = isCat ? G.catSheet() : G.charSheet(G.CAST[id]);
    const t = G.tx(sheet); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(1 / 3, isCat ? .5 : .25);
    const sc = isCat ? .8 : (G.CAST[id] && G.CAST[id].small ? .82 : 1), w = G.FW / 16 * sc, h = G.FH / 16 * sc;
    const geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2 - .06 * sc, 0);
    const m = new THREE.Mesh(geo, G.spriteMat(t)); m.rotation.x = -.28;
    m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: .5 }); m.castShadow = true;
    const grp = new THREE.Group(); grp.add(m, G.blob(isCat ? .7 : .85 * sc, isCat ? .4 : .5 * sc));
    return Object.assign({ id, grp, tex: t, cat: isCat, x: o.x, z: o.z, dir: o.dir || 0, fr: 0, anim: 0, wander: o.wander, wi: 0, wait: 1 + Math.random() * 3, spd: 1.25 * (o.slow ? .75 : 1), talkN: 0, r: isCat ? .22 : .3 }, {});
  }
  function frame(a) {
    if (a.cat) { const d = a.dir === 3 ? 1 : a.dir === 2 ? 0 : (a.lastSide || 0); a.lastSide = d; a.tex.offset.set((a.moving ? a.fr % 2 : 2) / 3, 1 - (d + 1) / 2); }
    else a.tex.offset.set(a.fr / 3, 1 - (a.dir + 1) / 4);
    a.grp.position.set(a.x, 0, a.z);
  }
  const player = actor('player', { x: 0, z: 0 });

  /* ---------- Kollision ---------- */
  const hit = (x, z, r, self) => {
    const d = room.d; if (x < r || z < r || x > d.W - r || z > d.D - r) return true;
    for (const [a, b, w, h] of room.solids) if (x + r > a && x - r < a + w && z + r > b && z - r < b + h) return true;
    for (const n of room.npcs) if (n !== self && Math.hypot(n.x - x, n.z - z) < r + n.r) return true;
    if (self !== player && Math.hypot(player.x - x, player.z - z) < r + player.r) return true;
    return false;
  };
  const moveA = (a, dx, dz) => { if (!hit(a.x + dx, a.z, a.r, a)) a.x += dx; if (!hit(a.x, a.z + dz, a.r, a)) a.z += dz; };

  /* ---------- Räume ---------- */
  function enter(id, sp) {
    if (!rooms[id]) { const r = rooms[id] = G.build(id); for (const n of r.d.npc || []) { const a = actor(n.id, n); r.npcs.push(a); r.scene.add(a.grp); frame(a); } }
    if (room) room.scene.remove(player.grp);
    room = rooms[id]; room.scene.add(player.grp);
    player.x = sp[0]; player.z = sp[1]; player.dir = sp[2]; player.fr = 0; frame(player);
    applyFx(); camFollow(true);
    $('place').textContent = room.d.name; $('place').classList.remove('show'); void $('place').offsetWidth; $('place').classList.add('show');
    G.au.amb(room.d.ext ? 'out' : id === 'kitchen' ? 'fire' : id === 'diele' ? 'clock' : 'in');
  }
  function go(ex) {
    if (ex.msg) { say([['', ex.msg]]); player.z -= .35; return; }
    mode = 'fade'; G.au.door(); fadeTo = 0;
    fadeCb = () => { enter(ex.to, ex.spawn); fadeTo = 1; mode = 'play'; };
  }
  function camFollow(snap) {
    const d = room.d, vw = d.ext ? 9 : 5.2, vd = 3.2;
    const tx = d.W <= vw * 2 ? d.W / 2 : Math.min(Math.max(player.x, vw), d.W - vw);
    const tz = d.ext ? Math.min(Math.max(player.z, 6.2), 7.4) : d.D <= vd * 2 ? d.D / 2 : Math.min(Math.max(player.z, vd), d.D - vd + .6);
    const tgt = new THREE.Vector3(tx, d.ext ? .4 : .9, tz + (d.ext ? 0 : -.3));
    if (snap) camT.copy(tgt); else camT.lerp(tgt, .06);
    G.cam.position.copy(camT).add(d.ext ? extOff : camOff); G.cam.lookAt(camT);
    G.comp.focus.value = G.cam.position.distanceTo(new THREE.Vector3(player.x, .8, player.z));
  }
  function applyFx() {
    const f = G.fx; G.R3.shadowMap.enabled = f.shadows;
    for (const r of Object.values(rooms)) { r.beams.forEach(b => b.visible = f.beams); r.sun.castShadow = f.shadows; r.scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); }
  }

  /* ---------- Dialoge ---------- */
  const D = { stack: [], typing: false, full: '', shown: 0, opts: null, sel: 0, onEnd: null };
  function say(steps, onEnd) { D.stack = [{ steps, i: 0 }]; D.onEnd = onEnd; mode = 'dialog'; $('dlg').classList.add('open'); next(); }
  function next() {
    $('opts').innerHTML = ''; D.opts = null;
    while (D.stack.length && D.stack[D.stack.length - 1].i >= D.stack[D.stack.length - 1].steps.length) D.stack.pop();
    if (!D.stack.length) { $('dlg').classList.remove('open'); mode = 'play'; const cb = D.onEnd; D.onEnd = null; cb && cb(); return; }
    const top = D.stack[D.stack.length - 1], st = top.steps[top.i++];
    if (Array.isArray(st)) {
      const nm = st[0] ? G.NAMES[st[0]] || st[0] : '';
      $('who').textContent = nm; $('who').style.visibility = nm ? 'visible' : 'hidden';
      D.full = st[1]; D.shown = 0; D.typing = true; $('txt').textContent = ''; $('more').style.visibility = 'hidden';
      $('txt').classList.toggle('narr', !st[0] || st[0] === 'me');
    } else if (st.ask) {
      $('who').textContent = 'Sie'; $('who').style.visibility = 'visible'; $('txt').textContent = ''; D.typing = false; $('more').style.visibility = 'hidden';
      D.opts = st.ask; D.sel = 0; D.askStep = st;
      $('opts').innerHTML = st.ask.map((o, i) => `<button class="opt" data-i="${i}">${o[0]}</button>`).join('');
      [...$('opts').children].forEach(b => { b.onclick = () => choose(+b.dataset.i); b.onmouseenter = () => { D.sel = +b.dataset.i; markOpt(); }; });
      markOpt();
    }
  }
  const markOpt = () => [...$('opts').children].forEach((b, i) => b.classList.toggle('sel', i === D.sel));
  function choose(i) { const o = D.opts[i]; G.au.sel(); D.stack.push({ steps: o[2] ? o[1] : [...o[1], D.askStep], i: 0 }); next(); }
  function advance() {
    if (D.opts) { choose(D.sel); return; }
    if (D.typing) { D.shown = D.full.length; $('txt').textContent = D.full; D.typing = false; $('more').style.visibility = 'visible'; return; }
    next();
  }
  function typeTick(dt) {
    if (!D.typing) return; const before = D.shown | 0; D.shown += dt * 52; const n = Math.min(D.full.length, D.shown | 0);
    if (n !== before) { $('txt').textContent = D.full.slice(0, n); if (n % 3 === 0) G.au.blip(); }
    if (n >= D.full.length) { D.typing = false; $('more').style.visibility = 'visible'; }
  }

  /* ---------- Interaktion ---------- */
  function findCand() {
    const [fx, fz] = DIRV[player.dir]; let best = null, bd = 1e9;
    const test = (px, pz, item, prio = 0) => {
      const dx = px - player.x, dz = pz - player.z, dist = Math.hypot(dx, dz);
      if (dist > .85) return; const dot = dist < .05 ? 1 : (dx * fx + dz * fz) / dist; if (dot < .3) return;
      const s = dist - prio - dot * .2; if (s < bd) { bd = s; best = item; }
    };
    for (const it of room.inter) { const [a, b, w, h] = it.rect; test(Math.max(a, Math.min(player.x, a + w)), Math.max(b, Math.min(player.z, b + h)), it, it.prio); }
    for (const n of room.npcs) { const dx = n.x - player.x, dz = n.z - player.z, d = Math.hypot(dx, dz); test(n.x - dx / d * n.r, n.z - dz / d * n.r, { npc: n }, .1); }
    return best;
  }
  function interact(it) {
    if (it.npc) {
      const n = it.npc, lines = G.TALK[n.id], k = n.talkN < lines.length ? n.talkN : (lines.length > 2 ? 1 + (n.talkN - 1) % (lines.length - 1) : lines.length - 1);
      n.talkN++; n.talking = true;
      if (!n.cat) { const dx = player.x - n.x, dz = player.z - n.z; n.dir = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 2 : 3) : (dz > 0 ? 0 : 1); n.fr = 0; n.moving = false; frame(n); }
      if (n.cat) { if (k === 0) G.au.purr(); n.moving = false; n.wait = 4; frame(n); }
      say(lines[k], () => { n.talking = false; n.wait = 2 + Math.random() * 2; });
      return;
    }
    const A = G.au;
    switch (it.act) {
      case 'lamp': it.lamp.on = !it.lamp.on; A.lampSound(it.lamp.on); return;
      case 'piano': A.piano(); break;
      case 'clock': A.chime(); break;
      case 'gramo': A.gramo(); break;
      case 'well': A.echo(); break;
      case 'fire': A.crackle(); break;
      case 'globe': it.obj.userData.spin = 9; A.click(); break;
      case 'letter': say(G.LETTER); return;
    }
    if (it.say) say([['', it.say]]);
  }

  /* ---------- Eingabe ---------- */
  const pressed = k => { if (mode === 'title') return start(); if (k === 'act') { if (mode === 'dialog') advance(); else if (mode === 'play' && cand) interact(cand); } };
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase(); keys[k] = true;
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(k)) e.preventDefault();
    if (e.repeat) return;
    if (k === 'tab' || k === 'f2') { $('dbg').classList.toggle('open'); return; }
    if (k === 'm') { G.au.mute(G.au.on); $('mute').textContent = G.au.on ? 'Ton an' : 'Ton aus'; return; }
    if (mode === 'dialog' && D.opts) {
      if (k === 'arrowup' || k === 'w') { D.sel = (D.sel + D.opts.length - 1) % D.opts.length; markOpt(); G.au.blip(); return; }
      if (k === 'arrowdown' || k === 's') { D.sel = (D.sel + 1) % D.opts.length; markOpt(); G.au.blip(); return; }
    }
    if (k === 'e' || k === ' ' || k === 'enter') pressed('act');
  });
  addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  $('dlg').addEventListener('click', e => { if (!e.target.classList.contains('opt')) pressed('act'); });
  // Touch: virtueller Stick links, Knopf rechts
  const stick = { on: false, x: 0, y: 0, sx: 0, sy: 0, id: null };
  $('game').addEventListener('touchstart', e => { const t = e.changedTouches[0]; if (mode === 'title') return start(); if (mode === 'dialog') return pressed('act'); stick.on = true; stick.id = t.identifier; stick.sx = t.clientX; stick.sy = t.clientY; stick.x = stick.y = 0; }, { passive: true });
  $('game').addEventListener('touchmove', e => { for (const t of e.changedTouches) if (t.identifier === stick.id) { stick.x = (t.clientX - stick.sx) / 40; stick.y = (t.clientY - stick.sy) / 40; } }, { passive: true });
  $('game').addEventListener('touchend', e => { for (const t of e.changedTouches) if (t.identifier === stick.id) { stick.on = false; stick.x = stick.y = 0; } }, { passive: true });
  $('tact').addEventListener('click', () => pressed('act'));
  $('title').addEventListener('click', () => pressed('act'));
  $('fxbtn').addEventListener('click', () => $('dbg').classList.toggle('open'));
  $('mute').addEventListener('click', () => { G.au.mute(G.au.on); $('mute').textContent = G.au.on ? 'Ton an' : 'Ton aus'; });
  for (const inp of document.querySelectorAll('#dbg input')) { inp.checked = G.fx[inp.name]; inp.addEventListener('change', () => { G.fx[inp.name] = inp.checked; applyFx(); }); }

  function start() {
    if (mode !== 'title') return; G.au.init(); $('title').classList.add('gone'); mode = 'play';
    G.au.amb('out'); setTimeout(() => say(G.INTRO), 500);
  }

  /* ---------- Bewohner ---------- */
  function npcTick(n, dt) {
    if (n.talking || !n.wander) { n.moving = false; return; }
    if (n.wait > 0) { n.wait -= dt; n.moving = false; if (!n.cat) n.fr = 0; return; }
    const [tx, tz] = n.wander[n.wi], dx = tx - n.x, dz = tz - n.z, d = Math.hypot(dx, dz);
    if (d < .06) { n.wi = (n.wi + 1) % n.wander.length; n.wait = 2 + Math.random() * 4; n.moving = false; return; }
    const s = Math.min(d, n.spd * dt), ox = n.x, oz = n.z; moveA(n, dx / d * s, dz / d * s);
    n.moving = Math.hypot(n.x - ox, n.z - oz) > 1e-4; if (!n.moving) { n.wait = .6; return; }
    n.dir = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 2 : 3) : (dz > 0 ? 0 : 1);
    n.anim += dt * 7; n.fr = n.cat ? (n.anim | 0) % 2 : [0, 1, 0, 2][(n.anim | 0) % 4];
  }

  /* ---------- Schleife ---------- */
  const bubble = $('bubble'), v3 = new THREE.Vector3();
  let fpsT = 0, fpsN = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt;
    if (mode === 'play') {
      let ix = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + stick.x, iz = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0) + stick.y;
      const m = Math.hypot(ix, iz);
      if (m > .2) {
        ix /= Math.max(1, m); iz /= Math.max(1, m);
        const run = keys.shift || m > 2.2, sp = (run ? 4.6 : 2.9) * dt;
        player.dir = Math.abs(ix) > Math.abs(iz) ? (ix > 0 ? 2 : 3) : (iz > 0 ? 0 : 1);
        moveA(player, ix * sp, iz * sp);
        player.anim += dt * (run ? 11 : 8); const f = [0, 1, 0, 2][(player.anim | 0) % 4];
        if (f !== player.fr && f) G.au.step(room.d.paths && room.d.paths.some(([a, b, w, h]) => player.x > a && player.x < a + w && player.z > b && player.z < b + h) ? 'gravel' : room.d.floor);
        player.fr = f;
        for (const ex of room.exits) { const [a, b, w, h] = ex.rect; if (player.x > a && player.x < a + w && player.z > b && player.z < b + h) { go(ex); break; } }
      } else { player.fr = 0; player.anim = 0; }
    }
    if (mode === 'title') { player.x = 9; player.z = 9.6; }
    frame(player);
    for (const n of room.npcs) { npcTick(n, dt); frame(n); }
    for (const u of room.upd) u(time, dt);
    typeTick(dt);
    // Hinweisblase
    cand = mode === 'play' ? findCand() : null;
    if (cand) {
      if (cand.npc) v3.set(cand.npc.x, cand.npc.cat ? .9 : 1.95, cand.npc.z); else { const [a, b, w, h] = cand.rect; v3.set(a + w / 2, cand.act === 'lamp' ? 1.6 : 1.3, b + h / 2); }
      v3.project(G.cam); bubble.style.transform = `translate(${(v3.x * .5 + .5) * innerWidth}px,${(-v3.y * .5 + .5) * innerHeight}px)`; bubble.classList.add('on');
      bubble.textContent = cand.npc ? (cand.npc.cat ? '♥' : '…') : '!';
    } else bubble.classList.remove('on');
    // Überblendung
    fadeV += (fadeTo - fadeV) * Math.min(1, dt * 9); if (fadeCb && fadeV < .02) { const c = fadeCb; fadeCb = null; fadeV = 0; c(); }
    G.comp.fade.value = fadeV;
    camFollow(false);
    G.render(room.scene, time);
    fpsN++; fpsT += dt; if (fpsT > .5) { $('stats').textContent = `${Math.round(fpsN / fpsT)} fps · ${G.R3.info.render.calls} Draw Calls · ${(G.R3.info.render.triangles / 1000).toFixed(1)}k Dreiecke`; fpsT = fpsN = 0; }
  }

  /* ---------- Start ---------- */
  addEventListener('resize', G.resize); G.resize();
  const ids = Object.keys(G.ROOMS); let i = 0;
  const bar = $('bar');
  (function prep() { // Räume nacheinander bauen und Shader vorkompilieren
    const id = ids[i]; rooms[id] = G.build(id);
    for (const n of rooms[id].d.npc || []) { const a = actor(n.id, n); rooms[id].npcs.push(a); rooms[id].scene.add(a.grp); frame(a); }
    rooms[id].scene.add(player.grp); G.R3.compile(rooms[id].scene, G.cam); rooms[id].scene.remove(player.grp);
    i++; bar.style.width = (i / ids.length * 100) + '%';
    if (i < ids.length) setTimeout(prep, 0);
    else { enter('hof', G.ROOMS.hof.start); $('title').classList.add('ready'); requestAnimationFrame(loop); window.__ready = true; }
  })();
  G.dbg = { rooms, get room() { return room; }, player, enter, get mode() { return mode; }, say };
})();
