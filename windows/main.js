'use strict';
/* Die Hülle für Windows: ein Fenster ohne Browserleiste, Vollbild, kein Internet.
   Spielstände liegen im Benutzerordner (AppData/Roaming/Das Tal der Tycha) und bleiben bei Updates erhalten. */
const { app, BrowserWindow, Menu, dialog, ipcMain, protocol, session } = require('electron'), fs = require('fs'), path = require('path');
const ORDNER = path.join(__dirname, 'spiel'), START = 'spiel://tal/index.html', ART = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2' };
let win = null, zu = false;
app.commandLine.appendSwitch('disable-component-update'); app.commandLine.appendSwitch('disable-background-networking');

protocol.registerSchemesAsPrivileged([{ scheme: 'spiel', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

/* ---------- Vollbild: beim ersten Mal an, danach wie zuletzt ---------- */
const merk = () => path.join(app.getPath('userData'), 'fenster.json');
const lies = () => { try { return JSON.parse(fs.readFileSync(merk(), 'utf8')); } catch (e) { return { voll: true }; } };
const vollbild = an => { win.setFullScreen(an); try { fs.writeFileSync(merk(), JSON.stringify({ voll: an })); } catch (e) { /* dann eben beim nächsten Mal wieder Vollbild */ } };

/* ---------- Beenden: erst speichern, dann schließen ---------- */
async function schliessen() {
  if (zu) return; zu = true;
  try { await Promise.race([win.webContents.executeJavaScript('window.programmSpeichern && window.programmSpeichern()'), new Promise(r => setTimeout(r, 1500))]); win.webContents.session.flushStorageData(); } catch (e) { /* das Spiel speichert ohnehin laufend */ }
  win.destroy();
}
ipcMain.on('beenden', async (e, fragen) => {
  if (fragen) { const { response } = await dialog.showMessageBox(win, { type: 'question', title: 'Das Tal der Tycha', message: 'Spiel beenden?', buttons: ['Beenden', 'Weiterspielen'], defaultId: 1, cancelId: 1, noLink: true }); if (response !== 0) return; }
  schliessen();
});
ipcMain.on('vollbild', () => vollbild(!win.isFullScreen()));

app.whenReady().then(() => {
  protocol.handle('spiel', async req => {
    const datei = path.normalize(path.join(ORDNER, decodeURIComponent(new URL(req.url).pathname)));
    if (!datei.startsWith(ORDNER + path.sep)) return new Response('', { status: 403 });
    try { return new Response(await fs.promises.readFile(datei), { headers: { 'content-type': ART[path.extname(datei)] || 'application/octet-stream' } }); } catch (e) { return new Response('', { status: 404 }); }
  });
  session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (d, cb) => cb({ cancel: true }));
  session.defaultSession.setPermissionRequestHandler((w, p, cb) => cb(false));
  session.defaultSession.setSpellCheckerEnabled(false); // sonst lädt Electron Wörterbücher nach
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({ width: 1280, height: 720, minWidth: 960, minHeight: 540, show: false, backgroundColor: '#1d1630', title: 'Das Tal der Tycha', fullscreen: lies().voll !== false, autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false } });
  win.once('ready-to-show', () => win.show());
  win.on('close', e => { if (!zu) { e.preventDefault(); schliessen(); } });
  win.webContents.on('before-input-event', (e, t) => { if (t.type === 'keyDown' && !t.isAutoRepeat && (t.key === 'F11' || (t.key === 'Enter' && t.alt))) { e.preventDefault(); vollbild(!win.isFullScreen()); } });
  win.webContents.on('will-navigate', (e, url) => { if (url.split(/[?#]/)[0] !== START) e.preventDefault(); });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.loadURL(START);
});
app.on('window-all-closed', () => app.quit());
