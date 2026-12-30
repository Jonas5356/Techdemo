'use strict';
/* Schritt 4, Teil 2: Vater Ioann kommt mit. Er übersetzt jeden Satz richtig, geht aber nicht ins Schloss, nicht in die Stollen und ist vor der Dunkelheit wieder bei der Klause. */
(() => {
  const I = '', ME = 'me', IO = 'ioann', OS = 'ostrowski', RO = G.ROOMS, T = G.TALK, F = G.flag, mit = S => S.companion === IO, dunkel = S => S.time === 'abend' || S.time === 'nacht', wartet = S => S.flags.io_wartet === S.day && !dunkel(S);
  // Auswahl an der Klause: ab dem ersten übersetzten Satz kann man ihn mitnehmen
  { const alt = T.io_wahl; T.io_wahl = S => { const a = alt(S); if (S.room !== 'klause' || !F('io_tl') || dunkel(S) || S.companion) return a;
      a[0].ask.splice(-1, 0, ['„Kommen Sie mit ins Tal.“', [[ME, 'Kommen Sie mit ins Tal. Ich verstehe die Leute nicht.'], ...(F('io_mit') ? [[I, 'Er stellt den Kalkeimer in den Schatten.']] : [[I, 'Er sieht zum Spalt, dann auf den Stand der Sonne.'], [IO, 'Bis zum Abend. Dann muss ich hier sein.'], [ME, 'Warum?'], [IO, 'Weil sonst niemand hier ist.'], { set: 'io_mit' }]), { companion: IO }], true]); return a; };
    const ioann = T.ioann, nth = (S, k, a) => a[(S.flags[k] = (S.flags[k] || 0) + 1) % a.length];
    T.ioann = S => { if (S.room === 'minen' && !mit(S)) return [[IO, 'Sie sind wieder da.'], [I, 'Er sagt es, als hätte er mitgezählt.'], { ask: [['Weitergehen, zu zweit', [{ do: s => { delete s.flags.io_wartet; } }, { companion: IO }], true], ['Ihn noch warten lassen', [], true]] }];
      if (S.companion === OS && F('gestanden') && F('io_tl')) return [{ face: [IO, 'me'] }, ...(F('io_os2') ? [] : [[OS, 'Grüß Gott.'], [IO, 'Er grüßt. Dann hat er geredet.'], { set: 'io_os2' }]), { talk: 'io_wahl' }];
      if (!mit(S)) return ioann(S); const g = G.gruppen(S, e => !e.f.ioann).length;
      return [[IO, nth(S, 'io_g', ['Ja?', 'Wohin?', 'Ich gehe, so schnell ich kann.'])], { ask: [...(g ? [['Aus der Mitschrift vorlesen', [{ talk: 'io_lesen' }], true]] : []), ['Allein weitergehen', [[ME, 'Ich gehe von hier allein weiter.'], [IO, 'Dann gehe ich wieder hinauf.'], { companion: null }], true], ['Weiter', [], true]] }]; }; }

  // Wo er nicht mitgeht. immer: Der Auslöser verbraucht sich nicht
  const heim = [{ face: [IO, 'me'] }, [IO, 'Ich muss hinauf, solange man den Weg noch sieht.'], { companion: null }, { pass: 5 }];
  G.UEBERALL = [
    { id: 'io_schloss', immer: true, if: S => mit(S) && (S.room === 'schloss' || /^[sokd]_/.test(S.room)), steps: () => [{ face: [IO, 'me'] }, ...(F('io_schloss1') ? [[IO, 'Hier kehre ich um.']] : [[IO, 'Weiter gehe ich nicht.'], [ME, 'Es ist nur ein Haus.'], [IO, F('io_1851') ? 'Ich habe darin auf die anderen gewartet. Dann sind wir losgegangen.' : 'Ich war einmal darin, als junger Mann. Das genügt mir.'], { set: 'io_schloss1' }]), { companion: null }, { pass: 5 }] },
    { id: 'io_abend', immer: true, if: S => mit(S) && dunkel(S), steps: heim },
    { id: 'io_os', if: S => mit(S) && S.room === 'dorf' && !F('gestanden') && F('nacht1') && G.dbg.room.npcs.some(n => n.id === OS), idle: 0, zone: [36, 9, 12, 9], steps: [{ face: [OS, 'me'] }, [OS, 'Sie haben Gesellschaft, Herr Hollerer.'], [IO, 'Grüß Gott, Herr Verwalter.'], [I, 'Ostrowski grüßt nicht zurück.'], [OS, 'Er wird Ihnen vieles erzählen.'], [IO, 'Nein. Nur was sie sagen.']] },
  ];

  // In die Stollen geht er nicht. Er wartet am Weg, solange es hell ist
  const M = RO.minen, STOLLEN = ['st_holz', 'st_gang']; let n = 0;
  for (const d of M.doors) if (STOLLEN.includes(d.to)) { n++; const wenn = d.if, no = d.no; d.if = S => wenn(S) && !mit(S); d.no = S => mit(S) ? [{ face: [IO, 'me'] }, ...(F('io_stollen1') ? [[IO, 'Ich warte.']] : [[I, 'Vor dem Eingang bleibt er stehen. Seine Schuhe stehen genau nebeneinander.'], ...(F('io_1851') ? [[IO, 'Bis hierher bin ich schon einmal gegangen.'], [ME, 'Und dann?'], [IO, 'Dann bin ich umgekehrt. Ich warte.']] : [[IO, 'Da gehe ich nicht hinein.'], [ME, 'Ist es nicht sicher?'], [IO, 'Doch. Der Stein hält. Ich warte hier.']]), { set: 'io_stollen1' }]), { do: s => { s.flags.io_wartet = s.day; } }, { companion: null }]
    : F('gestanden') ? [[OS, 'Bis hierher, Herr Hollerer. Ich war einmal drin.'], { ask: [['Allein hineingehen', [[OS, 'Dann warte ich beim Haus.'], { companion: null }], true], ['Draußen bleiben', [], true]] }] : typeof no === 'function' ? no(S) : no; }
  if (n !== 2) throw new Error('Stollentüren fehlen'); M.npc = [...(M.npc || []), { id: IO, key: 'io_w', x: 24.6, z: 11.6, dir: 0, tl: true, starr: true, if: wartet }];
  { const k = RO.klause.npc.filter(q => q.id === IO); for (const q of k) { const c = q.if; q.if = S => (c === undefined || (typeof c === 'function' ? c(S) : F(c))) && !wartet(S); } }

  // Was er unterwegs dazu sagt
  const sagt = (raum, wo, wer) => { const o = RO[raum].obj.find(wo); if (!o) throw new Error('Kein Gegenstand für Ioann: ' + raum); o.comp = Object.assign({}, o.comp, { ioann: wer }); };
  sagt('dorf', o => o.s === 'sweep' || o.t === 'sweep', [[IO, 'Trinken Sie davon?'], [ME, 'Ja.'], [IO, 'Der Vorige hat Regenwasser getrunken.']]);
  sagt('dorf', o => o.s === 'graves' || o.t === 'graves', () => F('io_1851') ? [[ME, 'Liegen die vierzehn auch hier?'], [IO, 'Nein. Hier liegen nur die anderen.']] : [[ME, 'Liegt hier jemand von Ihnen?'], [IO, 'Mein Vater. Der dritte von links.']]);
  sagt('oberdorf', o => o.s === 'tuecher', [[IO, 'Früher waren es Vögel. Auf jedem Tuch zwei.']]);
  sagt('felder', o => o.s === 'monolith' || o.t === 'monolith', [[IO, 'Um den ist schon mein Vater herumgefahren. Er hat ihn nie erwähnt, nur beim Mittagessen immer den Teller gedreht.']]);
  sagt('lager', o => o.s === 'oldFir' || o.t === 'oldFir', [[IO, 'Die war klein, als ich ging. Alle anderen waren schon so.']]);
  sagt('alm', o => o.s === 'trembita' || o.t === 'trembita', [[ME, 'Wozu ist das Horn verstopft?'], [IO, 'Damit niemand auf den Gedanken kommt.']]);
  sagt('talpforte', o => o.s === 'wayCross' || o.t === 'wayCross', [[IO, 'Er steht richtig. Er sieht dorthin, wo man hinwill.']]);
  sagt('minen', o => o.t === 'bohrturm' || o.s === 'bohrturm', [[IO, 'Der Turm steht seit neun Jahren hier. Seither ist der Boden nicht mehr ruhig.'], [ME, 'Ich spüre nichts.'], [IO, 'Bleiben Sie eine Weile stehen.']]);

  // Ostrowski nimmt man nicht zusätzlich mit
  { const alt = T.ostrowski; T.ostrowski = S => mit(S) && RO[S.room].valley && !G.osSchaechte(S) ? [[OS, 'Sie haben ja schon jemanden, Herr Hollerer.'], [I, F('gestanden') ? 'Er sagt es ohne Spott.' : 'Er wartet, bis Ioann außer Hörweite ist. Ioann geht nicht außer Hörweite.']] : alt(S); }
  G.osSchaechte = () => false;

  G.neuesThema('ioann_mit', () => F('io_mit'), 'Ein zweiter Übersetzer', S => (G.themaErledigt(S, 'ioann') ? 'Der Einsiedler' : 'Der Einsiedler spricht Deutsch, er war Feldkaplan. Er') + ' begleitet mich und übersetzt. Bei ihm sagen die Leute andere Dinge.', 'Ich habe einen zweiten Übersetzer gefunden.', 'ZWEI DOLMETSCHER ZAHLE ICH NICHT', S => F('gestanden') ? [[ME, 'Vater Ioann war mit mir unterwegs.'], [OS, 'Er macht es besser als ich. Er hat auch weniger zu verlieren.']] : [[ME, 'Vater Ioann war heute mit mir unterwegs.'], [OS, 'Und? Hat er Ihnen die Zukunft vorhergesagt?'], [ME, 'Er hat übersetzt.'], [I, 'Ostrowski nimmt einen Faden von seinem Ärmel. Dann noch einen.']], [[OS, 'Der Einsiedler ist ein kranker Mann, Herr Hollerer. Man sollte ihn nicht den Berg hinunterschleppen.'], [ME, 'Er geht schneller als Sie.']]);
})();
