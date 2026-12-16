'use strict';
/* Kern: Farbrampen mit Farbton-Verschiebung, geordnetes Dithering und ein kleiner Pixel-Maler
   mit schattierten Grundformen (Ellipse, Kapsel, Polygon). Alle Grafiken der Demo entstehen hiermit. */
const G = window.G = {};
G.T = 24;   // Pixel pro Kachel (Boden)
G.VH = 24;  // Pixel pro Höheneinheit
G.rng = s => { s = (s >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
G.cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };

/* ---------- Farben ---------- */
const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const rgb2hsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; };
const hsl2rgb = (h, s, l) => { h = ((h % 360) + 360) % 360; const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2; const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return [(r + m) * 255 | 0, (g + m) * 255 | 0, (b + m) * 255 | 0]; };
G.hex = hex;
G.hexOf = c => '#' + c.slice(0, 3).map(v => (v | 0).toString(16).padStart(2, '0')).join('');
G.dk = (h, f) => G.hexOf(G.shade(h, f));
G.css = c => `rgb(${c[0]},${c[1]},${c[2]})`;
G.shade = (h, f) => { const c = typeof h === 'string' ? hex(h) : h; return c.map(v => Math.max(0, Math.min(255, f > 1 ? v + (255 - v) * (f - 1) : v * f)) | 0); };
// Rampe: dunkle Töne kühler und satter, helle Töne wärmer und blasser – das klassische Pixel-Art-Rezept
const rampCache = {};
G.ramp = (base, n = 7, spread = 1, sat = 1.14) => {
  const k = base + n + spread + sat; if (rampCache[k]) return rampCache[k];
  const [h, s, l] = rgb2hsl(hex(base)), out = [];
  const toward = (tg, k) => h + ((((tg - h) % 360) + 540) % 360 - 180) * k;
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1) - .5) * spread; // -0.5 … 0.5
    const Lx = t < 0 ? l * (1 + 2 * t * .78) : l + (1 - l) * 2 * t * .62;
    const H = s < .06 ? h : t < 0 ? toward(262, -t * (sat < 1 ? .25 : .55)) : toward(52, t * .3);
    const S = Math.min(1, s * sat * (t < 0 ? 1.12 : 1 - t * .55));
    out.push(hsl2rgb(H, S, Math.max(.02, Math.min(.97, Lx))));
  }
  return rampCache[k] = out;
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
G.bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
const L = (() => { const v = [-.55, -.65, .52], m = Math.hypot(...v); return v.map(a => a / m); })();
G.light = L;

/* ---------- Pixel-Puffer ---------- */
class Pix {
  constructor(w, h) { this.w = w | 0; this.h = h | 0; this.d = new Uint8ClampedArray(this.w * this.h * 4); this.id = new Int16Array(this.w * this.h).fill(-1); this.pid = 0; }
  set(x, y, c, a = 255) {
    if (!c) return; x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 4;
    if (a >= 255) { this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = 255; }
    else { const k = a / 255, o = this.d[i + 3] / 255, na = k + o * (1 - k); if (na <= 0) return; for (let j = 0; j < 3; j++) this.d[i + j] = (c[j] * k + this.d[i + j] * o * (1 - k)) / na; this.d[i + 3] = na * 255; }
    this.id[y * this.w + x] = this.pid;
  }
  get(x, y) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null; const i = (y * this.w + x) * 4; return this.d[i + 3] ? [this.d[i], this.d[i + 1], this.d[i + 2], this.d[i + 3]] : null; }
  a(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.d[(y * this.w + x) * 4 + 3]; }
  // Wert 0..1 auf Rampe abbilden, mit Dithering
  rv(r, v, x, y, dith = .45) { const n = r.length - 1, f = Math.max(0, Math.min(1, v)) * n, i = Math.floor(f), fr = f - i; return r[Math.min(n, i + (fr > .5 + (G.bayer(x, y) - .5) * dith ? 1 : 0))]; }
  lit(nx, ny, nz, o = {}) { const d = nx * L[0] + ny * L[1] + nz * L[2]; let v = (o.amb ?? .26) + (1 - (o.amb ?? .26)) * Math.max(0, d) * (o.k ?? 1); if (o.spec) v += Math.pow(Math.max(0, d), 18) * o.spec; return v + (o.bias || 0); }
  // Ellipse als Kugelabschnitt schattiert
  ell(cx, cy, rx, ry, r, o = {}) {
    this.pid++;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry, q = nx * nx + ny * ny; if (q > 1) continue;
      if (o.clip && !o.clip(x, y)) continue;
      const nz = Math.sqrt(1 - q) * (o.flat ? .3 : 1); let v = o.v ?? this.lit(nx * (o.flat ? .4 : 1), ny * (o.flat ? .4 : 1), nz + (o.flat ? .7 : 0), o);
      if (o.rim && (1 - Math.sqrt(q)) * Math.min(rx, ry) < 1) v -= o.rim;
      this.set(x, y, this.rv(r, v, x, y, o.dith), o.alpha);
    }
    return this;
  }
  // Kapsel (Arme, Beine, Rohre) zylindrisch schattiert
  cap(x1, y1, x2, y2, r1, r2, r, o = {}) {
    this.pid++; const dx = x2 - x1, dy = y2 - y1, ll = dx * dx + dy * dy || 1, len = Math.sqrt(ll), px = -dy / len, py = dx / len, R = Math.max(r1, r2);
    for (let y = Math.floor(Math.min(y1, y2) - R); y <= Math.ceil(Math.max(y1, y2) + R); y++) for (let x = Math.floor(Math.min(x1, x2) - R); x <= Math.ceil(Math.max(x1, x2) + R); x++) {
      const qx = x + .5 - x1, qy = y + .5 - y1; let t = (qx * dx + qy * dy) / ll; const tc = Math.max(0, Math.min(1, t)), rr = r1 + (r2 - r1) * tc;
      const ex = qx - dx * tc, ey = qy - dy * tc, dd = Math.hypot(ex, ey); if (dd > rr) continue;
      const s = (ex * px + ey * py) / rr, nz = Math.sqrt(Math.max(0, 1 - (dd / rr) ** 2));
      let v = o.v ?? this.lit(px * s, py * s + (t < 0 || t > 1 ? ey / rr * .5 : 0), nz, o);
      if (o.rim && rr - dd < 1) v -= o.rim;
      this.set(x, y, this.rv(r, v, x, y, o.dith), o.alpha);
    }
    return this;
  }
  // Polygon; Schattierung: 'cyl' (waagrecht gewölbt), 'flat', oder Funktion (x,y,u,w)->v
  poly(pts, r, o = {}) {
    this.pid++; const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const inside = (x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
    const y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys)), x0 = Math.floor(Math.min(...xs)), x1 = Math.ceil(Math.max(...xs));
    for (let y = y0; y <= y1; y++) {
      let a = 1e9, b = -1e9; for (let x = x0; x <= x1; x++) if (inside(x + .5, y + .5)) { a = Math.min(a, x); b = Math.max(b, x); }
      if (a > b) continue;
      for (let x = a; x <= b; x++) {
        if (!inside(x + .5, y + .5)) continue;
        const u = b > a ? (x - a) / (b - a) * 2 - 1 : 0; let v;
        if (typeof o.sh === 'function') v = o.sh(x, y, u, (y - y0) / Math.max(1, y1 - y0));
        else if (o.sh === 'cyl') v = this.lit(u * .9, (o.ny || 0), Math.sqrt(1 - u * u * .81), o);
        else v = o.v ?? .55;
        if (o.rim && (!inside(x - .5, y + .5) || !inside(x + 1.5, y + .5) || !inside(x + .5, y - .5) || !inside(x + .5, y + 1.5))) v -= o.rim;
        this.set(x, y, this.rv(r, v, x, y, o.dith), o.alpha);
      }
    }
    return this;
  }
  rect(x, y, w, h, c, a) { this.pid++; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, typeof c === 'function' ? c(i, j) : c, a); return this; }
  // Box in 3/4-Sicht: Deckfläche (td Pixel hoch) über Vorderseite (fh Pixel hoch)
  box(x, y, w, td, fh, r, o = {}) {
    this.rect(x, y, w, td, (i, j) => this.rv(r, (o.top ?? .78) + (o.tf ? o.tf(i - x, j - y) : 0) - (j === y ? -.08 : 0), i, j));
    this.rect(x, y + td, w, fh, (i, j) => this.rv(r, (o.front ?? .45) + (o.ff ? o.ff(i - x, j - y - td) : 0) - ((j - y - td) / Math.max(1, fh)) * (o.fall ?? .12), i, j));
    this.rect(x, y + td, w, 1, r[r.length - 2]);
    return this;
  }
  line(x0, y0, x1, y1, c, a) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) this.set(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c, a); return this; }
  // gezielte Kontur: dunklere Fassung der Nachbarfarbe statt Schwarz
  outline(k = .32, tint = [24, 12, 30]) {
    const o = new Uint8ClampedArray(this.d), w = this.w;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < w; x++) {
      if (this.a(x, y) > 100) continue; let n = null;
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const c = this.get(x + dx, y + dy); if (c && c[3] > 100) { n = c; break; } }
      if (n) { const i = (y * w + x) * 4; o[i] = n[0] * k + tint[0]; o[i + 1] = n[1] * k + tint[1]; o[i + 2] = n[2] * k + tint[2]; o[i + 3] = 255; }
    }
    this.d.set(o); return this;
  }
  // Innenkanten zwischen Teilen leicht abdunkeln (gibt Pixel-Art-Definition)
  inner(k = .82) {
    const o = new Uint8ClampedArray(this.d), w = this.w;
    for (let y = 1; y < this.h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, up = this.id[i - w]; if (this.id[i] < 0 || up < 0 || up === this.id[i]) continue;
      if (this.id[i] > up) continue; const p = i * 4; o[p] *= k; o[p + 1] *= k; o[p + 2] *= k;
    }
    this.d.set(o); return this;
  }
  noise(amt, seed = 1, x0 = 0, y0 = 0, w = this.w, h = this.h) { const r = G.rng(seed); for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const i = (y * this.w + x) * 4; if (!this.d[i + 3]) continue; const f = 1 + (r() - .5) * amt; this.d[i] *= f; this.d[i + 1] *= f; this.d[i + 2] *= f; } return this; }
  canvas() { const [c, x] = G.cv(this.w, this.h); const im = x.createImageData(this.w, this.h); im.data.set(this.d); x.putImageData(im, 0, 0); return c; }
}
G.Pix = Pix;
G.pix = (w, h, fn) => { const p = new Pix(w, h); fn(p); return p.canvas(); };
// Schatten-Silhouette eines Sprites
G.silhouette = c => { const [s, x] = G.cv(c.width, c.height); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#281c3c'; x.fillRect(0, 0, c.width, c.height); return s; };
G.flipX = c => { const [s, x] = G.cv(c.width, c.height); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); return s; };
