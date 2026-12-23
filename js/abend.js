'use strict';
/* Der Abend: Ostrowski fragt nach dem Tag. Worüber gesprochen wird, hängt davon ab, wo Hollerer war und was er gefunden hat. Die Themen stehen in js/auftrag.js */
(() => {
  const I = '', ME = 'me', OS = 'ostrowski', RO = G.ROOMS, T = G.TALK, F = G.flag, mit = S => S.companion === OS, abend = S => S.time === 'abend' && F('rundgang') && F('nacht1'), offen = S => abend(S) && S.flags.abend !== S.day;
  G.abendOffen = offen;
  // Erster Satz, wenn Hollerer allein unterwegs war: Ostrowski weiß es schon
  const GRUSS = { felder: 'Sie waren auf den Feldern, Herr Hollerer. An Ihren Stiefeln klebt Ackererde.', lager: 'Sie haben Harz am Ärmel, Herr Hollerer. Das geht nicht mehr heraus.', alm: 'Auf der Alm war es windig, höre ich.', klause: 'Zur Klause geht man sonst nur zu Ostern, Herr Hollerer.', minen: 'Sie kommen vom Osthang, Herr Hollerer. Ihre Hände sind schwarz.', dorf: 'Man hat Sie im Dorf gesehen, Herr Hollerer.', oberdorf: 'Sie waren im Oberdorf. Der Weg hinauf ist steil.', pforte: 'Sie waren am Tor, Herr Hollerer. Der Weg nach Turzany ist noch da.', schloss: 'Sie sind heute nicht aus dem Haus gegangen, Herr Hollerer.' };
  const DA = { haus: 'schloss', felder: 'felder', wald: 'lager', alm: 'alm', muehle: 'muehle' };
  const zettel = S => { const r = G.RUNDGANG[S.day - S.flags.rundgang_tag], w = G.wege(S); return !r || G.erledigt(r) || w.orte.includes(DA[r.id]) || w.raeume[DA[r.id]] ? [] : [[OS, `Auf dem Zettel stand für heute: ${r.name}.`], [ME, 'Das kommt noch.']]; };
  // Was gestern offen im Brief gestanden ist, ohne dass Ostrowski es von Hollerer wusste. Höchstens eine Sache am Abend
  const ruege = S => { for (const b of S.briefe) if (b.tag < S.day) for (const t of b.themen) { const q = G.thema(t.id); if (t.offen && q.rueg && !F('os:' + t.id) && !F('rueg:' + t.id)) return [{ set: 'rueg:' + t.id }, ...q.rueg]; } return []; };
  T.abend_frage = S => { const a = G.gespraech(S); return a.length ? [{ ask: [...a.map(t => [t.kurz, [{ set: 'os:' + t.id }, ...G.wort(t, 'os'), { talk: 'abend_frage' }], true]), ['„Gute Nacht.“', [[ME, 'Gute Nacht, Ostrowski.'], [OS, S.flags.abend_n ? 'Gute Nacht, Herr Hollerer.' : 'Lassen Sie nachts das Fenster zu, Herr Hollerer.'], { set: 'abend_n' }], true]] }] : [[OS, 'Dann wünsche ich Ihnen eine ruhige Nacht, Herr Hollerer.']]; };
  T.abend = S => { const w = G.wege(S), n = G.gespraech(S).length, d = w.orte.filter(o => o !== 'schloss').length;
    return [{ do: s => { s.flags.abend = s.day; } }, [OS, mit(S) ? d ? 'Ein langer Tag, Herr Hollerer. Was davon schreiben Sie dem Grafen?' : 'Wir sind heute im Haus geblieben, Herr Hollerer. Was schreiben Sie dem Grafen?' : GRUSS[G.zuletzt(S)]], ...zettel(S), ...ruege(S), ...(n ? [[OS, mit(S) ? 'Ich frage nur, damit Vasyl weiß, wie schwer die Post wird.' : 'Haben Sie gefunden, was Sie suchen?']] : []), { talk: 'abend_frage' }]; };

  // In der Eingangshalle wartet er jeden Abend einmal
  RO.s_halle.npc = [...(RO.s_halle.npc || []), { id: OS, key: 'os_ab', x: 11, z: 6.7, dir: 3, tl: true, if: S => offen(S) }];
  RO.s_halle.triggers = [...(RO.s_halle.triggers || []), { id: 'abend', taeglich: true, if: offen, zone: [0, 3.9, 18, 8], steps: S => mit(S) ? [{ face: [OS, 'me'] }, { face: ['me', OS] }, { talk: 'abend' }] : [{ walk: [OS, 'me', 0], speed: 2 }, { face: [OS, 'me'] }, { face: ['me', OS] }, { talk: 'abend' }, { walk: [OS, [[15, 6.7], [17.2, 6.7]], 0], speed: 1.9 }, { sync: true }] }];
  // Wer den Abend im Zimmer verbringt, zu dem kommt er herauf
  RO.o_gast.npc = [...(RO.o_gast.npc || []), { id: OS, key: 'os_ag', x: 1, z: 5, dir: 2, tl: true, if: S => S.time === 'abend' && S.flags.os_klopft === S.day && S.flags.os_fort !== S.day }];
  RO.o_gast.triggers = [...(RO.o_gast.triggers || []), { id: 'abend_gast', taeglich: true, if: S => offen(S) && !mit(S), idle: 1.4, steps: [{ sound: 'knock' }, { wait: .9 }, { do: s => { s.flags.os_klopft = s.day; } }, { sound: 'door' }, { sync: true }, { walk: [OS, [[3, 5]], 0], speed: 1.4 }, { face: ['me', OS] }, [OS, 'Ich habe noch Licht gesehen, Herr Hollerer.'], { talk: 'abend' }, { walk: [OS, [[1, 5]], 0], speed: 1.6 }, { sound: 'door' }, { do: s => { s.flags.os_fort = s.day; } }, { sync: true }] }];
  // Solange er im Schloss wartet oder schon dort war, steht er abends nicht im Dorf
  { const n = RO.dorf.npc.find(q => q.key === 'os2'), c = n.if; n.if = S => c(S) && S.flags.abend !== S.day; }
})();
