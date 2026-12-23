'use strict';
/* Porträts für Dialoge: Brustbilder 96x112 im gezeichneten Stil, aus js/portraits_data.js entpackt.
   Drei Bilder je Figur: 0 ruhig, 1 sprechend (Mund offen), 2 Blinzeln. */
(() => {
  const PW = 96, PH = 112, cache = {}; G.PW = PW; G.PH = PH;
  G.portrait = id => {
    if (cache[id]) return cache[id];
    const [c, x] = G.cv(PW * 3, PH), d = G.PORTRAITS[id]; cache[id] = c; if (!d) return c;
    const pal = d.pal.match(/.{6}/g).map(h => parseInt(h, 16)), unpack = s => { const b = atob(s), o = new Uint8Array(PW * PH); let n = 0; for (let i = 0; i < b.length; i += 2) { const k = b.charCodeAt(i); o.fill(b.charCodeAt(i + 1), n, n += k); } return o; }, base = unpack(d.f[0]);
    d.f.forEach((s, f) => { const ix = f ? unpack(s) : base, im = x.createImageData(PW, PH); for (let i = 0; i < ix.length; i++) { const k = pal[ix[i] === 255 ? base[i] : ix[i]]; im.data[i * 4] = k >> 16; im.data[i * 4 + 1] = k >> 8 & 255; im.data[i * 4 + 2] = k & 255; im.data[i * 4 + 3] = 255; } x.putImageData(im, f * PW, 0); });
    return c;
  };
})();
