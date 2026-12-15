'use strict';
/* 3D-Möbel und Sprite-Requisiten. Jede Funktion baut ein Objekt mit Mittelpunkt im Ursprung des Grundrisses. */
(() => {
  const { sh, wood, FACE: F, SPR: S } = G;
  const cache = {};
  const C = (key, fn) => cache[key] || (cache[key] = fn());
  const T = c => G.tx(c);
  const mat = v => typeof v === 'string' ? new THREE.MeshLambertMaterial({ color: v }) : new THREE.MeshLambertMaterial({ map: T(v) });
  const W = (base, w, h, s = 1, v) => C(`w${base}${w}${h}${s}${v}`, () => wood(base, Math.max(4, w * 16 | 0), Math.max(4, h * 16 | 0), s, v));
  const box = (w, h, d, f, y = 0) => {
    const fr = mat(f.front), sd = f.side ? mat(f.side) : fr, tp = f.top ? mat(f.top) : sd;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [sd, sd, tp, tp, fr, f.back ? mat(f.back) : sd]);
    m.position.y = y + h / 2; m.castShadow = m.receiveShadow = true; return m;
  };
  G.box = box;
  const woodBox = (w, h, d, c, y = 0, s = 1) => box(w, h, d, { front: W(c, w, h, s), side: W(c, d, h, s + 1), top: W(c, w, d, s + 2) }, y);
  G.spriteMat = t => new THREE.MeshLambertMaterial({ map: t, alphaTest: .5, emissive: 0x6a6258, emissiveMap: t, side: THREE.DoubleSide });
  G.sprite = (c, sc = 1, lean = -.28) => {
    const t = G.tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    const w = c.width / 16 * sc, h = c.height / 16 * sc, g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, 0);
    const m = new THREE.Mesh(g, G.spriteMat(t)); m.rotation.x = lean;
    m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: .5 });
    m.castShadow = true; return m;
  };
  G.decal = (c, w, h, opts = {}) => {
    const t = G.tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial(Object.assign({ map: t, transparent: true, alphaTest: .05, depthWrite: false }, opts)));
    m.receiveShadow = true; return m;
  };
  const grp = (...a) => { const g = new THREE.Group(); a.forEach(o => o && g.add(o)); return g; };
  const at = (m, x, y, z) => { m.position.set(x, m.position.y + y, z); return m; };

  const P = G.P = {};
  P.table = o => {
    const g = grp(), c = o.wood || '#6a3e22', top = .76;
    if (o.cloth) g.add(box(o.w + .12, .32, o.d + .12, { front: C('cl' + o.w, () => F.cloth(o.w * 16 + 2, 6)), side: C('cl' + o.d, () => F.cloth(o.d * 16 + 2, 6)), top: '#e2dccc' }, top - .3));
    else g.add(woodBox(o.w, .08, o.d, c, top - .08, 3));
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(at(woodBox(.1, top - .08, .1, sh(c, .8)), a * (o.w / 2 - .12), 0, b * (o.d / 2 - .12)));
    return g;
  };
  P.chair = o => {
    const g = grp(), c = o.wood || '#5a3420', fab = o.c || '#7a2a2a';
    g.add(box(.5, .1, .5, { front: W(c, .5, .1), top: C('v' + fab, () => F.velvet(8, 8, fab)) }, .42));
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(at(woodBox(.07, .42, .07, c), a * .2, 0, b * .2));
    const back = woodBox(.5, .62, .07, c, .52); back.position.z = -.22; g.add(back);
    g.rotation.y = ({ n: 0, s: Math.PI, e: -Math.PI / 2, w: Math.PI / 2 })[o.back || 'n'];
    return g;
  };
  P.sofa = o => {
    const g = grp(), c = o.c || '#8a3a3a', w = o.w, v = (a, b) => C(`v${c}${a}${b}`, () => F.velvet(a * 16 | 0, b * 16 | 0, c));
    g.add(box(w, .42, .8, { front: v(w, .42), side: v(.8, .42), top: v(w, .8) }, .08));
    g.add(at(box(w, .55, .22, { front: v(w, .55) }, .45), 0, 0, -.32));
    for (const a of [-1, 1]) g.add(at(box(.2, .28, .8, { front: v(.2, .3), side: v(.8, .3) }, .45), a * (w / 2 - .1), 0, 0));
    g.add(at(woodBox(w, .08, .8, '#3a2214'), 0, 0, 0));
    if (o.r) g.rotation.y = o.r * Math.PI / 180;
    return g;
  };
  P.piano = () => {
    const g = grp(), w = 1.7;
    g.add(box(w, 1.35, .6, { front: C('pf', () => F.piano(28, 22)), side: W('#2a1810', .6, 1.35), top: W('#2a1810', w, .6) }));
    g.add(at(box(w, .1, .3, { front: '#2a1810', top: C('keys', () => F.keys(28, 5)) }, .74), 0, 0, .42));
    const cd = G.sprite(C('cand', S.candles), .8, 0); cd.position.set(-.55, 1.35, .05); g.add(cd);
    const b = woodBox(.9, .08, .35, '#2a1810', .45); b.position.z = .95; g.add(b);
    return g;
  };
  P.ofen = () => {
    const g = grp(), t = (a, b) => C(`t${a}${b}`, () => F.tiles(a * 16, b * 16));
    g.add(box(1.3, .3, 1.3, { front: '#3a3430' }));
    g.add(box(1.15, 1.9, 1.15, { front: t(1.15, 1.9) }, .3));
    g.add(box(1.3, .14, 1.3, { front: '#e8dcc0' }, 2.2));
    g.add(box(.95, .5, .95, { front: t(.95, .5) }, 2.34));
    g.add(box(1.05, .1, 1.05, { front: '#e8dcc0' }, 2.84));
    const d = G.decal(C('od', () => G.paint(8, 8, x => { G.B(x, '#c8a040', 0, 0, 8, 8); G.R(x, '#3a2a1a', 2, 2, 4, 4); })), .5, .5); d.position.set(0, .75, .58); g.add(d);
    return g;
  };
  P.clock = () => {
    const g = grp();
    g.add(box(.6, 2.2, .42, { front: C('clk', () => F.clock(10, 35)), side: W('#4a2a18', .42, 2.2), top: '#4a2a18' }));
    g.add(at(woodBox(.7, .14, .5, '#3a2014', 2.2), 0, 0, 0));
    const pend = new THREE.Group(); pend.position.set(0, 1.55, .22);
    const rod = new THREE.Mesh(new THREE.PlaneGeometry(.03, .6), new THREE.MeshLambertMaterial({ color: '#c8a040', emissive: 0x302008 })); rod.position.y = -.3;
    const bob = new THREE.Mesh(new THREE.CircleGeometry(.07, 10), new THREE.MeshLambertMaterial({ color: '#e0b850', emissive: 0x403010 })); bob.position.y = -.6;
    pend.add(rod, bob); g.add(pend);
    g.userData.upd = t => pend.rotation.z = Math.sin(t * Math.PI) * .18;
    return g;
  };
  P.shelf = o => {
    const g = grp(), h = o.h || 2.4;
    g.add(box(o.w, h, .5, { front: C(`bk${o.w}${h}`, () => F.books(o.w * 16, h * 16)), side: W('#4a2e1c', .5, h), top: W('#4a2e1c', o.w, .5) }));
    if (o.r) g.rotation.y = o.r * Math.PI / 180;
    return g;
  };
  P.desk = o => {
    const g = grp(), c = '#5a3420';
    g.add(box(o.w, .76, o.d, { front: C('dr' + o.w, () => F.drawers(o.w * 16, 12, c)), side: W(c, o.d, .76), top: C('pap' + o.w, () => F.papers(o.w * 16, o.d * 16)) }));
    return g;
  };
  P.globe = () => {
    const g = grp(), c = '#5a3420';
    g.add(woodBox(.5, .08, .5, c)); g.add(woodBox(.08, .7, .08, c, .08));
    const tex = T(G.paint(32, 16, x => { G.R(x, '#6a8aa0', 0, 0, 32, 16); const r = G.rng(3); for (let i = 0; i < 9; i++) { const a = r() * 32, b = 3 + r() * 10, s = 2 + r() * 4; G.R(x, '#c8b07a', a, b, s, s * .7); G.R(x, '#a8925a', a + 1, b + 1, s * .5, s * .4); } }));
    const s = new THREE.Mesh(new THREE.SphereGeometry(.3, 16, 12), new THREE.MeshLambertMaterial({ map: tex }));
    s.position.y = 1.05; s.rotation.z = .4; s.castShadow = true; g.add(s);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.34, .02, 4, 24), new THREE.MeshLambertMaterial({ color: '#c8a040' })); ring.position.y = 1.05; ring.rotation.y = Math.PI / 2; g.add(ring);
    g.userData.spin = 0; g.userData.upd = (t, dt) => { s.rotation.y += dt * (.1 + g.userData.spin); g.userData.spin *= Math.pow(.4, dt); };
    return g;
  };
  P.herd = o => {
    const g = grp();
    g.add(box(o.w, .86, o.d, { front: C('stv', () => F.stove(o.w * 16, 14)), side: '#e0d8c4', top: '#2a2624' }));
    g.add(at(box(o.w + .2, .5, o.d * .8, { front: '#d8d0bc' }, 2.3), 0, 0, -o.d * .1));
    const pots = G.sprite(C('kpot', () => G.outline(G.paint(24, 12, x => { G.B(x, '#3a3634', 1, 4, 9, 7); G.B(x, '#c8743a', 13, 2, 10, 9); G.R(x, '#e8a060', 14, 3, 2, 6); G.R(x, '#2a2624', 3, 3, 5, 1); }))), 1, -.1);
    pots.position.set(0, .86, -.05); g.add(pots);
    return g;
  };
  P.kredenz = o => {
    const g = grp(); g.add(box(o.w, 2.2, .55, { front: C('kr' + o.w, () => F.kredenz(o.w * 16, 35)), side: W('#8a6a44', .55, 2.2), top: W('#8a6a44', o.w, .55) }));
    return g;
  };
  P.cabinet = o => { const g = grp(), c = o.wood || '#6a4428'; g.add(box(o.w, o.h || .9, o.d || .55, { front: C(`cb${o.w}${c}`, () => F.drawers(o.w * 16, (o.h || .9) * 16, c)), side: W(c, o.d || .55, o.h || .9), top: W(c, o.w, o.d || .55) })); if (o.r) g.rotation.y = o.r * Math.PI / 180; return g; };
  P.stairs = o => { // steigt nach Norden, Podest oben
    const g = grp(), n = 8, rise = 2.6 / n, run = (o.d - 1) / n, st = '#8a8270';
    for (let i = 0; i < n; i++) { const m = box(o.w, rise * (i + 1), run, { front: C('step', () => G.noise(G.paint(16, 6, x => { G.B(x, '#b0a68e', 0, 0, 16, 6); G.R(x, '#6a3a2a', 3, 0, 10, 6); G.R(x, '#8a4a32', 3, 0, 10, 1); }), .1)), side: C('stsd', () => G.wood('#9a9078', 16, 16, 2)), top: C('sttop', () => G.paint(16, 8, x => { G.R(x, '#b0a68e', 0, 0, 16, 8); G.R(x, '#7a3a2a', 3, 0, 10, 8); })) }); m.position.z = o.d / 2 - run * (i + .5); g.add(m); }
    const land = box(o.w + (o.land || 0), 2.6, 1, { front: W(st, o.w, 2.6), top: C('lt', () => G.floor.parquet()) }); land.position.set(-(o.land || 0) / 2, 0, -o.d / 2 + .5); g.add(land);
    for (let i = 0; i <= n; i++) { const p = woodBox(.08, .9, .08, '#4a2a18', rise * i); p.position.set(-o.w / 2 + .05, p.position.y, o.d / 2 - run * i - .05); g.add(p); }
    const rail = woodBox(.12, .08, Math.hypot(run * n, rise * n), '#4a2a18'); rail.position.set(-o.w / 2 + .05, 2.6 / 2 + .9, o.d / 2 - run * n / 2 - .1); rail.rotation.x = Math.atan2(rise, run); g.add(rail);
    const bal = new THREE.Group(); for (let i = 0; i < 12; i++) bal.add(at(woodBox(.06, .9, .06, '#4a2a18', 2.6), -o.w / 2 - (o.land || 0) + i * (o.w + (o.land || 0)) / 11, 0, -o.d / 2 + 1)); bal.add(at(woodBox(o.w + (o.land || 0), .08, .12, '#4a2a18', 3.5), -(o.land || 0) / 2, 0, -o.d / 2 + 1)); g.add(bal);
    return g;
  };
  // Außenbereich
  P.house = o => {
    const g = grp(), h = 4.6, f = C('fac', () => G.wall(G.paper.facade, null, 3));
    const ft = T(f); ft.repeat.set(o.w / 2, h / 3);
    const side = T(f); side.repeat.set(o.d / 2, h / 3);
    const m = new THREE.Mesh(new THREE.BoxGeometry(o.w, h, o.d), [new THREE.MeshLambertMaterial({ map: side }), new THREE.MeshLambertMaterial({ map: side }), mat('#6a2a1e'), mat('#6a2a1e'), new THREE.MeshLambertMaterial({ map: ft }), mat('#c89a3a')]);
    m.position.y = h / 2; m.castShadow = m.receiveShadow = true; g.add(m);
    g.add(box(o.w + .3, .25, o.d + .3, { front: '#f0e8d4' }, h));
    // Walmdach als Prisma
    const rh = 2.6, sp = new THREE.Shape(); sp.moveTo(-o.d / 2 - .4, 0); sp.lineTo(o.d / 2 + .4, 0); sp.lineTo(0, rh); sp.lineTo(-o.d / 2 - .4, 0);
    const rg = new THREE.ExtrudeGeometry(sp, { depth: o.w + .6, bevelEnabled: false }); rg.rotateY(Math.PI / 2); rg.translate(-(o.w + .6) / 2, h + .25, 0);
    const rt = T(C('roof', () => F.roof(32, 32))); rt.repeat.set(.6, .6);
    const roof = new THREE.Mesh(rg, new THREE.MeshLambertMaterial({ map: rt })); roof.castShadow = roof.receiveShadow = true; g.add(roof);
    for (const xx of [-o.w / 2 + 2, o.w / 2 - 2]) g.add(at(box(.6, 1.4, .6, { front: '#b8864a', top: '#4a3a30' }, h + 1.4), xx, 0, -.4));
    // Giebel über dem Eingang
    const pg = new THREE.Shape(); pg.moveTo(-1.6, 0); pg.lineTo(1.6, 0); pg.lineTo(0, 1.1); pg.lineTo(-1.6, 0);
    const gm = new THREE.Mesh(new THREE.ExtrudeGeometry(pg, { depth: .3, bevelEnabled: false }), mat('#f0e8d4')); gm.position.set(o.door - o.w / 2, h - 1.2, o.d / 2); g.add(gm);
    return g;
  };
  P.well = () => {
    const g = grp(), st = T(C('wst', () => F.stone(48, 12))); st.repeat.set(1, 1);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(.65, .7, .8, 16, 1, true), new THREE.MeshLambertMaterial({ map: st, side: THREE.DoubleSide })); c.position.y = .4; c.castShadow = c.receiveShadow = true; g.add(c);
    const water = new THREE.Mesh(new THREE.CircleGeometry(.6, 16), new THREE.MeshLambertMaterial({ color: '#1a2a30' })); water.rotation.x = -Math.PI / 2; water.position.y = .3; g.add(water);
    for (const a of [-1, 1]) g.add(at(woodBox(.1, 1.9, .1, '#5a3a22', .4), a * .6, 0, 0));
    g.add(at(woodBox(1.4, .08, .1, '#5a3a22', 2.1), 0, 0, 0));
    const r1 = box(1.6, .06, .8, { front: C('wr', () => F.roof(26, 13)) }, 2.25); r1.position.z = -.3; r1.rotation.x = -.6; g.add(r1);
    const r2 = box(1.6, .06, .8, { front: C('wr', () => F.roof(26, 13)) }, 2.25); r2.position.z = .3; r2.rotation.x = .6; g.add(r2);
    const bucket = woodBox(.25, .25, .25, '#7a5434', .8); bucket.position.x = .3; g.add(bucket);
    return g;
  };
  P.hedge = o => { const g = grp(); g.add(box(o.w, o.h || 1.1, o.d, { front: C(`hg${o.w}`, () => F.hedge(o.w * 16, 18)), side: C(`hg${o.d}`, () => F.hedge(o.d * 16, 18)), top: C(`hgt${o.w}${o.d}`, () => F.hedge(o.w * 16, o.d * 16)) })); return g; };
  P.bed = o => { const g = grp(); g.add(box(o.w, .3, o.d, { front: C('stb' + o.w, () => F.stone(o.w * 16, 5)), side: C('stb' + o.d, () => F.stone(o.d * 16, 5)), top: C(`fl${o.w}${o.d}`, () => F.flowers(o.w * 16, o.d * 16)) })); return g; };
  P.step = o => { const g = grp(); g.add(box(o.w, .14, o.d, { front: '#b8b0a0', top: '#d0c8b8' })); g.add(box(o.w - .4, .14, o.d - .3, { front: '#b8b0a0', top: '#d0c8b8' }, .14)); return g; };
  P.sprite = o => { const s = G.sprite(C(o.s + (o.v || ''), () => S[o.s](o.v)), o.sc || 1, o.lean ?? -.28); s.position.y = o.y || 0; if (o.flip) s.scale.x = -1; return grp(s); };
})();
