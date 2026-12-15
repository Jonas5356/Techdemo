'use strict';
/* 2D-Renderer: Raum aus Ebenen, Tiefensortierung, Lichtkarte, Lichtstrahlen, Staub, Farbstimmung.
   Interne Auflösung 480x270, ganzzahlig hochskaliert. */
(() => {
  const { T, VH } = G, SIDE = 10, SOUTH = 12; let VW = 480, VHT = 270;
  G.VW = VW; G.VHT = VHT;
  G.fx = { light: true, beams: true, glow: true, shadows: true, grade: true, vig: true };
  const out = document.getElementById('game'), octx = out.getContext('2d');
  const [view, vctx] = G.cv(VW, VHT);
  let scale = 1, offX = 0, offY = 0;
  G.resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 3), cw = out.clientWidth * dpr | 0, ch = out.clientHeight * dpr | 0;
    out.width = cw; out.height = ch;
    // ganzzahlige Skalierung, interne Auflösung passt sich dem Seitenverhältnis an (etwa 270 Pixel hoch)
    scale = Math.max(1, Math.round(ch / 290)); VW = Math.ceil(cw / scale); VHT = Math.ceil(ch / scale);
    if (VW > 720) { scale = Math.max(scale, Math.ceil(cw / 720)); VW = Math.ceil(cw / scale); VHT = Math.ceil(ch / scale); }
    view.width = VW; view.height = VHT; G.VW = VW; G.VHT = VHT;
    offX = (cw - VW * scale) / 2 | 0; offY = (ch - VHT * scale) / 2 | 0; octx.imageSmoothingEnabled = false;
    G.view = { scale: scale / dpr, offX: offX / dpr, offY: offY / dpr };
  };

  /* ---------- Raum bauen ---------- */
  const glowC = (() => { const [c, x] = G.cv(64, 64), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; })();
  const tint = (c, col) => { const [t, x] = G.cv(c.width, c.height); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(c, 0, 0); return t; };
  const glows = {}; const glowOf = col => glows[col] || (glows[col] = tint(glowC, col));
  const cache = {}; const C = (k, f) => cache[k] || (cache[k] = f());

  G.build = id => {
    const d = G.ROOMS[id], ext = !!d.ext, wallPx = ext ? 0 : Math.round((d.H || 3.2) * VH), FY = ext ? 150 : wallPx;
    const W = d.W * T + SIDE * 2, H = FY + d.D * T + SOUTH;
    const room = { id, d, W, H, FY, wallPx, solids: [], inter: [], exits: [], npcs: [], items: [], lights: [], shafts: [], upd: [], fg: [] };
    const sx = x => SIDE + x * T, sy = z => FY + z * T; room.sx = sx; room.sy = sy;
    const [bg, b] = G.cv(W, H); room.bg = bg;
    b.fillStyle = '#0c0907'; b.fillRect(0, 0, W, H);
    // Boden und Wand
    if (ext) { const g = G.ART.floor.grass(d.W + 2, (H / T | 0) + 2); b.drawImage(g, 0, 0); }
    else {
      b.drawImage(C('fl' + id, () => G.ART.floor[d.floor](d.W, d.D)), SIDE, FY);
      b.drawImage(C('wall' + id, () => G.ART.wall(d.paper, d.panel, d.W, d.H || 3.2)), SIDE, 0);
      // Kontaktschatten an der Wand
      const gr = b.createLinearGradient(0, FY, 0, FY + 14); gr.addColorStop(0, 'rgba(20,10,8,.45)'); gr.addColorStop(1, 'rgba(20,10,8,0)'); b.fillStyle = gr; b.fillRect(SIDE, FY, d.W * T, 14);
      for (const s of [0, 1]) { const x0 = s ? SIDE + d.W * T - 12 : SIDE, g2 = b.createLinearGradient(x0 + (s ? 12 : 0), 0, x0 + (s ? 0 : 12), 0); g2.addColorStop(0, 'rgba(20,10,8,.4)'); g2.addColorStop(1, 'rgba(20,10,8,0)'); b.fillStyle = g2; b.fillRect(x0, FY, 12, d.D * T); }
    }
    for (const [x, z, w, dd] of d.paths || []) b.drawImage(G.ART.gravel(w * T, dd * T, x * 7 + z), sx(x), sy(z));
    // Teppiche
    for (const o of d.obj) if (o.t === 'rug') { b.drawImage(C('rug' + id + o.x, () => G.ART.rug(o.w, o.d, o.pal, o.w * 3)), sx(o.x), sy(o.z)); }
    // Wandschmuck (Nordwand bzw. Fassade)
    for (const o of d.deco || []) {
      const c = C('deco' + o.s + (o.v || ''), () => G.ART.deco[o.s](o.v)), wz = o.wz || 0;
      const x = Math.round(sx(o.at) - c.width / 2), y = Math.round(sy(wz) - o.y * VH - c.height / 2);
      if (ext) room.items.push({ key: wz - .01, c, x, y, shadow: false }); else b.drawImage(c, x, y);
      if (o.say) room.inter.push({ rect: [o.at - c.width / T / 2, wz, c.width / T, .4], say: o.say });
    }
    // Fenster
    const SUN = 'rgba(255,214,150,';
    for (const w of d.win || []) {
      if (w.wall === 'n') {
        const c = C('win' + w.v + (w.y ? 's' : ''), () => G.ART.deco.window(w.v, w.y ? 'sky' : 'garden')), y = w.y || 1.75;
        const x = Math.round(sx(w.at) - c.width / 2), yy = Math.round(sy(0) - y * VH - c.height / 2); b.drawImage(c, x, yy);
        const gx0 = x + 7, gx1 = x + c.width - 7, gy0 = yy + 5, gy1 = yy + c.height - 9, fx = 1.4 * T, fz = (y * VH + c.height / 2) * .9;
        room.shafts.push({ poly: [[gx0, gy0], [gx1, gy0], [gx1 + fx, gy1 + fz], [gx0 + fx, gy1 + fz]], src: [(gx0 + gx1) / 2, gy0], dst: [(gx0 + gx1) / 2 + fx, gy1 + fz], patch: [[gx0 + fx - 2, sy(0) + fz * .55], [gx1 + fx + 2, sy(0) + fz * .55], [gx1 + fx + 10, sy(0) + fz * 1.05], [gx0 + fx + 8, sy(0) + fz * 1.05]], win: [gx0, gy0, gx1 - gx0, gy1 - gy0] });
        room.inter.push({ rect: [w.at - .8, 0, 1.6, .4], say: 'Durch das Fenster sieht man den Garten in der Nachmittagssonne. Irgendwo summt eine Hummel.' });
      } else {
        const wx = w.wall === 'w' ? 0 : W - SIDE, y0 = sy(w.at - .7), y1 = sy(w.at + .7);
        room.fg.push({ win: true, x: wx, y0, y1, curtain: w.v });
        if (w.wall === 'w') room.shafts.push({ poly: [[SIDE, y0], [SIDE, y1], [SIDE + 3.6 * T, y1 + 1.2 * T], [SIDE + 3.6 * T, y0 + 1.2 * T]], src: [SIDE, (y0 + y1) / 2], dst: [SIDE + 3.6 * T, (y0 + y1) / 2 + 1.2 * T], patch: [[SIDE + 1.4 * T, y0 + .7 * T], [SIDE + 3.8 * T, y0 + 1.1 * T], [SIDE + 3.8 * T, y1 + 1.3 * T], [SIDE + 1.4 * T, y1 + .8 * T]], win: [SIDE - 4, y0, 4, y1 - y0] });
        room.inter.push({ rect: [w.wall === 'w' ? 0 : d.W - .4, w.at - .7, .4, 1.4], say: 'Durch das Fenster sieht man den Garten in der Nachmittagssonne. Irgendwo summt eine Hummel.' });
      }
    }
    // Türen
    for (const o of d.doors || []) {
      if (o.rect) { room.exits.push(Object.assign({}, o)); continue; }
      let rect;
      if (o.wall === 'n') { const c = C('door', () => G.ART.deco.door(null, true)); b.drawImage(c, Math.round(sx(o.at) - c.width / 2), FY - c.height); rect = [o.at - .5, 0, 1, .55]; }
      else if (o.wall === 's') { rect = [o.at - .6, d.D - .5, 1.2, .6]; room.fg.push({ gap: true, x0: sx(o.at - .75), x1: sx(o.at + .75) }); b.fillStyle = 'rgba(90,60,36,.9)'; b.fillRect(sx(o.at - .6), sy(d.D) - 14, 1.2 * T, 14); }
      else { rect = [o.wall === 'w' ? 0 : d.W - .55, o.at - .5, .55, 1]; room.fg.push({ door: true, x: o.wall === 'w' ? 0 : W - SIDE, y0: sy(o.at - .6), y1: sy(o.at + .6), side: o.wall }); }
      room.exits.push(Object.assign({ rect }, o));
    }
    // Möbel und Requisiten
    const frontOf = (x, z) => { for (const [a, bb, w, h] of room.solids) if (x >= a && x <= a + w && z >= bb && z <= bb + h) return bb + h; return null; };
    for (const o of d.obj) {
      if (o.t === 'rug') continue;
      const hasW = o.w !== undefined;
      const rects = o.sol || (hasW && o.solid !== false ? [[o.x, o.z, o.w, o.d]] : []); room.solids.push(...rects);
    }
    for (const o of d.obj) {
      if (o.t === 'rug') continue;
      const hasW = o.w !== undefined, cx = hasW ? o.x + o.w / 2 : o.x, cz = hasW ? o.z + o.d / 2 : o.z;
      let it = null;
      if (o.t === 'lamp' || o.t === 'sprite') {
        const sp = o.t === 'lamp' ? C('lamp' + (o.shade || ''), () => G.SPRITES.lamp(o.shade)) : C('sp' + o.s + (o.v || ''), () => G.SPRITES[o.s](o.v));
        const lift = (o.y || 0) * VH, fz = o.y ? cz : hasW ? o.z + o.d * .8 : cz, key = o.y ? (frontOf(cx, cz) ?? cz) + .002 : fz;
        const x = Math.round(sx(cx) - sp.ox), y = Math.round(sy(fz) - lift - sp.c.height + sp.oy);
        it = { key, c: sp.c, x, y, shadow: !o.y && (sp.c.height > 30) };
        if (o.t === 'lamp') { const L = { x: sx(cx), y: sy(cz) - lift - 18, r: 70, col: 'rgba(255,190,110,', on: o.on !== false, k: 1, flick: true }; room.lights.push(L); room.inter.push({ rect: [cx - .25, cz - .25, .5, .5], act: 'lamp', lamp: L, prio: .25 }); }
      } else {
        const pr = G.PROP[o.t](o), fz = hasW ? o.z + o.d : cz, x = Math.round(sx(o.x) - pr.ox), y = Math.round(sy(fz) - pr.c.height + pr.oy);
        it = { key: o.t === 'house' ? -1 : fz, c: pr.c, x, y, pr };
        if (o.t === 'stairs' && o.land) { const lp = G.PROP.landing({ w: o.land }); room.items.push({ key: 1, c: lp.c, x: Math.round(sx(o.x - o.land) - lp.ox), y: Math.round(sy(1) - lp.c.height + lp.oy) }); }
        if (pr.pend) { const px = x + pr.pend.x, py = y + pr.pend.y, len = pr.pend.len; it.over = (ctx, t) => { const a = Math.sin(t * Math.PI) * .22, ex = px + Math.sin(a) * len, ey = py + Math.cos(a) * len; ctx.strokeStyle = '#c8a040'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px + .5, py); ctx.lineTo(ex + .5, ey); ctx.stroke(); ctx.fillStyle = '#e8c050'; ctx.fillRect(Math.round(ex) - 2, Math.round(ey) - 2, 4, 4); ctx.fillStyle = '#fff0b0'; ctx.fillRect(Math.round(ex) - 1, Math.round(ey) - 2, 1, 1); }; }
        if (pr.frames) { it.spin = 0; it.fi = 0; it.over = null; room.upd.push((t, dt) => { it.fi = (it.fi + dt * (1.2 + it.spin * 2)) % 12; it.spin *= Math.pow(.35, dt); it.c = pr.frames[it.fi | 0].c; }); }
        if (pr.fire) room.lights.push({ x: x + pr.fire.x, y: y + pr.fire.y, r: 90, col: 'rgba(255,140,50,', on: true, k: 1.2, fire: true });
      }
      room.items.push(it);
      if (o.say !== undefined || o.act) room.inter.push({ rect: hasW ? [o.x, o.z, o.w, o.d] : [o.x - .3, o.z - .3, .6, .6], say: o.say, act: o.act, item: it });
    }
    for (const [x, y, z, c, i, dist] of d.lights || []) room.lights.push({ x: sx(x), y: sy(z) - y * VH, r: dist * 16, col: `rgba(${c >> 16},${c >> 8 & 255},${c & 255},`, on: true, k: i * .7, fire: true });
    for (const it of room.items) if (it.c && it.shadow !== false && (it.shadow || it.c.height > 44)) it.sil = G.silhouette(it.c);
    // Staub in Lichtstrahlen, Pollen draußen
    room.dust = [];
    const rr = G.rng(id.length * 31);
    for (const s of room.shafts) for (let k = 0; k < 40; k++) { const u = rr(), v = rr(), [a, bq, c, dq] = s.poly; const top = [a[0] + (bq[0] - a[0]) * u, a[1] + (bq[1] - a[1]) * u], bot = [dq[0] + (c[0] - dq[0]) * u, dq[1] + (c[1] - dq[1]) * u]; room.dust.push({ x: top[0] + (bot[0] - top[0]) * v, y: top[1] + (bot[1] - top[1]) * v, ph: rr() * 6.28, s: rr() }); }
    if (ext) for (let k = 0; k < 90; k++) room.dust.push({ x: rr() * W, y: 60 + rr() * (H - 60), ph: rr() * 6.28, s: rr(), pollen: true });
    room.amb = ext ? [255, 246, 228] : (d.amb2 || [172, 150, 132]);
    return room;
  };

  /* ---------- Zeichnen ---------- */
  let cam = { x: 0, y: 0 };
  const [sc, s] = G.cv(16, 16), [lc, l] = G.cv(16, 16);
  G.screenOf = (room, wx, wz, hpx = 0) => ({ x: (room.sx(wx) - cam.x) * G.view.scale + G.view.offX, y: (room.sy(wz) - hpx - cam.y) * G.view.scale + G.view.offY });
  G.camTo = (room, px, py, snap) => {
    const tx = room.W <= VW ? (room.W - VW) / 2 : Math.max(0, Math.min(room.W - VW, px - VW / 2));
    const ty = room.H <= VHT ? (room.H - VHT) / 2 : Math.max(0, Math.min(room.H - VHT, py - VHT / 2 - 10));
    if (snap) { cam.x = tx; cam.y = ty; } else { cam.x += (tx - cam.x) * .1; cam.y += (ty - cam.y) * .1; }
  };
  G.draw = (room, actors, t, fade) => {
    const f = G.fx;
    if (sc.width !== room.W || sc.height !== room.H) { sc.width = lc.width = room.W; sc.height = lc.height = room.H; }
    s.imageSmoothingEnabled = false; s.globalCompositeOperation = 'source-over'; s.globalAlpha = 1;
    s.drawImage(room.bg, 0, 0);
    // Lichtflecken der Fenster auf dem Boden
    if (f.beams) for (const sh of room.shafts) { s.globalCompositeOperation = 'lighter'; s.fillStyle = 'rgba(255,200,130,.22)'; poly(s, sh.patch); s.fill(); s.globalCompositeOperation = 'source-over'; }
    // Tiefensortierte Liste
    const list = room.items.concat(actors.map(a => ({ key: a.z, actor: a })));
    list.sort((a, b) => a.key - b.key);
    // Schatten
    if (f.shadows) {
      s.globalAlpha = room.d.ext ? .3 : .2;
      const k = room.d.ext ? -.75 : -.45, q = room.d.ext ? -.32 : -.22;
      for (const it of list) {
        let sil, fx, fy;
        if (it.actor) { const a = it.actor; sil = a.sil; fx = room.sx(a.x); fy = room.sy(a.z); s.save(); s.translate(fx, fy); s.transform(1, 0, k, q, 0, 0); s.drawImage(sil, a.sx, a.sy, G.FW, G.FH, -20, -61, G.FW, G.FH); s.restore(); continue; }
        if (!it.sil) continue; fx = it.x + it.c.width / 2; fy = it.y + it.c.height - 2;
        s.save(); s.translate(fx, fy); s.transform(1, 0, k, q, 0, 0); s.drawImage(it.sil, -it.c.width / 2, -it.c.height + 2); s.restore();
      }
      s.globalAlpha = 1;
    }
    for (const it of list) {
      if (it.actor) { const a = it.actor; s.drawImage(a.sheet, a.sx, a.sy, G.FW, G.FH, Math.round(room.sx(a.x)) - 20, Math.round(room.sy(a.z)) - 61, G.FW, G.FH); continue; }
      if (it.c) s.drawImage(it.c, it.x, it.y); if (it.over) it.over(s, t);
    }
    // Vordergrund: Seitenwände, Schnittkante vorne
    drawWalls(room);
    // Lichtkarte
    if (f.light) {
      const [ar, ag, ab] = room.amb; l.globalCompositeOperation = 'source-over'; l.fillStyle = `rgb(${ar},${ag},${ab})`; l.fillRect(0, 0, room.W, room.H);
      l.globalCompositeOperation = 'lighter';
      for (const L of room.lights) { if (!L.on) continue; const fl = L.fire ? .82 + Math.sin(t * 17 + L.x) * .08 + Math.sin(t * 23.7) * .07 + Math.sin(t * 5.1) * .05 : L.flick ? .96 + Math.sin(t * 13 + L.x) * .03 : 1; const r = L.r * (L.fire ? .95 + fl * .05 : 1); const g = l.createRadialGradient(L.x, L.y, 0, L.x, L.y, r); g.addColorStop(0, L.col + (.62 * L.k * fl) + ')'); g.addColorStop(.5, L.col + (.22 * L.k * fl) + ')'); g.addColorStop(1, L.col + '0)'); l.fillStyle = g; l.fillRect(L.x - r, L.y - r, r * 2, r * 2); }
      if (f.beams) for (const sh of room.shafts) { l.fillStyle = 'rgba(120,100,70,.55)'; poly(l, sh.patch); l.fill(); const g = l.createLinearGradient(sh.src[0], sh.src[1], sh.dst[0], sh.dst[1]); g.addColorStop(0, 'rgba(110,90,60,.5)'); g.addColorStop(1, 'rgba(110,90,60,0)'); l.fillStyle = g; poly(l, sh.poly); l.fill(); }
      s.globalCompositeOperation = 'multiply'; s.drawImage(lc, 0, 0); s.globalCompositeOperation = 'source-over';
    }
    // Leuchten: Lichtstrahlen, Lichthöfe, Staub
    s.globalCompositeOperation = 'lighter';
    if (f.beams) for (const sh of room.shafts) { const g = s.createLinearGradient(sh.src[0], sh.src[1], sh.dst[0], sh.dst[1]); g.addColorStop(0, 'rgba(255,214,150,.2)'); g.addColorStop(1, 'rgba(255,214,150,0)'); s.fillStyle = g; poly(s, sh.poly); s.fill(); }
    if (f.glow) {
      for (const L of room.lights) if (L.on) { const r = L.fire ? 26 + Math.sin(t * 19) * 3 : 22; s.globalAlpha = L.fire ? .55 : .7; s.drawImage(glowOf(L.fire ? '#ff9a40' : '#ffc070'), L.x - r, L.y - r, r * 2, r * 2); }
      for (const sh of room.shafts) { const [x, y, w, h] = sh.win; s.globalAlpha = .35; s.drawImage(glowOf('#ffe0a0'), x - w * .6, y - h * .3, w * 2.2, h * 1.6); }
      s.globalAlpha = 1;
    }
    if (f.beams) for (const p of room.dust) { const x = p.x + Math.sin(t * .3 + p.ph) * 4 + (p.pollen ? (t * 4 + p.s * 300) % room.W - p.x * .0 : 0), y = p.y + Math.sin(t * .23 + p.ph * 2) * 5; const tw = .4 + .6 * Math.max(0, Math.sin(t * (1 + p.s) + p.ph)); s.fillStyle = `rgba(255,236,190,${(p.pollen ? .5 : .65) * tw})`; s.fillRect(Math.round(p.pollen ? (p.x + t * 5 * (.5 + p.s)) % room.W : x), Math.round(y), 1, 1); }
    s.globalCompositeOperation = 'source-over';
    // Ausschnitt in die Ansicht
    vctx.fillStyle = '#0c0907'; vctx.fillRect(0, 0, VW, VHT);
    vctx.drawImage(sc, -Math.round(cam.x), -Math.round(cam.y));
    if (f.grade) { vctx.globalCompositeOperation = 'soft-light'; vctx.fillStyle = room.d.ext ? 'rgba(255,200,130,.35)' : 'rgba(255,170,90,.4)'; vctx.fillRect(0, 0, VW, VHT); vctx.globalCompositeOperation = 'source-over'; }
    if (f.vig) { const g = vctx.createRadialGradient(VW / 2, VHT / 2, VHT * .35, VW / 2, VHT / 2, VW * .62); g.addColorStop(0, 'rgba(10,5,0,0)'); g.addColorStop(1, 'rgba(10,5,0,.55)'); vctx.fillStyle = g; vctx.fillRect(0, 0, VW, VHT); }
    if (fade < 1) { vctx.fillStyle = `rgba(0,0,0,${1 - fade})`; vctx.fillRect(0, 0, VW, VHT); }
    octx.fillStyle = '#000'; octx.fillRect(0, 0, out.width, out.height);
    octx.imageSmoothingEnabled = false; octx.drawImage(view, offX, offY, VW * scale, VHT * scale);
  };
  function poly(ctx, pts) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); }
  const capCol = '#2a1d17', capHi = '#4a362a', capLo = '#170f0b';
  function drawWalls(room) {
    if (room.d.ext) return;
    const { W, H, FY } = room, bottom = H - SOUTH;
    for (const x of [0, W - SIDE]) { s.fillStyle = capCol; s.fillRect(x, 0, SIDE, bottom + SOUTH); s.fillStyle = capHi; s.fillRect(x === 0 ? SIDE - 2 : x, 0, 2, bottom); s.fillStyle = capLo; s.fillRect(x === 0 ? 0 : W - 1, 0, 1, H); }
    for (const fg of room.fg) {
      if (fg.door) { s.fillStyle = '#120c08'; s.fillRect(fg.x, fg.y0, SIDE, fg.y1 - fg.y0); s.fillStyle = '#6a4a32'; s.fillRect(fg.x, fg.y0 - 2, SIDE, 2); s.fillRect(fg.x, fg.y1, SIDE, 2); s.fillStyle = 'rgba(90,60,36,.9)'; s.fillRect(fg.side === 'w' ? SIDE : W - SIDE - 8, fg.y0 + 2, 8, fg.y1 - fg.y0 - 4); }
      if (fg.win) { s.fillStyle = '#efe6d0'; s.fillRect(fg.x + 1, fg.y0, SIDE - 2, fg.y1 - fg.y0); s.fillStyle = '#fff0c8'; s.fillRect(fg.x + 3, fg.y0 + 2, SIDE - 6, fg.y1 - fg.y0 - 4); s.fillStyle = '#d8ccb4'; s.fillRect(fg.x + 3, (fg.y0 + fg.y1) / 2 | 0, SIDE - 6, 2); if (fg.curtain) { s.fillStyle = fg.curtain; const cx = fg.x === 0 ? SIDE : fg.x - 4; s.fillRect(cx, fg.y0 - 6, 4, 8); s.fillRect(cx, fg.y1 - 2, 4, 8); } }
    }
    // Schnittkante vorne
    const gaps = room.fg.filter(g => g.gap);
    let x0 = 0; for (const g of gaps.concat([{ x0: W, x1: W }])) { if (g.x0 > x0) { s.fillStyle = capCol; s.fillRect(x0, bottom - 4, g.x0 - x0, SOUTH + 4); s.fillStyle = capHi; s.fillRect(x0, bottom - 4, g.x0 - x0, 2); } x0 = g.x1; }
  }
})();
