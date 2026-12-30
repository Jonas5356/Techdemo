'use strict';
/* Übersetzt Gespräche und Bedingungen aus dem Spiel in Befehle für das SNES.
   Der Quelltext wird gelesen, nicht ausgeführt: Was feststeht, wird ausgerechnet, was vom Spielstand abhängt, wird zu einer Bedingung.
   Unbekanntes bricht mit einer Meldung ab, damit nichts still verloren geht. */
const fs = require('fs'), path = require('path'), acorn = require('acorn'), Z = path.join(__dirname, 'zwischen'), JS = path.join(__dirname, '..', 'js');
const quelle = fs.readFileSync(path.join(JS, 'rooms.js'), 'utf8'), baum = acorn.parse(quelle, { ecmaVersion: 2022, locations: true }), raum = JSON.parse(fs.readFileSync(path.join(Z, 'raum.json'))), RAEUME = JSON.parse(fs.readFileSync(path.join(Z, 'raeume.json'))), KARTE = JSON.parse(fs.readFileSync(path.join(Z, 'karte.json'))), SCHRIFT = JSON.parse(fs.readFileSync(path.join(Z, 'schrift.json')));
const halt = (n, was) => { throw new Error(`rooms.js:${n && n.loc ? n.loc.start.line : '?'} ${was}${n && n.type ? ' (' + n.type + ')' : ''}`); };

/* ---------- Rechnen mit dem Quelltext ---------- */
class Umg { constructor(auf) { this.auf = auf; this.m = new Map(); } hol(k) { return this.m.has(k) ? this.m.get(k) : this.auf ? this.auf.hol(k) : undefined; } }
const spaeter = (n, u) => ({ $spaeter: n, u }), wert = v => { if (v && v.$spaeter) { if (!v.fertig) { v.v = ev(v.$spaeter, v.u); v.fertig = 1; } return v.v; } return v; };
const offen = v => !!(v && typeof v === 'object' && (v.$bed || v.$wenn || v.$reihum || v.$zaehl));
const nicht = b => b[0] === 'nicht' ? b[1] : ['nicht', b];
const rufe = (f, args, n) => { if (!f || !f.$fn) halt(n, 'kein Aufruf möglich'); const u = new Umg(f.u); f.$fn.params.forEach((p, i) => { if (p.type !== 'Identifier') halt(p, 'Parameter'); u.m.set(p.name, args[i]); }); if (f.$fn.body.type === 'BlockStatement') halt(f.$fn, 'Funktion mit Anweisungen'); return ev(f.$fn.body, u); };
function ev(n, u) {
  switch (n.type) {
    case 'Literal': return n.value;
    case 'TemplateLiteral': return n.quasis.map((q, i) => q.value.cooked + (n.expressions[i] ? String(ev(n.expressions[i], u)) : '')).join('');
    case 'Identifier': { if (n.name === 'undefined') return undefined; const v = u.hol(n.name); if (v === undefined && !['undefined'].includes(n.name)) { if (['G', 'S', 'Math', 'Object'].includes(n.name)) return { $name: n.name }; halt(n, 'unbekannt: ' + n.name); } return wert(v); }
    case 'ArrowFunctionExpression': return { $fn: n, u };
    case 'ArrayExpression': return n.elements.flatMap(e => { if (e.type !== 'SpreadElement') return [ev(e, u)]; const v = ev(e.argument, u); if (!Array.isArray(v)) halt(e, 'Ausbreiten'); return v; });
    case 'ObjectExpression': { const o = {}; for (const p of n.properties) { if (p.type === 'SpreadElement') { Object.assign(o, ev(p.argument, u)); continue; } const k = p.computed ? ev(p.key, u) : p.key.name ?? p.key.value; o[k] = p.kind === 'get' ? { $hol: p.value, u } : ev(p.value, u); } return o; }
    case 'UnaryExpression': { if (n.operator === 'typeof') { const v = ev(n.argument, u); return v && v.$fn ? 'function' : typeof v; } const v = ev(n.argument, u); if (n.operator === '!') return v && v.$bed ? { $bed: nicht(v.$bed) } : offen(v) ? halt(n, 'Verneinung') : !v; if (n.operator === '-') return -v; return halt(n, n.operator); }
    case 'BinaryExpression': {
      // (S.flags.x = (S.flags.x || 0) + 1) % 3  →  der Reihe nach
      if (n.operator === '%' && n.left.type === 'AssignmentExpression') { const z = n.left.left, k = z.property.name, soll = `(S.flags.${k} || 0) + 1`; if (quelle.slice(n.left.right.start, n.left.right.end) !== soll) halt(n, 'Zähler'); return { $zaehl: k, n: ev(n.right, u) }; }
      const a = ev(n.left, u), b = ev(n.right, u); if (offen(a) || offen(b)) halt(n, 'Rechnung mit Spielstand'); switch (n.operator) { case '===': return a === b; case '!==': return a !== b; case '+': return a + b; case '-': return a - b; case '*': return a * b; case '/': return a / b; case '<': return a < b; case '>': return a > b; } return halt(n, n.operator); }
    case 'LogicalExpression': { const a = ev(n.left, u); if (a && a.$bed) { const b = ev(n.right, u); if (!b || !b.$bed) halt(n, 'Verknüpfung'); return { $bed: [n.operator === '&&' ? 'und' : 'oder', a.$bed, b.$bed] }; } return n.operator === '&&' ? a && ev(n.right, u) : n.operator === '||' ? a || ev(n.right, u) : a ?? ev(n.right, u); }
    case 'ConditionalExpression': { const t = ev(n.test, u); if (t && t.$bed) return { $wenn: t.$bed, ja: ev(n.consequent, u), nein: ev(n.alternate, u) }; if (offen(t)) halt(n, 'Bedingung'); return ev(t ? n.consequent : n.alternate, u); }
    case 'MemberExpression': {
      const roh = quelle.slice(n.start, n.end); if (roh === 'G.player.seat') return { $bed: ['sitzt'] }; if (/^G\.S\.flags\.|^S\.flags\./.test(roh) && !n.computed) return { $bed: ['merker', n.property.name] };
      const o = ev(n.object, u), k = n.computed ? ev(n.property, u) : n.property.name; if (k && k.$zaehl) { if (!Array.isArray(o) || o.length !== k.n) halt(n, 'Auswahl'); return { $reihum: k.$zaehl, werte: o }; } if (!o || o.$name) halt(n, 'unbekannt: ' + roh); return wert(o[k]); }
    case 'CallExpression': {
      const roh = quelle.slice(n.callee.start, n.callee.end); if (roh === 'G.flag') { const k = ev(n.arguments[0], u); if (typeof k !== 'string') halt(n, 'Merker'); return { $bed: ['merker', k] }; }
      if (roh === 'api.toast') return { $toast: ev(n.arguments[0], u) }; return rufe(ev(n.callee, u), n.arguments.map(a => ev(a, u)), n); }
  }
  return halt(n, 'nicht umgesetzt');
}

/* ---------- rooms.js: Konstanten und die drei Tabellen ---------- */
const haupt = baum.body.find(b => b.type === 'ExpressionStatement' && b.expression.type === 'CallExpression').expression.callee.body.body, U = new Umg(null), TAB = {};
for (const b of haupt) {
  if (b.type === 'VariableDeclaration') for (const d of b.declarations) U.m.set(d.id.name, spaeter(d.init, U));
  else if (b.type === 'ExpressionStatement' && b.expression.type === 'AssignmentExpression') { const n = b.expression, k = quelle.slice(n.left.start, n.left.end); if (['G.ROOMS', 'G.TALK', 'G.NAMES'].includes(k)) TAB[k.slice(2)] = n.right; }
}
const glied = (n, k) => { const e = n.type === 'ArrayExpression' ? n.elements[k] : (n.properties.find(p => (p.key.name ?? p.key.value) === k) || {}).value; return e || halt(n, 'fehlt: ' + k); };
const RAUM = glied(TAB.ROOMS, raum.raum), sagt = id => ev(glied(TAB.TALK, id), U), NAMEN = ev(TAB.NAMES, U);

/* ---------- Texte: Zeichen, Umbruch, Seiten ---------- */
const NR = new Map(SCHRIFT.zeichen.map((c, i) => [c, i + 8])), TASTEN = [[/\bE drücken\b/g, 'A drücken']], texte = [], textNr = new Map(), umbr = { seiten: 0, zeilen: 0 };
const breit = (t, s) => [...t].reduce((a, c) => { const g = SCHRIFT.schrift[s][c]; if (!g) throw new Error(`Zeichen fehlt in der Schrift: ${c} in „${t}“`); return a + g[0]; }, 0);
function zeilen(t, s, W) { const out = []; for (const abs of t.split('\n')) { let z = ''; for (const w of abs.split(' ')) { const q = z ? z + ' ' + w : w; if (breit(q, s) <= W) z = q; else { if (!z) throw new Error('Wort zu breit: ' + w); out.push(z); z = w; } } out.push(z); } return out; }
// Schnitt: r gerade, i schräg, b fett. ENDE 0, ZEILE 1, SEITE 2, EINRÜCKEN 3 n
function text(t, s = 'r', o = {}) {
  for (const [a, b] of TASTEN) t = t.replace(a, b); const W = o.W || 224, max = o.max || 4, key = [t, s, W, max, !!o.mitte].join('|'); if (textNr.has(key)) return textNr.get(key);
  let z = zeilen(t, s, W), seiten = [z];
  if (z.length > max) { // zu lang: an Satzenden trennen, damit keine Seite mitten im Satz abreißt
    if (o.max === undefined || o.seiten) { const saetze = t.match(/[^.?!…:]+(?:[.?!…:]+[“”»)]*\s*|$)/g).map(q => q.trim()).filter(Boolean); seiten = []; let akt = ''; for (const q of saetze) { const v = akt ? akt + ' ' + q : q; if (zeilen(v, s, W).length <= max) akt = v; else { if (!akt) throw new Error('Satz länger als eine Seite: ' + q); seiten.push(zeilen(akt, s, W)); akt = q; } } seiten.push(zeilen(akt, s, W)); if (seiten.flat().join(' ') !== z.join(' ') && seiten.flat().join('').replace(/ /g, '') !== t.replace(/ /g, '')) throw new Error('Text verändert: ' + t); }
    else throw new Error(`passt nicht in ${max} Zeilen: ${t}`); }
  const b = []; seiten.forEach((q, i) => { if (i) b.push(2); q.forEach((l, k) => { if (k) b.push(1); if (o.mitte) b.push(3, Math.round((W - breit(l, s)) / 2)); for (const c of l) b.push(NR.get(c)); }); }); b.push(0);
  umbr.seiten += seiten.length; umbr.zeilen = Math.max(umbr.zeilen, ...seiten.map(q => q.length)); texte.push({ t, b, z: Math.max(...seiten.map(q => q.length)), seiten: seiten.length }); textNr.set(key, texte.length - 1); return texte.length - 1;
}

/* ---------- Befehle ---------- */
const OP = { ENDE: 0, SAG: 1, FRAG: 2, MERKE: 3, FALSCH: 4, WAHR: 5, GEH: 6, RUF: 7, HINWEIS: 8, ANSICHT: 9, NOTIZ: 10, REIHUM: 11, STEHT: 12, LAMPE: 13, SCHLUSS: 14, GLOBUS: 15, SITZT: 16 };
const code = [], marken = new Map(), offenM = [], merker = new Map(), reihen = new Map(), unter = new Map(), WER = ['', 'me', ...raum.leute.map(l => l.id)], ANSICHT = Object.keys(raum.ansichten); let mNr = 0, fragNr = 0;
const neu = () => ++mNr, setz = m => marken.set(m, code.length), b1 = v => code.push(v & 255), b2 = v => code.push(v & 255, v >> 8 & 255), zu = m => { offenM.push([code.length, m]); b2(0); }, M = k => { if (!merker.has(k)) merker.set(k, merker.size); return merker.get(k); };
function wenn(bed, falsch) { // springt nach falsch, wenn die Bedingung nicht gilt
  const [a, x, y] = bed, neg = a === 'nicht';
  if (a === 'merker') { b1(OP.FALSCH); b2(M(x)); zu(falsch); } else if (a === 'sitzt') { b1(OP.STEHT); zu(falsch); }
  else if (neg && x[0] === 'merker') { b1(OP.WAHR); b2(M(x[1])); zu(falsch); } else if (neg && x[0] === 'sitzt') { b1(OP.SITZT); zu(falsch); }
  else if (a === 'und') { wenn(x, falsch); wenn(y, falsch); } else if (a === 'oder') { const zwei = neu(), ja = neu(); wenn(x, zwei); b1(OP.GEH); zu(ja); setz(zwei); wenn(y, falsch); setz(ja); }
  else if (neg && x[0] === 'und') wenn(['oder', nicht(x[1]), nicht(x[2])], falsch); else if (neg && x[0] === 'oder') wenn(['und', nicht(x[1]), nicht(x[2])], falsch); else throw new Error('Bedingung ' + a);
}
const bedingung = s => s === undefined ? null : typeof s === 'string' ? s[0] === '!' ? ['nicht', ['merker', s.slice(1)]] : ['merker', s] : s.$fn ? rufe(s, [{ $name: 'S' }]).$bed : s.$bed;
function schritte(v) {
  if (v && v.$fn) v = rufe(v, [{ $name: 'S' }, null]);
  if (v && v.$wenn) { const nein = neu(), aus = neu(); wenn(v.$wenn, nein); schritte(v.ja); b1(OP.GEH); zu(aus); setz(nein); schritte(v.nein); setz(aus); return; }
  if (!Array.isArray(v)) throw new Error('keine Schritte: ' + JSON.stringify(v).slice(0, 200)); for (const s of v) if (s) schritt(s);
}
const KENNT = new Set(['set', 'note', 'view', 'talk', 'do', 'id', 'ask', 'keep', 'auto', 'if', 'then', 'else']);
function sag(wer, t) { const w = WER.indexOf(wer); if (w < 0) throw new Error('unbekannte Person: ' + wer); b1(OP.SAG); b1(w); b2(text(t, w < 2 ? 'i' : 'r')); }
function schritt(s) {
  if (Array.isArray(s)) { const [wer, t, o] = s; if (o) throw new Error('fremdsprachige Zeile, noch nicht umgesetzt: ' + t); if (t && t.$reihum) { if (!reihen.has(t.$reihum)) reihen.set(t.$reihum, reihen.size); const aus = neu(), ms = t.werte.map(neu); b1(OP.REIHUM); b1(reihen.get(t.$reihum)); b1(ms.length); ms.forEach(zu); t.werte.forEach((q, i) => { setz(ms[i]); sag(wer, q); b1(OP.GEH); zu(aus); }); setz(aus); return; } return sag(wer, t); }
  for (const k of Object.keys(s)) if (!KENNT.has(k)) throw new Error('unbekannter Schritt: ' + k + ' ' + JSON.stringify(s).slice(0, 120));
  if (s.ask) return frage(s);
  if (s.talk) return ruf(s.talk);
  if (s.set) { for (const k of typeof s.set === 'string' ? [s.set] : Object.keys(s.set)) { b1(OP.MERKE); b2(M(k)); } return; }
  if (s.note) { b1(OP.NOTIZ); b2(M('notiz:' + s.note.id)); b2(text('Ins Gutachten eingetragen: ' + s.note.name, 'r', { max: 3 })); return; }
  if (s.if !== undefined) { const nein = neu(), aus = neu(); wenn(bedingung(s.if), nein); schritte(s.then || []); b1(OP.GEH); zu(aus); setz(nein); schritte(s.else || []); setz(aus); return; }
  if (s.view) { b1(OP.ANSICHT); b1(ANSICHT.indexOf(s.view)); return; }
  if (s.do) { const r = rufe(s.do, [{ $name: 'S' }, { $name: 'api' }]); if (!r || !r.$toast) throw new Error('do: nur api.toast'); b1(OP.HINWEIS); b2(text(r.$toast, 'r', { max: 3 })); return; }
  throw new Error('leerer Schritt ' + JSON.stringify(s));
}
function ruf(id) { if (!unter.has(id)) unter.set(id, { m: neu(), v: sagt(id) }); b1(OP.RUF); zu(unter.get(id).m); }
const fragen = new Map(); // dieselbe Frage nur einmal ablegen
function frage(s) {
  if (fragen.has(s)) { b1(OP.RUF); zu(fragen.get(s)); return; }
  const m = neu(), nach = neu(); fragen.set(s, m); b1(OP.RUF); zu(m); b1(OP.GEH); zu(nach); setz(m); const aus = neu(), opt = s.ask.map(([t, w, ende, bed]) => ({ t, w, ende, bed: bedingung(bed), m: neu() })); if (s.auto) throw new Error('auto');
  if (opt.length > 7) throw new Error('mehr als sieben Antworten'); b1(OP.FRAG); b1(opt.length);
  for (const o of opt) { let b = 0xffff; if (o.bed) { const neg = o.bed[0] === 'nicht', g = neg ? o.bed[1] : o.bed; if (g[0] !== 'merker') throw new Error('Bedingung einer Antwort'); b = M(g[1]) | (neg ? 0x8000 : 0); } b2(o.ende || s.keep ? 0xffff : M('seen:' + (s.id || '') + '|' + o.t)); b2(b); b2(text(o.t, 'r', { W: 210, max: 1 })); zu(o.m); }
  zu(aus); for (const o of opt) { setz(o.m); schritte(o.w); b1(OP.GEH); zu(o.ende ? aus : m); } setz(aus); b1(OP.ENDE); setz(nach);
}
const eintrag = v => { const m = neu(); setz(m); if (typeof v === 'function') v(); else schritte(v); b1(OP.ENDE); return m; };

/* ---------- der Raum ---------- */
const SIGNAL = { clock: () => { }, globe: () => b1(OP.GLOBUS) }, ein = {};
ein.nichts = eintrag([]);
ein.betreten = eintrag(ev(glied(RAUM, 'onEnter'), U));
ein.dinge = raum.inter.map(q => eintrag(() => {
  if (q.act === 'lamp') { b1(OP.LAMPE); return; } const o = glied(glied(RAUM, q.quelle[0]), q.quelle[1]), hat = k => o.properties.some(p => p.key && p.key.name === k); if (q.act) { if (!SIGNAL[q.act]) throw new Error('Signal ' + q.act); SIGNAL[q.act](); }
  if (hat('steps')) schritte(ev(glied(o, 'steps'), U)); else { const t = ev(glied(o, 'say'), U); if (t !== q.say) throw new Error('Text passt nicht zum Ding: ' + t); schritte([['', t]]); } }));
ein.leute = raum.leute.map(l => eintrag(() => ruf(l.id)));
ein.sitze = raum.sitze.map(q => eintrag(() => { const aus = neu(); if (q.onIf) wenn(bedingung(q.onIf), aus); schritte(q.onSit); setz(aus); }));
{ const t = ev(glied(glied(RAUM, 'doors'), 0), U); ein.tuer = eintrag(() => { const nein = neu(), aus = neu(); wenn(bedingung(t.if), nein); b1(OP.SCHLUSS); b1(OP.GEH); zu(aus); setz(nein); schritte(t.no); setz(aus); }); }
for (const q of unter.values()) { if (q.fertig) continue; q.fertig = 1; setz(q.m); schritte(q.v); b1(OP.ENDE); }
for (const [i, m] of offenM) { if (!marken.has(m)) throw new Error('Sprung ins Leere'); const z = marken.get(m); code[i] = z & 255; code[i + 1] = z >> 8; }
const stelle = m => marken.get(m), fest = { name: text(ev(glied(RAUM, 'name'), U), 'r', { max: 1 }), start: text(raum.start.card, 'b', { mitte: true, max: 4 }),
  ende: text('Hier endet die Probe.\nIm Spiel geht es jetzt weiter\nmit der Lokalbahn nach Turzany.', 'b', { mitte: true, max: 4 }), gesperrt: Object.fromEntries([...new Set(RAEUME.raeume.flatMap(r => r.aus.flatMap(q => q.hinweis.filter(Boolean))))].map(s => [s, text(s, 'r', { max: 3 })])),
  hier: text('Hier sind Sie. ', 'r', { max: 1 }), fuss: text('zu Fuß. Ankunft: ', 'r', { max: 1 }), punkt: text('.', 'r', { max: 1 }), gehen: text('A  Hingehen      B  Hierbleiben', 'r', { max: 1 }), bleiben: text('B  Hierbleiben', 'r', { max: 1 }), unterwegs: text('Unterwegs …', 'i', { max: 1 }),
  orte: KARTE.orte.map(q => text(q.name, 'b', { max: 1 })), dauer: Object.fromEntries([...new Set(KARTE.wege.flat().filter(Boolean).map(w => w.dauer))].map(s => [s, text(s, 'r', { max: 1 })])),
  rund: text('Rundgang durchs Tal', 'b', { mitte: true, max: 1 }), raeume: Object.fromEntries(RAEUME.raeume.map(r => [r.raum, text(r.raum === 'dorf' ? 'Das Dorf Hlyboke' : r.name, 'r', { max: 1 })])), zeiten: RAEUME.zeiten.map(z => text(z[0].toUpperCase() + z.slice(1), 'r', { max: 1 })), neu: text('Neues Spiel', 'b', { mitte: true, max: 1 }), unter: text('Galizien, Herbst 1900', 'i', { mitte: true, max: 1 }), ansichten: ANSICHT.map(v => text(raum.ansichten[v], 'i', { mitte: true, max: 2 })), namen: WER.map(w => text(w ? NAMEN[w] : '', 'b', { max: 1, W: 110 })) };
fs.writeFileSync(path.join(Z, 'handlung.json'), JSON.stringify({ OP, code, texte, merker: [...merker.keys()], reihen: reihen.size, wer: WER, fest, namenBreite: WER.map(w => w ? breit(NAMEN[w], 'b') : 0), ein: { nichts: stelle(ein.nichts), betreten: stelle(ein.betreten), dinge: ein.dinge.map(stelle), leute: ein.leute.map(stelle), sitze: ein.sitze.map(stelle), tuer: stelle(ein.tuer) } }));
console.log(`Handlung: ${code.length} Byte Befehle, ${texte.length} Texte, ${texte.reduce((a, q) => a + q.b.length, 0)} Zeichen, ${merker.size} Merker, längster Text ${Math.max(...texte.map(q => q.seiten))} Seiten`);
