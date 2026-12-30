'use strict';
/* Stellt das Spiel für das Programm zusammen: index.html und js/ aus dem Repo, dazu die Schriften und programm.js.
   Die Fassung für den Browser bleibt, wie sie ist. */
const fs = require('fs'), path = require('path'), wurzel = path.join(__dirname, '..'), ziel = path.join(__dirname, 'spiel');
fs.rmSync(ziel, { recursive: true, force: true }); fs.mkdirSync(ziel, { recursive: true });
fs.cpSync(path.join(wurzel, 'js'), path.join(ziel, 'js'), { recursive: true }); fs.cpSync(path.join(__dirname, 'schrift'), path.join(ziel, 'schrift'), { recursive: true });
fs.copyFileSync(path.join(__dirname, 'programm.js'), path.join(ziel, 'programm.js'));
let html = fs.readFileSync(path.join(wurzel, 'index.html'), 'utf8');
const ersetze = (alt, neu) => { if (html.split(alt).length !== 2) throw new Error('index.html hat sich geändert, nicht genau einmal gefunden: ' + alt); html = html.replace(alt, neu); };
ersetze('<link rel="preconnect" href="https://fonts.googleapis.com">', '');
ersetze(html.match(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/)[0], '<link href="schrift/schrift.css" rel="stylesheet">');
ersetze('</body>', '<script src="programm.js"></script>\n</body>');
if (/https?:\/\//.test(html)) throw new Error('index.html lädt noch etwas aus dem Internet');
fs.writeFileSync(path.join(ziel, 'index.html'), html);
