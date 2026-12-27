'use strict';
/* Die Kapelle im Schlosshof. Noch ohne Handlung. Alles darin ist auf die Tür ausgerichtet; nachts führt sie dorthin zurück, woher sie stammt. */
(() => {
  const { spr, warten } = G.VAL, I = '', nacht = S => S.time === 'nacht', abend = S => S.time === 'abend', satz = (...s) => s.map(q => [I, q]);
  const RUECK = 'Die Bänke stehen mit dem Rücken zum Altar. Von hier sieht man nur die Tür.', bank = (x, z, o = {}) => ({ t: 'kirchenbank', x, z, w: 4, d: .6, ...o });
  G.ROOMS.h_kapelle = { barhaupt: true,
    name: 'Schlosskapelle', valley: 'schloss', zu: 'Dazu müssten Sie erst hinaus.', amb: 'in', W: 16, D: 11, H: 7.5, floor: 'kapellenboden', paper: 'kapelle', cap: '#6e5a50', doorWood: '#54321f', puls: [14, 3, 14], pulsNachts: true,
    win: [{ wall: 'n', at: 2.35, s: 'bogen', y: 4.3, say: null }, { wall: 'n', at: 13.65, s: 'bogen', y: 4.3, say: null }],
    deco: [{ s: 'kreuzfleck', at: 4.35, y: 3.9 }, { s: 'liedertafel', at: 11.85, y: 3.7, say: 'Die Liedertafel. Es ist nur eine Nummer aufgesteckt.' }],
    doors: [{ wall: 's', at: 8, stein: true, to: 'schloss', spawn: [48.3, 14.4, 0], nachts: { to: 'k_tief', spawn: [9, 4.95, 0] } }],
    obj: [
      { t: 'hochaltar', x: 5.4, z: 0, w: 5.2, d: 1.6, H: 6.9, noShade: true, shadow: false, steps: S => [{ view: nacht(S) ? 'stiftern' : 'stifter' }, ...satz('Die beiden Engel über dem Altarbild halten sich die Ohren zu.')] },
      { t: 'opferlichter', x: 3.4, z: .8, w: 1.9, d: .5, steps: S => satz(abend(S) ? 'Unter dem hellen Fleck an der Wand brennen Kerzen.' : 'Kerzenstummel, unter dem hellen Fleck an der Wand. Das Wachs hat Zapfen bis zum Boden.') },
      { t: 'ampel', x: 10.45, z: 2.1, w: 1, d: .3, y: 2.6, solid: false, noShade: true, shadow: false, say: 'Das ewige Licht ist aus. Im Glas steht schwarzes Öl.' },
      { t: 'beichtstuhl', x: .4, z: 3.2, w: 3, d: .7, say: 'Ein Beichtstuhl. Die mittlere Tür ist mit Brettern vernagelt.' },
      { t: 'positiv', x: 12, z: 3, w: 3.75, d: .8, steps: S => satz(nacht(S) ? 'Der Blasebalg hebt und senkt sich. Niemand tritt ihn.' : 'Eine kleine Orgel. Der Blasebalg ist oft geflickt worden.') },
      { t: 'gruftplatte', x: 6.8, z: 4.4, w: 2.4, d: 2.5, low: true, solid: false, shadow: false, noShade: true, keyZ: .01, view: 'gruft' },
      ...[5.2, 7, 8.8].map((z, k) => [bank(1.6, z, k === 1 ? { say: RUECK } : {}), bank(10.4, z, k === 1 ? { say: RUECK } : {})]).flat(),
      spr('fahne', .35, 9.9, { v: 1, w: .7, d: .3 }), spr('fahne', 14.95, 9.9, { v: 2, w: .7, d: .3 }), spr('weihbecken', 9.8, 9.9, { w: .9, d: .4, say: 'Das Weihwasserbecken ist trocken. Auf dem Grund liegt Salz.' }),
    ],
    seats: [{ id: 'kirchenbank', x: 3.6, z: 5.55, dir: 0, keyOff: .3, reach: .4, stand: [3.6, 6.3], standDir: 0, onSit: warten('Eine Stunde lang haben Sie auf die Tür gesehen.', 'Unter dem hellen Fleck an der Wand hat jemand Kerzen angezündet. Auf der anderen Bank sitzt eine Magd.', 'Die Kerzen an der Wand sind aus. Jetzt brennen die auf dem Altar.', 'Es ist hell. Der Altar ist dunkel.') }],
    lights: [[4.35, 1.1, 1.2, 0xffb060, .8, 6, 'abend']],
    npc: [{ id: 'magd', key: 'beterin', x: 12.4, z: 5.55, dir: 0, sit: true, keyOff: .3, if: abend }],
  };
})();
