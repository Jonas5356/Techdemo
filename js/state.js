'use strict';
/* Spielzustand: Merker, Tag und Tageszeit, Begleiter, Gutachten, Wörterbuch. Wird im Browser gespeichert. */
(() => {
  const KEY = 'tycha-save-1';
  const fresh = () => ({ room: null, pos: null, flags: {}, day: 0, time: 'vormittag', companion: null, notes: [], words: {}, seen: {}, herr: 0, briefe: [], entwurf: null, neu: {}, wege: null, mess: null, schrift: {}, bitten: {}, fuenf: null, stich: null, zug: null, lantern: false, clock: 600 });
  G.S = fresh();
  G.flag = k => !!G.S.flags[k];
  G.set = (k, v = true) => { G.S.flags[k] = v; };
  G.newGame = () => { G.S = fresh(); };
  // Wer in welcher Lage ohne Hut dasteht
  G.BAR = { hryts: S => S.room === 'h_hryts' || (S.room === 'dorf' && !G.flag('nacht1')) };
  G.save = () => { if (G.freeRoam) return; try { localStorage.setItem(KEY, JSON.stringify(G.S)); } catch (e) { /* privater Modus */ } };
  G.hasSave = () => { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } };
  G.load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) { G.S = Object.assign(fresh(), s); return true; } } catch (e) { } return false; };
  // Zweiter Spielstand: der Augenblick, bevor der Stichtag begonnen hat
  let vorher = null; const KV = KEY + '-stichtag';
  G.merkeStichtag = () => { vorher = JSON.stringify(G.S); if (G.freeRoam) return; try { localStorage.setItem(KV, vorher); } catch (e) { } };
  G.hatStichtag = () => { try { return !!localStorage.getItem(KV); } catch (e) { return false; } };
  G.vorStichtag = () => { let s = vorher; if (!s) try { s = localStorage.getItem(KV); } catch (e) { } if (!s) return false; G.S = Object.assign(fresh(), JSON.parse(s)); G.save(); return true; };
  G.wipe = () => { try { localStorage.removeItem(KEY); } catch (e) { } };

  // Gutachten: Abschnitte in fester Reihenfolge
  G.SECTIONS = ['Grundlagen', 'Gebäude', 'Grund und Boden', 'Bewegliches', 'Vergleichspreise', 'Anmerkungen'];
  G.note = n => { if (G.S.notes.some(x => x.id === n.id)) return false; G.S.notes.push(Object.assign({ sec: 'Anmerkungen', val: null, day: G.S.day }, n)); return true; };
  G.total = () => G.S.notes.filter(n => n.sec !== 'Vergleichspreise' && typeof n.val === 'number').reduce((a, n) => a + n.val, 0);
  G.zahl = v => String(v).replace(/\B(?=(\d{3})+$)/g, '.');
  G.kronen = v => v == null ? '—' : G.zahl(v) + ' K';

  // Wörterbuch: Original → Bedeutung, nach Sprache
  G.learn = (w, lang, de, x) => { if (G.S.words[w]) return false; G.S.words[w] = x ? { lang, de: '', x } : { lang, de }; return true; }; // x: im Wörterbuch durchgestrichen (1) oder ausgeschabt (2)

  // Uhr im Tal: Minuten seit Mitternacht. Sie läuft nicht von selbst, nur Wege und Warten kosten Zeit.
  G.fehltHeute = () => false; G.stichZeit = () => false; G.ruhig = () => false; G.vogelTal = () => false; G.lichtzug = () => null; G.NEBEN = {}; // js/stichtag.js
  const HOURS = [[300, 'morgen'], [510, 'vormittag'], [690, 'mittag'], [840, 'nachmittag'], [1050, 'abend'], [1200, 'nacht']], START = { morgen: 420, vormittag: 570, mittag: 720, nachmittag: 930, abend: 1080, nacht: 1290 };
  G.timeAt = c => { let l = 'nacht'; for (const [m, n] of HOURS) if (c >= m) l = n; return l; };
  G.setTime = l => { G.S.time = l; G.S.clock = START[l]; G.S.lantern = l === 'nacht'; };
  G.uhrNach = m => { const a = G.S.clock; return G.S.stich ? Math.min(Math.max(a, 1040), a + m) : a + m; }; // Am Morgen danach wird es nicht mehr Abend
  G.advance = m => { const a = G.S.clock, b = G.uhrNach(m);
    if ((a < 300 && b >= 300) || b >= 1740) G.S.day++; G.S.clock = b % 1440; G.S.time = G.timeAt(G.S.clock); G.S.lantern = G.S.time === 'nacht'; };
  G.sleep = () => { if (G.S.clock >= 300) G.S.day++; G.S.clock = 450; G.S.time = 'morgen'; G.S.lantern = false; };
  G.duration = m => { const q = Math.round(m / 5) * 5, h = Math.floor(q / 60), r = q % 60; return (h ? h + (h === 1 ? ' Stunde' : ' Stunden') : '') + (h && r ? ' ' : '') + (r ? r + ' Minuten' : ''); };

  // Tageszeiten: Umgebungslicht (Multiplikation), Farbstimmung, Vignette
  G.TIMES = {
    morgen: { amb: [236, 236, 248], ambIn: [206, 204, 220], grade: 'rgba(190,210,255,.22)', vig: .4, label: 'Morgen' },
    vormittag: { amb: [255, 252, 246], ambIn: [222, 214, 210], grade: 'rgba(255,226,200,.22)', vig: .38, label: 'Vormittag' },
    mittag: { amb: [255, 254, 250], ambIn: [226, 218, 212], grade: 'rgba(255,236,210,.18)', vig: .34, label: 'Mittag' },
    nachmittag: { amb: [255, 246, 226], ambIn: [214, 198, 192], grade: 'rgba(255,196,150,.3)', vig: .45, label: 'Nachmittag' },
    abend: { amb: [236, 178, 150], ambIn: [170, 140, 150], grade: 'rgba(255,140,110,.34)', vig: .55, label: 'Abend' },
    nacht: { amb: [58, 66, 112], ambIn: [44, 44, 74], grade: 'rgba(90,110,200,.32)', vig: .7, label: 'Nacht' },
  };
})();
