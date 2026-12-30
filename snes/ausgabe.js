'use strict';
/* Schritt 1 von 3: holt Bilder und Raumdaten aus dem Spiel. Schreibt nach snes/zwischen/
   Es läuft das normale Spiel in einem Browser ohne Fenster, nur ohne Schrift, Funken und Staub. */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), Z = path.join(__dirname, 'zwischen');
const RAUM = 'kanzlei', LEUTE = ['player', 'graf'];
(async () => {
  fs.mkdirSync(Z, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } }); p.on('pageerror', e => { console.log('FEHLER', e.message); process.exitCode = 1; });
  await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__ready);
  const png = (name, url) => fs.writeFileSync(path.join(Z, name + '.png'), Buffer.from(url.split(',')[1], 'base64'));
  await p.click('#newBtn'); await p.waitForTimeout(200);
  // Farbstimmung und weicher Schein liegen im Spiel über dem ganzen Bild, siehe G.draw. Figuren bekommen dazu das Raumlicht
  await p.evaluate(() => { window.stimmung = (c, figur) => { const TM = G.TIMES[G.S.time], w = c.width, h = c.height, [r, x] = G.cv(w, h); x.drawImage(c, 0, 0); const nur = () => { x.globalCompositeOperation = 'destination-in'; x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-over'; };
    if (figur) { x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgb(${TM.ambIn})`; x.fillRect(0, 0, w, h); nur(); }
    x.globalCompositeOperation = 'soft-light'; x.fillStyle = TM.grade; x.fillRect(0, 0, w, h); nur();
    const [k, y] = G.cv(w >> 2, h >> 2); y.imageSmoothingEnabled = true; y.filter = 'brightness(.9) saturate(1.3)'; y.drawImage(r, 0, 0, w >> 2, h >> 2); x.globalCompositeOperation = 'screen'; x.globalAlpha = .22; x.imageSmoothingEnabled = true; x.drawImage(k, 0, 0, w, h); x.globalAlpha = 1; nur(); return r; }; });
  const daten = await p.evaluate(raum => {
    document.getElementById('dlg').classList.remove('open'); G.fx.sparkle = false; G.fx.vig = false; G.setTime(G.START.time); Object.assign(G.S.flags, { ['entered:' + raum]: 1 }); G.dbg.enter(raum, G.START.at);
    const R = G.dbg.rooms[raum], solids = R.solids.map(s => s.slice(0, 4)), voll = v => { throw new Error('noch nicht umgesetzt: ' + v); };
    R.dust = []; // Staub in den Lichtstrahlen, er wandert
    if (R.solids.some(s => s[4])) voll('Hindernis mit Bedingung');
    const herkunft = q => { for (const art of ['deco', 'win', 'obj']) { const k = (R.d[art] || []).findIndex(o => q.act === 'lamp' ? o.t === 'lamp' : q.steps ? o.steps === q.steps : o.say && o.say === q.say); if (k >= 0) return [art, k]; } voll('Herkunft unbekannt'); };
    return { raum, W: R.W, H: R.H, breite: R.d.W, tiefe: R.d.D, ox: R.sx(0), oy: R.sy(0), T: G.T, solids, start: G.START,
      inter: R.inter.map((q, i) => ({ i, quelle: herkunft(q), say: typeof q.say === 'string' ? q.say : null, rect: q.rect, prio: q.prio || 0, nah: !!(q.nah || q.view), act: q.act || null, wenn: q.if ?? null })), exits: R.exits.map(e => ({ rect: e.rect })),
      sitze: G.dbg.room.seats, leute: R.d.npc.filter(n => G.cond(n.if)).map(n => ({ id: n.id, x: n.x, z: n.z, dir: n.dir || 0, sit: !!n.sit, keyOff: n.keyOff || 0, reach: n.reach || 0 })),
      items: R.items.map(it => ({ key: it.key, x: it.x, y: it.y, w: it.c ? it.c.width : 0, h: it.c ? it.c.height : 0 })), lampe: R.lights.map(l => ({ x: l.x, y: l.y, on: l.on })) };
  }, RAUM);
  // Was sich in Einzelbildern bewegt (der Globus), wird eine eigene Figur und steht nicht im Raumbild
  daten.beweglich = await p.evaluate(raum => { const o = []; G.dbg.rooms[raum].items.forEach((it, i) => { if (it.pr && it.pr.frames) { o.push({ i, key: it.key, x: it.x, y: it.y, n: it.pr.frames.length, idle: it.pr.idle ?? 1.2, boost: it.pr.boost ?? 2, bilder: it.pr.frames.map(f => { const [c, x] = G.cv(f.c.width, f.c.height); x.drawImage(f.c, 0, 0); return stimmung(c, true).toDataURL(); }) }); it.show = () => false; } }); return o; }, RAUM);
  for (const q of daten.beweglich) { q.bilder.forEach((u, k) => png(`beweglich_${q.i}_${k}`, u)); delete q.bilder; }
  // Der fertig beleuchtete Raum: Lampe aus und an, dazu acht Augenblicke für die Pendeluhr
  const bild = (t, an) => p.evaluate(([raum, t, an]) => { const R = G.dbg.rooms[raum], [c, x] = G.cv(R.W, R.H); for (const l of R.lights) l.on = an; for (let y = 0; y < R.H; y += 200) for (let X = 0; X < R.W; X += 400) { G.camTo(R, X + 200, y + 110, true); G.draw(R, [], t, 1); x.drawImage(G.sceneCanvas, X, y, 400, 200, X, y, 400, 200); } return stimmung(c).toDataURL(); }, [RAUM, t, an]);
  for (let k = 0; k < 8; k++) png('raum_aus_' + k, await bild(k / 4, false)); png('raum_an_0', await bild(0, true));
  // Umrisse aller Dinge, hinter denen jemand stehen kann
  const it = await p.evaluate(raum => G.dbg.rooms[raum].items.map(q => { if (!q.c) return null; const [c, x] = G.cv(q.c.width, q.c.height); x.drawImage(q.c, 0, 0); return c.toDataURL(); }), RAUM); it.forEach((u, i) => u && png('ding_' + i, u));
  png('mauer', await p.evaluate(raum => { const [c, x] = G.cv(G.dbg.rooms[raum].W, G.dbg.rooms[raum].H); x.drawImage(G.dbg.rooms[raum].wallFg, 0, 0); return c.toDataURL(); }, RAUM));
  for (const id of LEUTE) {
    for (const sit of [false, true]) png(`figur_${id}_${sit ? 'sitzt' : 'geht'}`, await p.evaluate(([id, sit]) => { return stimmung(G.charSheet(G.CAST[id], { sit }), true).toDataURL(); }, [id, sit]));
    png('portraet_' + id, await p.evaluate(id => { const s = G.portrait(id), [c, x] = G.cv(s.width, s.height); x.drawImage(s, 0, 0); return c.toDataURL(); }, id));
  }
  for (const v of ['onufry', 'kataster']) png('ansicht_' + v, await p.evaluate(v => { const s = G.VIEWS[v].paint(), [c, x] = G.cv(s.width, s.height); x.drawImage(s, 0, 0); return c.toDataURL(); }, v));
  const cor = fs.readFileSync(path.join(__dirname, '..', 'windows', 'schrift', 'cormorant-sc-latin-700-normal.woff2')).toString('base64');
  png('titel', await p.evaluate(async b => { const f = new FontFace('Titel', `url(data:font/woff2;base64,${b})`); await f.load(); document.fonts.add(f); const [c, x] = G.cv(240, 40); x.font = '700 27px Titel'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText('Das Tal der Tycha', 120, 28); return c.toDataURL(); }, cor));
  daten.ansichten = await p.evaluate(() => Object.fromEntries(['onufry', 'kataster'].map(v => [v, G.VIEWS[v].cap || '']))); daten.figur = await p.evaluate(() => [G.FW, G.FH, G.FOOT, G.PW, G.PH]);
  fs.writeFileSync(path.join(Z, 'raum.json'), JSON.stringify(daten, null, 1)); await b.close();
})();
