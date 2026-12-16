'use strict';
/* Wien und die Bahnfahrt: Kanzlei im Palais, Abteil zweiter Klasse mit vorbeiziehender Landschaft */
(() => {
  const { T, VH, ramp: R, rng } = G, A = G.ART, S = G.SPRITES, P = G.PROP, { mk, sprite, blk, woodBlk, shadow, gold, brass } = G.PX, { hash, fbm } = G.noise;
  const goldFrame = (p, w, h, k = 3) => p.rect(0, 0, w, h, (i, j) => { const e = Math.min(i, j, w - 1 - i, h - 1 - j); return p.rv(gold, e === 0 ? .2 : e === 1 ? .9 : e === k - 1 ? .25 : .6 + Math.sin((i + j) * .9) * .12, i, j); });

  /* ---------- Tapeten ---------- */
  A.PAPER.palais = { base: '#2e4a42', mot: '#b89a52', pat: 'damask' };
  // Abteil: Mahagonitäfelung, oben geprägtes Leder
  A.PAPER.coach = { base: '#5a2a22', mot: '#a87a3a', pat: 'none', cornice: '#c8a878', noBase: true, fn: (p, w, h, top) => {
    const mh = R('#6a3420', 8), le = R('#6a2a24', 7), y1 = top + 18;
    p.rect(0, top, w, y1 - top, (i, j) => { const u = (i % 12) - 6, v = ((j - top) % 12) - 6, m = Math.abs(u) + Math.abs(v); return p.rv(le, .45 + (m === 4 ? .18 : m === 5 ? -.12 : 0) + (m < 2 ? .1 : 0), i, j, .3); });
    p.rect(0, y1, w, 2, brass[4]); p.rect(0, y1 + 2, w, 1, brass[1]);
    A.wood(p, 0, y1 + 3, w, h - y1 - 3, mh, 11, true, .45);
    for (let x = 6; x < w - 20; x += 40) { const pw = Math.min(34, w - x - 6); p.rect(x, y1 + 8, pw, 1, mh[1]); p.rect(x, y1 + 8, 1, h - y1 - 16, mh[1]); p.rect(x, h - 9, pw, 1, mh[6]); p.rect(x + pw - 1, y1 + 8, 1, h - y1 - 16, mh[6]); p.rect(x + 3, y1 + 11, pw - 6, 1, R('#d8b070', 5)[3]); }
    p.rect(0, h - 4, w, 4, (i, j) => p.rv(mh, [.6, .3, .2, .15][j - h + 4], i, j));
  } };

  /* ---------- Böden ---------- */
  A.floor.carpet = (W, D) => { // Läufer im Abteil: dunkelrot mit kleinen Rauten
    const w = W * T, h = D * T, p = new G.Pix(w, h), r = R('#6a2228', 8), m = R('#b88a4a', 6);
    p.rect(0, 0, w, h, (i, j) => { const u = i % 10, v = j % 10, dia = Math.abs(u - 5) + Math.abs(v - 5); return dia === 2 ? m[2] : dia < 1 ? m[4] : p.rv(r, .45 + (hash(i, j, 3) - .5) * .12 + Math.sin(i * .9) * .02, i, j, .4); });
    p.noise(.05, 3); return p.canvas();
  };

  /* ---------- Wandschmuck ---------- */
  Object.assign(A.deco, {
    derricks() { // Ölgemälde: Bohrtürme bei Borysław unter schwerem Himmel
      const w = 58, h = 40; return G.pix(w, h, p => {
        goldFrame(p, w, h);
        p.rect(3, 3, w - 6, h - 6, (i, j) => p.rv(R('#7a6a62', 7), .65 - (j - 3) / 30 + Math.sin(i * .3 + j * .2) * .05, i, j, .8));
        for (let x = 3; x < w - 3; x++) { const y1 = 26 + Math.sin(x * .2) * 2; for (let y = y1 | 0; y < h - 3; y++) p.set(x, y, p.rv(R('#4a3a2a', 6), .45 - (y - y1) * .03, x, y)); }
        for (const [cx, s] of [[14, 1], [30, .8], [44, 1.1], [22, .6]]) { const top = 26 - 16 * s; p.line(cx - 4 * s, 27, cx, top, [40, 30, 26]); p.line(cx + 4 * s, 27, cx, top, [40, 30, 26]); for (let k = 1; k < 4; k++) p.line(cx - 4 * s * (1 - k / 4), 27 - 16 * s * k / 4, cx + 4 * s * (1 - k / 4), 27 - 16 * s * k / 4, [60, 44, 36]); }
        for (let k = 0; k < 12; k++) p.set(36 + k, 10 + Math.sin(k) * 1.5, [50, 44, 46]);
        p.rect(48, 22, 2, 5, [200, 120, 60]);
      });
    },
    routeMap() { // Streckenkarte der k.k. Staatsbahnen im schmalen Rahmen
      const w = 30, h = 22; return G.pix(w, h, p => {
        p.rect(0, 0, w, h, (i, j) => p.rv(R('#3a2218', 5), Math.min(i, j, w - 1 - i, h - 1 - j) === 0 ? .3 : .55, i, j));
        p.rect(2, 2, w - 4, h - 4, (i, j) => p.rv(R('#ece2c4', 5), .8, i, j));
        const pts = [[4, 6], [10, 8], [14, 12], [19, 13], [24, 17]]; for (let k = 1; k < pts.length; k++) p.line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], [40, 30, 40]);
        for (const [x, y] of pts) p.set(x, y, [180, 40, 40]); p.line(16, 4, 26, 10, [120, 150, 190]); p.set(24, 17, [200, 30, 30]); p.set(25, 17, [200, 30, 30]);
      });
    },
    sconce() { // Gaslampe mit Milchglas
      const w = 12, h = 22; return G.pix(w, h, p => { p.rect(4, 14, 4, 6, brass[3]); p.ell(6, 19, 3, 1.5, brass, { spec: 1 }); p.cap(6, 14, 6, 10, 1, 1, brass); p.ell(6, 7, 4.5, 5.5, R('#f4ecd4', 5), { spec: 1, clip: (x, y) => y > 2 }); p.ell(6, 2.5, 2.6, 1, brass); });
    },
    diploma() { // gerahmte Konzessionsurkunde
      const w = 26, h = 32; return G.pix(w, h, p => { p.rect(0, 0, w, h, (i, j) => p.rv(R('#2a1a14', 5), Math.min(i, j, w - 1 - i, h - 1 - j) < 2 ? .4 : .2, i, j)); p.rect(3, 3, w - 6, h - 6, (i, j) => p.rv(R('#ece0bc', 5), .8, i, j)); for (let y = 10; y < h - 8; y += 2) p.rect(6, y, w - 12 - (y % 3), 1, [120, 100, 90]); p.rect(8, 5, w - 16, 2, [60, 50, 60]); p.ell(w / 2, h - 7, 3, 3, R('#b83030', 5), { spec: .6 }); });
    },
  });

  /* ---------- Kanzlei ---------- */
  S.docs = () => sprite(26, 12, p => { // Testament, Tintenfass, Feder
    p.poly([[2, 5], [16, 4], [18, 10], [3, 11]], R('#f2ead4', 5), { v: .85 }); for (let y = 6; y < 10; y++) p.line(5, y, 15, y - .3, [140, 120, 110]); p.ell(15, 9, 1.6, 1.4, R('#b83030', 4), { spec: .6 });
    p.ell(22, 8, 3, 2.4, R('#2a2a40', 5), { spec: 1 }); p.rect(20, 4, 4, 3, R('#3a3a4a', 4)[3]); p.cap(23, 6, 25, 0, .5, .5, R('#ece6da', 4));
  }, 13);
  S.photo = () => sprite(14, 18, p => { // Fotografie im silbernen Rahmen, aufgestellt
    p.rect(1, 1, 12, 15, (i, j) => p.rv(R('#c8c8d0', 6), Math.min(i - 1, j - 1, 12 - i, 15 - j) < 1 ? .9 : .5, i, j));
    p.rect(3, 3, 8, 11, (i, j) => p.rv(R('#a88a64', 5), .55 - (j - 3) * .02, i, j)); p.ell(7, 6.5, 1.6, 2, R('#e8d4b4', 4), { v: .7 }); p.rect(5, 9, 4, 5, [70, 52, 40]); p.set(6, 6, [250, 250, 250]); p.set(8, 6, [250, 250, 250]);
    p.line(7, 16, 10, 17, [120, 120, 130]);
  }, 7);
  S.mapRoll = () => sprite(40, 18, p => { // aufgerollte Katastermappe mit Briefbeschwerern
    p.poly([[3, 4], [36, 3], [38, 14], [2, 15]], R('#e4d4aa', 6), { v: .8 }); p.ell(3, 9, 2, 6, R('#d8c494', 5), { v: .7 }); p.ell(37, 8.5, 2, 6, R('#d8c494', 5), { v: .7 });
    const g = rng(4); for (let k = 0; k < 9; k++) p.line(6 + g() * 28, 5 + g() * 8, 6 + g() * 28, 5 + g() * 8, [150, 130, 110]);
    for (let k = 0; k < 14; k++) p.set(8 + g() * 24, 5 + g() * 8, [120, 160, 110]); p.line(18, 4, 24, 14, [110, 150, 190]);
    p.ell(10, 13, 2, 1.4, brass, { spec: 1 }); p.ell(31, 5, 2, 1.4, brass, { spec: 1 });
  }, 20);
  S.cigar = () => sprite(14, 8, p => { p.ell(7, 5, 6, 2.4, R('#c8c0b4', 5), { v: .7 }); p.ell(7, 5, 4, 1.4, R('#5a5050', 4), { v: .3 }); p.cap(5, 4, 11, 3, .8, .8, R('#7a4a2a', 5)); p.set(11, 3, [230, 120, 50]); });

  /* ---------- Abteil ---------- */
  // Polsterbank an der Seitenwand: Sitz, hohe Rückenlehne, Armlehnen an beiden Enden
  P.trainBench = o => {
    const w = o.w * T, d = o.d * T, h = 30, sh = 11, bw = 8, pl = R(o.c || '#56643e', 8), wd = R('#5a2e1c', 7);
    const r = mk(w, d + h, (p, X, Y) => {
      shadow(p, X, Y + h + d - 10, w, 12, 70);
      blk(p, X, Y, bw, d, h, pl, { top: .62, front: .42, tf: (i, j) => ((j % 9) === 4 && i % 4 === 2 ? -.25 : 0) });
      blk(p, X + bw, Y + h - sh, w - bw, d, sh, pl, { top: .76, front: .4, tf: (i, j) => (((i + (j / 8 | 0) * 4) % 8 === 0 && j % 8 === 4) ? -.28 : 0) + Math.sin(j * .4) * .02 });
      p.rect(X + bw, Y + h - sh, 1, d, pl[2]); // Fuge zwischen Lehne und Sitz
      for (const az of [0, d - 6]) blk(p, X + bw, Y + h - sh - 8 + az, w - bw, 6, 8, wd, { top: .7, front: .45 });
      p.rect(X, Y, bw, 2, wd[5]); // Holzkante oben
    });
    if (o.side === 'e') r.c = G.flipX(r.c);
    return r;
  };
  P.foldTable = o => {
    const w = o.w * T, d = o.d * T, h = Math.round(.75 * VH), wd = R('#6a3420', 8);
    return mk(w, d + h, (p, X, Y) => {
      shadow(p, X + 2, Y + d + h - 8, w - 4, 8, 60);
      p.poly([[X + w / 2 - 2, Y + d], [X + w / 2 + 2, Y + d], [X + w / 2 + 6, Y + d + h], [X + w / 2 - 6, Y + d + h]], R('#3a3a40', 5), { v: .4 });
      woodBlk(p, X, Y, w, d, 3, '#6a3420', 4);
      p.ell(X + 8, Y + d / 2, 3, 2, R('#dce8ec', 4), { spec: 1, v: .8 }); p.rect(X + 7, Y + d / 2 - 6, 3, 5, R('#cfe0e8', 4)[4], 160); // Glas
      p.poly([[X + 14, Y + 2], [X + w - 3, Y + 1], [X + w - 2, Y + d - 2], [X + 15, Y + d - 1]], R('#e8e0c8', 5), { v: .8 }); for (let y = Y + 3; y < Y + d - 2; y += 2) p.line(X + 17, y, X + w - 5, y, [150, 140, 130]); // Zeitung
    });
  };
  // Abteilfenster mit Ledergurt; dahinter zieht die Landschaft vorbei (Vorkarpaten im Frühherbst)
  P.trainWindow = o => {
    const w = o.w * T, h = 44, gx = 6, gy = 5, gw = w - 12, gh = h - 13, mh = R('#5a2a1a', 7);
    const r = mk(w, h, (p, X, Y) => {
      p.rect(X, Y, w, h, (i, j) => { const ii = i - X, jj = j - Y; if (ii >= gx && ii < gx + gw && jj >= gy && jj < gy + gh) return null; return p.rv(mh, .55 + (Math.min(ii, jj, w - 1 - ii, h - 1 - jj) < 2 ? .15 : 0) - (jj > gy + gh ? .15 : 0), i, j); });
      p.rect(X + gx - 1, Y + gy - 1, gw + 2, 1, brass[5]); p.rect(X + gx - 1, Y + gy + gh, gw + 2, 1, brass[2]);
      p.rect(X + 2, Y + h - 6, w - 4, 2, brass[4]); // Handlauf
      p.rect(X + w / 2 - 2 | 0, Y + gy + gh - 2, 4, 9, R('#3a2218', 5)[3]); // Fenstergurt
      for (let k = 0; k < 7; k++) p.set(X + gx + 4 + k, Y + gy + 2 + k, [255, 255, 255], 46); // Spiegelung
      for (let k = 0; k < 4; k++) p.set(X + gx + 10 + k, Y + gy + 2 + k, [255, 255, 255], 34);
    }, 2);
    r.oy = 2 - Math.round(.85 * VH);
    const o2 = { gx: 2 + gx, gy: 2 + gy, gw, gh };
    // Ebenen: Himmel, ferne Berge, Waldhügel mit Bohrtürmen, Wiesen mit Bäumen, Telegrafenmasten
    r.under = (ctx, t, x, y) => {
      const x0 = x + o2.gx, y0 = y + o2.gy, W = o2.gw, H = o2.gh;
      const tm = G.TIMES[G.S.time] || G.TIMES.mittag, warm = G.S.time === 'nachmittag' || G.S.time === 'abend';
      for (let j = 0; j < H; j++) { const u = j / H; ctx.fillStyle = warm ? `rgb(${236 - u * 10 | 0},${206 + u * 14 | 0},${170 + u * 20 | 0})` : `rgb(${168 + u * 60 | 0},${196 + u * 34 | 0},${222 + u * 10 | 0})`; ctx.fillRect(x0, y0 + j, W, 1); }
      for (let i = 0; i < W; i++) {
        const far = t * 2 + i, mid = t * 9 + i, near = t * 34 + i;
        const hf = H * .46 - fbm(far / 30, 0, 2) * 12; ctx.fillStyle = '#8a94b0'; ctx.fillRect(x0 + i, y0 + hf, 1, H - hf);
        const hm = H * .6 - fbm(mid / 18, 0, 5) * 10; ctx.fillStyle = (Math.floor(mid / 7) % 5 === 0) ? '#a8603a' : '#4e6a40'; ctx.fillRect(x0 + i, y0 + hm, 1, H - hm);
        if (hash(Math.floor(mid / 3), 1, 4) < .25) { ctx.fillStyle = '#3a5236'; ctx.fillRect(x0 + i, y0 + hm - 1, 1, 2); }
        const hn = H * .78 - fbm(near / 26, 3, 9) * 3; ctx.fillStyle = (Math.floor(near / 40) % 3 === 1) ? '#b09848' : '#7a9440'; ctx.fillRect(x0 + i, y0 + hn, 1, H - hn);
        // Bohrturm auf dem Hügelrücken, alle paar hundert Pixel
        const dm = ((mid % 260) + 260) % 260; if (dm < 9) { const dh = 10 - Math.abs(dm - 4.5) * 2; ctx.fillStyle = '#3a2a26'; ctx.fillRect(x0 + i, y0 + hm - dh, 1, dh); }
        // Baumkronen nah: Buche rostrot, Birke gelb
        const dn = ((near % 150) + 150) % 150; if (dn < 14) { const k = Math.floor(near / 150) % 2, ch = 7 - Math.abs(dn - 7) * .7; ctx.fillStyle = k ? '#d8a840' : '#b8602e'; ctx.fillRect(x0 + i, y0 + hn - 3 - ch, 1, ch + 1); ctx.fillStyle = '#5a4a3a'; if (dn === 7) ctx.fillRect(x0 + i, y0 + hn - 3, 1, 4); }
      }
      // Telegrafenmasten und Drähte
      const sp = 110, off = ((t * 70) % sp + sp) % sp;
      ctx.fillStyle = '#3a2e2a'; for (let px = -off; px < W + sp; px += sp) { if (px >= 0 && px < W) ctx.fillRect(x0 + px | 0, y0 + 3, 2, H - 3); }
      ctx.fillStyle = 'rgba(40,34,40,.7)'; for (let i = 0; i < W; i++) { const ph = ((i + off) % sp) / sp, sag = Math.sin(ph * Math.PI) * 3; ctx.fillRect(x0 + i, y0 + 5 + sag | 0, 1, 1); ctx.fillRect(x0 + i, y0 + 8 + sag | 0, 1, 1); }
      // Dampffetzen der Lok
      for (let k = 0; k < 4; k++) { const ph = (t * .5 + k / 4) % 1, px = W - ph * (W + 20); ctx.fillStyle = `rgba(250,248,244,${.5 * (1 - ph)})`; ctx.fillRect(x0 + Math.max(0, px) | 0, y0 + 2 + k, Math.min(10, W - Math.max(0, px)), 3); }
    };
    return r;
  };
  S.suitcase = () => sprite(26, 20, p => { const le = R('#7a4a2a', 8); blk(p, 1, 4, 24, 5, 10, le); p.rect(1, 11, 24, 1, le[2]); for (const x of [6, 19]) p.rect(x, 4, 2, 15, R('#4a2a18', 5)[2]); p.rect(11, 1, 4, 4, brass[4]); p.rect(12, 2, 2, 1, [40, 30, 20]); p.rect(2, 13, 6, 3, R('#ece2c8', 4)[3]); }, 13);
  S.hat = () => sprite(16, 10, p => { const h = R('#1a1618', 6); p.ell(8, 7, 7, 2, h, { v: .6 }); p.ell(8, 4.5, 4.4, 3.4, h, { spec: .8, clip: (x, y) => y < 7 }); });
})();
