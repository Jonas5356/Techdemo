'use strict';
/* Figuren: erwachsene Proportionen (gut fünf Köpfe hoch), matte Stoffe mit Falten, Gesichter als gesetzte Pixel, eigene Haltung je Figur.
   Bildgröße 40x68, 4 Richtungen (unten, oben, rechts, links) x 8 Bilder (0-5 Laufzyklus, 6-7 Atmen im Stand). */
(() => {
  const FW = 40, FH = 68, FOOT = 65, COLS = 8, INK = [38, 26, 34];
  G.FW = FW; G.FH = FH; G.FOOT = FOOT; G.COLS = COLS;
  const R = (c, n = 8, sp = .92, sat = .98) => G.ramp(c, n, sp, sat);
  // Stoff: wenige klare Tonflächen, Licht von links oben, Falten als [x0,y0,x1,y1,tiefe,breite]
  const cloth = (p, pts, r, o = {}) => { const lg = p.lg || 1, F = o.folds || [];
    p.poly(pts, r, { dith: o.dith ?? .18, sh: (x, y, u, t) => { u *= lg; let v = (o.b ?? .52) - u * (o.k ?? .17) - (u > .62 ? .1 : 0) - t * (o.fall ?? .08);
      for (const [x0, y0, x1, y1, dp, w = 1.5] of F) { const q = (y + .5 - y0) / (y1 - y0 || 1); if (q < 0 || q > 1) continue; const d = (x + .5 - x0 - (x1 - x0) * q) * lg, ww = w * (.45 + Math.sin(q * Math.PI * .8 + .3) * .6); if (d >= 0 && d < ww) v -= dp; else if (d < 0 && d > -ww * .9) v += dp * .55; }
      return v + (o.tex ? (G.noise.hash(x, y, 3) - .5) * o.tex : 0); } }); };
  const limb = (p, x1, y1, x2, y2, r1, r2, r, o = {}) => { p.pid++; const lg = p.lg || 1, dx = x2 - x1, dy = y2 - y1, ll = dx * dx + dy * dy || 1, len = Math.sqrt(ll), M = Math.max(r1, r2);
    for (let y = Math.floor(Math.min(y1, y2) - M); y <= Math.max(y1, y2) + M; y++) for (let x = Math.floor(Math.min(x1, x2) - M); x <= Math.max(x1, x2) + M; x++) { const qx = x + .5 - x1, qy = y + .5 - y1, t = Math.max(0, Math.min(1, (qx * dx + qy * dy) / ll)), rr = r1 + (r2 - r1) * t, ex = qx - dx * t, ey = qy - dy * t; if (Math.hypot(ex, ey) > rr) continue; const s = ex / rr * lg; let v = (o.b ?? .54) - s * .2 - (s > .5 ? .08 : 0) - t * (o.fall ?? .06); if (o.crease && Math.abs(t - o.crease) * len < .6) v -= .16; p.set(x, y, p.rv(r, v, x, y, .18)); } };
  G.mixc = (a, b) => { a = G.hex(a); return a.map((v, i) => (v + b[i]) >> 1); };
  // Gesichter als gesetzte Pixel: 0-6 Hauttöne, K Auge, i Iris, b Braue, m Mund, H/h/j Haar hell bis dunkel
  const FRONT = ['.3444332.', '.4554332.', '.2bb4bb1.', '32K454K21', '34435332.', '.4545232.', '.3431221.', '.3443321.', '.34mmm21.', '..344221.', '...3321..'];
  const SIDE = ['.hH34443..', 'hHHj4553..', 'hHHj44bb..', 'hHj343K4..', 'hj324444..', '.j2134454.', '..2234432.', '...22343..', '...12342..', '...12344..', '....11332.'];
  const face = (p, map, x0, y0, o) => { const sk = R(o.skin, 7, .74, .7), hr = R(o.hair, 7, .8), ir = G.shade(o.eyes, .9), br = G.shade(o.beardColor || o.hair, .62); map.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = row[i]; if (c === '.') continue; p.set(x0 + i, y0 + j, c === 'K' ? INK : c === 'i' ? ir : c === 'b' ? br : c === 'm' ? G.mixc(o.lip || '#9a5a50', sk[2]) : c === 'H' ? hr[4] : c === 'h' ? hr[3] : c === 'j' ? hr[1] : sk[+c]); } }); };

  /* ---------- Figur ---------- */
  function draw(o, dir, f, sit) {
    const p = new G.Pix(FW, FH), side = dir >= 2, lg = p.lg = dir === 3 ? -1 : 1, walk = f < 6 && !sit, ph = walk ? f / 6 * Math.PI * 2 : 0, sw = walk ? Math.sin(ph) : 0, cw = walk ? Math.cos(ph) : 0;
    const bob = walk ? (Math.abs(sw) > .5 ? 0 : -1) : 0, ub = (sit ? f % 2 : f === 7) ? 1 : 0, dn = o.short || 0, D = sit ? 11 : 0, X = x => 20.5 + x, Y = y => FOOT + y + (y < -26 ? bob + ub + D + dn : y <= -20 ? bob + dn : y < -8 ? bob : 0), P = a => a.map(([x, y]) => [X(x), Y(y)]), FL = a => a.map(([x0, y0, x1, y1, d, w]) => [X(x0), Y(y0), X(x1), Y(y1), d, w]);
    const sk = R(o.skin, 7, .74, .7), coat = R(o.coat, 8), legs = R(o.legs, 7), shoe = R(o.shoes, 6), woman = !!o.dress, wd = o.wide || 0;
    const hand = (x, y) => { p.rect(Math.round(X(x) - 1.5), Math.round(Y(y)), 3, 3, (i, j) => sk[Math.max(1, 5 - (i - Math.round(X(x) - 1.5)) - (j - Math.round(Y(y)) > 1 ? 1 : 0))]); p.set(X(x) - 1.5 + 2, Y(y) + 2, sk[1]); };
    /* Beine */
    const footF = (x, l) => { const y = FOOT - l; p.poly([[X(x - 2), y - 3], [X(x + 2), y - 3], [X(x + 2.6), y], [X(x - 2.6), y]], shoe, { dith: 0, sh: (a, b, u) => .5 - u * .2 + (b < y - 2 ? .2 : 0) }); };
    const legsF = () => { for (const s of [-1, 1]) { const l = Math.max(0, s * sw) * 3.4, x = s * 3.3, top = -26 + dn; footF(x + s * .3, l); cloth(p, [[X(x - 2.7), Y(top)], [X(x + 2.6), Y(top)], [X(x + 2.1), FOOT - 14 - l * .4], [X(x + 2.2), FOOT - 2.6 - l], [X(x - 2.2), FOOT - 2.6 - l], [X(x - 2.3), FOOT - 14 - l * .4]], legs, { b: .5 - l * .03, folds: [[X(x + .4), FOOT - 24, X(x + .2), FOOT - 4, .08, 1.2]] });
      if (o.boots) { const bt = R(o.boots, 7), y0 = FOOT - 14 - l; cloth(p, [[X(x - 2.8), y0], [X(x + 2.7), y0], [X(x + 2.1), y0 + 11.5], [X(x + 2.6), y0 + 14], [X(x - 2.6), y0 + 14], [X(x - 2.1), y0 + 11.5]], bt, { b: .46, k: .24, folds: [[X(x - .6), y0 + 8, X(x + 1.4), y0 + 10, .16, 1.4]] }); p.rect(Math.round(X(x - 2.8)), Math.round(y0), 5, 1, bt[5]); p.set(X(x - 1), y0 + 5, bt[6]); p.set(X(x - 1), y0 + 6, bt[6]); } } };
    const legS = (s, near) => { const st = s * sw * 6.2, l = Math.max(0, s * cw) * (walk ? 3.2 : 0), hx = 0, fx = walk ? st : s * .9, kx = (hx + fx) / 2 + (walk ? l * .7 + .6 : .4), ky = FOOT - 14 - l * .3, fy = FOOT - 3 - l, d = near ? 0 : -.16, lr = legs; const up = o.boots ? R(o.boots, 7) : lr;
      limb(p, X(hx), FOOT - 26 + dn, X(kx), ky, 3.5, 2.6, lr, { b: .52 + d }); limb(p, X(kx), ky, X(fx), fy, o.boots ? 2.8 : 2.5, 2.1, up, { b: .5 + d }); if (o.boots) p.rect(Math.round(X(kx) - 3), Math.round(ky), 6, 1, up[near ? 5 : 3]);
      p.poly([[X(fx - 2.4), fy], [X(fx + 1.8), fy], [X(fx + 5), fy + 2], [X(fx + 5), fy + 3], [X(fx - 2.6), fy + 3]], o.boots ? up : shoe, { dith: 0, sh: (a, b) => (b < fy + 1 ? .62 : .4) + d }); };
    // Sitzen: von vorn verkürzte Schenkel, von der Seite waagrecht; Füße immer am Boden
    const shins = () => { for (const s of [-1, 1]) { const x = s * 3.8, bt = o.boots ? R(o.boots, 7) : legs; footF(x + s * .3, 0); cloth(p, [[X(x - 2.4), FOOT - 11], [X(x + 2.4), FOOT - 11], [X(x + 2.1), FOOT - 2.6], [X(x - 2.1), FOOT - 2.6]], bt, { b: .44 }); } };
    const lap = () => { for (const s of [-1, 1]) { const x = s * 4; cloth(p, [[X(x - 3.2), FOOT - 15], [X(x - 2), FOOT - 17], [X(x + 2), FOOT - 17], [X(x + 3.2), FOOT - 15], [X(x + 3), FOOT - 10], [X(x + 1.6), FOOT - 8.6], [X(x - 1.6), FOOT - 8.6], [X(x - 3), FOOT - 10]], legs, { b: s < 0 ? .66 : .56, fall: .26 }); } };
    const legSit = near => { const d = near ? 0 : -.16, o2 = near ? 0 : 1.6, bt = o.boots ? R(o.boots, 7) : legs; limb(p, X(-2), FOOT - 13, X(9 + o2), FOOT - 12.4, 3.8, 3.1, legs, { b: .56 + d }); limb(p, X(9.4 + o2), FOOT - 11, X(9 + o2), FOOT - 3, 2.6, 2, bt, { b: .5 + d }); p.poly([[X(6.8 + o2), FOOT - 3], [X(11 + o2), FOOT - 3], [X(14 + o2), FOOT - 1], [X(14 + o2), FOOT], [X(6.6 + o2), FOOT]], o.boots ? bt : shoe, { dith: 0, sh: (a, b) => (b < FOOT - 2 ? .62 : .4) + d }); };
    const sleeve = R(o.sleeve || o.coat, 8);
    const arm = (sx, ex, ey, hx, hy, b = .54) => { limb(p, X(sx), Y(-40 + (o.drop || 0)), X(ex), Y(ey), 2.7, 2.3, sleeve, { b }); if (o.rolled) { limb(p, X(ex), Y(ey), X(hx), Y(hy), 1.9, 1.5, sk, { b: b + .04 }); p.rect(Math.round(X(ex) - 2), Math.round(Y(ey)), 4, 2, sleeve[5]); } else limb(p, X(ex), Y(ey), X(hx), Y(hy), 2.3, 1.9, sleeve, { b: b - .02, crease: .08 }); };
    /* Kopf */
    const head = () => {
      const hx = Math.round(20 + (o.hx || 0) * (side ? 1 : 0)), hy = Math.round(Y(-56 + (o.hy || 0))), hc = R(o.hatColor || '#444', 8), hr = R(o.hair, 7, .8);
      if (dir === 0) { p.rect(hx - 2, hy + 9, 5, 5, (i, j) => sk[j < hy + 12 ? 1 : i < hx ? 3 : 2]); face(p, FRONT, hx - 4, hy, o); if (!woman) { for (const s of [0, 8]) { p.set(hx - 4 + s, hy + 1, hr[2]); p.set(hx - 4 + s, hy + 2, hr[s ? 1 : 3]); } p.set(hx - 5, hy + 3, sk[4]); p.set(hx - 5, hy + 4, sk[3]); p.set(hx + 5, hy + 3, sk[2]); p.set(hx + 5, hy + 4, sk[1]); } }
      else if (side) { p.rect(hx - 3, hy + 9, 5, 5, (i, j) => sk[j < hy + 12 ? 1 : 2]); face(p, SIDE, hx - 5, hy, o); }
      else { p.rect(hx - 2, hy + 8, 5, 6, (i, j) => sk[i < hx ? 3 : 2]); p.ell(hx + .5, hy + 4.4, 5, 5.8, hr, { dith: .2, amb: .3, clip: (x, y) => y < hy + 9 }); for (let i = -3; i < 4; i += 2) p.set(hx + i, hy + 8, hr[1]); p.set(hx - 5, hy + 4, sk[4]); p.set(hx + 5, hy + 4, sk[2]); }
      if (o.bald) { const sh = side ? (x, y) => x < hx + 1 : () => true; for (let y = hy - 1; y < hy + 3; y++) for (let x = hx - 5; x < hx + 6; x++) { const u = (x + (side ? .5 : 0) - hx) / 5.4, v = (y - hy - 3) / 4.6; if (u * u + v * v > 1 || y > hy + (dir === 1 ? 3 : 1)) continue; p.set(x, y, sk[Math.max(1, Math.min(6, Math.round(4.6 - u * 2.2 - v * .8)))]); } if (dir === 1) p.ell(hx + .5, hy + 5, 5.2, 4.4, hr, { dith: .2, amb: .3, clip: (x, y) => y > hy + 2 && y < hy + 8 }); else if (side) { for (const [i, j, c] of [[-5, 2, 4], [-4, 2, 5], [-3, 2, 4], [-5, 3, 4], [-4, 3, 5], [-3, 3, 3], [-5, 4, 3], [-4, 4, 4], [-4, 5, 2], [-3, 4, 2]]) p.set(hx + i, hy + j, hr[c]); } else for (const s of [-5, 5]) for (let j = 1; j < 5; j++) p.set(hx + s, hy + j, hr[s < 0 ? 5 : 3]); }
      if (o.beard === 'full' && dir !== 1) { const b = R(o.beardColor, 7, .86); p.pid++; const L = o.beardL || 13; for (let y = hy + 6; y < hy + L; y++) for (let x = hx - 6; x < hx + 6; x++) { const j = y - hy, e = side ? x - hx - 1 : x - hx, w = side ? (j < 7 ? 3.4 : j < 11 ? 4 : 4 - (j - 10) * .9) : j < 7 ? 3 : j < 10 ? 4.4 : 4.4 - (j - 9) * .75; if (Math.abs(e) > w || (j === 6 && Math.abs(e) < 1 && !side)) continue; p.set(x, y, j === 8 && Math.abs(e - (side ? 2 : 0)) < 1.5 ? G.mixc(o.lip || '#9a5a50', b[1]) : p.rv(b, .6 - e * .06 * lg - (j - 6) * .03 + (((x * 3 + y) % 4) === 0 ? -.14 : 0), x, y, .2)); } if (!side) for (const s of [-4, 4]) { p.set(hx + s, hy + 5, b[3]); p.set(hx + s, hy + 6, b[3]); } else for (let j = 4; j < 8; j++) p.set(hx - 1, hy + j, b[3]); }
      if (o.glasses && dir !== 1) { const m = [176, 148, 92]; if (!side) { for (const [i, j] of [[-3, 4], [-1, 4], [1, 4], [3, 4], [0, 3]]) p.set(hx + i, hy + j, m); } else for (const [i, j] of [[1, 4], [3, 4]]) p.set(hx + i, hy + j, m); }
      if (o.beard === 'mustache' && dir !== 1) { const b = R(o.beardColor, 6); if (!side) { for (const [i, j, c] of [[-3, 7, 3], [-2, 6, 4], [-1, 6, 4], [0, 6, 2], [1, 6, 3], [2, 6, 2], [3, 7, 1], [-2, 7, 3], [-1, 7, 2], [0, 7, 1], [1, 7, 2], [2, 7, 1], [-3, 8, 2], [3, 8, 1]]) p.set(hx + i, hy + j, b[c]); } else for (const [i, j, c] of [[0, 7, 2], [1, 6, 3], [2, 6, 4], [3, 6, 4], [1, 7, 2], [2, 7, 3], [3, 7, 2], [0, 8, 1]]) p.set(hx + i, hy + j, b[c]); }
      if (o.hat === 'bowler') { const k = side ? -.5 : .5; p.poly([[hx + k - 5, hy], [hx + k - 5, hy - 3], [hx + k - 3.4, hy - 5.6], [hx + k + 3, hy - 5.6], [hx + k + 4.8, hy - 3], [hx + k + 5, hy]], hc, { dith: .2, sh: (x, y, u, t) => .56 - u * lg * .22 - t * .12 + (u * lg < -.2 && u * lg > -.7 && t < .4 ? .14 : 0) }); p.rect(Math.round(hx + k - 5), hy - 1, 10, 1, (i) => G.shade(o.band, i < hx ? 1 : .7)); p.rect(Math.round(hx + k - 7), hy, 15, 1, (i) => hc[(i - hx) * lg < 2 ? 5 : 3]); p.rect(Math.round(hx + k - 6), hy + 1, 13, 1, hc[1]); p.set(hx + k - 8, hy - 1, hc[5]); p.set(hx + k + 8, hy - 1, hc[2]); if (dir !== 1) for (let i = -4; i < 5; i++) { const c = p.get(hx + i, hy + 2); if (c) p.set(hx + i, hy + 2, G.shade(c, .78)); } }
      if (o.hat === 'cap') { const k = side ? -.5 : .5; cloth(p, [[hx + k - 5.4, hy + 1], [hx + k - 6.2, hy - 1], [hx + k - 4.4, hy - 3.8], [hx + k, hy - 4.8], [hx + k + 4.8, hy - 3.6], [hx + k + 6.2, hy - .6], [hx + k + 5.2, hy + 1]], hc, { b: .58, tex: .1, folds: [[hx + 1, hy - 4, hx + 3, hy, .1, 1.4]] }); p.rect(Math.round(hx + k) - 1, hy - 5, 2, 1, hc[5]); if (dir === 0) { p.rect(hx - 4, hy + 1, 9, 1, hc[2]); p.rect(hx - 3, hy + 2, 7, 1, hc[1]); } if (side) { p.rect(hx + 1, hy + 1, 7, 1, hc[3]); p.rect(hx + 3, hy + 2, 5, 1, hc[1]); } }
      if (o.hat === 'kepi') { const k = side ? -.5 : .5; cloth(p, [[hx + k - 5, hy + 1], [hx + k - 5.4, hy - 4], [hx + k - 4, hy - 5.4], [hx + k + 4, hy - 5.4], [hx + k + 5.4, hy - 4], [hx + k + 5, hy + 1]], hc, { b: .56, k: .2 }); p.rect(Math.round(hx + k - 5), hy - 1, 10, 2, (i, j) => G.shade(o.band, (i - hx) * lg < 1 ? 1 : .72)); p.rect(Math.round(hx + k - 4), hy - 5, 8, 1, hc[6]); if (dir === 0) { p.set(hx, hy - 3, [214, 176, 92]); p.set(hx + 1, hy - 3, [160, 120, 62]); p.rect(hx - 4, hy + 1, 9, 1, [58, 50, 58]); p.rect(hx - 3, hy + 2, 7, 1, [28, 22, 30]); } if (side) { p.rect(hx + 2, hy + 1, 6, 1, [58, 50, 58]); p.rect(hx + 3, hy + 2, 5, 1, [28, 22, 30]); } }
      if (woman) { const sc = R(o.scarf, 8, .86), dots = a => { for (const [i, j] of a) if (p.a(hx + i, hy + j)) { p.set(hx + i, hy + j, [226, 190, 120]); p.set(hx + i + 1, hy + j + 1, sc[1]); } };
        if (dir === 0) { const inF = (x, y) => ((x - hx) / 4.4) ** 2 + ((y - hy - 5) / 5.6) ** 2 < 1 && y > hy + 1; p.pid++; for (let y = hy - 3; y < hy + 16; y++) { const j = y - hy, w = j < 4 ? 6.4 * Math.sqrt(Math.max(0, 1 - ((4 - j) / 7.4) ** 2)) : j < 10 ? 6.4 + (j - 4) * .06 : 6.8 - (j - 10) * 1.15; for (let x = Math.ceil(hx - w); x <= hx + w; x++) { if (inF(x, y)) continue; const u = (x - hx) / 7; p.set(x, y, p.rv(sc, .54 - u * .24 - (j > 9 ? .08 : 0) + ((Math.round(x - hx + (j - 6) * .6 * Math.sign(x - hx)) % 4 === 0 && j > 3) ? -.14 : 0) + (j < -1 ? .06 : 0), x, y, .2)); } } for (let i = -3; i < 4; i++) p.set(hx + i, hy + 2 - (Math.abs(i) < 3 ? 1 : 0) + 1, hr[Math.abs(i) < 2 ? 3 : 2]); p.rect(hx - 1, hy + 12, 3, 2, (i, j) => sc[i < hx ? 6 : 3]); p.line(hx - 1, hy + 14, hx - 3, hy + 18, sc[4]); p.line(hx, hy + 14, hx - 2, hy + 18, sc[5]); p.line(hx + 1, hy + 14, hx + 3, hy + 17, sc[2]); dots([[-4, -1], [0, -2], [4, 0], [-5, 5], [6, 5], [-4, 10], [4, 10]]); }
        else if (side) { p.pid++; cloth(p, [[hx - 7, hy + 3], [hx - 6, hy - 1], [hx - 2, hy - 3.6], [hx + 1.6, hy - 2.6], [hx + 3, hy + 1], [hx + .5, hy + 4], [hx, hy + 9], [hx + 2.4, hy + 11.6], [hx - 1, hy + 14], [hx - 7, hy + 16], [hx - 9, hy + 11]], sc, { b: .55, folds: [[hx - 3, hy + 2, hx - 6, hy + 14, .13, 1.6], [hx - 1, hy + 5, hx - 2, hy + 13, .1, 1.2]] }); p.line(hx + 1, hy + 12, hx + 3, hy + 15, sc[3]); dots([[-4, 0], [-1, -2], [-6, 6], [-3, 9], [-6, 13], [0, 2]]); }
        else { cloth(p, [[hx - 6, hy + 4], [hx - 4.6, hy - 1.4], [hx + .5, hy - 3.4], [hx + 5.4, hy - 1.4], [hx + 7, hy + 4], [hx + 7.6, hy + 10], [hx + .5, hy + 20], [hx - 6.8, hy + 10]], sc, { b: .54, folds: [[hx - 2, hy + 5, hx - .5, hy + 17, .12, 1.6], [hx + 3, hy + 4, hx + 1.6, hy + 14, .12, 1.4]] }); dots([[-3, 0], [2, -1], [-4, 6], [1, 5], [4, 8], [-2, 11], [1, 15]]); } }
    };
    /* Kleidung */
    const vee = () => { const sh = R(o.shirt, 6), v = R(o.vest, 7); p.poly(P([[-3, -44], [3.2, -44], [2.6, -31], [-2.4, -31]]), v, { dith: .1, sh: (x, y, u) => .5 - u * .16 }); p.poly(P([[-2.4, -44.4], [2.6, -44.4], [.2, -37.5]]), sh, { v: .8, dith: 0 }); if (o.bowtie) { for (const i of [-2, -1, 1, 2]) p.set(20 + i, Y(-43), G.shade(o.bowtie, 1.2)); p.set(20, Y(-43), G.shade(o.bowtie, .8)); } else if (o.tie) { p.rect(20, Math.round(Y(-43)), 1, 7, (i, j) => G.shade(o.tie, j < Y(-41) ? 1.15 : .85)); p.set(19, Y(-43), G.shade(o.tie, 1.1)); p.set(21, Y(-43), G.shade(o.tie, .7)); } if (o.chain) for (const [i, j] of [[1, -34], [2, -33], [3, -34]]) p.set(20 + i, Y(j), [222, 184, 96]); for (let k = 0; k < 2; k++) p.set(20, Y(-35 + k * 3), [204, 168, 96]); };
    const swA = sw * 4;
    if (woman) {
      const dr = R(o.dress, 8), bo = R(o.bodice, 7), ap = R(o.apron, 8, .8);
      const hem = sw * 1.2;
      if (dir < 2) {
        for (const s of [-1, 1]) footF(s * 3.4, Math.max(0, s * sw) * 1.6);
        cloth(p, P([[-6, -27], [6.4, -27], [9.6, -17], [11 + hem, -3], [6, -2], [-6, -2], [-10.6 + hem, -3], [-9.2, -17]]), dr, { b: .5, folds: FL([[-3, -25, -7 + hem, -3, .16, 2], [-1, -24, -2 + hem, -2, .14, 1.8], [2, -25, 3.4 + hem, -2, .14, 2], [4.6, -24, 8 + hem, -3, .14, 1.8]]) });
        cloth(p, P([[-6.4, -41], [6.8, -41], [8, -37], [6.4, -26.4], [-6, -26.4], [-7.6, -37]]), bo, { b: .48 });
        if (dir === 0) { cloth(p, P([[-4.4, -28], [4.8, -28], [6.6 + hem, -7], [-6.2 + hem, -7]]), ap, { b: .66, k: .1, folds: FL([[-1.6, -27, -3 + hem, -8, .14, 1.4], [2, -26, 3 + hem, -8, .16, 1.6]]) }); p.rect(Math.round(X(-5)), Math.round(Y(-28)), 11, 1, ap[3]); for (let i = -6; i < 7; i += 2) p.set(X(i + hem), Y(-8), [150, 52, 50]); }
        else { p.rect(Math.round(X(-6)), Math.round(Y(-28)), 12, 1, ap[5]); p.poly(P([[-2, -28], [.4, -28], [-1, -19]]), ap, { v: .6 }); p.poly(P([[.2, -28], [2.6, -28], [2.4, -20]]), ap, { v: .45 }); }
        const a = dir === 0 ? [[-1, -8.6, -33, -2, -28], [1, 8.9, -33, 2.2, -28]] : [[-1, -8.8, -33, -6, -27], [1, 9, -33, 6.4, -27]];
        for (const [s, ex, ey, wx, wy] of a) { const k = walk ? s * sw * .8 : 0; limb(p, X(s * 6.6 + .2), Y(-38), X(ex), Y(ey), 2.9, 2.7, sleeve, { b: s < 0 ? .66 : .52 }); if (dir === 0) limb(p, X(ex), Y(ey), X(wx), Y(wy + k), 2.5, 1.7, sleeve, { b: s < 0 ? .62 : .5, crease: .2 }); }
        if (dir === 0) { p.rect(18, Math.round(Y(-29.5)), 6, 4, (i, j) => sk[i < 20 ? 4 : i === 21 ? 1 : 3]); p.rect(19, Math.round(Y(-26.5)), 4, 1, sk[2]); }
      } else {
        for (const s of [-1, 1]) { const fx = s * sw * 4, l = Math.max(0, s * cw) * (walk ? 1.4 : 0); p.rect(Math.round(X(fx - 2)), FOOT - 3 - l | 0, 6, 3, (i, j) => shoe[j < FOOT - 2 - l ? 4 : 2]); }
        cloth(p, P([[-5.4, -27], [4.6, -27], [7, -16], [8.6 + hem, -3], [2, -2], [-8.4 + hem, -2.6], [-7.6, -17]]), dr, { b: .5, folds: FL([[-3, -25, -5.4 + hem, -3, .16, 2], [0, -24, 0 + hem, -2, .14, 1.8]]) });
        cloth(p, P([[2.6, -28], [4.8, -28], [7.2, -16], [8.4 + hem, -7], [4 + hem, -6.4], [3, -17]]), ap, { b: .66, k: .1, folds: FL([[4, -26, 5.8 + hem, -7, .14, 1.4]]) });
        cloth(p, P([[-4, -41], [3, -41.5], [5.6, -36], [4.6, -26.6], [-5, -26.6], [-7, -34]]), bo, { b: .48 }); p.rect(Math.round(X(-5)), Math.round(Y(-28)), 10, 1, ap[4]);
        limb(p, X(-1), Y(-38), X(-2), Y(-31), 3, 2.7, sleeve, { b: .62 }); limb(p, X(-2), Y(-31), X(4.4), Y(-28 + sw * .6), 2.5, 1.7, sleeve, { b: .6, crease: .2 }); hand(6.4, -29.5 + sw * .6);
      }
      head(); p.inner(.9).outline(.28, [18, 10, 24]); let c = p.canvas(); return dir === 3 ? G.flipX(c) : c;
    }
    const hm = sit ? -10 : -(o.long || 16), rig = o.behind && !sit, collar = R(o.collarC || G.dk(o.coat, .62), 7), BR = [222, 180, 92], BD = [140, 100, 52], jerkin = o.jerkin, uni = o.uniform;
    const hemS = () => { const sh = R(o.shirt, 8, .8); if (!side) cloth(p, P([[-6.4, -26.5], [6.8, -26.5], [7.6, hm + 4], [-7.2, hm + 4]]), sh, { b: .58, folds: FL([[-2, -26, -3, hm + 4, .14, 1.6], [3, -26, 4, hm + 4, .14, 1.6]]) }); else cloth(p, P([[-5, -26.5], [5, -26.5], [6, hm + 4], [-6, hm + 4]]), sh, { b: .58, folds: FL([[0, -26, -1, hm + 4, .14, 1.6]]) }); };
    const arms = back => { for (const s of [-1, 1]) { const k = walk ? s * sw * (back ? 1 : -1) * 1.8 : 0, a = wd * .8; if (sit && !back) { arm(s * (7.4 + a), s * (9.2 + a), -31.5, s * 5.6, -27.4, s < 0 ? .6 : .48); hand(s * 4.8, -27.8); } else if (sit) arm(s * (7.4 + a), s * (9 + a), -31.5, s * 7.6, -27.4, s < 0 ? .58 : .48); else if (rig && !walk) { if (!back) arm(s * 7.6, s * 10.2, -32, s * 6.8, -26.5, s < 0 ? .58 : .46); else arm(s * 7.6, s * 10, -32, s * 2.4, -26, s < 0 ? .58 : .48); } else { arm(s * (7.4 + a), s * (9 + a), -32, s * (8.6 + a), -25 + k, s < 0 ? .58 : .46); hand(s * (8.6 + a), -24 + k); } } if (rig && !walk && back) p.rect(18, Math.round(Y(-27)), 5, 3, (i, j) => sk[i < 21 ? 4 : 2]); };
    if (!side) {
      const back = dir === 1, behind = rig && !walk; if (!sit) legsF(); else if (!back) shins();
      if (behind && !back) arms(false);
      if (jerkin) hemS();
      const h2 = jerkin ? (sit ? -27 : -25) : hm, by0 = sit ? -28 : -26, fl = jerkin ? 7 : 9.1, sw2 = jerkin ? 0 : sw * .8; cloth(p, P([[-3.2, -44], [3.6, -44], [7.6 + wd * .6, -42], [8.4 + wd, -37], [6.7 + wd * 1.7, -30], [fl + wd + sw2, h2], [-fl + .4 - wd + sw2, h2], [-6.3 - wd * 1.7, -30], [-8 - wd, -37], [-7.2 - wd * .6, -42]]), coat, { b: .55, tex: o.tweed || 0, folds: FL([[-4.6, -30, -6 + sw2, h2, .13, 1.8], [4, -30, 5.4 + sw2, h2, .13, 2], [-6, -38, -3.4, -31, .08, 1.4], [6, -38, 4, -31, .08, 1.4]]) });
      if (!back) {
        if (uni) { p.poly(P([[-3.6, -45.4], [4, -45.4], [3.8, -42.6], [-3.4, -42.6]]), collar, { v: .5, dith: 0 }); p.rect(17, Math.round(Y(-45)), 2, 2, G.shade(o.band, 1)); p.rect(22, Math.round(Y(-45)), 2, 2, G.shade(o.band, .8)); for (const bx of uni === 2 ? [17, 23] : [20]) for (let k = 0; k < 4; k++) { p.set(bx, Y(-41 + k * 3.4), BR); p.set(bx, Y(-41 + k * 3.4) + 1, BD); } p.line(20, Y(-28), 20 + sw2, Y(hm + .6), coat[1]); if (uni === 2) p.line(20, Y(-42), 20, Y(-29), coat[2]); if (o.bag) { p.line(14, Y(-41), 26, Y(-27), R('#6a4028', 6)[3]); p.line(14, Y(-40), 26, Y(-26), R('#6a4028', 6)[1]); if (!sit) { const by = Math.round(Y(-25)); p.rect(24, by, 6, 6, (i, j) => R('#7a4a2e', 6)[j === by ? 5 : j === by + 2 ? 1 : i < 26 ? 4 : 2]); p.set(27, by + 2, BR); } } }
        else {
          vee(); if (jerkin) { p.poly(P([[-2.2, -44], [2.6, -44], [2, h2], [-1.6, h2]]), R(o.shirt, 7, .8), { dith: .1, sh: (x, y, u) => .72 - u * .12 }); p.poly(P([[-1.4, -45], [1.8, -45], [.2, -39.5]]), sk, { v: .42, dith: 0 }); for (let y = -39; y < -26; y += 3) { p.set(20, Y(y), G.shade(o.trim || '#a03c38', 1)); p.set(21, Y(y + 1), G.shade(o.trim || '#a03c38', .8)); } if (o.fur) { const fr = R(o.fur, 6); for (let y = -44; y < -25; y++) { p.set(17, Y(y), fr[(y & 1) ? 5 : 4]); p.set(23, Y(y), fr[(y & 1) ? 3 : 2]); } for (let x = -7; x < 8; x++) p.set(20 + x, Y(by0) + 2, fr[x < 0 ? 4 : 2]); } p.rect(14, Math.round(Y(by0)), 13, 2, (i, j) => G.shade(o.belt || '#6a3a28', i < 19 ? 1.1 : .8)); }
          else { p.poly(P([[-3.4, -44.2], [-1.6, -44], [-.4, -34], [-.2, -31], [-4, -37]]), collar, { v: .56, dith: 0 }); p.poly(P([[3.8, -44.2], [2, -44], [.9, -34], [.7, -31], [4.4, -37]]), collar, { v: .36, dith: 0 });
            if (!sit) { p.line(20, Y(-31), 20 + sw2, Y(hm + .6), coat[1]); p.line(19, Y(-30), 19 + sw2, Y(hm + .6), coat[5]); for (let k = 0; k < 3; k++) p.set(22, Y(-29 + k * 4), collar[1]); for (const s of [-1, 1]) { const x = s < 0 ? 14 : 23; p.rect(x, Math.round(Y(-24)), 4, 1, coat[1]); p.rect(x, Math.round(Y(-25)), 4, 1, coat[s < 0 ? 6 : 4]); } } }
        }
        if (sit) lap();
      } else { p.poly(P([[-3.6, -44.6], [4, -44.6], [5, -42.4], [.2, -41.4], [-4.6, -42.4]]), jerkin ? coat : collar, { v: .5, dith: 0 }); p.line(20, Y(-41), 20, Y(-30), coat[2]); if (!jerkin) { p.rect(16, Math.round(Y(-30)), 9, 1, coat[2]); p.rect(16, Math.round(Y(-31)), 9, 1, coat[6]); p.set(17, Y(-30), uni ? BR : collar[1]); p.set(23, Y(-30), uni ? BR : collar[1]); if (!sit) p.line(20, Y(-26), 20 + sw2, Y(hm + .6), coat[1]); } else { p.rect(14, Math.round(Y(by0)), 13, 2, (i) => G.shade(o.belt || '#6a3a28', i < 19 ? 1.1 : .8)); if (o.fur) for (let x = -7; x < 8; x++) p.set(20 + x, Y(by0) + 2, R(o.fur, 6)[x < 0 ? 4 : 2]); } }
      if (!(behind && !back)) arms(back);
    } else {
      const behind = rig && !walk, st = o.stoop || 0; if (!behind && !sit && !o.noarm) { arm(st * .4, 0 - swA * .5, -32, 1.4 - swA, -25, .36); hand(1.4 - swA, -24); }
      if (sit) { legSit(false); legSit(true); } else { legS(-1, false); legS(1, true); }
      if (jerkin && !sit) hemS();
      const h2 = jerkin ? -25 : hm, fl = jerkin ? 5.2 : 6.8, sw2 = jerkin ? 0 : sw * .8; cloth(p, P(sit && !jerkin ? [[-3.4, -44], [2.4, -44], [4.8, -40], [5.6 + wd, -36], [5 + wd * 2, -29], [2.6, -17], [-.6, -12], [-2, -9], [-6.6, -9], [-5.2, -30], [-6, -37], [-5.2, -42]] : sit ? [[-3.4 + st, -44], [2.4 + st, -44], [4.8 + st, -40], [5.6, -36], [5, -27], [4.6, -15], [-5.6, -14], [-5.2, -30], [-6, -37], [-5.2 + st * .4, -42]] : [[-3.4 + st, -44], [2.4 + st, -44], [4.8 + st * .8, -40], [5.6 + wd + st * .4, -36], [4.8 + wd * 2, -30], [fl + wd + Math.abs(sw2) * 1.4, h2], [-fl - Math.abs(sw2) * 1.2, h2], [-5, -30], [-6 - st * .4, -37], [-5.2 + st * .4, -42]]), coat, { b: .55, tex: o.tweed || 0, folds: FL([[-2, -30, -4, h2, .14, 1.8], [2.6, -29, 3.6, h2, .12, 1.8]]) });
      if (uni) { p.poly(P([[-2.6, -45.4], [3, -45.4], [3.4, -42.8], [-2.8, -42.8]]), collar, { v: .5, dith: 0 }); p.rect(21, Math.round(Y(-45)), 2, 2, G.shade(o.band, .9)); for (let k = 0; k < 4; k++) p.set(X(4 + (k ? 1 : 0)), Y(-41 + k * 3.4), BR); if (o.bag && !sit) { p.line(18, Y(-43), 24, Y(-30), R('#6a4028', 6)[2]); } }
      else if (jerkin) { if (o.fur) { const fr = R(o.fur, 6); for (let y = -43; y < -26; y++) p.set(X(4.6 + st * .5), Y(y), fr[(y & 1) ? 4 : 3]); for (let x = -5; x < 6; x++) p.set(20 + x, Y(sit ? -27 : -25), fr[3]); } if (!sit) p.rect(15, Math.round(Y(-26)), 11, 2, (i) => G.shade(o.belt || '#6a3a28', i < 20 ? 1.1 : .8)); }
      else { p.poly(P([[.6, -45], [3, -44.4], [4.6, -36], [3.6, -36], [1, -41]]), collar, { v: .46, dith: 0 }); p.rect(Math.round(X(.6)), Math.round(Y(-45)), 2, 2, R(o.shirt, 6)[3]); if (!sit) p.rect(Math.round(X(.6)), Math.round(Y(-23)), 4, 1, coat[1]); }
      if (sit) { arm(-.6 + st * .4, -1.4, -31.5, 4.4, -28.4, .6); hand(5.8, -29); }
      else if (behind) { limb(p, X(-1), Y(-40), X(-4.4), Y(-32), 2.8, 2.4, sleeve, { b: .6 }); limb(p, X(-4.4), Y(-32), X(-6), Y(-27), 2.3, 1.9, sleeve, { b: .56, crease: .1 }); hand(-6.4, -27); } else if (!o.noarm) { arm(-.6 + st * .4, -1.2 + swA * .5, -32, .6 + swA, -24.8, .6); hand(.8 + swA, -24); }
      if (o.bag && !sit) { const by = Math.round(Y(-25)); p.rect(21, by, 5, 6, (i, j) => R('#7a4a2e', 6)[j === by ? 5 : j === by + 2 ? 1 : i < 23 ? 4 : 2]); }
    }
    head(); p.inner(.9).outline(.28, [18, 10, 24]); const c = p.canvas(); return dir === 3 ? G.flipX(c) : c;
  }

  // Axthiebe von der Seite: Schlag, Heben, Ausholen, oben, Schwung. Alle im Tal schlagen im selben Takt.
  const HIEB = [[10, -29, 23, -22], [11, -34, 21, -45], [8, -46, 9, -65], [2, -53, -9, -65], [10, -41, 25, -49]];
  G.CHOP = 2.8; G.chopPose = t => { const q = t % G.CHOP; return q < 1 ? 0 : q < 1.2 ? 1 : q < 1.45 ? 2 : q < 2.64 ? 3 : 4; };
  G.chopSheet = o => {
    o = Object.assign({ hatColor: '#3a3438', band: '#3a3438' }, o, { noarm: 1 }); o.beardColor = o.beardColor || o.hair; const body = draw(o, 2, 6, false), sl = R(o.sleeve || o.coat, 8), sk = R(o.skin, 7, .74, .7), wd = R('#a07a50', 7), ir = R('#8a8c96', 7), W = 84, H = 90, X = x => 42.5 + x, Y = y => 22 + FOOT + y;
    return HIEB.map(([hx, hy, ax, ay], k) => {
      const far = new G.Pix(W, H), near = new G.Pix(W, H), ax0 = k === 3 || k === 2 ? far : near, dx = ax - hx, dy = ay - hy, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = k === 3 ? uy : -uy, ny = k === 3 ? -ux : ux;
      const arm = (p, sx, b, tx, ty) => { const ex = (sx + tx) / 2 + (ty < -40 ? 3 : -1), ey = (-40 + ty) / 2 + (ty < -40 ? 2 : 3); limb(p, X(sx), Y(-40), X(ex), Y(ey), 2.7, 2.3, sl, { b }); limb(p, X(ex), Y(ey), X(tx), Y(ty), 1.9, 1.6, o.rolled ? sk : sl, { b: b + .04 }); p.ell(X(tx), Y(ty), 1.8, 1.8, sk, { v: b + .1 }); };
      arm(far, .4, .36, hx + ux * 5, hy + uy * 5); ax0.pid++; ax0.cap(X(hx - ux * 5), Y(hy - uy * 5), X(ax), Y(ay), 1.1, 1.1, wd, { v: .6 }); ax0.pid++; ax0.poly([[X(ax - ux * 2.4 - nx * 2), Y(ay - uy * 2.4 - ny * 2)], [X(ax + ux * 2 - nx * 2), Y(ay + uy * 2 - ny * 2)], [X(ax + ux * 3.6 + nx * 6), Y(ay + uy * 3.6 + ny * 6)], [X(ax - ux * 4 + nx * 6), Y(ay - uy * 4 + ny * 6)]], ir, { v: .72 }); arm(near, -.6, .6, hx, hy);
      for (const p of [far, near]) p.outline(.28, [18, 10, 24]); const [c, x] = G.cv(W, H); x.drawImage(far.canvas(), 0, 0); x.drawImage(body, 22, 22); x.drawImage(near.canvas(), 0, 0); return [c, G.flipX(c)];
    });
  };

  G.charSheet = (o, opt = {}) => {
    o = Object.assign({ skin: '#c89470', hair: '#4a3828', eyes: '#5a5a4a', coat: '#555555', legs: '#3a3638', shoes: '#2e221e', shirt: '#d8d0bc', vest: '#5a4a3a', hatColor: '#3a3438', band: '#3a3438' }, o); o.beardColor = o.beardColor || o.hair; const [c, x] = G.cv(FW * COLS, FH * 4);
    for (let d = 0; d < 4; d++) for (let f = 0; f < COLS; f++) x.drawImage(draw(o, d, f, opt.sit), f * FW, d * FH);
    return c;
  };
  // Katze (Mourek): 4 Laufbilder + Sitzen, nach rechts; links gespiegelt
  G.catSheet = () => {
    const [c, x] = G.cv(FW * 6, FH * 2), fur = R('#8a7a66', 6), dark = R('#4e4236', 5);
    for (let f = 0; f < 6; f++) {
      const p = new G.Pix(FW, FH), ph = f / 4 * Math.PI * 2;
      if (f < 4) {
        const k = Math.sin(ph) * 2.4;
        for (const [hx, fx, nr] of [[14, 14 - k, 0], [26, 26 + k, 0], [15, 15 + k, 1], [27, 27 - k, 1]]) p.cap(hx, 52, fx, 60, 1.6, 1.3, nr ? fur : dark);
        p.cap(10, 51, 4, 44 + Math.sin(ph) * 1.5, 1.6, 1.3, fur); p.cap(4, 44 + Math.sin(ph) * 1.5, 5, 38, 1.3, 1.2, fur);
        p.ell(20, 51, 10, 5.4, fur, { rim: .12 }); for (let i = 0; i < 4; i++) p.line(14 + i * 4, 46.5, 13 + i * 4, 52, dark[2]);
        p.ell(31, 46 + (f % 2), 5.2, 4.6, fur, { rim: .12 });
        p.poly([[27.5, 43 + (f % 2)], [29, 38 + (f % 2)], [31, 42 + (f % 2)]], fur); p.poly([[32, 42 + (f % 2)], [34.5, 38 + (f % 2)], [35, 43 + (f % 2)]], fur);
        p.rect(32, 45 + (f % 2), 2, 2, [196, 204, 70]); p.set(33, 46 + (f % 2), [30, 26, 20]); p.set(36, 48 + (f % 2), [210, 140, 130]);
      } else {
        p.cap(28, 60, 34, 58, 1.5, 1.2, fur);
        p.ell(20, 51, 7, 9, fur, { rim: .12 }); for (let i = 0; i < 4; i++) p.line(15, 46 + i * 3, 25, 46 + i * 3, dark[2]);
        p.ell(20, 39, 6, 5.2, fur, { rim: .12 }); p.poly([[14.5, 37], [15.5, 31.5], [18.5, 35]], fur); p.poly([[21.5, 35], [24.5, 31.5], [25.5, 37]], fur);
        for (const ex of [17, 22]) { p.rect(ex, 38, 2, 2, [196, 204, 70]); p.set(ex + 1, 38, [30, 26, 20]); }
        p.rect(19, 41, 2, 1, [210, 140, 130]); p.ell(17, 59, 2.4, 1.6, fur); p.ell(23, 59, 2.4, 1.6, fur);
      }
      p.inner(.86).outline(.3); const fc = p.canvas();
      x.drawImage(fc, f * FW, FOOT - 61); x.drawImage(G.flipX(fc), f * FW, FH + FOOT - 61);
    }
    return c;
  };
  // Wien, Bahn und Turzany. long: Saumhöhe, hy/hx/stoop: Kopfhaltung, behind: Hände im Rücken, jerkin: ärmellose Weste über dem Hemd
  G.CAST = {
    player: { skin: '#d8a684', hair: '#5a3c28', eyes: '#6a7a4a', coat: '#94694a', collarC: '#54382c', legs: '#4e453f', vest: '#8a7044', tie: '#8e2f34', shirt: '#e2dac8', hat: 'bowler', hatColor: '#40322e', band: '#7e3030', shoes: '#33241e', long: 16 },
    graf: { skin: '#d2a184', hair: '#d8d2c6', eyes: '#5a6a80', bald: true, beard: 'mustache', beardColor: '#dcd6ca', glasses: true, coat: '#34303a', collarC: '#24202a', legs: '#4a4650', vest: '#6c6a74', chain: true, shirt: '#e6dfd0', bowtie: '#2a262e', shoes: '#221c22', long: 13, hy: 1, hx: 1, stoop: 1 },
    wechsler: { skin: '#d2a080', hair: '#32282a', eyes: '#5e4c36', beard: 'full', beardColor: '#40332e', beardL: 15, hat: 'bowler', hatColor: '#26222a', band: '#39333c', coat: '#302d38', collarC: '#211e27', legs: '#33313a', vest: '#4a4252', shirt: '#ded6c6', tie: '#3a3240', chain: true, shoes: '#1e1a20', long: 9, wide: .8 },
    ostrowski: { skin: '#c89470', hair: '#4e4034', eyes: '#76785c', beard: 'mustache', beardColor: '#5c4a3a', hat: 'cap', hatColor: '#4a5038', coat: '#565c42', collarC: '#3a4a34', legs: '#4a4238', boots: '#3a2a22', shoes: '#3a2a22', vest: '#6e5c40', shirt: '#d8d0bc', tie: '#33302e', long: 20, tweed: .1, hy: -1, behind: true },
    stationmaster: { skin: '#d49c7c', hair: '#86684a', eyes: '#56646e', beard: 'mustache', beardColor: '#94765a', hat: 'kepi', hatColor: '#323a5a', band: '#a03a34', coat: '#3a4464', collarC: '#2a3048', legs: '#343850', shirt: '#ded6c6', uniform: 2, shoes: '#221c22', long: 20, wide: 1.6 },
    conductor: { skin: '#d2a082', hair: '#40322a', eyes: '#56543e', beard: 'mustache', beardColor: '#4a3a30', hat: 'kepi', hatColor: '#42424c', band: '#b08e48', coat: '#474754', collarC: '#32323c', legs: '#3a3a44', shirt: '#ded6c6', uniform: 1, bag: true, shoes: '#221c22', long: 20 },
    baeuerin: { skin: '#c08a68', hair: '#8a8478', eyes: '#5a4632', scarf: '#8e3a30', dress: '#544454', bodice: '#40343a', apron: '#d2c4a4', sleeve: '#d2c8b2', shoes: '#33261f', lip: '#8a5248', brow: '#6a6058', coat: '#40343a', legs: '#333333', hy: 4, hx: 1 },
    dido: { skin: '#bd8c6c', hair: '#d8d2c4', eyes: '#66746e', beard: 'full', beardColor: '#dcd6c8', beardL: 16, hat: 'bowler', hatColor: '#3a302c', band: '#7a302e', coat: '#8c6a48', jerkin: true, fur: '#d6c6a4', trim: '#96403a', belt: '#5e3a2a', sleeve: '#d4cab4', shirt: '#d4cab4', legs: '#b9ae98', shoes: '#5a4232', long: 16, short: 2, hy: 3, hx: 3, stoop: 2.4 },
    // Hlyboke
    holzknecht: { skin: '#c08a66', hair: '#5a4030', eyes: '#4a4e42', hat: 'cap', hatColor: '#6a3a32', coat: '#6a3c34', jerkin: true, belt: '#2a1e1a', sleeve: '#b8ac94', rolled: true, shirt: '#b8ac94', legs: '#4a4438', boots: '#2a201c', shoes: '#2a201c', beard: 'full', beardColor: '#5a4030', long: 15 },
    holzknecht2: { skin: '#cc9a74', hair: '#8a6a40', eyes: '#56685a', hat: 'bowler', hatColor: '#4a4a40', band: '#2e2a26', coat: '#46503e', jerkin: true, belt: '#3a2a20', sleeve: '#c0b69c', rolled: true, shirt: '#c0b69c', legs: '#5a5042', boots: '#2e241e', shoes: '#2e241e', long: 16 },
    koehler: { skin: '#8a6450', hair: '#3a3432', eyes: '#c8c4b8', hat: 'cap', hatColor: '#2e2a2a', coat: '#3a3434', jerkin: true, belt: '#241c1a', sleeve: '#6e665c', shirt: '#6e665c', legs: '#363030', boots: '#1e1816', shoes: '#1e1816', beard: 'full', beardColor: '#4a4442', beardL: 9, long: 17, stoop: 1.6, hy: 2 },
    bauer: { skin: '#b8845e', hair: '#5a4632', eyes: '#4e4a3a', hat: 'bowler', hatColor: '#9a8250', band: '#5a4630', beard: 'mustache', beardColor: '#6a5238', coat: '#c0b498', jerkin: true, belt: '#4a2e24', sleeve: '#c8bca0', rolled: true, shirt: '#c8bca0', legs: '#a89c84', boots: '#5a4636', shoes: '#5a4636', long: 18, stoop: 1 },
    bauer2: { skin: '#c4926c', hair: '#8a6a44', eyes: '#56625a', hat: 'cap', hatColor: '#5a5048', coat: '#6e6250', jerkin: true, belt: '#3a2a22', sleeve: '#c4b89c', rolled: true, shirt: '#c4b89c', legs: '#9a8e78', boots: '#4a382c', shoes: '#4a382c', long: 17 },
    baeuerin: { skin: '#c89470', hair: '#6a4c34', eyes: '#4e5a5a', scarf: '#b89a5a', dress: '#5a5248', bodice: '#4a4438', apron: '#a89a80', sleeve: '#c8bea4', shoes: '#5a4636', lip: '#9a5c50', brow: '#5a4230', coat: '#4a4438', legs: '#333333', hy: 3, hx: 1 },
    baeuerin2: { skin: '#d09c78', hair: '#8a6a48', eyes: '#5a6a6a', scarf: '#9a4038', dress: '#4e4a58', bodice: '#3e3a34', apron: '#b8ac94', sleeve: '#d0c6ae', shoes: '#5a4636', lip: '#a06054', brow: '#6a5038', coat: '#3e3a34', legs: '#333333', hy: 3, hx: 1 },
    aufseher: { skin: '#c08c6a', hair: '#3a302a', eyes: '#4a4a42', hat: 'bowler', hatColor: '#3a3230', band: '#7a3030', beard: 'mustache', beardColor: '#3a302a', coat: '#4a3e3a', collarC: '#8a7a64', vest: '#6a3a34', shirt: '#cfc4ac', legs: '#4e463e', boots: '#241c1a', shoes: '#241c1a', long: 19 },
    magd: { skin: '#d6a27e', hair: '#5a4030', eyes: '#5a6a6a', scarf: '#8a8c94', dress: '#4a4e5c', bodice: '#38343e', apron: '#d0c8b6', sleeve: '#c8bea8', shoes: '#3a2c28', lip: '#a06058', brow: '#4e382c', coat: '#38343e', legs: '#333333', hy: 1 },
    knecht: { skin: '#c08a66', hair: '#6a4a30', eyes: '#4e4a3a', hat: 'cap', hatColor: '#5a4e40', coat: '#4e4a40', jerkin: true, belt: '#2e2420', trim: '#5e5648', sleeve: '#c0b498', rolled: true, shirt: '#c0b498', legs: '#5a5046', boots: '#33261f', shoes: '#33261f', long: 14 },
    gaertner: { skin: '#b88462', hair: '#b8b0a2', eyes: '#54605a', beard: 'full', beardColor: '#b4ac9e', beardL: 11, hat: 'bowler', hatColor: '#8a7448', band: '#4a3a2a', coat: '#4a5442', collarC: '#3e4638', legs: '#54483a', vest: '#5e5240', shirt: '#b8ae98', boots: '#33261f', shoes: '#33261f', long: 12, hy: 3, hx: 2, stoop: 1.6 },
    hryts: { skin: '#c08c68', hair: '#d6d0c2', eyes: '#5e6a5a', beard: 'mustache', beardColor: '#dcd6c8', hat: 'bowler', hatColor: '#2e2a2c', band: '#6a2e30', coat: '#6a4e38', collarC: '#cbb994', legs: '#b4a88e', vest: '#8a6a48', shirt: '#d8ceb6', boots: '#3e2c24', shoes: '#3e2c24', long: 20, hy: 2, hx: 2, stoop: 1.4 },
    paraska: { skin: '#b88464', hair: '#c8c2b6', eyes: '#4a4a52', scarf: '#3e3a4c', dress: '#38343e', bodice: '#2e2a32', apron: '#6e6660', sleeve: '#bcb29c', shoes: '#2a2220', lip: '#84524a', brow: '#8a8278', coat: '#2e2a32', legs: '#333333', hy: 6, hx: 2 },
    olena: { skin: '#d8a27e', hair: '#7a5636', eyes: '#5a7a86', scarf: '#dcd8d2', dress: '#8a3e3a', bodice: '#3c4a3e', apron: '#e0d6be', sleeve: '#e0d8c4', shoes: '#4a3226', lip: '#a85a52', brow: '#6a4a34', coat: '#3c4a3e', legs: '#333333', hy: 1 },
    mychajlo: { skin: '#cea082', hair: '#8c8680', eyes: '#5a5e6a', bald: true, beard: 'full', beardColor: '#96908a', beardL: 14, coat: '#2e2c34', collarC: '#24222a', legs: '#2c2a30', vest: '#3a3840', shirt: '#d8d0c0', tie: '#2a2830', shoes: '#221c22', long: 7, hy: 0, stoop: .6 },
    kovalj: { skin: '#b8805e', hair: '#2e2624', eyes: '#4a3a2a', beard: 'full', beardColor: '#3a2c28', beardL: 12, hat: 'cap', hatColor: '#3e342e', coat: '#5a3c2a', jerkin: true, belt: '#2e2220', trim: '#6a5a48', sleeve: '#b8ac94', rolled: true, shirt: '#b8ac94', legs: '#4a4440', boots: '#2e2420', shoes: '#2e2420', long: 17, wide: 1.8 },
    vasyl: { skin: '#cf9c76', hair: '#b08a58', eyes: '#60728c', hat: 'cap', hatColor: '#564c3e', coat: '#4c4034', jerkin: true, belt: '#8a3a32', sleeve: '#d8cfba', rolled: true, shirt: '#d8cfba', legs: '#a89c84', boots: '#46342a', shoes: '#46342a', long: 17, short: 3 },
  };
})();
