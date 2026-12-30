'use strict';
/* Prüft das Programm von außen: starten, spielen, speichern, schließen, fortsetzen.
   node pruefen.js [Pfad zur EXE]   ohne Pfad: die Fassung aus diesem Ordner. Bilder landen in fertig/bilder */
const { _electron } = require('playwright-core'), path = require('path'), fs = require('fs'), { spawnSync } = require('child_process');
const exe = process.argv[2], bilder = path.join(__dirname, 'fertig', 'bilder'); fs.mkdirSync(bilder, { recursive: true });
const linux = process.platform === 'linux' ? ['--no-sandbox'] : [], W = ms => new Promise(r => setTimeout(r, ms));
let fehler = 0; const gut = (name, ok, mehr = '') => { if (!ok) fehler++; console.log((ok ? 'ok      ' : 'FEHLER  ') + name + (mehr === '' ? '' : ': ' + mehr)); };
const starte = async () => {
  const app = await _electron.launch(exe ? { executablePath: exe, args: linux, timeout: 60000 } : { args: [__dirname, ...linux], timeout: 60000 }), p = await app.firstWindow(); p.on('pageerror', e => gut('Fehler auf der Seite', false, e.message));
  await p.waitForFunction(() => window.__ready, null, { timeout: 90000 }); await W(500); return [app, p];
};
const voll = app => app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].isFullScreen());
const f11 = app => app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.sendInputEvent({ type: 'keyDown', keyCode: 'F11' })); // Tasten von Playwright gehen an der Hülle vorbei
const zu = (app, f) => { const weg = new Promise(r => app.process().once('exit', () => r(true))); return Promise.all([f().catch(() => {}), Promise.race([weg, W(15000).then(() => false)])]).then(([, ok]) => ok); };
const sichtbar = (p, id) => p.evaluate(id => { const e = document.getElementById(id); return !!e && !e.hidden && e.offsetWidth > 0; }, id);
const stand = p => p.evaluate(() => ({ raum: G.S.room, tag: G.S.day, modus: G.dbg.mode, fest: Object.keys(G.S.flags).length }));
// Szenen und Gespräche weiterdrücken, bis man wieder laufen kann
const weiter = async p => { for (let i = 0, frei = 0; i < 600 && frei < 25; i++) { if ((await stand(p)).modus === 'play') frei++; else { frei = 0; if (await p.evaluate(() => !!(G.dbg.D.opts && document.querySelector('#opts .opt')))) await p.click('#opts .opt'); else await p.keyboard.press('e'); } await W(100); } };
const bild = (p, n) => p.screenshot({ path: path.join(bilder, n + '.png') });

(async () => {
  if (process.argv.includes('--stand')) { // nach einem Update: Der alte Spielstand muss sich fortsetzen lassen
    const [app, p] = await starte(); gut('Spielstand nach dem Update noch da', await sichtbar(p, 'contBtn')); await p.click('#contBtn'); await W(2500);
    gut('Spielstand nach dem Update lesbar', await p.evaluate(() => G.S.flags.pruefmarke === 1), (await stand(p)).raum); gut('schließt', await zu(app, () => app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].close())));
    console.log(fehler ? fehler + ' Fehler' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
  }
  /* erster Start */
  let [app, p] = await starte(); const daten = await app.evaluate(({ app }) => app.getPath('userData'));
  console.log('        Spielstände in ' + daten); gut('Vollbild beim ersten Start', await voll(app)); gut('kein Menü', await app.evaluate(({ Menu }) => Menu.getApplicationMenu() === null));
  gut('„Beenden“ im Startmenü', await sichtbar(p, 'endeBtn')); gut('noch kein „Fortsetzen“', !await sichtbar(p, 'contBtn'));
  const schrift = await p.evaluate(async () => { const o = []; for (const f of ['500 20px "Cormorant SC"', '700 20px "Cormorant SC"', '400 20px Alegreya', '500 20px Alegreya', 'italic 400 20px Alegreya']) for (const t of ['Aß', 'ł', 'ж']) { const g = await document.fonts.load(f, t); if (!g.length || g.some(q => q.status !== 'loaded')) o.push(f + ' ' + t); } return o; });
  gut('Schriften liegen bei', !schrift.length, schrift.join(', ')); gut('kein Zugriff aufs Internet', await p.evaluate(() => fetch('https://fonts.googleapis.com/').then(() => false, () => true)));
  await bild(p, '1_start');
  await p.click('#newBtn'); await weiter(p);
  const a = await stand(p); gut('neues Spiel läuft', a.modus === 'play', a.raum); await bild(p, '2_spiel');
  const vor = await p.evaluate(() => G.dbg.player.x + G.dbg.player.z); for (const k of ['a', 's', 'd']) { await p.keyboard.down(k); await W(500); await p.keyboard.up(k); } gut('Figur läuft', Math.abs(await p.evaluate(() => G.dbg.player.x + G.dbg.player.z) - vor) > .1);
  gut('Ton läuft', await p.evaluate(() => { try { return !!(window.AudioContext && G.au); } catch (e) { return false; } }));
  gut('Bilder je Sekunde', true, await p.evaluate(() => new Promise(r => { let n = 0; const t = performance.now(), f = () => { n++; performance.now() - t < 2000 ? requestAnimationFrame(f) : r(Math.round(n / 2)); }; f(); })));
  await f11(app); await W(1500); gut('F11 schaltet auf Fenster', !await voll(app)); await bild(p, '3_fenster');
  await weiter(p); await p.evaluate(() => { G.S.flags.pruefmarke = 1; });
  await app.evaluate(({ dialog }) => { dialog.showMessageBox = async () => ({ response: 1 }); }); await p.click('#endeHud'); await W(800); gut('„Weiterspielen“ lässt das Spiel offen', (await stand(p)).modus === 'play');
  await app.evaluate(({ dialog }) => { dialog.showMessageBox = async () => ({ response: 0 }); }); const b = await stand(p); gut('„Beenden“ im Spiel schließt', await zu(app, () => p.click('#endeHud')));
  /* zweiter Start */
  [app, p] = await starte(); gut('Fenster gemerkt', !await voll(app)); gut('„Fortsetzen“ ist da', await sichtbar(p, 'contBtn'));
  await p.click('#contBtn'); await W(2500); const c = await stand(p); gut('gleicher Stand', c.raum === b.raum && c.tag === b.tag, c.raum); gut('beim Schließen gespeichert', await p.evaluate(() => G.S.flags.pruefmarke === 1)); await bild(p, '4_fortgesetzt');
  const zweite = spawnSync(exe || require('electron'), exe ? linux : [__dirname, ...linux], { timeout: 20000 }); gut('zweiter Start öffnet kein zweites Fenster', !zweite.error && (await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().length)) === 1);
  await f11(app); await W(1200); gut('F11 schaltet auf Vollbild', await voll(app));
  gut('Fensterkreuz schließt', await zu(app, () => app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].close())));
  /* dritter Start */
  [app, p] = await starte(); gut('Vollbild gemerkt', await voll(app)); gut('Spielstand noch da', await sichtbar(p, 'contBtn')); await bild(p, '5_start_mit_stand'); gut('„Beenden“ im Startmenü schließt', await zu(app, () => p.click('#endeBtn')));
  console.log(fehler ? fehler + ' Fehler' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
})().catch(e => { console.log('ABBRUCH', e.message); process.exit(1); });
