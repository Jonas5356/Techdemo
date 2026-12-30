'use strict';
/* Holt die begehbaren Räume aus dem Spiel, jeden in allen Zuständen (Tageszeiten, in der Kanzlei Lampe aus und an).
   Je Zustand: fertig beleuchtetes Bild, Hindernisse, sichtbare Dinge. Dazu Umrisse, Türen und Sitzplätze. Schreibt zwischen/raeume/ und zwischen/raeume.json
   Der Stand ist derselbe wie bei „Tal erkunden“ im Hauptspiel. Leute und Tiere kommen später dazu. */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), Z = path.join(__dirname, 'zwischen'), B = path.join(Z, 'raeume');
const RAEUME = ['kanzlei', 'dorf', 'kirche', 'kirche_altar', 'schenke', 'schenke_stube', 'muehle', 'schmiede', 'h_hryts', 'h_kantor', 'h_paraska', 'h_olena',
  'schloss', 's_halle', 's_salon', 's_biblio', 's_speise', 's_kueche', 's_gesinde', 'o_galerie', 'o_arbeit', 'o_schlaf', 'o_gast', 'd_boden', 'k_keller', 'k_tief', 'h_kapelle',
  'zug', 'bahnhof', 'wartesaal', 'talpforte', 'felder', 'lager', 'klause', 'zelle', 'alm', 'minen', 'st_holz', 'st_alt', 'st_gang', 'st_gang2', 'st_gang3', 'st_ring', 'oberdorf', 'h_stepan'];
const ZEITEN = ['morgen', 'vormittag', 'mittag', 'nachmittag', 'abend', 'nacht'];
const STIMMUNG = `window.stimmung = (c, amb) => { const TM = G.TIMES[G.S.time], w = c.width, h = c.height, [r, x] = G.cv(w, h); x.drawImage(c, 0, 0); const nur = () => { x.globalCompositeOperation = 'destination-in'; x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-over'; };
        if (amb) { x.globalCompositeOperation = 'multiply'; x.fillStyle = \`rgb(\${amb})\`; x.fillRect(0, 0, w, h); nur(); }
        x.globalCompositeOperation = 'soft-light'; x.fillStyle = TM.grade; x.fillRect(0, 0, w, h); nur();
        const [k, y] = G.cv(w >> 2, h >> 2); y.imageSmoothingEnabled = true; y.filter = 'brightness(.9) saturate(1.3)'; y.drawImage(r, 0, 0, w >> 2, h >> 2); x.globalCompositeOperation = 'screen'; x.globalAlpha = .22; x.imageSmoothingEnabled = true; x.drawImage(k, 0, 0, w, h); x.globalAlpha = 1; nur(); return r; };`; // Farbstimmung und weicher Schein wie in G.draw. Figuren bekommen dazu das Raumlicht
(async () => {
  fs.rmSync(B, { recursive: true, force: true }); fs.mkdirSync(B, { recursive: true }); const aus = {}, teile = 4; let start;
  await Promise.all([...Array(teile)].map(async (_, teil) => {
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } }); p.on('pageerror', e => { console.log('FEHLER', e.message); process.exitCode = 1; });
    await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__ready); await p.evaluate(() => document.getElementById('valleyBtn').click()); await p.waitForTimeout(700);
    await p.evaluate(() => { G.fx.sparkle = false; G.fx.vig = false;
      // Ziehende Wolkenschatten gehören nicht ins stehende Bild
      const alt = CanvasRenderingContext2D.prototype.createRadialGradient; CanvasRenderingContext2D.prototype.createRadialGradient = function (a, b, c, d, e, f) { const g = alt.apply(this, arguments); return c === 10 && f === 130 ? { addColorStop() { }, leer: 1 } : g; };
      const fuell = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'fillStyle'); Object.defineProperty(CanvasRenderingContext2D.prototype, 'fillStyle', { get() { return fuell.get.call(this); }, set(v) { fuell.set.call(this, v && v.leer ? 'rgba(0,0,0,0)' : v); } });
      window.b64 = u8 => { let s = ''; for (const v of u8) s += String.fromCharCode(v); return btoa(s); };
    });

    await p.keyboard.press('Escape'); // die Karte geht am Anfang von selbst auf
    await p.evaluate(STIMMUNG);
    const png = (n, u) => fs.writeFileSync(path.join(B, n + '.png'), Buffer.from(u.split(',')[1], 'base64'));
    for (const r of RAEUME.filter((_, i) => i % teile === teil)) {
      const zust = r === 'kanzlei' ? [['vormittag', false], ['vormittag', true]] : ZEITEN.map(z => [z, null]);
      const d = await p.evaluate(([r, z]) => { G.setTime(z); G.S.flags['entered:' + r] = 1; G.dbg.enter(r, G.ROOMS[r].start || [5, 3, 0]); const R = G.dbg.room, ort = f => { if (typeof f !== 'function') return f || null; const a = f({ x: 1, z: 3 }), b = f({ x: 1, z: 4 }), eng = [-99, 99].map(z => f({ x: 1, z })[1]); if (a[1] !== b[1] && eng.join() !== '1.4,6.2') throw new Error('Ankunft ' + eng); return a[1] === b[1] ? a : [a[0], null, a[2]]; }; // null: er bleibt auf seiner Höhe, zwischen 1,4 und 6,2
        R.dust = []; R.leaves = []; R.flies = []; if (r === 'kanzlei') R.items.forEach(it => { if (it.pr && it.pr.frames) it.show = () => false; });
        return { raum: r, name: R.d.name, W: R.d.W, D: R.d.D, w: R.W, h: R.H, ox: R.sx(0), oy: R.sy(0), ext: !!R.d.ext, laterne: !!R.d.laterne, barhaupt: !!R.d.barhaupt, blick: R.d.blick || null, ankunft: R.d.arrive || null, start: R.d.start || null, zustand: [],
          aus: R.exits.map(e => ({ rect: e.rect, to: e.to || null, karte: !!e.map, spawn: ort(e.spawn), nachts: e.nachts || null, nein: typeof e.no === 'string' ? e.no : null, offen: [], hinweis: [] })), sitze: R.seats.map(s => ({ x: s.x, z: s.z, dir: s.dir ?? 0, keyOff: s.keyOff || 0, stand: s.stand, standDir: s.standDir ?? null, reach: s.reach || 0 })),
          dinge: R.items.map(it => ({ key: it.key, x: it.x, y: it.y, w: it.c ? it.c.width : 0, h: it.c ? it.c.height : 0 })) }; }, [r, zust[0][0]]);
      for (const [k, [z, lampe]] of zust.entries()) {
        const bilder = [];
        for (const t of r === 'kanzlei' && !lampe ? [0, .25, .5, .75, 1, 1.25, 1.5, 1.75] : [3]) bilder.push(await p.evaluate(([r, z, lampe, t]) => { G.setTime(z); G.dbg.enter(r, [5, 3, 0]); const R = G.dbg.room, [c, x] = G.cv(R.W, R.H); G.lanternAt = null; G.laternen = []; if (lampe !== null) for (const l of R.lights) l.on = lampe;
          for (let y = 0; y < R.H; y += 200) for (let X = 0; X < R.W; X += 400) { G.camTo(R, X + 200, y + 110, true); G.draw(R, [], t, 1); x.drawImage(G.sceneCanvas, X, y, 400, 200, X, y, 400, 200); } return stimmung(c).toDataURL(); }, [r, z, lampe, t]));
        bilder.forEach((u, i) => png(`${r}_${k}${i ? '_' + i : ''}`, u));
        await p.evaluate(z => G.dbg.room.exits.map(e => !!G.cond(e.if)), z).then(o => o.forEach((v, i) => d.aus[i].offen.push(v)));
        // Verschlossen ist im Rundgang nur, was auch im Spiel nie aufgeht, dazu die Falltür: je Tageszeit der Satz, der dann kommt
        await p.evaluate(([r, z]) => { const satz = v => { v = typeof v === 'function' ? v(G.S) : v; while (Array.isArray(v)) v = Array.isArray(v[0]) ? v[0] : v[1]; return v; }; return G.dbg.room.exits.map(e => !G.cond(e.if) && (e.to === r || [r, e.to].sort().join() === 'k_keller,s_kueche') ? satz(e.no) : null); }, [r, z]).then(o => o.forEach((v, i) => d.aus[i].hinweis.push(v)));
        d.zustand.push(await p.evaluate(z => { const R = G.dbg.room, P = G.player; R.npcs = []; const TM = G.TIMES[z], W = Math.ceil(R.d.W), D = Math.ceil(R.d.D), zu = new Uint8Array(W * D * 8), durch = new Uint8Array(W * D * 8), an = R.items.map(it => it.show === undefined || G.cond(it.show));
          const gross = R.items.filter((it, i) => an[i] && R.d.ext && it.c && it.c.height > 60 && it.c.width > 40).map(it => ({ it, a: it.c.getContext('2d').getImageData(0, 0, it.c.width, it.c.height).data }));
          for (let j = 0; j < D * 8; j++) for (let i = 0; i < W * 8; i++) { const x = (i + .5) / 8, z2 = (j + .5) / 8, n = ((j >> 3) * W + (i >> 3)) * 8 + (j & 7), bit = 128 >> (i & 7); if (G.dbg.hit(x, z2, P.r, P)) zu[n] |= bit;
            if (gross.length) { const X = R.sx(x), Y = R.sy(z2) - 26; if (gross.some(({ it, a }) => { if (it.key <= z2) return false; const u = Math.round(X - it.x), v = Math.round(Y - it.y); return u >= 0 && v >= 0 && u < it.c.width && v < it.c.height && a[(v * it.c.width + u) * 4 + 3] > 0; })) durch[n] |= bit; } }
          const amb = R.d.ext ? TM.amb : R.d.amb2 ? R.d.amb2[z] || R.d.amb2.hell || R.d.amb2 : TM.ambIn; return { zeit: z, amb: [...amb], zu: b64(zu), durch: gross.length ? b64(durch) : null, an: an.map(Number) }; }, z));
      }
      // Hollerers Laterne: nachts überall, im Keller immer. Je zwei Stellen ohne und mit Licht, daraus wird die Farbe des Scheins bestimmt
      if (r !== 'kanzlei') for (const [k, z] of ZEITEN.entries()) if (d.laterne || z === 'nacht') (await p.evaluate(([r, z]) => { G.setTime(z); G.dbg.enter(r, [5, 3, 0]); const R = G.dbg.room, P = G.player, aus = []; for (const f of [.33, .67]) { let b = null; for (let j = 1; j < R.d.D * 2; j++) for (let i = 1; i < R.d.W * 2; i++) { const x = i / 2, y = j / 2, q = Math.hypot(x - R.d.W * f, (y - R.d.D * .6) * 1.5); if ((!b || q < b[0]) && !G.dbg.hit(x, y, P.r, P)) b = [q, x, y]; }
          const X = Math.round(R.sx(b[1])), Y = Math.round(R.sy(b[2])) - 30; for (const an of [0, 1]) { G.lanternAt = an ? [b[1], b[2]] : null; G.laternen = []; G.camTo(R, X, Y, true); G.draw(R, [], 3, 1); const [c, x] = G.cv(300, 200); x.fillStyle = '#000'; x.fillRect(0, 0, 300, 200); x.drawImage(G.sceneCanvas, X - 150, Y - 100, 300, 200, 0, 0, 300, 200); aus.push(stimmung(c).toDataURL()); } } G.lanternAt = null; return aus; }, [r, z])).forEach((u, i) => png(`licht_${r}_${k}_${i}`, u));
      // Umrisse der Dinge, hinter denen man stehen kann, und die Mauer im Vordergrund
      const um = await p.evaluate(() => G.dbg.room.items.map(q => { if (!q.c || !q.c.width) return null; const [c, x] = G.cv(q.c.width, q.c.height); x.drawImage(q.c, 0, 0); return c.toDataURL(); })); um.forEach((u, i) => u && png(`${r}_d${i}`, u));
      const m = await p.evaluate(() => { const R = G.dbg.room; if (!R.wallFg) return null; const [c, x] = G.cv(R.W, R.H); x.drawImage(R.wallFg, 0, 0); return c.toDataURL(); }); if (m) png(`${r}_mauer`, m); d.mauer = !!m; aus[r] = d;
    }
    if (teil === 0) { // Hollerer mit und ohne Hut, in jedem Licht, das vorkommt
      start = await p.evaluate(() => ({ dorf: [...G.ROOMS.dorf.arrive.schloss], schloss: [...G.ROOMS.schloss.arrive.dorf] })); // Ankunft vom jeweils anderen Bereich her
    }
    await b.close();
  }));
  // Im Spiel führt die Handlung vom Zug zum Bahnhof und weiter ins Tal. Im Rundgang geht man selbst: durch die Tür des Wagens, die Straße hinunter, durch die Talpforte
  const tuer = (r, k, rect, to, spawn, stunden) => { const q = { rect, to, karte: false, spawn, nachts: null, stunden: stunden || 0, offen: ZEITEN.map(() => true), hinweis: ZEITEN.map(() => null) }; if (k === null) aus[r].aus.push(q); else { if (aus[r].aus[k].to || aus[r].aus[k].karte) throw new Error('Ausgang ' + r); aus[r].aus[k] = q; } };
  tuer('zug', 0, aus.zug.aus[0].rect, 'bahnhof', [14.2, 1.9, 0]); tuer('bahnhof', null, [13.7, 1, 1, .55], 'zug', [3, 3.2, 1]);
  tuer('bahnhof', null, [0, 5.4, .5, 3.3], 'talpforte', [22.4, 3.2, 3], 3); tuer('talpforte', 1, aus.talpforte.aus[1].rect, 'bahnhof', [1.3, 6.9, 2], 3);
  // Lichtstimmungen einsammeln und die Figur darin zeigen
  const licht = new Map(); for (const r of RAEUME) aus[r].zustand.forEach(z => { const k = z.zeit + ':' + z.amb; if (!licht.has(k)) licht.set(k, { nr: licht.size, zeit: z.zeit, amb: z.amb }); z.licht = licht.get(k).nr; });
  const b = await chromium.launch(), p = await b.newPage(); await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__ready);
  await p.evaluate(STIMMUNG); for (const q of licht.values()) for (const bar of [0, 1]) for (const sit of [0, 1]) fs.writeFileSync(path.join(B, `hollerer_${q.nr}_${bar}${sit}.png`), Buffer.from((await p.evaluate(([zeit, amb, bar, sit]) => { G.S.time = zeit; return stimmung(G.charSheet(bar ? Object.assign({}, G.CAST.player, { hat: undefined }) : G.CAST.player, { sit: !!sit }), amb).toDataURL(); }, [q.zeit, q.amb, bar, sit])).split(',')[1], 'base64'));
  await b.close(); fs.writeFileSync(path.join(Z, 'raeume.json'), JSON.stringify({ raeume: RAEUME.map(r => aus[r]), start, lichter: licht.size, zeiten: ZEITEN }));
  console.log(`Räume: ${RAEUME.length}, ${licht.size} Lichtstimmungen für die Figur`);
})();
