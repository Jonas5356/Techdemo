'use strict';
/* Die Holzkirche von Hlyboke: Kirchenschiff und Altarraum. Noch ohne Handlung.
   Bei Tag sperrt der Kantor auf, abends ist offen. Wer die Nacht über bleibt, steht selbst hinter der Tür. */
(() => {
  const { spr, warten } = G.VAL, I = '', MY = 'mychajlo', nacht = S => S.time === 'nacht', abend = S => S.time === 'abend', hell = S => !nacht(S), tag = S => hell(S) && !abend(S), satz = (...s) => s.map(q => [I, q]);
  const andacht = S => abend(S) && G.flag('nacht1'), innen = o => ({ valley: 'dorf', zu: 'Der Balken liegt vor der Tür. Draußen ist jemand.', amb: 'in', paper: 'kirchwand', floor: 'kirchbohlen', cap: '#3a281e', doorWood: '#5a3826', ...o });
  const GERICHT = [{ view: 'gericht' }, { view: 'waage' }, ...satz('In der einen Schale steht ein Mann im Hemd. Die andere ist leer. Sie wiegt schwerer.')], FLUESTERER = [{ view: 'fluesterer' }, ...satz('Der Schläfer hat den Mund offen, als würde er antworten.')];
  G.ROOMS.kirche = innen({
    barhaupt: true, name: 'Holzkirche', W: 22, D: 11.5, H: 7.5, amb2: { hell: [146, 130, 132], abend: [104, 78, 84], nacht: [44, 44, 72] },
    deco: [{ s: 'gericht', at: 2.5, y: 3.75, steps: GERICHT }, { s: 'fluesterer', at: 19.5, y: 3.75, steps: FLUESTERER }],
    doors: [{ wall: 's', at: 11, to: 'dorf', spawn: [20.6, 6.95, 0], if: hell, no: 'Draußen steht jemand vor der Tür. Sie halten den Atem an.' }, { rect: [6.9, .62, 1.05, .45], to: 'kirche_altar', spawn: [3, 6.3, 1], if: hell }],
    obj: [
      ...[0, 1].map(k => ({ t: 'bilderwand', nacht: k, x: 5, z: 0, w: 12, d: 1, noShade: true, shadow: false, show: k ? nacht : hell, if: k ? nacht : hell, sol: [[5, 0, 1.86, 1], [7.98, 0, 9.02, 1], [6.86, 0, 1.12, k ? 1 : .5, k ? nacht : hell]], steps: satz(k ? 'Die Ikonen hängen mit dem Gesicht zur Wand. Hinter dem Vorhang in der Mitte brennt Licht. Man hört, wie ein Pinsel ausgewaschen wird.' : 'Eine Wand aus Ikonen. Die Heiligen haben alle dasselbe Gesicht.').concat(k ? [] : [{ note: { id: 'kirche', sec: 'Gebäude', name: 'Kirche von Hlyboke', note: 'Holzkirche, drei Türme. Gehört der Gemeinde, nicht dem Gut. Innen vollständig bemalt, Bilderwand vergoldet. Die großen Tafeln links und rechts sind von anderer Hand.' } }]) })),
      { t: 'kerzensand', x: 1.4, z: .7, w: 2.1, d: .5, steps: GERICHT }, { t: 'kerzensand', x: 18.4, z: .7, w: 2.1, d: .5, steps: FLUESTERER },
      ...[.3, 17.2].map(x => ({ t: 'kniemulden', x, z: 1.9, w: 4.6, d: 1.6, low: true, solid: false, shadow: false, noShade: true, keyZ: .01, if: S => !andacht(S), say: 'Vor dem Bild sind Mulden im Boden, paarweise, von Knien. Vor den Heiligen ist der Boden glatt.' })),
      { t: 'laeufer', x: 10.1, z: 5.6, w: 1.8, d: 3.7, low: true, solid: false, shadow: false, noShade: true, keyZ: .01 },
      { t: 'tetrapod', x: 9.7, z: 3.5, w: 2.6, d: .7, say: 'Eine Ikone zum Küssen. Das Gesicht ist fort, so oft ist sie geküsst worden.' },
      { t: 'kantorpult', x: 14.6, z: 3.4, w: 1.2, d: .5, steps: S => andacht(S) ? G.TALK[MY](S) : satz('Ein Buch, von Hand geschrieben. Auf jeder Seite steht dieselbe Zeile.') },
      { t: 'wandbank', x: .3, z: 6.4, w: 3.6, d: .5 }, { t: 'wandbank', x: 18.1, z: 6.4, w: 3.6, d: .5 },
      spr('kirchenbanner', .6, 4.9, { v: 1, w: .7, d: .3 }), spr('kirchenbanner', 21.4, 4.9, { v: 2, w: .7, d: .3 }),
      { t: 'taufzuber', x: 3, z: 9.3, w: 2, d: .7, say: 'Ein Taufzuber aus Lärchenholz. Er ist trocken und voller Kerzenstumpen.' }, { t: 'trunk', x: 17.6, z: 9.3, w: 1.6, d: .6 },
      { t: 'schwellkratzer', x: 9.6, z: 9.7, w: 2.9, d: 1.6, low: true, solid: false, shadow: false, noShade: true, keyZ: .02, say: 'Kratzer in den Bohlen. Sie laufen auf die Tür zu.' },
      { t: 'tuerbalken', x: 13, z: 10.5, w: .7, d: .4, show: hell, if: hell, say: 'Ein Balken, so lang wie die Tür breit ist. Er wird von innen vorgelegt.' },
    ],
    seats: [{ id: 'wandbank', x: 2.1, z: 6.6, dir: 0, keyOff: .3, reach: .4, stand: [2.1, 7.5], standDir: 0, onSit: warten('Eine Stunde lang ist niemand gekommen. Die Kerzen vor den Bildern sind nicht kürzer geworden.', 'Die Leute sind gekommen, ohne zu grüßen. Keiner sieht zur Bilderwand.', 'Alle sind gegangen. Jemand hat den Balken vor die Tür gelegt. Die Ikonen sind umgedreht.', 'Es ist hell. Die Heiligen sehen wieder in den Raum. Der Balken lehnt an der Wand.') }],
    lights: [[2.5, 1.9, 1, 0xffb060, 1, 7], [19.5, 1.9, 1, 0xffb060, 1, 7], [11, 3.4, 4.4, 0xe6dcc4, .9, 9, 'tag', 1], [15.8, 2.1, 3.7, 0xffb060, .6, 5, 'abend']],
    npc: [{ id: MY, key: 'my_k', x: 15.2, z: 2.9, dir: 0, if: andacht }, { id: 'hryts', key: 'hr_k', x: 18.4, z: 3.1, dir: 1, if: andacht }, { id: 'paraska', key: 'pa_k', x: 20.4, z: 3, dir: 1, if: andacht }, { id: 'kovalj', key: 'kv_k', x: 2.4, z: 3.2, dir: 1, if: andacht }],
  });
  G.ROOMS.kirche_altar = innen({
    barhaupt: true, name: 'Altarraum', W: 15, D: 7.5, H: 6.6, amb2: { hell: [140, 126, 128], abend: [110, 84, 90], nacht: [44, 44, 72] },
    win: [{ wall: 'n', at: 2.4, s: 'kirche', y: 3.9, say: null }, { wall: 'n', at: 12.3, s: 'kirche', y: 3.9, say: null }],
    deco: [{ s: 'studien', at: 7, y: 4.1, steps: [{ view: 'studien' }, ...satz('Sechs Maler, sechs Handschriften. Immer dieselbe Haltung, immer derselbe Schemel.')] }],
    doors: [{ wall: 's', at: 3, to: 'kirche', spawn: [7.42, 1.55, 0] }],
    obj: [
      { t: 'farbaltar', x: 5.3, z: 1, w: 3.6, d: .9, say: 'Der Altar. Darauf stehen Farbtöpfe, Pinsel und Eier. Die Farben sind angerührt.' },
      { t: 'malgestell', x: 8.7, z: 3.9, w: 2.5, d: .5, steps: [{ view: 'staffelbild' }, ...satz('Die Farbe ist noch feucht.')] },
      { t: 'leerbretter', x: .4, z: 1, w: 2.3, d: .6, say: 'Bretter, weiß grundiert. Es sind noch genug.' },
      spr('modellschemel', 12.7, 1.9, { w: 1.5, d: .5 }), { t: 'fussspuren', x: 11.7, z: 2.3, w: 2, d: 1.3, low: true, solid: false, shadow: false, noShade: true, keyZ: .01, say: 'Vor dem Schemel ist das Holz abgenützt, in der Form von zwei Füßen. Sie sind schmal und sehr lang.' },
      { t: 'trunk', x: 12.6, z: 6, w: 1.6, d: .6 }, { t: 'trunk', x: .4, z: 3.4, w: 1.6, d: .6 },
    ],
    seats: [{ id: 'modellschemel', x: 12.7, z: 2.02, dir: 0, keyOff: .3, reach: .4, stand: [14, 2.9], standDir: 3, onSit: satz('Der Schemel ist ausgesessen. Von hier sieht man die Rückseite der Staffelei. Ihre Füße reichen nicht bis zu den Abdrücken.') }],
    lights: [[12.4, 3, 2, 0xe6dcc4, .6, 6, 'tag', 1]],
  });

  /* ---------- Gespräche in der Kirche und der Schlüssel ---------- */
  const TK = G.TALK, uk = os => os ? { lang: 'uk', trs: { ostrowski: os } } : { lang: 'uk' };
  const drin = (id, st) => { const alt = TK[id]; TK[id] = S => S.room === 'kirche' ? st(S) : alt(S); };
  drin('hryts', () => satz('Er dreht sich nicht um. Seine Lippen bewegen sich, und seine Augen sind auf das Bild gerichtet.')); drin('paraska', () => satz('Sie sieht das Bild an, nicht Sie. Dann legt sie den Finger auf die Lippen.')); drin('kovalj', () => satz('Er steht breitbeinig vor dem Bild, als müsste er es aufhalten.'));
  const vorher = TK[MY]; TK[MY] = S => {
    if (S.room === 'kirche') return [[MY, 'Господи помилуй. Господи помилуй. Господи помилуй.', uk('Er betet.')], [I, 'Er blättert nicht um.']];
    if (!G.flag('nacht1') || !G.flag('name:' + MY) || S.companion) return vorher(S);
    if (G.flag('kirche_offen')) return [[MY, 'Тихо. Не будіть його.', uk()], [I, 'Er hält den Finger an die Lippen und zeigt auf die Tür. Sie ist offen.']];
    return [[MY, 'Ви таки прийшли.', uk()], [I, 'Er sieht zum Friedhof, dann zu Ihnen. Er zieht den Schlüssel vom Gürtel.'], { walk: [MY, [[21.2, 7]]], speed: 1.1 }, { face: [MY, 1] }, { do: () => G.au.door() }, [I, 'Das Schloss geht dreimal herum. Er tritt zur Seite. Hinein geht er nicht.'], { set: 'kirche_offen' }];
  };
})();
