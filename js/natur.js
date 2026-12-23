'use strict';
/* Verfärbte Bäume je Bereich: am stärksten bei den Schächten, zum Dorf hin schwächer. Anteile für Stufe 1, 2, 3 (js/art_tal.js) */
(() => {
  const V = G.verfaerben;
  V('minen', .06, .16, .46); V('felder', .16, .12, .05); V('schloss', .12, .06, 0); V('alm', .14, .1, .05); V('lager', .07, .03, .01); V('klause', .1, .03, 0); V('dorf', .1, 0, 0); V('oberdorf', .08, 0, 0);
  // Je Bereich ein Baum, vor dem man stehen bleiben kann: der nächste zum angegebenen Punkt
  const baum = (raum, x, z, stufe, say) => { let b = null, m = 99; for (const q of G.ROOMS[raum].obj) { if (q.t !== 'sprite' || q.far || q.solid === false || !/^(fir|beech|birch|appleTree|willow|larch|pollard|pear)(V|$)/.test(q.s)) continue; const e = Math.hypot(q.x - x, q.z - z); if (e < m) { m = e; b = q; } } b.s = b.s.replace(/V\d$/, '') + 'V' + stufe; if (!b.say && !b.steps) b.say = say; };
  baum('dorf', 17.9, 19.6, 1, 'Ein Apfelbaum. An einem Ast sind die Blätter violett. An diesem Ast hängen die meisten Äpfel.');
  baum('schloss', 43.2, 39.3, 2, 'Eine Buche. Die halbe Krone ist violett. Unter dieser Hälfte liegt kein Laub.');
  baum('minen', 48, 38, 3, 'Eine Fichte. Die Nadeln sind blass und violett bis zum Ansatz. Sie sind weich.');
})();
