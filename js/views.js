'use strict';
/* Nahansichten: Dokumente und Bilder in realistischer Darstellung, ohne Pixelpalette.
   Jede Ansicht hat paint() → Canvas und eine Bildunterschrift. */
(() => {
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const rnd = G.rng;
  const ell = (x, cx, cy, rx, ry, fill) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 6.2832); x.fillStyle = fill; x.fill(); };
  const path = (x, pts, fill, close = true) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); if (close) x.closePath(); x.fillStyle = fill; x.fill(); };
  const g = v => `rgb(${v},${v},${v})`;

  /* ---------- Fotografie: Onufry Wyszomirski, Kabinettkarte ---------- */
  function onufry() {
    const W = 520, H = 700, [c, x] = cv(W, H), PW = 420, PH = 540, px = 50, py = 46;
    // Bild in Graustufen malen, dann tonen
    const [ph, p] = cv(PW, PH), r = rnd(19);
    // Wand und Täfelung
    let gr = p.createLinearGradient(0, 0, PW, 0); gr.addColorStop(0, g(92)); gr.addColorStop(.5, g(118)); gr.addColorStop(1, g(70)); p.fillStyle = gr; p.fillRect(0, 0, PW, PH);
    p.fillStyle = g(60); p.fillRect(0, 330, PW, 210); for (let k = 0; k < 6; k++) { p.fillStyle = g(74); p.fillRect(14 + k * 70, 350, 56, 150); }
    // Türöffnung links, dahinter Dunkelheit
    p.fillStyle = g(26); p.fillRect(28, 60, 96, 300); p.fillStyle = g(84); p.fillRect(20, 52, 8, 310); p.fillRect(124, 52, 8, 310); p.fillRect(20, 46, 112, 10);
    // in der Tür: eine verwischte, sehr große Gestalt (Langzeitbelichtung)
    p.save(); p.filter = 'blur(6px)'; p.globalAlpha = .55; ell(p, 78, 120, 15, 19, g(150)); path(p, [[58, 140], [98, 140], [112, 360], [46, 360]], g(120)); p.restore();
    p.save(); p.filter = 'blur(2px)'; p.globalAlpha = .4; ell(p, 74, 116, 3, 2, g(220)); ell(p, 86, 116, 3, 2, g(220)); p.restore();
    // Geweih über dem Stuhl, mit zu vielen Enden
    p.save(); p.strokeStyle = g(176); p.lineCap = 'round'; p.lineWidth = 5; ell(p, 300, 78, 16, 12, g(140));
    const branch = (x0, y0, a, len, d) => { if (d > 5 || len < 6) return; const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len; p.lineWidth = Math.max(1.5, 5 - d); p.beginPath(); p.moveTo(x0, y0); p.quadraticCurveTo((x0 + x1) / 2 + 6, (y0 + y1) / 2 - 4, x1, y1); p.stroke(); branch(x1, y1, a - .45, len * .72, d + 1); if (r() < .9) branch(x1, y1, a + .35, len * .6, d + 1); };
    branch(290, 74, -2.4, 40, 0); branch(310, 74, -.75, 40, 0); p.restore();
    // Lehnstuhl mit hoher geschnitzter Lehne
    path(p, [[176, 140], [304, 140], [316, 470], [164, 470]], g(40)); p.fillStyle = g(58); for (let k = 0; k < 5; k++) p.fillRect(184 + k * 24, 150, 6, 120);
    ell(p, 240, 140, 66, 18, g(48)); ell(p, 178, 136, 9, 9, g(70)); ell(p, 302, 136, 9, 9, g(70));
    // Teppich und Boden
    gr = p.createLinearGradient(0, 470, 0, PH); gr.addColorStop(0, g(64)); gr.addColorStop(1, g(36)); p.fillStyle = gr; p.fillRect(0, 470, PW, 70);
    // Hund zu seinen Füßen: der Kopf hat sich bewegt und ist verwischt
    ell(p, 330, 500, 58, 20, g(96)); ell(p, 370, 502, 22, 12, g(84));
    p.save(); p.filter = 'blur(5px)'; ell(p, 284, 484, 22, 17, g(160)); ell(p, 298, 476, 22, 17, g(130)); p.restore();
    // weiche Flecken für Licht und Schatten
    const blob = (cx, cy, rx, ry, v, a) => { const q = p.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry)); q.addColorStop(0, `rgba(${v},${v},${v},${a})`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); p.save(); p.translate(cx, cy); p.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry)); p.translate(-cx, -cy); p.fillStyle = q; p.fillRect(cx - Math.max(rx, ry), cy - Math.max(rx, ry), Math.max(rx, ry) * 2, Math.max(rx, ry) * 2); p.restore(); };
    const strokes = (n, f, v, a, wdt) => { p.save(); p.strokeStyle = `rgba(${v},${v},${v},${a})`; p.lineWidth = wdt; p.lineCap = 'round'; for (let k = 0; k < n; k++) { p.beginPath(); f(k, p); p.stroke(); } p.restore(); };
    // Körper: dunkler langer Rock (Kontusz) mit Gürtel, weich gefaltet
    p.save(); p.filter = 'blur(1.4px)';
    path(p, [[200, 268], [280, 268], [302, 300], [304, 420], [178, 420], [176, 300]], g(34));
    blob(214, 330, 20, 70, 70, .5); blob(268, 340, 14, 60, 16, .6);
    path(p, [[172, 404], [310, 404], [320, 452], [164, 452]], g(30)); blob(240, 420, 60, 12, 64, .4);
    path(p, [[188, 446], [222, 446], [220, 522], [192, 522]], g(24)); path(p, [[258, 446], [294, 446], [292, 522], [262, 522]], g(24));
    ell(p, 204, 525, 18, 6, g(18)); ell(p, 280, 525, 18, 6, g(18));
    for (let k = 0; k < 12; k++) { const sx = 188 + k * 9.6; p.fillStyle = g(k % 2 ? 150 : 96); p.fillRect(sx, 368, 6, 13); } blob(240, 374, 60, 8, 40, .4);
    for (let k = 0; k < 8; k++) ell(p, 240, 284 + k * 10, 2, 2, g(140));
    p.restore();
    // Stock und Hände: die Finger auf der Lehne sind zu lang
    p.save(); p.filter = 'blur(1px)';
    p.strokeStyle = g(80); p.lineWidth = 4; p.beginPath(); p.moveTo(328, 300); p.lineTo(332, 530); p.stroke(); ell(p, 328, 297, 6, 5, g(160));
    blob(318, 318, 13, 10, 200, .95); strokes(4, (k, q) => { q.moveTo(312 + k * 4, 322); q.bezierCurveTo(314 + k * 4, 345, 311 + k * 4, 368, 314 + k * 4, 386 + k * 3); }, 200, .9, 3);
    blob(168, 402, 12, 9, 206, .95);
    strokes(4, (k, q) => { q.moveTo(160 + k * 4, 406); q.bezierCurveTo(150 + k * 5, 428, 152 + k * 5, 450, 158 + k * 5, 466 + k * 2); }, 196, .9, 3);
    p.restore();
    // Kopf: hager, Licht von links oben
    p.save(); p.filter = 'blur(1.1px)';
    path(p, [[228, 236], [252, 236], [256, 270], [224, 270]], g(132)); blob(250, 254, 8, 16, 50, .6);
    path(p, [[222, 264], [240, 272], [258, 264], [256, 276], [224, 276]], g(224)); ell(p, 240, 276, 7, 5, g(18));
    ell(p, 240, 210, 29, 39, g(132)); blob(240, 208, 30, 40, 172, 1); blob(232, 196, 24, 28, 214, .9); blob(228, 182, 14, 12, 238, .8); // Schädel, Stirnlicht
    blob(262, 214, 10, 30, 70, .55); blob(214, 196, 6, 12, 90, .4); blob(262, 190, 6, 12, 70, .5); // Schläfen, Schatten rechts
    blob(224, 222, 8, 8, 120, .5); blob(256, 224, 8, 9, 80, .55); // hohle Wangen
    blob(228, 205, 10, 7, 30, 1); blob(254, 205, 10, 7, 24, 1); // Augenhöhlen
    ell(p, 228, 206, 4.2, 2.6, g(236)); ell(p, 254, 206, 4.2, 2.6, g(228)); // fast weiße Augen
    ell(p, 229, 206, 1, 1, g(50)); ell(p, 255.5, 206.5, 1, 1, g(50));
    blob(240, 214, 3, 12, 226, .7); blob(245, 218, 3, 9, 90, .5); blob(241, 228, 5, 2, 40, .6); // Nase
    strokes(16, (k, q) => { const s2 = k < 8 ? -1 : 1, kk = k % 8; q.moveTo(240 + s2 * 2, 231 + kk * .4); q.bezierCurveTo(240 + s2 * (10 + kk), 234 + kk, 240 + s2 * (16 + kk * .6), 246 + kk * 1.4, 240 + s2 * (14 + kk * .8), 266 + kk * 2.2); }, 236, .9, 2.2); // Schnurrbart, lang herabhängend
    strokes(14, (k, q) => { const s2 = k < 7 ? -1 : 1, kk = k % 7; q.moveTo(240 + s2 * 18, 178 + kk * 3); q.quadraticCurveTo(240 + s2 * 30, 186 + kk * 4, 240 + s2 * 27, 208 + kk * 3); }, 226, .75, 1.8); // dünnes weißes Haar seitlich
    strokes(5, (k, q) => { q.moveTo(224, 186 + k * 3.4); q.quadraticCurveTo(240, 184 + k * 3.6, 258, 187 + k * 3.4); }, 90, .18, 1); // Stirnfalten
    p.restore();
    // ganz leichte Bewegungsunschärfe über allem
    const [b2, bx] = cv(PW, PH); bx.filter = 'blur(.8px)'; bx.drawImage(ph, 0, 0); p.drawImage(b2, 0, 0);
    // Tonung: Sepia, Vignette, Silberspiegelung am Rand, Kratzer und Stockflecken
    const im = p.getImageData(0, 0, PW, PH), D = im.data;
    for (let y = 0; y < PH; y++) for (let xx = 0; xx < PW; xx++) {
      const i = (y * PW + xx) * 4, L = D[i] / 255, dx = (xx - PW / 2) / (PW / 2), dy = (y - PH / 2) / (PH / 2), vig = Math.max(0, 1 - (dx * dx * .6 + dy * dy * .5) * .7), n = (r() - .5) * .07;
      let l = Math.min(1, Math.max(0, (L * .86 + .08) * (.55 + vig * .45) + n));
      const fade = .14 * (1 - vig);
      D[i] = 255 * Math.min(1, l * 1.02 + .1 + fade * .3); D[i + 1] = 255 * Math.min(1, l * .86 + .06 + fade * .32); D[i + 2] = 255 * Math.min(1, l * .64 + .03 + fade * .4);
    }
    p.putImageData(im, 0, 0);
    p.strokeStyle = 'rgba(250,240,220,.35)'; p.lineWidth = .7; for (let k = 0; k < 14; k++) { const sx = r() * PW, sy = r() * PH; p.beginPath(); p.moveTo(sx, sy); p.lineTo(sx + (r() - .5) * 40, sy + r() * 90); p.stroke(); }
    for (let k = 0; k < 40; k++) ell(p, r() * PW, r() * PH, 1 + r() * 3, 1 + r() * 3, `rgba(120,80,40,${.1 + r() * .2})`);
    // Karton mit Goldkante und Atelieraufdruck
    x.fillStyle = '#0c0a0c'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#e4d8bc'; x.beginPath(); x.roundRect(14, 14, W - 28, H - 28, 14); x.fill();
    gr = x.createLinearGradient(0, 0, W, H); gr.addColorStop(0, 'rgba(255,250,235,.3)'); gr.addColorStop(1, 'rgba(120,90,60,.25)'); x.fillStyle = gr; x.fill();
    x.strokeStyle = '#b08a3e'; x.lineWidth = 3; x.strokeRect(px - 6, py - 6, PW + 12, PH + 12);
    x.drawImage(ph, px, py);
    x.fillStyle = '#5a4630'; x.textAlign = 'center'; x.font = 'italic 22px Alegreya, Georgia, serif'; x.fillText('Atelier J. Kraus', W / 2, H - 82);
    x.font = '15px Alegreya, Georgia, serif'; x.fillText('S T R Y J  ·  Ringplatz 4', W / 2, H - 58);
    for (let k = 0; k < 30; k++) ell(x, 20 + r() * (W - 40), 20 + r() * (H - 40), 1 + r() * 4, 1 + r() * 3, `rgba(140,100,50,${.05 + r() * .12})`);
    return c;
  }

  /* ---------- Katastermappe der Gemeinde Hlyboke, 1852 ---------- */
  function kataster() {
    const W = 760, H = 540, [c, x] = cv(W, H), r = rnd(52);
    let gr = x.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#efe2c0'); gr.addColorStop(1, '#e0cca0'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    for (let k = 0; k < 18; k++) { const sx = r() * W, sy = r() * H, rr = 20 + r() * 80; gr = x.createRadialGradient(sx, sy, 0, sx, sy, rr); gr.addColorStop(0, 'rgba(170,120,60,.14)'); gr.addColorStop(1, 'rgba(170,120,60,0)'); x.fillStyle = gr; x.fillRect(sx - rr, sy - rr, rr * 2, rr * 2); }
    x.strokeStyle = '#2a2018'; x.lineWidth = 2; x.strokeRect(18, 18, W - 36, H - 36); x.lineWidth = .8; x.strokeRect(24, 24, W - 48, H - 48);
    // Fluss Tycha: von Norden aus den Bergen
    const riv = []; for (let y = 24; y <= H - 24; y += 6) riv.push([W * .52 + Math.sin(y * .018) * 46 + Math.sin(y * .051) * 14, y]);
    const rx = y => { const k = Math.min(riv.length - 1, Math.max(0, Math.round((y - 24) / 6))); return riv[k][0]; };
    const TOP = 150; // nördlich davon: nicht vermessen
    // Waldhänge mit Baumsignaturen und Schraffen
    for (let k = 0; k < 900; k++) { const y = TOP + r() * (H - TOP - 30), side = r() < .5 ? -1 : 1, d = 150 + r() * 220, xx = rx(y) + side * d; if (xx < 30 || xx > W - 30) continue; x.fillStyle = 'rgba(110,130,90,.18)'; x.beginPath(); x.arc(xx, y, 5, 0, 6.3); x.fill(); x.strokeStyle = 'rgba(60,70,50,.55)'; x.lineWidth = .7; x.beginPath(); x.arc(xx, y, 2.2, 0, 6.3); x.stroke(); x.beginPath(); x.moveTo(xx, y + 2); x.lineTo(xx, y + 5); x.stroke(); }
    // Streifenfluren quer zum Fluss
    for (let y = TOP + 10; y < H - 40; y += 14) for (const side of [-1, 1]) {
      const a = rx(y) + side * 30, b = rx(y) + side * (120 + r() * 50), h = 12, col = ['rgba(220,200,110,.45)', 'rgba(150,180,100,.4)', 'rgba(200,170,120,.35)'][r() * 3 | 0];
      x.fillStyle = col; x.fillRect(Math.min(a, b), y, Math.abs(b - a), h); x.strokeStyle = 'rgba(50,30,20,.7)'; x.lineWidth = .6; x.strokeRect(Math.min(a, b), y, Math.abs(b - a), h);
      if (r() < .4) { x.fillStyle = 'rgba(60,40,30,.7)'; x.font = '8px Georgia, serif'; x.fillText(String(200 + (y | 0) % 700 + (side > 0 ? 1 : 0)), (a + b) / 2 - 6, y + 9); }
    }
    // Fluss darüber
    x.lineCap = 'round'; x.strokeStyle = 'rgba(80,120,170,.55)'; x.lineWidth = 10; x.beginPath(); riv.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke();
    x.strokeStyle = 'rgba(40,70,120,.8)'; x.lineWidth = 1; for (const o of [-5, 5]) { x.beginPath(); riv.forEach(([a, b], i) => i ? x.lineTo(a + o, b) : x.moveTo(a + o, b)); x.stroke(); }
    // Weg am Westufer, Dorf, Kirche, Schenke, Hof
    x.strokeStyle = 'rgba(120,80,40,.8)'; x.lineWidth = 1; for (const o of [-24, -19]) { x.beginPath(); for (let y = TOP; y < H - 24; y += 6) { const xx = rx(y) + o - 6; y === TOP ? x.moveTo(xx, y) : x.lineTo(xx, y); } x.stroke(); }
    for (let k = 0; k < 26; k++) { const y = 300 + k * 7 + r() * 4, xx = rx(y) - 40 - r() * 30; x.fillStyle = 'rgba(190,50,60,.75)'; x.fillRect(xx, y, 7, 5); x.strokeStyle = '#3a1a1a'; x.lineWidth = .5; x.strokeRect(xx, y, 7, 5); }
    const church = [rx(330) - 70, 330]; x.fillStyle = 'rgba(190,50,60,.8)'; x.fillRect(church[0], church[1], 12, 16); x.strokeStyle = '#2a1a1a'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(church[0] + 6, church[1] - 12); x.lineTo(church[0] + 6, church[1]); x.moveTo(church[0] + 2, church[1] - 8); x.lineTo(church[0] + 10, church[1] - 8); x.stroke();
    const hof = [rx(250) + 40, 236]; x.fillStyle = 'rgba(190,50,60,.8)'; x.fillRect(hof[0], hof[1], 46, 20); x.fillRect(hof[0] + 6, hof[1] + 22, 10, 8); x.fillRect(hof[0] + 30, hof[1] + 22, 10, 8); x.strokeStyle = '#2a1a1a'; x.lineWidth = .8; x.strokeRect(hof[0], hof[1], 46, 20);
    x.fillStyle = 'rgba(120,160,90,.5)'; x.fillRect(hof[0] + 52, hof[1] - 10, 70, 46); for (let k = 0; k < 14; k++) { x.beginPath(); x.arc(hof[0] + 58 + (k % 5) * 14, hof[1] - 4 + (k / 5 | 0) * 14, 3, 0, 6.3); x.strokeStyle = 'rgba(40,60,30,.7)'; x.stroke(); }
    // alte Schächte am Osthang
    for (const [mx, my] of [[rx(420) + 210, 420], [rx(470) + 250, 470], [rx(380) + 280, 380]]) { x.strokeStyle = '#2a1a14'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(mx - 6, my - 6); x.lineTo(mx + 6, my + 6); x.moveTo(mx + 6, my - 6); x.lineTo(mx - 6, my + 6); x.stroke(); x.fillStyle = '#2a1a14'; x.fillRect(mx - 8, my - 8, 4, 3); x.fillRect(mx + 4, my - 8, 4, 3); }
    // Beschriftung in Tinte
    x.fillStyle = '#2a1e18'; x.font = 'italic 15px Alegreya, Georgia, serif';
    x.fillText('Hof Hlyboke', hof[0] - 4, hof[1] - 8); x.fillText('Cerkiew', church[0] - 54, church[1] + 12); x.fillText('Karczma', rx(390) - 104, 392); x.fillText('Tycha Fl.', rx(470) + 12, 470);
    x.save(); x.translate(rx(420) + 190, 440); x.rotate(-.3); x.fillText('alte Schächte', 0, 0); x.restore();
    // oberes Tal: nicht aufgenommen
    x.setLineDash([3, 4]); x.strokeStyle = '#3a2a20'; x.lineWidth = 1; x.beginPath(); x.moveTo(30, TOP); for (let xx = 30; xx < W - 30; xx += 10) x.lineTo(xx, TOP + Math.sin(xx * .04) * 6); x.stroke(); x.setLineDash([]);
    x.font = 'italic 18px Alegreya, Georgia, serif'; x.fillText('nicht aufgenommen', W * .52 - 80, 96);
    // Bleistift, viel später
    x.strokeStyle = 'rgba(70,70,80,.6)'; x.lineWidth = 1.3; x.beginPath(); x.ellipse(W * .52 + 10, 70, 64, 30, -.1, .2, 6.1); x.stroke();
    x.fillStyle = 'rgba(70,70,80,.75)'; x.font = '14px Georgia, serif'; x.fillText('?', W * .52 + 80, 52); x.font = 'italic 13px Georgia, serif'; x.fillText('Hier nicht weiter.  O. W. 1871', W * .52 + 90, 110);
    // Titelkartusche
    x.fillStyle = 'rgba(240,228,196,.9)'; x.fillRect(40, H - 132, 230, 92); x.strokeStyle = '#2a1e18'; x.lineWidth = 1; x.strokeRect(40, H - 132, 230, 92); x.strokeRect(44, H - 128, 222, 84);
    x.fillStyle = '#2a1e18'; x.textAlign = 'center'; x.font = 'bold 17px Alegreya, Georgia, serif'; x.fillText('Gemeinde Hlyboke', 155, H - 104); x.font = 'italic 13px Alegreya, Georgia, serif'; x.fillText('Kreis Stryj · Königreich Galizien', 155, H - 84); x.fillText('Katastral-Mappe, aufgenommen 1852', 155, H - 66); x.font = '11px Georgia, serif'; x.fillText('Maßstab 1 : 2880', 155, H - 50);
    x.textAlign = 'left';
    // Nordpfeil
    x.beginPath(); x.moveTo(W - 60, 50); x.lineTo(W - 66, 80); x.lineTo(W - 54, 80); x.closePath(); x.fillStyle = '#2a1e18'; x.fill(); x.font = 'bold 13px Georgia, serif'; x.fillText('N', W - 65, 44);
    // Faltkanten
    for (const [a, b, vert] of [[W / 2, 0, true], [0, H / 2, false]]) { gr = vert ? x.createLinearGradient(a - 6, 0, a + 6, 0) : x.createLinearGradient(0, b - 6, 0, b + 6); gr.addColorStop(0, 'rgba(120,90,50,0)'); gr.addColorStop(.5, 'rgba(120,90,50,.18)'); gr.addColorStop(.55, 'rgba(255,250,230,.2)'); gr.addColorStop(1, 'rgba(120,90,50,0)'); x.fillStyle = gr; vert ? x.fillRect(a - 6, 0, 12, H) : x.fillRect(0, b - 6, W, 12); }
    return c;
  }

  G.VIEWS = {
    onufry: { paint: onufry, cap: 'Onufry Wyszomirski, aufgenommen in Stryj. Auf der Rückseite, mit Bleistift: „1899“. Er sieht nicht in die Kamera, sondern knapp daran vorbei.' },
    kataster: { paint: kataster, cap: 'Die Katastralmappe der Gemeinde Hlyboke von 1852. Das obere Tal ist leer gelassen. Jemand hat später mit Bleistift etwas dazugeschrieben.' },
  };
})();
