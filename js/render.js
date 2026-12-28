'use strict';
/* 2D-Renderer: Raum aus Ebenen, Tiefensortierung, Lichtkarte, Lichtstrahlen, Staub, Farbstimmung.
   Interne Auflösung 480x270, ganzzahlig hochskaliert. */
(() => {
  const { T, VH } = G, SIDE = 14, SOUTH = 14; let VW = 480, VHT = 270;
  G.VW = VW; G.VHT = VHT;
  G.fx = { light: true, beams: true, glow: true, shadows: true, grade: true, vig: true, bloom: true, sparkle: true };
  const BG = '#1d1630';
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

  const ip = o => ({ say: o.say, act: o.act, steps: o.steps, view: o.view, note: o.note, if: o.if ?? o.show, prio: o.prio, nah: o.nah, comp: o.comp });
  G.build = id => {
    const d = G.ROOMS[id], ext = !!d.ext, wallPx = ext ? 0 : Math.round((d.H || 3.2) * VH), FY = ext ? (d.top || 150) : wallPx, OX = ext ? (d.margin || SIDE) : SIDE;
    const W = d.W * T + OX * 2, H = FY + d.D * T + (ext ? (d.bottom || SOUTH) : SOUTH);
    const room = { id, d, W, H, FY, wallPx, solids: [], inter: [], exits: [], npcs: [], items: [], lights: [], shafts: [], upd: [], fg: [] };
    const sx = x => OX + x * T, sy = z => FY + z * T; room.sx = sx; room.sy = sy;
    const [bg, b] = G.cv(W, H); room.bg = bg;
    b.fillStyle = BG; b.fillRect(0, 0, W, H);
    // Boden und Wand
    if (d.map) { const gm = G.ART.mapGround(room); b.drawImage(gm.c, 0, 0); room.surfAt = gm.surfAt; }
    else if (ext && d.ground) b.drawImage(G.ART[d.ground](room), 0, 0);
    else if (ext) { const g = G.ART.floor.grass(W / T + 1 | 0, (H / T | 0) + 2); b.drawImage(g, 0, 0); }
    else {
      b.drawImage(C('fl' + id, () => G.ART.floor[d.floor](d.W, d.D)), SIDE, FY);
      b.drawImage(C('wall' + id, () => G.ART.wall(d.paper, d.panel, d.W, d.H || 3.2)), SIDE, 0);
      // Kontaktschatten an der Wand
      const gr = b.createLinearGradient(0, FY, 0, FY + 14); gr.addColorStop(0, 'rgba(20,10,8,.45)'); gr.addColorStop(1, 'rgba(20,10,8,0)'); b.fillStyle = gr; b.fillRect(SIDE, FY, d.W * T, 14);
      for (const s of [0, 1]) { const x0 = s ? SIDE + d.W * T - 12 : SIDE, g2 = b.createLinearGradient(x0 + (s ? 12 : 0), 0, x0 + (s ? 0 : 12), 0); g2.addColorStop(0, 'rgba(20,10,8,.4)'); g2.addColorStop(1, 'rgba(20,10,8,0)'); b.fillStyle = g2; b.fillRect(x0, FY, 12, d.D * T); }
    }
    for (const [x, z, w, dd] of d.paths || []) { if (d.ground) b.drawImage(G.ART.gravelEdge(w * T, dd * T, x * 7 + z, w > dd), sx(x) - 2, sy(z) - 2); else b.drawImage(G.ART.gravel(w * T, dd * T, x * 7 + z), sx(x), sy(z)); }
    // Teppiche
    for (const o of d.obj) if (o.t === 'rug') { b.fillStyle = 'rgba(40,24,40,.32)'; b.fillRect(sx(o.x) + 1, sy(o.z + o.d), o.w * T, 2); b.fillRect(sx(o.x + o.w), sy(o.z) + 1, 1, o.d * T + 1); b.drawImage(C('rug' + id + o.x, () => G.ART.rug(o.w, o.d, o.pal, o.w * 3)), sx(o.x), sy(o.z)); }
    // Wandschmuck (Nordwand bzw. Fassade)
    for (const o of d.deco || []) {
      const c = C('deco' + o.s + (o.v || ''), () => G.ART.deco[o.s](o.v)), wz = o.wz || 0;
      const x = Math.round(sx(o.at) - c.width / 2), y = Math.round(sy(wz) - o.y * VH - c.height / 2);
      if (ext) room.items.push({ key: wz - .01, c, x, y, shadow: false }); else b.drawImage(c, x, y);
      if (o.nacht) (room.fen = room.fen || []).push({ x, y, nacht: C('deco' + o.s + o.nacht, () => G.ART.deco[o.s](o.nacht)) }); // Bilder, die nachts anders aussehen
      if (o.say || o.steps || o.view) room.inter.push(Object.assign(ip(o), { rect: [o.at - c.width / T / 2, o.iz ?? wz, c.width / T, .4] }));
    }
    // Fenster
    const SUN = 'rgba(255,214,150,';
    for (const w of d.win || []) {
      if (w.wall === 'n') {
        const c = w.s ? C('win' + w.s + w.v, () => G.ART.fenster[w.s](w.v)) : C('win' + w.v + (w.out || (w.y ? 's' : '')), () => G.ART.deco.window(w.v, w.out || (w.y ? 'sky' : 'garden'))), y = w.y || 1.75;
        const x = Math.round(sx(w.at) - c.width / 2), yy = Math.round(sy(0) - y * VH - c.height / 2); b.drawImage(c, x, yy);
        if (w.s) (room.fen = room.fen || []).push({ x, y: yy, ...Object.fromEntries(['abend', 'nacht'].map(z => [z, C('win' + w.s + w.v + z, () => G.palCanvas(G.ART.fenster[w.s](w.v, z)))])) });
        else (room.fen = room.fen || []).push({ x, y: yy, nacht: C('win' + w.v + (w.out || (w.y ? 's' : '')) + 'nacht', () => { const [n, q] = G.cv(c.width, c.height); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'multiply'; q.fillStyle = '#26305a'; q.fillRect(7, 5, c.width - 14, c.height - 14); return n; }) }); // einfache Fenster: nachts ist es draußen dunkel
        if (w.s === 'hof') (room.glows = room.glows || []).push((ctx, t) => { if (!G.late) return; const f = .8 + Math.sin(t * 7) * .12, X = x + 28, Y = yy + 49; ctx.globalAlpha = .5 * f; ctx.drawImage(glowOf('#ffb060'), X - 9, Y - 9, 18, 18); ctx.globalAlpha = 1; ctx.fillStyle = `rgba(255,206,120,${f})`; ctx.fillRect(X - 1, Y - 1, 2, 3); }); // jemand mit einer Laterne
        const gx0 = x + 7, gx1 = x + c.width - 7, gy0 = yy + 5, gy1 = yy + c.height - 9, fx = 1.4 * T, fz = (y * VH + c.height / 2) * .9;
        room.shafts.push({ poly: [[gx0, gy0], [gx1, gy0], [gx1 + fx, gy1 + fz], [gx0 + fx, gy1 + fz]], src: [(gx0 + gx1) / 2, gy0], dst: [(gx0 + gx1) / 2 + fx, gy1 + fz], patch: [[gx0 + fx - 2, sy(0) + fz * .55], [gx1 + fx + 2, sy(0) + fz * .55], [gx1 + fx + 10, sy(0) + fz * 1.05], [gx0 + fx + 8, sy(0) + fz * 1.05]], win: [gx0, gy0, gx1 - gx0, gy1 - gy0] });
        if (w.say !== null) room.inter.push({ rect: [w.at - .8, 0, 1.6, .4], say: w.steps ? undefined : w.say || 'Draußen ist es still.', steps: w.steps });
      } else {
        const wx = w.wall === 'w' ? 0 : W - SIDE, y0 = sy(w.at - .7), y1 = sy(w.at + .7);
        room.fg.push({ win: true, side: w.wall, y0, y1 });
        for (const zc of [w.at - .78, w.at + .78]) { const cp = C('cur' + (w.v || 'chk'), () => G.PROP.curtain({ c: w.v || '#c84a4a', check: !w.v })); room.items.push({ key: zc + .05, c: cp.c, x: Math.round(w.wall === 'w' ? SIDE - cp.ox : W - SIDE - cp.c.width + cp.ox), y: Math.round(sy(zc) - cp.c.height + cp.oy), shadow: false }); }
        if (w.wall === 'w') room.shafts.push({ poly: [[SIDE, y0], [SIDE, y1], [SIDE + 3.6 * T, y1 + 1.2 * T], [SIDE + 3.6 * T, y0 + 1.2 * T]], src: [SIDE, (y0 + y1) / 2], dst: [SIDE + 3.6 * T, (y0 + y1) / 2 + 1.2 * T], patch: [[SIDE + 1.4 * T, y0 + .7 * T], [SIDE + 3.8 * T, y0 + 1.1 * T], [SIDE + 3.8 * T, y1 + 1.3 * T], [SIDE + 1.4 * T, y1 + .8 * T]], win: [SIDE - 4, y0, 4, y1 - y0] });
        room.inter.push({ rect: [w.wall === 'w' ? 0 : d.W - .4, w.at - .7, .4, 1.4], say: w.say || 'Draußen ist es still.' });
      }
    }
    // Türen
    for (const o of d.doors || []) {
      if (o.rect) { room.exits.push(Object.assign({}, o)); continue; }
      let rect;
      if (o.wall === 'n') { const c = C('door', () => G.ART.deco.door(null, true)); b.drawImage(c, Math.round(sx(o.at) - c.width / 2), FY - c.height); rect = [o.at - .5, 0, 1, .55]; }
      else if (o.wall === 's') { const b2 = o.breit || .75; rect = [o.at - b2 + .15, d.D - .5, b2 * 2 - .3, .6]; room.fg.push({ gap: true, x0: sx(o.at - b2), x1: sx(o.at + b2) }); if (o.breit) { } else if (o.stein) { b.drawImage(C('schwelle', () => G.pix(44, 16, p => p.rect(0, 0, 44, 16, (i, j) => p.rv(G.ramp('#4c5258', 10, .9), .5 - j * .012 + (i < 2 || i > 41 || j < 2 ? .16 : 0), i, j)))), Math.round(sx(o.at) - 22), sy(d.D) - 14); } else { b.fillStyle = 'rgba(90,60,36,.9)'; b.fillRect(sx(o.at - .6), sy(d.D) - 14, 1.2 * T, 14); } }
      else {
        rect = [o.wall === 'w' ? 0 : d.W - .55, o.at - .5, .55, 1]; room.fg.push({ door: true, side: o.wall, y0: sy(o.at - .6), y1: sy(o.at + .6) });
        const lf = C('leaf' + o.wall, () => G.PROP.doorLeaf({ side: o.wall, wood: d.doorWood })), zl = o.at - .62;
        room.items.push({ key: zl, c: lf.c, x: Math.round(o.wall === 'w' ? sx(0) - lf.ox : sx(d.W) - lf.c.width + lf.ox), y: Math.round(sy(zl) - lf.c.height + lf.oy), shadow: false });
        room.solids.push([o.wall === 'w' ? 0 : d.W - .86, zl - .1, .86, .12]);
      }
      room.exits.push(Object.assign({ rect }, o));
    }
    room.solids.push(...(d.solids || []));
    // Möbel und Requisiten
    const frontOf = (x, z) => { for (const [a, bb, w, h] of room.solids) if (x >= a && x <= a + w && z >= bb && z <= bb + h) return bb + h; return null; };
    for (const o of d.obj) {
      if (o.t === 'rug') continue;
      const hasW = o.w !== undefined;
      const rects = o.sol || (hasW && o.solid !== false ? [[o.x, o.z, o.w, o.d]] : []); room.solids.push(...rects);
    }
    const animate = (it, pr) => { const n = pr.frames.length; it.spin = 0; it.fi = pr.streu ? Math.abs(it.x * 7 + it.y * 3) % n : 0; it.wurf = pr.wurf; room.upd.push((t, dt) => { if (pr.go && it.mv && it.mv.t < it.mv.secs) { it.c = pr.go[Math.floor(Math.hypot(it.x - it.mv.bx, it.y - it.mv.by) / pr.schritt * pr.go.length) % pr.go.length].c; return; } let v = (pr.idle ?? 1.2) + it.spin * (pr.boost ?? 2); if (pr.settle && v < pr.settle && it.fi > .5) v = pr.settle; it.fi = (it.fi + dt * v) % n; it.spin *= Math.pow(pr.decay ?? .35, dt); it.c = pr.frames[it.fi | 0].c; }); };
    for (const o of d.obj) {
      if (o.t === 'rug') continue;
      const hasW = o.w !== undefined, cx = hasW ? o.x + o.w / 2 : o.x, cz = hasW ? o.z + o.d / 2 : o.z;
      let it = null;
      if (o.t === 'lamp' || o.t === 'sprite') {
        const sp = o.t === 'lamp' ? C('lamp' + (o.shade || ''), () => G.SPRITES.lamp(o.shade)) : C('sp' + o.s + (o.v || ''), () => G.SPRITES[o.s](o.v));
        const lift = (o.y || 0) * VH, fz = o.y ? cz : hasW ? o.z + o.d * .8 : cz, key = o.vorn ?? (o.y ? (frontOf(cx, cz) ?? cz) + .002 : fz);
        const x = Math.round(sx(cx) - sp.ox), y = Math.round(sy(fz) - lift - sp.c.height + sp.oy);
        it = { key, c: sp.c, x, y, shadow: o.shadow ?? (!o.y && (sp.c.height > 30)) }; if (sp.frames) { it.pr = sp; animate(it, sp); }
        if (o.drift) { const [ax, az, sp2, ph] = o.drift, bx = x, by = y; room.upd.push(t => { it.x = Math.round(bx + Math.sin(t * sp2 + ph) * ax * T); it.y = Math.round(by + Math.sin(t * sp2 * .7 + ph * 2) * az * T); }); }
        if (o.t === 'lamp') { const L = { x: sx(cx), y: sy(cz) - lift - 18, r: 70, col: 'rgba(255,190,110,', on: o.on !== false, k: 1, flick: true }; room.lights.push(L); room.inter.push({ rect: [cx - .25, cz - .25, .5, .5], act: 'lamp', lamp: L, prio: .25 }); }
      } else {
        const pr = G.PROP[o.t](o), fz = hasW ? o.z + o.d : cz, x = Math.round(sx(o.x) - pr.ox), y = Math.round(sy(fz) - (o.y || 0) * VH - pr.c.height + pr.oy);
        it = { key: o.keyZ ?? (o.t === 'house' ? -1 : fz), c: pr.c, x, y, pr };
        if (o.t === 'stairs' || o.t === 'herd') it.shadow = o.t === 'stairs';
        if (pr.smoke) { const pts = pr.smoke.map(q => [x + q.x, y + q.y, q.s || 1]); it.over = (ctx, t) => { if (pr.fire && pr.fire.tags && G.late) return; for (const [px, py, sc] of pts) G.rauch(ctx, t, px, py, sc); }; }
        if (pr.panes && pr.panes.length) { // Fenster, hinter denen abends Licht brennt
          const prev = it.over; it.over = (ctx, t) => { prev && prev(ctx, t); if (!G.dark) return; (G.late && !(o.t === 'hut' && G.dorfWach()) ? pr.panes.late || [] : pr.panes).forEach(([a, b, w, h], k) => { const f = .8 + Math.sin(t * 7 + k * .1 + x) * .06; ctx.fillStyle = `rgba(255,${176 + (k & 1) * 14},86,${f})`; ctx.fillRect(x + a, y + b, w, h); }); };
          for (let k = 0; k < pr.panes.length; k += 4) room.lights.push({ x: x + pr.panes[k][0] + 6, y: y + pr.panes[k][1] + 14, r: 58, col: 'rgba(255,176,90,', on: true, k: .75, flick: true, haus: o.t === 'hut', dusk: pr.panes.late && pr.panes.late[0] === pr.panes[k] ? 1 : 'abend' });
        }
        if (pr.panes && pr.panes.fire) room.lights.push({ x: x + pr.panes.fire[0], y: y + pr.panes.fire[1], r: 80, col: 'rgba(255,130,50,', on: true, k: 1.1, fire: true });
        if (pr.jet) { const j = pr.jet, jx = x + j.x, jy = y + j.y, by = y + j.bowl, wy = y + j.cy; it.over = (ctx, t) => {
          ctx.fillStyle = 'rgba(232,246,255,.8)'; ctx.fillRect(Math.round(jx), Math.round(jy) - 7, 1, 7);
          for (let k = 0; k < 12; k++) { const ph = (t * 1.5 + k / 12) % 1, dx = (k % 2 ? 1 : -1) * ph * 7, h = Math.sin(ph * Math.PI) * 6; ctx.fillStyle = `rgba(220,240,252,${.9 - ph * .5})`; ctx.fillRect(Math.round(jx + dx), Math.round(jy - 7 - h + ph * 14), 1, 1); }
          for (let k = 0; k < 6; k++) { const ph = (t * 1.1 + k / 6) % 1; ctx.fillStyle = `rgba(206,232,246,${.75 * (1 - ph)})`; ctx.fillRect(Math.round(jx + (k - 2.5) * 4), Math.round(by + 2 + ph * 12), 1, 2); }
          const rp = (t * .5) % 1; ctx.strokeStyle = `rgba(236,248,255,${.45 * (1 - rp)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(Math.round(jx) + .5, wy + 3.5, 8 + rp * j.rw * .75, 3 + rp * j.rd * .75, 0, 0, 6.3); ctx.stroke(); }; }
        if (pr.steam) { const px = x + pr.steam.x, py = y + pr.steam.y; it.over = (ctx, t) => { if (pr.steam.tags && G.late) return; for (let k = 0; k < 5; k++) { const ph = (t * .45 + k / 5) % 1, yy = py - ph * 26, xx = px + Math.sin(t * 1.7 + k * 2.1 + ph * 5) * (1 + ph * 3); ctx.fillStyle = `rgba(255,252,246,${.42 * Math.sin(ph * Math.PI)})`; const r = 1 + ph * 2.5 | 0; ctx.fillRect(Math.round(xx - r / 2), Math.round(yy), r + 1, r); } }; }
        if (pr.pend) { const px = x + pr.pend.x, py = y + pr.pend.y, len = pr.pend.len; it.over = (ctx, t) => { const a = Math.sin(t * Math.PI) * .22, ex = px + Math.sin(a) * len, ey = py + Math.cos(a) * len; ctx.strokeStyle = '#c8a040'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px + .5, py); ctx.lineTo(ex + .5, ey); ctx.stroke(); ctx.fillStyle = '#e8c050'; ctx.fillRect(Math.round(ex) - 2, Math.round(ey) - 2, 4, 4); ctx.fillStyle = '#fff0b0'; ctx.fillRect(Math.round(ex) - 1, Math.round(ey) - 2, 1, 1); }; }
        if (pr.frames) { it.over = null; animate(it, pr); }
        if (pr.candle) room.lights.push({ x: x + pr.candle.x, y: y + pr.candle.y, r: pr.candle.r || 62, col: 'rgba(255,176,90,', on: true, k: pr.candle.k || .95, fire: true, nur: true });
        if (pr.flame) { const prev = it.over; it.over = (ctx, t) => { pr.flame(ctx, t, x, y); prev && prev(ctx, t); }; it.dyn = true; }
        if (pr.luft) { const prev = it.over; it.over = (ctx, t) => { prev && prev(ctx, t); pr.luft(ctx, t, x, y); }; } // über dem festen Bild, vor der Lichtkarte
        if (pr.glow) (room.glows = room.glows || []).push((ctx, t) => { if (o.show === undefined || G.cond(o.show)) pr.glow(ctx, t, x, y); }); // nach der Lichtkarte
        if (pr.under) { it.under = (ctx, t) => pr.under(ctx, t, x, y); it.dyn = true; }
        if (pr.fire) room.lights.push({ x: x + pr.fire.x, y: y + pr.fire.y, r: 90, col: 'rgba(255,140,50,', on: true, k: 1.2, fire: true, tags: pr.fire.tags });
      }
      Object.assign(it, { low: !!o.low, immer: !!o.immer, far: !!o.far, eigen: !!o.eigen, dyn: !!(o.drift || it.pr?.frames || it.under || o.tag || o.show !== undefined), noGrass: !!o.noGrass, noShade: !!o.noShade, castH: o.castH, tag: o.tag, show: o.show });
      room.items.push(it);
      if (o.say !== undefined || o.act || o.steps || o.view) room.inter.push(Object.assign(ip(o), { rect: hasW ? [o.x, o.z, o.w, o.d] : [o.x - .3, o.z - .3, .6, .6], item: it }));
    }
    for (const [x, y, z, c, i, dist, dusk, still, wenn] of d.lights || []) room.lights.push({ dusk, still, wenn, x: sx(x), y: sy(z) - y * VH, r: dist * 16, col: `rgba(${c >> 16},${c >> 8 & 255},${c & 255},`, on: true, k: i * .7, fire: !still });
    room.wallFg = ext ? null : wallLayer(room);
    if (d.compose ?? !ext) { G.compose(room, b); if (room.wallFg) G.palCanvas(room.wallFg); }
    for (const it of room.items) if (it.c && it.shadow !== false && (it.shadow || it.c.height > 44)) it.sil = G.silhouette(it.c);
    // Staub in Lichtstrahlen, Pollen draußen
    room.dust = [];
    const rr = G.rng(id.length * 31);
    for (const s of room.shafts) for (let k = 0; k < 40; k++) { const u = rr(), v = rr(), [a, bq, c, dq] = s.poly; const top = [a[0] + (bq[0] - a[0]) * u, a[1] + (bq[1] - a[1]) * u], bot = [dq[0] + (c[0] - dq[0]) * u, dq[1] + (c[1] - dq[1]) * u]; room.dust.push({ x: top[0] + (bot[0] - top[0]) * v, y: top[1] + (bot[1] - top[1]) * v, ph: rr() * 6.28, s: rr() }); }
    if (ext) for (let k = 0; k < 90; k++) room.dust.push({ x: rr() * W, y: 60 + rr() * (H - 60), ph: rr() * 6.28, s: rr(), pollen: true });
    room.leaves = d.leaves ? Array.from({ length: d.leaves }, () => ({ x: rr() * W, y: rr() * H, ph: rr() * 6.28, s: rr(), col: ['#c8702c', '#d8a040', '#b8502a', '#e0b850', '#9a8a3a'][rr() * 5 | 0] })) : [];
    room.flies = d.flies ? [0, 1, 2, 3, 4, 5, 6].map(k => ({ x: rr() * W, y: 160 + rr() * (H - 200), ph: rr() * 6, col: ['#f6f0a0', '#a8d0ff', '#ffb0d0', '#fff6e8', '#ffd080', '#c0a8ff', '#ffffff'][k] })) : [];
    return room;
  };

  /* ---------- Zeichnen ---------- */
  // Fensterlicht: Fleck und Bahn auf der Lichtkarte, sichtbarer Strahl, Schein um die Scheibe
  const LICHT = {
    sonst: { fleck: 'rgba(255,200,130,.22)', karte: 'rgba(120,100,70,.55)', bahn: 'rgba(110,90,60,', strahl: 'rgba(255,214,150,', k: .2, ton: '#ffe0a0', hof: .35, staub: 1 },
    morgen: { fleck: 'rgba(214,220,236,.12)', karte: 'rgba(84,88,96,.5)', bahn: 'rgba(80,84,96,', strahl: 'rgba(222,230,246,', k: .13, ton: '#dce6f4', hof: .28, staub: 1 },
    abend: { fleck: 'rgba(255,130,70,.18)', karte: 'rgba(140,74,40,.55)', bahn: 'rgba(120,64,36,', strahl: 'rgba(255,150,90,', k: .17, ton: '#ffa060', hof: .3, staub: 1 },
    nacht: { fleck: 'rgba(80,110,190,.1)', karte: 'rgba(46,60,104,.6)', bahn: 'rgba(56,72,120,', strahl: 'rgba(120,150,230,', k: .07, ton: '#7c98e0', hof: .12, staub: 0 },
  };
  // Rauchfahne: eine zusammenhängende Schwade, die sich mit der Höhe weitet, nach rechts zieht und im Raster ausdünnt.
  // 24 Bilder als Schleife je Größe, jedes erst gezeichnet, wenn es gebraucht wird
  const FAHNE = {}, RF = 24, fahne = (sc, n) => { const key = sc.toFixed(1), F = FAHNE[key] || (FAHNE[key] = []); if (F[n]) return F[n];
    const H = Math.round(26 + 58 * sc), W = Math.round(26 + 44 * sc), sch = 44, z = n / RF, { fbm } = G.noise, TON = [[176, 172, 178], [206, 202, 202], [230, 226, 220], [246, 242, 234]];
    return F[n] = G.pix(W, H, p => { for (let y = 0; y < H; y++) { const u = 1 - y / H, mitte = 8 + u * u * (W - 26) * .72 + Math.sin(u * 7 - z * 6.283) * (.5 + u * 2.6 * sc), br = 1.3 + sc * 1.9 + u * (4 + 8 * sc); for (let x = 0; x < W; x++) { const q = (x - mitte) / br; if (Math.abs(q) > 1.5) continue; const m = 5 + sc * 2, zug = (y + z * sch), a = fbm(x / m, zug / m, 71), b = fbm(x / m, (zug - sch) / m, 71), ru = a * (1 - z) + b * z, d = (1 - q * q) * .9 + (ru - .5) * (1.1 + u) - Math.pow(u, 3) * .95 - .04; if (d < .12) continue; const al = Math.floor(Math.min(1, d * 1.7) * (1 - u * .5) * 5 + G.bayer(x, y)) / 5; if (al <= 0) continue; const h = Math.max(0, Math.min(3, Math.floor(1.7 - q * 1.1 + (ru - .5) * 4 + G.bayer(x, y)))); p.set(x, y, TON[h], al * 215); } } }); };
  G.rauch = (ctx, t, x, y, sc) => { const s1 = Math.max(.3, Math.round(sc * 10) / 10), c = fahne(s1, Math.floor(t * 7 + x * .37) % RF); ctx.globalAlpha = .45 + Math.min(.4, s1 * .4); ctx.drawImage(c, Math.round(x) - 8, Math.round(y) - c.height + 2); ctx.globalAlpha = 1; };
  let cam = { x: 0, y: 0 };
  const [sc, s] = G.cv(16, 16), [lc, l] = G.cv(16, 16), [bc, bx] = G.cv(16, 16);
  G.screenOf = (room, wx, wz, hpx = 0) => ({ x: (room.sx(wx) - cam.x) * G.view.scale + G.view.offX, y: (room.sy(wz) - hpx - cam.y) * G.view.scale + G.view.offY });
  G.camTo = (room, px, py, snap) => { const bl = room.d.blick; if (bl) { const q = Math.max(0, Math.min(1, ((py + 30 - room.sy(0)) / T - bl.z[0]) / (bl.z[1] - bl.z[0]))); py += q * q * (3 - 2 * q) * bl.dy; if (bl.nz) { const u = Math.max(0, Math.min(1, (bl.nz[0] - (py + 30 - room.sy(0)) / T) / (bl.nz[0] - bl.nz[1]))); py += u * u * (3 - 2 * u) * bl.ndy; } } // Aussicht: an der Kante rückt das Bild ins Tal
    const tx = room.W <= VW ? (room.W - VW) / 2 : Math.max(0, Math.min(room.W - VW, px - VW / 2));
    const ty = room.H <= VHT ? (room.H - VHT) / 2 : Math.max(0, Math.min(room.H - VHT, py - VHT / 2 - 10));
    if (snap) { cam.x = tx; cam.y = ty; } else { cam.x += (tx - cam.x) * .1; cam.y += (ty - cam.y) * .1; }
  };
  G.draw = (room, actors, t, fade) => { G.sceneCanvas = sc; G.scene = { room, actors };
    const f = G.fx, TM = G.TIMES[room.d.time || G.S.time] || G.TIMES.nachmittag, amb = room.d.ext ? TM.amb : (room.d.amb2 ? room.d.amb2[G.S.time] || room.d.amb2.hell || room.d.amb2 : TM.ambIn), night = TM === G.TIMES.nacht;
    if (sc.width !== room.W || sc.height !== room.H) { sc.width = lc.width = room.W; sc.height = lc.height = room.H; }
    s.imageSmoothingEnabled = false; s.globalCompositeOperation = 'source-over'; s.globalAlpha = 1;
    const VX = Math.round(cam.x) - 4, VY = Math.round(cam.y) - 4; for (const q of [s, l]) { q.save(); q.beginPath(); q.rect(VX, VY, VW + 8, VHT + 8); q.clip(); }
    s.drawImage(room.bg, 0, 0);
    // Innenräume im Tal: Fenster und einfallendes Licht folgen der Uhr
    const LT = (room.d.valley && !room.d.ext && LICHT[G.S.time]) || LICHT.sonst;
    if (room.fen && (night || TM === G.TIMES.abend)) for (const q of room.fen) { const c = q[night ? 'nacht' : 'abend']; if (c) s.drawImage(c, q.x, q.y); }
    // Lichtflecken der Fenster auf dem Boden
    if (f.beams) for (const sh of room.shafts) { s.globalCompositeOperation = 'lighter'; s.fillStyle = LT.fleck; poly(s, sh.patch); s.fill(); s.globalCompositeOperation = 'source-over'; }
    // Glanzlichter auf dem Bach; zwischen back[0] und back[1] treiben sie gegen die Strömung
    if (room.flow && room.flow.c) { const F = room.flow, n = F.c.length; for (const q of F.pts) { const u0 = q.i / n, rev = u0 > F.back[0] && u0 < F.back[1], a0 = rev ? F.back[0] * n : 0, a1 = rev ? F.back[1] * n : n, L = a1 - a0, k = (((q.i - a0 + (rev ? -1 : 1) * t * q.s * 5) % L) + L) % L + a0, c = F.c[k | 0]; if (!c) continue; const x = Math.round(room.sx(c[0]) + c[2] * q.o), y = Math.round(room.sy(c[1]) + c[3] * q.o * .8); if (!room.wet(( x - room.sx(0)) / T, (y - 6 - room.sy(0)) / T)) continue; s.fillStyle = `rgba(206,232,236,${.25 + .35 * Math.abs(Math.sin(t * 1.3 + q.i))})`; if (Math.abs(c[2]) > .7) s.fillRect(x, y, 1, q.l); else s.fillRect(x, y, q.l, 1); } }
    // Schimmer auf stehendem Wasser: kurze waagrechte Lichter, die kommen und gehen, dazu dann und wann ein Ring
    if (room.schimmer) { for (const [x, y, L, ph, v] of room.schimmer) { const q = Math.sin(t * v + ph); if (q < .1) continue; const l = Math.max(1, Math.round(L * q)); s.fillStyle = `rgba(196,222,226,${q * .42})`; s.fillRect(x + Math.round((L - l) / 2 + Math.sin(t * .5 + ph) * 2), y, l, 1); }
      const n = Math.floor(t / 5.5), q = (t / 5.5) % 1 * 3, P = room.schimmer[(n * 37 + 11) % room.schimmer.length]; if (P && q < 1) for (const d of [0, .34]) { const r = q - d; if (r <= 0) continue; s.fillStyle = `rgba(208,232,234,${.5 * (1 - r)})`; for (let k = 0; k < 26; k++) { const a = k / 26 * 6.283, x = P[0] + Math.cos(a) * r * 15, y = P[1] + Math.sin(a) * r * 6; if (room.wet((x - room.sx(0)) / T, (y - 6 - room.sy(0)) / T)) s.fillRect(Math.round(x), Math.round(y), 1, 1); } } }
    // Tiefensortierte Liste
    const dark = TM === G.TIMES.nacht || TM === G.TIMES.abend, seen = it => !it.c || it.immer || (it.x < VX + VW + 90 && it.x + it.c.width > VX - 90 && it.y < VY + VHT + 60 && it.y + it.c.height > VY - 40); G.dark = dark; G.late = night;
    const list = room.items.filter(it => (it.show === undefined || G.cond(it.show)) && seen(it)).concat(actors.map(a => ({ key: a.z + (a.keyOff || 0), actor: a })));
    list.sort((a, b) => a.key - b.key);
    // Schatten
    const amWerk = a => a.def && a.def.werk && !(a.gz > 0) && !a.moving && a.dir === (a.def.dir || 0);
    if (f.shadows) {
      s.globalAlpha = room.d.ext ? .3 : .2;
      const k = room.d.ext ? -.75 : -.45, q = room.d.ext ? -.32 : -.22;
      for (const it of list) {
        let sil, fx, fy;
        if (it.actor) { const a = it.actor; sil = a.sil; fx = room.sx(a.x); fy = room.sy(a.z) - (a.def?.hub || 0); if (a.def?.hub) continue; s.save(); if (amWerk(a)) { s.translate(fx, fy); s.transform(1, 0, k, q, 0, 0); s.drawImage(G.werkBild(a, t).sil, -42, -G.FOOT - 22); s.restore(); continue; } s.translate(fx, fy); s.transform(1, 0, k, q, 0, 0); s.drawImage(sil, a.sx, a.sy, G.FW, G.FH, -20, -G.FOOT, G.FW, G.FH); s.restore(); continue; }
        if (!it.sil) continue; fx = it.x + it.c.width / 2; fy = it.y + it.c.height - 2;
        s.save(); s.translate(fx, fy); s.transform(1, 0, k, q, 0, 0); s.drawImage(it.sil, -it.c.width / 2, -it.c.height + 2); s.restore();
      }
      s.globalAlpha = 1;
    }
    for (const it of list) {
      if (it.actor) { const a = it.actor;
        if (a.def?.werk === 'klauben') { const kb = G.knollenkorb || (G.knollenkorb = G.palCanvas(G.SPRITES.knollenkorb().c)); s.drawImage(kb, Math.round(room.sx(a.x)) + 17, Math.round(room.sy(a.z)) - kb.height + 5); }
        if (amWerk(a)) { s.drawImage(G.werkBild(a, t).c, Math.round(room.sx(a.x)) - 42, Math.round(room.sy(a.z)) - (a.def.hub || 0) - G.FOOT - 22); continue; }
        if (a.def && a.def.chop && !(a.gz > 0)) { // Holzhauer
          const fr = a.chopSheet || (a.chopSheet = G.chopSheet(G.CAST[a.id])), L = a.def.dir === 3, X = Math.round(room.sx(a.x)), Y = Math.round(room.sy(a.z)), q = t % G.CHOP; s.drawImage(fr[G.chopPose(t)][L ? 1 : 0], X - 42, Y - G.FOOT - 22);
          if (q < .32) for (let k = 0; k < 6; k++) { s.fillStyle = k % 2 ? '#e8c890' : '#c09860'; s.fillRect(Math.round(X + (L ? -1 : 1) * (22 + (k - 2) * q * 26)), Math.round(Y - 22 - q * (60 + k * 14) + q * q * 330), 2, 1); }
          continue; }
        if (a.def && a.def.chop) { const ax = G.restAxe || (G.restAxe = G.SPRITES.axe().c); s.drawImage(ax, Math.round(room.sx(a.x)) + 9, Math.round(room.sy(a.z)) - ax.height + 2); }
        const lat = G.laternen && G.laternen.includes(a) && G.handlaterne(), lx = Math.round(room.sx(a.x)) + (a.dir === 3 || a.dir === 1 ? -14 : 6), ly = Math.round(room.sy(a.z)) - 27; if (lat && a.dir === 1) s.drawImage(lat, lx, ly);
        s.drawImage(a.sheet, a.sx, a.sy, G.FW, G.FH, Math.round(room.sx(a.x)) - 20, Math.round(room.sy(a.z)) - (a.def?.hub || 0) - G.FOOT, G.FW, G.FH); if (a.def?.saat && a.moving && a.dir < 2 && a.fr > 1 && a.fr < 5) { const m = a.dir ? 1 : -1, X = Math.round(room.sx(a.x)), Y = Math.round(room.sy(a.z)); for (let k = 0; k < 7; k++) { const q = (a.fr - 2) / 3 + (k % 3) * .12; s.fillStyle = k & 1 ? '#e8cc88' : '#c09a50'; s.fillRect(X + m * Math.round(15 + k * 1.6 + q * 12), Y - 32 + Math.round(q * q * 24 + (k * 5 % 7)), 1, 1); } } if (lat && a.dir !== 1) s.drawImage(lat, lx, ly); continue; }
      if (it.under) it.under(s, t); const pl = actors[0], hid = pl && it.c && it.c.height > 60 && it.c.width > 40 && it.key > pl.z && pl === G.player && room.d.ext && covers(it, room.sx(pl.x), room.sy(pl.z) - 26); if (hid) s.globalAlpha = .45; if (it.c) s.drawImage(it.c, it.x, it.y); s.globalAlpha = 1; if (it.over) it.over(s, t);
    }
    // Vordergrund: Seitenwände, Schnittkante vorne
    drawWalls(room);
    // fallendes Laub: trudelt mit dem Wind und dreht sich dabei
    for (const q of room.leaves) { const v = 11 + q.s * 9, y = (q.y + t * v) % (room.H + 20) - 10, x = ((q.x + t * 7 + Math.sin(t * (1.1 + q.s) + q.ph) * 12) % (room.W + 20) + room.W + 20) % (room.W + 20) - 10, k = Math.sin(t * (3 + q.s * 2) + q.ph), w = Math.abs(k) > .6 ? 3 : 2; s.fillStyle = q.col; s.fillRect(Math.round(x), Math.round(y), w, k > 0 ? 2 : 1); s.fillStyle = 'rgba(60,30,40,.5)'; s.fillRect(Math.round(x), Math.round(y) + (k > 0 ? 2 : 1), w - 1, 1); }
    // Lichtkarte
    if (f.light) {
      const [ar, ag, ab] = amb; l.globalCompositeOperation = 'source-over'; l.fillStyle = `rgb(${ar},${ag},${ab})`; l.fillRect(0, 0, room.W, room.H);
      // ziehende Wolkenschatten über dem Garten
      if (room.d.ext && !night) for (let k = 0; k < 3; k++) { const cx = ((t * 7 + k * 330) % (room.W + 400)) - 200, cy = 120 + k * 150 + Math.sin(k * 2.3) * 40, g = l.createRadialGradient(cx, cy, 10, cx, cy, 130); g.addColorStop(0, 'rgba(150,158,200,.42)'); g.addColorStop(1, 'rgba(150,158,200,0)'); l.fillStyle = g; l.save(); l.translate(cx, cy); l.scale(1.6, 1); l.translate(-cx, -cy); l.fillRect(cx - 130, cy - 130, 260, 260); l.restore(); }
      l.globalCompositeOperation = 'lighter';
      for (const L of room.lights) { if (!L.on || (L.wenn && !L.wenn(G.S)) || (L.nur && !night) || (L.tags && night) || (L.dusk === 'tag' ? dark : L.dusk && !dark) || (L.dusk === 'abend' && night && !(L.haus && G.dorfWach()))) continue; const fl = L.fire ? .82 + Math.sin(t * 17 + L.x) * .08 + Math.sin(t * 23.7) * .07 + Math.sin(t * 5.1) * .05 : L.flick ? .96 + Math.sin(t * 13 + L.x) * .03 : 1; const r = L.r * (L.fire ? .95 + fl * .05 : 1); const g = l.createRadialGradient(L.x, L.y, 0, L.x, L.y, r); g.addColorStop(0, L.col + (.62 * L.k * fl) + ')'); g.addColorStop(.5, L.col + (.22 * L.k * fl) + ')'); g.addColorStop(1, L.col + '0)'); l.fillStyle = g; l.fillRect(L.x - r, L.y - r, r * 2, r * 2); }
      if (G.lanternAt) { const [lx, lz] = G.lanternAt, X = room.sx(lx), Y = room.sy(lz) - 30, fl = .9 + Math.sin(t * 9) * .05 + Math.sin(t * 23) * .04, r = 120 * fl, g = l.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(255,190,110,${.95 * fl})`); g.addColorStop(.45, 'rgba(230,150,80,.4)'); g.addColorStop(1, 'rgba(230,150,80,0)'); l.fillStyle = g; l.fillRect(X - r, Y - r, r * 2, r * 2); }
      for (const a of G.laternen || []) { if (a === G.player && G.lanternAt) continue; const X = room.sx(a.x), Y = room.sy(a.z) - 22, r = 74 * (.94 + Math.sin(t * 9 + a.x * 3) * .05), g = l.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, 'rgba(255,184,104,.7)'); g.addColorStop(.45, 'rgba(230,150,80,.26)'); g.addColorStop(1, 'rgba(230,150,80,0)'); l.fillStyle = g; l.fillRect(X - r, Y - r, r * 2, r * 2); }
      if (f.beams) for (const sh of room.shafts) { l.fillStyle = LT.karte; poly(l, sh.patch); l.fill(); const g = l.createLinearGradient(sh.src[0], sh.src[1], sh.dst[0], sh.dst[1]); g.addColorStop(0, LT.bahn + '.5)'); g.addColorStop(1, LT.bahn + '0)'); l.fillStyle = g; poly(l, sh.poly); l.fill(); }
      s.globalCompositeOperation = 'multiply'; s.drawImage(lc, 0, 0); s.globalCompositeOperation = 'source-over';
    }
    // Leuchten: Lichtstrahlen, Lichthöfe, Staub
    s.globalCompositeOperation = 'lighter';
    if (f.beams) for (const sh of room.shafts) { const g = s.createLinearGradient(sh.src[0], sh.src[1], sh.dst[0], sh.dst[1]); g.addColorStop(0, LT.strahl + LT.k + ')'); g.addColorStop(1, LT.strahl + '0)'); s.fillStyle = g; poly(s, sh.poly); s.fill(); }
    if (room.glows) for (const q of room.glows) q(s, t);
    if (f.glow) {
      if (G.lanternAt) { const X = room.sx(G.lanternAt[0]) + 7, Y = room.sy(G.lanternAt[1]) - 30, r = 14 + Math.sin(t * 13) * 1.5; s.globalAlpha = .75; s.drawImage(glowOf('#ffb060'), X - r, Y - r, r * 2, r * 2); }
      for (const a of G.laternen || []) { if (a === G.player && G.lanternAt) continue; const X = room.sx(a.x) + (a.dir === 3 || a.dir === 1 ? -10 : 10), Y = room.sy(a.z) - 20, r = 11 + Math.sin(t * 13 + a.z * 5) * 1.2; s.globalAlpha = .7; s.drawImage(glowOf('#ffb060'), X - r, Y - r, r * 2, r * 2); }
      for (const L of room.lights) if (L.on && !(L.wenn && !L.wenn(G.S)) && !L.still && !(L.nur && !night) && !(L.tags && night) && !(L.dusk && !dark) && !(L.dusk === 'abend' && night && !(L.haus && G.dorfWach()))) { const r = L.fire ? 26 + Math.sin(t * 19) * 3 : 22; s.globalAlpha = L.fire ? .55 : .7; s.drawImage(glowOf(L.fire ? '#ff9a40' : '#ffc070'), L.x - r, L.y - r, r * 2, r * 2); }
      for (const sh of room.shafts) { const [x, y, w, h] = sh.win; s.globalAlpha = LT.hof; s.drawImage(glowOf(LT.ton), x - w * .6, y - h * .3, w * 2.2, h * 1.6); }
      s.globalAlpha = 1;
    }
    if (f.beams && LT.staub && !(room.d.ext && night)) for (const p of room.dust) { const x = p.x + Math.sin(t * .3 + p.ph) * 4 + (p.pollen ? (t * 4 + p.s * 300) % room.W - p.x * .0 : 0), y = p.y + Math.sin(t * .23 + p.ph * 2) * 5; const tw = .4 + .6 * Math.max(0, Math.sin(t * (1 + p.s) + p.ph)); s.fillStyle = `rgba(255,236,190,${(p.pollen ? .5 : .65) * tw})`; s.fillRect(Math.round(p.pollen ? (p.x + t * 5 * (.5 + p.s)) % room.W : x), Math.round(y), 1, 1); }
    // Funkeln: vierzackige Sternchen in Lichtstrahlen, nur in Räumen
    if (f.sparkle) {
      if (LT.staub && !room.d.ext) for (let k = 0; k < room.dust.length; k += 7) { const p = room.dust[k], tw = Math.sin(t * (1.3 + p.s) + p.ph * 3); if (tw < .82) continue; const a = (tw - .82) / .18, x = Math.round(p.x + Math.sin(t * .3 + p.ph) * 4), y = Math.round(p.y + Math.sin(t * .23 + p.ph * 2) * 5); s.fillStyle = `rgba(255,246,210,${a})`; s.fillRect(x, y - 2, 1, 5); s.fillRect(x - 2, y, 5, 1); s.fillStyle = `rgba(255,255,255,${a})`; s.fillRect(x, y, 1, 1); }
      s.globalCompositeOperation = 'source-over';
      for (const b of room.flies) { const x = b.x + Math.sin(t * .37 + b.ph) * 60 + Math.sin(t * 1.3 + b.ph) * 8, y = b.y + Math.sin(t * .51 + b.ph * 2) * 30 + Math.sin(t * 2.1) * 3, fl = Math.abs(Math.sin(t * 14 + b.ph)) > .5 ? 2 : 1; s.fillStyle = b.col; s.fillRect(Math.round(x) - fl - 1, Math.round(y) - 1, fl, 2); s.fillRect(Math.round(x) + 1, Math.round(y) - 1, fl, 2); s.fillStyle = '#4a3a3a'; s.fillRect(Math.round(x), Math.round(y) - 1, 1, 2); }
    }
    s.globalCompositeOperation = 'source-over';
    s.restore(); l.restore();
    // Ausschnitt in die Ansicht
    vctx.fillStyle = BG; vctx.fillRect(0, 0, VW, VHT);
    // Schaukeln im fahrenden Zug
    const rv = G.trainV ?? 1, rk = room.d.rock && rv > .05 ? [Math.round((Math.sin(t * 7.3) * .5 + (Math.sin(t * 1.7) > .97 ? 1 : 0)) * Math.min(1, rv * 1.3)), Math.round((Math.sin(t * 11.1) * .55 + Math.sin(t * 2.3) * .3) * Math.min(1, rv * 1.3))] : [0, 0];
    vctx.drawImage(sc, -Math.round(cam.x) + rk[0], -Math.round(cam.y) + rk[1]);
    if (f.grade) { vctx.globalCompositeOperation = 'soft-light'; vctx.fillStyle = TM.grade; vctx.fillRect(0, 0, VW, VHT); vctx.globalCompositeOperation = 'source-over'; }
    // weicher Schein: verkleinerte Kopie weich vergrößert und aufgehellt
    if (f.bloom) { const bw = VW >> 2, bh = VHT >> 2; if (bc.width !== bw || bc.height !== bh) { bc.width = bw; bc.height = bh; } bx.imageSmoothingEnabled = true; bx.filter = 'brightness(.9) saturate(1.3)'; bx.drawImage(view, 0, 0, bw, bh); bx.filter = 'none'; vctx.save(); vctx.imageSmoothingEnabled = true; vctx.globalCompositeOperation = 'screen'; vctx.globalAlpha = .22; vctx.drawImage(bc, 0, 0, VW, VHT); vctx.restore(); vctx.imageSmoothingEnabled = false; }
    if (f.vig) { const g = vctx.createRadialGradient(VW / 2, VHT / 2, VHT * .4, VW / 2, VHT / 2, VW * .66); g.addColorStop(0, 'rgba(40,20,60,0)'); g.addColorStop(1, `rgba(40,20,70,${TM.vig})`); vctx.fillStyle = g; vctx.fillRect(0, 0, VW, VHT); }
    if (fade < 1) { vctx.fillStyle = `rgba(0,0,0,${1 - fade})`; vctx.fillRect(0, 0, VW, VHT); }
    octx.fillStyle = '#000'; octx.fillRect(0, 0, out.width, out.height);
    octx.imageSmoothingEnabled = false; octx.drawImage(view, offX, offY, VW * scale, VHT * scale);
  };
  const covers = (it, x, y) => { const i = Math.round(x - it.x), j = Math.round(y - it.y); if (i < 0 || j < 0 || i >= it.c.width || j >= it.c.height) return false; if (!it.alpha) it.alpha = it.c.getContext('2d').getImageData(0, 0, it.c.width, it.c.height).data; return it.alpha[(j * it.c.width + i) * 4 + 3] > 0; };
  function poly(ctx, pts) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); }
  // Seitenwände und vordere Schnittkante als vorgemalte Ebene: Mauerkrone mit Profil, Türöffnungen mit Schwelle, Fensternischen
  function wallLayer(room) {
    const { W, H, d } = room, bottom = H - SOUTH, p = new G.Pix(W, H), cr = G.ramp(d.cap || d.panel || '#8a6a50', 8), fl = G.ramp('#c8a070', 7), st = G.ramp('#efe6d2', 6), gl = G.ramp('#a8d0e8', 6), fw = G.ramp('#d84a4a', 5), lv = G.ramp('#4e8a3e', 5);
    const capV = (u, i, j) => p.rv(cr, (u < 1 ? .15 : u < 2 ? .35 : u > SIDE - 2 ? .92 : u > SIDE - 4 ? .72 : .5) + (j % 24 === 0 ? -.08 : 0), i, j, .3);
    for (const side of ['w', 'e']) {
      const x0 = side === 'w' ? 0 : W - SIDE, uo = i => side === 'w' ? i - x0 : SIDE - 1 - (i - x0); // u: 0 aussen … SIDE-1 innen
      p.rect(x0, 0, SIDE, bottom, (i, j) => capV(uo(i), i, j));
      for (const g of room.fg.filter(f => f.side === side)) {
        const y0 = Math.round(g.y0), y1 = Math.round(g.y1);
        if (g.door) {
          p.rect(x0, y0, SIDE, y1 - y0, (i, j) => { const u = uo(i); return u < 4 ? G.shade(p.rv(fl, .3, i, j), .35 + u * .12) : p.rv(fl, .58 + ((j - y0) % 4 === 0 ? -.15 : 0) + (u === SIDE - 1 ? .2 : 0), i, j); });
          for (const yy of [y0 - 3, y1]) p.rect(x0, yy, SIDE, 3, (i, j) => p.rv(st, j === yy ? .95 : j === yy + 1 ? .7 : .4, i, j));
        }
        if (g.win) {
          p.rect(x0, y0, SIDE, y1 - y0, (i, j) => { const u = uo(i); if (u < 2) return p.rv(st, .35, i, j); if (u < 6) return (j - y0) % 7 === 3 || u === 2 ? st[5] : p.rv(gl, .65 + (u - 2) * .08 + ((j - y0) % 7 < 2 ? .15 : 0), i, j); return p.rv(st, u === SIDE - 1 ? .95 : .72 - ((j + i) % 5 === 0 ? .06 : 0), i, j); });
          const cx = x0 + (side === 'w' ? SIDE - 5 : 4), cy = (y0 + y1) / 2;
          p.rect(cx - 3, Math.round(cy) - 2, 6, 6, (i, j) => p.rv(G.ramp('#c0643a', 6), .6 - (j - cy) * .05, i, j));
          for (const [dx, dy] of [[-2, -4], [1, -5], [3, -3], [-1, -2], [2, -1]]) p.ell(cx + dx, cy + dy - 1, 1.6, 1.4, lv, { amb: .5 });
          for (const [dx, dy] of [[-2, -5], [2, -6], [0, -3]]) p.ell(cx + dx, cy + dy - 1, 1.4, 1.4, fw, { spec: .6 });
        }
      }
    }
    // vordere Kante mit Lücken für Südtüren
    const gaps = room.fg.filter(g => g.gap); let x0 = 0;
    for (const g of gaps.concat([{ x0: W, x1: W }])) {
      if (g.x0 > x0) p.rect(x0, bottom, Math.round(g.x0 - x0), SOUTH, (i, j) => { const v = j - bottom; return p.rv(cr, (v < 1 ? .92 : v < 3 ? .72 : v > SOUTH - 2 ? .15 : .5) + (i % 24 === 0 ? -.08 : 0), i, j, .3); });
      if (g.x0 < W && d.schwelle) { const sw = G.ramp(d.schwelle, 9, .9); p.rect(Math.round(g.x0), bottom, Math.round(g.x1 - g.x0), SOUTH, (i, j) => p.rv(sw, .6 - (j - bottom) * .035 + (G.noise.fbm(i / 7, j / 4, 77) - .5) * .4, i, j)); } else if (g.x0 < W) { p.rect(Math.round(g.x0), bottom, Math.round(g.x1 - g.x0), SOUTH, (i, j) => { const v = j - bottom; return v > SOUTH - 5 ? G.shade(p.rv(fl, .3, i, j), .35 + (SOUTH - v) * .1) : p.rv(fl, .58 + ((i - g.x0) % 4 === 0 ? -.15 : 0) + (v === 0 ? .2 : 0), i, j); }); for (const xx of [Math.round(g.x0) - 3, Math.round(g.x1)]) p.rect(xx, bottom - 2, 3, SOUTH + 2, (i, j) => p.rv(st, i === xx ? .95 : i === xx + 1 ? .7 : .4, i, j)); }
      x0 = g.x1;
    }
    p.outline(.35);
    return p.canvas();
  }
  function drawWalls(room) {
    if (!room.wallFg) return;
    // weicher Schatten der Mauerkronen auf den Boden
    s.globalAlpha = .35; s.fillStyle = '#1a0e14'; s.fillRect(SIDE, room.FY, 2, room.H - SOUTH - room.FY); s.fillRect(room.W - SIDE - 2, room.FY, 2, room.H - SOUTH - room.FY); s.globalAlpha = 1;
    s.drawImage(room.wallFg, 0, 0);
  }
})();
