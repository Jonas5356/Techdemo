'use strict';
/* Möbel und Spielzeug für das Obergeschoss: Treppenschacht, Geländer, Betten, Waschtisch, Kleiderschrank,
   Sekretär, Truhe, Puppenstube, Schaukelpferd, Spielzeugeisenbahn. Gleiche Regeln wie art_props.js. */
(() => {
  const { T, VH, ramp: R, rng } = G, P = G.PROP, S = G.SPRITES, { mk, sprite, blk, woodBlk, shadow, gold, brass } = G.PX;
  const WHITE = R('#f6f0e2', 6), RH = 24;

  // Treppenschacht: Öffnung im Boden, Stufen führen nach Süden hinab (flach, liegt im Hintergrund)
  P.stairwell = o => {
    const w = o.w * T, d = o.d * T, wd = R('#b07a44', 8), dk = R('#5a3420', 8), rn = R(o.runner || '#a82a3a', 7), bd = R('#e0b050', 6);
    return mk(w, d, (p, X, Y) => {
      const x0 = X + 6, x1 = X + w - 6, step = 9;
      for (let y = Y; y < Y + d; y++) {
        const z = y - Y, k = Math.floor(z / step), u = z % step, deep = Math.min(1, z / d), dark = 1 - deep * .55;
        for (let x = x0; x < x1; x++) {
          const tread = u < step - 3, rx = x - x0, mid = rx > 8 && rx < x1 - x0 - 8;
          let c = tread ? (mid ? p.rv(rn, .55 - (u === 0 ? -.2 : 0), x, y) : p.rv(wd, .62 + (u === 0 ? .2 : 0), x, y)) : p.rv(dk, .35 - (u - step + 3) * .06, x, y);
          if (tread && mid && (rx === 9 || rx === x1 - x0 - 9)) c = bd[4];
          p.set(x, y, G.shade(c, dark));
        }
        // Schachtwände links und rechts
        for (let i = 0; i < 6; i++) { p.set(X + i, y, G.shade(p.rv(dk, .55 - i * .05, X + i, y), dark)); p.set(X + w - 1 - i, y, G.shade(p.rv(dk, .3 + i * .02, X + w - 1 - i, y), dark)); }
      }
      // Kante zur Galerie
      p.rect(X, Y, w, 3, (i, j) => p.rv(wd, j === Y ? .95 : .7, i, j));
    });
  };
  // Geländerstück entlang z (Seiten des Schachts) oder entlang x
  P.rail = o => {
    const alongZ = o.w < o.d, w = Math.max(6, Math.round(o.w * T)), d = Math.round(o.d * T), dk = R('#5a3420', 8);
    return mk(w, d + RH, (p, X, Y) => {
      const yb = Y + RH;
      if (alongZ) {
        const cx = X + (w >> 1) - 1;
        for (let z = 0; z < d; z += 4) for (let y = yb + z - RH + 2; y < yb + z; y++) { const t = (y - (yb + z - RH)) / RH, b = Math.abs(t - .6) < .15 ? 1 : 0; for (let i = -b; i < 2 + b; i++) p.set(cx + i, y, p.rv(WHITE, .82 - i * .12 - t * .1, cx + i, y)); }
        // Docken seitlich am Handlauf sichtbar, im Wechsel hell und schattig
        for (let y = yb - RH + 3; y < yb + d - 1; y++) for (const bx of [cx - 2, cx + 3]) { const on = ((y - Y) % 5) < 3; p.set(bx, y, on ? p.rv(WHITE, bx < cx ? .85 : .6, bx, y) : p.rv(dk, .3, bx, y)); }
        for (let z = 0; z < d; z++) { const y = yb + z - RH; p.set(cx - 1, y, dk[6]); p.set(cx, y, dk[5]); p.set(cx + 1, y, dk[4]); p.set(cx + 2, y, dk[2]); }
        if (o.post) for (const pz of o.post === 'both' ? [0, d - 3] : o.post === 'end' ? [d - 3] : [0]) { p.rect(cx - 1, yb + pz - RH - 4, 5, RH + 6, (i, j) => p.rv(dk, .5 + (i === cx - 1 ? .25 : i === cx + 3 ? -.15 : 0), i, j)); p.ell(cx + 1.5, yb + pz - RH - 6, 3, 3, R('#e0b050', 6), { spec: 1 }); }
      } else {
        for (let x = 2; x < w - 1; x += 5) for (let y = Y + 2; y < yb; y++) { const t = (y - Y) / RH, b = Math.abs(t - .6) < .15 ? 1 : 0; for (let i = -b; i < 2 + b; i++) p.set(X + x + i, y, p.rv(WHITE, .8 - i * .12, X + x + i, y)); }
        for (let x = 0; x < w; x++) { p.set(X + x, Y - 1, dk[6]); p.set(X + x, Y, dk[4]); p.set(X + x, Y + 1, dk[2]); }
      }
    }, 2, 8);
  };

  // Bett mit Kopf an der Nordwand
  P.bedstead = o => {
    const w = o.w * T, d = o.d * T, sm = !!o.small, hm = Math.round((sm ? .45 : .55) * VH), hb = Math.round((sm ? 1.15 : 1.4) * VH), fb = Math.round((sm ? .75 : .85) * VH);
    const wr = R(o.wood || '#6a4024', 8), sheet = R('#f6f0e4', 7), duv = R(o.duvet || '#f2ece0', 7), pil = R('#fbf8f0', 6);
    return mk(w, d + hm, (p, X, Y) => {
      shadow(p, X - 2, Y + d + hm - 8, w + 4, 12, 90);
      // Kopfteil mit Bogen und Pfosten
      const top = Y - (hb - hm);
      p.poly([[X, Y + 6], [X, top + 8], [X + w / 2, top], [X + w, top + 8], [X + w, Y + 6]], wr, { sh: (x, y, u) => .5 + Math.sin(x * .9 + Math.sin(y * .2) * 2) * .04 - u * .06, rim: .14 });
      p.poly([[X + 6, Y + 4], [X + 6, top + 13], [X + w / 2, top + 6], [X + w - 6, top + 13], [X + w - 6, Y + 4]], wr, { sh: (x, y) => .34 + Math.sin(x * .7) * .03 });
      if (o.inlay) p.ell(X + w / 2, top + 16, 5, 4, R(o.inlay, 5), { spec: .6 });
      for (const px of [X - 1, X + w - 4]) { p.rect(px, top + 6, 5, hb - 2, (i, j) => p.rv(wr, .5 + (i === px ? .25 : i === px + 4 ? -.2 : 0), i, j)); p.ell(px + 2.5, top + 4, 3, 3, sm ? R('#e8b0b8', 5) : brass, { spec: 1 }); }
      // Matratze, Laken, Kissen
      blk(p, X + 2, Y + 4, w - 4, d - 4, hm - 2, sheet, { top: .8, front: .6 });
      p.ell(X + w / 2, Y + 11, w / 2 - 6, 6, pil, { amb: .6, spec: .3 }); if (!sm) { p.ell(X + w / 2 - 9, Y + 10, 8, 5, pil, { amb: .6 }); p.ell(X + w / 2 + 9, Y + 10, 8, 5, pil, { amb: .6 }); }
      // Plumeau: bauschig, hängt vorne über
      const dy = Y + Math.round(d * .32);
      for (let y = dy; y < Y + d + hm - 3; y++) for (let x = X + 1; x < X + w - 1; x++) {
        const u = (x - X) / w, t = (y - dy) / (Y + d - dy), front = y > Y + d - 1, puff = Math.sin(u * Math.PI) * .18 + Math.sin(t * Math.PI * 2.2) * .04;
        let c = p.rv(duv, (front ? .45 - (y - Y - d) * .02 : .62 + puff) + (o.check && ((x >> 2) + (y >> 2)) % 2 ? -.12 : 0) + (x === X + 1 || x === X + w - 2 ? -.15 : 0), x, y);
        if (o.trim && (y === dy + 1 || y === dy + 2)) c = R(o.trim, 5)[3];
        p.set(x, y, c);
      }
      if (!o.check) for (let k = 0; k < 6; k++) { const cx = X + w * (.2 + k * .12), cy = dy + 10 + (k % 2) * 7; p.set(cx, cy, R(o.trim || '#5a7ab8', 5)[3]); p.set(cx - 1, cy + 1, R(o.trim || '#5a7ab8', 5)[2]); p.set(cx + 1, cy + 1, R(o.trim || '#5a7ab8', 5)[2]); }
      // Fußteil
      const fy = Y + d + hm - fb;
      p.rect(X, fy + 3, w, fb - 3, (i, j) => p.rv(wr, .42 + Math.sin(i * .8 + Math.sin(j * .3) * 2) * .04 + (j === fy + 3 ? .2 : 0), i, j));
      p.rect(X + 6, fy + 7, w - 12, fb - 12, (i, j) => p.rv(wr, .32 + (i === X + 6 || j === fy + 7 ? -.08 : 0), i, j));
      for (const px of [X - 1, X + w - 4]) { p.rect(px, fy, 5, fb, (i, j) => p.rv(wr, .55 + (i === px ? .25 : i === px + 4 ? -.2 : 0), i, j)); p.ell(px + 2.5, fy - 2, 3, 3, sm ? R('#e8b0b8', 5) : brass, { spec: 1 }); }
    }, 2, hb - hm + 6);
  };

  // Waschtisch mit Marmorplatte, Krug und Schüssel
  P.washstand = o => {
    const w = o.w * T, d = o.d * T, h = Math.round(.8 * VH), mb = R('#e6e2da', 7), por = R('#f6f4ee', 6), bl = R('#4a72b8', 5);
    return mk(w, d + h, (p, X, Y) => {
      shadow(p, X - 2, Y + d + h - 6, w + 4, 10, 90);
      woodBlk(p, X, Y + 3, w, d - 3, h, o.wood || '#7a4a2a', 3);
      blk(p, X - 1, Y + 2, w + 2, d - 2, 3, mb, { top: .78, tf: (i, j) => Math.sin(i * .4 + j * .9) * .05 });
      p.rect(X - 1, Y - 6, w + 2, 8, (i, j) => p.rv(mb, .7 - (j - Y + 6) * .03 + Math.sin(i * .3) * .04, i, j)); // Rückwand
      for (const k of [0, 1]) { const dx = X + 3 + k * (w - 6) / 2; p.rect(Math.round(dx), Y + d + 3, Math.round((w - 6) / 2 - 2), h - 7, (i, j) => p.rv(R(o.wood || '#7a4a2a', 8), .38 + (j === Y + d + 3 ? .15 : 0), i, j)); p.ell(dx + (w - 6) / 4 - 1, Y + d + h / 2, 1.2, 1.2, brass, { spec: 1 }); }
      // Schüssel und Krug
      const bx = X + w * .38, by = Y + d / 2 + 2; p.ell(bx, by, 9, 4, por, { spec: .6 }); p.ell(bx, by - 1, 7, 2.6, R('#a8c8d8', 5), { v: .6 }); for (let a = 0; a < 6.28; a += .5) p.set(bx + Math.cos(a) * 8.5, by + Math.sin(a) * 3.6 + .5, bl[3]);
      const jx = X + w * .72, jy = Y + d / 2 - 1; p.ell(jx, jy, 4.6, 6, por, { spec: .9 }); p.ell(jx, jy - 6, 3, 1.4, por, { v: .9 }); p.cap(jx + 4, jy - 4, jx + 6, jy + 1, 1, 1, por); p.poly([[jx - 3, jy - 7], [jx - 6, jy - 9], [jx - 2, jy - 6]], por);
      for (let i = -3; i < 4; i += 2) p.set(jx + i, jy, bl[3]);
      // Handtuch an der Seite
      p.rect(X + w - 1, Y + d - 2, 3, h - 2, (i, j) => p.rv(R('#f4f0e6', 5), .7 - (i - X - w) * .1, i, j)); p.rect(X + w - 1, Y + d + 6, 3, 1, [190, 60, 60]);
    }, 2, 8);
  };

  // Hoher Kleiderschrank mit Gesims
  P.wardrobe = o => {
    const w = o.w * T, d = o.d * T, h = Math.round((o.h || 2.3) * VH), base = o.wood || '#6a3e22', wr = R(base, 8);
    return mk(w, d + h, (p, X, Y) => {
      shadow(p, X - 2, Y + d + h - 6, w + 4, 10, 90);
      woodBlk(p, X, Y + 4, w, d - 4, h - 4, base, 9, { front: .45 });
      blk(p, X - 2, Y, w + 4, 5, 6, wr, { top: .8, front: .55 }); // Gesims
      p.poly([[X + w / 2 - 12, Y], [X + w / 2, Y - 7], [X + w / 2 + 12, Y]], wr, { sh: (x, y) => .55 + (y === Y - 7 ? .2 : 0) });
      const fy = Y + d + 6, fh = h - 16;
      for (const k of [0, 1]) {
        const dx = X + 3 + k * (w - 6) / 2, dw = (w - 6) / 2 - 1;
        p.rect(Math.round(dx), fy, Math.round(dw), fh, (i, j) => p.rv(wr, .42 + Math.sin(j * .5 + i * .1) * .03 + (j === fy ? .12 : 0), i, j));
        for (const [yy, hh] of [[fy + 4, fh * .38], [fy + fh * .46, fh * .48]]) { p.rect(Math.round(dx + 3), Math.round(yy), Math.round(dw - 6), 1, wr[2]); p.rect(Math.round(dx + 3), Math.round(yy), 1, Math.round(hh), wr[2]); p.rect(Math.round(dx + 3), Math.round(yy + hh), Math.round(dw - 6), 1, wr[6]); p.rect(Math.round(dx + dw - 4), Math.round(yy), 1, Math.round(hh), wr[6]); }
      }
      p.rect(X + w / 2 - 1, fy, 2, fh, wr[1]); p.rect(X + w / 2 + 2, fy + fh * .45, 1, 3, brass[5]); p.ell(X + w / 2 + 2.5, fy + fh * .45 + 5, 1.2, 1.6, brass, { spec: 1 });
      p.rect(X, Y + d + h - 6, w, 4, (i, j) => p.rv(wr, .3, i, j)); for (const fx of [X + 1, X + w - 5]) p.rect(fx, Y + d + h - 2, 4, 2, wr[1]);
    }, 2, 9);
  };

  // Schreibsekretär mit Aufsatz
  P.secretary = o => {
    const w = o.w * T, d = o.d * T, h = Math.round(.78 * VH), up = Math.round(.85 * VH), wr = R(o.wood || '#5a3420', 8), pa = R('#f0e8d4', 5);
    return mk(w, d + h, (p, X, Y) => {
      shadow(p, X - 2, Y + d + h - 6, w + 4, 10, 90);
      woodBlk(p, X, Y, w, d, h, o.wood || '#5a3420', 2);
      // Aufsatz mit Fächern an der Rückseite
      woodBlk(p, X + 2, Y - up + 6, w - 4, 4, up - 2, o.wood || '#5a3420', 6, { front: .38 });
      for (let k = 0; k < 4; k++) { const fx = X + 5 + k * (w - 10) / 4; p.rect(Math.round(fx), Y - up + 14, Math.round((w - 10) / 4 - 2), 8, (i, j) => p.rv(wr, .15, i, j)); if (k % 2) p.rect(Math.round(fx + 1), Y - up + 17, 5, 5, pa[3]); }
      p.rect(X + 5, Y - up + 25, w - 10, 6, (i, j) => p.rv(wr, .4 + (j === Y - up + 25 ? .12 : 0), i, j));
      // Briefpapier, Tintenfass, Feder, Kerze
      p.poly([[X + 8, Y + 5], [X + 20, Y + 4], [X + 21, Y + d - 3], [X + 9, Y + d - 2]], pa, { v: .8 }); for (let k = 0; k < 3; k++) p.line(X + 10, Y + 7 + k * 2, X + 18, Y + 6 + k * 2, pa[1]);
      p.ell(X + w - 12, Y + 7, 2.6, 2, R('#1a1a2a', 5), { spec: 1.2 }); p.line(X + w - 11, Y + 6, X + w - 7, Y, [246, 240, 228]);
      p.rect(X + w - 22, Y - 4, 2, 8, [244, 238, 222]); p.set(X + w - 22, Y - 5, [255, 210, 120]); p.ell(X + w - 21, Y + 5, 3, 1.4, brass);
      for (let k = 0; k < 2; k++) { const dy = Y + d + 3 + k * (h - 6) / 2; p.rect(X + 4, Math.round(dy), w - 8, Math.round((h - 6) / 2 - 2), (i, j) => p.rv(wr, .4 + (j === Math.round(dy) ? .15 : 0), i, j)); p.rect(X + w / 2 - 2, Math.round(dy + (h - 6) / 4 - 1), 4, 1, brass[5]); }
    }, 2, up);
  };

  // Truhe mit gewölbtem Deckel und Eisenbändern
  P.trunk = o => {
    const w = o.w * T, d = o.d * T, h = Math.round(.55 * VH), wr = R(o.wood || '#7a4a2a', 8), ir = R('#3e3a3a', 6);
    return mk(w, d + h, (p, X, Y) => {
      shadow(p, X - 2, Y + d + h - 6, w + 4, 10, 90);
      woodBlk(p, X, Y + 4, w, d - 4, h, o.wood || '#7a4a2a', 4);
      p.rect(X, Y, w, 8, (i, j) => p.rv(wr, .78 - Math.abs(j - Y - 2) * .06, i, j)); // Deckelwölbung
      for (const bx of [X + 4, X + w - 7]) p.rect(bx, Y, 3, d + h, (i, j) => p.rv(ir, .45 + (i === bx ? .2 : 0), i, j));
      p.rect(X + w / 2 - 3, Y + d + 3, 6, 6, (i, j) => p.rv(brass, .6, i, j)); p.set(X + w / 2, Y + d + 6, [40, 30, 20]);
      if (o.paint) for (let k = 0; k < 3; k++) { const cx = X + w * (.3 + k * .2), cy = Y + d + h / 2 + 2; p.ell(cx, cy, 2.4, 2.4, R(['#d84a4a', '#f0c040', '#4a7ad0'][k], 5)); p.set(cx - 3, cy + 1, [70, 120, 60]); p.set(cx + 3, cy + 1, [70, 120, 60]); }
    });
  };

  // Puppenstube auf einem Tischchen
  P.dollhouse = o => {
    const w = o.w * T, d = o.d * T, h = Math.round(.5 * VH), hh = 40, wl = R('#f2e0b0', 6), rf = R('#c0503a', 7);
    return mk(w, d + h, (p, X, Y) => {
      shadow(p, X - 2, Y + d + h - 6, w + 4, 10, 90);
      woodBlk(p, X, Y, w, d, h, '#8a5a34', 5);
      for (const lx of [X + 2, X + w - 5]) p.rect(lx, Y + d + 3, 3, h - 3, R('#6a4024', 6)[2]);
      const hx = X + 3, hw = w - 6, by = Y + d - 2, top = by - hh;
      p.rect(hx, top + 12, hw, hh - 12, (i, j) => p.rv(wl, .6 + Math.sin(j * .9) * .02 - (i > hx + hw - 3 ? .15 : 0), i, j));
      p.poly([[hx - 3, top + 13], [hx + hw / 2, top], [hx + hw + 3, top + 13]], rf, { sh: (x, y, u) => .4 + (y - top) * .02 + (((y - top) >> 1) % 2 ? .06 : 0), rim: .2 });
      p.rect(hx + hw * .7, top + 2, 4, 6, R('#9a4a34', 5)[3]);
      const win = (x, y) => { p.rect(x, y, 6, 7, (i, j) => p.rv(R('#7ab0d0', 5), .6 + (i - j > 0 ? .2 : 0), i, j)); p.rect(x + 2, y, 1, 7, WHITE[5]); p.rect(x, y + 3, 6, 1, WHITE[5]); p.rect(x - 1, y + 7, 8, 1, R('#d84a6a', 4)[3]); };
      win(hx + 4, top + 16); win(hx + hw - 10, top + 16); win(hx + 4, top + 28);
      p.rect(hx + hw - 11, top + 27, 7, hh - 27 - 1, (i, j) => p.rv(R('#4a7a5a', 6), .45, i, j)); p.set(hx + hw - 6, top + 33, gold[5]);
      p.rect(hx, by - 1, hw, 1, wl[1]);
    }, 2, 40);
  };

  // Schaukelpferd: 10 Bilder, schaukelt nur, wenn man es anstößt
  P.rockinghorse = o => {
    const frames = [], coat = R('#f0e6d4', 7), spot = R('#5a4a3e', 5), mane = R('#3a2a22', 6), sad = R('#c8323a', 6), rk = R('#8a5030', 7);
    for (let f = 0; f < 10; f++) frames.push(mk(46, 40, (p, X, Y) => {
      const a = Math.sin(f / 10 * Math.PI * 2) * .16, cx = X + 23, cy = Y + 30, rot = (x, y) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)];
      p.ell(cx, Y + 38, 19, 3, [[20, 12, 10], [20, 12, 10]], { v: 0, alpha: 70 });
      for (let t = -1; t <= 1; t += .01) { const [x, y] = rot(cx + t * 21, cy + 6 - (1 - t * t) * -4 - 4 + t * t * -5); for (let k = 0; k < 2; k++) p.set(x, y + k, rk[3 + k]); }
      const L = (x1, y1, x2, y2) => { const [a1, b1] = rot(x1, y1), [a2, b2] = rot(x2, y2); p.cap(a1, b1, a2, b2, 1.6, 1.4, coat); };
      L(cx - 9, cy - 8, cx - 13, cy + 2); L(cx - 5, cy - 8, cx - 6, cy + 3); L(cx + 6, cy - 8, cx + 6, cy + 3); L(cx + 10, cy - 8, cx + 13, cy + 2);
      const [bx, by] = rot(cx, cy - 12); p.ell(bx, by, 13, 6, coat, { rim: .12, spec: .3 });
      for (const [sx, sy] of [[-6, -13], [4, -10], [8, -14], [-2, -9]]) { const [x, y] = rot(cx + sx, cy + sy); p.ell(x, y, 1.6, 1.2, spot); }
      const [nx, ny] = rot(cx + 11, cy - 20), [hx, hy] = rot(cx + 16, cy - 25); p.cap(bx + 8, by - 2, nx, ny, 4, 3.4, coat); p.ell(hx, hy, 6, 3.4, coat, { rim: .12 });
      const [ex, ey] = rot(cx + 15, cy - 26); p.set(ex, ey, [30, 20, 20]); const [ox, oy] = rot(cx + 12, cy - 30); p.ell(ox, oy, 1.4, 2, coat);
      for (let k = 0; k < 6; k++) { const [mx, my] = rot(cx + 6 + k * 1.6, cy - 18 - k * 1.8); p.ell(mx, my, 1.8, 1.6, mane); }
      const [tx, ty] = rot(cx - 13, cy - 14); p.cap(tx, ty, tx - 5, ty + 8, 2, 1.2, mane);
      const [sx2, sy2] = rot(cx - 1, cy - 17); p.ell(sx2, sy2, 6, 2.4, sad, { spec: .5 }); const [gx, gy] = rot(cx - 1, cy - 12); p.cap(sx2, sy2, gx, gy + 2, 1, 1, R('#e0b050', 5));
      const [rx, ry] = rot(cx + 18, cy - 24); p.line(rx, ry, bx + 4, by - 4, [150, 40, 40]);
    }, 2, 2));
    return Object.assign({}, frames[0], { frames, idle: 0, boost: 3, decay: .45, settle: 4 });
  };

  // Spielzeugeisenbahn auf ovalem Schienenkreis; fährt nach einem Anstoß eine Runde und hält am Bahnhof
  P.toytrain = o => {
    const w = o.w * T, d = o.d * T, N = 28, frames = [], rl = R('#8a8a90', 5), sl = R('#7a5030', 5);
    const cx = w / 2, cy = d / 2, ax = w / 2 - 5, az = d / 2 - 5, pos = t => [cx + Math.cos(t) * ax, cy + Math.sin(t) * az];
    const cars = [['#2a3a2a', 1], ['#c84040', 0], ['#3a6ab0', 0], ['#e0b040', 0]];
    for (let f = 0; f < N; f++) frames.push(mk(w, d + 8, (p, X, Y) => {
      const y0 = Y + 8, P2 = (x, y) => [X + x, y0 + y];
      for (let t = 0; t < 6.28; t += .26) { const [x, y] = pos(t); const [qx, qy] = P2(x, y); p.rect(qx - 2, qy - 1, 4, 2, sl[2]); }
      for (const off of [-2, 2]) for (let t = 0; t < 6.28; t += .01) { const x = cx + Math.cos(t) * (ax + off), y = cy + Math.sin(t) * (az + off * .6); const [qx, qy] = P2(x, y); p.set(qx, qy, rl[off < 0 ? 4 : 2]); }
      // Bahnhof
      const [bx, by] = P2(cx + 12, cy - az - 3); p.rect(bx - 3, by - 14, 10, 10, (i, j) => p.rv(R('#f2e0b0', 5), .6, i, j)); p.poly([[bx - 5, by - 13], [bx + 2, by - 19], [bx + 9, by - 13]], R('#c0503a', 6), { v: .5 }); p.rect(bx, by - 9, 3, 5, R('#5a3a2a', 4)[2]);
      const t0 = (f / N) * Math.PI * 2;
      cars.slice().reverse().forEach(([c, loco], k) => {
        const t = t0 - (cars.length - 1 - k) * .42, [x, y] = pos(t), [qx, qy] = P2(x, y), r = R(c, 6);
        blk(p, Math.round(qx - 4), Math.round(qy - 7), 8, 3, 4, r, { top: .75 });
        for (const wx of [-3, 2]) p.rect(Math.round(qx + wx), Math.round(qy), 2, 1, [180, 40, 40]);
        if (loco) { p.rect(Math.round(qx - 1), Math.round(qy - 11), 2, 4, r[1]); p.rect(Math.round(qx + 1), Math.round(qy - 9), 3, 3, r[4]); const s = (f % 4) / 4; p.ell(qx - 1 - s * 3, qy - 13 - s * 4, 1.4 + s * 1.5, 1.2 + s, R('#f4f2ee', 4), { alpha: 220 - s * 120 }); }
      });
    }, 2, 12));
    return Object.assign({}, frames[0], { frames, idle: 0, boost: 4, decay: .7, settle: 6 });
  };

  // Spielzeugregal mit Puppen, Teddy, Bauklötzen und Ball
  P.toyshelf = o => {
    const w = o.w * T, d = o.d * T, h = Math.round(1.25 * VH), wr = R(o.wood || '#e8d8b8', 8), g = rng(4);
    return mk(w, d + h, (p, X, Y) => {
      shadow(p, X - 2, Y + d + h - 6, w + 4, 10, 90);
      woodBlk(p, X, Y, w, d, 2, o.wood || '#e8d8b8', 3);
      p.rect(X, Y + d + 2, w, h - 2, (i, j) => p.rv(wr, .22, i, j));
      const sh = [Y + d + 2 + Math.round((h - 2) / 2), Y + d + h - 3];
      for (const sy of sh) p.rect(X, sy, w, 3, (i, j) => p.rv(wr, j === sy ? .8 : .5, i, j));
      p.rect(X, Y + d, 3, h, (i, j) => p.rv(wr, .6, i, j)); p.rect(X + w - 3, Y + d, 3, h, (i, j) => p.rv(wr, .4, i, j));
      // oben: Puppe, Teddy, Bücher
      const s1 = sh[0];
      p.ell(X + 9, s1 - 9, 3, 3, R('#f6d2b2', 5)); p.ell(X + 9, s1 - 11, 3.4, 2, R('#e8b040', 5)); p.poly([[X + 5, s1], [X + 13, s1], [X + 11, s1 - 6], [X + 7, s1 - 6]], R('#e06a8a', 6), { sh: 'cyl' });
      p.ell(X + 21, s1 - 5, 4.5, 4.5, R('#b8804a', 6), { rim: .1 }); p.ell(X + 21, s1 - 11, 3.6, 3.2, R('#b8804a', 6)); for (const s of [-1, 1]) p.ell(X + 21 + s * 3, s1 - 14, 1.4, 1.4, R('#b8804a', 6)); p.set(X + 20, s1 - 11, [30, 20, 20]); p.set(X + 22, s1 - 11, [30, 20, 20]); p.rect(X + 19, s1 - 8, 5, 1, [200, 50, 60]);
      for (let k = 0; k < 4; k++) p.rect(X + 28 + k * 3, s1 - 10 + (k % 2), 2, 10 - (k % 2), R(['#3a6ab0', '#d84a4a', '#4a8a4a', '#e0b040'][k], 5)[3]);
      // unten: Bauklötze, Ball, Kreisel
      const s2 = sh[1];
      for (const [bx, by, c] of [[6, 0, '#d84a4a'], [12, 0, '#3a6ab0'], [9, -6, '#e0b040'], [18, 0, '#4a9a5a']]) blk(p, X + bx, s2 + by - 6, 5, 1, 5, R(c, 6), { top: .8 });
      p.ell(X + w - 12, s2 - 5, 5, 5, R('#e85a5a', 6), { spec: 1 }); p.rect(X + w - 17, s2 - 6, 10, 1, [250, 246, 230]);
      void g;
    });
  };

  // Kleine Sprites
  S.teddy = () => sprite(16, 20, p => { const b = R('#b8804a', 6); p.ell(8, 14, 5, 5, b, { rim: .1 }); p.ell(8, 7, 4, 3.6, b); for (const s of [-1, 1]) { p.ell(8 + s * 3.4, 4, 1.6, 1.6, b); p.ell(8 + s * 5, 13, 1.8, 2.6, b); } p.set(7, 7, [30, 20, 20]); p.set(9, 7, [30, 20, 20]); p.rect(6, 10, 5, 1, [60, 100, 200]); }, 8);
  S.catBasket = () => sprite(30, 18, p => { const wk = R('#c8a060', 7); p.ell(15, 15, 14, 3, [[20, 12, 10], [20, 12, 10]], { v: 0, alpha: 70 }); p.ell(15, 10, 13, 6, wk, { rim: .1 }); p.ell(15, 8, 10.5, 3.6, R('#c86a7a', 6), { v: .55 }); for (let x = 3; x < 28; x += 3) p.line(x, 9, x + 1, 15, wk[2]); p.ell(18, 7, 3, 1.6, R('#8a7a66', 5), { v: .5 }); }, 15);
  S.dollTea = () => sprite(22, 12, p => { const pc = R('#f6e8f0', 6); p.ell(11, 8, 10, 2.6, R('#e8d4c0', 5), { flat: true }); p.ell(10, 5, 3, 2.6, pc, { spec: 1 }); p.rect(8, 5, 5, 1, [210, 90, 120]); for (const x of [4, 17]) p.ell(x, 7, 2, 1.4, pc); }, 11);
  S.bouquet = () => sprite(16, 22, p => { const g = rng(8); for (let i = 0; i < 12; i++) p.ell(3 + g() * 10, 3 + g() * 7, 1.8, 1.8, R(['#f2eee6', '#e8a0c0', '#c8a0e8'][i % 3], 5)); p.ell(8, 15, 3.4, 5, R('#f2eee6', 6), { spec: 1 }); p.rect(6, 12, 4, 1, R('#4a72b8', 5)[3]); }, 8);
})();
