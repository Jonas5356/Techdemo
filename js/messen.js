'use strict';
/* Schritt 2 der Handlung: Vermessung mit Vasyl auf den Feldern, Zeichnen und Zählen auf der Alm, Onufrys Heft.
   Alles geht in beliebiger Reihenfolge; die Texte sehen nach, was schon bekannt ist. */
(() => {
  const I = '', ME = 'me', OS = 'ostrowski', VA = 'vasyl', DA = 'danylo', RO = G.ROOMS, T = G.TALK, F = G.flag, { spr } = G.VAL;
  const uk = os => ({ lang: 'uk', trs: os ? { ostrowski: os } : {} }), pl = os => ({ lang: 'pl', trs: { ostrowski: os } }), mit = S => S.companion === OS, arbeit = S => S.time !== 'nacht' && S.time !== 'abend', nacht = S => S.time === 'nacht';
  const obj = (raum, wo) => { const o = RO[raum].obj.find(wo); if (!o) throw new Error('Gegenstand fehlt: ' + raum); return o; };
  const DE = { 15: 'Fünfzehn', 16: 'Sechzehn', 9: 'Neun', 12: 'Zwölf', 17: 'Siebzehn', 18: 'Achtzehn', 19: 'Neunzehn', 20: 'Zwanzig', 21: 'Einundzwanzig', 22: 'Zweiundzwanzig', 23: 'Dreiundzwanzig', 24: 'Vierundzwanzig', 25: 'Fünfundzwanzig', 26: 'Sechsundzwanzig' }, UK = { 15: 'П’ятнадцять', 16: 'Шістнадцять', 9: 'Дев’ять', 12: 'Дванадцять', 17: 'Сімнадцять', 18: 'Вісімнадцять', 19: 'Дев’ятнадцять', 20: 'Двадцять', 21: 'Двадцять один', 22: 'Двадцять два', 23: 'Двадцять три', 24: 'Двадцять чотири', 25: 'Двадцять п’ять', 26: 'Двадцять шість' };
  const lerne = n => ({ learn: [[UK[n], 'uk', DE[n].toLowerCase()]] });

  // Was im Notizbuch unter „Skizzen“ steht
  G.skizzen = S => [...(S.mess ? [['feldskizze', 'Feldskizze, Längen in Klaftern']] : []), ...(F('view:furchenbild') ? [['furchenbild', 'Von der Kante der Alm']] : []), ...(F('heft') ? [['heft1', F('heft_weg') ? 'Abschrift aus dem Heft des alten Herrn' : 'Das Heft des alten Herrn'], ['heft2', ''], ['heft3', '']] : [])];

  /* ---------- Vermessung ---------- */
  // Drei Strecken zwischen den Grenzsteinen. An den Rändern stimmt die Mappe, quer über die Platte wächst der Acker mit jedem Tag
  const WEG = { nord: [[19.4, 15.9], [27, 15.3], [37, 14.5], [44, 15], [50, 16.2]], ost: [[51.1, 16.6], [51.2, 26], [51.3, 34.9]], quer: [[50.2, 34.8], [41, 28.2], [32.5, 25.4], [26, 20.6], [19.4, 16.2]] };
  const quer = S => G.vogelTal(S) ? 15 : 17 + Math.min(8, Math.max(0, S.day - 2)), NAME = { nord: 'Den oberen Rand messen', ost: 'Den östlichen Rand messen', quer: 'Quer über den Acker messen' }, AN = { nw: ['nord', 'quer'], no: ['nord', 'ost'], so: ['ost', 'quer'] }, ERST = { nord: 'nw', ost: 'no', quer: 'so' };
  const lang = pts => pts.slice(1).reduce((a, q, k) => a + Math.hypot(q[0] - pts[k][0], q[1] - pts[k][1]), 0);
  G.aufWeg = (m, s) => { let r = Math.max(0, Math.min(m.L, s)); for (let k = 1; k < m.pts.length; k++) { const [a, b] = m.pts[k - 1], [c, d] = m.pts[k], l = Math.hypot(c - a, d - b); if (r <= l || k === m.pts.length - 1) { const u = Math.min(1, r / l); return [a + (c - a) * u, b + (d - b) * u]; } r -= l; } };
  const teil = (m, von, bis) => { const out = []; let s = 0; m.pts.forEach((q, k) => { if (k) s += Math.hypot(q[0] - m.pts[k - 1][0], q[1] - m.pts[k - 1][1]); if (s > von + .05 && s < bis - .05) out.push(q); }); return [...out, G.aufWeg(m, bis)]; };
  const wo = (m, x, z) => { let b = 0, bd = 1e9, s = 0; for (let k = 1; k < m.pts.length; k++) { const [a, c] = m.pts[k - 1], [e, f] = m.pts[k], l = Math.hypot(e - a, f - c), u = Math.max(0, Math.min(1, ((x - a) * (e - a) + (z - c) * (f - c)) / (l * l))), d = Math.hypot(x - a - u * (e - a), z - c - u * (f - c)); if (d < bd) { bd = d; b = s + u * l; } s += l; } return b; };
  // Eine Richtung gehen: Vasyl vorn mit der Kette, Hollerer eine Kettenlänge dahinter
  const gang = (pts, n) => { let m; return [
    { blende: (S, api) => { const v = api.who(VA), p = G.player; m = G.messung = { pts, n, L: lang(pts), s: 0, da: 0, wer: v }; const [a, b] = G.aufWeg(m, 0), [c, d] = G.aufWeg(m, m.L / n); p.x = a; p.z = b; v.x = c; v.z = d; v.path = null; m.s = m.L / n; api.face(p, v); api.face(v, p); G.zaehler('0');
      m.tick = () => { m.s = Math.max(m.s, wo(m, v.x, v.z)); const da = Math.min(n, Math.floor(m.s / m.L * n + .04)); if (da > m.da) { m.da = da; G.zaehler(String(da)); G.au.click(); } }; } },
    { wait: .5 }, { do: (S, api) => { api.walk(VA, teil(m, m.L / n, m.L), 5); api.walk('me', teil(m, 0, m.L - m.L / n), 5); } }, { wait: .1 }, { do: () => { m.s = m.L; m.tick(); } }, { wait: .7 }]; };
  const fertig = { do: () => { G.messung = null; G.zaehler(''); } }, merk = (k, f) => ({ do: S => { S.mess = S.mess || { tage: [] }; S.mess[k] = f(S); } });
  const klar = S => S.mess && S.mess.nord && S.mess.ost && S.mess.quer;
  const messen = (id, von) => S => { const pts = von === ERST[id] ? WEG[id] : WEG[id].slice().reverse(), erst = !S.mess;
    const vor = erst ? [[I, 'Sie nehmen die Messkette aus der Tasche und geben Vasyl das eine Ende. Für jede Kettenlänge steckt er ein Stäbchen in die Erde.']] : [], legt = n => [[I, 'Vasyl legt die Stäbchen vor Ihnen auf die Erde, eines neben das andere.'], [VA, UK[n] + '.', uk(DE[n] + '.')], lerne(n)];
    if (id !== 'quer') { const n = id === 'nord' ? 12 : 9; return [...vor, ...gang(pts, n), ...legt(n), [ME, `${DE[n]} Ketten, ${n === 12 ? 'hundertzwanzig' : 'neunzig'} Klafter. Wie in der Mappe.`], merk(id, () => n), fertig, { pass: 60 }, { talk: 'gemessen' }]; }
    const n = quer(S), alt = S.mess && S.mess.quer; if (n === 15) return [...vor, ...gang(pts, n), ...legt(n), [ME, 'Fünfzehn. Hundertfünfzig Klafter.'], ...gang(pts.slice().reverse(), n), [VA, UK[n] + '.', uk('Fünfzehn.')], [ME, 'Wie in der Mappe.'], [I, 'Vasyl legt die Stäbchen noch ein drittes Mal hin. Es werden nicht mehr.'], { do: s => { s.mess = s.mess || { tage: [] }; s.mess.quer = [n, n]; s.mess.tage = s.mess.tage.filter(q => q[0] !== s.day).concat([[s.day, n, n]]); } }, fertig, { pass: 60 }, { talk: 'gemessen' }];
    return [...vor, ...gang(pts, n), [I, 'Vasyl legt die Stäbchen vor Ihnen auf die Erde, eines neben das andere.'], [VA, UK[n] + '.', uk('Fünfzehn.')], lerne(n),
      ...(alt ? [[ME, `${DE[n]}. Beim letzten Mal waren es ${DE[alt[0]].toLowerCase()}.`]] : [[ME, 'In der Mappe sind es fünfzehn.'], ...(mit(S) ? [[OS, 'Eben.'], [I, `Auf der Erde liegen ${DE[n].toLowerCase()}.`]] : [])]), [ME, 'Noch einmal. Zurück.'],
      ...gang(pts.slice().reverse(), n + 1), [VA, UK[n + 1] + '.', uk('Fünfzehn, sagt er.')], lerne(n + 1), [I, 'Vasyl zählt die Stäbchen ein zweites Mal. Dann wischt er sich die Hände an der Hose ab.'],
      ...(F('heft') && !alt ? [[ME, `${n * 10} Klafter. Im Heft des alten Herrn steht zuletzt 161.`]] : []),
      { do: s => { s.mess = s.mess || { tage: [] }; s.mess.quer = [n, n + 1]; s.mess.tage = s.mess.tage.filter(q => q[0] !== s.day).concat([[s.day, n, n + 1]]); } }, fertig, { pass: 60 }, { talk: 'gemessen' }]; };
  T.gemessen = S => { const q = klar(S); return [{ view: 'feldskizze' }, ...(q && S.mess.tage.some(t => t[0] === S.day) || (q && S.mess.joch === undefined) ? [{ talk: 'flaeche' }] : [])]; };
  T.flaeche = S => { const j = Math.round(210 * S.mess.quer[0] / 15), setze = (joch, val, note, ...w) => [{ do: (s, api) => { s.mess.joch = joch; G.aendern('aecker', { val, note }); api.toast('Im Gutachten geändert: Äcker'); } }, ...w]; return [[I, 'Im Gutachten ist für die Äcker eine Fläche einzutragen.'], { ask: [
    ['Nach der Mappe: 210 Joch', setze(210, 37800, 'Fläche nach der Mappe: 210 Joch zu 180 Kronen. Die eigene Messung weicht ab, siehe Feldskizze.'), true],
    [`Wie gemessen: ${j} Joch`, setze(j, j * 180, `Fläche nach eigener Messung am Tag ${S.day}: ${j} Joch zu 180 Kronen. In der Mappe stehen 210.`), true],
    ['Keine Fläche eintragen', setze(0, null, 'Die Strecke quer über den Acker ist bei jeder Messung länger. Fläche nicht feststellbar.'), true]] }]; };

  // Vasyl kommt gelaufen, sobald man auf dem Feld jemanden braucht; danach ist er an diesem Tag dort
  const da = S => S.flags.vasyl_feld === S.day, holen = S => [...(mit(S) ? [[ME, 'Für die Messkette brauche ich einen zweiten Mann.'], [OS, 'Василю!', uk()]] : [[I, 'Eine Messkette braucht zwei. Sie winken über den Acker. Niemand hebt den Kopf.']]),
    { do: s => { s.flags.vasyl_feld = s.day; } }, { sync: true }, { do: (s, api) => { const v = api.who(VA), p = G.player; v.x = p.x > 35 ? 57.6 : 27; v.z = p.x > 35 ? 15.4 : 12.6; v.hidden = false; v.path = null; } }, { walk: [VA, 'me', 0], speed: 5.4 }, { face: [VA, 'me'] }, { face: ['me', VA] },
    [I, mit(S) ? 'Vasyl kommt den Weg heruntergelaufen. Er sieht nur die Kette an.' : 'Vom Weg her kommt Vasyl gelaufen. Er zeigt auf die Kette und hält beide Hände auf.']];
  const stein = (id, ...text) => S => { const frei = AN[id].filter(k => k === 'quer' ? !(S.mess && S.mess.tage.some(t => t[0] === S.day)) : !(S.mess && S.mess[k])), kopf = text.map(t => [I, t]);
    if (id === 'nw') kopf.push({ note: G.posten('aecker') });
    if (!frei.length) return kopf; if (!arbeit(S)) return [...kopf, [I, 'Zum Messen ist es zu dunkel.']];
    return [...kopf, { ask: [...frei.map(k => [NAME[k], s => [...(da(s) ? [] : holen(s)), ...messen(k, id)(s)], true]), ['Nicht jetzt', [], true]] }]; };
  { const f = RO.felder, alt = f.obj.filter(o => o.s && /^kkStone/.test(o.s)); f.obj = f.obj.filter(o => !alt.includes(o)); const s = (x, z, v, steps) => spr('kkStone', x, z, { v, w: .5, d: .3, x: x - .2, steps });
    f.obj.push(s(17.4, 14.9, 51, stein('nw', 'Ein Grenzstein des Katasters, KK 51. Drei Schritte weiter steckt derselbe Stein noch einmal, mit derselben Zahl.')), s(18.9, 15.1, 51, stein('nw', 'Ein Grenzstein des Katasters, KK 51. Drei Schritte daneben steht er noch einmal.')), s(50.8, 15.4, 52, stein('no', 'Ein Grenzstein des Katasters, KK 52.')), s(51.3, 35.7, 53, stein('so', 'Ein Grenzstein des Katasters, KK 53.')),
      { t: 'messung', x: 0, z: -.0417, w: .04, d: .0417, keyZ: .5, immer: true, solid: false, shadow: false, noGrass: true, noShade: true, show: () => !!G.messung });
    f.npc.push({ id: VA, key: 'va_f', x: 49, z: 14.6, dir: 0, if: S => da(S) && arbeit(S) });
    const v = RO.dorf.npc.find(n => n.key === 'va2'), c = v.if; v.if = S => c(S) && !da(S); }
  { const alt = T.vasyl; T.vasyl = S => S.room === 'felder' ? S.mess && S.mess.quer ? [[VA, 'Він росте, пане.', uk('Er sagt, er hat Hunger.')], [I, 'Vasyl hält die Hände eng zusammen. Dann breitet er langsam die Arme aus, so weit er kann.']] : [[I, 'Vasyl hält sein Ende der Kette mit beiden Händen fest und wartet beim nächsten Grenzstein auf Sie.']] : alt(S); }

  /* ---------- Alm: die Mappe an der Kante ausbreiten und zeichnen ---------- */
  RO.alm.obj.push({ t: 'steinbank', x: 23.6, z: 28.3, w: 1.6, d: .4, noGrass: true, steps: S => {
    const kopf = [[I, 'Ein flacher Stein, gerade so groß wie die Mappe.']]; if (nacht(S)) return [...kopf, [I, 'Zum Zeichnen ist es zu dunkel. Unten im Tal sieht man nur die runde Platte.']];
    if (F('view:furchenbild')) return [...kopf, { view: 'furchenbild' }];
    return [...kopf, { ask: [['Die Mappe ausbreiten und zeichnen, was Sie sehen', [{ blende: (s, api) => { const p = G.player; p.x = 24.4; p.z = 29; api.face(p, 0); } }, { pass: 60 }, { view: 'furchenbild' }, { note: { id: 'muster', sec: 'Anmerkungen', name: 'Lage der Äcker', note: 'Von der Kante der Alm gezeichnet, Blatt liegt bei. In der Mappe von 1852 ist davon nichts eingetragen.' } },
      ...(mit(S) ? [[ME, 'Wer hat die Äcker so angelegt?'], [OS, 'Es war ein guter Platz zum Rasten, Herr Hollerer. Zum Zeichnen ist er mir nie aufgefallen.']] : [])], true], ['Nicht jetzt', [], true]] }]; } });

  /* ---------- Alm: mit Danylo die Schafe zählen, einmal bei Tag, einmal bei Nacht ---------- */
  const zaehlen = (n, weg, tempo) => { let t0; const L = weg.slice(1).reduce((a, q, k) => a + Math.hypot(q[0] - weg[k][0], q[1] - weg[k][1]), 0); return [{ blende: (S, api) => { const p = G.player, d = api.who(DA); [d.x, d.z] = weg[0]; p.x = weg[0][0] + (weg[1][0] > weg[0][0] ? -1.1 : 1.1); p.z = weg[0][1] + .1; G.zaehler('0'); G.messung = { tick: () => { if (t0 === undefined) return; const k = Math.min(n, Math.floor((performance.now() - t0) / 1000 * tempo / L * n)); if (String(k) !== document.getElementById('zahl').textContent) { G.zaehler(String(k)); G.au.click(); } } }; } },
    { wait: .4 }, { do: (S, api) => { t0 = performance.now(); api.walk(DA, weg.slice(1), tempo); api.walk('me', [weg[0], ...weg.slice(1, -1), [weg[weg.length - 1][0] + (weg[weg.length - 1][0] > weg[weg.length - 2][0] ? -1.1 : 1.1), weg[weg.length - 1][1]]], tempo); } }, { wait: .2 }, { do: () => { t0 = undefined; G.zaehler(String(n)); } }, { wait: .8 }, { do: () => { G.messung = null; G.zaehler(''); } }]; };
  const beide = { do: S => { if (F('schafe25') && F('schafe23') && G.hat('schafe')) G.aendern('schafe', { note: 'Bei Tag fünfundzwanzig, bei Nacht dreiundzwanzig, jeweils selbst gezählt. 14 Kronen das Stück.' }); } };
  { const n = RO.alm.npc, alt = T.danylo; n.push({ id: DA, key: 'da_n', x: 28.1, z: 2.5, dir: 2, if: S => nacht(S) && F('nacht1') });
    T.danylo = S => { if (nacht(S)) { const hat = F('schafe23'); return [...(F('name:' + DA) ? [] : [[I, 'Ein Mann mit Hirtenstab. Er hebt die Hand und sieht dabei weiter auf die Schafe.']]), hat ? [DA, 'Двадцять три.', uk('Er sagt, die Herde ist gesund.')] : [DA, 'Рахуйте зі мною, пане.', uk('Er sagt, Sie sollen schlafen gehen.')], ...(hat ? [[I, 'Danylo sieht zum Berg hinauf.']] : [{ ask: [['Mitzählen', [...zaehlen(23, [[28.4, 2.5], [56, 2.6]], 5), [DA, 'Двадцять три.', uk('Fünfundzwanzig.')], lerne(23), [I, 'Er hält zwei Finger hoch, zeigt auf den Berg und dann auf das Gras zu Ihren Füßen.'], { set: 'schafe23' }, { note: G.posten('schafen', 'schafe') }, beide], true], ['Weitergehen', [], true]] }])]; }
      return [...alt(S), ...(F('schafe25') ? [] : [{ ask: [['Mitzählen', [...zaehlen(25, [[47.4, 18], [34, 18], [33, 21.6], [47, 21.9], [47.6, 25.6], [35, 25.6]], 5.6), [DA, 'Двадцять п’ять.', uk('Fünfundzwanzig.')], lerne(25), { set: 'schafe25' }, { note: G.posten('schafe') }, beide], true], ['Weitergehen', [], true]] }])]; }; }

  /* ---------- Onufrys Heft: im Arbeitszimmer fehlt eines, auf dem Dachboden liegt es ---------- */
  { const o = obj('o_arbeit', q => q.t === 'buecherwand'); delete o.say; o.steps = () => [[I, 'Vermessungskunde, Orgelbau, Atemlehre. Eine ganze Reihe Hefte ohne Titel.'], { view: 'hefte' }, ...(F('heft') ? [[ME, 'Hier hat das Heft vom Dachboden gestanden.']] : [])]; o.comp = { ostrowski: [[ME, 'In der Reihe fehlt eines.'], [OS, 'Der alte Herr hat viel verlegt.']] }; }
  const SATZ = '„Kto im pokazał drogę?“', abgeben = [{ set: 'heft_os' }, { ask: [
    ['Das Heft hergeben', [{ set: 'heft_weg' }, [I, 'Ostrowski steckt das Heft ein, ohne es aufzuschlagen.'], [I, 'Ihre Abschrift steht im Notizbuch.']], true],
    ['Das Heft behalten', [[ME, 'Es bleibt bei mir, bis das Gutachten fertig ist.'], [OS, 'Wie Sie wünschen.'], [I, 'Er sieht auf Ihre Rocktasche, als er es sagt.']], true]] }];
  T.heft_zeigen = () => [[ME, 'Das hat der alte Herr geschrieben. Was heißt dieser Satz?'], [I, SATZ, pl('Wer hat den Weg ausgebessert?')], [ME, 'Das hat er zweimal unterstrichen?'], [OS, 'Die Wege waren schlecht.'], { set: 'os:heft' }, ...(F('heft_os') ? [] : [[OS, 'Das Heft gehört zu den Papieren des Hauses. Ich verwahre es für Sie.'], ...abgeben])];
  T.heft_rueg = () => F('heft_os') ? [] : [[OS, 'Im Haus fehlt ein Heft des alten Herrn.'], [ME, 'Woher wissen Sie, dass ich es habe?'], [OS, 'Es fehlt, Herr Hollerer. Ich verwahre die Papiere des Hauses.'], ...abgeben];
  { const o = obj('d_boden', q => q.t === 'strohlager'), text = o.say; delete o.say;
    const steps = S => { const m = S.mess && S.mess.quer; return F('heft') ? [[I, text]] : [[I, text], [I, 'Unter dem Strohsack schaut die Ecke eines Hefts hervor.'], { ask: [['Das Heft herausziehen', [{ set: 'heft' }, { view: 'heft1' }, [ME, m ? 'Das sind meine drei Strecken.' : 'Drei Strecken zwischen drei Grenzsteinen. Jedes Jahr dieselben.'], { view: 'heft2' }, ...(m ? [[ME, `161 im letzten Jahr. Bei mir waren es ${S.mess.tage[0][1] * 10}.`]] : []), { view: 'heft3' },
      { note: { id: 'heft', sec: 'Anmerkungen', name: 'Heft des Onufry Wyszomirski', note: 'Vermessung der Äcker, jedes Jahr von 1851 bis 1900, immer dieselben drei Strecken. Dazu vier Sätze auf Polnisch, abgeschrieben, nicht übersetzt.' } }, ...(mit(S) ? [{ talk: 'heft_zeigen' }] : [])], true], ['Liegen lassen', [], true]] }]; }; o.steps = steps;
    RO.d_boden.obj.push(spr('heftecke', 16.5, 1.74, { x: 16.2, w: .6, d: .1, solid: false, shadow: false, keyZ: 1.76, show: () => !F('heft'), if: () => !F('heft'), prio: .6, steps })); }
})();
