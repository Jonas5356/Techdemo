'use strict';
/* Holt die gezeichnete Talkarte aus dem Spiel: Bild, Orte, kürzeste Wege mit Gehzeiten und Ankunftsstellen. Schreibt zwischen/karte.png und zwischen/karte.json */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), Z = path.join(__dirname, 'zwischen');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => { console.log('FEHLER', e.message); process.exitCode = 1; });
  await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__ready);
  const d = await p.evaluate(() => {
    let bild = null; G.drawMap({ drawImage(q) { bild = bild || q; }, fillRect() { } }, 0, 'dorf', 'dorf'); // die erste Ebene ist das Papier ohne Zeichen darauf
    const ids = Object.keys(G.PLACES), P = ids.map(id => ({ id, name: G.PLACES[id].name, x: G.PLACES[id].x, y: G.PLACES[id].y, tag: G.PLACES[id].tag, raum: G.PLACES[id].room }));
    const nach = (a, dx, dy) => { let b = null, bd = 1e9; P.forEach((q, i) => { const x = q.x - P[a].x, y = q.y - P[a].y, al = x * dx + y * dy; if (i === a || al <= 4) return; const s = Math.hypot(x, y) + Math.abs(x * dy - y * dx) * 1.2; if (s < bd) { bd = s; b = i; } }); return b ?? a; }; // wie mapDir in js/game.js
    const wege = P.map((a, i) => P.map((z, j) => { if (i === j) return null; const r = G.route(a.id, z.id), L = r.pts, o = [L[0]]; let weg = 0; for (let k = 1; k < L.length; k++) { const n = Math.hypot(L[k][0] - L[k - 1][0], L[k][1] - L[k - 1][1]); weg += n; if (weg >= 2) { o.push(L[k]); weg -= 2; } } // ein Punkt je zwei Bildpunkte
      const an = G.ROOMS[z.raum].arrive; return { min: r.min, dauer: G.duration(r.min), secs: Math.min(3.2, 1.1 + r.min / 50), pts: o.map(q => [Math.round(q[0]), Math.round(q[1])]), an: [...(an[a.id] || an.any)] }; }));
    return { bild: bild.toDataURL(), orte: P, wahl: P.map((_, i) => [[0, -1], [0, 1], [-1, 0], [1, 0]].map(([x, y]) => nach(i, x, y))), wege };
  });
  fs.writeFileSync(path.join(Z, 'karte.png'), Buffer.from(d.bild.split(',')[1], 'base64')); delete d.bild; fs.writeFileSync(path.join(Z, 'karte.json'), JSON.stringify(d)); await b.close(); console.log(`Karte: ${d.orte.length} Orte, längster Weg ${Math.max(...d.wege.flat().filter(Boolean).map(w => w.pts.length))} Punkte`);
})();
