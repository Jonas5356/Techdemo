'use strict';
/* Nur im Windows-Programm: „Beenden“ im Startmenü und neben den Knöpfen im Spiel, Hinweis auf F11, Speichern vor dem Schließen */
(() => {
  const P = window.programm; if (!P) return;
  const knopf = (id, wohin, f) => { const b = document.createElement('button'); b.id = id; b.textContent = 'Beenden'; b.onclick = f; b.addEventListener('keydown', e => e.stopPropagation()); document.querySelector(wohin).append(b); };
  knopf('endeBtn', '#title .btns', () => P.beenden(false));
  knopf('endeHud', '#hud', e => { e.currentTarget.blur(); P.beenden(true); });
  document.getElementById('keys').insertAdjacentHTML('beforeend', ' · <b>F11</b> Vollbild');
  const st = document.createElement('style'); st.textContent = '#title .btns{flex-wrap:wrap}'; document.head.append(st);
  // Mitten in einem Gespräch gilt der letzte Stand davor, sonst fehlte beim Fortsetzen der Rest der Szene
  window.programmSpeichern = () => { if (G.dbg && G.dbg.mode === 'play') G.save(); };
})();
