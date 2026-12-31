'use strict';
/* Macht aus den Gesprächen und Szenen (gespraeche.js) Befehle für das SNES: Texte umbrechen, Bedingungen ordnen, Doppeltes nur einmal ablegen.
   Was noch nicht umgesetzt ist, steht in SPAETER und wird am Ende gezählt. Alles andere Unbekannte bricht ab. Schreibt zwischen/handlung.json */
const fs = require('fs'), path = require('path'), Z = path.join(__dirname, 'zwischen'), lade = n => JSON.parse(fs.readFileSync(path.join(Z, n + '.json')));
const raum = lade('raum'), RAEUME = lade('raeume'), KARTE = lade('karte'), SCHRIFT = lade('schrift'), GE = lade('gespraeche');
const SPAETER = new Set(['geh', 'haltung', 'fahr', 'bremse', 'stimmung', 'warte', 'hut', 'weg', 'zeig', 'klang', 'spur']), offenArt = {};

/* ---------- Texte: Zeichen, Umbruch, Seiten ---------- */
// Bekannte Wörter stehen in fremden Sätzen zwischen zwei Marken. Ist das Wort gelernt, steht klein die Bedeutung dahinter; der Platz dafür ist immer eingerechnet
const NR = new Map(SCHRIFT.zeichen.map((c, i) => [c, i + 8])), TASTEN = [[/\bE drücken\b/g, 'A drücken']], texte = [], textNr = new Map(), WORT = Object.entries(GE.woerter), AN = 0xE000, AB = 0xE400;
if (NR.size > 247) throw new Error('zu viele Zeichen');
const z1 = (c, s) => { const g = SCHRIFT.schrift[s][c]; if (!g) throw new Error(`Zeichen fehlt in der Schrift: ${c}`); return g[0]; }, breit = (t, s) => [...t].reduce((a, c) => { const n = c.charCodeAt(0); return a + (n >= AN && n < AB ? 0 : n >= AB && n < 0xE800 ? breit(WORT[n - AB][1].de, 'k') + 2 : z1(c, s)); }, 0);
function zeilen(t, s, W) { const out = []; for (const abs of t.split('\n')) { let z = ''; for (const w of abs.split(' ')) { const q = z ? z + ' ' + w : w; if (breit(q, s) <= W) z = q; else { if (!z) throw new Error('Wort zu breit: ' + w); out.push(z); z = w; } } out.push(z); } return out; }
function woerter(t, lang) { // wie gloss() im Spiel: längere Formen zuerst
  const m = {}; WORT.forEach(([, v], i) => { for (const f of v.formen) m[f.toLowerCase()] = i; }); const ws = Object.keys(m).sort((a, b) => b.length - a.length).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); if (!ws.length) return t;
  return t.replace(new RegExp(`(^|[^\\p{L}’])(${ws.join('|')})(?=[^\\p{L}’]|$)`, 'giu'), (q, a, b) => { const i = m[b.toLowerCase()]; return a + String.fromCharCode(AN + i) + b + String.fromCharCode(AB + i); });
}
// Schnitt: r gerade, i schräg, b fett, k klein. ENDE 0, ZEILE 1, SEITE 2, EINRÜCKEN 3 n, WORT 4, BEDEUTUNG 5 Merker(2) Länge Zeichen…
function text(t, s = 'r', o = {}) {
  for (const [a, b] of TASTEN) t = t.replace(a, b); const W = o.W || 224, max = o.max || 4, key = [t, s, W, max, !!o.mitte, !!o.seiten].join('|'); if (textNr.has(key)) return textNr.get(key);
  let z = zeilen(t, s, W), seiten = [z];
  if (z.length > max) { // zu lang: an Satzenden trennen, damit keine Seite mitten im Satz abreißt
    if (o.max === undefined || o.seiten) { const saetze = t.match(/[^.?!…:]+(?:[.?!…:]+[“”»)]*\s*|$)/g).map(q => q.trim()).filter(Boolean); seiten = []; let akt = ''; for (const q of saetze) { const v = akt ? akt + ' ' + q : q; if (zeilen(v, s, W).length <= max) akt = v; else { if (!akt) throw new Error('Satz länger als eine Seite: ' + q); seiten.push(zeilen(akt, s, W)); akt = q; } } seiten.push(zeilen(akt, s, W)); if (seiten.flat().join(' ') !== z.join(' ') && seiten.flat().join('').replace(/ /g, '') !== t.replace(/ /g, '')) throw new Error('Text verändert: ' + t); }
    else throw new Error(`passt nicht in ${max} Zeilen: ${t}`); }
  const b = []; seiten.forEach((q, i) => { if (i) b.push(2); q.forEach((l, k) => { if (k) b.push(1); if (o.mitte) b.push(3, Math.round((W - breit(l, s)) / 2));
    for (const c of l) { const n = c.charCodeAt(0); if (n >= AN && n < AB) b.push(4); else if (n >= AB && n < 0xE800) { const [w, v] = WORT[n - AB], m = M('wort:' + w); b.push(5, m & 255, m >> 8, v.de.length, ...[...v.de].map(c => NR.get(c))); } else b.push(NR.get(c)); } }); }); b.push(0);
  texte.push({ t: t.replace(/[\uE000-\uE7FF]/g, ''), b, z: Math.max(...seiten.map(q => q.length)), seiten: seiten.length }); textNr.set(key, texte.length - 1); return texte.length - 1;
}

/* ---------- Befehle ---------- */
const OP = { ENDE: 0, SAG: 1, FRAG: 2, MERKE: 3, FALSCH: 4, WAHR: 5, GEH: 6, RUF: 7, HINWEIS: 8, ANSICHT: 9, NOTIZ: 10, WAHL: 11, STEHT: 12, LAMPE: 13, SCHLUSS: 14, GLOBUS: 15, SITZT: 16, FREMD: 17, LERN: 18, WERT: 19, BEGLEITER: 20, NICHTMIT: 21, DA: 22, BLICK: 23, RAUM: 24, STEH: 25, VERGISS: 26, JA: 27, NEIN: 28, ZURUECK: 29, TAG: 30 };
const code = [], marken = new Map(), offenM = [], merker = new Map(), werte = new Map(), WER = ['', 'me', 'graf'], ANSICHT = Object.keys(raum.ansichten); let mNr = 0;
const neu = () => ++mNr, setz = m => marken.set(m, code.length), b1 = v => { if (!(v >= 0 && v < 256)) throw new Error('kein Byte: ' + v); code.push(v); }, b2 = v => { if (!Number.isInteger(v)) throw new Error('kein Wort: ' + v); code.push(v & 255, v >> 8 & 255); }, zu = m => { offenM.push([code.length, m]); b2(0); };
const M = k => { if (viel(k)) throw new Error('mehr als zwei Werte: ' + k); if (!merker.has(k)) merker.set(k, merker.size); return merker.get(k); }, viel = k => (GE.werte[k] || []).length > 2, V = k => { if (!werte.has(k)) werte.set(k, werte.size); return werte.get(k); }, W = w => { let i = WER.indexOf(w); if (i < 0) i = WER.push(w) - 1; return i; };
const setzen = (k, i) => { if (k === '*begleiter') { b1(OP.BEGLEITER); b1(i ? W(GE.werte[k][i]) : 0); } else if (k[0] === '*') throw new Error('setzen: ' + k); else if (viel(k)) { b1(OP.WERT); b1(V(k)); b1(i); } else { b1(i ? OP.MERKE : OP.VERGISS); b2(M(k)); } };
// springt zum so vielten Ziel, je nachdem, welchen Wert k hat. Ein Ziel darf null sein: dann geht es gleich hier weiter
function wahl(k, ziele) {
  if (k === '*begleiter') { const alle = GE.werte[k]; ziele.forEach((m, i) => { if (i && m) { const n = neu(); b1(OP.NICHTMIT); b1(W(alle[i])); zu(n); b1(OP.GEH); zu(m); setz(n); } }); if (ziele[0]) { b1(OP.GEH); zu(ziele[0]); } if (ziele.slice(1).some(m => !m)) throw new Error('Begleiter'); return; }
  if (viel(k)) { const hier = neu(); b1(OP.WAHL); b1(V(k)); b1(ziele.length); ziele.forEach(m => zu(m || hier)); setz(hier); return; }
  const [a, b] = ziele; if (k === '*sitzt') { if (a) { b1(OP.STEHT); zu(a); if (b) { b1(OP.GEH); zu(b); } } else { b1(OP.SITZT); zu(b); } return; }
  if (k[0] === '*') throw new Error('Abfrage ' + k); if (a) { b1(OP.FALSCH); b2(M(k)); zu(a); if (b) { b1(OP.GEH); zu(b); } } else { b1(OP.WAHR); b2(M(k)); zu(b); }
}
/* Bedingungen: Bäume mit wahr und falsch an den Enden */
const js = JSON.stringify, knapp = b => { if (!Array.isArray(b)) return b; const k = b[2].map(knapp); return k.every(q => js(q) === js(k[0])) ? k[0] : ['wenn', b[1], k]; };
function bed(b, ja, nein) { // springt nach ja oder nein. null: hier weiter
  b = knapp(b); if (b === true) { if (ja) { b1(OP.GEH); zu(ja); } return; } if (b === false) { if (nein) { b1(OP.GEH); zu(nein); } return; }
  const weiter = neu(), J = ja || weiter, N = nein || weiter, z = b[2].map(q => q === true ? J : q === false ? N : null), rest = b[2].map((q, i) => [q, i]).filter(([q]) => Array.isArray(q)); const gleich = new Map();
  for (const [q, i] of rest) { const k = js(q); if (!gleich.has(k)) gleich.set(k, [neu(), q]); z[i] = gleich.get(k)[0]; } const erste = [...gleich.values()][0], letzte = b[2].length - 1; if (b[2].length === 2 && b[1] !== '*begleiter') { if (erste) z[z.indexOf(erste[0])] = null; else if (z[0] === weiter) z[0] = null; else if (z[1] === weiter) z[1] = null; if (z[0] === null && z[1] === null) z[1] = null; }
  wahl(b[1], z); for (const [m, q] of gleich.values()) { setz(m); bed(q, J, N); if (m !== [...gleich.values()].at(-1)[0]) { /* bed springt immer weg, wenn beide Ziele stehen */ } } setz(weiter);
}
const immer = b => knapp(b) === true, nie = b => knapp(b) === false;

/* ---------- Schritte ordnen ---------- */
// Ein Gespräch entscheidet sich am Anfang. Was in allen Ästen gleich beginnt oder endet, steht nur einmal, sofern es an der Entscheidung nichts ändert
const istW = q => Array.isArray(q) && q[0] === 'wenn', alsListe = q => typeof q[0] === 'string' ? [q] : q.flatMap(alsListe);
const schreibt = new Map(); function setztWas(L, um = new Set()) { const s = new Set(); for (const q of alsListe(L)) { if (q[0] === 'setz') s.add(q[1]); else if (q[0] === 'lern') q[1].forEach(w => s.add('wort:' + w[0])); else if (q[0] === 'notiz') s.add('notiz:' + q[1].id); else if (q[0] === 'steh' || q[0] === 'haltung' || q[0] === 'geh') s.add('*sitzt'); else if (q[0] === 'wenn') q[2].forEach(k => setztWas(k, um).forEach(v => s.add(v))); else if (q[0] === 'falls') [q[2], q[3]].forEach(k => setztWas(k, um).forEach(v => s.add(v)));
    else if (q[0] === 'frag') { const k = 'f' + q[1]; if (!um.has(k)) { um.add(k); GE.fragen[q[1]].opt.forEach(o => { if (o.seen) s.add(o.seen); setztWas(o.w, um).forEach(v => s.add(v)); }); } } else if (q[0] === 'ruf') { if (!um.has(q[1])) { um.add(q[1]); setztWas(GE.unter[q[1]], um).forEach(v => s.add(v)); } } } return s; }
const fragtAb = L => { const s = new Set(); for (const q of alsListe(L)) if (istW(q)) { s.add(q[1]); q[2].forEach(k => fragtAb(alsListe(k)).forEach(v => s.add(v))); } return s; }, stoert = (a, b) => { for (const v of a) if (b.has(v)) return true; return false; };
const ordne = L => alsListe(L).flatMap(q => { if (q[0] === 'falls') return [['falls', knapp(q[1]), ordne(q[2]), ordne(q[3])]]; if (!istW(q)) return [q];
  let K = q[2].map(ordne); if (K.every(k => js(k) === js(K[0]))) return K[0]; const vorn = [], hinten = [];
  for (;;) { const e = K.map(k => k.at(-1)); if (e.some(x => !x) || e.some(x => js(x) !== js(e[0])) || K.some(k => stoert(setztWas(k.slice(0, -1)), fragtAb([e[0]])))) break; hinten.unshift(e[0]); K = K.map(k => k.slice(0, -1)); }
  for (;;) { const e = K.map(k => k[0]); if (e.some(x => !x) || e.some(x => js(x) !== js(e[0]))) break; const s = setztWas([e[0]]); if (stoert(s, new Set([q[1], ...K.flatMap(k => [...fragtAb(k)])]))) break; vorn.push(e[0]); K = K.map(k => k.slice(1)); }
  return [...vorn, ...(K.every(k => !k.length) ? [] : [['wenn', q[1], K]]), ...hinten]; });

const fertig = new Map(); // gleiche längere Stücke nur einmal
const lang = L => js(L).length > 160, zaehl = new Map(); function zaehle(L) { for (const q of L) { if (istW(q)) q[2].forEach(k => { if (k.length && lang(k)) { zaehl.set(js(k), (zaehl.get(js(k)) || 0) + 1); if (zaehl.get(js(k)) > 1) return; } zaehle(k); }); else if (q[0] === 'falls') { zaehle(q[2]); zaehle(q[3]); } } }
const nachher = []; // Unterprogramme, die noch zu schreiben sind
function schritte(L) { L = ordne(L); zaehle(L); aus(L); }
function aus(L) { for (const s of L) schritt(s); }
function stueck(L) { const k = js(L); if (lang(L) && zaehl.get(k) > 1) { if (!fertig.has(k)) { fertig.set(k, neu()); nachher.push([fertig.get(k), () => aus(L)]); } b1(OP.RUF); zu(fertig.get(k)); } else aus(L); }
function verzweige(k, K) { const nach = neu(), gleich = new Map(), z = K.map(q => { const j = js(q); if (!q.length) return nach; if (!gleich.has(j)) gleich.set(j, [neu(), q]); return gleich.get(j)[0]; }), alle = [...gleich.values()];
  if (z.length === 2 && k !== '*begleiter') z[z.indexOf(alle[0][0])] = null; wahl(k, z); alle.forEach(([m, q], i) => { setz(m); stueck(q); if (i < alle.length - 1) { b1(OP.GEH); zu(nach); } }); setz(nach); }
const zeit = t => RAEUME.zeiten.indexOf(t);
function schritt(s) {
  const [art, a, b, c] = s; if (SPAETER.has(art)) { offenArt[art] = (offenArt[art] || 0) + 1; return; }
  switch (art) {
    case 'wenn': return verzweige(a, b);
    case 'falls': { if (immer(a)) return aus(b); if (nie(a)) return aus(c); const nein = neu(), nach = neu(); bed(a, null, nein); stueck(b); if (c.length) { b1(OP.GEH); zu(nach); } setz(nein); if (c.length) stueck(c); setz(nach); return; }
    case 'setz': return setzen(a, b);
    case 'sag': { const w = W(a); if (!c) { b1(OP.SAG); b1(w); b2(text(b, w < 2 ? 'i' : 'r')); return; }
      // fremde Zeile: Original, dann je möglichem Übersetzer seine Fassung. Wer dabei ist, entscheidet sich beim Zeigen; ist es niemand, bleibt es beim Original
      if (istW(c.trs)) throw new Error('Übersetzung hängt am Spielstand: ' + b); if (c.trs.some(q => q[2])) throw new Error('verweigerte Übersetzung'); b1(OP.FREMD); b1(w); b2(text(woerter(b, c.lang))); b1((c.lang === 'uk' ? 1 : 0) | (c.still || a === 'me' ? 128 : 0)); b1(c.trs.length);
      const satz = c.satz && a !== 'me' ? 'satz:' + c.satz + ':' : null; b2(satz ? M(satz) : 0xffff); for (const [by, t] of c.trs) { b1(W(by)); b2(text(`»${t}«`, 'r', { max: 6 })); b2(satz ? M(satz + by) : 0xffff); } return; }
    case 'frag': b1(OP.RUF); return zu(frage(a));
    case 'ruf': if (!unter.has(a)) { unter.set(a, neu()); nachher.push([unter.get(a), () => schritte(GE.unter[a])]); } b1(OP.RUF); return zu(unter.get(a));
    case 'notiz': b1(OP.NOTIZ); b2(M('notiz:' + a.id)); return b2(text('Ins Gutachten eingetragen: ' + a.name, 'r', { max: 3 }));
    case 'hinweis': b1(OP.HINWEIS); return b2(text(a, 'r', { max: 3 }));
    case 'ansicht': if (!ANSICHT.includes(a)) throw new Error('Ansicht ' + a); b1(OP.ANSICHT); return b1(ANSICHT.indexOf(a));
    case 'lern': { b1(OP.LERN); b1(a.length); const n = a.map((_, i) => text(`${i + 1} ${i ? 'neue Wörter' : 'neues Wort'} im Wörterbuch`, 'r', { max: 3 })); n.forEach(b2); for (const [w] of a) b2(M('wort:' + w)); return; }
    case 'da': return b1(OP.DA);
    case 'tag': b1(OP.TAG); return b1(a);
    case 'steh': return b1(OP.STEH);
    case 'blick': b1(OP.BLICK); b1(W(a[0])); return b1(typeof a[1] === 'number' ? a[1] : 128 | W(a[1]));
    case 'raum': { const [to, x, z, d] = a, i = raumNr(to); if (i === null) { b1(OP.SCHLUSS); return b1(OP.ENDE); } b1(OP.RAUM); b1(i); b2(e(x)); b2(e(z)); b1(d); b1(b.time ? zeit(b.time) : 255); return b2(b.card ? text(b.card, 'b', { mitte: true, max: 4 }) : 0xffff); }
  }
  throw new Error('unbekannter Schritt ' + js(s).slice(0, 200));
}
const e = v => Math.round(v * 256), raumNr = r => GE.raeume.some(q => q.raum === r) ? RAEUME.raeume.findIndex(q => q.raum === r) : null, unter = new Map(), fragen = new Map();
const schluessel = n => js(GE.fragen[n], (k, v) => Array.isArray(v) && v[0] === 'frag' ? ['frag', schluessel(v[1])] : v);
function frage(n) { // eine Frage kommt wieder, bis eine Antwort sie beendet. Ist nichts übrig, geht es weiter
  const k = schluessel(n); if (fragen.has(k)) return fragen.get(k); const m = neu(), q = GE.fragen[n]; fragen.set(k, m); if (q.als !== 'me' || q.auto) throw new Error('Frage: als, auto');
  nachher.push([m, () => { const wieder = neu(), ende = neu(); setz(wieder); const opt = q.opt.map(o => ({ ...o, bed: knapp(o.bed), m: neu() })).filter(o => o.bed !== false); if (opt.length > 7) throw new Error('mehr als sieben Antworten');
    const hilf = o => { if (o.bed === true) return 0xffff; if (o.bed[2].length === 2 && o.bed[2].every(v => typeof v === 'boolean') && o.bed[1][0] !== '*') return M(o.bed[1]) | (o.bed[2][0] ? 0x8000 : 0); const h = 'hilf:' + opt.indexOf(o), nein = neu(), nach = neu(); bed(o.bed, null, nein); b1(OP.MERKE); b2(M(h)); b1(OP.GEH); zu(nach); setz(nein); b1(OP.VERGISS); b2(M(h)); setz(nach); return M(h); };
    const B = opt.map(hilf); b1(OP.FRAG); b1(opt.length); opt.forEach((o, i) => { b2(o.seen ? M(o.seen) : 0xffff); b2(B[i]); b2(text(o.t, 'r', { W: 210, max: 1 })); zu(o.m); }); zu(ende);
    for (const o of opt) { setz(o.m); schritte(o.w); b1(OP.GEH); zu(o.ende ? ende : wieder); } setz(ende); }]); return m; }

/* ---------- die Räume ---------- */
const eintrag = v => { const m = neu(); setz(m); typeof v === 'function' ? v() : schritte(v); b1(OP.ENDE); return m; }, bedM = new Map(), wenn = b => { b = knapp(b); if (b === true) return null; const k = js(b); if (!bedM.has(k)) { const m = neu(), n = neu(); bedM.set(k, m); setz(m); bed(b, null, n); b1(OP.JA); setz(n); b1(OP.NEIN); } return bedM.get(k); };
const SIGNAL = { clock: () => { }, globe: () => b1(OP.GLOBUS), whistle: () => { }, lamp: () => b1(OP.LAMPE) }, nichts = eintrag([]), nie0 = eintrag(() => b1(OP.NEIN));
const R = GE.raeume.map(r => { const besuch = 'entered:' + r.raum, B = b => ({ bed: wenn(b) });
  return { raum: r.raum, zeit: zeit(r.zeit), start: r.sitze.findIndex(q => q.id === r.start), besuch: M(besuch), betreten: eintrag(r.betreten),
    dinge: r.dinge.filter(Boolean).filter(q => q.w.length || q.act).map(q => ({ rect: q.rect, prio: q.prio, nah: q.nah, act: q.act, ein: eintrag(() => { if (q.act) { if (!SIGNAL[q.act]) throw new Error('Signal ' + q.act); SIGNAL[q.act](); } schritte(q.w); }), ...B(q.bed) })),
    sitze: r.sitze.map(q => ({ ...q, w: 0, ein: q.w.length ? eintrag(q.w) : nichts, ...B(q.bed) })),
    leute: r.leute.map(q => ({ ...q, wer: W(q.id), ein: q.rede ? eintrag([['ruf', q.rede]]) : null, ...B(q.bed) })),
    // Türen: Geht es, dann hinüber, sonst einen halben Schritt zurück und der Satz dazu
    tueren: r.tueren.map(q => ({ rect: q.rect, ein: eintrag(() => { const nein = neu(), nach = neu(); if (!nie(q.bed)) { bed(q.bed, null, nein); if (q.w) { b1(OP.ZURUECK); schritte(q.w); } else schritte([['raum', [q.to, ...(q.spawn || halt(q))], { card: q.card, time: q.time }]]); if (q.nein) { b1(OP.GEH); zu(nach); } } setz(nein); if (q.nein) { b1(OP.ZURUECK); schritte(q.nein); } setz(nach); }) })),
    ausloeser: r.ausloeser.map(q => ({ zone: q.zone, idle: q.idle, merker: q.immer ? 0xffff : M('trig:' + q.id), ein: eintrag(q.w), ...B(q.bed) })) }; });
function halt(q) { throw new Error('Tür ohne Ziel ' + js(q)); }
for (let i = 0; i < nachher.length; i++) { setz(nachher[i][0]); nachher[i][1](); b1(OP.ENDE); }
for (const [i, m] of offenM) { if (!marken.has(m)) throw new Error('Sprung ins Leere'); const z = marken.get(m); code[i] = z & 255; code[i + 1] = z >> 8; }
if (code.length > 0xfff0) throw new Error('Handlung zu groß für eine Bank'); const st = m => m === null ? 0 : marken.get(m), auf = q => ({ ...q, ein: q.ein === null ? null : st(q.ein), bed: q.bed === undefined ? 0 : st(q.bed) });
if (code[0] !== OP.ENDE) throw new Error('am Anfang steht kein Ende'); // Adresse 0 heißt überall: nichts, oder immer
const merkFremd = M('hint:pl'); if (M('hint:uk') !== merkFremd + 1) throw new Error('Merker');
const NAME = WER.map(w => { if (!w) return { t: ['', ''], merker: 0xffff }; const n = GE.namen[w]; if (n === undefined) throw new Error('kein Name: ' + w); const k = knapp(n); if (!Array.isArray(k)) return { t: [k, k], merker: 0xffff }; if (k[2].length !== 2 || k[2].some(Array.isArray)) throw new Error('Name ' + w); return { t: k[2], merker: M(k[1]) }; });
const KL = (t, s = 'r', o = { max: 1 }) => text(t, s, o), KA = {
  name: KL(GE.raeume[0].name), start: text(raum.start.card, 'b', { mitte: true, max: 4 }), ende: text('Hier endet die Probe.\nIm Spiel geht es jetzt weiter\nmit dem Fuhrwerk ins Tal der Tycha.', 'b', { mitte: true, max: 4 }), fremd: KL('Sie verstehen kein Wort. Das war polnisch.', 'i'), uebersetzt: KL('übersetzt:', 'b') };
if (KL('Sie verstehen kein Wort. Das war ruthenisch.', 'i') !== KA.fremd + 2) throw new Error('Reihenfolge der Texte');
const fest = { ...KA, gesperrt: Object.fromEntries([...new Set(RAEUME.raeume.flatMap(r => r.aus.flatMap(q => q.hinweis.filter(Boolean))))].map(s => [s, text(s, 'r', { max: 3 })])),
  hier: KL('Hier sind Sie. '), fuss: KL('zu Fuß. Ankunft: '), punkt: KL('.'), gehen: KL('A  Hingehen      B  Hierbleiben'), bleiben: KL('B  Hierbleiben'), unterwegs: KL('Unterwegs …', 'i'),
  orte: KARTE.orte.map(q => KL(q.name, 'b')), dauer: Object.fromEntries([...new Set(KARTE.wege.flat().filter(Boolean).map(w => w.dauer))].map(s => [s, KL(s)])),
  rund: text('Rundgang durchs Tal', 'b', { mitte: true, max: 1 }), raeume: Object.fromEntries(RAEUME.raeume.map(r => [r.raum, KL(r.raum === 'dorf' ? 'Das Dorf Hlyboke' : r.name)])), zeiten: RAEUME.zeiten.map(z => KL(z[0].toUpperCase() + z.slice(1))), neu: text('Neues Spiel', 'b', { mitte: true, max: 1 }), unter: text('Galizien, Herbst 1900', 'i', { mitte: true, max: 1 }), ansichten: ANSICHT.map(v => text(raum.ansichten[v], 'i', { mitte: true, max: 2 })) };
const namen = NAME.map(n => ({ merker: n.merker, text: n.t.map(t => text(t, 'b', { max: 1, W: 110 })), breit: n.t.map(t => t ? breit(t, 'b') : 0) }));
fs.writeFileSync(path.join(Z, 'handlung.json'), JSON.stringify({ OP, code, texte, merker: [...merker.keys()], werte: Object.fromEntries([...werte].map(([k, i]) => [k, { nr: i, werte: GE.werte[k] }])), wer: WER, namen, fest, merkFremd, nichts: st(nichts), nichts_nein: st(nie0), raeume: R.map(r => ({ ...r, betreten: st(r.betreten), dinge: r.dinge.map(auf), sitze: r.sitze.map(auf), leute: r.leute.map(auf), tueren: r.tueren.map(auf), ausloeser: r.ausloeser.map(auf) })) }));
console.log(`Handlung: ${code.length} Byte Befehle, ${texte.length} Texte, ${texte.reduce((a, q) => a + q.b.length, 0)} Zeichen, ${merker.size} Merker, ${werte.size} Zähler, ${WER.length - 1} Personen. Noch ohne Wirkung: ${Object.entries(offenArt).map(q => q.join(' ')).join(', ')}`);
