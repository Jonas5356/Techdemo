// Plastische Vorzeichnung der Köpfe: liefert je Pixel Material, Licht, Normale, Tiefe. tusche.js zeichnet darüber.
// Die Gesichtszüge je Figur stehen unten in CH.
const M = { bg: 0, skin: 1, lip: 2, brow: 3, white: 4, iris: 5, pupil: 6, lash: 7, hair: 8, hat: 9, band: 10, coat: 11, lapel: 12, shirt: 13, vest: 14, tie: 15, scarf: 16, beard: 17, flower: 18, button: 19, stitch: 20, mouth: 21, glint: 22, teeth: 23, under: 24, petal: 25, glass: 26, fur: 27, trim: 28, peak: 29, strap: 30 };
const hyp = Math.hypot, mx = Math.max, mn = Math.min, abs = Math.abs, sq = v => v * v;
const smin = (a, b, k) => { const h = mx(k - abs(a - b), 0) / k; return mn(a, b) - h * h * k * .25; }, smax = (a, b, k) => -smin(-a, -b, k);
const ell = (x, y, z, a, b, c) => { const k0 = hyp(x / a, y / b, z / c), k1 = hyp(x / a / a, y / b / b, z / c / c); return k1 < 1e-6 ? -mn(a, b, c) : k0 * (k0 - 1) / k1; };
const cap = (x, y, z, ax, ay, az, bx, by, bz, r1, r2) => { const dx = bx - ax, dy = by - ay, dz = bz - az, qx = x - ax, qy = y - ay, qz = z - az, t = mx(0, mn(1, (qx * dx + qy * dy + qz * dz) / (dx * dx + dy * dy + dz * dz))); return hyp(qx - dx * t, qy - dy * t, qz - dz * t) - (r1 + (r2 - r1) * t); };
const hash = (a, b, c = 0) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vn = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j, s) * (1 - u) + hash(i + 1, j, s) * u) * (1 - v) + (hash(i, j + 1, s) * (1 - u) + hash(i + 1, j + 1, s) * u) * v; };
const rot = (yaw, pit, rol) => { const [a, b, c] = [yaw, pit, rol].map(v => v * Math.PI / 180), cy = Math.cos(a), sy = Math.sin(a), cp = Math.cos(b), sp = Math.sin(b), cr = Math.cos(c), sr = Math.sin(c);
  return (x, y, z) => { let X = x * cr + y * sr, Y = -x * sr + y * cr, Z = z; let Y2 = Y * cp + Z * sp, Z2 = -Y * sp + Z * cp; return [X * cy - Z2 * sy, Y2, X * sy + Z2 * cy]; }; };
function build(o) {
  const H = rot(o.yaw, o.pitch || 0, o.roll || 0), B = rot(o.byaw ?? o.yaw * .4, 0, 0), hp = o.head || [0, 0, 0]; let mat = 0, L = null;
  const w = o.w ?? 1, jaw = o.jaw ?? 1, len = o.len ?? 1, nose = o.nose ?? 1, hollow = o.hollow ?? 0, cheek = o.cheek ?? 1, age = o.age ?? 0, lidU = o.blink ? -.2 : o.lidU ?? .5, lidL = o.blink ? -.34 : o.lidL ?? -.62, es = o.eye ?? 1;
  const chinY = -9.6 * len, mouthY = -6.35 * len - .1, noseY = -3.5 * len * (o.noseL ?? 1), open = o.open || 0;
  const groove = (x, y, z, a, b, wd) => { const d = cap(x, y, z, ...a, ...b, 0, 0); return Math.exp(-sq(d / wd)); };
  function headD(x, y, z) {
    const ax = abs(x), s = x < 0 ? -1 : 1;
    let d = ell(x, y - 3.1, z + 1.5, 7.2, 8.3, 9);
    d = smin(d, ell(x, y + 2.2 * len, z - 2, 5.9 * w, 8 * len, 6.2), 2.4);
    d = smin(d, cap(ax, y, z, 5.3 * w, -4.6 * len, -.2, 1.7 * jaw, chinY + .3, 5.2, 1.9, 1.7), 2.2);
    d = smin(d, ell(x, y - chinY, z - 5.7, 2.1 * jaw, 1.7, 1.9), 1.8);
    d = smin(d, ell(ax - (o.soft ? 3.7 : 4.5) * w, y + (o.soft ? 3.1 : 2.7), z - (o.soft ? 5.1 : 5.3), o.soft ? 2.2 : 2.1, (o.soft ? 1.9 : 1.5) * cheek, 1.75 * cheek), o.soft ? 3.2 : 1.6); if (o.soft) d = smin(d, ell(ax - 2.6, y + 6.2, z - 3.6, 2.3, 3, 2.3), 2.4);
    if (hollow) d = smax(d, -(hyp(ax - 6 * w, y + 6.2 * len, z - 6.4) - 2.6 * hollow), 2.4);
    d = smin(d, cap(ax, y, z, 1.1, 1.75, 7.7, 5, 1.75, 5.6, 1.05, .9), 1.3);
    d = smax(d, -ell(ax - 3.25, y - .05, z - 8.6, 2.25 * es, 1.45 * es, 1.75), 1.1);
    const nx = o.crook ? x - o.crook * Math.exp(-sq((y + 1) / 1.6)) : x;
    d = smin(d, cap(nx, y, z, 0, 1.3, 7.55, 0, noseY + .3, 9.7 + .9 * nose, .62, .82 * (o.noseW ?? 1)), 1.15);
    if (o.hump) d = smin(d, ell(nx, y + .7, z - 8.9, .7, 1.2, .9 * o.hump + .3), .8);
    d = smin(d, ell(x, y - noseY - .1, z - 9.6 - .8 * nose, 1.05 * (o.noseW ?? 1), .95, 1.05), .7);
    d = smin(d, ell(ax - 1.2 * (o.noseW ?? 1), y - noseY + .35, z - 8.9, .72, .72, 1), .6);
    d = smin(d, ell(x, y - mouthY + .1, z - 5.9, 3.3, 2.3, 2.35), 1.5);
    // Lippen
    const ly = mouthY + (o.smile || 0) * sq(ax) * .12 - (o.sulk || 0) * sq(ax) * .1, lz = 8.15 - ax * ax * .2; const up = hyp((y - ly - .42 + open * .0) * 1.25, z - lz) - .62 * (1 - ax / 3.1), lo = hyp((y - ly + .55 + open) * 1.15, z - lz + .1) - .74 * (1 - ax / 2.8);
    if (ax < 3) { d = smin(d, up, .45); d = smin(d, lo, .5); d = smax(d, -(hyp((y - ly + open * .5) / (1 + open * 3), (z - lz - .7) * .8) - .32 * (1 - ax / 3.4)), .25); }
    d += .22 * groove(ax, y, z, [0, chinY + 2.1, 7.6], [1.6, chinY + 2.3, 7], .5);
    // Falten
    const fo = o.fold ?? .3; d += fo * .55 * groove(ax, y, z, [1.75, noseY + .3, 8.8], [3.5, mouthY - .6, 6.6], .42);
    if (age) { d += age * .3 * groove(ax, y, z, [1.4, -1.35, 7.4], [4.2, -1.75, 6.2], .33); d += age * .22 * groove(ax, y, z, [2.4, -2.3, 7.4], [4.8, -2.9, 5.8], .3);
      for (const k of [0, 1, 2]) d += age * .17 * groove(ax, y, z, [5, .1 - k * .55, 5], [6.4, .8 - k * 1.05, 3], .2); if (y > 3) d += age * .13 * (Math.exp(-sq((y - 3.7 - ax * .08) / .2)) + Math.exp(-sq((y - 4.8 - ax * .1) / .2))); d += age * .2 * groove(ax, y, z, [.55, 1.2, 8.5], [.7, 2.7, 8.4], .25); d += age * .3 * groove(ax, y, z, [2.9, mouthY - .4, 7], [3.2, chinY + 1.5, 5.6], .45); d += age * .16 * groove(ax, y, z, [4.6, -4, 5.6], [4.2, -7.5, 5], .3); }
    // Ohren
    if (!o.scarf) { let e = ell(ax - 7.05 - (z < 0 ? -z * .28 : 0), y + 1.1, z + 1.1, .8, 2.7, 1.75); e = smax(e, -ell(ax - 7.75, y + .8, z + .3, .5, 1.6, .75), .6); d = smin(d, e, .5); }
    return d;
  }
  function map(px, py, pz) {
    let best, bm = M.skin;
    const [x, y, z] = H(px - hp[0], py - hp[1], pz - hp[2]); const ax = abs(x); L = [x, y, z];
    const hb = hyp(x, y * .8, z) - 17; // grobe Hülle
    if (hb > 4) best = hb; else {
      best = headD(x, y, z);
      // Augapfel und Lider
      const ey = hyp(ax - 3.2, y, z - 6.05); if (ey < 3) { const eb = ey - 1.62 * es, yy = (y) / (1.62 * es), tilt = (ax - 3.2) * (o.eyeTilt ?? .06), sh = ey - 1.84 * es; const u = 1 - sq((ax - 3.2) / (2.1 * es)); const up = mx(sh, (lidU * u + tilt - yy) * 1.4), lo = mx(sh, (yy - (lidL * u + tilt)) * 1.4); const l = mn(up, lo); if (eb < best) { best = eb; bm = M.white; } if (l < best) { best = l; bm = M.skin; if (up < lo && yy - (lidU * u + tilt) < .24) bm = M.lash; } }
      // Haar
      if (!o.scarf) { let h = ell(x, y - 3.1, z + 1.9, 7.75, 8.8, 9.3) + (vn(Math.atan2(x, z) * 14, y * .5, 3) - .5) * .4; const line = z - (.2 + (y > 1 ? (y - 1) * .55 : 0)) ; if (o.bald) h = mx(h, y - 2.6 + z * .12 + (vn(x * 2, z * 2, 7) - .5) * .8, line - 0); else h = smax(h, mx(line + (abs(y + 1) < 3.2 && ax > 6 ? (o.burn ? 0 : .8) : 0), -(y + 3.4 + mx(0, z + 1) * .8 - (z < -3 ? 2.6 : 0))), .5); if (o.bald) h = mx(h, -(y + 4.2)); if (h < best) { best = h; bm = M.hair; }
         }
      if (o.stache) { const t = o.stache; let b = 99; for (const [a, c, e, q, r1, r2] of [[.4, noseY - 1.45, 9.1, [2.6, mouthY + .55, 8.2], .85, .75], [2.6, mouthY + .55, 8.2, [4.4 * t, mouthY + .25 + (o.curl || 0), 6.9], .75, .22]]) b = smin(b, cap(ax, y, z, a, c, e, ...q, r1, r2), .5); b += Math.sin(ax * 3.2 + y * 5) * .1; if (b < best) { best = b; bm = M.beard; } }
      if (o.fbeard) { const bl = o.fbeard; let b = ell(x, y - chinY + .3 + bl * .35, z - 5.2, 4.7, 3.1 + bl * .75, 3.4); b = smin(b, cap(ax, y, z, 6.1 * w, -1.6, 1.4, 5 * w, chinY + 2.4, 2.4, .7, 1.9), 2); b = smin(b, cap(ax, y, z, .3, noseY - 1.5, 9, 3.2, mouthY - .5, 7.4, .72, .8), 1); b = smax(b, -(hyp((y - mouthY + .1 + open * .4) * (1 - open * .35), z - 8.4) - .62 * (1 - ax / 3)), .3); if (y < mouthY - .3 || ax > 2.4) b += (vn(x * 1.5 + Math.sin(y * .7) * .7, y * .42, 17) - .5) * .75; b = mx(b, y + 1.4 - (ax > 5 ? 0 : -2)); if (b < best) { best = b * .85; bm = M.beard; } }
      if (o.glasses) { const rr = hyp(ax - 3.1, y - .05), zz = z - 8.9 + ax * .16; let g = hyp(rr - 1.75, zz) - .2; g = mn(g, cap(ax, y, z, 0, .75, 9.3, 1.4, .3, 8.75, .17, .17)); if (g < best) { best = g; bm = M.glass; } }
      if (o.hat === 'kepi') { const Y = y - 5.9 - z * -.05; let c = mx(hyp(x / 7.75, (z + .6) / 9) * 8.2 - 8.2 - Y * .035, abs(Y - 3.1) - 3.3); c = smax(c, Y - 6 + z * .06, .6); const pk = mx(ell(x, Y + .3 + (z - 8) * .32 + x * x * .025, z - 7.2, 6.2, .5, 5), -(z - 4)); if (c < best) { best = c * .8; bm = Y < 2.2 ? M.band : M.hat; const cz = hyp(x, Y - 3.7); if (z > 0 && cz < 1.1) { bm = cz < .45 ? M.band : M.button; } } if (pk < best) { best = pk * .8; bm = M.peak; } }
      if (o.hat === 'bowler') { const a = -.09, Y = y - 6.1 - z * a, Z = z + .6; let c = ell(x, Y, Z, 8, 8.4, 9.2); c = smax(c, -(Y - .1), .4); c += .35 * Math.exp(-sq((Y - 7.2) / 1.4)) * Math.exp(-sq(x / 2.4)) * 0; const curl = sq(ax / 11) * 1.9 - sq(mx(0, abs(Z) - 8) / 4) * .6; let b = hyp(mx(0, hyp(x / 11.2, Z / 12.4) - 1) * 11, abs(Y - curl) * .95) - .34; if (hyp(x / 11.2, Z / 12.4) > .97) b -= .2; if (c < best) { best = c; bm = Y < 2.5 ? M.band : M.hat; } if (b < best) { best = b * .9; bm = M.hat; } }
      if (o.hat === 'cap') { const Y = y - 6.9 + z * .07, th = Math.atan2(x, z); let c = ell(x - .3, Y - 1.5, z + .6, 9.4, 3.9, 10.4); c = smin(c, ell(x, Y + .3, z + .5, 7.9, 2, 9.4), 1.2); c += .16 * abs(Math.cos(th * 4)) * mx(0, 1 - Y / 9) + (vn(x * .7, z * .7, 5) - .5) * .4; c = smin(c, ell(x, Y - 5.3, z + .6, .9, .5, .9), .3); const pk = mx(ell(x, Y + .75 + (z - 8) * .24 + x * x * .02, z - 8.2, 6.3, .55, 5.2), -(z - 5)); if (c < best) { best = c * .85; bm = M.hat; } if (pk < best) { best = pk * .8; bm = M.hat; } }
      if (o.scarf) { const th = Math.atan2(x, z + 2); let c = ell(x, y - 3, z + 1.6, 8.3, 9.2, 10); c = smin(c, ell(x, y + 5, z + .8, 8.1, 9.5, 8.6), 2.5); c = smin(c, ell(x, y + 12.4, z + .5, 6.4, 3.6, 6.9), 3); const fold = Math.sin(Math.atan2(y + 13, ax + .5) * 11 + z * .25) * .27 * mn(1, mx(0, (7 - y) / 8)) + (vn(th * 5, y * .28, 8) - .5) * .5; c += fold;
        const q = Math.sqrt(sq(x / (5.9 * w)) + sq((y + 2.3) / 8.7)), od = (1 - q) * 5.8; if (z > -1) { c = smax(c, od, .5); c -= .38 * Math.exp(-sq((q - 1.1) * 5.8 / .5)); } let k = ell(x, y + 13, z - 6.9, 1.9, 1.5, 1.5); k = mn(k, cap(x, y, z, -.6, -13.4, 7, -3.6, -20.5, 8.2, .8, 1.7) + Math.sin(x * 4 + y) * .12, cap(x, y, z, .6, -13.4, 7, 3.4, -19.5, 7.8, .8, 1.6) + Math.sin(x * 4 - y) * .12); c = smin(c, k, .5); if (c < best) { best = c * .85; bm = M.scarf; } }
    }
    // Hals
    { const n = cap(px, py, pz, hp[0] * .7 + x * 0, -6, -1.4, 0, -19, -3.4, 4.5 * (o.neck ?? 1), 5.1) ; const s = smin(best, n, bm === M.skin ? 1.6 : .01); if (n < best || bm === M.skin) { if (n < best) bm = M.skin; best = s; } }
    // Rumpf
    const [bx, by, bz] = B(px, py, pz), sl = o.slope || 0, a = abs(bx); if (by < -8) {
      let t = ell(bx, by + 33, bz + 1.5, 14.5, 17, 8.6); t = smin(t, cap(a, by, bz, 0, -19.5, -3, 13.4, -21.5 - sl, -3, 4.4, 5), 4); t = smin(t, cap(a, by, bz, 3, -14.4, -4, 11.5, -19.2 - sl, -3.6, 2.6, 3.2), 3); t = smin(t, cap(a, by, bz, 15.8, -23 - sl, -3, 18.6, -40, -1.5, 4.8, 4.6), 1.2); if (!o.woman) t = smin(t, cap(bx, by, bz, 0, -14.5, -.6, 0, -26, 2.6, 4.6, 5), 1.5); t += (vn(bx * .22 + by * .1, by * .16, 11) - .5) * .7;
      let tm = M.coat; const V = mx(0, (by + 35) / 20.5) * 4.6;
      if (o.woman) { tm = M.shirt; if (bz > -2) { if (a < 10.2 + sq((by + 20) / 9) && (a > 4.6 - mx(0, -22 - by) * .5 || by < -27)) { tm = M.vest; t -= .3; } if (a < 2.3) { tm = M.shirt; t += .25; const u = ((by * 1.4 % 3) + 3) % 3; if (abs(abs(a - 1.0) + abs(u - 1.5) - .8) < .35) tm = M.stitch; } } }
      else if (o.uniform && bz > -4) { t -= .1; if (o.uniform === 2) { if (abs(bx + 3.4) < .16 && by < -17) t += .3; for (const q of [-3.4 + 1.1, 5]) { const u = ((by + 18) % 4.6 + 4.6) % 4.6 - 2.3; if (by < -17.5 && hyp(bx - q, u) < .72) { tm = M.button; t -= .3; } } } else { if (abs(bx) < .14 && by < -17) t += .3; const u = ((by + 18) % 4.4 + 4.4) % 4.4 - 2.2; if (by < -17.5 && hyp(bx - .9, u) < .72) { tm = M.button; t -= .3; } } if (o.bag && abs(bx * .78 - (by + 26) * -.62) < .95) { tm = M.strap; t -= .35; } }
      else if (o.jerkin && bz > -5) { const e = 2.6 + mx(0, by + 24) * .16; if (a > 13.2 + (by + 22) * -.05) tm = M.shirt; else if (a < e) { tm = M.shirt; t += .5; if (a < 1.7 && by > -21 && a < (by + 21) * .3) tm = M.skin; const u = ((by % 2.6) + 2.6) % 2.6; if (abs(a - 1.5) < .6 && by < -20.5 && abs(u - 1.3) < .55) tm = M.trim; } else if (o.fur && (a < e + 1.7 || a > 12)) { tm = M.fur; t -= .55 + (vn(bx * 2.6, by * 2.6, 13) - .5) * .5; } }
      else if (bz > -4) { const lw = 4.4 * mn(1, mx(.0, (by + 34) / 9)); if (a < V) { tm = by < -22.5 - a * .4 + 4 ? M.vest : M.shirt; t += .55; if (!o.bow && a < 1.25 + mx(0, -17 - by) * .08 && tm) { tm = M.tie; t -= .5 * Math.sqrt(mx(0, 1 - sq(a / 2.2))); } if (tm === M.vest) { t -= .15; if (o.chain && abs(by + 27.6 + Math.cos(bx * .8) * .7) < .38 && bx > -.5) { tm = M.button; t -= .2; } } } else if (a < V + lw && by > -35) { tm = M.lapel; const nt = abs(by + 19.6 + (a - V) * .25) < .32 && a > V + 1.7; t -= nt ? -.1 : .42; } }
      const cr = hyp(bx, bz + 2.6);
      if (!o.woman && !o.uniform && !o.jerkin) { const c1 = mx(abs(cr - 5.35 - (by + 13) * -.06) - .32, abs(by + 12.6 - (bz) * .05 + 0) - 1.75 + (bz > 0 ? mx(0, 1 - a * .55) * 2.6 : 0)); if (c1 < best) { best = c1; bm = M.shirt; } const c2 = hyp(cr - 6.7, (by + 14.6 + mx(0, bz + 2) * .42) * .75) - 1.15; if (bz < 3.6) t = smin(t, c2, .6), tm = c2 < t + .4 ? M.lapel : tm; const kn = o.bow ? smin(ell(a - 1.9, by + 14.9, bz - 4, 1.9, 1.15 + a * .12, .7), ell(bx, by + 14.9, bz - 4.3, .8, .8, .7), .2) : ell(bx, by + 15.1, bz - 3.6, 1.35, 1.25, 1.1); if (kn < best) { best = kn; bm = M.tie; } }
      if (o.uniform) { const c3 = mx(abs(cr - 5.9) - .55, abs(by + 13.6 - bz * .03) - 1.9); if (c3 < best) { best = c3; bm = bz > 0 && a > 1.1 && a < 3.6 ? M.band : M.lapel; } }
      if (o.jerkin) { const c3 = mx(abs(cr - 5.6) - .4, abs(by + 14.4) - 1.1, bz > 1 ? 1.4 - a : -9); if (c3 < best) { best = c3; bm = M.shirt; } }
      if (t < best) { best = t * .85; bm = tm; }
    }
    mat = bm; return best;
  }
  const gz = o.gaze || [0, 0, 1];
  function colour(px, py, pz) { // Feinzeichnung auf der Oberfläche
    let m = mat; const [x, y, z] = H(px - hp[0], py - hp[1], pz - hp[2]), ax = abs(x), s = x < 0 ? -1 : 1;
    if (m === M.white) { const G = H(...gz), n = hyp(...G), dx = (x - s * 3.2), dy = y, dz = z - 6.05, l = hyp(dx, dy, dz), c = (dx * G[0] + dy * G[1] + dz * G[2]) / l / n, an = Math.acos(mn(1, c)); if (an < .23) m = M.pupil; else if (an < .47) m = M.iris; else if (abs(an) > 9) m = M.white; }
    if (m === M.skin && z > 0) {
      const bt = o.browT ?? .5, bY = 2.35 + (o.browY || 0) + (s > 0 ? o.browR || 0 : 0), by = bY + (ax - 1) * (o.browS ?? .12) - mx(0, ax - 4) * .5; if (z > 2 && ax > .95 && ax < 5.7 && abs(y - by) < bt * (1 - sq((ax - 2.6) / 4.2))) m = M.brow;
      const ly = mouthY + (o.smile || 0) * sq(ax) * .12 - (o.sulk || 0) * sq(ax) * .1; if (z > 5 && ax < 2.75) { if (open && y < ly - .02 && y > ly - open * 1.25 * (1 - sq(ax / 2.4))) m = y > ly - .35 ? M.teeth : M.mouth; else if (abs(y - ly + open * 0) < .2) m = M.mouth; else if (y > ly && y < ly + .7 * (1 - ax / 2.6) - .12 * Math.exp(-sq(ax / .4))) m = M.lip; else if (y < ly - open && y > ly - open - .95 * (1 - sq(ax / 2.4))) m = M.lip; }
      if (o.burn && ax > 4.6 && y < 3 && y > -4.6 && abs(z - 1.7 + y * .1) < 1.1 + (vn(y * 2, 1, 4) - .5) * .9) m = M.hair;
      if (z > 7 && ax > .35 && ax < 1.35 && abs(y - noseY + .85) < .3) m = M.mouth;
      if (o.scarf && y > 5.1 + ax * -.06 + ax * ax * .015) m = M.hair;
    }
    if (m === M.scarf) { const th = Math.atan2(x, z + 2) * 8.6, u = th / 4.6, v = y / 4.2 + (Math.floor(u) % 2 ? .5 : 0), i = Math.floor(u), j = Math.floor(v), dx = (u - i - .5) * 4.6, dy = (v - j - .5) * 4.2, r = hyp(dx, dy), an = Math.atan2(dy, dx); if (r < .5) m = M.petal; else if (r < 1.05 + .4 * Math.cos(an * 5 + i)) m = M.flower; else if (hyp(dx - 1.9, dy + 1.2) < .42 || hyp(dx + 1.7, dy + 1.5) < .38) m = M.under; }
    return m;
  }
  return { map, colour, get mat() { return mat; }, skinZone: (px, py, pz) => { const [x, y, z] = H(px - hp[0], py - hp[1], pz - hp[2]); return Math.exp(-sq((abs(x) - 4.4) / 1.9) - sq((y + 3.3) / 1.7)) + 1 * Math.exp(-sq(x / 1.3) - sq((y - noseY) / 1.2)); } };
}
function render(o, W = 96, HH = 112, SS = 2) {
  const S = build(o), px = o.zoom ?? 2.75, cx = o.cx ?? 0, cy = o.cy ?? -4.6, out = { W, H: HH, SS, m: [], v: [], n: [], z: [], b: [], sh: [], ao: [] }; const w = W * SS, h = HH * SS;
  const lt = o.light || [-.62, .55, .62], ll = hyp(...lt), lx = lt[0] / ll, ly = lt[1] / ll, lz = lt[2] / ll;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = (i + .5 - w / 2) / SS / px + cx, y = -(j + .5 - h / 2) / SS / px + cy; let z = 16, hit = false; for (let k = 0; k < 90; k++) { const d = S.map(x, y, z); if (d < .02) { hit = true; break; } z -= d * .72 + .004; if (z < -14) break; }
    if (!hit) { out.m.push(0); out.v.push(0); out.n.push(0, 0, 1); out.z.push(-99); out.b.push(0); out.sh.push(1); out.ao.push(1); continue; }
    S.map(x, y, z); const m = S.colour(x, y, z), e = .09; let nx = S.map(x + e, y, z) - S.map(x - e, y, z), ny = S.map(x, y + e, z) - S.map(x, y - e, z), nz = S.map(x, y, z + e) - S.map(x, y, z - e); const l = hyp(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    let sh = 1; for (let t = .5, k = 0; k < 26 && t < 22; k++) { const d = S.map(x + nx * .15 + lx * t, y + ny * .15 + ly * t, z + nz * .15 + lz * t); sh = mn(sh, 7 * d / t); if (sh < .02) { sh = 0; break; } t += mx(.18, d * .8); }
    let ao = 0; for (const q of [.5, 1.3, 2.8]) ao += mx(0, q - S.map(x + nx * q, y + ny * q, z + nz * q)) / q; ao = mx(0, 1 - ao * .36);
    out.m.push(m); out.v.push(mx(0, nx * lx + ny * ly + nz * lz)); out.n.push(+nx.toFixed(3), +ny.toFixed(3), +nz.toFixed(3)); out.z.push(+z.toFixed(2)); out.b.push(m === 1 ? +S.skinZone(x, y, z).toFixed(2) : 0); out.sh.push(+mx(0, sh).toFixed(2)); out.ao.push(+ao.toFixed(2));
  }
  return out;
}
const CH = {
  player: { yaw: 26, pitch: 2, roll: -2, byaw: 14, w: .95, len: 1.02, jaw: 1, soft: 1, hollow: 0, cheek: 1, neck: 1.08, nose: .95, noseW: .92, fold: .25, age: .12, hat: 'bowler', gaze: [.12, -.02, 1], lidU: .43, lidL: -.6, browT: .46, browS: .05, browY: -.25, eye: .97 },
  ostrowski: { yaw: 34, pitch: -5, roll: 3, byaw: 8, w: .93, len: 1.07, jaw: 1.02, hollow: .8, cheek: 1.12, nose: 1.35, hump: .9, noseW: .95, fold: .7, neck: 1.05, age: .55, hat: 'cap', stache: 1, curl: .5, burn: true, gaze: [-.18, -.06, 1], lidU: .28, lidL: -.42, browT: .58, browS: .16, browR: .25, browY: -.05, smile: .25, slope: -.6, head: [0, .5, -.5], eye: 1 },
  baeuerin: { yaw: 22, pitch: 8, roll: 4, byaw: 6, w: 1, len: .97, jaw: 1.15, hollow: .5, cheek: 1.2, nose: .95, noseW: 1.18, fold: .9, age: 1, scarf: true, woman: true, gaze: [.05, .1, 1], lidU: .3, lidL: -.45, eyeTilt: -.1, browT: .36, browS: -.12, browY: .1, sulk: .3, slope: 1.6, head: [.3, -1.6, 1], cy: -5.4, eye: 1 },
  graf: { yaw: 20, pitch: 6, roll: -3, byaw: 10, w: .98, len: 1.03, jaw: .95, hollow: .65, cheek: 1.05, nose: 1.15, hump: .4, noseW: 1.05, fold: .85, age: .9, bald: true, stache: .95, curl: -.3, glasses: true, bow: true, chain: true, gaze: [.02, .05, 1], lidU: .34, lidL: -.5, browT: .62, browS: .02, browY: .55, slope: 1.2, head: [.4, -1.2, 1], cy: -6, eye: .98 },
  wechsler: { yaw: 24, pitch: 1, roll: 2, byaw: 10, w: 1.03, len: 1, jaw: 1.05, soft: 1, hollow: 0, cheek: 1, nose: 1, noseW: 1.08, fold: .4, age: .45, hat: 'bowler', fbeard: 2.2, chain: true, gaze: [.02, 0, 1], lidU: .36, lidL: -.55, eyeTilt: -.04, browT: .62, browS: .04, browY: .05, smile: .15, neck: 1.1, eye: 1 },
  stationmaster: { yaw: 16, pitch: -4, roll: 1, byaw: 4, w: 1.12, len: .97, jaw: 1.35, soft: 1, hollow: 0, cheek: 1.12, nose: .95, noseW: 1.2, fold: .55, age: .35, hat: 'kepi', stache: 1.15, curl: 1.1, uniform: 2, burn: true, gaze: [.0, -.05, 1], lidU: .32, lidL: -.45, browT: .55, browS: .1, browY: 0, neck: 1.25, eye: .95, slope: -.4 },
  conductor: { yaw: 30, pitch: 3, roll: -1, byaw: 12, w: .94, len: 1.04, jaw: .92, soft: 1, hollow: 0, cheek: .95, nose: 1.1, noseW: 1, fold: .45, age: .35, hat: 'kepi', stache: .8, curl: 0, uniform: 1, bag: true, gaze: [.05, .02, 1], lidU: .38, lidL: -.55, browT: .45, browS: .02, browY: .1, eye: .98 },
  dido: { yaw: 28, pitch: 9, roll: 5, byaw: 6, w: .97, len: 1, jaw: 1, hollow: .7, cheek: 1.15, nose: 1.15, hump: .3, noseW: 1.15, fold: .8, age: 1.1, hat: 'bowler', fbeard: 3.4, jerkin: true, fur: true, gaze: [.1, .14, 1], lidU: .3, lidL: -.48, eyeTilt: -.12, browT: .7, browS: -.1, browY: .1, slope: 2, head: [1, -2, 1.5], cy: -6, eye: .98 },
  hryts: { yaw: 24, pitch: 4, roll: -3, byaw: 8, w: .96, len: 1.05, jaw: 1, hollow: .75, cheek: 1.12, nose: 1.2, hump: .5, noseW: 1.1, fold: .85, age: 1, hat: 'bowler', stache: 1.35, curl: -.7, gaze: [.02, .08, 1], lidU: .28, lidL: -.45, eyeTilt: -.06, browT: .72, browS: .02, browY: .05, slope: 1, head: [.4, -1, .8], cy: -5.6, eye: .97 },
  paraska: { yaw: 14, pitch: 6, roll: 6, byaw: 4, w: .95, len: 1.02, jaw: .98, hollow: 1, cheek: 1.25, nose: 1.15, hump: .6, noseW: 1.1, fold: 1.1, age: 1.35, scarf: true, woman: true, gaze: [0, -.04, 1], lidU: .42, lidL: -.55, eyeTilt: -.08, browT: .3, browS: -.2, browY: .3, sulk: .5, slope: 2.2, head: [.2, -2, 1.4], cy: -5.8, eye: 1.05 },
  olena: { yaw: 28, pitch: 6, roll: -4, byaw: 12, w: .94, len: .98, jaw: .88, soft: 1, hollow: 0, cheek: 1, nose: .78, noseW: .9, fold: .05, age: 0, scarf: true, woman: true, gaze: [-.1, .12, 1], lidU: .46, lidL: -.6, browT: .3, browS: -.05, browY: .3, slope: 1, head: [0, -.8, .3], cy: -5, eye: 1.08 },
  mychajlo: { yaw: 30, pitch: 2, roll: -2, byaw: 14, w: .92, len: 1.08, jaw: .9, hollow: .9, cheek: 1.08, nose: 1.1, hump: .5, noseW: .95, fold: .65, age: .7, bald: true, fbeard: 2.6, gaze: [.1, 0, 1], lidU: .36, lidL: -.5, browT: .42, browS: -.12, browY: .2, neck: .95, eye: 1 },
  kovalj: { yaw: 18, pitch: 3, roll: 2, byaw: 6, w: 1.08, len: .98, jaw: 1.25, soft: 1, hollow: 0, cheek: 1.1, nose: 1.05, hump: .5, noseW: 1.25, fold: .5, age: .4, hat: 'cap', fbeard: 1.7, jerkin: true, gaze: [0, .04, 1], lidU: .3, lidL: -.5, browT: .8, browS: .1, browY: -.1, neck: 1.3, slope: -.6, eye: .96 },
  vasyl: { yaw: 18, pitch: 5, roll: 4, byaw: 10, w: .92, len: .97, jaw: .9, soft: 1, hollow: 0, cheek: .95, nose: .8, noseW: .95, fold: .05, age: 0, hat: 'cap', jerkin: true, gaze: [-.02, -.12, 1], lidU: .52, lidL: -.64, browT: .4, browS: -.02, browY: .25, neck: .95, slope: .8, head: [0, -1, 0], cy: -5, eye: 1.06 },
  diener: { yaw: 32, pitch: 7, roll: -3, byaw: 12, w: .9, len: 1.1, jaw: .92, hollow: 1, cheek: 1.12, nose: 1.2, hump: .6, noseW: .95, fold: .95, age: 1.15, bald: true, bow: true, gaze: [.14, .14, 1], lidU: .3, lidL: -.48, eyeTilt: -.08, browT: .5, browS: -.08, browY: .3, neck: .92, slope: 1.6, head: [.6, -1.6, 1.2], cy: -5.8, eye: .98 },
  stubenmagd: { yaw: 24, pitch: 4, roll: 3, byaw: 8, w: .95, len: 1, jaw: .92, soft: 1, hollow: .15, cheek: 1.05, nose: .88, noseW: .92, fold: .12, age: .1, scarf: true, woman: true, gaze: [-.16, .04, 1], lidU: .5, lidL: -.62, browT: .32, browS: -.1, browY: .35, sulk: .2, slope: .8, head: [0, -.7, .2], cy: -5, eye: 1.06 },
  koechin: { yaw: 12, pitch: 10, roll: -2, byaw: 4, w: 1.08, len: .97, jaw: 1.25, hollow: .3, cheek: 1.2, nose: 1, noseW: 1.25, fold: .95, age: 1, scarf: true, woman: true, gaze: [0, .2, 1], lidU: .26, lidL: -.42, eyeTilt: -.08, browT: .42, browS: .05, browY: .05, sulk: .4, neck: 1.2, slope: 1.4, head: [.2, -1.6, 1], cy: -5.6, eye: .98 },
  hafia: { yaw: 34, pitch: 12, roll: 9, byaw: 6, w: .92, len: 1, jaw: .92, hollow: 1.1, cheek: 1.2, nose: 1.1, hump: .3, noseW: 1.12, fold: 1.2, age: 1.45, scarf: true, woman: true, gaze: [.3, -.1, 1], lidU: .3, lidL: -.4, eyeTilt: -.14, browT: .24, browS: -.16, browY: .35, sulk: .25, smile: .1, slope: 2.4, head: [1, -2.4, 1.8], cy: -6.4, eye: 1 },
  fedir: { yaw: 30, pitch: -3, roll: 2, byaw: 10, w: .97, len: 1.04, jaw: 1.1, soft: 1, hollow: .1, cheek: 1.05, nose: 1.05, hump: .25, noseW: 1, fold: .2, age: .05, hat: 'cap', gaze: [.24, .12, 1], lidU: .5, lidL: -.6, browT: .5, browS: .08, browY: .1, smile: .2, neck: 1.12, slope: -.3, eye: 1.02 },
  nastja: { yaw: 20, pitch: 2, roll: -6, byaw: 8, w: .97, len: .95, jaw: .92, soft: 1, hollow: 0, cheek: 1.12, nose: .8, noseW: .95, fold: .1, age: 0, scarf: true, woman: true, gaze: [.06, 0, 1], lidU: .48, lidL: -.56, browT: .34, browS: .02, browY: .35, smile: .45, slope: .6, head: [0, -.6, .2], cy: -5, eye: 1.1 },
  petro: { yaw: 26, pitch: 6, roll: 3, byaw: 14, w: .95, len: 1.02, jaw: 1.02, soft: 1, hollow: .15, cheek: 1, nose: .98, noseW: 1.05, fold: .2, age: .05, hat: 'bowler', jerkin: true, gaze: [-.1, .1, 1], lidU: .42, lidL: -.58, browT: .58, browS: -.12, browY: .15, sulk: .15, neck: 1.05, slope: .4, head: [0, -.6, .2], eye: 1.02 },
  hanna: { yaw: 32, pitch: -2, roll: -2, byaw: 10, w: .93, len: 1.05, jaw: 1.02, hollow: .7, cheek: 1.18, nose: 1.08, hump: .4, noseW: .98, fold: .7, age: .6, scarf: true, woman: true, gaze: [-.2, -.04, 1], lidU: .32, lidL: -.46, browT: .42, browS: .16, browY: -.05, sulk: .5, slope: .6, head: [0, -.6, .3], cy: -5.2, eye: 1 },
  oleksa: { yaw: 16, pitch: -2, roll: -3, byaw: 4, w: 1.1, len: .96, jaw: 1.3, soft: 1, hollow: 0, cheek: 1.15, nose: .98, noseW: 1.3, fold: .7, age: .55, hat: 'cap', stache: 1.25, curl: -.4, gaze: [.16, .02, 1], lidU: .22, lidL: -.38, browT: .66, browS: .14, browY: -.15, neck: 1.28, slope: -.2, eye: .92 },
  stepan: { yaw: 22, pitch: 9, roll: 4, byaw: 6, w: .92, len: 1.06, jaw: .95, hollow: 1, cheek: 1.2, nose: 1.15, hump: .4, noseW: 1.1, fold: 1, age: 1.35, bald: true, fbeard: 3, gaze: [.02, .2, 1], lidU: .26, lidL: -.42, eyeTilt: -.12, browT: .7, browS: -.16, browY: .2, neck: .92, slope: 2.2, head: [.6, -2, 1.5], cy: -6, eye: 1 },
  ioann: { yaw: 28, pitch: 3, roll: -3, byaw: 12, w: .9, len: 1.12, jaw: .92, hollow: 1.1, cheek: 1.22, nose: 1.2, hump: .8, noseW: .95, fold: .9, age: 1.15, burn: true, fbeard: 4.2, gaze: [.02, .02, 1], lidU: .46, lidL: -.56, browT: .72, browS: .12, browY: -.05, neck: .92, slope: 1, head: [.3, -1, .8], cy: -6, eye: 1.02 },
  mykyta: { yaw: 36, pitch: 4, roll: 6, byaw: 8, w: .98, len: 1, jaw: 1, hollow: .8, cheek: 1.05, nose: 1.2, noseW: 1.3, crook: .7, fold: .9, age: .75, hat: 'bowler', stache: .7, curl: -.5, gaze: [-.26, -.02, 1], lidU: .2, lidL: -.34, eyeTilt: -.1, browT: .5, browS: -.14, browY: .25, smile: .35, neck: .95, slope: 1.4, head: [.4, -1.2, .8], cy: -5.4, eye: .95 },
  danylo: { yaw: 34, pitch: -4, roll: -1, byaw: 16, w: .92, len: 1.1, jaw: 1, hollow: 1.05, cheek: 1.15, nose: 1.2, hump: .7, noseW: .95, fold: .8, age: .8, hat: 'bowler', fbeard: 1.8, jerkin: true, fur: true, gaze: [.3, -.16, 1], lidU: .52, lidL: -.6, browT: .62, browS: .02, browY: .2, neck: 1.05, slope: .4, eye: 1.05 },
};
// Dieselben Köpfe ohne Hut
for (const k of ['player', 'ostrowski', 'hryts', 'kovalj', 'vasyl', 'petro', 'oleksa', 'mykyta']) CH[k + '_bar'] = Object.assign({}, CH[k], { hat: undefined });
module.exports = { render, M, CH, hash, vn };
module.exports.CH = CH;
