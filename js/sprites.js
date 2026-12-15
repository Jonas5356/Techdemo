'use strict';
/* Pixel-Art für Requisiten (Sprites) und Flächen von 3D-Möbeln */
(() => {
  const { R, B, sh, paint, rng, noise } = G;
  const OL = c => G.outline(c);
  const S = G.SPR = {};
  const F = G.FACE = {};
  const gold = '#d0a040', goldD = '#8a6420';
  const frame = (x, w, h) => { B(x, gold, 0, 0, w, h); R(x, goldD, 2, 2, w - 4, h - 4); };

  S.palm = () => OL(paint(34, 44, x => {
    const r = rng(5);
    for (let i = 0; i < 9; i++) { // Wedel
      const a = -2.6 + i * .65, L = 13 + r() * 5;
      for (let t = 0; t < L; t++) { const px = 17 + Math.cos(a) * t, py = 24 + Math.sin(a) * t * .9 + t * t * .025; R(x, t % 3 ? '#3f7a34' : '#5e9a44', px | 0, py | 0, 2, 1); if (t > 3 && t % 2) { R(x, '#2f6028', px | 0, py + 1 | 0, 1, 2); R(x, '#6aa84c', px + 1 | 0, py - 1 | 0, 1, 1); } }
    }
    R(x, '#5a4a2a', 16, 24, 2, 8);
    B(x, '#b8743a', 9, 31, 16, 12); R(x, '#d8944a', 9, 33, 16, 2); R(x, '#8a4e28', 10, 39, 14, 1); B(x, '#a8642e', 8, 30, 18, 3);
  }));
  S.lamp = (shade = '#3f8a4a') => OL(paint(12, 22, x => {
    B(x, shade, 1, 2, 10, 5); R(x, sh(shade, 1.4), 2, 3, 3, 1); R(x, '#e8e2c8', 5, 0, 2, 3);
    B(x, '#e2b850', 3, 7, 6, 4); R(x, '#fff0b0', 4, 8, 2, 1); B(x, '#c8982e', 5, 11, 2, 7); B(x, '#b8882a', 2, 18, 8, 3);
  }));
  S.candles = () => OL(paint(12, 14, x => { for (const i of [1, 5, 9]) { R(x, '#f4ecd8', i, 2 + (i == 5 ? -1 : 1), 2, 7); R(x, '#ffd070', i, i == 5 ? 0 : 2, 2, 1); } B(x, gold, 0, 9, 12, 2); B(x, gold, 5, 11, 2, 2); B(x, gold, 3, 12, 6, 2); }));
  S.coatrack = () => OL(paint(22, 40, x => {
    B(x, '#4a2e1c', 10, 4, 2, 34); B(x, '#4a2e1c', 5, 37, 12, 2);
    B(x, '#24201e', 3, 4, 8, 3); R(x, '#24201e', 2, 7, 10, 1);
    B(x, '#5a4a38', 12, 7, 7, 14); R(x, '#4a3c2e', 14, 9, 1, 10);
    B(x, '#2e3a4a', 2, 9, 7, 16); R(x, '#26303e', 4, 11, 1, 12);
    B(x, '#c8b890', 13, 2, 8, 3); R(x, '#a89870', 12, 5, 10, 1); R(x, '#6a2a2a', 13, 4, 8, 1);
    B(x, '#3a2a1a', 15, 30, 2, 8); R(x, '#d0b060', 15, 30, 2, 1);
  }));
  S.birch = (seed = 1) => OL(paint(56, 96, x => {
    const r = rng(seed);
    B(x, '#d6d0c4', 25, 40, 6, 56, .6); for (let j = 44; j < 94; j += 4 + (r() * 4 | 0)) R(x, '#2a2622', 25 + (r() * 3 | 0), j, 2 + (r() * 3 | 0), 1);
    R(x, '#d6d0c4', 21, 50, 5, 2); R(x, '#d6d0c4', 30, 44, 6, 2);
    const cols = ['#4f7a2e', '#6a9a3a', '#86b048', '#a8c860', '#3f6626'];
    for (let i = 0; i < 520; i++) {
      const a = r() * 6.28, d = Math.sqrt(r()), px = 28 + Math.cos(a) * d * 26, py = 32 + Math.sin(a) * d * 30;
      const c = cols[Math.min(4, (py < 26 ? 2 : 0) + (r() * 3 | 0) + (px < 22 ? 1 : 0))];
      R(x, py > 50 ? cols[4] : c, px | 0, py | 0, 2, 1 + (r() < .5));
    }
    for (let i = 0; i < 6; i++) R(x, '#3a3632', 24 + i, 64 + i * 3, 1, 3);
  }));
  S.carriage = () => OL(paint(64, 44, x => {
    for (const cx of [14, 50]) { for (let a = 0; a < 6.28; a += .05) R(x, '#3a2414', cx + Math.cos(a) * 9 | 0, 34 + Math.sin(a) * 9 | 0, 2, 2); for (let a = 0; a < 6.28; a += .52) for (let t = 2; t < 9; t++) R(x, '#6a4424', cx + Math.cos(a) * t | 0, 34 + Math.sin(a) * t | 0, 1, 1); B(x, '#c8a040', cx - 1, 33, 3, 3); }
    B(x, '#2a3a2e', 8, 8, 46, 20); R(x, '#223026', 10, 10, 42, 2); B(x, '#1e2a22', 22, 10, 14, 16); R(x, '#a8c0c0', 24, 12, 10, 6); R(x, '#d8e8e0', 25, 13, 3, 2);
    R(x, '#c8a040', 8, 8, 46, 1); R(x, '#c8a040', 8, 27, 46, 1); B(x, '#3a2a1e', 2, 18, 8, 3); B(x, '#3a2a1e', 54, 14, 8, 3); R(x, '#5a3a22', 56, 6, 2, 9);
    B(x, '#7a5a3a', 40, 2, 12, 7); B(x, '#6a3a2a', 42, 0, 8, 3);
  }));
  S.luggage = () => OL(paint(22, 20, x => {
    B(x, '#7a4a2a', 1, 8, 20, 11); R(x, '#5a3218', 1, 12, 20, 1); R(x, '#c8a050', 9, 10, 4, 2); R(x, '#4a2a16', 5, 8, 1, 11); R(x, '#4a2a16', 16, 8, 1, 11);
    B(x, '#3a4a5a', 4, 1, 13, 8); R(x, '#c8a050', 9, 3, 3, 1); R(x, '#2a3440', 6, 0, 9, 1);
  }));
  S.antlers = () => OL(paint(28, 18, x => {
    B(x, '#5a3a22', 10, 8, 8, 9); R(x, '#4a2e1a', 12, 10, 4, 5);
    const c = '#e0d2b0'; R(x, c, 12, 4, 1, 5); R(x, c, 15, 4, 1, 5);
    for (let i = 0; i < 9; i++) { R(x, c, 11 - i, 4 - (i * .4 | 0), 1, 1); R(x, c, 16 + i, 4 - (i * .4 | 0), 1, 1); }
    for (const [a, b] of [[7, 0], [4, 1], [1, 2]]) { R(x, c, a, b, 1, 3); R(x, c, 27 - a, b, 1, 3); }
  }));
  S.kaiser = () => OL(paint(22, 28, x => {
    frame(x, 22, 28); R(x, '#5a4a3a', 3, 3, 16, 22);
    R(x, '#e8c4a4', 8, 7, 6, 7); R(x, '#f0ece4', 7, 10, 1, 4); R(x, '#f0ece4', 14, 10, 1, 4); R(x, '#f0ece4', 7, 12, 8, 2); R(x, '#f0ece4', 6, 13, 2, 2); R(x, '#f0ece4', 14, 13, 2, 2);
    R(x, '#d8d4cc', 8, 6, 6, 1); R(x, '#2a1a12', 9, 9, 1, 1); R(x, '#2a1a12', 12, 9, 1, 1);
    R(x, '#b8c8d8', 5, 16, 12, 9); R(x, '#d8a840', 10, 17, 2, 2); R(x, '#a8202a', 5, 18, 3, 7); R(x, '#d8a840', 6, 16, 3, 1); R(x, '#d8a840', 13, 16, 3, 1);
  }));
  S.landscape = () => OL(paint(36, 24, x => {
    frame(x, 36, 24); R(x, '#a8c0c8', 3, 3, 30, 18); R(x, '#e8d0a0', 3, 3, 30, 4);
    for (let i = 3; i < 33; i++) { const h = 12 + Math.sin(i * .35) * 3 | 0; R(x, '#5a7a4a', i, h, 1, 21 - h); }
    for (let i = 3; i < 33; i++) { const h = 16 + Math.sin(i * .6 + 2) * 2 | 0; R(x, '#4a6a3a', i, h, 1, 21 - h); }
    R(x, '#8a8a80', 22, 7, 4, 5); R(x, '#8a8a80', 21, 5, 2, 3); R(x, '#a83a2a', 24, 6, 2, 1); R(x, '#5a8aa8', 3, 18, 30, 2);
  }));
  S.map = () => OL(paint(34, 24, x => {
    B(x, '#4a3020', 0, 0, 34, 24); R(x, '#e8dcb8', 2, 2, 30, 20);
    const pts = [[5, 11], [9, 6], [15, 4], [21, 5], [27, 8], [29, 13], [26, 18], [19, 19], [12, 18], [7, 16]];
    for (let i = 0; i < pts.length; i++) { const [a, b] = pts[i], [c, d] = pts[(i + 1) % pts.length]; for (let t = 0; t <= 1; t += .05) R(x, '#8a5a3a', a + (c - a) * t | 0, b + (d - b) * t | 0, 1, 1); }
    for (let j = 7; j < 18; j++) for (let i = 8; i < 28; i++) if ((i + j) % 3 == 0 && Math.hypot(i - 18, (j - 12) * 1.4) < 10) R(x, '#d8c48a', i, j, 1, 1);
    R(x, '#4a6a9a', 15, 6, 1, 6); R(x, '#4a6a9a', 16, 11, 3, 1); R(x, '#4a6a9a', 18, 12, 1, 5); R(x, '#a82a2a', 18, 11, 2, 2);
    R(x, '#6a4a2a', 6, 3, 10, 1);
  }));
  S.window = (curtain = '#7a2a3a', outside = 'garden') => OL(paint(26, 38, x => {
    B(x, '#f0ebe0', 2, 2, 22, 32); // Rahmen
    const sky = x.createLinearGradient(0, 4, 0, 32); sky.addColorStop(0, '#fff6dc'); sky.addColorStop(.5, '#ffe6a8'); sky.addColorStop(1, outside === 'garden' ? '#b8c870' : '#e8d0a0');
    x.fillStyle = sky; x.fillRect(4, 4, 18, 28);
    if (outside === 'garden') { for (let i = 4; i < 22; i++) R(x, '#9ab860', i, 20 + (Math.sin(i * .9) * 2 | 0), 1, 12); R(x, '#f4f0e4', 16, 10, 1, 12); }
    R(x, '#f0ebe0', 12, 4, 2, 28); R(x, '#f0ebe0', 4, 17, 18, 2); R(x, '#e0d8c8', 4, 11, 18, 1); R(x, '#e0d8c8', 4, 25, 18, 1);
    B(x, '#ece6d8', 0, 33, 26, 3);
    if (curtain) { B(x, curtain, 0, 0, 5, 36); B(x, curtain, 21, 0, 5, 36); R(x, sh(curtain, .7), 2, 2, 1, 32); R(x, sh(curtain, .7), 23, 2, 1, 32); B(x, sh(curtain, 1.1), 0, 0, 26, 3); R(x, gold, 0, 3, 26, 1); }
  }));
  S.shutterWindow = () => OL(paint(30, 36, x => {
    B(x, '#f0ebe0', 5, 2, 20, 32); R(x, '#2a3436', 7, 4, 16, 28); R(x, '#5a6a6a', 8, 5, 6, 12); R(x, '#4a5658', 16, 18, 6, 12);
    R(x, '#f0ebe0', 14, 4, 2, 28); R(x, '#f0ebe0', 7, 17, 16, 2);
    for (const a of [0, 25]) { B(x, '#3a6a4a', a, 3, 5, 30); for (let j = 5; j < 32; j += 2) R(x, '#2a5038', a + 1, j, 3, 1); }
    B(x, '#e8e0d0', 3, 0, 24, 3); B(x, '#e8e0d0', 4, 33, 22, 3);
    for (const a of [9, 13, 17, 21]) { R(x, '#c83a3a', a, 31, 2, 2); R(x, '#3a7a2a', a, 33, 2, 1); }
  }));
  S.door = (wood = '#6a3e22', open) => OL(paint(22, 40, x => {
    B(x, '#ece4d2', 0, 0, 22, 40); // Zarge
    if (open) { const g = x.createLinearGradient(0, 3, 0, 40); g.addColorStop(0, '#1c120c'); g.addColorStop(1, '#3a2a1c'); x.fillStyle = g; x.fillRect(3, 3, 16, 37); B(x, wood, 3, 3, 4, 37); return; }
    B(x, wood, 3, 3, 16, 37);
    for (const [a, b, h] of [[5, 6, 12], [12, 6, 12], [5, 21, 15], [12, 21, 15]]) { B(x, sh(wood, .85), a, b, 5, h, -1); R(x, sh(wood, 1.08), a + 1, b + 1, 3, h - 2); }
    R(x, '#e0b850', 16, 20, 2, 2); R(x, '#a07a2a', 16, 22, 1, 1);
  }));
  S.pots = () => OL(paint(40, 20, x => {
    B(x, '#3a2a1e', 0, 0, 40, 2);
    for (const [a, w, h] of [[1, 8, 8], [11, 10, 11], [23, 7, 7], [32, 7, 13]]) {
      R(x, '#5a4a3a', a + w / 2 | 0, 2, 1, 3);
      if (a == 32) { B(x, '#b8642e', a + 2, 5, 3, 7); B(x, '#c8743a', a, 12, 7, 6); continue; }
      B(x, '#c8743a', a, 5, w, h); R(x, '#e8a060', a + 1, 6, 2, h - 2); R(x, '#8a4a22', a + w - 2, 6, 1, h - 2);
    }
  }));
  S.herbs = () => OL(paint(24, 18, x => {
    B(x, '#5a3a22', 0, 0, 24, 2);
    for (const [a, c] of [[2, '#6a8a3a'], [9, '#8a9a5a'], [16, '#a8b060']]) { R(x, '#c8a070', a + 2, 2, 2, 3); for (let j = 0; j < 10; j++) R(x, sh(c, .8 + (j % 3) * .15), a + (j % 5), 5 + j, 3, 2); }
    B(x, '#e8e0c0', 18, 8, 4, 8); B(x, '#e8e0c0', 20, 12, 4, 5);
  }));
  S.cross = () => OL(paint(14, 20, x => {
    B(x, '#5a3a22', 6, 1, 3, 17); B(x, '#5a3a22', 2, 5, 11, 3); R(x, '#e0c8a0', 7, 6, 1, 6);
    R(x, '#c8a040', 3, 17, 9, 2); for (const [a, c] of [[1, '#d8b040'], [11, '#c86a8a'], [3, '#e8e0a0']]) R(x, c, a, 13, 2, 3);
  }));
  S.tea = () => OL(paint(22, 12, x => {
    B(x, '#f2eee6', 7, 2, 8, 7); R(x, '#4a6ab0', 7, 5, 8, 1); B(x, '#f2eee6', 15, 4, 3, 2); R(x, '#f2eee6', 10, 0, 2, 2);
    for (const a of [0, 18]) { B(x, '#f2eee6', a, 7, 4, 3); R(x, '#4a6ab0', a, 8, 4, 1); }
    B(x, '#d8c8a8', 0, 10, 22, 2);
  }));
  S.vase = () => OL(paint(14, 20, x => {
    for (let i = 0; i < 12; i++) R(x, ['#e8c040', '#d84a4a', '#f2eee6', '#c87ac8'][i % 4], 1 + (i * 5) % 12, 1 + (i * 3) % 8, 2, 2);
    R(x, '#4a7a3a', 5, 6, 1, 6); R(x, '#4a7a3a', 8, 5, 1, 7); B(x, '#4a7ab8', 4, 11, 6, 8); R(x, '#6a9ad8', 5, 12, 1, 5);
  }));
  S.gramophone = () => OL(paint(22, 24, x => {
    for (let k = 0; k < 9; k++) R(x, k % 2 ? '#d8a840' : '#b8862a', 12 - k, 2 + k * .9 | 0, 2 + k * 1.2 | 0, 2);
    for (let k = 0; k < 10; k++) R(x, '#e8c060', 4 + k, 1 + (k * .5 | 0), 1, 1 + k);
    R(x, '#8a6a2a', 13, 10, 2, 5); B(x, '#5a3420', 3, 14, 16, 8); R(x, '#2a1a14', 4, 13, 12, 1); R(x, '#c8a040', 10, 17, 2, 2);
  }));
  S.kitchenStuff = () => OL(paint(30, 12, x => {
    B(x, '#c8a070', 1, 5, 10, 5); R(x, '#e8d0a0', 2, 4, 8, 2); // Brotlaib
    B(x, '#e8e0d0', 13, 5, 9, 5); R(x, '#3a5a8a', 13, 7, 9, 1); for (const a of [14, 17, 19]) R(x, '#f2ecd8', a, 3, 3, 3); // Knödelschüssel
    B(x, '#b8642e', 24, 4, 5, 6); R(x, '#e0e0d8', 25, 2, 3, 2);
  }));
  S.sack = () => OL(paint(16, 18, x => { B(x, '#c8b088', 2, 4, 12, 13); R(x, '#a8906a', 5, 2, 6, 3); R(x, '#8a7050', 6, 4, 4, 1); R(x, '#a8906a', 4, 9, 8, 1); }));
  S.barrel = () => OL(paint(16, 20, x => { B(x, '#8a5a32', 2, 2, 12, 17); for (const j of [4, 10, 16]) R(x, '#4a4440', 2, j, 12, 1); R(x, '#a8743e', 4, 3, 1, 15); }));
  S.bench = () => OL(paint(36, 18, x => { B(x, '#7a5434', 2, 0, 32, 6); R(x, '#5a3a22', 2, 3, 32, 1); B(x, '#8a6440', 0, 8, 36, 3); for (const a of [3, 31]) B(x, '#4a3a2a', a, 6, 2, 12); }));
  S.pump = () => OL(paint(16, 24, x => { B(x, '#3a4a4a', 5, 2, 5, 18); B(x, '#3a4a4a', 10, 6, 5, 2); B(x, '#5a5a5a', 2, 0, 2, 8); R(x, '#3a4a4a', 3, 6, 3, 2); B(x, '#6a6a66', 3, 20, 10, 3); }));

  /* ---------- Flächentexturen für 3D-Möbel ---------- */
  F.books = (w, h) => noise(paint(w, h, x => {
    R(x, '#3a2214', 0, 0, w, h); const r = rng(w * 7 + h);
    for (let y = 2; y < h - 6; y += 10) {
      let i = 2; while (i < w - 2) { const bw = 2 + (r() * 2 | 0), bh = 6 + (r() * 3 | 0), c = ['#6a2a22', '#2a4a3a', '#7a5a2a', '#2e3a5a', '#5a2a4a', '#8a7a5a'][r() * 6 | 0]; if (i + bw > w - 2) break; if (r() < .07) { i += 3; continue; } B(x, c, i, y + 8 - bh, bw, bh, .5); R(x, gold, i, y + 9 - bh + 2, bw, 1); i += bw; }
      B(x, '#5a3a22', 0, y + 8, w, 2);
    }
    B(x, '#5a3a22', 0, 0, 2, h); B(x, '#5a3a22', w - 2, 0, 2, h); B(x, '#5a3a22', 0, h - 6, w, 6);
  }), .08, 3);
  F.tiles = (w, h, c = '#3f7a5e') => noise(paint(w, h, x => { // grüne Kacheln
    R(x, sh(c, .6), 0, 0, w, h);
    for (let j = 0; j < h; j += 8) for (let i = (j / 8 % 2) * 4; i < w; i += 8) { B(x, c, i, j, 8, 8, 1.3); R(x, sh(c, 1.25), i + 2, j + 2, 2, 2); R(x, sh(c, .8), i + 3, j + 4, 3, 1); }
  }), .1, 7);
  F.drawers = (w, h, wood) => noise(paint(w, h, x => {
    R(x, wood, 0, 0, w, h); const n = Math.max(1, Math.round(w / 16));
    for (let i = 0; i < n; i++) { const a = i * w / n | 0, ww = w / n | 0; B(x, sh(wood, .9), a + 2, 3, ww - 4, h - 6, -1); R(x, gold, a + ww / 2 - 1 | 0, h / 2 | 0, 2, 1); }
  }), .06, 2);
  F.velvet = (w, h, c) => noise(paint(w, h, x => { R(x, c, 0, 0, w, h); for (let j = 3; j < h; j += 5) for (let i = ((j / 5 | 0) % 2) * 3 + 2; i < w; i += 6) { R(x, sh(c, .7), i, j, 1, 1); R(x, sh(c, 1.15), i - 1, j - 1, 1, 1); } }), .08, 4);
  F.piano = (w, h) => noise(paint(w, h, x => {
    R(x, '#2a1810', 0, 0, w, h); B(x, '#3a2216', 2, 2, w - 4, 8, -1); B(x, '#3a2216', 2, 12, w - 4, 6, -1);
    R(x, gold, w / 2 - 4, 5, 8, 1); B(x, '#3a2216', 3, h - 6, 4, 6); B(x, '#3a2216', w - 7, h - 6, 4, 6);
  }), .05, 1);
  F.keys = (w, h) => paint(w, h, x => { R(x, '#f2eee4', 0, 0, w, h); for (let i = 0; i < w; i += 2) R(x, '#b8b0a0', i, 0, 1, h); for (let i = 1; i < w; i += 3.5) R(x, '#1a1410', i | 0, 0, 1, h * .6); });
  F.clock = (w, h) => noise(paint(w, h, x => {
    R(x, '#4a2a18', 0, 0, w, h); B(x, '#5a3420', 1, 1, w - 2, h - 2);
    B(x, gold, 1, 2, w - 2, w - 2); R(x, '#f2ead6', 2, 3, w - 4, w - 4);
    const c = w / 2; R(x, '#2a1a12', c - .5, 4, 1, c - 4); R(x, '#2a1a12', c, c + 1, 3, 1);
    B(x, '#2a1810', 2, w + 2, w - 4, h - w - 8, -1);
  }), .05, 4);
  F.kredenz = (w, h) => noise(paint(w, h, x => {
    const wd = '#8a6a44'; R(x, wd, 0, 0, w, h); R(x, '#6a4e30', 2, 2, w - 4, h * .5);
    for (let y = 4; y < h * .5; y += 9) { R(x, sh(wd, 1.1), 2, y + 7, w - 4, 1); for (let i = 4; i < w - 6; i += 7) { B(x, '#f2eee6', i, y, 6, 7, .5); R(x, '#3a6ab0', i + 2, y + 2, 2, 3); R(x, '#3a6ab0', i + 1, y + 4, 1, 1); } }
    B(x, sh(wd, 1.05), 0, h * .5 | 0, w, 3);
    for (let i = 0; i < 2; i++) { B(x, sh(wd, .9), 3 + i * (w / 2), h * .5 + 6, w / 2 - 6, h * .5 - 10, -1); R(x, gold, w / 2 - 3 + i * 4, h * .75, 1, 2); }
  }), .06, 5);
  F.stove = (w, h) => noise(paint(w, h, x => {
    R(x, '#e8e0cc', 0, 0, w, h); for (let j = 0; j < h; j += 6) for (let i = (j / 6 % 2) * 3; i < w; i += 6) B(x, '#ece6d6', i, j, 6, 6, .6);
    B(x, '#2a2624', 4, 3, 10, 7); R(x, '#ff9a30', 6, 5, 6, 3); R(x, '#ffe080', 7, 6, 3, 1);
    B(x, '#2a2624', w - 14, 3, 10, 8); R(x, '#4a4440', w - 12, 5, 6, 1);
  }), .05, 6);
  F.stone = (w, h) => noise(paint(w, h, x => { R(x, '#6a645a', 0, 0, w, h); for (let j = 0; j < h; j += 5) for (let i = (j / 5 % 2) * 4; i < w; i += 8) B(x, '#9a9282', i, j, 8, 5); }), .14, 8);
  F.roof = (w, h) => noise(paint(w, h, x => { R(x, '#6a2a1e', 0, 0, w, h); for (let j = 0; j < h; j += 4) for (let i = (j / 4 % 2) * 3; i < w; i += 6) B(x, '#a8462e', i, j, 6, 4, .8); }), .14, 9);
  F.hedge = (w, h) => noise(paint(w, h, x => { R(x, '#2e5226', 0, 0, w, h); const r = rng(w + h); for (let i = 0; i < w * h / 3; i++) R(x, ['#3e6a2e', '#4e7e36', '#5e8e3e', '#26461e'][r() * 4 | 0], r() * w | 0, r() * h | 0, 2, 1); }), .1, 2);
  F.flowers = (w, h) => paint(w, h, x => { R(x, '#4a3424', 0, 0, w, h); const r = rng(9); for (let i = 0; i < w * h / 4; i++) R(x, ['#3e6a2e', '#5e8e3e'][r() * 2 | 0], r() * w | 0, r() * h | 0, 2, 2); for (let i = 0; i < w * h / 14; i++) R(x, ['#d83a3a', '#f0d040', '#f2eee6', '#c86ad0', '#f08a3a'][r() * 5 | 0], r() * w | 0, r() * h | 0, 2, 2); });
  F.cloth = (w, h) => paint(w, h, x => { R(x, '#e4ddcc', 0, 0, w, h); for (let i = 0; i < w; i += 4) R(x, '#e0d8c8', i, 0, 1, h); R(x, '#d0c8b4', 0, h - 1, w, 1); for (let i = 1; i < w; i += 3) R(x, '#f8f6f0', i, h - 2, 1, 1); });
  F.papers = (w, h) => paint(w, h, x => {
    R(x, '#2a5a3a', 0, 0, w, h); B(x, '#1e4a2e', 1, 1, w - 2, h - 2, -1);
    B(x, '#f0e8d4', 5, 4, 9, 11); for (let j = 6; j < 14; j += 2) R(x, '#7a7060', 6, j, 6, 1);
    B(x, '#e8dcc0', 15, 6, 8, 10); R(x, '#a83a2a', 18, 13, 2, 2);
    B(x, '#1a1a2a', w - 9, 4, 4, 4); R(x, '#f4f0e8', w - 7, 2, 1, 3);
  });
})();
