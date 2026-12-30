'use strict';
/* Schloss Hlyboke, außen: Ehrenhof, Nebengebäude, verwilderter Park. Noch ohne Handlung.
   Barock ist nur die Schale; der dunkle, fugenlose Stein in Sockel, Turm, Steinkreis und Treppe ist älter. */
(() => {
  const { spr, deko, forest, rows, warten } = G.VAL, day = S => S.time !== 'nacht', I = '';
  const hedge = (x, z, w, d) => ({ t: 'wildHedge', x, z, w, d, castH: 22 }), bal = (x, w) => ({ t: 'balustrade', x, z: 22.1, w, d: .35, noGrass: true });
  // Steinkreis: neun Steine auf einer Ellipse, einer fehlt
  const RING = [36.6, 32.4], ring = Array.from({ length: 10 }, (_, k) => k).filter(k => k !== 7).map(k => { const a = k / 10 * 6.283 - 1.2, x = RING[0] + Math.cos(a) * 5.3, z = RING[1] + Math.sin(a) * 3.5; return spr('monolith', x - .5, z - .2, { v: 1 + k, w: 1, d: .45, noShade: true, castH: 60, ...(k === 1 ? { say: 'Ein Stein, höher als Sie. Er ist glatt wie Glas und kalt, auch auf der Sonnenseite.' } : k === 4 ? { say: 'Die Hecke ist um den Stein herum gepflanzt worden. Der Stein war zuerst da.' } : {}) }); });

  G.ROOMS.schloss = {
    name: 'Schloss Hlyboke', valley: 'schloss', W: 56, D: 40, ext: true, compose: true, leaves: 46, top: 170, margin: 60, bottom: 40, play: [-3, -.6, 59, 42], amb: 'tal',
    map: rows(40, 56, 'g'), mapPad: { n: 'n' },
    strokes: [{ ch: 't', box: [-4, -8, 64, 13], rag: 14 }, { ch: 'n', box: [-4, -9, 64, 10.4], rag: 14 }, { ch: 't', box: [-4, 34, 20, 9], rag: 14 }, { ch: 't', pts: [[60, 26], [53.6, 30.4], [51.6, 36], [49, 46]], w: 11 }, { ch: 'n', pts: [[62, 26.6], [55.4, 31.4], [53.4, 37], [51.4, 46]], w: 10 },
      { ch: 's', box: [13.2, 10.8, 29.8, 11.4], rag: 6 }, { ch: 's', box: [1.6, 14.8, 12.6, 6.6], rag: 10 }, { ch: 's', box: [42, 13.6, 10.6, 6.4], rag: 10 },
      // unter dem Kies kommt ein älteres Pflaster durch: ein Bogen, der sich um den Turm legt, nicht um das Haus
      { ch: 'y', pts: [[14, 13.4], [17.4, 16.6], [21.6, 18.9]], w: 1.5 }, { ch: 'y', pts: [[24, 19.6], [30, 20.6], [35.6, 19.4]], w: 1.4 }, { ch: 'y', pts: [[38.6, 17.8], [41.6, 15.4], [43.4, 12.4]], w: 1.5 },
      ...[[15, 21.2, 1.2], [25.2, 21.6, .8], [41.6, 20.4, 1.6], [13.6, 11.4, 1.4], [33, 21.5, .9], [23.6, 14.4, .7], [36.4, 14.8, .8], [18.4, 18.4, .6]].map(([x, z, w], k) => ({ ch: k % 3 === 2 ? 'd' : 'g', pts: [[x, z], [x + 1.1, z + .2]], w })),
      { ch: 'e', pts: [[-5, 19], [4, 18.8], [14, 18.4]], w: 2.6 }, { ch: 'e', pts: [[42, 17.6], [48, 17.8], [54, 17.2], [61, 16.6]], w: 2 }, { ch: 'e', pts: [[48.6, 18], [48.4, 21], [48.8, 24.2]], w: 1.4 },
      // Der Mittelweg beginnt am Portal und biegt dann ab, zum Steinkreis hin
      { ch: 's', pts: [[28, 21], [28, 25], [28.6, 28], [31, 30.4], [34, 31.8]], w: 2.4, w2: 1.8 }, { ch: 's', pts: [[28.2, 27], [27.6, 31], [28.4, 35], [28.6, 45]], w: 1.7 }, { ch: 's', pts: [[14.6, 25.6], [21, 25.4], [28, 25.4], [35, 25.4], [42, 25.8]], w: 1.4 }, { ch: 'e', pts: [[27.8, 32.4], [23, 32.9], [18.8, 33.2]], w: 1.2 }, { ch: 'e', pts: [[15, 25.6], [12.4, 27.4], [11.9, 30.6]], w: 1.1 },
      { ch: 'e', pts: [[34.2, 32.2], [39, 32.6]], w: 4.6 }, { ch: 'w', pts: [[4.4, 30.6], [7, 31], [9, 32]], w: 4.6, still: true, spiegel: [7.2, 28.9] }],
    tracks: [[[-5, 19], [4, 18.8], [14, 18.4]], [[42, 17.6], [48, 17.8], [54, 17.2], [61, 16.6]]],
    arrive: { dorf: [1.4, 18.9, 2], alm: [54.2, 17.2, 3], minen: [28.5, 38.4, 1], nacht: [28, 12.6, 0], any: [1.4, 18.9, 2] },
    solids: [[0, 0, 56, 7.6], [0, 7.6, 1, 7], [53.4, 7.6, 3, 6.6]],
    doors: [{ rect: [0, 17, .5, 4], map: true }, { rect: [55.5, 15.2, .5, 3.4], map: true }, { rect: [26.8, 39.5, 3.6, .5], map: true }, { rect: [27.5, 9.95, 1, .4], to: 's_halle', spawn: [9, 10.5, 1], if: day, no: 'Das Portal ist verriegelt.' }, { rect: [47.8, 13.05, 1, .4], to: 'h_kapelle', spawn: [8, 9.8, 1] }],
    triggers: [{ id: 'morgen_schloss', if: 'nacht1', idle: 1, steps: [{ do: (S, api) => api.toast('Sie können das Tal jetzt frei erkunden. K öffnet die Karte.') }] }],
    obj: [
      { t: 'palace', x: 14, z: 7.6, w: 28, d: 3, sol: [[14, 7, 12.2, 3.6], [29.8, 7, 12.2, 3.6], [26, 7, 4, 3]], noGrass: true, noShade: true, castH: 60,
        steps: S => S.time === 'nacht' ? [[I, (S.flags.portal === S.day ? 'Das Portal ist angelehnt.' : 'Das Portal ist verriegelt.') + ' Oben brennt in einem der Fenster noch Licht. Es ist eines von den aufgemalten.']]
          : [[I, 'Über dem Portal steht ANNO 1667. Der Türstock darunter ist aus einem anderen Stein, dunkel und fugenlos. Die Tür ist zu niedrig für ihn und zu breit.'], [I, 'Etliche Fenster sind nur aufgemalt. Wo der Putz abgefallen ist, kommt kein Ziegel zum Vorschein.'], { note: G.posten('schloss') }] },
      { t: 'outbuilding', x: 2, z: 11.4, w: 11, d: 3, seed: 3, arches: [2, 4.6, 7.2], open: 4.6, win: [9, 10.1], sag: 4, ivy: .6, noGrass: true, noShade: true, castH: 60, say: 'Die Stallungen. Platz für zwanzig Pferde. In einer Box liegt Stroh.', note: G.posten('hof') },
      { t: 'chapel', x: 45.6, z: 11, w: 5.4, d: 2.6, sol: [[45.6, 11, 1.7, 2.6], [49.3, 11, 1.7, 2.6], [47.3, 11, 2, 1.8]], noGrass: true, noShade: true, castH: 60, say: 'Die Schlosskapelle. Auf dem Helm steht nur noch der Dorn, das Kreuz fehlt. Die Tür ist aus dem dunklen Stein gehauen und wird nach unten schmäler.' },
      { t: 'outbuilding', x: 44.6, z: 21.6, w: 8, d: 2.6, seed: 8, h: 2.7, door: [4], win: [1.2, 2.5, 5.5, 6.8], lit: [1, 2], chimney: 5.6, smoke: 1, c: '#b8a888', noGrass: true, noShade: true, castH: 60, say: 'Das Gesindehaus. Vier Fenster, und in jedem steht ein Topf mit derselben Pflanze.' },
      // Ehrenhof
      { t: 'dryBasin', x: 25, z: 14.8, w: 6, d: 3, sol: [[26, 14.9, 4, 2.8], [25.2, 15.5, 5.6, 1.6]], noGrass: true, castH: 16, say: 'Ein Brunnenbecken, trocken und voller Laub. In der Mitte, wo die Figur stehen müsste, liegt eine Kugel. Sie finden keine Stelle, an der sie nicht rund ist.' },
      spr('coachOld', 6.2, 15.4, { w: 3.6, d: .6, say: 'Eine Reisekutsche mit dem Wappen der Wyszomirskis. Die Polster sind verschimmelt, die Räder frisch geschmiert.' }),
      spr('statue', 17.6, 20.4, { v: 1, w: .9, d: .4, noShade: true, say: 'Eine Gartenfigur. Der Regen hat ihr das Gesicht abgewaschen. Den Falten im Gewand hat er nichts getan.' }), spr('statue', 22, 20.4, { v: 2, w: .9, d: .4, noShade: true }), spr('statue', 33.1, 20.4, { v: 3, w: .9, d: .4, noShade: true }), spr('statue', 37.5, 20.4, { v: 5, w: .9, d: .4, noShade: true, say: 'Die vierte Figur sitzt. Sie ist kleiner als die anderen, und jemand hat ihr einen Sockel gebaut, damit es nicht auffällt.' }),
      spr('sundial2', 40.6, 13.2, { w: .8, d: .4, say: 'Eine Sonnenuhr. Der Zeiger ist aus Messing und neu. Die Platte hat siebzehn Teilstriche.' }),
      spr('bench2', 20, 12.1, { w: 1.9, d: .4 }), spr('woodpile', 51.6, 24.6, { w: 2.2, d: .5 }), spr('trough', 11.6, 15.8, { w: 1.9, d: .4 }), spr('barrel', 43.6, 24, { w: .6, d: .4 }),
      bal(14.2, 5.8), bal(20.6, 5.6), bal(29.8, 5.6), bal(36, 5.8),
      // Park: vier verwilderte Heckengevierte
      hedge(15, 27, 5.6, .8), hedge(15, 30.8, 4.4, .8), hedge(15, 27.8, .8, 3), hedge(21.8, 27, 4.4, .8), hedge(25.4, 27.8, .8, 2.6), hedge(21.8, 30.2, 2.6, .8),
      hedge(31, 27, 4.6, .8), hedge(37, 27, 4.8, .8), hedge(41, 27.8, .8, 2), hedge(42.2, 33.4, .8, 3), hedge(31.2, 36.6, 4.6, .8), hedge(38, 36.8, 4.4, .8), hedge(30.4, 33.6, .8, 3),
      ...[[18.4, 28.9, 1], [23.4, 28.6, 2], [32.6, 28.6, 3], [40, 28.8, 4], [24.6, 36.6, 1], [26, 23.8, 2], [30.2, 23.8, 4], [14.4, 23.9, 3], [41.4, 23.9, 1]].map(([x, z, v]) => spr('wildTopiary', x - .3, z, { v, w: .6, d: .3 })),
      ...ring,
      { t: 'stairsDown', x: 15.6, z: 32.2, w: 3.6, d: 2.6, low: true, noGrass: true, shadow: false, say: 'Eine Treppe in die Erde. Auf dem Plan steht hier „Eiskeller“. Die Stufen sind so hoch, dass Sie klettern müssten. Von unten kommt warme Luft.' },
      spr('statue', 12.9, 33.6, { v: 4, w: .9, d: .4, noShade: true }), spr('statue', 20.2, 35.2, { v: 5, w: .9, d: .4, noShade: true }),
      // Teich
      spr('willow', 1.8, 30, { w: .7, d: .4 }), ...[[2.2, 33.2], [6.2, 28.6], [10.6, 34], [11.2, 31.4], [4.6, 33.8], [8.4, 29.2]].map(([x, z], k) => deko('reeds', x, z, 1 + k)), spr('bench2', 10.9, 28.9, { w: 1.9, d: .4 }),
      // Bäume im Park und am Hofrand
      ...[['beech', 8.6, 25.2, 3], ['beech', 2.6, 24.4, 2], ['parkTree', 6, 37.6, 1], ['beech', 24.6, 39.3, 4], ['beech', 43.2, 39.3, 1], ['birch', 44.6, 30, 2], ['beech', 46.6, 35.4, 5], ['birch', 12.8, 21.9, 1], ['beech', 53.8, 21.6, 2], ['birch', 43.4, 11.8, 3]].map(([s, x, z, v]) => spr(s, x, z, { v, w: .6, d: .4 })),
      ...forest(91, [[49.6, 29.4], [52.4, 28.6], [55, 30], [48.6, 33], [51.4, 32.4], [54.2, 34], [49.4, 37.2], [52.6, 36.6], [55.4, 38.2], [47, 39], [1, 39], [3.6, 39.6], [11, 39], [15.4, 39.4], [.4, 35.6]], { solid: undefined }).map(o => Object.assign(o, { w: .6, d: .4, solid: true })),
      ...[[1.4, 16.2], [13.4, 15.1], [43.2, 16], [52.2, 14.6], [9.4, 22.6], [16.2, 24.2], [38.4, 24], [44, 26.6], [24.4, 34.6], [21.8, 32.2], [33, 39], [40.2, 39.2], [30, 38], [10, 36.8], [53.2, 25.8], [35.2, 29.6]].map(([x, z], k) => deko(k % 5 === 4 ? 'rock' : 'shrub', x, z, 1 + k)),
      // Hang hinter dem Schloss
      ...Array.from({ length: 41 }, (_, k) => deko('fir', -2.4 + k * 1.52 + (k * 7 % 5) * .12, -2.2 - (k * 3 % 4) * .3, 20 + k % 4, { far: true })).filter(o => o.x < 29.5 || o.x > 35.6), ...forest(57, Array.from({ length: 28 }, (_, k) => [-1.8 + k * 2.2 + (k * 5 % 3) * .3, .4 - (k % 3) * .7]).filter(q => q[0] < 29 || q[0] > 35.8), { far: true }),
      deko('crag', 1.8, 6.6, 2, { noGrass: true, castH: 22 }), deko('crag', 7.4, 5.4, 1, { noGrass: true, castH: 22 }), deko('crag', 55, 8, 5, { noGrass: true, castH: 22 }), ...forest(63, [[11.6, 6.6], [4.4, 8.2], [44, 6.4], [52.4, 7.4], [48.4, 5.4], [12.6, 9.4]]),
    ],
    seats: [{ id: 'bank_schloss', x: 20.7, z: 12.3, dir: 0, keyOff: .25, stand: [20.7, 12.9], standDir: 0, onSit: warten('Die Sonnenuhr zeigt etwas anderes an als Ihre Taschenuhr.', 'Hinter wenigen Fenstern geht Licht an. Das Haus hat über fünfzig.', 'Die Lichter sind aus. Bis auf eines.', 'Der Tau hat Ihren Mantel durchnässt. Rund um die Bank ist das Gras trocken.') },
      { id: 'bank_teich', x: 11.6, z: 29.1, dir: 0, keyOff: .25, stand: [11.6, 29.7], standDir: 0, onSit: [[I, 'Im Teich spiegelt sich das Schloss. Im Spiegelbild fehlt der Turm.']] }],
    lights: [[26.2, 1.2, 11, 0xffb050, .6, 2.6, 1], [29.8, 1.2, 11, 0xffb050, .6, 2.6, 1]],
    npc: [{ id: 'magd', x: 23.4, z: 12.9, dir: 0, if: day, wander: [[23.4, 12.9], [16.2, 12.9], [23.4, 12.9], [33.6, 12.9]], slow: .45 }, { id: 'knecht', x: 10.9, z: 15.5, dir: 3, if: day }, { id: 'gaertner', x: 20.2, z: 28.5, dir: 1, if: day, wander: [[20.2, 28.5], [17, 28.5]], slow: .35 }],
  };
})();
