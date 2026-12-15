'use strict';
/* Hilfsfunktionen: Pixel-Zeichnen, Farben, prozedurale Texturen */
const G = window.G = {};
G.PX = 16; // Pixel pro Welteinheit (1 Kachel)
G.rng = s => { s = (s >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
G.cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
G.hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
G.rgb = (r, g, b) => '#' + ((1 << 24) | (Math.max(0, Math.min(255, r | 0)) << 16) | (Math.max(0, Math.min(255, g | 0)) << 8) | Math.max(0, Math.min(255, b | 0))).toString(16).slice(1);
G.sh = (h, f) => { const [r, g, b] = G.hex(h); const c = v => f > 1 ? v + (255 - v) * (f - 1) : v * f; return G.rgb(c(r), c(g), c(b)); };
G.mix = (a, b, t) => { const A = G.hex(a), B = G.hex(b); return G.rgb(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); };
G.R = (x, c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
// Rechteck mit Pixel-Fase (Licht oben links, Schatten unten rechts)
G.B = (x, c, a, b, w, h, k = 1) => {
  const R = G.R; R(x, c, a, b, w, h);
  R(x, G.sh(c, 1 + .16 * k), a, b, w, 1); R(x, G.sh(c, 1 + .08 * k), a, b, 1, h);
  R(x, G.sh(c, 1 - .22 * k), a + w - 1, b, 1, h); R(x, G.sh(c, 1 - .3 * k), a, b + h - 1, w, 1);
};
G.noise = (c, amt, seed = 3) => {
  const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), p = d.data, r = G.rng(seed);
  for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const f = 1 + (r() - .5) * amt; p[i] *= f; p[i + 1] *= f; p[i + 2] *= f; }
  x.putImageData(d, 0, 0); return c;
};
// 1px dunkle Kontur um alle deckenden Pixel
G.outline = (c, col = '#1c1310') => {
  const x = c.getContext('2d'), w = c.width, h = c.height, d = x.getImageData(0, 0, w, h), p = d.data, o = new Uint8ClampedArray(p);
  const [r, g, b] = G.hex(col), A = (i, j) => i >= 0 && j >= 0 && i < w && j < h && p[(j * w + i) * 4 + 3] > 127;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = (j * w + i) * 4; if (p[k + 3] > 127) continue;
    if (A(i - 1, j) || A(i + 1, j) || A(i, j - 1) || A(i, j + 1)) { o[k] = r; o[k + 1] = g; o[k + 2] = b; o[k + 3] = 255; }
  }
  d.data.set(o); x.putImageData(d, 0, 0); return c;
};
G.paint = (w, h, fn) => { const [c, x] = G.cv(w, h); fn(x, w, h); return c; };
G.tx = (c, rx, ry) => {
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (rx) t.repeat.set(rx, ry); return t;
};
const R = G.R, B = G.B, sh = G.sh;

/* ---------- Böden ---------- */
G.floor = {
  parquet() { // Würfelparkett, Eiche
    return G.noise(G.paint(32, 32, x => {
      const r = G.rng(11);
      for (let by = 0; by < 4; by++) for (let bx = 0; bx < 4; bx++) for (let k = 0; k < 4; k++) {
        const col = sh('#a06a38', .82 + r() * .32);
        if ((bx + by) % 2) B(x, col, bx * 8 + k * 2, by * 8, 2, 8, .7); else B(x, col, bx * 8, by * 8 + k * 2, 8, 2, .7);
      }
    }), .1, 5);
  },
  stone() { // Diele: Kalkstein-Schachbrett, diagonal versetzt
    return G.noise(G.paint(32, 32, x => {
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) B(x, (i + j) % 2 ? '#c9bea4' : '#7d8577', i * 8, j * 8, 8, 8, .6);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) if ((i + j) % 2 == 0) R(x, '#a89a78', i * 8 + 3, j * 8 + 3, 2, 2);
    }), .12, 9);
  },
  terracotta() {
    return G.noise(G.paint(32, 32, x => {
      R(x, '#5e3a28', 0, 0, 32, 32); const r = G.rng(4);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) B(x, sh('#a8583a', .85 + r() * .3), i * 8, j * 8, 7, 7, .8);
    }), .14, 2);
  },
  gravel() {
    return G.paint(32, 32, x => {
      R(x, '#b9a684', 0, 0, 32, 32); const r = G.rng(21);
      for (let i = 0; i < 170; i++) { const c = ['#9c8a6a', '#d4c4a0', '#8a7c66', '#c7b48e', '#e2d6b8'][r() * 5 | 0]; R(x, c, r() * 32 | 0, r() * 32 | 0, 1 + (r() < .3), 1); }
    });
  },
  grass() {
    return G.paint(32, 32, x => {
      R(x, '#5f7f34', 0, 0, 32, 32); const r = G.rng(8);
      for (let i = 0; i < 260; i++) { const c = ['#4f6d2b', '#729440', '#86a64c', '#43602a'][r() * 4 | 0]; const a = r() * 32 | 0, b = r() * 32 | 0; R(x, c, a, b, 1, 1 + (r() < .5)); }
      for (let i = 0; i < 5; i++) R(x, ['#f2ecd2', '#e8c94a', '#c7a2d8'][i % 3], r() * 32 | 0, r() * 32 | 0, 1, 1);
    });
  },
};

/* ---------- Wände: Tapete oben, Lambris unten (32 x 48 px = 2 x 3 Einheiten) ---------- */
G.wall = (paper, panel, seed = 1) => G.noise(G.paint(32, 48, x => {
  paper(x);
  R(x, '#efe6d2', 0, 0, 32, 2); R(x, '#cfc2a4', 0, 2, 32, 1); R(x, '#a89878', 0, 3, 32, 1); // Gesims
  if (panel) {
    R(x, sh(panel, 1.2), 0, 30, 32, 1); R(x, sh(panel, .7), 0, 31, 32, 1); // Stuhlleiste
    R(x, panel, 0, 32, 32, 16);
    for (let i = 0; i < 2; i++) { B(x, sh(panel, 1.06), i * 16 + 2, 34, 12, 10, -1); R(x, sh(panel, .9), i * 16 + 4, 36, 8, 6); }
    R(x, sh(panel, .55), 0, 46, 32, 2);
  }
}), .06, seed);
G.paper = {
  salon(x) { // Moosgrün mit goldenem Damastmotiv
    R(x, '#3f5a46', 0, 0, 32, 30);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) {
      const a = i * 16 + (j % 2) * 8 + 4, b = j * 10 + 6, g = '#8c8a52';
      R(x, g, a + 3, b, 2, 1); R(x, g, a + 2, b + 1, 4, 1); R(x, g, a + 1, b + 2, 1, 2); R(x, g, a + 6, b + 2, 1, 2); R(x, g, a + 3, b + 2, 2, 4); R(x, g, a + 2, b + 5, 4, 1);
      R(x, '#4a6a52', a + 3, b + 3, 2, 1);
    }
  },
  study(x) { // Ochsenblut mit feinen Streifen
    R(x, '#6e2a26', 0, 0, 32, 30);
    for (let i = 0; i < 32; i += 8) { R(x, '#7e3630', i, 0, 3, 30); R(x, '#a2743c', i + 5, 0, 1, 30); }
  },
  hall(x) { // Creme mit ockerfarbenen Streifen
    R(x, '#d9c9a0', 0, 0, 32, 30);
    for (let i = 0; i < 32; i += 8) { R(x, '#c7b07a', i, 0, 2, 30); R(x, '#e6d9b8', i + 4, 0, 1, 30); }
    for (let j = 6; j < 30; j += 8) for (let i = 5; i < 32; i += 8) R(x, '#b59a62', i, j, 1, 1);
  },
  kitchen(x) { // gekalkt, unten der typische blaue Anstrich
    R(x, '#e8e2d2', 0, 0, 32, 48);
    R(x, '#4a78a8', 0, 30, 32, 16); R(x, '#3c6290', 0, 30, 32, 1); R(x, '#6d94bc', 0, 31, 32, 1);
    for (let i = 2; i < 32; i += 6) R(x, '#e8e2d2', i, 33 + (i % 3), 1, 1);
    R(x, '#2e4a6e', 0, 46, 32, 2);
  },
  facade(x) { // Schönbrunner Gelb mit Putzfugen
    R(x, '#d8a93e', 0, 0, 32, 48);
    for (let j = 8; j < 40; j += 8) R(x, '#bf9234', 0, j, 32, 1);
    R(x, '#7a7466', 0, 40, 32, 8); R(x, '#8f897a', 0, 40, 32, 1); R(x, '#615c52', 16, 41, 1, 7); R(x, '#615c52', 0, 44, 32, 1);
  },
};
G.wood = (base, w, h, seed = 1, vertical) => G.noise(G.paint(w, h, x => {
  R(x, base, 0, 0, w, h); const r = G.rng(seed);
  if (vertical) for (let i = 0; i < w; i += 3) { R(x, sh(base, .82), i, 0, 1, h); for (let k = 0; k < h / 6; k++) R(x, sh(base, 1.1), i + 1, r() * h | 0, 1, 2); }
  else for (let j = 0; j < h; j += 3) { R(x, sh(base, .82), 0, j, w, 1); for (let k = 0; k < w / 6; k++) R(x, sh(base, 1.1), r() * w | 0, j + 1, 2, 1); }
}), .08, seed);

// Orientteppich, wd x dd Kacheln
G.rug = (wd, dd, pal, seed = 1) => {
  const w = wd * 16, h = dd * 16;
  return G.noise(G.paint(w, h, x => {
    const [f, b, a, c] = pal; R(x, b, 0, 0, w, h); R(x, f, 3, 3, w - 6, h - 6); R(x, a, 5, 5, w - 10, h - 10); R(x, c, 6, 6, w - 12, h - 12);
    for (let i = 7; i < w - 7; i += 4) { R(x, f, i, 4, 2, 1); R(x, f, i, h - 5, 2, 1); }
    for (let j = 7; j < h - 7; j += 4) { R(x, f, 4, j, 1, 2); R(x, f, w - 5, j, 1, 2); }
    const cx = w / 2, cy = h / 2, m = Math.min(w, h) / 2 - 12;
    for (let k = m; k > 0; k -= 3) { const col = [a, f, b][(k / 3 | 0) % 3]; for (let t = -k; t <= k; t++) { const u = k - Math.abs(t); R(x, col, cx + t, cy - u * .7, 1, 1); R(x, col, cx + t, cy + u * .7, 1, 1); } }
    const r = G.rng(seed); for (let i = 0; i < w * h / 40; i++) { const a2 = 8 + r() * (w - 16) | 0, b2 = 8 + r() * (h - 16) | 0; R(x, [f, a, b][r() * 3 | 0], a2, b2, 1, 1); }
    for (let i = 0; i < w; i += 2) { R(x, '#e8dcc0', i, 0, 1, 1); R(x, '#e8dcc0', i, h - 1, 1, 1); }
  }), .1, seed);
};
// weicher Bodenschatten
G.blobTex = () => {
  const [c, x] = G.cv(64, 64), g = x.createRadialGradient(32, 32, 2, 32, 32, 31);
  g.addColorStop(0, 'rgba(20,10,5,.55)'); g.addColorStop(.6, 'rgba(20,10,5,.3)'); g.addColorStop(1, 'rgba(20,10,5,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t;
};
G.glowTex = () => {
  const [c, x] = G.cv(64, 64), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(.25, 'rgba(255,200,120,.5)'); g.addColorStop(1, 'rgba(255,160,60,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
};
