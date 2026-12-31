'use strict';
/* Holt Gespräche, Beschreibungen und Szenen aus dem Spiel. Die Funktionen des Spiels laufen dabei wirklich, aber an einem Spielstand, der jede Abfrage bemerkt:
   Hängt etwas von einem Merker ab, wird es mit jedem Wert durchprobiert, den dieser Merker haben kann. Welche Werte das sind, ergibt sich aus den Räumen selbst,
   deshalb läuft alles so lange von vorn, bis keine neuen dazukommen. Was niemand setzt, gilt als nie geschehen.
   Unbekanntes bricht mit einer Meldung ab. Schreibt zwischen/gespraeche.json, daraus macht handlung.js Befehle.
   Aufruf mit Raumnamen (raum:tageszeit): nur prüfen, ob alles verstanden wird */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), Z = path.join(__dirname, 'zwischen');
// Räume der Handlung mit der Tageszeit, zu der man dort ist
const RAEUME = [['kanzlei', 'vormittag'], ['zug', 'mittag'], ['bahnhof', 'nachmittag'], ['wartesaal', 'nachmittag']];
const wahl = process.argv.slice(2).map(a => a.split(':')), liste = wahl.length ? wahl : RAEUME;
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => { console.log('FEHLER', e.message); process.exitCode = 1; });
  await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__ready);
  const r = await p.evaluate(RAEUME => {
    const echt = G.S, halt = t => { throw new Error(t); };
    /* ---------- der Spielstand, der alles bemerkt ---------- */
    const WERTE = new Map(); let mehr = true, spur = null, letzte = ''; // je Schlüssel die möglichen Werte, der erste gilt am Anfang
    const KREIS = 12; let weiter = 0; // Zähler laufen im Kreis: Nach zwölf geht es wieder bei eins los. Am Ende wird geprüft, dass es dem Spiel gleich ist
    const norm = v => v === false || v === null ? undefined : v === true ? 1 : typeof v === 'number' && v > KREIS ? (v - 1) % KREIS + 1 : v, gleich = (a, b) => a === b, runde = v => typeof v === 'number' && v > 1 ? v + weiter : v, kenn = (k, v) => { let W = WERTE.get(k); if (!W) WERTE.set(k, W = [undefined]); v = norm(v); let i = W.findIndex(w => gleich(w, v)); if (i < 0) { if (W.length > 16) halt('zu viele Werte: ' + k); i = W.push(v) - 1; mehr = true; letzte = k; } return i; };
    const lies = k => { if (!spur) halt('Abfrage außer der Reihe: ' + k); if (k in spur.neu) return spur.neu[k]; const W = WERTE.get(k) || [undefined]; if (k in spur.weiss) return runde(W[spur.weiss[k]]); if (W.length === 1) return W[0];
      const i = spur.pfad.length < spur.weg.length ? spur.weg[spur.pfad.length] : 0; spur.pfad.push(i); spur.gelesen.push([k, W.length]); spur.weiss[k] = i; return runde(W[i]); };
    const setze = (k, v) => { if (!spur) halt('Merker außer der Reihe: ' + k); kenn(k, v); spur.neu[k] = v; spur.tat.push(['setz', k, WERTE.get(k).findIndex(w => gleich(w, norm(v)))]); };
    const FREI = new Set(['toJSON', 'then', 'constructor', 'length']);
    const flags = new Proxy({}, { get: (_, k) => typeof k === 'symbol' || FREI.has(k) ? undefined : lies(k), set: (_, k, v) => (setze(k, v), true), deleteProperty: (_, k) => (setze(k, undefined), true), has: (_, k) => lies(k) !== undefined, ownKeys: () => halt('alle Merker aufzählen') });
    const fach = v => new Proxy({}, { get: (_, k) => typeof k === 'symbol' ? undefined : lies(v + k), set: (_, k, w) => (setze(v + k, w), true), deleteProperty: (_, k) => (setze(v + k, undefined), true) });
    let RAUM = null, ZEIT = null; const FEST = { day: 0, stich: null, zug: null, bitten: fach('bitte:'), words: fach('wort:'), mess: null, fuenf: null, neu: {}, briefe: [], herr: 0, entwurf: null, wege: null, schrift: {} };
    const stand = new Proxy({}, { get: (_, k) => { if (typeof k === 'symbol') return undefined; if (k === 'flags') return flags; if (k === 'room') return RAUM; if (k === 'time') return ZEIT; if (k === 'clock') return { morgen: 420, vormittag: 570, mittag: 720, nachmittag: 930, abend: 1080, nacht: 1290 }[ZEIT]; if (k === 'companion') return lies('*begleiter') ?? null;
      if (k === 'notes') return { some: f => halt('Gutachten durchsuchen') }; if (k in FEST) return FEST[k]; return halt('Spielstand: ' + k); }, set: (_, k, v) => { if (v === FEST[k] && v !== undefined) return true; if (k === 'companion') setze('*begleiter', v); else if (k === 'day') spur.tat.push(['tag', v]); else halt('Spielstand setzen: ' + k); return true; } });
    const tu = (art, ...a) => { if (!spur) halt('Tat außer der Reihe: ' + art); spur.tat.push([art, ...a]); };
    // f laufen lassen und alle Wege durchprobieren. Ergebnis: Baum aus ['wenn', Schlüssel, [je Wert ein Ast]] und Blättern
    const erkunde = (f, blatt) => { const geh = weg => { const alt = spur; spur = { weg, pfad: [], gelesen: [], neu: {}, weiss: {}, tat: [] }; let v, s; try { v = f(); s = spur; } finally { spur = alt; }
        if (s.pfad.length === weg.length) return blatt(v, s.tat); const [k, n] = s.gelesen[weg.length]; return ['wenn', k, [...Array(n).keys()].map(i => geh([...weg, i]))]; }; return geh([]); };
    const api = new Proxy({}, { get: (_, k) => k === 'toast' ? t => tu('hinweis', t) : k === 'sync' ? () => tu('da') : k === 'face' ? (a, d) => tu('blick', a.id, typeof d === 'number' ? d : d.id) : k === 'player' ? G.player : ['klang', 'spur'].includes(k) ? () => { } : halt('api.' + k) });
    /* ---------- Schritte lesen ---------- */
    const FRAGEN = new Map(), fragen = [], UNTER = new Map(), unter = {}, woerter = {}; let nr = 0;
    const SCHLICHT = { sound: 'klang', note: 'notiz', learn: 'lern', view: 'ansicht', walk: 'geh', face: 'blick', wait: 'warte', pose: 'haltung', sit: 'sitz', stand: 'steh', hide: 'weg', show: 'zeig', sync: 'da', hut: 'hut', drive: 'fahr', brake: 'bremse', amb: 'stimmung', go: 'raum', time: 'zeit', lantern: 'laterne', card: 'karte' };
    const KENNT = new Set([...Object.keys(SCHLICHT), 'talk', 'ask', 'id', 'keep', 'auto', 'als', 'do', 'set', 'if', 'then', 'else', 'companion', 'pass', 'um', 'blende', 'nowait', 'speed', 'quiet', 'herr']);
    const NAMEN = {}, name = w => { if (w && !(w in NAMEN)) { NAMEN[w] = null; NAMEN[w] = erkunde(() => G.NAMES[w] || w, v => v); } return w; };
    const eins = b => { if (!Array.isArray(b)) return b; const k = b[2].map(eins); return k.every(q => typeof q === 'boolean' && q === k[0]) ? k[0] : ['wenn', b[1], k]; };
    const bed = c => c === undefined ? true : eins(erkunde(() => G.cond(c), v => !!v));
    const zeile = ([wer, t, o]) => { name(wer); if (typeof t !== 'string') halt('Zeile ohne Text ' + JSON.stringify([wer, t])); if (!o || !o.lang) return ['sag', wer, t, null]; const q = !o.still && wer !== 'me' && G.satz(t), trs = Object.assign({}, o.trs || {}); if (o.tr) trs[o.by || 'ostrowski'] = o.tr;
      return erkunde(() => { const A = Object.assign({}, trs); if (q) { if (WERTE.get('ioann_da') && !A.ioann) A.ioann = q.wahr; if (G.flag('gestanden')) A.ostrowski = q.wahr; } delete A[wer]; return Object.keys(A).map(by => { name(by); const u = G.uebersetzt(t, by, A[by]); return [by, u.text, !!u.weg]; }); }, v => ['sag', wer, t, { lang: o.lang, still: !!o.still, satz: q ? q.o : null, trs: v }]); };
    const tief = { n: 0 };
    function liste(v, tat = []) { // Schrittliste → Liste von Knoten
      const out = tat.map(q => q.slice()); if (!Array.isArray(v)) halt('keine Schritte: ' + JSON.stringify(v)); if (++tief.n > 60) halt('zu tief verschachtelt'); for (const s of v) if (s) schritt(s, out); tief.n--; return out; }
    const schritte = v => typeof v === 'function' ? [erkunde(() => v(G.S), (w, tat) => liste(w, tat))] : liste(v);
    function schritt(s, out) {
      if (Array.isArray(s)) return void out.push(zeile(s)); for (const k of Object.keys(s)) if (!KENNT.has(k)) halt('unbekannter Schritt ' + k + ' ' + JSON.stringify(s).slice(0, 160));
      if (s.ask) return void out.push(['frag', frage(s)]); if (s.talk) return void out.push(['ruf', rede(s.talk)]);
      if (s.set) { const alt = spur; spur = { weg: [], pfad: [], gelesen: [], neu: {}, weiss: {}, tat: [] }; if (typeof s.set === 'string') G.set(s.set); else Object.assign(G.S.flags, s.set); out.push(...spur.tat); spur = alt; return; }
      if (s.if !== undefined) { const c = bed(s.if), ja = c === false ? [] : liste(s.then || []), nein = c === true ? [] : liste(s.else || []); out.push(['falls', c, ja, nein]); return; }
      if (s.do) return void out.push(erkunde(() => s.do(G.S, api), (_, tat) => tat));
      if (s.companion !== undefined) { kenn('*begleiter', s.companion || undefined); out.push(['setz', '*begleiter', kenn('*begleiter', s.companion || undefined)], ['da']); return; }
      if (s.pass !== undefined) return void out.push(['blende', s.pass, s.um ? erkunde(() => s.um(G.S, api), (_, tat) => tat) : []]); if (s.blende) return void out.push(['blende', null, erkunde(() => s.blende(G.S, api), (_, tat) => tat)]); if (s.herr) return void out.push(['herr', s.herr]);
      for (const k in SCHLICHT) if (s[k] !== undefined) { if (k === 'learn') for (const [w, l, de, x] of s.learn) { woerter[w] = { lang: l, de, x: x || 0, formen: G.formen(w) }; kenn('wort:' + w, 1); } out.push([SCHLICHT[k], s[k], ...(k === 'go' ? [{ card: s.card || null, time: s.time || null, quiet: !!s.quiet }] : s.speed || s.nowait ? [{ tempo: s.speed || null, sofort: !!s.nowait }] : [])]); return; }
      halt('leerer Schritt ' + JSON.stringify(s)); }
    function frage(s) { if (FRAGEN.has(s)) return FRAGEN.get(s); const n = fragen.length; FRAGEN.set(s, n); fragen.push(null); name(s.als || 'me');
      const q = { als: s.als || 'me', auto: !!s.auto, opt: s.ask.map(o => [o, bed(o[3])]).filter(q => q[1] !== false).map(([o, c]) => ({ t: o[0], ende: !!o[2], seen: o[2] || s.keep ? null : 'seen:' + (s.id || '') + '|' + o[0], bed: c, w: schritte(o[1]) })) }; for (const o of q.opt) if (o.seen) kenn(o.seen, 1); fragen[n] = q; return n; }
    function rede(id) { const k = id + '@' + RAUM; if (!UNTER.has(k)) { UNTER.set(k, 1); unter[k] = null; const t = G.TALK[id]; if (!t) halt('kein Gespräch: ' + id); name(id);
        unter[k] = typeof t === 'function' ? [erkunde(() => t(G.S, { id, def: (ERZ[RAUM].d.npc || []).find(n => n.id === id) || { id } }), (w, tat) => liste(w, tat))] : t.length === 1 ? liste(t[0]) : halt('Gespräch der Reihe nach: ' + id); } return k; }
    /* ---------- ein Raum ---------- */
    const ERZ = {}; const bauen = (r, z) => { if (!ERZ[r]) { G.S = echt; G.S.time = z; ERZ[r] = G.build(r); } return ERZ[r]; };
    const komp = (it, r) => { if (!it.comp) return []; const k = 'cc:' + r + ':' + it.rect.map(v => v.toFixed(1)).join(','); kenn(k, 1); return Object.entries(it.comp).map(([wer, c]) => ['falls', erkunde(() => G.S.companion === wer && !(wer === 'ostrowski' && G.flag('gestanden')) && !G.S.flags[k], v => !!v), [['setz', k, 1], ...schritte(c)], []]); };
    function raum(r, z) { const R = bauen(r, z), d = R.d; RAUM = r; ZEIT = z; G.S = stand; kenn('entered:' + r, 1);
      const wer = [...(d.npc || [])].map(n => [n, bed(n.if)]).filter(q => q[1] !== false).map(([n, c]) => ({ id: n.id, key: n.key || n.id, bed: c, x: n.x, z: n.z, dir: n.dir || 0, sit: !!n.sit, keyOff: n.keyOff || 0, reach: n.reach || 0, tl: !!n.tl, starr: !!n.starr, rede: G.TALK[n.id] ? rede(n.id) : null }));
      if ((WERTE.get('*begleiter') || []).length > 1) for (const w of WERTE.get('*begleiter')) if (w) { name(w); rede(w); if (d.compTalk) halt('compTalk ' + r); }
      const o = { raum: r, zeit: z, name: d.name, betreten: d.onEnter ? schritte(d.onEnter) : [], start: d.startSeat || null, leute: wer,
        dinge: R.inter.map(it => { const w = [], c = bed(it.if); if (c === false) return null; if (it.steps) w.push(...schritte(it.steps)); else if (it.say) w.push(['sag', '', it.say, null]); if (it.view && !JSON.stringify(w).includes('"ansicht"')) w.push(['ansicht', it.view]); if (it.note) w.push(['notiz', it.note]); w.push(...komp(it, r)); return { rect: it.rect, prio: it.prio || 0, act: it.act || null, nah: !!(it.nah || it.view), bed: c, w }; }),
        sitze: (R.seats || [...(d.obj || []).filter(q => q.seat).map(q => q.seat), ...(d.seats || [])]).map(q => ({ id: q.id, x: q.x, z: q.z, dir: q.dir ?? 0, keyOff: q.keyOff || 0, stand: q.stand, standDir: q.standDir ?? null, reach: q.reach || 0, bed: bed(q.if), w: q.onSit && bed(q.onIf) !== false ? [['falls', bed(q.onIf), schritte(q.onSit), []]] : [] })),
        tueren: R.exits.map(e => [e, bed(e.if)]).map(([e, c]) => ({ rect: e.rect, bed: c, nein: c === true || e.no === undefined ? null : typeof e.no === 'string' ? [['sag', '', e.no, null]] : schritte(e.no), karte: !!e.map, msg: e.msg || null, w: e.steps && c !== false ? schritte(e.steps) : null, to: e.to || null, spawn: Array.isArray(e.spawn) ? e.spawn : null, card: e.card || null, time: e.time || null })),
        ausloeser: [...(d.triggers || []), ...(G.UEBERALL || [])].map(t => [t, bed(t.if)]).filter(q => q[1] !== false).map(([t, c]) => { kenn('trig:' + t.id, 1); return { id: t.id, bed: c, zone: t.zone || null, idle: t.idle ?? null, immer: !!t.immer, taeglich: !!t.taeglich, w: schritte(t.steps) }; }) };
      G.S = echt; return o; }
    const satz0 = G.satz, spieler = G.player, sp = new Proxy({}, { get: (_, k) => k === 'seat' ? lies('*sitzt') || null : k === 'id' ? 'me' : halt('Spielfigur.' + String(k)), set: (_, k) => halt('Spielfigur.' + k) });
    const au = G.au, stumm = new Proxy({}, { get: (_, k) => (...a) => tu('klang', k, ...a) }); G.hat = id => { return !!lies('notiz:' + id); }; G.note = q => halt('note'); const ZT = { sleep: G.sleep, setTime: G.setTime, advance: G.advance, merke: G.merke, save: G.save }; G.sleep = () => tu('schlaf'); G.setTime = t => tu('zeit', t); G.advance = m => tu('vergeht', m); G.merke = () => { };
    G.player = sp; G.au = stumm; kenn('*sitzt', 1); let aus, runden = 0; const lauf = () => { FRAGEN.clear(); fragen.length = 0; UNTER.clear(); for (const k in unter) delete unter[k]; for (const k in NAMEN) delete NAMEN[k]; aus = RAEUME.map(([r, z]) => raum(r, z)); };
    try { do { mehr = false; if (++runden > 24) halt('Merker kommen nicht zur Ruhe: ' + JSON.stringify([...WERTE].filter(q => q[1].length > 2)).slice(0, 900) + ' neu ' + letzte); lauf(); } while (mehr); const vorher = JSON.stringify([aus, fragen, unter]); weiter = KREIS; lauf(); if (mehr || vorher !== JSON.stringify([aus, fragen, unter])) halt('ein Zähler lässt sich nicht im Kreis führen'); } catch (e) { return { fehler: e.stack.split('\n').slice(0, 9).join('\n'), wo: RAUM }; } finally { G.S = echt; G.player = spieler; G.au = au; Object.assign(G, ZT); }
    const besetzt = {}; for (const [w, q] of Object.entries(NAMEN)) besetzt[w] = q;
    return { raeume: aus, fragen, unter, namen: besetzt, woerter, werte: Object.fromEntries([...WERTE].map(([k, v]) => [k, v.map(q => q === undefined ? null : q)])), runden };
  }, liste);
  await b.close(); if (r.fehler) { console.log('Raum', r.wo); console.log(r.fehler); process.exit(1); }
  if (!wahl.length) fs.writeFileSync(path.join(Z, 'gespraeche.json'), JSON.stringify(r)); else fs.writeFileSync(path.join(Z, 'gespraeche_probe.json'), JSON.stringify(r));
  console.log(`Gespräche: ${r.raeume.length} Räume, ${Object.keys(r.unter).length} Gespräche, ${r.fragen.length} Fragen, ${Object.keys(r.werte).length} Merker, ${Object.values(r.werte).filter(v => v.length > 2).length} mit mehr als zwei Werten, ${JSON.stringify(r).length >> 10} KB in ${r.runden} Runden`);
})();
