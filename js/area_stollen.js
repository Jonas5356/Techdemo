'use strict';
/* Die Stollen hinter den Schächten. Noch ohne Handlung. Vorn der ausgebaute Stollen der vier Gesellschaften, hinter einer durchbrochenen Mauer der alte Bau von 1655, dann ein runder Gang,
   der nach Osten immer wieder in sich selbst führt (st_gang → st_gang2 → st_gang3), zuletzt der Steinring unter dem Einbruch.
   Zurück geht es immer. Nachts gehen neun Lichter voraus, und im Turm, der auch hier steht, ist eine Öffnung. */
(() => {
  const { spr, warten } = G.VAL, I = '', nacht = S => S.time === 'nacht', tag = S => S.time !== 'nacht', satz = (...s) => s.map(q => [I, q]), bild = (v, ...s) => [{ view: v }, ...satz(...s)], kx = k => 16.2 + k * .72;
  const boden = { low: true, solid: false, shadow: false, noShade: true }, wand = { solid: false, shadow: false, noShade: true }, r1 = v => Math.round(v * 100) / 100;
  const unten = o => ({ valley: 'minen', zu: 'Hier unten nützt Ihnen die Karte nichts.', zuWenn: () => true, laterne: true, amb: 'keller', cap: '#17141c', ...o });
  const z = (P, a, b) => r1(Math.max(a, Math.min(b, P.z))), rand = (v, w, W, H, D) => ({ t: 'dunkel', v, x: v === 'w' ? 0 : W - w, z: 0, w, d: D, H, keyZ: 90, ...wand });

  /* ---------- Der ausgebaute Stollen ---------- */
  const HO = 5.5, STEMPEL = [[2.3, 0, 31], [7, 0, 58], [12, 0, 84], [17, 1, 112], [22, 2, 112], [26, 3, 112]];
  G.ROOMS.st_holz = unten({
    name: 'Der Stollen', W: 36, D: 7.5, H: HO, floor: 'stollenboden', paper: 'stollen', schwelle: '#6a5242', puls: [36, 4, 22], klopf: [36, 4, 30, 'haue'], amb2: { hell: [86, 78, 88], abend: [76, 64, 82], nacht: [42, 42, 68] },
    deco: [{ s: 'firma', v: 1, at: 9.5, y: 3.5, say: 'Eine Tafel. „Gebr. Hartwig, Wien 1874.“' }, { s: 'firma', v: 2, at: 14.5, y: 3.6, say: 'Eine Tafel. „Delorme et Fils, Genf 1879.“' }, { s: 'firma', v: 3, at: 19.5, y: 3.65, iz: .95, say: 'Eine Tafel. „Blackwood, London 1885.“' }, { s: 'firma', v: 4, at: 24, y: 3.7, say: 'Eine Tafel. „Tycha-Naphta 1891.“' }, { s: 'siegelmauer', at: 31.55, y: 2.75 }, { s: 'wegblatt', at: 28.1, y: 2.5, steps: bild('wegskizze', 'Eine Wegskizze. Jemand hat sie an das Holz genagelt.') }],
    doors: [{ wall: 's', at: 2.6, breit: 1.2, to: 'minen', spawn: [8.4, 9.8, 0] }, { rect: [30.8, 0, 1.8, .55], to: 'st_alt', spawn: [3, 6.3, 1] }],
    obj: [
      { t: 'mundlicht', x: .9, z: 3.9, w: 3.4, d: 3.6, ...boden, keyZ: .01 },
      ...STEMPEL.map(([x, k, n]) => ({ t: 'zimmerung', k, n, x: x - .95, z: 0, w: 1.9, d: .4, H: HO, noShade: true, shadow: false, sol: [[x - .4, 0, .8, .45]], ...(k > 0 ? { say: k > 2 ? 'Der Stempel ist gebrochen. Auch hier steht 112.' : 'An der Zimmerung steht eine Zahl: 112. An der nächsten steht sie wieder.' } : {}) })),
      ...STEMPEL.slice(1).map(([x]) => ({ t: 'stempelstumpf', x: x - .35, z: 7, w: .7, d: .3 })),
      { t: 'wandseil', x: 4.6, z: .05, w: 23.9, d: .2, y: 1.15, ...wand, keyZ: .5 },
      { t: 'schichtpult', x: 4.3, z: .5, w: 1.5, d: .4, steps: S => nacht(S) ? [{ view: 'schichtn' }, ...satz('Das Schichtbuch. Die letzte Zeile ist noch feucht.')] : [{ view: 'schicht' }, ...satz('Das Schichtbuch. Links steht, wie viele hineingegangen sind, rechts, wie viele wieder herausgekommen sind.')] },
      ...[0, 1].map(k => ({ t: 'napftisch', leer: k, x: 10.6, z: 1.4, w: 4.6, d: .6, show: k ? nacht : tag, if: k ? nacht : tag, say: k ? 'Neun Näpfe aus Blech. Sie sind leer und noch warm.' : 'Neun Näpfe aus Blech, für neun Leute gedeckt. In jedem steht Öl.' })),
      // Das Gepäck der neun. Bei Tag stehen die Stiefel davor
      ...Array.from({ length: 9 }, (_, k) => [spr('fremdkoffer', kx(k), 1, { v: k + 1, w: .7, d: .4, show: tag, ...(k === 4 ? { if: tag, view: 'schilder' } : {}) }), spr('fremdkoffer', kx(k), 1, { v: k + 10, w: .7, d: .4, show: nacht, solid: false, ...(k === 4 ? { if: nacht, say: 'Alle neun Koffer sind offen. Die Stiefel sind fort.' } : {}) }), spr('stiefel', kx(k), 1.9, { v: k + 1, w: .6, d: .2, solid: false, show: tag })]).flat(),
      { t: 'balkenbank', x: 11.6, z: 2.6, w: 2.6, d: .4 },
      spr('hunt', 20.4, 5.1, { v: 1, x: 19.5, w: 1.8, d: .6, say: 'Ein Grubenhund mit dunklem Stein. Jedes Stück hat gerade Kanten.' }), spr('kiste', 17.4, 6.5, { v: 1, x: 16.6, w: 1.7, d: .5 }), spr('kiste', 23.6, 1.3, { v: 2, x: 22.8, w: 1.7, d: .5 }),
      spr('schutt', 8.4, 6.7, { v: 1, x: 7.4, w: 2, d: .4 }), spr('schutt', 28.4, 6.6, { v: 7, x: 27.4, w: 2, d: .4 }), spr('schutt', 34.8, 6.8, { v: 3, x: 34, w: 1.6, d: .4 }),
      { t: 'ringrand', x: 28.9, z: .1, w: 1.5, d: .4, ...wand, say: 'Eine Mauer. „Anno 1655“, darunter Schlägel und Eisen, die Köpfe nach unten. Jemand hat ein Loch hineingebrochen.' }, spr('kiste', 34.2, 1.5, { v: 2, x: 33.4, w: 1.7, d: .5 }), spr('schutt', 33.9, 5.6, { v: 9, x: 32.9, w: 2, d: .5 }), spr('schutt', 35, 4, { v: 4, x: 34.2, w: 1.6, d: .8 }),
      rand('e', 3.4, 36, HO, 7.5),
    ],
    seats: [{ id: 'jausenbank', x: 12.9, z: 2.75, dir: 1, keyOff: .4, reach: .5, stand: [12.9, 3.6], standDir: 1, onSit: warten('Eine Stunde lang hat das Holz geknackt, einmal links von Ihnen, einmal rechts.', 'Der helle Fleck am Eingang ist erst rot geworden, dann grau.', 'Das Seil an der Wand hat sich gespannt. Die Näpfe sind leer.', 'Das Seil hängt wieder lose. In den Näpfen steht Öl. Vor den Koffern stehen wieder die Stiefel.') }],
    lights: [[2.6, .6, 6.4, 0xd8e4ec, 1.25, 9, 'tag', 1], [2.6, .6, 6.6, 0xff9a60, .8, 8, 'abend', 1]],
  });

  /* ---------- Der alte Bau: hier haben die ersten Siedler Erz gegraben, bis sie auf den glatten Stein gestoßen sind ---------- */
  G.ROOMS.st_alt = unten({
    name: 'Der alte Bau', W: 22, D: 7.5, H: HO, floor: 'altboden', paper: 'altbau', schwelle: '#6a6058', puls: [58, 4, 50], amb2: { hell: [92, 84, 90], abend: [82, 70, 84], nacht: [44, 43, 68] },
    deco: [{ s: 'paktstein', v: 0, at: 11.6, y: 3, nacht: '1' }],
    doors: [{ wall: 's', at: 3, breit: 1, to: 'st_holz', spawn: [31.7, 1.5, 0] }, { rect: [21.4, .6, .6, 6.9], to: 'st_gang', spawn: P => [1.1, z(P, 1.4, 6.2), 2] }],
    obj: [
      { t: 'ringrand', x: 9.6, z: .1, w: 4, d: .4, ...wand, steps: S => [{ view: nacht(S) ? 'paktsteinn' : 'paktstein' }, ...(nacht(S) ? satz('Auf dem letzten Bild geht jemand voran. Er trägt einen Hut.') : satz('Ein Relief, in den Fels gehauen. Auf dem letzten Bild sind es vierzehn. Die Striche daneben stehen sieben mal sieben.'))] },
      ...[0, 1].map(k => ({ t: 'lampennischen', an: k, x: .5, z: 0, w: 8.4, d: .1, y: 2.5, ...wand, show: k ? nacht : tag, if: () => false })),
      { t: 'gezaehe', x: 1, z: .3, w: 6.2, d: .5, say: 'Schlägel und Eisen, vierzehn Paar. Sie liegen so ordentlich da, als hätten alle zugleich aufgehört.' },
      { t: 'erzkarren', x: 10.2, z: 4.6, w: 2.5, d: .8, say: 'Ein Karren aus Holz, auch die Räder. Das Erz darin ist rostrot.' },
      spr('erzhaufen', 7, 6.6, { v: 1, x: 6, w: 2, d: .5 }), spr('erzhaufen', 15.2, 6.4, { v: 5, x: 14.2, w: 2, d: .5 }),
      { t: 'hauenreihe', x: 17.6, z: .3, w: 2.8, d: .4, steps: [{ view: 'hauen' }, ...satz('Neun Keilhauen, viel jünger als das Werkzeug vorn. Am Stein dahinter ist kein Kratzer.')] },
      { t: 'wandseil', x: 14.2, z: .05, w: 7.8, d: .2, y: 1.15, ...wand, keyZ: .06 }, { t: 'gangspuren', v: 1, x: 15.4, z: 1.7, w: 6.6, d: 4, ...boden, keyZ: .011 },
      rand('e', 3.6, 22, HO, 7.5),
    ],
    lights: [[3, .8, 6.4, 0xb8c0cc, .7, 6, 'tag', 1]],
  });

  /* ---------- Der runde Gang, dreimal ---------- */
  const W = 26, D = 7.5, H = 6.5, gang = (n, o) => unten({ name: 'Der runde Gang', W, D, H, floor: 'rillenboden', paper: 'rillen', schwelle: '#5c6268', puls: [W * (4 - n), 4, 76], amb2: { hell: [92, 94, 112], abend: [78, 72, 96], nacht: [42, 45, 74] }, ...o });
  const weiter = (to, zurueck, sp) => [{ rect: [0, .5, .55, D - .5], to: zurueck, spawn: sp }, { rect: [W - .55, .5, .55, D - .5], to, spawn: P => [to === 'st_ring' ? 1.3 : 1.1, to === 'st_ring' ? 7.7 : z(P, 1.4, 6.2), 2] }], ost = P => [W - 1.2, z(P, 1.4, 6.2), 3];
  const enden = [rand('w', 3.6, W, H, D), rand('e', 4.4, W, H, D), { t: 'neunlichter', x: 0, z: 3.7, w: W, d: .4, ...wand, keyZ: .02 }];
  G.ROOMS.st_gang = gang(1, {
    deco: [{ s: 'ausgang', v: 1, at: 13.4, y: 4.75, say: '„Ausgang“, mit Kreide. Der Pfeil zeigt nach links.' }, { s: 'kreiderechnung', at: 19.6, y: 5.1, steps: [{ view: 'kreide' }, ...satz('Eine Rechnung mit Kreide. Vier Werkzeuge sind durchgestrichen. Das letzte Bild ist es nicht.')] }, { s: 'hundertzwoelf', at: 23.2, y: 5.05 }],
    doors: [{ wall: 's', at: 8, breit: 1.9, to: 'minen', spawn: [29.6, 10.1, 0] }, ...weiter('st_gang2', 'st_alt', P => [20.8, z(P, 1.4, 6.2), 3])],
    obj: [
      { t: 'mundlicht', x: 4.4, z: 2.7, w: 7.2, d: 4.8, ...boden, keyZ: .01 }, { t: 'gangspuren', v: 1, x: 8.6, z: 1.7, w: 17.4, d: 4, ...boden, keyZ: .011, say: undefined },
      { t: 'wandseil', x: 0, z: .05, w: W, d: .2, y: 1.15, ph: 1, ...wand, keyZ: .06 },
      spr('kiste', 2.7, 1.2, { v: 2, x: 1.9, w: 1.7, d: .5 }), ...enden,
    ],
    lights: [[8, .5, 6.4, 0xd8e4ec, 1.5, 13, 'tag', 1], [8, .5, 6.6, 0xff9a60, .9, 11, 'abend', 1]],
  });
  G.ROOMS.st_gang2 = gang(2, {
    deco: [{ s: 'ausgang', v: 2, at: 13.4, y: 4.75, say: '„Ausgang“, mit Kreide. Es gibt zwei Pfeile.' }, { s: 'hundertzwoelf', at: 23.2, y: 5.05 }],
    doors: weiter('st_gang3', 'st_gang', ost),
    obj: [
      { t: 'gangspuren', v: 1, x: 0, z: 1.7, w: W, d: 4, ...boden, keyZ: .011 }, { t: 'gangspuren', v: 2, x: 0, z: 5.7, w: W, d: .7, ...boden, keyZ: .012 }, { t: 'ringrand', x: 11.4, z: 5.8, w: 1.4, d: .5, ...boden, keyZ: .013, prio: -.5, say: 'Eine einzelne Spur, abseits von den Stiefeln. Sie stellen Ihren Fuß daneben. Er ist gleich lang.' },
      { t: 'wandseil', x: 0, z: .05, w: W, d: .2, y: 1.15, ph: 1, ...wand, keyZ: .06 },
      ...[1, 2].map(k => spr('theodolit', 8, 2.7, { v: k, x: 7.5, w: 1, d: .5, show: k > 1 ? nacht : tag, if: k > 1 ? nacht : tag, steps: k > 1 ? [{ view: 'rohrn' }, ...satz('Sie sehen durch das Fernrohr. Dann sehen Sie daran vorbei. Auf dieser Seite ist der Gang leer.')] : [{ view: 'rohr' }, ...satz('Ein Theodolit. Weit hinten im Gang steht jemand und hat Ihnen den Rücken zugewandt.')] })),
      ...enden,
    ],
  });
  G.ROOMS.st_gang3 = gang(3, {
    deco: [{ s: 'ausgang', v: 3, at: 7, y: 4.1, say: '„Ausgang“, immer wieder, mit Pfeilen nach allen Seiten. Das letzte Wort hört nach drei Buchstaben auf.' }, { s: 'hundertzwoelf', at: 23.2, y: 5.05 }],
    doors: [...weiter('st_ring', 'st_gang2', ost), { rect: [15.6, 2, .8, .75], to: 'k_tief', spawn: [9, 4.95, 0], if: nacht }],
    obj: [
      { t: 'gangspuren', v: 1, x: 0, z: 2.7, w: W, d: 3, ...boden, keyZ: .011 }, { t: 'gangspuren', v: 2, x: 0, z: 5.7, w: W, d: .7, ...boden, keyZ: .012 },
      { t: 'wandseil', x: 0, z: .05, w: 12.3, d: .2, y: 1.15, ph: 1, ...wand, keyZ: .06 }, { t: 'wandseil', x: 19.7, z: .05, w: 6.3, d: .2, y: 1.15, ph: 1, ...wand, keyZ: .06 },
      ...[0, 1].map(k => ({ t: 'gangturm', offen: k, x: 12.2, z: 0, w: 7.6, d: 2.1, H, keyZ: 1.9, noShade: true, shadow: false, show: k ? nacht : tag, if: k ? nacht : tag, prio: -.2, sol: k ? [] : [[12.6, 0, 6.8, .9], [13.2, .9, 5.6, .6], [14.2, 1.5, 3.6, .5]], say: k ? 'In der Mauer ist eine Öffnung. Bei Tag ist hier keine.' : 'Eine gewölbte Mauer drückt in den Gang. Es ist derselbe Stein wie beim Turm im Schloss, mit denselben Kreuzen aus Kreide.' })),
      ...enden,
    ],
  });

  /* ---------- Unter dem Einbruch ---------- */
  const { CX, CZ, RX, RZ, LX, LZ } = G.RING, RH = 8.5, sperre = [];
  for (let q = -LZ - 1.1; q < LZ + 1.1; q += .35) { const u = (q + .17) / (LZ + 1.1), h = Math.sqrt(Math.max(0, 1 - u * u)) * (LX + 1.6); if (h > .2) sperre.push([r1(CX - h), r1(CZ + q), r1(h * 2), .36]); }
  const SP = Array.from({ length: 14 }, (_, k) => { const a = (k + .5) / 14 * Math.PI * 2 + Math.PI / 2, x = r1(CX + Math.cos(a) * (RX + .45)), zz = r1(CZ + Math.sin(a) * (RZ + .35)); return [x, zz, Math.max(1, Math.min(5, Math.round(Math.cos(a) * 2) + 3))]; });
  const LAMPEN = Array.from({ length: 9 }, (_, k) => { const a = Math.PI * (1.02 + k * .12); return [r1(CX + Math.cos(a) * (LX + 1.05)), r1(CZ + Math.sin(a) * (LZ + .75))]; });
  G.ROOMS.st_ring = unten({
    name: 'Unter dem Einbruch', W: 24, D: 15, H: RH, floor: 'ringstufen', paper: 'ringwand', puls: [CX, CZ, 26], amb2: { hell: [86, 88, 108], abend: [80, 66, 86], nacht: [40, 43, 72] },
    deco: [{ s: 'jagdstein', at: 4.2, y: 2.1, steps: [{ view: 'jagdstein' }, ...satz('Fünf Zeilen, vier Jahreszahlen. Links sind es immer vierzehn Striche. Die rechte Hälfte ist leer.')] }],
    doors: [{ rect: [0, 6, .6, 3.4], to: 'st_gang3', spawn: [W - 1.2, 3.8, 3] }],
    solids: sperre,
    obj: [
      { t: 'oelspiegel', x: CX - LX, z: CZ - LZ, w: LX * 2, d: LZ * 2, ...boden, keyZ: .01 },
      { t: 'bohrseil', x: CX - 4.3, z: 0, w: 8.6, d: CZ + .1, H: RH, ...wand, keyZ: CZ },
      { t: 'ringrand', x: CX - 1.6, z: CZ + LZ + 1, w: 3.2, d: .4, ...boden, keyZ: .02, prio: .6, steps: S => nacht(S) ? [{ view: 'oeln' }, ...satz('Sie sehen sich um. Am Rand stehen nur die Lampen.')] : [{ view: 'oel' }, ...satz('Im Öl spiegeln sich neun Lampen. Am Rand steht keine.')] },
      ...SP.map(([x, zz, v], k) => spr('spiess', x, zz, { v, x: x - .2, w: .4, d: .3, sol: [[x - .2, zz, .4, .26]], ...(k % 3 === 0 || k === 13 ? { say: 'Vierzehn Spieße, in den Stein gesteckt. Die Spitzen zeigen nicht zum Loch. Sie zeigen nach außen.' } : {}) })),
      ...LAMPEN.map(([x, zz]) => ({ t: 'bodenlampe', x: x - .33, z: zz - .2, w: .66, d: .3, show: S => nacht(S) && !G.ruhig(S), solid: false, sol: [], shadow: false })),
      { t: 'jagdnetz', x: 17.4, z: 0, w: 5.6, d: .5, noShade: true, say: 'Ein Netz aus Seilen, dick wie ein Handgelenk. In der Mitte ist es zerrissen.' },
      spr('kiste', 2.9, 12.4, { v: 2, x: 2.05, w: 1.7, d: .6 }), spr('schutt', 20.6, 13.4, { v: 11, x: 19.6, w: 2, d: .4 }), spr('schutt', 8.4, .9, { v: 5, x: 7.4, w: 2, d: .4 }),
      rand('w', 2.6, 24, RH, 15),
    ],
    seats: [{ id: 'tychakiste', x: 2.9, z: 12.2, dir: 2, keyOff: .5, reach: .5, stand: [4.15, 12.4], standDir: 3, onSit: warten('Der Spiegel ist gestiegen und wieder gesunken. Nach einer Stunde atmen Sie im selben Takt.', 'Das Licht von oben ist rot geworden.', 'Von oben kommt kein Licht mehr. Um das Loch stehen Lampen.', 'Von oben kommt wieder Licht. Die Lampen sind fort.') }],
    lights: [[CX, 1.2, CZ, 0xd6e2ec, 1.7, 15, 'tag', 1], [CX, 7, 1.5, 0xd6e2ec, 1, 9, 'tag', 1], [CX, 1.2, CZ, 0xf0a080, .8, 13, 'abend', 1]],
  });
})();
