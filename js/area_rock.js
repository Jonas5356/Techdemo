'use strict';
/* Die Klause: drei Felsstufen, ein Kreuzweg mit vierzehn Stationen, oben die Zelle des Einsiedlers. Die Zelle ist bei Tag und am Abend offen.
   Nachts brennen auf dem Weg Kerzen, und es sind fünfzehn Stationen. */
(() => {
  const { spr, deko, rows, warten } = G.VAL, I = '', ME = 'me', OS = 'ostrowski', IO = 'ioann', nacht = S => S.time === 'nacht', tag = S => S.time !== 'nacht', abend = S => S.time === 'abend', arbeit = S => tag(S) && !abend(S), { hash } = G.noise, L = (p, x) => G.kante(p, x);
  // Kanten der Felswände; die Treppen liegen in den Lücken
  const A1 = [[-3, 8.8], [6, 9.4], [12, 9.9], [22, 9.6], [30, 9.3], [35, 9.8], [40, 9.5], [51, 10.4]];
  const T1 = [[-3, 21.8], [5, 22.6], [9, 23.2], [13, 23.2], [18, 24.2], [26, 23.4], [34, 22.4], [40, 23.4], [51, 22.6]], B1 = [[-3, 27], [6, 27.8], [13, 28], [20, 29.6], [28, 28.4], [36, 27.4], [43, 28.6], [51, 27.6]];
  const T2 = [[-3, 39.6], [8, 38.8], [18, 40], [26, 39.2], [33, 38.8], [37, 38.8], [43, 39.8], [51, 39]], B2 = [[-3, 45.2], [8, 44], [18, 45.4], [27, 44.6], [33, 44], [37, 44], [44, 45.4], [51, 44.6]];
  const TR1 = [9.6, 12.4], TR2 = [33.6, 36.4];
  const wand = (z, d, top, bot, seed, luecke, o) => ({ t: 'cliff', x: -3, z, w: 54, d, seed, top, bot, keyZ: z, low: true, noGrass: true, shadow: false, ...o,
    sol: Array.from({ length: 96 }, (_, k) => k / 2).filter(x => !luecke || x + .5 <= luecke[0] || x >= luecke[1]).map(x => { const a = top ? L(top, x + .25) + .1 : 0, b = L(bot, x + .25) - .1; return [x, a, .5, b - a]; }) });
  const treppe = ([a, b], z, d, say) => ({ t: 'rockStairs', x: a, z, w: b - a, d, low: true, noGrass: true, shadow: false, solid: false, sol: [], ...(say ? { say } : {}) });

  const ST = [[27.6, 50.4], [31, 48.4], [37.4, 46.8], [37.6, 37.6], [31.6, 35.4], [26.2, 33], [20.8, 32], [16, 31.4], [13.6, 29.4], [13.8, 21.4], [17.2, 18.4], [21.8, 16.6], [26.8, 15], [31.2, 13.4], [34, 11.8]];
  const TEXT = { 1: 'Die erste Station eines Kreuzwegs. Einen Heiland sehen Sie darauf nicht.', 14: 'Die letzte Station.', 15: 'Das Holz ist frisch.' };
  const stationen = ST.map(([x, z], k) => ({ t: 'kreuzbild', n: k + 1, x: x - .6, z: z - .2, w: 1.25, d: .3, sol: [[x - .25, z - .2, .5, .3, ...(k === 14 ? [nacht] : [])]], ...(k === 14 ? { show: nacht, if: nacht } : {}), steps: [{ view: 'kreuz' + (k + 1) }, ...(TEXT[k + 1] ? [[I, TEXT[k + 1]]] : [])] }));

  // Bewuchs: unten Fichten, in der Mitte Lärchen, oben nur noch Latschen und Steine
  const WEG = [[-1, 51.6], [8, 52.4], [18, 52], [26, 52.2], [31, 50], [35, 46], [35, 38], [31, 36.6], [24, 34.2], [16, 33], [11, 29.6], [11, 22], [15, 19.4], [22, 17.6], [30, 14.6], [36, 11.8]], OST = [[26, 52.2], [36, 52.6], [49, 51.4]];
  const nah = (x, z, pts) => { let m = 99; for (let k = 1; k < pts.length; k++) { const [a, b] = pts[k - 1], [c, d] = pts[k], u = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); m = Math.min(m, Math.hypot(x - a - u * (c - a), z - b - u * (d - b))); } return m; };
  const wuchs = []; for (let j = 0; j < 30; j++) for (let i = 0; i < 30; i++) {
    const h = hash(i, j, 301), k = hash(i, j, 302), q = hash(i, j, 303), x = -2.4 + i * 1.8 + (j % 2) * .9 + (h - .5) * .9, z = 24 + j * 1.35 + (k - .5) * .7, n = Math.min(nah(x, z, WEG), nah(x, z, OST)); if (ST.some(([a, b]) => Math.hypot(a - x, b - z) < 1.6 || (Math.abs(a - x) < 1.7 && z > b && z < b + 4.6))) continue;
    const vorn = Math.min(nah(x, z - 2, WEG), nah(x, z - 3.4, WEG), nah(x, z - 2, OST), nah(x, z - 3.4, OST)), hoch = vorn > 1.3 && !(Math.abs(x - 35) < 3.4 && z > 44 && z < 51) && !(Math.abs(x - 11) < 3 && z > 28 && z < 34); // nichts Hohes vor Weg, Treppen und Stationen
    if (z > L(B2, x) + 1) { if (n < 1.9 || !hoch) continue; const rand = x < 5 || x > 43; if (z > 56.4 || rand || q < .26) wuchs.push(spr(q > .22 && q < .3 ? 'larch' : 'fir', x, z, { v: 1 + (k * 5 | 0), x: x - .5, w: 1, d: .5 })); }
    else if (z > L(B1, x) + 1 && z < L(T2, x) - .5) { if (n < 1.9 || (x > 15.6 && x < 20.4 && z > 36) || (x > 23.4 && x < 29 && z < 31.4)) continue; if (q < .26 && hoch) wuchs.push(spr('larch', x, z, { v: 1 + (k * 7 | 0), x: x - .45, w: .9, d: .4 })); else if (q > .3 && q < .46) wuchs.push(spr('latsche', x, z, { v: 1 + (k * 6 | 0), x: x - 1, w: 2, d: .5 })); else if (q > .5 && q < .57) wuchs.push(spr('boulder', x, z, { v: 1 + (k * 8 | 0), x: x - .8, w: 1.6, d: .6 })); }
  }

  G.ROOMS.klause = {
    name: 'Die Klause', valley: 'klause', W: 48, D: 62, ext: true, compose: true, leaves: 14, top: 96, margin: 60, bottom: 40, play: [-3, -3, 51, 64], amb: 'tal',
    map: rows(62, 48, 't'), mapPad: {},
    strokes: [{ ch: 'n', poly: [[-4, 56.6], [20, 57.4], [34, 57.2], [52, 56], [52, 67], [-4, 67]], rag: 16 }, { ch: 'n', poly: [[-4, 45], [5, 46], [4, 58], [-4, 58]], rag: 16 }, { ch: 'n', poly: [[44, 45], [52, 45], [52, 58], [43, 58]], rag: 16 }, { ch: 'g', poly: [[10, 47], [24, 47.6], [30, 48], [40, 48], [41, 52], [24, 56.4], [9, 56]], rag: 16 },
      { ch: 't', poly: [[-4, 27], [52, 27], [52, 41], [-4, 41]], rag: 10 }, { ch: 'i', poly: [[18, 28.6], [30, 28], [43, 28], [45, 30.6], [36, 32.4], [27, 31.4], [20, 31]], rag: 16 }, { ch: 'd', poly: [[14, 34], [24, 35], [30, 37], [28, 39.6], [16, 39.6], [12, 37]], rag: 18 }, { ch: 'd', poly: [[0, 28.6], [8, 29], [7, 33], [1, 34]], rag: 16 }, { ch: 'd', poly: [[39, 33], [46, 32], [47, 36], [41, 36.4]], rag: 16 }, { ch: 'i', poly: [[27, 44], [34, 43], [41, 44], [42, 46.6], [36, 48], [29, 47]], rag: 16 },
      { ch: 't', poly: [[-4, 7], [52, 7], [52, 25], [-4, 25]], rag: 10 }, { ch: 'd', poly: [[19, 14], [28, 16.6], [34, 15.6], [40, 18], [33, 19.6], [31, 22], [22, 22.6], [18, 19.6]], rag: 18 }, { ch: 'd', poly: [[-4, 12], [3.4, 13], [4, 17], [-4, 19]], rag: 16 }, { ch: 'l', poly: [[20, 9], [40, 9], [41, 12.6], [36, 14.8], [29, 13.4], [21, 12.6]], rag: 14 }, { ch: 'i', poly: [[0, 8], [20, 8.6], [20, 11.6], [10, 12.4], [0, 11.8]], rag: 14 }, { ch: 'l', poly: [[34, 19.8], [45, 19], [46, 23], [36, 23]], rag: 14 },
      { ch: 'e', pts: [[-4, 51.4], ...WEG.slice(1, 5), [35, 47.4], [35, 43]], w: 1.7 }, { ch: 'e', pts: OST.concat([[53, 51.2]]), w: 1.6 }, { ch: 'e', pts: [[35, 40], ...WEG.slice(6, 11), [11, 27]], w: 1.5 }, { ch: 'e', pts: [[11, 24], ...WEG.slice(11)], w: 1.4 }, { ch: 'e', pts: [[16, 18.8], [17.4, 14.8], [17.6, 11.6]], w: 1.4 },
      { ch: 'k', box: [5, 14.6, 6, 3.6], rag: 8 },
      { ch: 'w', pts: [[43.4, 12.2], [44.6, 13.6], [46.4, 14.6], [53, 15.6]], w: .8, back: [.44, .5] }],
    arrive: { lager: [1.4, 51.8, 2], felder: [46.6, 51.6, 3], any: [1.4, 51.8, 2] },
    doors: [{ rect: [0, 50.3, .5, 3], map: true }, { rect: [47.5, 50, .5, 3], map: true }, { rect: [17.15, 10.3, 1, .4], to: 'zelle', spawn: [5, 5.4, 1], if: tag, no: [[I, 'Der Balken liegt vor der Tür. Er liegt außen.'], [I, 'Drinnen brennt eine Kerze. Jemand betet.']] }],
    obj: [
      wand(-5, 16, null, A1, 3, null, { flat: true, deep: true, alt: [[33, 6.4, 7.4, 3], [2, 7, 4, 2.4]] }), wand(21, 9.4, T1, B1, 5, TR1, { alt: [[25, 27, 4.6, 2.2]] }), wand(38, 8.4, T2, B2, 8, TR2, {}),
      treppe(TR1, 22.7, 5.6, 'Eine Treppe, in den Fels gehauen. Die Stufen sind in der Mitte ausgetreten.'), treppe(TR2, 38.4, 6),
      ...wuchs, ...stationen,
      // oben: Zelle, Zeichnung, Spalt, Quelle
      { t: 'zelle', x: 13.6, z: 9.2, w: 6.6, d: 1.6, sol: [[13.6, 9.2, 3.5, 1.6], [18.2, 9.2, 2, 1.6], [17.1, 9.2, 1.1, .8]], noShade: true, noGrass: true, steps: S => nacht(S) ? [[I, 'Die Zelle. Der Balken liegt vor der Tür. Er liegt außen.'], [I, 'Durch das Fenster fällt Kerzenlicht.']] : [[I, 'Eine Zelle, an den Fels gebaut. Das Dach stößt hinten an den Stein.'], [I, 'Am Türrahmen sitzen zwei eiserne Haken für einen Balken. Sie sitzen außen.']] },
      spr('balken', 18.05, 10.84, { v: 1, y: .62, solid: false, show: nacht, noGrass: true, shadow: false }), spr('balken', 20.6, 10.9, { v: 2, solid: false, show: tag, noGrass: true, shadow: false }),
      { t: 'ringe', x: 23.4, z: 3.7, w: 7.6, d: 5.2, low: true, noGrass: true, shadow: false, solid: false, sol: [] }, spr('leiter', 30.6, 9.9, { x: 30, w: 1, d: .3, noGrass: true }), spr('kalk', 24.2, 10.4, { x: 23.8, w: .8, d: .3, noGrass: true, steps: S => [[I, 'Ein Eimer mit frischem Kalk. Ring um Ring ist auf den Fels gezeichnet, um einen runden Stein.'], [I, 'Unter den frischen Strichen liegen ältere. Auf den ältesten wachsen Flechten.']] }),
      { t: 'spalt', x: 35, z: 4, w: 2.8, d: 5.9, low: true, noGrass: true, shadow: false, sol: [[35, 9, 2.8, .9]], steps: S => [[I, 'Ein Spalt im Fels, bis auf Brusthöhe zugemauert. Der Dunst zieht hinein, nicht heraus.'], [I, 'Der Mörtel quillt aus den Fugen. Aufgetragen wurde er von der anderen Seite.']] },
      { t: 'quelle', x: 42, z: 5, w: 2.4, d: 7, low: true, noGrass: true, shadow: false, sol: [[42, 10, 2.4, 1.7]], steps: S => nacht(S) ? [[I, 'Die Quelle. Das Wasser läuft den Fels hinauf.']] : [[I, 'Eine Quelle. Das Wasser läuft über den Fels in ein Becken und ist eiskalt.']] },
      // Garten, Glocke, Gräber
      { t: 'wattle', x: 4.8, z: 18.4, w: 6.2, d: .2 }, ...[0, 1, 2].flatMap(r => [0, 1, 2, 3, 4].map(c => deko('cabbage', 5.7 + c * 1.1, 15.4 + r * 1.05, 1 + r * 5 + c, { noGrass: true }))),
      spr('woodpile', 11.8, 11.4, { x: 10.8, w: 2, d: .4 }), spr('barrel', 21, 11, { x: 20.8, w: .6, d: .4 }),
      spr('muffled', 23.4, 20.2, { x: 22.6, w: 1.7, d: .4, say: 'Eine Glocke. Jemand hat sie in Tuch gewickelt und das Tuch dreimal verschnürt.' }),
      ...[0, 1, 2, 3, 4].map(k => spr('namenskreuz', 36.6 + k * 1.75, 20.8 + (k % 2) * .25, { v: k + 1, x: 36.2 + k * 1.75, w: .8, d: .3, ...(k === 2 ? { say: 'Fünf Gräber, vom ältesten zum jüngsten. In jedes Kreuz ist derselbe Name geschnitten.' } : {}) })),
      { t: 'steinbank', x: 28.2, z: 18.6, w: 2.4, d: .4, noGrass: true },
      // Mitte und unten
      spr('quader', 27, 30.4, { x: 26.2, w: 1.7, d: .5, say: 'Ein behauener Block, vor der Felswand. In der Wand sitzen solche Blöcke, wo der Fels abgeplatzt ist.' }),
      { t: 'korb', x: 17.4, z: 39.6, w: 1.4, d: 6.8, noGrass: true, shadow: false, sol: [[17.5, 45.6, 1.2, .8]], say: 'Ein Korb an einem Seil. Zwei Brote liegen darin, beide hart wie Stein. Niemand hat ihn hinaufgezogen.' },
      ...[[3.6, 12.4, 6], [32.6, 20.8, 3], [45.4, 18.4, 9], [2, 20.4, 2], [21.4, 21.9, 5], [24, 48, 7], [41.4, 48.6, 4]].map(([x, z, v]) => spr('boulder', x, z, { v, x: x - .8, w: 1.6, d: .6 })), ...[[8, 20.6], [28, 21.4], [40.4, 16.2], [1.6, 15.6], [18.6, 21.6], [46, 21]].map(([x, z], k) => spr('latsche', x, z, { v: 2 + k, x: x - 1, w: 2, d: .5 })),
      ...[[7, 49.6], [14, 54.6], [40.4, 54.6], [21, 49.6], [30, 54.8]].map(([x, z], k) => deko(k % 2 ? 'rock' : 'shrub', x, z, 1 + k)),
    ],
    seats: [{ id: 'bank_klause', x: 29.4, z: 18.75, dir: 0, keyOff: .3, stand: [29.4, 19.4], standDir: 0, onSit: warten('Der Mann in der Kutte hat sich nicht umgedreht.', 'Der Mann in der Kutte steht jetzt vor dem Spalt, das Gesicht dicht am Stein.', 'Den ganzen Weg herauf brennen Kerzen. Sie haben niemanden gehen sehen.', 'Die Kerzen sind aus. Der Balken lehnt wieder an der Wand der Zelle.') }],
    npc: [{ id: 'ioann', key: 'i1', x: 27.4, z: 10.2, dir: 1, if: arbeit }, { id: 'ioann', key: 'i2', x: 36.4, z: 11, dir: 1, if: abend }],
  };

  /* ---------- Die Zelle von innen ---------- */
  G.ROOMS.zelle = G.HAUS.haus({
    name: 'Zelle des Einsiedlers', valley: 'klause', W: 10, D: 6.5, H: 4.5, floor: 'dielen', paper: 'zellenwand', amb: 'fire', amb2: { hell: [140, 128, 132], abend: [104, 84, 92], nacht: [54, 48, 72] },
    onEnter: [[I, 'Die Tür ist nicht abgesperrt. Drinnen riecht es nach Kalk und Rauch.']],
    deco: [{ s: 'ikonenecke', at: 2.5, y: 3.1, steps: [[I, 'Zwei Ikonen unter einem bestickten Tuch. Das Tuch ist alt und sehr sauber.']] }],
    doors: [{ wall: 's', at: 5, to: 'klause', spawn: [17.65, 11.4, 0] }],
    obj: [
      { t: 'pritsche', x: .4, z: .3, w: 1.1, d: 1.9, v: 1, say: 'Ein Strohsack und eine graue Militärdecke, so glatt gezogen, dass sich ein Feldwebel darüber freuen würde.' },
      { t: 'striche', x: 3.9, z: 0, w: 3.4, d: .3, solid: false, shadow: false, noShade: true, steps: [[I, 'Die Rückwand ist der bloße Fels. Jemand hat Striche hineingekratzt, immer sieben nebeneinander.'], [I, 'Die obersten sind schon wieder dunkel geworden, die untersten sind neu.']], comp: { ioann: [[ME, 'Zählen Sie die Tage?'], [IO, 'Die Wochen. Seit ich wieder hier bin.']], ostrowski: [[OS, 'Er zählt. Das tun alle, die zu lange allein sind.']] } },
      { t: 'lehmofen', x: 7.5, z: 0, w: 2.4, d: 1.2, H: 3, farbe: '#6a5a4c', decke: '#5a5a5a', noShade: true },
      { t: 'table', x: 3.7, z: 2.5, w: 2.4, d: .9, wood: '#8a6844', steps: [[I, 'Auf dem Tisch steht nur eine Kerze. In der Lade liegt ein Blatt voller Zahlen, untereinander, mit Datum.'], [I, 'Neben jeder Zahl steht „Schritte“. Die Zahlen werden größer.']], comp: { ostrowski: [[OS, 'Lassen Sie das liegen, Herr Hollerer. Man geht nicht in fremde Papiere.']] } },
      { t: 'stubenlicht', x: 5.2, z: 3.1, y: .95, keyZ: 3.45, shadow: false },
      { t: 'trunk', x: .5, z: 4.6, w: 1.9, d: .8, steps: [[I, 'Eine Feldkiste mit eisernem Schloss. Auf dem Deckel steht mit Schablone: „Feldkaplan J. Bodnar, Inf.-Reg. Nr. 9“.'], [I, 'Sie ist nicht abgesperrt. Eine Stola, ein kleiner Kelch, zwei Medaillen in einem Taschentuch.']], comp: { ioann: [[ME, 'Wofür sind die Medaillen?'], [IO, 'Für Königgrätz. Ich habe dort drei Tage lang nur Hände gehalten.']], ostrowski: [[ME, 'Er war beim Heer.'], [OS, 'Das wusste ich nicht.'], [I, 'Es ist das erste Mal, dass Sie ihm das glauben.']] } },
      spr('hocker', 6.9, 3.1, { w: .7, d: .4, sol: [[6.6, 2.95, .6, .3]] }), spr('kalk', 7.4, 4.9, { x: 7, w: .8, d: .3, say: 'Ein Eimer Kalk, frisch angerührt. Der Pinsel steht im Wasser.' }), spr('logBasket', 9.2, 2, { w: .8, d: .4 }), spr('sack', 9.2, 5.6, { w: .7, d: .5 }),
    ],
    seats: [{ id: 'zellenhocker', x: 6.9, z: 3.0, dir: 3, keyOff: .2, reach: .4, stand: [6.9, 3.9], standDir: 0, onSit: [[I, 'Der Hocker wackelt nicht. Von hier sieht man durch die offene Tür bis hinunter zu den Feldern.']] }],
    lights: [[5, 1.6, 6.2, 0xe8dcc0, .9, 7, 'tag', 1], [5.2, 1.5, 3.4, 0xffb060, .7, 4, 'abend']],
  });
})();
