'use strict';
/* Renderer, Nachbearbeitung (Tiefenunschärfe, Bloom, Farbstimmung) und Raumaufbau */
(() => {
  const cvs = document.getElementById('game');
  const R = G.R3 = new THREE.WebGLRenderer({ canvas: cvs, antialias: false, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const cam = G.cam = new THREE.PerspectiveCamera(30, 1, .5, 140);
  G.fx = { dof: true, bloom: true, grade: true, vig: true, shadows: true, beams: true };

  /* ---------- Nachbearbeitung ---------- */
  const mkRT = (w, h, depth) => { const t = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType }); if (depth) t.depthTexture = new THREE.DepthTexture(w, h); return t; };
  let rtS, rtA, rtB, rtC, rtD, W = 1, H = 1;
  const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const sm = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
  const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsScene = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); fsScene.add(quad);
  const pass = (m, target) => { quad.material = m; R.setRenderTarget(target); R.render(fsScene, fsCam); };
  const mBright = sm('uniform sampler2D t;uniform float th;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb;float l=dot(c,vec3(.299,.587,.114));gl_FragColor=vec4(c*smoothstep(th,th+.3,l),1.);}', { t: { value: null }, th: { value: .74 } });
  const mBlur = sm('uniform sampler2D t;uniform vec2 dir;varying vec2 vUv;void main(){vec3 s=texture2D(t,vUv).rgb*.227;s+=(texture2D(t,vUv+dir*1.385).rgb+texture2D(t,vUv-dir*1.385).rgb)*.316;s+=(texture2D(t,vUv+dir*3.231).rgb+texture2D(t,vUv-dir*3.231).rgb)*.0703;gl_FragColor=vec4(s,1.);}', { t: { value: null }, dir: { value: new THREE.Vector2() } });
  const mComp = sm(`uniform sampler2D tS,tB,tG,tD;uniform float near,far,focus,dof,bloom,grade,vig,time,fade;uniform vec2 res;varying vec2 vUv;
    float lin(float d){float z=d*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
    void main(){vec3 s=texture2D(tS,vUv).rgb;vec3 b=texture2D(tB,vUv).rgb;float z=lin(texture2D(tD,vUv).r);
      float coc=clamp((abs(z-focus)-2.2)/6.,0.,1.);coc=max(coc,smoothstep(.5,1.,abs(vUv.y-.46)*2.)*.75);
      vec3 c=mix(s,b,coc*dof);c+=texture2D(tG,vUv).rgb*bloom;
      if(grade>.5){float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.15);c*=vec3(1.06,1.,.88);c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.35);c+=vec3(.025,.012,0.)*(1.-l);}
      if(vig>.5){vec2 q=vUv-.5;q.x*=res.x/res.y*.8;c*=1.-dot(q,q)*.9;}
      c+=(fract(sin(dot(vUv*res+time,vec2(12.9898,78.233)))*43758.5453)-.5)*.018;
      gl_FragColor=vec4(c*fade,1.);}`,
    { tS: { value: null }, tB: { value: null }, tG: { value: null }, tD: { value: null }, near: { value: cam.near }, far: { value: cam.far }, focus: { value: 15 }, dof: { value: 1 }, bloom: { value: .8 }, grade: { value: 1 }, vig: { value: 1 }, time: { value: 0 }, fade: { value: 1 }, res: { value: new THREE.Vector2() } });
  G.comp = mComp.uniforms;
  G.resize = () => {
    const w = cvs.clientWidth || innerWidth, h = cvs.clientHeight || innerHeight; R.setSize(w, h, false);
    cam.aspect = w / h; cam.fov = w / h < 1 ? 42 : 30; cam.updateProjectionMatrix();
    const pr = R.getPixelRatio(); W = w * pr | 0; H = h * pr | 0;
    [rtS, rtA, rtB, rtC, rtD].forEach(t => t && t.dispose());
    rtS = mkRT(W, H, true); rtA = mkRT(W / 2 | 0, H / 2 | 0); rtB = mkRT(W / 2 | 0, H / 2 | 0); rtC = mkRT(W / 4 | 0, H / 4 | 0); rtD = mkRT(W / 4 | 0, H / 4 | 0);
    mComp.uniforms.res.value.set(W, H);
  };
  const blur2 = (src, a, b, w, h, s) => { mBlur.uniforms.t.value = src; mBlur.uniforms.dir.value.set(s / w, 0); pass(mBlur, a); mBlur.uniforms.t.value = a.texture; mBlur.uniforms.dir.value.set(0, s / h); pass(mBlur, b); };
  G.render = (scene, t) => {
    const f = G.fx, u = mComp.uniforms;
    R.setRenderTarget(rtS); R.render(scene, cam);
    const hw = W / 2 | 0, hh = H / 2 | 0, qw = W / 4 | 0, qh = H / 4 | 0;
    if (f.dof) { blur2(rtS.texture, rtC, rtD, qw, qh, 1); blur2(rtD.texture, rtC, rtD, qw, qh, 2); }
    if (f.bloom) { mBright.uniforms.t.value = rtS.texture; pass(mBright, rtA); blur2(rtA.texture, rtB, rtA, hw, hh, 1.5); blur2(rtA.texture, rtB, rtA, hw, hh, 3); }
    u.tS.value = rtS.texture; u.tB.value = rtD.texture; u.tG.value = rtA.texture; u.tD.value = rtS.depthTexture;
    u.dof.value = f.dof ? 1 : 0; u.bloom.value = f.bloom ? .85 : 0; u.grade.value = f.grade ? 1 : 0; u.vig.value = f.vig ? 1 : 0; u.time.value = t % 100;
    pass(mComp, null);
  };

  /* ---------- Raumaufbau ---------- */
  const T = c => G.tx(c), C = {};
  const cc = (k, f) => C[k] || (C[k] = f());
  const blobT = G.blobTex(), glowT = G.glowTex();
  G.blob = (w, d) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .015; m.renderOrder = 1; return m; };
  G.glow = (col = 0xffc070, s = 1) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); sp.scale.set(s, s, 1); return sp; };
  const wallMat = (key, paper, panel, rx) => { const t = T(cc(key, () => G.wall(G.paper[paper], panel, 7))); t.repeat.set(rx, 1); return new THREE.MeshLambertMaterial({ map: t }); };
  const capM = new THREE.MeshLambertMaterial({ color: 0x2a1e18 });
  function walls(g, d) {
    const H = d.H || 3.2, key = d.paper + d.panel, upH = H - 3;
    const mk = (w, h, dp, faceMat, face, x, y, z) => { const ms = [capM, capM, capM, capM, capM, capM]; ms[face] = faceMat; const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, dp), ms); m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };
    const up = rx => { const t = T(cc('up' + d.paper, () => G.noise(G.paint(32, 32, x => { G.paper[d.paper](x); G.R(x, '#efe6d2', 0, 0, 32, 1); }), .06, 4))); t.repeat.set(rx, upH / 2); return new THREE.MeshLambertMaterial({ map: t }); };
    mk(d.W + .6, 3, .3, wallMat(key, d.paper, d.panel, (d.W + .6) / 2), 4, d.W / 2, 1.5, -.15);
    mk(.3, 3, d.D + .3, wallMat(key, d.paper, d.panel, (d.D + .3) / 2), 0, -.15, 1.5, d.D / 2 - .15);
    mk(.3, 3, d.D + .3, wallMat(key, d.paper, d.panel, (d.D + .3) / 2), 1, d.W + .15, 1.5, d.D / 2 - .15);
    if (upH > 0) {
      mk(d.W + .6, upH, .3, up((d.W + .6) / 2), 4, d.W / 2, 3 + upH / 2, -.15);
      mk(.3, upH, d.D + .3, up((d.D + .3) / 2), 0, -.15, 3 + upH / 2, d.D / 2 - .15);
      mk(.3, upH, d.D + .3, up((d.D + .3) / 2), 1, d.W + .15, 3 + upH / 2, d.D / 2 - .15);
    }
    const crn = new THREE.MeshLambertMaterial({ color: 0xefe6d2 });
    for (const [w, dp, x, z] of [[d.W, .14, d.W / 2, .07], [.14, d.D, .07, d.D / 2], [.14, d.D, d.W - .07, d.D / 2]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, .14, dp), crn); m.position.set(x, H - .07, z); g.add(m); }
    // Schnittkante vorne (Diorama-Blick)
    const gaps = (d.doors || []).filter(o => o.wall === 's').map(o => o.at);
    let x0 = -.3; for (const at of [...gaps.sort((a, b) => a - b), d.W + 1.3]) { const x1 = Math.min(at - .7, d.W + .3); if (x1 > x0) { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, .3, .25), capM); m.position.set((x0 + x1) / 2, .15, d.D + .12); g.add(m); } x0 = at + .7; }
  }
  // Lichtstrahl durch ein Fenster + Lichtfleck + Staub
  function beam(g, room, p, dir, ww, wh, axis) {
    const corners = axis === 'n' ? [[-ww / 2, -wh / 2], [ww / 2, -wh / 2], [ww / 2, wh / 2], [-ww / 2, wh / 2]].map(([a, b]) => new THREE.Vector3(p.x + a, p.y + b, p.z)) : [[-ww / 2, -wh / 2], [ww / 2, -wh / 2], [ww / 2, wh / 2], [-ww / 2, wh / 2]].map(([a, b]) => new THREE.Vector3(p.x, p.y + b, p.z + a));
    const floorP = corners.map(c => c.clone().addScaledVector(dir, -(c.y - .02) / dir.y));
    const pos = [], col = [], warm = new THREE.Color(0xffd890);
    const push = (v, k) => { pos.push(v.x, v.y, v.z); col.push(warm.r * k, warm.g * k, warm.b * k); };
    for (let i = 0; i < 4; i++) { const a = corners[i], b = corners[(i + 1) % 4], fa = floorP[i], fb = floorP[(i + 1) % 4]; push(a, .16); push(b, .16); push(fb, .03); push(a, .16); push(fb, .03); push(fa, .03); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const bm = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    // Lichtfleck mit Fensterkreuz
    const pt = T(cc('pane', () => G.paint(16, 24, x => { const gr = x.createRadialGradient(8, 12, 2, 8, 12, 13); gr.addColorStop(0, 'rgba(255,220,150,.9)'); gr.addColorStop(1, 'rgba(255,200,120,.5)'); x.fillStyle = gr; x.fillRect(1, 1, 14, 22); x.clearRect(7, 0, 2, 24); x.clearRect(0, 11, 16, 2); })));
    const fg = new THREE.BufferGeometry(); const q = [0, 1, 2, 0, 2, 3], uvs = [[0, 0], [1, 0], [1, 1], [0, 1]], fp = [], fu = [];
    for (const i of q) { fp.push(floorP[i].x, .02, floorP[i].z); fu.push(...uvs[i]); }
    fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(fu, 2));
    const fm = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map: pt, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: .42, side: THREE.DoubleSide }));
    // Staub
    const n = 70, dp = new Float32Array(n * 3), seed = [];
    for (let i = 0; i < n; i++) { const u = Math.random(), v = Math.random(), t = Math.random(); const a = corners[0].clone().lerp(corners[1], u), b = corners[3].clone().lerp(corners[2], u), w = a.lerp(b, v); const h = w.y * t; seed.push([w.x + dir.x * h / -dir.y, w.y - h, w.z + dir.z * h / -dir.y, Math.random() * 6.28]); }
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
    const dust = new THREE.Points(dg, new THREE.PointsMaterial({ map: glowT, size: .09, color: 0xfff0c8, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
    const grp = new THREE.Group(); grp.add(bm, fm, dust); grp.userData.beam = true; g.add(grp);
    room.upd.push(t => { for (let i = 0; i < n; i++) { const s = seed[i]; dp[i * 3] = s[0] + Math.sin(t * .3 + s[3]) * .15; dp[i * 3 + 1] = s[1] + Math.sin(t * .2 + s[3] * 2) * .2; dp[i * 3 + 2] = s[2] + Math.cos(t * .25 + s[3]) * .15; } dg.attributes.position.needsUpdate = true; });
    room.beams.push(grp);
  }
  function lamp(g, room, o, pos) {
    const s = G.sprite(cc('lamp' + (o.shade || ''), () => G.SPR.lamp(o.shade)), .7, 0); s.position.copy(pos); g.add(s);
    const L = new THREE.PointLight(0xffb060, 1, 6.5, 2); L.position.set(pos.x, pos.y + .8, pos.z + .5); g.add(L);
    const gl = G.glow(0xffc070, 1.3); gl.position.set(pos.x, pos.y + .62, pos.z + .1); g.add(gl);
    const st = { on: o.on !== false, L, gl, base: 1.1 };
    room.upd.push(t => { const k = st.on ? 1 + Math.sin(t * 13 + pos.x) * .03 + Math.sin(t * 7.3) * .03 : 0; L.intensity = st.base * k; gl.material.opacity = k * .85; });
    return st;
  }
  G.build = id => {
    const d = G.ROOMS[id], scene = new THREE.Scene(), g = new THREE.Group(); scene.add(g);
    const room = { id, d, scene, solids: [], inter: [], exits: [], npcs: [], upd: [], beams: [], lamps: [] };
    scene.background = new THREE.Color(d.ext ? 0x8fb4c8 : 0x0b0806);
    if (d.ext) scene.fog = new THREE.Fog(0xe0caa0, 22, 48);
    // Boden
    const ft = T(cc('fl' + d.floor, () => G.floor[d.floor]()));
    const gw = d.ext ? 70 : d.W, gd = d.ext ? 50 : d.D; ft.repeat.set(gw / 2, gd / 2);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(gw, gd), new THREE.MeshLambertMaterial({ map: ft })); fl.rotation.x = -Math.PI / 2; fl.position.set(d.W / 2, 0, d.ext ? d.D / 2 + 8 : d.D / 2); fl.receiveShadow = true; g.add(fl);
    for (const [x, z, w, dd] of d.paths || []) { const t = T(cc('fl gravel', () => G.floor.gravel())); t.repeat.set(w / 2, dd / 2); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, dd), new THREE.MeshLambertMaterial({ map: t })); m.rotation.x = -Math.PI / 2; m.position.set(x + w / 2, .006, z + dd / 2); m.receiveShadow = true; g.add(m); }
    if (!d.ext) walls(g, d);
    // Licht
    const amb = d.amb || [0xffe2c4, 0x3a2a1e, .5]; scene.add(new THREE.HemisphereLight(amb[0], amb[1], amb[2]));
    const sun = new THREE.DirectionalLight(d.sunCol || 0xffd2a0, d.sunI ?? .6), sp = d.sun || [-7, 10, -3];
    sun.position.set(d.W / 2 + sp[0], sp[1], d.D / 2 + sp[2]); sun.target.position.set(d.W / 2, 0, d.D / 2); scene.add(sun, sun.target);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera, ext = Math.max(d.W, d.D) * .8 + 2; sc.left = sc.bottom = -ext; sc.right = sc.top = ext; sc.near = 1; sc.far = 40; sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
    room.sun = sun;
    for (const [x, y, z, c, i, dist, kind] of d.lights || []) { const L = new THREE.PointLight(c, i, dist, 2); L.position.set(x, y, z); scene.add(L); if (kind === 'fire') { const gl = G.glow(0xff8a30, 1.4); gl.position.set(x, y - .1, z - .2); scene.add(gl); room.upd.push(t => { L.intensity = i * (1 + Math.sin(t * 17) * .12 + Math.sin(t * 23.7) * .1 + Math.sin(t * 5.1) * .08); gl.material.opacity = .6 + Math.sin(t * 19) * .15; }); } }
    // Fenster
    for (const w of d.win || []) {
      const c = cc('win' + w.v, () => G.SPR.window(w.v, w.y ? 'sky' : 'garden')), s = w.sc || 1, ww = c.width / 16 * s, wh = c.height / 16 * s, y = w.y || 1.75;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ map: (() => { const t = T(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; })(), transparent: true, alphaTest: .05 }));
      const p = w.wall === 'n' ? new THREE.Vector3(w.at, y, .03) : new THREE.Vector3(w.wall === 'w' ? .03 : d.W - .03, y, w.at);
      m.position.copy(p); if (w.wall === 'w') m.rotation.y = Math.PI / 2; if (w.wall === 'e') m.rotation.y = -Math.PI / 2; g.add(m);
      const dir = w.wall === 'n' ? new THREE.Vector3(.3, -.62, .72) : new THREE.Vector3(.85, -.55, .3); dir.normalize();
      beam(g, room, p, dir, ww * .62, wh * .75, w.wall);
      room.inter.push({ rect: w.wall === 'n' ? [w.at - ww / 2, 0, ww, .4] : [0, w.at - ww / 2, .4, ww], say: 'Durch das Fenster sieht man den Garten in der Nachmittagssonne. Irgendwo summt eine Hummel.' });
    }
    // Türen
    for (const o of d.doors || []) {
      if (o.rect) { room.exits.push(Object.assign({}, o)); continue; }
      let rect;
      if (o.wall === 's') { rect = [o.at - .6, d.D - .5, 1.2, .6]; const mt = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .7), new THREE.MeshLambertMaterial({ color: 0x6a4a2a })); mt.rotation.x = -Math.PI / 2; mt.position.set(o.at, .01, d.D - .35); g.add(mt); }
      else {
        const c = cc('door', () => G.SPR.door('#5a3420', true)), m = G.decal(c, 1.375, 2.5); m.position.y = 1.25;
        if (o.wall === 'n') { m.position.x = o.at; m.position.z = .03; rect = [o.at - .5, 0, 1, .55]; }
        else { m.position.z = o.at; m.position.x = o.wall === 'w' ? .03 : d.W - .03; m.rotation.y = o.wall === 'w' ? Math.PI / 2 : -Math.PI / 2; rect = [o.wall === 'w' ? 0 : d.W - .55, o.at - .5, .55, 1]; }
        g.add(m);
      }
      room.exits.push(Object.assign({ rect }, o));
    }
    // Wandschmuck
    for (const o of d.deco || []) {
      const c = cc(o.s + (o.v || ''), () => G.SPR[o.s](o.v)), s = o.sc || 1, w = c.width / 16 * s, h = c.height / 16 * s, m = G.decal(c, w, h);
      if (o.wall === 'n') m.position.set(o.at, o.y, (o.wz || 0) + .03); else { m.position.set(o.wall === 'w' ? .03 : d.W - .03, o.y, o.at); m.rotation.y = o.wall === 'w' ? Math.PI / 2 : -Math.PI / 2; }
      g.add(m);
      if (o.say) room.inter.push({ rect: o.wall === 'n' ? [o.at - w / 2, o.wz || 0, w, .4] : [o.wall === 'w' ? 0 : d.W - .4, o.at - w / 2, .4, w], say: o.say });
    }
    // Möbel und Requisiten
    for (const o of d.obj) {
      const hasW = o.w !== undefined, cx = hasW ? o.x + o.w / 2 : o.x, cz = hasW ? o.z + o.d / 2 : o.z;
      let obj;
      if (o.t === 'rug') { const t = T(cc('rug' + o.w + o.d + o.pal[0], () => G.rug(o.w, o.d, o.pal, o.w * 3))); const m = new THREE.Mesh(new THREE.PlaneGeometry(o.w, o.d), new THREE.MeshLambertMaterial({ map: t })); m.rotation.x = -Math.PI / 2; m.position.set(cx, .01, cz); m.receiveShadow = true; g.add(m); continue; }
      if (o.t === 'lamp') { const st = lamp(g, room, o, new THREE.Vector3(cx, o.y || 0, cz)); room.lamps.push(st); room.inter.push({ rect: [cx - .25, cz - .25, .5, .5], act: 'lamp', lamp: st, prio: .25 }); continue; }
      const rot = o.r === 90 || o.r === -90, bo = rot ? Object.assign({}, o, { w: o.d, d: o.w }) : o;
      obj = G.P[o.t](bo); obj.position.set(cx, o.t === 'sprite' ? 0 : (o.y || 0), cz); g.add(obj);
      if (o.t === 'sprite' && hasW && !o.y) { const b = G.blob(o.w * 1.2, o.d * 1.5); b.position.set(cx, .015, cz + .05); g.add(b); }
      if (obj.userData.upd) room.upd.push(obj.userData.upd);
      const rects = o.sol || (hasW && o.solid !== false ? [[o.x, o.z, o.w, o.d]] : []);
      room.solids.push(...rects);
      if (o.say !== undefined || o.act) room.inter.push({ rect: hasW ? [o.x, o.z, o.w, o.d] : [o.x - .3, o.z - .3, .6, .6], say: o.say, act: o.act, obj });
    }
    // Pollen im Außenbereich
    if (d.ext) {
      const n = 120, p = new Float32Array(n * 3), sd = []; for (let i = 0; i < n; i++) sd.push([Math.random() * d.W, .3 + Math.random() * 3, 3 + Math.random() * 9, Math.random() * 6.28]);
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(p, 3));
      const pts = new THREE.Points(gg, new THREE.PointsMaterial({ map: glowT, size: .08, color: 0xfff4c0, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); g.add(pts); room.beams.push(pts);
      room.upd.push(t => { for (let i = 0; i < n; i++) { const s = sd[i]; p[i * 3] = (s[0] + t * .15 + Math.sin(t * .5 + s[3]) * .4) % d.W; p[i * 3 + 1] = s[1] + Math.sin(t * .7 + s[3]) * .25; p[i * 3 + 2] = s[2] + Math.cos(t * .4 + s[3]) * .3; } gg.attributes.position.needsUpdate = true; });
    }
    room.group = g;
    return room;
  };
})();
