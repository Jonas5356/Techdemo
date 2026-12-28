'use strict';
/* Möbel und Requisiten in 3/4-Sicht. Jede Funktion liefert {c, ox, oy}:
   Zeichenposition = (x*T - ox, Bodenlinie der Vorderkante - c.height + oy). */
(() => {
  const { T, VH, ramp: R, rng, ART: A } = G;
  const P = G.PROP = {}, gold = R('#d0a040', 7), brass = R('#c89a3a', 7);
  const mk = (w, h, fn, pad = 2, top = 0) => { const p = new G.Pix(w + pad * 2, h + pad * 2 + top); fn(p, pad, pad + top); p.inner(.88).outline(.3); return { c: p.canvas(), ox: pad, oy: pad }; };
  const sprite = (w, h, fn, ox) => { const p = new G.Pix(w, h); fn(p); p.inner(.88).outline(.3); return { c: p.canvas(), ox: ox ?? w / 2, oy: 2, center: true }; };
  // Block in 3/4-Sicht: Deckfläche td, Front fh
  const blk = (p, x, y, w, td, fh, r, o = {}) => {
    p.pid++;
    for (let j = 0; j < td; j++) for (let i = 0; i < w; i++) p.set(x + i, y + j, p.rv(r, (o.top ?? .74) + (o.tf ? o.tf(i, j) : 0) + (j === 0 ? .1 : 0) - (i === w - 1 ? .08 : 0), x + i, y + j, o.d ?? .35));
    p.pid++;
    for (let j = 0; j < fh; j++) for (let i = 0; i < w; i++) p.set(x + i, y + td + j, p.rv(r, (o.front ?? .46) + (o.ff ? o.ff(i, j) : 0) - j / Math.max(1, fh) * (o.fall ?? .1) + (j === 0 ? .14 : 0) - (i === w - 1 ? .1 : 0) + (i === 0 ? .05 : 0), x + i, y + td + j, o.d ?? .35));
  };
  const woodBlk = (p, x, y, w, td, fh, base, seed = 1, o = {}) => { const r = R(base, 8); blk(p, x, y, w, td, fh, r, Object.assign({ tf: (i, j) => Math.sin(j * 1.3 + Math.sin(i * .15 + seed) * 2) * .05, ff: (i, j) => Math.sin(i * 1.1 + Math.sin(j * .2 + seed) * 2) * .04 }, o)); };
  const shadow = (p, x, y, w, h, a = 90) => p.ell(x + w / 2, y + h / 2, w / 2, h / 2, [[20, 12, 10], [20, 12, 10]], { v: 0, alpha: a });
  // Feuer: eng stehende Zungen, je Spalte eine Höhe, außen rot, innen gelb; dazu ein paar Funken
  const flammen = (c, t, x, y, w, h) => {
    const q = Math.floor(t * 12) / 12; for (const [f, col, br] of [[1, '#c2452a', 1], [.7, '#f08a38', .84], [.4, '#ffdc80', .6]]) { c.fillStyle = col; for (let i = 0; i < w; i++) { const u = (i + .5) / w * 2 - 1; if (Math.abs(u) > br) continue; const e = Math.pow(1 - (u / br) ** 2, .55), z = .6 + .22 * Math.sin(q * 9 + i * .85) + .16 * Math.sin(q * 14.3 - i * 1.6) + .12 * Math.sin(q * 5.1 + i * .3), H = Math.max(1, Math.round(h * f * e * z)); c.fillRect(Math.round(x + i), Math.round(y - H), 1, H); } }
    for (let k = 0; k < 3; k++) { const n = t * .8 + k / 3, ph = n % 1; if (ph > .7) continue; c.fillStyle = ph < .35 ? '#ffd070' : '#d86a34'; c.fillRect(Math.round(x + w / 2 + Math.sin(k * 5 + Math.floor(n) * 2.4) * w * .3 + Math.sin(ph * 9) * 1.5), Math.round(y - h * (.6 + ph)), 1, 1); }
  };
  // Bildfolge: make(k) zeichnet ein Bild, folge nennt die Reihenfolge. wurf: der Schlagschatten kommt aus dem Szenen-Guss
  const folge = (make, f, idle, o = {}) => { const b = new Map(), B = k => { if (!b.has(k)) b.set(k, make(k)); return b.get(k); }, r = { ...B(f[0]) }; b.set(f[0], r); r.frames = f.map(B); r.idle = idle; r.wurf = true; return Object.assign(r, o); };
  G.PX = { mk, sprite, blk, woodBlk, shadow, gold, brass, flammen, folge };

  P.table = o => {
    const w = o.w * T, d = o.d * T, h = Math.round(.78 * VH);
    return mk(w, d + h, (p, X, Y) => {
      shadow(p, X + 2, Y + d + h - 10, w - 4, 12, 70);
      const wr = R(o.wood || '#6a3e22', 8);
      for (const lx of [X + 2, X + w - 5]) { p.rect(lx, Y + d + 3, 3, h - 3, (i, j) => p.rv(wr, .4 + (i === lx ? .15 : 0), i, j)); }
      for (const lx of [X + 4, X + w - 7]) p.rect(lx, Y + 6, 3, d + h - 8, (i, j) => p.rv(wr, .25, i, j));
      if (o.cloth) {
        const cr = R('#e8e2d2', 7); blk(p, X - 1, Y, w + 2, d, 0, cr, { top: .78, tf: (i, j) => Math.sin(i * .5) * .02 });
        p.rect(X - 2, Y + d, w + 4, 11, (i, j) => p.rv(cr, .6 + Math.sin((i - X) * .7) * .1 - (j - Y - d) * .02, i, j));
        for (let i = X - 2; i < X + w + 2; i += 3) { p.set(i, Y + d + 11, cr[4]); p.set(i + 1, Y + d + 11, cr[4]); p.set(i, Y + d + 12, cr[3]); }
      } else woodBlk(p, X, Y, w, d, 4, o.wood || '#6a3e22', o.w);
    });
  };
  P.chair = o => {
    const w = 14, sd = 12, sh = Math.round(.45 * VH), bh = 16, wr = R(o.wood || '#5a3420', 8), fab = R(o.c || '#7a2a2a', 7), b = o.back || 'n';
    return mk(w + 6, sd + sh + bh, (p, X, Y) => {
      const x = X + 3, y = Y + bh;
      shadow(p, x, y + sd + sh - 6, w, 8, 70);
      if (b === 'n') { p.rect(x + 1, y - bh, 2, bh + 2, wr[3]); p.rect(x + w - 3, y - bh, 2, bh + 2, wr[3]); blk(p, x, y - bh, w, 2, 4, wr); p.rect(x + 3, y - bh + 6, w - 6, 8, (i, j) => p.rv(fab, .5, i, j)); }
      for (const lx of [x + 1, x + w - 3]) p.rect(lx, y + sd, 2, sh, wr[2]);
      blk(p, x, y, w, sd, 3, fab, { tf: (i, j) => -Math.hypot(i - w / 2, j - sd / 2) * .02 });
      if (b === 'w' || b === 'e') { const bx = b === 'w' ? x - 1 : x + w - 3; blk(p, bx, y - bh + 2, 4, sd, bh - 2, wr); }
      if (b === 's') { blk(p, x, y + sd - 3 - bh, w, 3, bh, wr); p.rect(x + 3, y + sd - bh + 2, w - 6, 7, (i, j) => p.rv(fab, .45, i, j)); }
    });
  };
  P.sofa = o => {
    const r = o.r || 0, c = R(o.c || '#8a2e2e', 8), wr = R('#3a2214', 7);
    const tuft = (i, j) => ((i + (j / 5 | 0) * 3) % 6 === 0 && j % 5 === 2) ? -.25 : 0;
    if (r === 0 || r === 180) {
      const w = o.w * T, d = o.d * T, sh = 10, bh = 18;
      return mk(w, d + sh + bh, (p, X, Y) => {
        const y = Y + bh; shadow(p, X, y + d + sh - 6, w, 9, 80);
        if (r === 0) blk(p, X + 2, y - bh, w - 4, 6, bh, c, { ff: tuft, front: .42 });
        blk(p, X, y + 2, w, d - 2, sh, c, { tf: (i, j) => Math.sin(i / (w / Math.max(1, Math.round(w / 24))) * Math.PI) * .05, ff: (i, j) => j > sh - 3 ? -.15 : 0 });
        for (const ax of [X - 1, X + w - 6]) blk(p, ax, y - 2, 7, d + 2, sh + 4, c, { top: .64 });
        if (r === 180) blk(p, X + 2, y + d - 8 - bh + 10, w - 4, 6, bh, c, { ff: tuft, front: .38 });
        for (const fx of [X + 2, X + w - 4]) p.rect(fx, y + d + sh, 2, 3, wr[2]);
      });
    }
    const w = o.d * T, d = o.w * T, sh = 10, bh = 18; // seitlich: Rückenlehne links (r=90) oder rechts (r=-90)
    return mk(w, d + sh + 4, (p, X, Y) => {
      const y = Y + 4; shadow(p, X, y + d + sh - 6, w, 9, 80);
      const bx = r === 90 ? X : X + w - 7;
      blk(p, X, y + 2, w, d - 2, sh, c);
      blk(p, X + 1, y - 3, w - 2, 5, sh + 3, c, { top: .64 }); blk(p, X + 1, y + d - 5, w - 2, 5, sh + 3, c, { top: .66 });
      blk(p, bx, y - 6, 7, d + 4, sh + 2, c, { top: .58, ff: tuft });
      for (const fx of [X + 1, X + w - 3]) p.rect(fx, y + d + sh, 2, 3, wr[2]);
    });
  };
  P.piano = o => {
    const w = 1.7 * T | 0, d = 14, h = Math.round(1.38 * VH), bw = 22, ex = 18;
    return mk(w, d + h + ex, (p, X, Y) => {
      const y = Y; shadow(p, X, y + d + h - 6, w, 10, 80);
      const wr = R('#2e1a12', 9);
      blk(p, X, y, w, d, h, wr, { front: .38, ff: (i, j) => (j > 3 && j < 18 && i > 3 && i < w - 4 && (i === 4 || i === w - 5 || j === 4 || j === 17)) ? .18 : Math.sin(i * .4 + j * .1) * .02, d: .2 });
      p.rect(X + w / 2 - 6, y + d + 8, 12, 1, gold[5]);
      const ky = y + d + h - 15; p.rect(X - 1, ky - 3, w + 2, 3, (i, j) => p.rv(wr, .6 - (j - ky + 3) * .1, i, j));
      p.rect(X + 1, ky, w - 2, 5, (i, j) => (j === ky + 4) ? [150, 140, 120] : ((i - X) % 3 === 2 ? [176, 168, 150] : [242, 236, 220]));
      for (let i = X + 3; i < X + w - 3; i += 3.4) if ((Math.round((i - X) / 3.4)) % 7 % 3 !== 2) p.rect(Math.round(i), ky, 2, 3, [26, 20, 18]);
      p.rect(X, ky + 5, w, 2, wr[2]);
      for (const lx of [X + 2, X + w - 5]) p.rect(lx, ky + 7, 3, 8, wr[3]);
      // Notenpult und Leuchter
      p.rect(X + w / 2 - 9 | 0, y + d + 2, 18, 9, (i, j) => p.rv(R('#efe6cc', 5), .8 - ((i + j) % 4 === 0 ? .2 : 0), i, j));
      for (const cx of [X + 5, X + w - 7]) { p.rect(cx, y - 2, 2, 4, brass[4]); p.rect(cx, y - 9, 2, 7, [246, 238, 220]); p.set(cx, y - 10, [255, 210, 120]); p.set(cx + 1, y - 11, [255, 240, 180]); }
      // Bank
      woodBlk(p, X + w / 2 - bw / 2, y + d + h + ex - 13, bw, 8, 7, '#2e1a12');
    }, 2, 12);
  };
  P.ofen = o => {
    const w = o.w * T, d = o.d * T, h = Math.round(2.95 * VH), tr = R('#3f7a5e', 9), cr = R('#ece2c8', 7);
    return mk(w, d + h, (p, X, Y) => {
      shadow(p, X - 2, Y + d + h - 8, w + 4, 12, 90);
      const tile = (x0, y0, w0, h0) => { for (let ty = 0; ty < h0; ty += 8) for (let tx = 0; tx < w0; tx += 8) p.rect(x0 + tx, y0 + ty, Math.min(8, w0 - tx), Math.min(8, h0 - ty), (i, j) => { const u = i - x0 - tx, v = j - y0 - ty, q = Math.hypot(u - 2.5, v - 2.5); return p.rv(tr, .45 + (u === 0 || v === 0 ? .12 : 0) - (u === 7 || v === 7 ? .2 : 0) + Math.max(0, .5 - q / 3) * .6 - (x0 + tx - X) / w * .1, i, j, .2); }); };
      blk(p, X, Y + d + h - 10, w, 0, 10, R('#3a3430', 6));
      const bw = w - 6, bx = X + 3, top1 = Y + 22; blk(p, bx, top1, bw, d - 6, 0, tr, { top: .6 });
      tile(bx, top1 + d - 6, bw, h - 32 - (d - 6) + 22 - 22);
      blk(p, X, top1 - 4, w, 4, 3, cr); blk(p, bx + 4, Y + 6, bw - 8, d - 12, 0, tr, { top: .62 });
      tile(bx + 4, Y + 6 + d - 12, bw - 8, top1 - 4 - (Y + 6 + d - 12));
      blk(p, bx + 2, Y + 2, bw - 4, 4, 3, cr);
      const dy = Y + d + h - 34; p.rect(X + w / 2 - 6, dy, 12, 11, (i, j) => p.rv(brass, .55 + (i === X + w / 2 - 6 || j === dy ? .25 : 0), i, j)); p.rect(X + w / 2 - 4, dy + 2, 8, 7, (i, j) => p.rv(R('#2a201a', 5), .3, i, j)); p.set(X + w / 2 + 3, dy + 5, [255, 230, 150]);
    });
  };
  P.clock = o => {
    const w = 15, d = 10, h = Math.round(2.35 * VH), wr = R('#5a3018', 8);
    const r = mk(w, d + h + 4, (p, X, Y) => {
      shadow(p, X - 1, Y + d + h - 2, w + 2, 8, 80);
      blk(p, X - 1, Y, w + 2, 3, 3, wr, { top: .7 }); p.rect(X + 3, Y - 3, w - 6, 3, (i, j) => p.rv(wr, .7, i, j));
      woodBlk(p, X, Y + 6, w, d - 4, h - 2, '#5a3018', 3);
      p.ell(X + w / 2, Y + d + 9, 5.5, 5.5, gold, { spec: 1 }); p.ell(X + w / 2, Y + d + 9, 4.4, 4.4, R('#f4ecd6', 5), { flat: true });
      for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; p.set(X + w / 2 - .5 + Math.cos(a) * 3.6, Y + d + 8.5 + Math.sin(a) * 3.6, [60, 40, 30]); }
      p.line(X + w / 2, Y + d + 9, X + w / 2, Y + d + 6, [30, 20, 16]); p.line(X + w / 2, Y + d + 9, X + w / 2 + 2, Y + d + 10, [30, 20, 16]);
      p.rect(X + 3, Y + d + 17, w - 6, 26, (i, j) => p.rv(R('#2a1a14', 5), .25 + ((i - j) % 11 === 0 ? .35 : 0), i, j));
      blk(p, X - 1, Y + d + h - 2, w + 2, 0, 4, wr);
    }, 2, 4);
    r.pend = { x: 2 + w / 2, y: 2 + 4 + d + 18, len: 20 }; return r;
  };
  P.shelf = o => {
    const rot = o.r === -90 || o.r === 90, w = (rot ? o.d : o.w) * T, d = (rot ? o.w : o.d) * T, h = Math.round((o.h || 2.4) * VH), wr = R('#4a2c1a', 8), g = rng(o.w * 13 + 1);
    return mk(w, d + h + 4, (p, X, Y) => {
      shadow(p, X - 2, Y + d + h - 4, w + 4, 8, 90);
      woodBlk(p, X - 1, Y, w + 2, d + 4, 4, '#4a2c1a', 2, { top: .62 });
      if (!rot) {
        p.rect(X, Y + d + 8, w, h - 4, (i, j) => p.rv(wr, .18, i, j));
        for (let sy = Y + d + 9; sy < Y + d + h - 10; sy += 16) {
          let x = X + 3; while (x < X + w - 4) {
            const bw = 2 + (g() * 3 | 0), bh = 10 + (g() * 4 | 0); if (x + bw > X + w - 3) break; if (g() < .06) { x += 4; continue; }
            const br = R(['#6a2a22', '#2a4a3a', '#7a5a2a', '#2e3a5a', '#5a2a4a', '#8a7a5a', '#3a3a32'][g() * 7 | 0], 6);
            const lean = g() < .07 ? 1 : 0; p.rect(x, sy + 14 - bh, bw, bh, (i, j) => p.rv(br, .45 + (i === x ? .2 : 0) - (i === x + bw - 1 ? .15 : 0), i, j));
            if (bh > 11) { p.rect(x, sy + 16 - bh, bw, 1, gold[5]); p.rect(x, sy + 11 - (bh > 12), bw, 1, gold[4]); }
            x += bw + lean;
          }
          p.rect(X, sy + 14, w, 2, (i, j) => p.rv(wr, j === sy + 14 ? .7 : .35, i, j));
        }
        p.rect(X, Y + d + 4, 3, h, (i, j) => p.rv(wr, .55, i, j)); p.rect(X + w - 3, Y + d + 4, 3, h, (i, j) => p.rv(wr, .35, i, j));
        woodBlk(p, X, Y + d + h - 6, w, 0, 10, '#4a2c1a', 5);
      } else {
        woodBlk(p, X, Y + d + 4, w, 0, h, '#4a2c1a', 7, { front: .35 });
        for (let sy = Y + 4; sy < Y + d; sy += 4) p.rect(X + (o.r === -90 ? 1 : w - 4), sy, 3, 3, R(['#6a2a22', '#2a4a3a', '#7a5a2a', '#2e3a5a'][g() * 4 | 0], 5)[3]);
      }
    });
  };
  P.desk = o => {
    const w = o.w * T, d = o.d * T, h = Math.round(.8 * VH), wr = R('#5a3420', 8), le = R('#2e5a3c', 7);
    return mk(w, d + h + 8, (p, X, Y) => {
      const y = Y + 8; shadow(p, X - 2, y + d + h - 8, w + 4, 12, 90);
      woodBlk(p, X, y, w, d, h, '#5a3420', 4);
      p.rect(X + 3, y + 3, w - 6, d - 6, (i, j) => p.rv(le, .5 + Math.sin(i * .2) * .02 + (i === X + 3 || j === y + 3 ? .15 : 0), i, j));
      // Papiere, Brief, Tintenfass, Feder, Zigarrenkiste
      const pa = R('#f0e8d4', 5); p.poly([[X + 10, y + 6], [X + 24, y + 5], [X + 25, y + 19], [X + 11, y + 20]], pa, { v: .8 }); for (let k = 0; k < 5; k++) p.line(X + 13, y + 9 + k * 2, X + 22, y + 8 + k * 2, pa[1]);
      p.poly([[X + 27, y + 8], [X + 37, y + 7], [X + 38, y + 17], [X + 28, y + 18]], R('#e4d4b0', 5), { v: .75 }); p.ell(X + 33, y + 15, 1.6, 1.4, R('#b03028', 4));
      p.ell(X + w - 14, y + 9, 3, 2.4, R('#1a1a2a', 5), { spec: 1.2 }); p.line(X + w - 13, y + 8, X + w - 9, y + 2, [246, 240, 228]);
      woodBlk(p, X + w - 22 + 10, y + d - 12, 10, 6, 3, '#8a4a28');
      for (let k = 0; k < 3; k++) { const dx = X + 4 + k * (w - 8) / 3; p.rect(Math.round(dx), y + d + 3, Math.round((w - 8) / 3 - 2), h - 6, (i, j) => p.rv(wr, .4 + (j === y + d + 3 ? .15 : 0), i, j)); p.rect(Math.round(dx + (w - 8) / 6 - 3), y + d + h / 2, 4, 1, brass[5]); }
    });
  };
  // Globus mit 12 Drehbildern
  P.globe = o => {
    const frames = [], sea = R('#6a8aa4', 7), land = R('#c8b07a', 6);
    for (let f = 0; f < 12; f++) frames.push(mk(16, 36, (p, X, Y) => {
      shadow(p, X, Y + 30, 16, 6, 80); const wr = R('#5a3420', 7);
      p.ell(X + 8, Y + 33, 6, 2, wr); p.rect(X + 7, Y + 18, 2, 14, wr[3]);
      const cx = X + 8, cy = Y + 11, rr = 7.5;
      p.ell(cx, cy, rr, rr, sea, { spec: .6 });
      for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const q = (i * i + j * j) / (rr * rr); if (q > .92) continue; const lon = Math.asin(i / rr / Math.sqrt(Math.max(.01, 1 - (j / rr) ** 2))) + f / 12 * Math.PI * 2, lat = j / rr; const v = Math.sin(lon * 2 + lat * 3) + Math.sin(lon * 3.7 - lat * 5 + 1) * .7 + Math.cos(lat * 4); if (v > .8) p.set(cx + i, cy + j, p.rv(land, .75 - i / 20 + j / 25, cx + i, cy + j)); }
      p.ell(cx, cy, rr + 1.5, rr + 1.5, brass, { clip: (x, y) => Math.abs(x - cx - .5) < 1.2, spec: 1 });
    }));
    return Object.assign({}, frames[0], { frames });
  };
  P.herd = o => {
    const w = o.w * T, d = o.d * T, h = Math.round(.9 * VH), cr = R('#e8e0cc', 7), ir = R('#2c2826', 7), hood = Math.round((o.H || 3.2) * VH) - h;
    const pl = R('#f2e8d2', 7), cu = R('#d08040', 8);
    const r = mk(w, d + h + hood, (p, X, Y) => {
      const y = Y + hood; shadow(p, X - 2, y + d + h - 8, w + 4, 12, 90);
      blk(p, X, y, w, d, h, cr, { ff: (i, j) => ((i % 8 === 0) || (j % 7 === 0)) ? -.12 : 0, front: .6 });
      p.rect(X + 1, y + 1, w - 2, d - 2, (i, j) => p.rv(ir, .45 + (((i - X) % 14 < 1) ? .15 : 0) + Math.sin(i * .5) * .03, i, j));
      for (const cx of [X + 10, X + 26]) { p.ell(cx, y + d / 2, 5, 3.4, ir, { v: .25 }); p.ell(cx, y + d / 2, 3, 2, ir, { v: .55 }); }
      const fx = X + 6, fy = y + d + 4; p.rect(fx, fy, 14, 9, (i, j) => p.rv(ir, .3, i, j)); p.rect(fx + 2, fy + 2, 10, 5, (i, j) => [[255, 200, 90], [255, 140, 40], [200, 70, 20]][(j - fy - 2 + (i % 3 === 0)) > 2 ? 2 : (j - fy - 2 + (i % 2)) > 1 ? 1 : 0]);
      p.rect(X + w - 22, fy, 16, 11, (i, j) => p.rv(ir, .35 + (j === fy ? .2 : 0), i, j)); p.rect(X + w - 16, fy + 4, 5, 1, brass[5]);
      p.rect(X + 2, y + d + h - 3, w - 4, 2, brass[3]);
      // Töpfe
      p.ell(X + 26, y + d / 2 - 4, 6, 6, cu, { spec: 1.2, clip: (i, j) => j > y + d / 2 - 8 }); p.ell(X + 26, y + d / 2 - 8, 6, 2, cu, { v: .3 });
      p.ell(X + 10, y + d / 2 - 3, 5, 4.5, R('#3a3634', 6), { spec: .8 }); p.ell(X + 10, y + d / 2 - 7, 5, 1.6, R('#3a3634', 6), { v: .7 });
      // Rauchfang: Abzugsrohr bis zur Decke, schräge Haube, Kupferleiste mit Kellen
      const yb = y - 8, yt = y - 36;
      p.rect(Math.round(X + w * .3), Y, Math.round(w * .4), yt - Y + 2, (i, j) => { const u = (i - X - w * .3) / (w * .4) * 2 - 1; return p.rv(pl, p.lit(u * .9, 0, Math.sqrt(1 - u * u * .8)) - .05, i, j); });
      p.rect(Math.round(X + w * .28), yt - 3, Math.round(w * .44), 3, pl[5]);
      p.poly([[X - 5, yb], [X + w + 5, yb], [X + w * .74, yt], [X + w * .26, yt]], pl, { sh: (x, yy, u, t) => .5 + t * .28 - Math.abs(u) * .12, rim: .12 });
      // Volkskunst-Blumenranke
      for (let x = X; x < X + w; x += 7) { const yy = yb - 6; p.ell(x + 2, yy, 2, 1.6, R(['#d83a3a', '#3a66c0', '#f0b030'][((x - X) / 7 | 0) % 3], 5), { spec: .4 }); p.set(x + 5, yy + 1, [70, 130, 60]); p.set(x + 6, yy, [70, 130, 60]); }
      p.rect(X - 6, yb, w + 12, 3, (i, j) => p.rv(cu, [.9, .6, .35][j - yb], i, j));
      for (const [kx, len, kind] of [[8, 10, 0], [17, 13, 1], [w - 14, 9, 2], [w - 6, 12, 0]]) {
        const hx = X + kx; p.line(hx, yb + 3, hx, yb + 3 + len, [160, 150, 140]);
        if (kind === 0) p.ell(hx, yb + 4 + len, 2.4, 1.8, R('#b8b0a8', 5), { spec: 1 });
        else if (kind === 1) p.ell(hx, yb + 5 + len, 3, 3, cu, { spec: 1.2 });
        else p.rect(hx - 1, yb + 3 + len, 3, 4, R('#b8b0a8', 5)[4]);
      }
    });
    r.fire = { x: 2 + 6 + 7, y: 2 + hood + d + 8 }; r.steam = { x: 2 + 26, y: 2 + hood + d / 2 - 10 }; return r;
  };
  P.kredenz = o => {
    const w = o.w * T, d = o.d * T, h = Math.round(2.25 * VH), wr = R('#8a6a44', 8), pl = R('#f2eee6', 5), bl = R('#3a66b0', 5);
    return mk(w, d + h, (p, X, Y) => {
      shadow(p, X - 2, Y + d + h - 6, w + 4, 10, 90);
      woodBlk(p, X - 1, Y, w + 2, d - 2, 5, '#8a6a44', 3, { top: .66 });
      p.rect(X, Y + d + 3, w, h / 2 - 3, (i, j) => p.rv(wr, .22, i, j));
      for (let sy = Y + d + 4; sy < Y + d + h / 2 - 4; sy += 13) {
        for (let px = X + 4; px < X + w - 9; px += 11) { p.ell(px + 4.5, sy + 5.5, 4.6, 5, pl, { spec: .6 }); p.ell(px + 4.5, sy + 5.5, 2.6, 3, bl, { flat: true, v: .5 }); p.ell(px + 4.5, sy + 5.5, 1.4, 1.6, pl, { v: .8 }); }
        p.rect(X, sy + 11, w, 2, (i, j) => p.rv(wr, j === sy + 11 ? .75 : .4, i, j));
      }
      woodBlk(p, X - 2, Y + d + h / 2 - 2, w + 4, 6, 3, '#8a6a44', 6);
      const ly = Y + d + h / 2 + 7; woodBlk(p, X, ly, w, 0, Y + d + h - ly, '#8a6a44', 8);
      for (let k = 0; k < 2; k++) { const dx = X + 3 + k * w / 2; p.rect(dx, ly + 3, w / 2 - 6, Y + d + h - ly - 8, (i, j) => p.rv(wr, .42 + (i === dx || j === ly + 3 ? .15 : 0), i, j)); p.rect(dx + (k ? 2 : w / 2 - 10), ly + 12, 1, 3, brass[5]); }
    });
  };
  P.cabinet = o => {
    const rot = o.r === -90 || o.r === 90, w = (rot ? o.d : o.w) * T, d = (rot ? o.w : o.d) * T, h = Math.round((o.h || .9) * VH), base = o.wood || '#6a4428';
    return mk(w, d + h, (p, X, Y) => {
      shadow(p, X - 2, Y + d + h - 6, w + 4, 10, 90); woodBlk(p, X, Y, w, d, h, base, 5);
      if (!rot) for (let k = 0; k < Math.max(1, Math.round(w / 22)); k++) { const n = Math.max(1, Math.round(w / 22)), dw = (w - 4) / n, dx = X + 2 + k * dw; p.rect(Math.round(dx + 1), Y + d + 3, Math.round(dw - 2), h - 6, (i, j) => p.rv(R(base, 8), .42 + (j === Y + d + 3 ? .15 : 0), i, j)); p.rect(Math.round(dx + dw / 2 - 2), Y + d + h / 2 | 0, 4, 1, brass[5]); }
      else p.rect(X + 2, Y + d + 3, w - 4, h - 6, (i, j) => p.rv(R(base, 8), .4 + (j === Y + d + 3 ? .15 : 0), i, j));
    });
  };
  P.stairs = o => { // Lauf entlang der Nordwand, nach Osten ansteigend, Podest am Ostende
    const w = o.w * T, run = o.run * T, dT = o.d * T, Hp = Math.round((o.H || 2.6) * VH), n = o.steps || 9, stw = run / n, rise = Hp / n, RH = 25;
    const wd = R('#b07a44', 8), dk = R('#6a3a22', 8), rn = R(o.runner || '#a82a3a', 7), bd = R('#e0b050', 6), wt = R('#f4ecd8', 6), pn = R(o.panel || '#8a5a36', 8);
    const hAt = x => x >= run ? Hp : Math.min(n, Math.floor(x / stw) + 1) * rise, diag = x => Math.min(1, x / run) * Hp;
    return mk(w, dT + Hp + RH + 10, (p, X, Y) => {
      const B = Y + dT + Hp + RH + 10;
      shadow(p, X - 2, B - 8, w + 6, 12, 90);
      // Wandwange an der Nordwand
      for (let x = 0; x < w; x++) { const t = Math.round(B - dT - hAt(x)), d0 = Math.round(B - dT - diag(x) - 9); for (let y = Math.min(d0, t - 4); y < t; y++) p.set(X + x, y, p.rv(dk, .5 + (y === Math.min(d0, t - 4) ? .25 : 0), X + x, y)); }
      // Stufen (Trittflächen) mit Läufer
      p.pid++;
      for (let x = 0; x < w; x++) {
        const h = hAt(x), top = Math.round(B - h - dT), edge = x < run ? x % stw : 99, last = x < run && stw - edge <= 1;
        for (let y = top; y < Math.round(B - h); y++) {
          const z = y - top; let c;
          if (x >= run) c = p.rv(wd, .58 + (z % 6 === 0 ? -.12 : 0) + Math.sin(x * .9 + z * .3) * .03, X + x, y);
          else if (z >= 6 && z < dT - 6) c = (z === 7 || z === dT - 8) ? bd[4] : p.rv(rn, .5 + (z === 6 || z === dT - 7 ? -.15 : 0) + ((x + z) % 5 === 0 ? .06 : 0), X + x, y);
          else c = p.rv(wd, .62 + Math.sin(x * .7) * .03, X + x, y);
          if (edge < 1.2) c = z >= 6 && z < dT - 6 ? bd[5] : wd[7];
          else if (edge < 2.2) c = G.shade(c, 1.12);
          if (last) c = G.shade(c, .78);
          p.set(X + x, y, c);
        }
      }
      // Läufer am Podest bis zur Tür
      p.rect(X + run + 4, Math.round(B - Hp - dT), w - run - 8, Math.round(dT - 6), (i, j) => p.rv(rn, .5 + ((i + j) % 5 === 0 ? .06 : 0) + (i === X + run + 4 || i === X + w - 5 ? -.15 : 0), i, j));
      // Stirnseite: Stufenköpfe, Wange, Füllungen, Türchen unter dem Podest
      p.pid++;
      for (let x = 0; x < w; x++) {
        const t = Math.round(B - hAt(x)), dg = Math.round(B - diag(x)), edge = x < run ? x % stw : 99;
        for (let y = t; y < B; y++) {
          let c;
          if (y < t + 3) c = p.rv(wd, y === t ? .95 : .7, X + x, y);
          else if (x < run && y < dg + 1) c = p.rv(wt, .72 - (edge < 1 ? .15 : 0) + (y - t) * .01, X + x, y);
          else if (x < run && y < dg + 7) c = p.rv(dk, y < dg + 3 ? .62 : .45, X + x, y);
          else c = p.rv(pn, .42 + Math.sin(x * 1.3 + Math.sin(y * .2) * 2) * .03 - (y > B - 4 ? .15 : 0), X + x, y);
          p.set(X + x, y, c);
        }
      }
      // Füllungen unter dem Lauf
      for (let k = 0; k < 3; k++) {
        const x0 = 6 + k * run / 3, x1 = x0 + run / 3 - 9, yb = B - 6;
        const pts = [[X + x0, yb], [X + x1, yb], [X + x1, B - diag(x1) + 12], [X + x0, B - diag(x0) + 12]];
        if (B - diag(x1) + 12 < yb - 4) p.poly(pts, pn, { sh: (x, y, u, t2) => .5 + t2 * .1, rim: .18 });
      }
      // Türchen unter dem Podest
      const dx = X + run + (w - run) / 2 - 8, dy = B - 30, door = R(o.door || '#3e7a8a', 7);
      p.poly([[dx, B - 2], [dx, dy + 7], [dx + 8, dy], [dx + 16, dy + 7], [dx + 16, B - 2]], door, { sh: (x, y, u) => .5 + Math.sin(x * 1.6) * .06 - u * .08, rim: .2 });
      p.ell(dx + 8, dy + 9, 2.4, 2.4, R('#ffe6a0', 4), { v: .7 }); p.set(dx + 12, B - 14, bd[5]); p.set(dx + 12, B - 13, bd[3]);
      p.rect(dx + 4, B - 7, 8, 4, (i, j) => p.rv(door, .3, i, j)); p.rect(dx + 4, B - 7, 8, 1, bd[4]);
      // Geländer: weiße Docken, dunkler Handlauf
      const rail = x => B - 2 - (x < run ? diag(x) : Hp) - RH;
      for (let x = 8; x < w - 1; x += 5) {
        const yb = B - 2 - hAt(x), yt = Math.round(rail(x)) + 2;
        for (let y = yt; y < yb; y++) { const t2 = (y - yt) / Math.max(1, yb - yt), bulge = Math.abs(t2 - .62) < .16 ? 1 : 0; for (let i = -bulge; i < 2 + bulge; i++) p.set(X + x + i, y, p.rv(wt, .78 - (i > 0 ? .25 : 0) - (t2 > .9 ? .2 : 0), X + x + i, y)); }
      }
      for (let x = 2; x < w; x++) { const y = Math.round(rail(x)); p.set(X + x, y - 1, dk[6]); p.set(X + x, y, dk[4]); p.set(X + x, y + 1, dk[2]); p.set(X + x, y + 2, dk[1]); }
      // Antrittspfosten mit Kugel
      p.rect(X, B - 40, 7, 38, (i, j) => p.rv(dk, .5 + (i === X ? .25 : i === X + 6 ? -.2 : 0) + ((j - B) % 9 === 0 ? -.15 : 0), i, j));
      p.rect(X - 1, B - 42, 9, 3, (i, j) => p.rv(dk, .75 - (j - B + 42) * .15, i, j));
      p.ell(X + 3.5, B - 46, 4, 4, bd, { spec: 1.2, rim: .1 });
      // Pfosten am Podest
      const px = X + Math.round(run) - 2, py = B - 2 - Hp; p.rect(px, py - RH - 4, 5, RH + 4, (i, j) => p.rv(dk, .5 + (i === px ? .25 : 0), i, j)); p.ell(px + 2.5, py - RH - 6, 3, 3, bd, { spec: 1 });
    }, 2, 6);
  };
  P.landing = () => null;
  // Offene Türflügel an Seitenwänden (steht senkrecht zur Wand im Raum)
  P.doorLeaf = o => {
    const w = Math.round(.86 * T), h = Math.round(2.2 * VH), dr = R(o.wood || '#7a4a2a', 8);
    return mk(w, h, (p, X, Y) => {
      A.wood(p, X, Y, w, h, dr, 7, true, .5);
      for (const [x, y, ww, hh] of [[3, 4, w - 6, 16], [3, 24, w - 6, h - 29]]) { p.rect(X + x, Y + y, ww, 1, dr[2]); p.rect(X + x, Y + y, 1, hh, dr[2]); p.rect(X + x, Y + y + hh - 1, ww, 1, dr[6]); p.rect(X + x + ww - 1, Y + y, 1, hh, dr[6]); }
      p.rect(o.side === 'w' ? X + w - 2 : X, Y, 2, h, (i, j) => p.rv(dr, .25, i, j));
      p.ell(o.side === 'w' ? X + w - 5 : X + 4, Y + 30, 1.6, 1.6, gold, { spec: 1 });
    });
  };
  // Vorhang neben Seitenfenstern (steht an der Wand)
  P.curtain = o => {
    const w = 7, h = Math.round(2.7 * VH), cr = R(o.c || '#b04a5a', 8), chk = o.check;
    return mk(w, h, (p, X, Y) => {
      p.poly([[X, Y], [X + w, Y], [X + w - 1, Y + h * .55], [X + w + 1, Y + h], [X - 1, Y + h], [X + 1, Y + h * .55]], cr, { sh: (x, y) => .55 + Math.sin((x - X) * 1.9) * .18 + (chk && ((((x - X) >> 1) + ((y - Y) >> 1)) % 2) ? .25 : 0), rim: .14 });
      p.rect(X, Y + Math.round(h * .55) - 1, w, 2, gold[5]);
      p.rect(X - 1, Y, w + 2, 2, gold[4]);
    });
  };

  /* ---------- Außen ---------- */
  P.house = o => {
    const w = o.w * T, H = Math.round(4.6 * VH), roofD = o.d * T, roofH = 64, plaster = R('#d8a93e', 8), cr = R('#f0e6cc', 7), st = R('#8a8476', 7), rf = R('#a8462e', 8);
    return mk(w + 16, roofD + roofH + H, (p, X0, Y) => {
      const X = X0 + 8, fy = Y + roofD + roofH; // Oberkante Fassade
      // Dach: Walmdach in Aufsicht
      p.poly([[X - 8, fy], [X + w + 8, fy], [X + w - 40, fy - roofD - 30], [X + 40, fy - roofD - 30]], rf, { sh: (x, y, u, t) => .3 + t * .4 + (((y - fy) % 6 + 6) % 6 < 1 ? -.15 : 0) + (((x + ((y / 6 | 0) % 2) * 4) % 8) < 1 ? -.08 : 0), rim: .15 });
      p.poly([[X - 8, fy], [X + 40, fy - roofD - 30], [X + 30, fy - roofD - 30], [X - 12, fy]], rf, { v: .2 });
      p.line(X + 40, fy - roofD - 30, X + w - 40, fy - roofD - 30, rf[6]);
      for (const cx of [X + 70, X + w - 80]) { blk(p, cx, fy - roofD - 26, 14, 6, 26, R('#b8864a', 7)); p.rect(cx - 1, fy - roofD - 28, 16, 3, R('#4a3a30', 5)[2]); }
      // Fassade
      p.rect(X, fy, w, H, (i, j) => p.rv(plaster, .55 + (j - fy > H - 46 && (j - fy) % 8 === 0 ? -.12 : 0) + Math.sin(i * .03) * .02, i, j, .25));
      p.rect(X - 4, fy, w + 8, 6, (i, j) => p.rv(cr, .85 - (j - fy) * .12, i, j)); p.rect(X - 2, fy + 44, w + 4, 4, (i, j) => p.rv(cr, .8 - (j - fy - 44) * .15, i, j));
      for (const px of [X, X + w - 6]) p.rect(px, fy + 6, 6, H - 6, (i, j) => p.rv(cr, .65 + (i === px ? .2 : 0), i, j));
      p.rect(X, fy + H - 12, w, 12, (i, j) => p.rv(st, .45 + ((j - fy) % 6 === 0 ? -.15 : 0) + ((i + ((j / 6 | 0) % 2) * 12) % 24 === 0 ? -.15 : 0), i, j));
      // Fenster
      // Portal mit Giebel
      const dx = X + o.door * T - 22; p.rect(dx - 6, fy + 36, 56, 6, (i, j) => p.rv(cr, .9 - (j - fy - 36) * .1, i, j));
      p.poly([[dx - 8, fy + 36], [dx + 52, fy + 36], [dx + 22, fy + 14]], cr, { sh: (x, y, u, t) => .5 + t * .3, rim: .15 });
      p.rect(dx - 4, fy + 42, 6, H - 42, (i, j) => p.rv(cr, .7, i, j)); p.rect(dx + 42, fy + 42, 6, H - 42, (i, j) => p.rv(cr, .5, i, j));
    });
  };
  P.well = o => sprite(44, 68, p => {
    const st = R('#8a8478', 8), wr = R('#5a3a22', 8), rf = R('#a8462e', 7);
    p.ell(22, 62, 20, 6, [[20, 12, 10], [20, 12, 10]], { v: 0, alpha: 80 });
    for (const x of [6, 36]) p.rect(x, 14, 3, 40, (i, j) => p.rv(wr, .5 + (i === x ? .2 : 0), i, j));
    p.poly([[2, 18], [42, 18], [36, 6], [8, 6]], rf, { sh: (x, y, u, t) => .35 + t * .4 + (y % 3 === 0 ? -.12 : 0), rim: .15 }); p.rect(8, 5, 28, 2, rf[1]);
    p.rect(8, 24, 28, 2, wr[4]); p.cap(20, 25, 20, 36, .6, .6, R('#9a8a6a', 4)); p.ell(20, 38, 3, 3, R('#7a5434', 6));
    p.rect(4, 38, 36, 18, (i, j) => { const u = (i - 22) / 18, row = (j - 38) / 6 | 0, br = ((i + row * 4) % 8 === 0) || (j - 38) % 6 === 0; return p.rv(st, .3 + Math.sqrt(Math.max(0, 1 - u * u)) * .4 - u * .1 - (br ? .18 : 0), i, j); });
    p.ell(22, 38, 18, 5, st, { v: .72, rim: .25 }); p.ell(22, 38, 14, 3.6, R('#1a2a30', 5), { v: .2 });
  }, 22);
  P.hedge = o => { const w = o.w * T, d = o.d * T, h = Math.round((o.h || 1.1) * VH), g = rng(w + d), r = R('#3e6a2e', 9); return mk(w, d + h, (p, X, Y) => { blk(p, X, Y, w, d, h, r, { top: .62, front: .4 }); for (let k = 0; k < w * (d + h) / 10; k++) { const x = X + g() * w, y = Y + g() * (d + h); p.ell(x, y, 1.5 + g() * 1.5, 1.2 + g(), r, { amb: .4, bias: (y < Y + d ? .15 : -.1) }); } }); };
  P.bed = o => { const w = o.w * T, d = o.d * T, h = 7, g = rng(w), st = R('#9a9282', 7), lf = R('#4e7e36', 7); return mk(w, d + h, (p, X, Y) => { blk(p, X, Y, w, d, h, st, { tf: () => -.2, ff: (i, j) => (i % 12 === 0 ? -.15 : 0) }); for (let k = 0; k < w * d / 8; k++) p.ell(X + 2 + g() * (w - 4), Y + 1 + g() * (d - 2), 2, 1.6, lf, { amb: .4 }); for (let k = 0; k < w * d / 22; k++) { const x = X + 3 + g() * (w - 6), y = Y + g() * (d - 4); p.ell(x, y, 1.8, 1.6, R(['#d83a3a', '#f0d040', '#f2eee6', '#c86ad0', '#f08a3a'][g() * 5 | 0], 5), { spec: .5 }); } }); };
  P.step = o => { const w = o.w * T, d = o.d * T, st = R('#c8c0b0', 7); return mk(w + 8, d + 8, (p, X, Y) => { blk(p, X, Y + 1, w + 8, d, 4, st); blk(p, X + 4, Y - 3, w, d - 6, 4, st, { top: .82 }); }); };
  P.landingStub = () => null;

  /* ---------- Kleine Sprites (zentriert auf Fußpunkt) ---------- */
  const S = G.SPRITES = {};
  S.palm = () => sprite(48, 64, p => {
    const g = rng(5), lf = R('#4a8a3a', 7);
    p.ell(24, 60, 13, 4, [[20, 12, 10], [20, 12, 10]], { v: 0, alpha: 80 });
    for (let i = 0; i < 11; i++) { const a = -2.9 + i * .55 + g() * .2, L = 18 + g() * 6; let px = 24, py = 36; for (let t = 0; t < L; t++) { const nx = 24 + Math.cos(a) * t, ny = 36 + Math.sin(a) * t * .8 + t * t * .03; p.line(px, py, nx, ny, lf[2]); if (t > 2 && t % 2 === 0) { const s = Math.min(5, (L - t) * .4 + 1); p.cap(nx, ny, nx + Math.cos(a + 1.4) * s, ny + Math.sin(a + 1.4) * s + 1.5, .7, .4, lf); p.cap(nx, ny, nx + Math.cos(a - 1.4) * s, ny + Math.sin(a - 1.4) * s + 1.5, .7, .4, lf); } px = nx; py = ny; } }
    const pot = R('#b8743a', 7); p.poly([[14, 42], [34, 42], [31, 60], [17, 60]], pot, { sh: 'cyl', rim: .12 }); p.ell(24, 42, 10.5, 2.6, pot, { v: .7 }); p.ell(24, 42, 8.5, 1.8, R('#3a2818', 4), { v: .3 }); p.rect(15, 46, 18, 2, pot[5]);
  }, 24);
  S.coatrack = () => sprite(30, 66, p => {
    const wr = R('#4a2e1c', 7); p.ell(15, 63, 9, 3, [[20, 12, 10], [20, 12, 10]], { v: 0, alpha: 80 });
    p.cap(15, 6, 15, 62, 1.3, 1.6, wr); for (const s of [-1, 1]) p.cap(15, 58, 15 + s * 8, 63, 1, 1, wr);
    p.poly([[4, 14], [12, 12], [13, 40], [3, 42]], R('#2e3a4a', 7), { sh: 'cyl', rim: .12 }); p.poly([[17, 12], [26, 14], [27, 36], [18, 36]], R('#6a5a3e', 7), { sh: 'cyl', rim: .12 });
    p.ell(9, 8, 6, 2, R('#2a2420', 5), { flat: true }); p.ell(9, 6, 4, 3, R('#2a2420', 5), { spec: .6, clip: (x, y) => y < 8 }); p.ell(21, 6, 6, 2, R('#d8c8a0', 5), { flat: true }); p.ell(21, 4, 4, 2.6, R('#d8c8a0', 5), { clip: (x, y) => y < 6 }); p.rect(17, 5, 8, 1, [120, 40, 40]);
    p.cap(22, 40, 25, 60, 1, 1, R('#3a2a1a', 5)); p.ell(22, 40, 2, 2, R('#e0e0e0', 4), { spec: 1 });
  }, 15);
  S.birch = (seed = 1) => sprite(84, 150, p => {
    const g = rng(seed), bark = R('#e4ded2', 7), lf = R('#7aa648', 9);
    p.ell(42, 146, 24, 6, [[20, 12, 10], [20, 12, 10]], { v: 0, alpha: 70 });
    p.cap(42, 146, 41, 50, 4.2, 2.6, bark); for (let k = 0; k < 18; k++) { const y = 60 + g() * 84; p.rect(39 + g() * 4 | 0, y | 0, 2 + (g() * 3 | 0), 1, [40, 36, 32]); }
    p.cap(41, 80, 28, 58, 1.6, 1, bark); p.cap(41, 72, 56, 52, 1.6, 1, bark);
    for (let k = 0; k < 340; k++) { const a = g() * Math.PI * 2, d = Math.sqrt(g()), x = 42 + Math.cos(a) * d * 38, y = 52 + Math.sin(a) * d * 46 + (Math.abs(x - 42) > 20 ? 8 : 0); p.ell(x, y, 2.6 + g() * 1.6, 2 + g(), lf, { amb: .35, bias: -d * .15 + (y < 40 ? .1 : -.05) }); }
    for (let k = 0; k < 16; k++) { const x = 10 + g() * 64; for (let t = 0; t < 14; t++) p.set(x + Math.sin(t * .3) | 0, 70 + t + g() * 20 | 0, lf[2 + (t % 3)]); }
  }, 42);
  S.carriage = () => sprite(104, 70, p => {
    const lac = R('#2c4a34', 8), wd = R('#5a3418', 7), gl = R('#9ab4b8', 6);
    p.ell(54, 66, 46, 5, [[20, 12, 10], [20, 12, 10]], { v: 0, alpha: 80 });
    const wheel = (cx, cy, r) => { for (let a = 0; a < 6.28; a += .02) { p.set(cx + Math.cos(a) * r, cy + Math.sin(a) * r, wd[1]); p.set(cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1), wd[3]); p.set(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2), wd[2]); } for (let a = 0; a < 6.28; a += .45) p.line(cx, cy, cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2), wd[4]); p.ell(cx, cy, 3, 3, gold, { spec: 1 }); };
    wheel(24, 52, 13); p.cap(4, 38, 100, 34, 1, 1, wd);
    p.poly([[14, 16], [74, 16], [78, 44], [12, 44]], lac, { sh: (x, y, u, t) => .35 + (1 - t) * .3 - Math.abs(u) * .1 + (y === 16 ? .2 : 0), rim: .12 });
    p.rect(12, 22, 66, 1, gold[5]); p.rect(12, 40, 66, 1, gold[5]);
    p.rect(30, 20, 18, 12, (i, j) => p.rv(gl, .7 - (j - 20) * .03 + (i - j > 16 && i - j < 20 ? .25 : 0), i, j)); p.rect(29, 19, 20, 1, gold[4]);
    p.rect(52, 20, 2, 22, lac[1]); p.ell(56, 30, 1, 1, gold, { spec: 1 });
    p.poly([[74, 14], [92, 14], [94, 22], [76, 22]], R('#3a2a1e', 6), { sh: 'cyl' }); p.cap(92, 14, 98, 4, 1, 1, wd); p.cap(80, 22, 82, 32, 1, 1, R('#2a2a2a', 4));
    p.ell(12, 18, 2.4, 3, R('#e8d090', 5), { spec: 1 }); p.ell(79, 18, 2.4, 3, R('#e8d090', 5), { spec: 1 });
    p.poly([[16, 4], [70, 4], [74, 16], [14, 16]], R('#1e2a22', 6), { sh: (x, y, u, t) => .3 + (1 - t) * .3 }); p.rect(30, 0, 30, 5, (i, j) => p.rv(R('#7a5a3a', 6), .5 + (j === 0 ? .2 : 0), i, j)); p.rect(34, 0, 1, 5, [60, 40, 30]);
    wheel(84, 50, 15);
  }, 52);
  S.luggage = () => sprite(30, 30, p => {
    const le = R('#8a5030', 8); p.ell(15, 27, 13, 3, [[20, 12, 10], [20, 12, 10]], { v: 0, alpha: 80 });
    blk(p, 2, 12, 26, 4, 12, le); p.rect(2, 19, 26, 1, le[2]); for (const x of [7, 22]) p.rect(x, 12, 2, 16, R('#4a2a18', 5)[2]); p.rect(13, 14, 4, 2, brass[5]);
    p.ell(15, 8, 8, 3, R('#3a4a62', 6), { v: .7 }); p.rect(7, 8, 16, 5, (i, j) => p.rv(R('#3a4a62', 6), .45, i, j)); p.ell(15, 8, 8, 3, R('#3a4a62', 6), { v: .75, clip: (x, y) => y < 9 });
  }, 15);
  S.bench = () => sprite(58, 34, p => {
    const wd = R('#8a5a34', 8), ir = R('#2e3030', 6); p.ell(29, 31, 26, 3, [[20, 12, 10], [20, 12, 10]], { v: 0, alpha: 80 });
    for (const x of [6, 50]) { p.cap(x, 30, x, 4, 1.2, 1.2, ir); p.cap(x, 18, x + 3, 30, 1, 1, ir); }
    for (let k = 0; k < 3; k++) p.rect(3, 3 + k * 4, 52, 3, (i, j) => p.rv(wd, .6 - (j - 3 - k * 4) * .12, i, j));
    for (let k = 0; k < 3; k++) p.rect(2, 16 + k * 3, 54, 2, (i, j) => p.rv(wd, .75 - k * .08, i, j));
  }, 29);
  S.lamp = (shade = '#3f8a4a') => sprite(16, 30, p => {
    const sh = R(shade, 7); p.ell(8, 9, 7, 5, sh, { clip: (x, y) => y > 4, spec: 1 }); p.ell(8, 5, 4, 1.4, sh, { v: .8 });
    p.rect(7, 0, 2, 5, [236, 232, 216]); p.ell(8, 18, 4.4, 4, R('#e8d080', 6), { spec: 1.4 }); p.rect(7, 22, 2, 4, brass[4]); p.ell(8, 27, 5, 2, brass, { spec: 1 });
  }, 8);
  S.vase = () => sprite(16, 26, p => { const g = rng(3); for (let i = 0; i < 16; i++) p.ell(3 + g() * 10, 3 + g() * 9, 1.8, 1.8, R(['#e8c040', '#d84a4a', '#f2eee6', '#c87ac8'][i % 4], 5)); for (const x of [6, 8, 10]) p.line(x, 8, 8, 14, [74, 122, 58]); p.ell(8, 19, 4, 5.5, R('#3a6ab0', 6), { spec: 1 }); p.rect(6, 13, 4, 2, R('#3a6ab0', 6)[4]); }, 8);
  S.tea = () => sprite(32, 18, p => { const pc = R('#f2eee6', 6), bl = R('#3a66b0', 5); p.ell(16, 14, 15, 3.6, R('#c8b890', 5), { flat: true }); p.ell(14, 9, 5, 4.6, pc, { spec: 1 }); p.rect(10, 9, 9, 1, bl[3]); p.cap(19, 9, 23, 6, 1, .8, pc); p.ell(14, 4, 2, 1, pc); for (const x of [4, 26]) { p.ell(x, 12, 3, 2.4, pc, { spec: .8 }); p.rect(x - 3, 12, 6, 1, bl[3]); } }, 16);
  S.gramophone = () => sprite(30, 40, p => { const hr = R('#d8a840', 8), wd = R('#5a3420', 7); blk(p, 6, 24, 18, 6, 9, wd); p.ell(15, 26, 7, 2, R('#1a1414', 4), { v: .3 }); p.cap(15, 24, 15, 18, 1, 1, brass); for (let k = 0; k < 14; k++) p.ell(15 - k * .6, 18 - k * 1.1, 2 + k * .9, 1 + k * .5, hr, { v: .4 + (k % 2) * .25 + k * .02 }); p.ell(7, 3, 10.5, 6, hr, { v: .85, rim: .2 }); p.ell(7, 3, 7, 3.6, R('#3a2a14', 5), { v: .3 }); }, 15);
  S.kitchenStuff = () => sprite(44, 20, p => { p.ell(9, 13, 8, 5, R('#c89058', 7), { spec: .6 }); for (let k = 0; k < 3; k++) p.line(4 + k * 4, 10, 6 + k * 4, 15, R('#c89058', 7)[2]); p.ell(24, 14, 7, 4, R('#e8e0d0', 6)); p.rect(17, 14, 14, 1, R('#3a66b0', 5)[3]); for (const [x, y] of [[21, 10], [25, 9], [27, 12], [23, 13]]) p.ell(x, y, 2.6, 2.4, R('#f2ecd4', 5), { spec: .4 }); p.ell(38, 12, 4, 5, R('#4a2a3a', 6), { spec: .8 }); p.rect(35, 6, 6, 2, R('#e8e0d0', 5)[3]); }, 22);
  S.sack = () => sprite(26, 30, p => { const s = R('#c8b088', 7); p.ell(13, 27, 11, 3, [[20, 12, 10], [20, 12, 10]], { v: 0, alpha: 80 }); p.ell(13, 18, 10, 10, s, { rim: .1 }); p.ell(13, 7, 5, 4, s); p.rect(9, 9, 8, 1, s[1]); p.rect(9, 18, 8, 1, s[2]); p.set(12, 17, [120, 60, 40]); }, 13);
  S.barrel = () => sprite(24, 32, p => { const w = R('#8a5a32', 8); p.ell(12, 29, 10, 3, [[20, 12, 10], [20, 12, 10]], { v: 0, alpha: 80 }); p.rect(2, 6, 20, 22, (i, j) => { const u = (i - 12) / 10; return p.rv(w, .3 + Math.sqrt(Math.max(0, 1 - u * u)) * .45 - u * .1 + ((i % 4) === 0 ? -.1 : 0), i, j); }); for (const y of [9, 17, 25]) p.rect(2, y, 20, 2, R('#4a4440', 5)[2]); p.ell(12, 6, 10, 3, w, { v: .6, rim: .25 }); p.ell(12, 6, 7, 2, R('#c8c0a0', 5), { v: .7 }); }, 12);
  S.pump = () => sprite(22, 34, p => { const ir = R('#3e4a4a', 7); p.cap(10, 30, 10, 6, 2.4, 2.4, ir); p.cap(10, 10, 18, 12, 1.2, 1, ir); p.cap(10, 4, 3, 14, 1, 1, ir); p.ell(10, 4, 3, 2, ir, { spec: 1 }); }, 10);
  S.candles = () => sprite(18, 20, p => { for (const x of [3, 9, 15]) { p.rect(x - 1, 4 + (x === 9 ? -2 : 0), 2, 9, [244, 238, 222]); p.set(x - 1, 3 + (x === 9 ? -2 : 0), [255, 210, 120]); } p.rect(1, 13, 16, 2, brass[5]); p.cap(9, 15, 9, 19, 1, 1, brass); p.ell(9, 19, 4, 1.4, brass); }, 9);
})();
