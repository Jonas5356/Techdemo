'use strict';
/* Spielt das Original mit zufälligen, aber festgehaltenen Entscheidungen und schreibt auf, was es zeigt.
   pruefen.py spielt dieselben Entscheidungen in der ROM nach und vergleicht. Schreibt zwischen/vorlage.json */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  // Eigene Uhr: Jedes Bild zählt 16 ms, wird aber so schnell gerechnet, wie es geht. Gezeichnet wird nichts
  const seite = async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 400 } }); p.on('pageerror', e => { console.log('FEHLER', e.message); process.exitCode = 1; }); await p.route(/^https?:/, r => r.abort());
    await p.addInitScript(() => { let jetzt = 0; const kanal = new MessageChannel(); let warten = []; performance.now = () => jetzt; const zeit = []; window.setTimeout = (f, ms = 0, ...a) => { zeit.push([jetzt + ms, f, a]); return zeit.length; };
      window.requestAnimationFrame = f => { warten.push(f); if (warten.length === 1) kanal.port2.postMessage(0); return 1; }; kanal.port1.onmessage = () => { jetzt += 16; for (const z of zeit) if (z[1] && z[0] <= jetzt) { const f = z[1]; z[1] = null; f(...z[2]); } const w = warten; warten = []; for (const f of w) f(jetzt); }; requestAnimationFrame(function immer() { requestAnimationFrame(immer); }); }); return p; };
  const laden = async p => { await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__ready); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__ready); };
  const p = await seite(); await laden(p); await p.evaluate(() => { window.taste = k => { dispatchEvent(new KeyboardEvent('keydown', { key: k })); dispatchEvent(new KeyboardEvent('keyup', { key: k })); }; });
  // Was ist wo in Reichweite, und wo kann man stehen? Alle 32stel einer Kachel ein Punkt, die Genauigkeit der ROM ist feiner
  const orte = await p.evaluate(() => { document.getElementById('newBtn').click(); const g = G.dbg; g.enter('kanzlei', G.START.at); const R = g.room, P = g.player, out = [], nr = c => c ? c.seat ? 14 : c.npc ? 15 : R.inter.indexOf(c) : -1;
    for (let j = 0; j <= R.d.D * 8; j++) for (let i = 0; i <= R.d.W * 8; i++) { const x = i / 8 + 1 / 32, z = j / 8 + 1 / 32, zu = !!g.hit(x, z, P.r, P), k = []; if (!zu) for (let d = 0; d < 4; d++) { P.x = x; P.z = z; P.dir = d; P.seat = null; k.push(nr(g.findCand())); } out.push([x, z, zu, k]); }
    const s = R.seats[0]; P.x = s.x; P.z = s.z; P.dir = s.dir; P.seat = s; const sitz = nr(g.findCand()); P.seat = null; return { punkte: out, sitz }; });
  const laeufe = [];
  await Promise.all([0, 1, 2, 3].map(async k => { const p = await seite(); for (let n = k; n < 16; n += 4) {
    await laden(p); await p.evaluate(() => { G.draw = () => {}; });
    laeufe[n] = (await p.evaluate(async ([n, orte]) => {
      window.taste = k => { dispatchEvent(new KeyboardEvent('keydown', { key: k })); dispatchEvent(new KeyboardEvent('keyup', { key: k })); };
      let s = n * 7919 + 13; const zuf = m => (s = (s * 1103515245 + 12345) % 2147483648, Math.floor(s / 65536) % m), g = G.dbg, D = g.D, log = [], bild = () => new Promise(r => requestAnimationFrame(r));
      document.getElementById('newBtn').click(); const plaetze = [...Array(16)].map((_, i) => orte.punkte.filter(o => o[3].includes(i))); let warte = 0, letzter = null, tat = 0, offen = false;
      for (let f = 0; f < 60000 && tat < 90; f++) {
        await bild(); if (!g.room || g.room.id && g.room.id !== 'kanzlei') { if (tat) break; }
        if (g.mode === 'dialog') { warte = 0;
          if (D.opts && !D.typing) { const t = D.opts.map(o => o.t ?? o[0] ?? o); const k = zuf(t.length); for (let i = 0; i < k; i++) taste('arrowdown'); log.push(['frage', t.map(String), k]); taste('e'); await bild(); continue; }
          if (D.typing) { taste('e'); continue; } log.push(['text', D.full]); taste('e'); continue; }
        if (g.mode === 'view') { log.push(['ansicht']); taste('e'); for (let i = 0; i < 40; i++) await bild(); warte = 0; continue; }
        if (g.mode !== 'play') { if (g.mode === 'card' && tat) break; if (g.mode === 'card') taste('e'); warte = 0; continue; }
        if (++warte < 70 && !(tat && warte > 25)) continue; warte = 0; tat++;
        // Der Auftrag kommt erst nach einer Weile, sonst wäre der Rest nie an der Reihe
        const P = g.player, w = zuf(P.seat ? 4 : 18); if (P.seat && w) { log.push(['reden']); P.x = P.seat.x; P.z = P.seat.z; taste('e'); continue; } if (P.seat) { g.standUp(); }
        if (w >= 16 && !P.seat || w === 0 && tat % 5 === 0) { log.push(['tuer']); P.x = 5.6; P.z = 5.4; P.dir = 0; dispatchEvent(new KeyboardEvent('keydown', { key: 's' })); for (let i = 0; i < 30 && g.mode === 'play'; i++) await bild(); dispatchEvent(new KeyboardEvent('keyup', { key: 's' })); continue; }
        const i = w % 16, o = plaetze[i][zuf(plaetze[i].length)]; const d = o[3].indexOf(i); P.x = o[0]; P.z = o[1]; P.dir = d; await bild(); await bild(); log.push(['hin', i, o[0], o[1], d]); taste('e');
      }
      return { n, tat, log, ende: g.mode, raum: g.room && g.room.id, notizen: G.S.notes.map(q => q.id), merker: Object.keys(G.S.flags) };
    }, [n, orte]));
    const L = laeufe[n]; console.log(n, L.tat, L.log.length, L.ende, L.raum, L.notizen.join());
  } await p.context().browser().close(); }));
  fs.writeFileSync(path.join(__dirname, 'zwischen', 'vorlage.json'), JSON.stringify({ orte, laeufe })); await p.context().browser().close();
})();
