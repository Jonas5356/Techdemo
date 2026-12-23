'use strict';
/* Figuren: aus schattierten Grundformen gemalt. Bildgröße 40x64, 4 Richtungen (unten, oben, rechts, links)
   x 8 Bilder (0-5 Laufzyklus, 6-7 Atmen im Stand). */
(() => {
  const FW = 40, FH = 68, FOOT = 65, COLS = 8, R = G.ramp;
  G.FW = FW; G.FH = FH; G.FOOT = FOOT; G.COLS = COLS;
  const EYE = [34, 22, 26], WHITE = [244, 238, 226];

  function draw(o, dir, f, sit) {
    const p = new G.Pix(FW, FH), s = o.small ? .8 : 1, hs = o.small ? 1.16 : 1.17, side = dir >= 2;
    const walk = f < 6 && !sit, ph = walk ? f / 6 * Math.PI * 2 : 0;
    const bob = walk ? -(1 - Math.abs(Math.sin(ph))) * 1.2 : sit ? 9 : 0, ub = (sit ? f % 2 : f === 7) ? -1 : 0;
    const X = x => 20 + x * s, Y = (y, up = true) => FOOT + y * s + bob + (up ? ub : 0);
    const sk = R(o.skin, 6, .7, .8), coat = R(o.coat || '#555', 7), legs = R(o.legs || '#333', 6), shoe = R(o.shoes || '#2a201c', 5);
    const hair = R(o.hair || '#4a2e1c', 6), wide = o.wide ? 1.5 : 0;
    // Beinstellung
    let lA = 0, lB = 0, xA = 0, xB = 0;
    if (walk) { if (!side) { lA = Math.max(0, Math.sin(ph)) * 3; lB = Math.max(0, -Math.sin(ph)) * 3; } else { xA = Math.sin(ph) * 5.5; xB = -xA; lA = Math.max(0, Math.cos(ph)) * 2.6; lB = Math.max(0, -Math.cos(ph)) * 2.6; } }
    const legY0 = -19, isDress = !!o.dress;
    const leg = (hx, fx, lift, near) => {
      const r = near ? legs : R(G.dk(o.legs || '#333', .78), 6);
      if (sit) { // Oberschenkel waagrecht (Seite) bzw. verkürzt (vorne), Unterschenkel senkrecht
        const F = y => FOOT + y * s, kx = side ? hx + 8 : fx + Math.sign(fx) * .8, ky = side ? -11.5 : -9.5, sh = near ? shoe : R('#1e1614', 5), col = o.stock ? R(o.stock, 5) : r;
        if (dir !== 1) { if (!isDress || o.short) p.cap(X(kx), F(ky), X(kx + (side ? .4 : 0)), F(-3), 3 * s, 2.5 * s, col, { rim: .12, bias: -.06 }); p.ell(X(kx + (side ? 1.8 : 0)), F(-1), (side ? 4.2 : 3.6) * s, 2.3 * s, sh, { spec: .5, rim: .1 }); }
        if (!isDress || o.short) { if (side) p.cap(X(hx - 2.5), F(-12), X(kx), F(ky), 3.7 * s, 3.3 * s, col, { rim: .12 }); else p.ell(X(kx), F(ky - 1.5), 3.9 * s, 3.8 * s, col, { rim: .12 }); }
        return;
      }
      if (!isDress || o.short) p.cap(X(hx), Y(legY0, false), X(fx), Y(-4 - lift, false), 3.3 * s, 2.6 * s, o.stock ? R(o.stock, 5) : r, { rim: .12 });
      const sh = near ? shoe : R('#1e1614', 5);
      p.ell(X(fx + (side ? 1.2 : 0)), Y(-2 - lift, false), (side ? 4.2 : 3.6) * s, 2.3 * s, sh, { spec: .5, rim: .1 });
    };
    // Rock
    const skirt = () => {
      const dc = R(o.dress, 7), top = o.short ? -24 : -23, hem = sit ? (o.short ? -17 : -10) : o.short ? -9 : -1.5, hw = (o.short ? 10 : 12.5) + wide + (sit ? 1.5 : 0);
      const sw = walk ? Math.sin(ph) * 1.2 : 0;
      const pts = sit && side ? [[X(-5), Y(top)], [X(5.5), Y(top)], [X(10), Y(top + 6)], [X(10), Y(-2, false)], [X(4), Y(-2, false)], [X(-6), Y(hem)]] : side ? [[X(-5), Y(top)], [X(5.5), Y(top)], [X(hw * .75 + sw), Y(hem)], [X(-hw * .7 + sw), Y(hem)]] : [[X(-6.5 - wide / 2), Y(top)], [X(6.5 + wide / 2), Y(top)], [X(hw + sw * .4), Y(hem)], [X(-hw + sw * .4), Y(hem)]];
      p.poly(pts, dc, { sh: (x, y, u, t) => { const fold = Math.sin((x - 20) * .85 + t * 1.5) * .08; return p.lit(u * .85, .1, Math.sqrt(1 - u * u * .72)) + fold + (t > .94 ? -.12 : 0); }, rim: .14 });
      if (o.apron) { const ar = R(o.apron, 6), aw = side ? 4 : 7 + wide / 2; p.poly(side ? [[X(2), Y(top + 1)], [X(6), Y(top + 1)], [X(8.5), Y(hem - 3)], [X(3), Y(hem - 3)]] : [[X(-aw + 1), Y(top + 1)], [X(aw - 1), Y(top + 1)], [X(aw + 1.5), Y(hem - 3)], [X(-aw - 1.5), Y(hem - 3)]], ar, { sh: (x, y, u, t) => .72 + Math.sin((x - 20) * 1.1) * .07 - t * .12, rim: .1 }); }
    };
    // Rumpf
    const torso = () => {
      const tw = (o.small ? 8 : 9) + wide, cut = o.tails ? -10 : isDress ? -23 : -18.5;
      const pts = side ? [[X(-5.6), Y(-38.5)], [X(5), Y(-38.5)], [X(7.4), Y(-32)], [X(6), Y(-23)], [X(6.4), Y(cut)], [X(o.tails ? -7.5 : -6), Y(cut)], [X(-6), Y(-23)], [X(-6.8), Y(-31)]]
        : [[X(-tw + 1), Y(-38.5)], [X(tw - 1), Y(-38.5)], [X(tw + .3), Y(-34)], [X(tw - 2.2), Y(-22)], [X(tw - 1.6), Y(cut)], [X(-tw + 1.6), Y(cut)], [X(-tw + 2.2), Y(-22)], [X(-tw - .3), Y(-34)]];
      const body = isDress ? R(o.bodice || o.dress, 7) : coat;
      p.poly(pts, body, { sh: 'cyl', rim: .14, amb: .3 });
      if (dir === 0 && !isDress) { // Hemd, Weste, Krawatte
        const sh = R(o.shirt || '#f0ebe0', 5);
        p.poly([[X(-2.6), Y(-38.5)], [X(2.6), Y(-38.5)], [X(0), Y(-27)]], sh, { v: .8 });
        if (o.vest) { const v = R(o.vest, 6); p.poly([[X(-4), Y(-34)], [X(-1.2), Y(-30)], [X(-1.2), Y(-19.5)], [X(-4.6), Y(-20.5)]], v, { sh: 'cyl', rim: .1 }); p.poly([[X(4), Y(-34)], [X(1.2), Y(-30)], [X(1.2), Y(-19.5)], [X(4.6), Y(-20.5)]], v, { sh: 'cyl', rim: .1 }); for (let k = 0; k < 3; k++) p.set(X(-2.4), Y(-28 + k * 3), [226, 190, 96]); }
        if (o.tie) { const t = R(o.tie, 5); p.poly([[X(-1.3), Y(-37.5)], [X(1.3), Y(-37.5)], [X(1), Y(-29)], [X(0), Y(-27.5)], [X(-1), Y(-29)]], t, { sh: 'cyl' }); }
        if (o.bowtie) { const t = R(o.bowtie, 5); p.ell(X(-1.6), Y(-37.4), 1.8, 1.2, t); p.ell(X(1.6), Y(-37.4), 1.8, 1.2, t); }
        // Revers
        const lp = R(G.dk(o.coat, .8), 6);
        p.poly([[X(-3), Y(-38.5)], [X(-5.2), Y(-38)], [X(-4.6), Y(-26)], [X(-2.2), Y(-31)]], lp, { sh: 'cyl', rim: .12 });
        p.poly([[X(3), Y(-38.5)], [X(5.2), Y(-38)], [X(4.6), Y(-26)], [X(2.2), Y(-31)]], lp, { sh: 'cyl', rim: .12 });
        if (o.chain) { for (let i = 0; i < 5; i++) p.set(X(1.5 + i * .8), Y(-24 + Math.sin(i * .8) * 1.4), [232, 196, 90]); p.set(X(5.4), Y(-24), [255, 230, 140]); }
        if (o.apronMan) { const a = R(o.apronMan, 6); p.poly([[X(-6), Y(-22)], [X(6), Y(-22)], [X(7), Y(-8)], [X(-7), Y(-8)]], a, { sh: 'cyl', rim: .12 }); }
      }
      if (dir === 0 && isDress) {
        if (o.collar) { const c = R(o.collar, 5); p.rect(X(-3) | 0, Y(-40) | 0, Math.round(6 * s), 3, (i, j) => p.rv(c, .75 + ((i + j) % 2) * .15, i, j)); }
        if (o.brooch) { p.ell(X(0), Y(-35.5), 1.6, 1.8, R('#e8d8c0', 4), { spec: .8 }); }
        if (o.sash) { const sc = R(o.sash, 6); p.rect(X(-tw + 2) | 0, Y(-24.5) | 0, Math.round((tw * 2 - 4) * s), Math.ceil(2.6 * s), (i, j) => p.rv(sc, .55 + (j % 2) * .15, i, j)); }
        if (o.apron) { const ar = R(o.apron, 6); p.poly([[X(-4.5), Y(-34)], [X(4.5), Y(-34)], [X(5), Y(-23)], [X(-5), Y(-23)]], ar, { v: .8, rim: .1 }); p.line(X(-4.5), Y(-34), X(-7.5), Y(-38.5), ar[4]); p.line(X(4.5), Y(-34), X(7.5), Y(-38.5), ar[4]); }
      }
      if (dir === 1 && o.apron) { const ar = R(o.apron, 6); p.rect(X(-tw + 1.5) | 0, Y(-24) | 0, Math.round((tw * 2 - 3) * s), 2, ar[4]); p.ell(X(0), Y(-23), 2.5, 1.8, ar); }
      if (dir === 1 && o.tails) p.line(X(0), Y(-22), X(0), Y(-10.5), coat[1]);
    };
    const arm = (sx, hx, hy, near) => {
      const sl = o.sleeve ? R(o.sleeve, 6) : isDress ? R(o.bodice || o.dress, 7) : coat;
      const c = near ? sl : sl.map(v => v.map(q => q * .86 | 0));
      if (o.puff) p.ell(X(sx), Y(-35), 4.2 * s, 4.4 * s, c, { rim: .12 });
      if (o.rolled) { p.cap(X(sx), Y(-37), X((sx + hx) / 2), Y((-37 + hy) / 2), 3 * s, 2.7 * s, c, { rim: .12 }); p.cap(X((sx + hx) / 2), Y((-37 + hy) / 2), X(hx), Y(hy), 2.5 * s, 2.1 * s, sk, { rim: .1 }); }
      else p.cap(X(sx), Y(-36.5), X(hx), Y(hy), 2.9 * s, 2.4 * s, c, { rim: .12, amb: .3 });
      p.ell(X(hx), Y(hy + 1.6), 2.5 * s, 2.5 * s, o.gloves ? R(o.gloves, 5) : sk, { rim: .08 });
    };
    const head = () => {
      const hc = side ? .8 : 0, cy = -47.5, rx = 7.6 * s * hs, ry = 8.4 * s * hs;
      const HX = x => 20 + (hc + x * hs) * s, HY = y => FOOT + (cy + y * hs) * s + bob + ub;
      // Haare hinten
      if (o.hairStyle === 'braids' && dir !== 0) { for (const sx of side ? [-5] : [-4, 4]) for (let i = 0; i < 6; i++) p.ell(HX(sx), HY(6 + i * 2.6), 2.2, 1.8, hair, { rim: .15 }); }
      if (o.hairStyle === 'bun' && dir === 1) p.ell(HX(0), HY(-5), 5.5 * s, 4.6 * s, hair, { rim: .15 });
      p.cap(X(side ? 0 : 0), Y(-37), X(side ? .4 : 0), Y(-41), 2.5 * s, 2.5 * s, sk);
      p.ell(HX(0), HY(0), rx, ry, sk, { rim: .1, amb: .35 });
      // Ohren
      if (!side) { p.ell(HX(-7.6), HY(1), 1.6, 2.4, sk); p.ell(HX(7.6), HY(1), 1.6, 2.4, sk); } else p.ell(HX(-1.5), HY(1), 1.8, 2.5, sk, { rim: .2 });
      if (dir === 0) {
        // Augen
        const IR = G.hex(o.eyes || '#4a6aa8'); for (const ex of [-3.1, 3.1]) { const x = Math.round(HX(ex)) - 1, y = Math.round(HY(1.2)); p.rect(x, y - 2, 2, 4, EYE); p.rect(x, y + 1, 2, 1, IR); p.set(x + (ex < 0 ? 1 : 0), y - 1, WHITE); p.set(x + (ex < 0 ? 0 : 1), y, G.shade(IR, 1.25)); if (o.lashes) p.set(x + (ex < 0 ? -1 : 2), y - 2, EYE); p.rect(x - (ex < 0 ? 1 : 0), y - 4, 3, 1, G.shade(o.brow || o.hair || '#4a2e1c', .75)); }
        if (o.glasses) { const gc = [206, 204, 214]; for (const ex of [-3.1, 3.1]) { const x = Math.round(HX(ex)) - 1, y = Math.round(HY(1.2)); p.set(x - 1, y + 2, gc); p.set(x + 2, y + 2, gc); p.rect(x, y + 2, 2, 1, gc); } p.set(Math.round(HX(0)), Math.round(HY(1.2)), gc); }
        p.set(Math.round(HX(0)), Math.round(HY(3.5)), G.shade(o.skin, .8)); p.set(Math.round(HX(.5)), Math.round(HY(3.5)), G.shade(o.skin, .9));
        if (!o.beard) p.rect(Math.round(HX(-1.2)), Math.round(HY(5.8)), 3, 1, G.shade(o.lip || '#b05a50', 1));
        for (const cx of [-5, 5]) p.rect(Math.round(HX(cx)) - 1, Math.round(HY(4.2)), 3, 2, [240, 130, 130], 120);
      }
      if (side) {
        const x = Math.round(HX(3.6)), y = Math.round(HY(1.2)); p.rect(x, y - 2, 2, 4, EYE); p.rect(x, y + 1, 2, 1, G.hex(o.eyes || '#4a6aa8')); p.set(x + 1, y - 1, WHITE); p.rect(x - 1, y - 3, 3, 1, G.shade(o.hair || '#4a2e1c', .8));
        p.rect(Math.round(HX(7.2)), Math.round(HY(2)), 1, 2, sk[3]); if (!o.beard) p.rect(Math.round(HX(5.2)), Math.round(HY(5.8)), 2, 1, G.shade(o.lip || '#b05a50', 1));
        p.rect(Math.round(HX(3.6)), Math.round(HY(4.2)), 3, 2, [240, 130, 130], 120);
      }
      // Frisuren
      const hst = o.hairStyle || 'short', top = y => (x, yy) => yy < HY(y);
      if (dir === 1) { // Hinterkopf
        if (hst === 'scarf') { const sc = R(o.scarf, 7); p.poly([[HX(-7.5), HY(1)], [HX(7.5), HY(1)], [HX(8.2), HY(6)], [HX(0), HY(17)], [HX(-8.2), HY(6)]], sc, { sh: (x, y, u, t) => .62 - Math.abs(u) * .2 - t * .16 + Math.sin(x * 1.3) * .05, rim: .12 }); p.ell(HX(0), HY(-1), rx + 1, ry + .6, sc, { rim: .1 }); flowers(HX(0), HY(1), rx, ry * 1.2); }
        else if (hst !== 'bald') p.ell(HX(0), HY(-1), rx + .8, ry + .5, hair, { rim: .15, clip: top(hst === 'short' ? 5.5 : 7), spec: .25 });
        else p.ell(HX(0), HY(0), rx + .6, ry, hair, { clip: (x, y) => y > HY(-1) && y < HY(5), rim: .15 });
        if (hst === 'bun') p.ell(HX(0), HY(-3), 4.6, 4, hair, { rim: .15, spec: .3 });
        if (hst === 'braids') { for (const sx of [-4, 4]) p.ell(HX(sx), HY(-6), 2.6, 2, R(o.bow, 5)); }
      } else if (!side) {
        if (hst === 'short') { p.ell(HX(0), HY(-3), rx + .7, ry - 1.5, hair, { clip: (x, y) => y < HY(-2.5) + Math.abs(x - HX(0)) * .35 || Math.abs(x - HX(0)) > rx - 1.5 && y < HY(1.5), rim: .15, spec: .3 }); }
        if (hst === 'bald') { p.ell(HX(-6.6), HY(.5), 2.2, 4, hair, { rim: .15 }); p.ell(HX(6.6), HY(.5), 2.2, 4, hair, { rim: .15 }); p.ell(HX(-2), HY(-5.4), 2.6, 1.6, R(o.skin, 6), { v: .95 }); }
        if (hst === 'bun') { p.ell(HX(0), HY(-9.5), 4.4, 3.4, hair, { rim: .15, spec: .3 }); p.ell(HX(0), HY(-3), rx + .9, ry - 1.2, hair, { clip: (x, y) => y < HY(-3.5) + Math.abs(x - HX(0)) * .5 || Math.abs(x - HX(0)) > rx - 1 && y < HY(3), rim: .15, spec: .3 }); }
        if (hst === 'braids') { p.ell(HX(0), HY(-3), rx + .7, ry - 1.5, hair, { clip: (x, y) => y < HY(-3) + Math.abs(x - HX(0)) * .3 || Math.abs(x - HX(0)) > rx - 1.2 && y < HY(2), rim: .15, spec: .3 }); for (const sx of [-7.6, 7.6]) for (let i = 0; i < 5; i++) p.ell(HX(sx), HY(4 + i * 2.6), 2.1, 1.7, hair, { rim: .15 }); for (const sx of [-5, 5]) p.ell(HX(sx), HY(-7), 2.8, 2.1, R(o.bow, 5), { rim: .1 }); }
        if (hst === 'scarf') { const sc = R(o.scarf, 7), face = (x, y) => ((x + .5 - HX(0)) / (rx - 1.6)) ** 2 + ((y + .5 - HY(1.6)) / (ry - 2)) ** 2 < 1; p.ell(HX(0), HY(-.6), rx + 1.6, ry + 1.4, sc, { clip: (x, y) => !face(x, y), rim: .1 }); for (let a = 3.5; a < 5.95; a += .08) p.set(Math.round(HX(0) + Math.cos(a) * (rx - 2.2) - .5), Math.round(HY(1.6) + Math.sin(a) * (ry - 2.6) - .5), G.shade(o.hair, 1)); flowers(HX(0), HY(-6), rx * .8, ry * .35); p.poly([[HX(-1), HY(9)], [HX(-5), HY(14)], [HX(-1.6), HY(14.4)], [HX(0), HY(10)]], sc, { sh: 'cyl', rim: .1 }); p.poly([[HX(1), HY(9)], [HX(4.6), HY(13.6)], [HX(1.4), HY(14.6)], [HX(0), HY(10)]], sc, { sh: 'cyl', rim: .1 }); p.ell(HX(0), HY(9.2), 2.2, 1.6, sc, { spec: .3 }); }
      } else { // Seite
        if (hst === 'short') p.ell(HX(-.6), HY(-2.5), rx + .6, ry - 1.2, hair, { clip: (x, y) => y < HY(-2.5) || x < HX(-1) && y < HY(4), rim: .15, spec: .3 });
        if (hst === 'bald') p.ell(HX(-3), HY(1), 4.5, 4, hair, { clip: (x, y) => x < HX(-1) && y > HY(-2), rim: .15 });
        if (hst === 'bun') { p.ell(HX(-1), HY(-2.5), rx + .8, ry - 1, hair, { clip: (x, y) => y < HY(-3) || x < HX(-.5) && y < HY(5), rim: .15, spec: .3 }); p.ell(HX(-6.5), HY(-5), 4, 3.8, hair, { rim: .15 }); }
        if (hst === 'braids') { p.ell(HX(-.6), HY(-2.5), rx + .6, ry - 1.4, hair, { clip: (x, y) => y < HY(-2.5) || x < HX(-1) && y < HY(3), rim: .15, spec: .3 }); for (let i = 0; i < 6; i++) p.ell(HX(-4.5), HY(5 + i * 2.6), 2.1, 1.7, hair, { rim: .15 }); p.ell(HX(-3), HY(-7), 3, 2.2, R(o.bow, 5)); }
        if (hst === 'scarf') { const sc = R(o.scarf, 7), face = (x, y) => x > HX(1.2) - Math.max(0, (y - HY(4)) * .5) && y > HY(-4.2) - (HX(8) - x) * .28; p.poly([[HX(-8), HY(0)], [HX(1), HY(5)], [HX(0), HY(10)], [HX(-6), HY(13.5)], [HX(-9), HY(9)]], sc, { sh: (x, y, u, t) => .6 - t * .2 + Math.sin(y * .9 + x * .5) * .05, rim: .12 }); p.ell(HX(-.9), HY(-.8), rx + 1.3, ry + 1.2, sc, { clip: (x, y) => !face(x, y), rim: .1 }); flowers(HX(-3), HY(-1), rx * .8, ry * .9); p.poly([[HX(2.4), HY(8)], [HX(5.8), HY(8.4)], [HX(6.4), HY(13)], [HX(3), HY(12.4)]], sc, { sh: 'cyl', rim: .1 }); }
      }
      // Bärte
      if (o.beard === 'kaiser' && dir !== 1) { const b = R(o.beardColor || '#e8e4dc', 5); if (!side) { p.ell(HX(-5.4), HY(5), 3, 4.6, b, { rim: .12 }); p.ell(HX(5.4), HY(5), 3, 4.6, b, { rim: .12 }); p.poly([[HX(-5), HY(4.4)], [HX(5), HY(4.4)], [HX(3), HY(6.4)], [HX(0), HY(5.6)], [HX(-3), HY(6.4)]], b, { v: .8 }); } else { p.ell(HX(.5), HY(5.5), 3.4, 4.4, b, { rim: .12 }); p.poly([[HX(3), HY(4.2)], [HX(8.2), HY(4.4)], [HX(7), HY(6)], [HX(3), HY(6.2)]], b, { v: .8 }); } }
      if (o.beard === 'full' && dir !== 1) { const b = R(o.beardColor || o.hair, 6); if (!side) { p.ell(HX(0), HY(6.5), 7.4, 5.8, b, { rim: .14, clip: (x, y) => y > HY(3.2) || Math.abs(x - HX(0)) > 5.6 }); p.ell(HX(0), HY(10.5), 4.6, 3.4, b, { rim: .14 }); p.rect(Math.round(HX(-1.2)), Math.round(HY(5.6)), 3, 1, G.shade(o.lip || '#a85a50', .9)); } else { p.ell(HX(2.6), HY(6.5), 5.6, 5.4, b, { rim: .14, clip: (x, y) => y > HY(3.5) || x < HX(1.5) }); p.ell(HX(4.2), HY(10), 3.6, 3, b, { rim: .14 }); } }
      if (o.beard === 'mustache' && dir !== 1) { const b = R(o.beardColor || o.hair, 5); if (!side) p.poly([[HX(-3.4), HY(4.6)], [HX(3.4), HY(4.6)], [HX(3), HY(6)], [HX(0), HY(5.2)], [HX(-3), HY(6)]], b, { v: .5 }); else p.poly([[HX(4.5), HY(4.4)], [HX(8), HY(4.6)], [HX(7.5), HY(6)], [HX(4.5), HY(5.8)]], b, { v: .5 }); }
      // Hüte
      if (o.hat === 'bowler') { const hc2 = R(o.hatColor || '#2a2420', 6); p.ell(HX(side ? -.5 : 0), HY(-5.2), rx + 3.4, 2.4, hc2, { flat: true, rim: .15 }); p.ell(HX(side ? -.5 : 0), HY(-8.5), rx - .6, ry - 3.2, hc2, { clip: (x, y) => y < HY(-5.5), rim: .15, spec: .7 }); p.rect(Math.round(HX(-6.4)), Math.round(HY(-6.6)), Math.round(12.8 * hs), 1, G.shade(o.band || '#5a2a2a', 1)); }
      if (o.hat === 'kepi') { const hc2 = R(o.hatColor || '#2a3450', 6); p.ell(HX(side ? -.3 : 0), HY(-6.5), rx - .2, 4.4, hc2, { clip: (x, y) => y < HY(-3.6), rim: .15 }); p.rect(Math.round(HX(side ? -7 : -7.2)), Math.round(HY(-5)), Math.round(14.4 * hs), 2, G.shade(o.band || '#b83030', 1)); if (dir === 0) p.ell(HX(0), HY(-3.2), rx - 1, 1.6, R('#1a1a20', 4), { flat: true }); if (side) p.poly([[HX(4), HY(-3.8)], [HX(10), HY(-3)], [HX(9.5), HY(-2.2)], [HX(4), HY(-2.6)]], R('#1a1a20', 4), { v: .4 }); }
      if (o.hat === 'cap') { const hc2 = R(o.hatColor || '#5a5040', 6); p.ell(HX(side ? -.5 : 0), HY(-5), rx + 1.4, ry - 3.6, hc2, { clip: (x, y) => y < HY(-3.6), rim: .15 }); if (dir === 0) p.ell(HX(0), HY(-3.4), rx - .4, 1.8, R(G.dk(o.hatColor || '#5a5040', .7), 4), { flat: true }); if (side) p.poly([[HX(3), HY(-4.4)], [HX(10.5), HY(-3.6)], [HX(9.5), HY(-2.4)], [HX(3), HY(-3)]], hc2, { v: .3 }); }
      // Streublumen auf dem Kopftuch
      function flowers(cx, cy, a, b) { const sc = G.hex(o.scarf), on = (x, y) => { const c = p.get(x, y); return c && c[0] - c[1] > (sc[0] - sc[1]) * .35 && c[1] < sc[1] * 2.1; }; for (let i = 0; i < 9; i++) { const q = i * 2.4, d = Math.sqrt((i + .4) / 9), x = Math.round(cx + Math.cos(q) * d * a), y = Math.round(cy + Math.sin(q) * d * b); if (!on(x, y)) continue; p.set(x, y, [244, 206, 110]); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if ((i + u + v) % 2 && on(x + u, y + v)) p.set(x + u, y + v, [250, 236, 216]); } }
    };

    // Reihenfolge je Richtung
    const swing = walk ? Math.sin(ph) : 0, aw = (o.small ? 8 : 9) + wide;
    if (dir === 0 || dir === 1) {
      const fl = dir === 0 ? 1 : -1;
      if (o.hairStyle === 'braids' && dir === 0) { } // vorne gezeichnet
      if (o.tails && dir === 1) torsoTails();
      leg(-3.6, -3.8, lA, true); leg(3.6, 3.8, lB, true);
      if (isDress) skirt();
      torso();
      arm(-aw + .5, -aw - .4, -22.5 + swing * 1.6 * fl, true); arm(aw - .5, aw + .4, -22.5 - swing * 1.6 * fl, true);
      head();
    } else {
      arm(-1, -1 + swing * -4, -22.8, false);
      leg(0, xB, lB, false); leg(0, xA, lA, true);
      if (isDress) skirt();
      torso();
      head();
      arm(.5, .5 + swing * 4, -22.5, true);
    }
    function torsoTails() { }
    p.inner(.86).outline(.3);
    let c = p.canvas(); if (dir === 3) c = G.flipX(c); return c;
  }
  G.charSheet = (o, opt = {}) => {
    const [c, x] = G.cv(FW * COLS, FH * 4);
    for (let d = 0; d < 4; d++) for (let f = 0; f < COLS; f++) x.drawImage(draw(o, d === 3 ? 3 : d, f, opt.sit), f * FW, d * FH);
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
  // Wien, Bahn und Turzany
  G.CAST = {
    player: { skin: '#f0bc94', hair: '#6a4024', eyes: '#5a7a3a', coat: '#8a5e3a', legs: '#5e4632', vest: '#c89a3e', tie: '#b8323a', shirt: '#f6f0e2', hat: 'bowler', hatColor: '#3a2e2a', band: '#a83a3a', shoes: '#3a2418' },
    graf: { skin: '#eab08e', hair: '#e0dcd4', eyes: '#4a5a7a', hairStyle: 'bald', beard: 'mustache', beardColor: '#eeeae4', coat: '#26242e', legs: '#3a3a44', vest: '#6a6a74', chain: true, tails: true, shirt: '#faf6ee', bowtie: '#26242e', shoes: '#18141a', glasses: true },
    wechsler: { skin: '#e8b090', hair: '#2a2220', eyes: '#5a4a32', beard: 'full', beardColor: '#3a2e28', hat: 'bowler', hatColor: '#1a1618', band: '#1a1618', coat: '#22222a', legs: '#2a2a30', vest: '#3a3440', shirt: '#f2ece0', tie: '#2a2430', shoes: '#16121a', chain: true },
    ostrowski: { skin: '#dca484', hair: '#5a4a3a', eyes: '#6a6a5a', beard: 'mustache', beardColor: '#6a5a48', hat: 'cap', hatColor: '#3e4634', coat: '#4a5240', legs: '#2a2420', vest: '#6a5a3e', shirt: '#e8e2d2', tie: '#2a2a2a', shoes: '#1e1612' },
    stationmaster: { skin: '#e8a888', hair: '#8a6a4a', eyes: '#4a5a6a', beard: 'mustache', beardColor: '#9a7a52', hat: 'kepi', hatColor: '#2a3050', band: '#b83030', coat: '#2e3656', legs: '#2a2e40', shirt: '#f0ece2', tie: '#1a1a22', chain: true, shoes: '#18141a', wide: true },
    conductor: { skin: '#eab094', hair: '#3a2a20', eyes: '#4a4a3a', beard: 'mustache', hat: 'kepi', hatColor: '#3a3a44', band: '#c8a040', coat: '#3a3a48', legs: '#30303a', shirt: '#ece6da', tie: '#1a1a22', shoes: '#18141a' },
    baeuerin: { skin: '#d89c7c', hair: '#8a8278', eyes: '#4a3a2a', hairStyle: 'scarf', scarf: '#a03a30', dress: '#4a3a4a', bodice: '#3a3036', apron: '#e8dcc0', sleeve: '#ece4d2', shoes: '#2a1e18', lip: '#9a5a50' },
    dido: { skin: '#d49a7a', hair: '#ece8e0', eyes: '#5a6a6a', beard: 'full', beardColor: '#f0ece4', hat: 'bowler', hatColor: '#2a2420', band: '#7a2a2a', coat: '#8a6a44', sleeve: '#e8e0cc', rolled: true, legs: '#d8d0bc', vest: '#8a6a44', shirt: '#ece4d0', shoes: '#5a4030' },
    vasyl: { skin: '#e2a47e', hair: '#c8a060', eyes: '#5a6a8a', hat: 'cap', hatColor: '#4a4234', coat: '#3a3228', sleeve: '#ece6d4', rolled: true, legs: '#cfc6b0', vest: '#3a3228', shirt: '#ece6d4', shoes: '#3a2a1e', small: true },
  };

})();
