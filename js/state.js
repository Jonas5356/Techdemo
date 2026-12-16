'use strict';
/* Spielzustand: Merker, Tag und Tageszeit, Begleiter, Gutachten, Wörterbuch. Wird im Browser gespeichert. */
(() => {
  const KEY = 'tycha-save-1';
  const fresh = () => ({ room: null, pos: null, flags: {}, day: 0, time: 'vormittag', companion: null, notes: [], words: {}, seen: {}, herr: 0, lantern: false });
  G.S = fresh();
  G.flag = k => !!G.S.flags[k];
  G.set = (k, v = true) => { G.S.flags[k] = v; };
  G.newGame = () => { G.S = fresh(); };
  G.save = () => { try { localStorage.setItem(KEY, JSON.stringify(G.S)); } catch (e) { /* privater Modus */ } };
  G.hasSave = () => { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } };
  G.load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) { G.S = Object.assign(fresh(), s); return true; } } catch (e) { } return false; };
  G.wipe = () => { try { localStorage.removeItem(KEY); } catch (e) { } };

  // Gutachten: Abschnitte in fester Reihenfolge
  G.SECTIONS = ['Grundlagen', 'Gebäude', 'Grund und Boden', 'Bewegliches', 'Vergleichspreise', 'Anmerkungen'];
  G.note = n => { if (G.S.notes.some(x => x.id === n.id)) return false; G.S.notes.push(Object.assign({ sec: 'Anmerkungen', val: null, day: G.S.day }, n)); return true; };
  G.total = () => G.S.notes.filter(n => n.sec !== 'Vergleichspreise' && typeof n.val === 'number').reduce((a, n) => a + n.val, 0);
  G.kronen = v => v == null ? '—' : v.toLocaleString('de-AT') + ' K';

  // Wörterbuch: Original → Bedeutung, nach Sprache
  G.learn = (w, lang, de) => { if (G.S.words[w]) return false; G.S.words[w] = { lang, de }; return true; };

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
