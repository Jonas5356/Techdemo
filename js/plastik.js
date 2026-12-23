'use strict';
/* Plastische Malerei: Körper aus runden Formen, von einer Lampe beleuchtet und erst dann in Pixel gesetzt.
   Wird nur für die „Dämonen“ der Holzkirche verwendet. Alles andere im Spiel ist flach gemalt. */
(() => {
  const { fbm, hash } = G.noise;
  const smin = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * .25; };
  // Formen: { a, b, r1, r2 } Kapsel · { e, r } Ellipsoid · { q, h, r } Kasten; k = Weichheit, s = ausschneiden, m = Stoff
  const dist = (f, x, y, z) => {
    if (f.a) { const [ax, ay, az] = f.a, dx = f.b[0] - ax, dy = f.b[1] - ay, dz = f.b[2] - az, px = x - ax, py = y - ay, pz = z - az, t = Math.max(0, Math.min(1, (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz || 1))); return Math.hypot(px - dx * t, py - dy * t, pz - dz * t) - (f.r1 + (f.r2 - f.r1) * t); }
    if (f.e) { const px = (x - f.e[0]) / f.r[0], py = (y - f.e[1]) / f.r[1], pz = (z - f.e[2]) / f.r[2], k0 = Math.hypot(px, py, pz), k1 = Math.hypot(px / f.r[0], py / f.r[1], pz / f.r[2]); return k1 < 1e-6 ? -Math.min(...f.r) : k0 * (k0 - 1) / k1; }
    const qx = Math.abs(x - f.q[0]) - f.h[0], qy = Math.abs(y - f.q[1]) - f.h[1], qz = Math.abs(z - f.q[2]) - f.h[2]; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(0, Math.max(qx, qy, qz)) - (f.r || 0);
  };
  const box = f => { const e = (f.k || 1) + 2; if (f.a) { const r = Math.max(f.r1, f.r2) + e; return [Math.min(f.a[0], f.b[0]) - r, Math.min(f.a[1], f.b[1]) - r, Math.max(f.a[0], f.b[0]) + r, Math.max(f.a[1], f.b[1]) + r]; } const c = f.e || f.q, r = f.r && f.r.length ? f.r : f.h.map(v => v + (f.r || 0)); return [c[0] - r[0] - e, c[1] - r[1] - e, c[0] + r[0] + e, c[1] + r[1] + e]; };
  const feld = (F, x, y, z) => { let d = 1e9; for (const f of F) { const q = dist(f, x, y, z); d = f.s ? -smin(-d, q, f.k || .5) : smin(d, q, f.k || .5); } return d; };
  // Drehen um einen Punkt: gier (Blick zur Seite), nick (Blick nach unten), roll (Kopf schief)
  G.drehe = (F, [cx, cy, cz], gier = 0, nick = 0, roll = 0) => { const cg = Math.cos(gier), sg = Math.sin(gier), cn = Math.cos(nick), sn = Math.sin(nick), cr = Math.cos(roll), sr = Math.sin(roll); const t = ([x, y, z]) => { x -= cx; y -= cy; z -= cz; [y, z] = [y * cn + z * sn, -y * sn + z * cn]; [x, z] = [x * cg + z * sg, -x * sg + z * cg]; [x, y] = [x * cr - y * sr, x * sr + y * cr]; return [x + cx, y + cy, z + cz]; }; return F.map(f => f.a ? { ...f, a: t(f.a), b: t(f.b) } : { ...f, [f.e ? 'e' : 'q']: t(f.e || f.q) }); };
  G.setze = (F, s, ox, oy, oz = 0) => { const t = ([x, y, z]) => [x * s + ox, y * s + oy, z * s + oz], m = v => v === undefined ? undefined : Array.isArray(v) ? v.map(q => q * s) : v * s; return F.map(f => { const n = { ...f, k: (f.k || .5) * s }; if (f.a) { n.a = t(f.a); n.b = t(f.b); n.r1 = f.r1 * s; n.r2 = f.r2 * s; } else if (f.e) { n.e = t(f.e); n.r = m(f.r); } else { n.q = t(f.q); n.h = m(f.h); n.r = m(f.r); } return n; }); };
  /* o: stoffe {name:{r:Ramp,spec,rau,hell,ring}}, licht [x,y,z], amb, saum (Gegenlicht), z (Tiefe), roh(x,y,v,m) → Farbe oder null */
  G.plastik = (p, F, o) => {
    const L = o.licht || [-.52, -.58, .63], ln = Math.hypot(...L), lx = L[0] / ln, ly = L[1] / ln, lz = L[2] / ln, zo = o.z || 90, zu = -(o.tief || 90), amb = o.amb ?? .13, saum = o.saum ?? .22, B = F.map(box), [x0, y0, x1, y1] = o.rect || [0, 0, p.w, p.h], um = o.massstab || 1;
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (o.maske && !o.maske(i, j)) continue;
      const N = F.filter((f, k) => i >= B[k][0] && i <= B[k][2] && j >= B[k][1] && j <= B[k][3]); if (!N.some(f => !f.s)) continue;
      let z = zo, d = 0, n = 0; for (; n < 70; n++) { d = feld(N, i, j, z); if (d < .06) break; z -= d * .86; if (z < zu) break; } if (d >= .3) continue;
      let m = null, best = 1e9; for (const f of N) if (!f.s) { const q = dist(f, i, j, z) + (f.zurueck || 0); if (q < best) { best = q; m = f; } }
      const st = o.stoffe[m.m || 'haut'], e = .45, bu = (x, y) => (fbm(x / (2.6 * um), y / (2.6 * um), 1200) - .5) * (st.rau ?? .5) * um * 1.1 + (fbm(x / (9 * um), y / (7 * um), 1201) - .5) * (st.rau ?? .5) * um * 2.2 + (st.fell ? (fbm(x / (.8 * um), y / (4.5 * um), 1202) - .5) * st.fell * um : 0);
      let nx = feld(N, i + e, j, z) - feld(N, i - e, j, z) + (bu(i + 1, j) - bu(i - 1, j)) * .45, ny = feld(N, i, j + e, z) - feld(N, i, j - e, z) + (bu(i, j + 1) - bu(i, j - 1)) * .45, nz = feld(N, i, j, z + e) - feld(N, i, j, z - e); const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      let sch = 1, t = 2.2 * um; for (let q = 0; q < 16 && t < 60 * um; q++) { const h = feld(F, i + lx * t + nx, j + ly * t + ny, z + lz * t + nz); if (h < .05) { sch = 0; break; } sch = Math.min(sch, 7 * h / t); t += Math.max(1, h); }
      let ao = 0; for (const s of [1.4, 3, 6]) ao += Math.max(0, s * um - feld(N, i + nx * s * um, j + ny * s * um, z + nz * s * um)) / (s * um) / 3;
      const df = Math.max(0, nx * lx + ny * ly + nz * lz), hx = lx, hy = ly, hz = lz + 1, hl = Math.hypot(hx, hy, hz), sp = Math.pow(Math.max(0, (nx * hx + ny * hy + nz * hz) / hl), st.eng || 22) * (st.spec ?? .25) * sch, rim = Math.pow(1 - Math.max(0, nz), 2.4) * Math.max(0, nx * .9 + .1) * saum;
      let v = amb * (1 - ao * .9) + df * sch * (.78 - ao * .25) + sp + rim * (1 - ao * .6); if (m.ring) { const f = m, dx = f.b[0] - f.a[0], dy = f.b[1] - f.a[1], dz = f.b[2] - f.a[2], tt = ((i - f.a[0]) * dx + (j - f.a[1]) * dy + (z - f.a[2]) * dz) / Math.hypot(dx, dy, dz); v += Math.sin(tt / um * m.ring) * .1; } v = Math.pow(Math.max(0, v * (st.hell || 1)), .84);
      const c = o.roh ? o.roh(i, j, v, m, nz) : p.rv(st.r, v, i, j, .7); if (c) { p.set(i, j, c); }
    }
  };

  /* ---------- Das Modell. In allen Bildern dasselbe ---------- */
  const S = (s, f) => [-1, 1].flatMap(q => f(q));
  G.modell = {
    // Kopf um (0, 22, 0); schmal, lang, mit Menschenaugen
    kopf: (o = {}) => { const bl = o.blick || [0, 0]; return [
      { e: [0, 12, -3], r: [9.6, 11, 11.5], k: 2 }, { a: [0, 15, 4], b: [0, 31, 8.4], r1: 6.4, r2: 4.3, k: 5 }, ...S(1, q => [{ a: [q * 7.2, 19.5, 2.6], b: [q * 3.4, 28.5, 7.4], r1: 2.7, r2: 1.9, k: 3.4 }]), { a: [0, 31, 4.6], b: [0, 37.4, 5.6], r1: 5, r2: 3.5, k: 4 },
      ...S(1, q => [{ a: [q * 1.4, 13.2, 8.8], b: [q * 7.6, 12.4, 5.6], r1: 1.9, r2: 1.7, k: 2.6 }]), { a: [0, 16, 8.6], b: [0, 29.6, 12.6], r1: 1.7, r2: 2.5, k: 2.6 }, ...S(1, q => [{ e: [q * 2.2, 29.8, 11.6], r: [1.7, 1.6, 2], k: 1.6 }]),
      ...S(1, q => [{ s: 1, e: [q * 4.9, 17.4, 9.6], r: [3.1, 2.3, 3.4], k: 1.6 }, { e: [q * 4.8, 17.5, 6.1], r: [2.7, 2.5, 2.7], k: .3, m: 'auge' }, { a: [q * 2.5, 16.2, 8.7], b: [q * 7.1, 16.5, 6.7], r1: .75, r2: .75, k: .9 }, { a: [q * 2.6, 19.4, 8.3], b: [q * 6.9, 19.5, 6.6], r1: .7, r2: .6, k: 1 }, { e: [q * 4.8 + bl[0], 17.6 + bl[1], 8.1], r: [1.15, 1.35, .9], k: .1, m: 'iris', zurueck: -.5 }]),
      ...S(1, q => [{ s: 1, e: [q * 1.7, 31.4, 13.9], r: [.8, 1, 1.4], k: .7 }, { s: 1, a: [0, 34.6, 10.4], b: [q * 5.4, 33.2, 6.2], r1: .5, r2: .4, k: .7 }]),
      ...S(1, q => [{ a: [q * 8.6, 14, -2], b: [q * 16, 18.4, -3.4], r1: 2.2, r2: 2.7, k: 2 }, { a: [q * 16, 18.4, -3.4], b: [q * 21.5, 24.6, -3], r1: 2.7, r2: .7, k: 1.4 }, { s: 1, a: [q * 12, 17, .6], b: [q * 19.6, 23, -1], r1: 1, r2: .6, k: 1.2 }]),
      ...S(1, q => [[[4.6, 5, 1], [7.4, -3.4, -2], 3, 2.6], [[7.4, -3.4, -2], [12.4, -9.4, -7], 2.6, 1.9], [[12.4, -9.4, -7], [18.4, -11, -12], 1.9, .7]].map(([a, b, r1, r2]) => ({ a: [q * a[0], a[1], a[2]], b: [q * b[0], b[1], b[2]], r1, r2, k: .8, m: 'horn', ring: 2.6 })))]; },
    hals: () => [{ a: [0, 30, -5], b: [0, 52, -7], r1: 5, r2: 6.4, k: 5 }, ...S(1, q => [{ a: [q * 3.6, 33, -1.6], b: [q * 2.2, 51.5, .4], r1: 1, r2: 1.1, k: 2.4 }])],
    rumpf: () => [{ a: [-18.5, 55, -6], b: [18.5, 55, -6], r1: 5.2, r2: 5.2, k: 8 }, { e: [0, 67, -5], r: [15, 19, 10], k: 6 }, ...S(1, q => [{ a: [q * 1.8, 53, 1.4], b: [q * 17.5, 50.8, -1], r1: 1.2, r2: 1.4, k: 2 }, ...[0, 1, 2, 3, 4].map(k => ({ a: [q * 2.2, 61 + k * 4.7, 5.3 - k * .25], b: [q * (13.4 - k * .5), 63 + k * 5.4, -1.6], r1: .75, r2: .95, k: 1.6 }))]), { a: [0, 56, 3.6], b: [0, 77, 4.6], r1: .9, r2: .7, k: 2.4 }, { e: [0, 91, -5.6], r: [9.4, 14, 6.6], k: 6 }, { e: [0, 104, -4], r: [13.5, 8, 8.6], k: 6 }],
    beine: () => S(1, q => [{ a: [q * 8, 104, 0], b: [q * 15.5, 105.5, 32], r1: 7.4, r2: 5.6, k: 4, m: 'fell' }, { a: [q * 15.5, 106, 32], b: [q * 13, 125, 29], r1: 5.2, r2: 3.8, k: 3, m: 'fell' }, { a: [q * 13, 125, 29], b: [q * 12.6, 143, 26], r1: 3.8, r2: 2.4, k: 3 }, { a: [q * 12.6, 144.5, 26], b: [q * 14.6, 147.5, 36], r1: 2.6, r2: 2.6, k: 2 }, ...[0, 1, 2, 3, 4].map(k => ({ a: [q * (12 + k * 1.5), 147.6, 37], b: [q * (12.2 + k * 1.8), 148.6, 42 - k * .7], r1: 1, r2: .8, k: .6 }))]),
    arme: () => S(1, q => [{ a: [q * 21, 56, -5], b: [q * 25.4, 82, -3], r1: 4.4, r2: 2.9, k: 3.4 }, { a: [q * 25.4, 82, -3], b: [q * 9, 98.5, 24], r1: 3.2, r2: 2, k: 1.8 }, { e: [q * 6.4, 100, 27.4], r: [4.4, 3.8, 2.6], k: 2 }, ...[0, 1, 2, 3].flatMap(f => { const y = 97.4 + f * 3.4 + (q > 0 ? 1.7 : 0); return [{ a: [q * 5, 98.4 + f * 1.4, 29], b: [-q * 2, y, 32], r1: 1.2, r2: 1.15, k: .5 }, { a: [-q * 2, y, 32], b: [-q * 8.4, y + 1.4, 30.4], r1: 1.15, r2: .75, k: .3 }]; })]),
    schemel: () => [{ q: [0, 114, -2], h: [17, 1.6, 12], r: .8, m: 'holz' }, ...S(1, q => [{ a: [q * 13, 115, 6], b: [q * 17, 148, 9], r1: 1.8, r2: 1.6, m: 'holz' }])],
  };
  G.modell.sitzend = (gier = 0, nick = 0, roll = 0, blick) => { const M = G.modell; return [...G.drehe(M.kopf({ blick }), [0, 30, -5], gier, nick, roll), ...M.hals(), ...M.rumpf(), ...M.arme(), ...M.beine(), ...M.schemel()]; };
  // Stehend oder gebückt: arme/beine als Gelenke [Ellbogen, Hand] und [Knie, Fuß]
  G.modell.steh = (o) => { const M = G.modell; return [...G.drehe(M.kopf({ blick: o.blick }), [0, 30, -5], ...(o.kopf || [])), ...M.hals(), ...M.rumpf(), ...[-1, 1].flatMap((q, n) => { const [e, h] = o.arme[n], [k, f] = o.beine[n]; return [{ a: [q * 21, 56, -5], b: e, r1: 4.4, r2: 2.9, k: 3.4 }, { a: e, b: h, r1: 3.1, r2: 1.9, k: 1.6 }, ...M.hand(h, o.greif && o.greif[n] || [0, 1, 0]), { a: [q * 8, 104, -3], b: k, r1: 7, r2: 4.6, k: 4, m: 'fell' }, { a: k, b: f, r1: 4.2, r2: 2.3, k: 2.6, m: 'fell' }, { a: f, b: [f[0] + (o.zeh || q * 2), f[1] + 2.4, f[2] + 9], r1: 2.5, r2: 1.8, k: 2 }]; })]; };
  // Hand mit langen Fingern: Mitte h, Richtung r
  G.modell.hand = (h, r, sp = 1) => { const quer = Math.abs(r[1]) > .6 ? [1, 0, 0] : [0, 1, 0], P = (t, s, z) => [h[0] + r[0] * t + quer[0] * s, h[1] + r[1] * t + quer[1] * s, h[2] + r[2] * t + z]; return [{ a: P(0, 0, 0), b: P(4, 0, 1), r1: 2.4, r2: 3, k: 2 }, ...[0, 1, 2, 3].flatMap(f => { const s = (f - 1.5) * 1.75 * sp; return [{ a: P(5, s, 1.6), b: P(10, s * 1.25, 4), r1: 1.05, r2: 1, k: .5 }, { a: P(10, s * 1.25, 4), b: P(14.6 - Math.abs(f - 1.4), s * 1.3, 2), r1: 1, r2: .55, k: .3 }]; }), { a: P(1, -2.6, 2), b: P(6.4, -6 * sp, 5), r1: 1.1, r2: .7, k: .6 }]; };
  const R = G.ramp, reihe = (...h) => h.map(q => G.hex('#' + q));
  G.modell.stoffe = {
    haut: { r: reihe('0c0a0c', '1a1416', '2a2020', '3d2f2c', '54423a', '6e5949', '8a725c', 'a68d72', 'c2aa8a', 'dcc8a6', 'f0e2c4'), spec: .22, eng: 18, rau: .55 }, fell: { r: reihe('0a0809', '161011', '241a18', '342621', '46342a', '5c4636', '755c46', '927658'), spec: .06, rau: .7, fell: 2.4 },
    horn: { r: reihe('0e0b0b', '1e1816', '322822', '4a3c30', '665442', '867258', 'a8946f', 'cab88e'), spec: .4, eng: 30, rau: .4 }, metall: { r: reihe('0e0c0a', '1e1812', '382a18', '5c4422', '866430', 'b08a44', 'd6b468', 'f6e4ac'), spec: .8, eng: 34, rau: .15 }, auge: { r: reihe('1a1212', '3a2a26', '6a5044', '9c8068', 'c4ae90', 'e2d4b6', 'fbf4de'), spec: .9, eng: 60, rau: 0, hell: 1.1 }, iris: { r: reihe('040304', '100a08', '24160e', '4a2e18', '8a5c2c', 'ffffff'), spec: 1.6, eng: 90, rau: 0, hell: .6 }, holz: { r: reihe('0c0908', '1c1410', '30221a', '483425', '644a34', '826348', 'a08060'), spec: .08, rau: .4, fell: 1 },
  };
})();
