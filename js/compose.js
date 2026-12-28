'use strict';
/* Szenen-Guss: malt Boden und alle festen Objekte zu einem Bild zusammen und behandelt es als Ganzes.
   1. gemeinsame Schlagschatten aus einer Sonnenrichtung, ohne doppelte Verdunklung
   2. Kontaktschatten, wo Objekte den Boden berühren
   3. Grashalme, die über Sockel und Stämme wachsen
   4. Dunst über der Kulisse außerhalb des Spielbereichs (nur außen), innen stattdessen Halbschatten und Wandverdunklung
   5. eine gemeinsame Palette für alles, mit geordnetem Dithering
   Danach werden aus dem fertigen Bild wieder Ausschnitte für die Tiefensortierung geschnitten. */
(() => {
  // Spätsommerpalette: gedämpfte Erdtöne, warme Lichter, violette Schatten
  const PAL = ('141018 241c2c 362a40 4a3c52 5e5066 ' +
    '1c2a24 24382c 2e4630 3a5a34 466a38 547a3c 648a40 769a46 88aa4e 9cba5a b0c868 c4d47e d8e0a0 ' +
    '3a2a26 54392e 6e4c38 8a6446 a8805a c09c70 d6b88c e8d2aa f4e8cc ' +
    '5a5458 74706e 908a84 aca498 c8c0b0 e0d8c8 f6f0e2 6e6680 8a84a0 a8a2b8 c4bed0 ' +
    '4a2422 6e2e28 92402e b65a38 d07a4a e49c68 ' +
    '76542a 9c7634 c09840 d8b450 eacc72 f4e2a2 ' +
    '22324a 2c4a66 3a6684 528aa4 7cb0c0 b4d8dc ' +
    'a02a36 d0483e e8824a f0b83e f6e0a0 e47a94 f2b4c0 8a4aa0 b080d0 4a66b8 7a9ae0 fbf8f0 ' +
    '2a4a3c 3c6a50 5a8c66 ' +
    '26383e 34505a 4a6a70 688a8a 90aea6 ' + // Bachwasser
    '42302a 5e3e28 845830 ' +
    // Innenräume: Parkett, Teppichrot, Rosé, Fliesenblau, Kachelgrün
    '36150e 511414 6d2410 7b3f1a 87341b 9c3418 ac4a23 d04820 c8782b d69f7b edc891 ' +
    '611017 700f1c 7f1923 9b1e16 5f1b28 bc495d 8f5859 c27e82 ' +
    '314a83 3275cc 5d7daf a9bbaa 479357 a56135 a06b6f c49766 322f62 6c85a5 df8117').split(' ').map(h => G.hex('#' + h));
  G.PAL = PAL;
  const cache = new Map();
  const nearest = (r, g, b) => {
    const k = (r >> 2) << 12 | (g >> 2) << 6 | (b >> 2); let v = cache.get(k); if (v !== undefined) return v;
    let best = 0, bd = 1e12;
    for (let i = 0; i < PAL.length; i++) { const c = PAL[i], dr = r - c[0], dg = g - c[1], db = b - c[2], rm = (r + c[0]) / 2; const d = (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best); return best;
  };
  // Bilddaten auf die Palette abbilden (geordnetes Dithering hält Verläufe weich)
  G.palMap = (D, W, H, amt = 6) => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4; if (D[i + 3] < 8) continue; const o = (G.bayer(x, y) - .5) * amt;
      const c = PAL[nearest(Math.max(0, Math.min(255, D[i] + o)), Math.max(0, Math.min(255, D[i + 1] + o)), Math.max(0, Math.min(255, D[i + 2] + o)))];
      D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2];
    }
  };
  G.palCanvas = c => { const x = c.getContext('2d'), im = x.getImageData(0, 0, c.width, c.height); G.palMap(im.data, c.width, c.height); x.putImageData(im, 0, 0); return c; };

  G.compose = (room, b) => {
    const { W, H } = room, T = G.T, img = b.getImageData(0, 0, W, H), D = img.data, own = new Int16Array(W * H).fill(-1), shd = new Uint8Array(W * H);
    const all = room.items, items = all.filter(it => it.c && !it.dyn).sort((a, b2) => a.key - b2.key);
    // 1. alles in Tiefenreihenfolge zusammenmalen und merken, welchem Objekt ein Pixel gehört
    items.forEach((it, idx) => {
      const c = it.c, w = c.width, h = c.height, s = c.getContext('2d').getImageData(0, 0, w, h).data;
      for (let j = 0; j < h; j++) { const y = it.y + j; if (y < 0 || y >= H) continue; for (let i = 0; i < w; i++) { const x = it.x + i; if (x < 0 || x >= W) continue; const si = (j * w + i) * 4, a = s[si + 3]; if (!a) continue; const d = (y * W + x) * 4, k = a / 255; D[d] = D[d] * (1 - k) + s[si] * k; D[d + 1] = D[d + 1] * (1 - k) + s[si + 1] * k; D[d + 2] = D[d + 2] * (1 - k) + s[si + 2] * k; if (a > 190) own[y * W + x] = idx; } }
    });
    const ground = o => o < 0 || items[o].low;
    const mul = (p, f) => { D[p] *= f[0]; D[p + 1] *= f[1]; D[p + 2] *= f[2]; };
    // 2. Schlagschatten: eine Sonne, ein Schattenton, keine Überlagerung
    const ext = !!room.d.ext, k = ext ? -.75 : -.45, q = ext ? -.32 : -.22, SHC = ext ? [.64, .62, .76] : [.7, .66, .78];
    const [tc, tx] = G.cv(8, 8);
    const werfer = [...items, ...all.filter(it => it.c && it.dyn && it.wurf && it.show === undefined && !it.tag)]; // auch Dinge, die sich auf der Stelle bewegen, werfen ihren Schatten hier
    werfer.forEach((it, idx) => {
      if (it.low || it.shadow === false || it.c.height < 24) return;
      const w = it.c.width, h = Math.min(it.c.height, it.castH || 1e9), fx = it.x + w / 2, fy = it.y + it.c.height - 2;
      const x0 = Math.floor(fx - w / 2 - 2), x1 = Math.ceil(fx + w / 2 - k * h + 2), y0 = Math.floor(fy - 3), y1 = Math.ceil(fy - q * h + 3);
      tc.width = x1 - x0; tc.height = y1 - y0; tx.setTransform(1, 0, 0, 1, fx - x0, fy - y0); tx.transform(1, 0, k, q, 0, 0); const sl = it.sil0 || (it.sil0 = G.silhouette(it.c)); tx.drawImage(sl, 0, sl.height - h, w, h, -w / 2, -h + 2, w, h); tx.setTransform(1, 0, 0, 1, 0, 0);
      const m = tx.getImageData(0, 0, tc.width, tc.height).data;
      for (let y = 0; y < tc.height; y++) for (let x = 0; x < tc.width; x++) {
        const a = m[(y * tc.width + x) * 4 + 3]; if (a < 90) continue; const X = x0 + x, Y = y0 + y; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
        const pi = Y * W + X, o = own[pi]; if (o === idx || shd[pi]) continue; if (!ground(o) && (items[o].key <= it.key + .05 || items[o].noShade)) continue;
        if (!ground(o)) { const hb = items[o].y + items[o].c.height - 2 - Y; if (hb > 9 && G.bayer(X, Y) < (hb - 9) / 15) continue; } // auf stehenden Dingen steigt der Schatten nur ein Stück hoch
        shd[pi] = 1; mul(pi * 4, SHC);
      }
    });
    for (const it of werfer) if (it.dyn && !it.low) it.shadow = false;
    if (!ext) {
      // Innen: weicher Halbschatten am Rand, im Schachbrett gerastert
      const half = SHC.map(f => (1 + f) / 2);
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const pi = y * W + x; if (shd[pi] || !ground(own[pi]) || (x + y) & 1) continue;
        if (shd[pi - 1] === 1 || shd[pi + 1] === 1 || shd[pi - W] === 1 || shd[pi + W] === 1) { shd[pi] = 2; mul(pi * 4, half); }
      }
      // Möbel an der Rückwand verdunkeln die Tapete rundum ein wenig
      const FY = room.FY;
      for (let y = 0; y < FY; y++) for (let x = 1; x < W - 1; x++) {
        const pi = y * W + x; if (!ground(own[pi])) continue; let dmin = 9;
        for (let r = 1; r <= 5 && dmin > r; r++) if (!ground(own[pi - r] ?? -1) || !ground(own[pi + r] ?? -1) || (y + r < FY && !ground(own[pi + r * W]))) dmin = r;
        if (dmin < 9) { const f = 1 - .2 * (1 - (dmin - 1) / 5); mul(pi * 4, [f, f * .98, f * 1.02]); }
      }
    }
    // 3. Kontaktschatten: Boden direkt neben und unter Objekten etwas dunkler
    const solidAt = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !ground(own[y * W + x]);
    for (let y = 1; y < H; y++) for (let x = 1; x < W - 1; x++) {
      const pi = y * W + x; if (!ground(own[pi])) continue;
      let n = 0; if (solidAt(x, y - 1)) n += 2; if (solidAt(x, y - 2)) n += 1; if (solidAt(x - 1, y)) n += 1.5; if (solidAt(x + 1, y)) n += 1.5; if (solidAt(x - 2, y)) n += .7; if (solidAt(x + 2, y)) n += .7; if (solidAt(x, y - 3)) n += .5;
      if (n) { const f = 1 - Math.min(.3, n * .05); mul(pi * 4, [f, f, f * 1.04]); }
    }
    // 4. Grashalme vor Sockeln und Stämmen
    const g = G.rng(77);
    if (ext) for (let y = 2; y < H - 1; y++) for (let x = 0; x < W; x++) {
      const o = own[y * W + x]; if (ground(o) || items[o].noGrass) continue; const below = (y + 1) * W + x; if (!ground(own[below])) continue;
      const bi = below * 4; if (!(D[bi + 1] > D[bi] * 1.05 && D[bi + 1] > D[bi + 2] * 1.15)) continue; if (g() > .55) continue;
      const len = 1 + (g() * 3 | 0); for (let i = 0; i < len; i++) { const p = ((y - i) * W + x) * 4, f = .95 + i * .1; D[p] = Math.min(255, D[bi] * f); D[p + 1] = Math.min(255, D[bi + 1] * f); D[p + 2] = Math.min(255, D[bi + 2] * f); }
    }
    // 5. Dunst über der Kulisse
    const HZ = [236, 230, 214], ox = room.sx(0), fy0 = room.sy(0), bnd = room.d.play || [0, 0, room.d.W, room.d.D];
    if (room.d.play) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const pi = y * W + x, o = own[pi]; let a;
      if (o >= 0 && !items[o].low) a = items[o].far ? .1 : 0;
      else { const X = (x - ox) / T, Z = (y - fy0) / T; a = Math.max(0, Math.min(1, Math.max(bnd[0] - X, X - bnd[2], Z - bnd[3], bnd[1] - Z) / 1.2)) * .13; }
      if (a <= 0) continue; const p = pi * 4, l = (D[p] + D[p + 1] + D[p + 2]) / 3;
      for (let c = 0; c < 3; c++) D[p + c] = (D[p + c] * .75 + l * .25) * (1 - a) + HZ[c] * a;
    }
    // 6. gemeinsame Palette; was weit weg liegt (eigen), behält seine Töne im Dunst
    const fern = items.some(it => it.eigen) ? new Uint8ClampedArray(D) : null; G.palMap(D, W, H);
    if (fern) for (let i = 0; i < W * H; i++) if (own[i] >= 0 && items[own[i]].eigen) for (let c = 0; c < 3; c++) D[i * 4 + c] = fern[i * 4 + c];
    b.putImageData(img, 0, 0);
    // 7. Ausschnitte für die Tiefensortierung; flache und hintere Objekte brauchen keinen
    const minZ = room.d.play ? room.d.play[1] + .2 : -1e9, keep = [];
    items.forEach((it, idx) => {
      const cut = !it.low && it.key > minZ;
      if (cut) {
        const w = it.c.width, h = it.c.height, [c, cx] = G.cv(w, h), im = cx.createImageData(w, h);
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = it.x + i, Y = it.y + j; if (X < 0 || Y < 0 || X >= W || Y >= H || own[Y * W + X] !== idx) continue; const s = (Y * W + X) * 4, d = (j * w + i) * 4; im.data[d] = D[s]; im.data[d + 1] = D[s + 1]; im.data[d + 2] = D[s + 2]; im.data[d + 3] = 255; }
        cx.putImageData(im, 0, 0); keep.push(Object.assign(it, { c, shadow: false, sil: null }));
      } else if (it.over) keep.push(Object.assign(it, { c: null, sil: null }));
    });
    for (const it of all) if (it.dyn) { for (const f of it.pr?.frames || []) if (!f.pal) { G.palCanvas(f.c); f.pal = 1; } if (it.c && !it.pr?.frames) G.palCanvas(it.c); keep.push(it); } else if (!it.c && it.over && !keep.includes(it)) keep.push(it);
    room.items = keep;
  };
})();
