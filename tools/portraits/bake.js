// Malt die Dialog-Porträts und schreibt sie als Pixeldaten nach js/portraits_data.js
//   node tools/portraits/bake.js            alle Figuren
//   node tools/portraits/bake.js graf dido  nur diese, der Rest bleibt
const fs = require('fs'), os = require('os'), path = require('path'), { Worker, isMainThread, parentPort } = require('worker_threads');
const { render, CH } = require('./relief.js'), { tusche, COL, low } = require('./tusche.js'), OUT = path.join(__dirname, '../../js/portraits_data.js');
const key = c => (c[0] << 16) | (c[1] << 8) | c[2];
// Palette (höchstens 250 Farben) und Lauflängen; Bild 2 und 3 nur als Unterschied zum ersten (Index 255)
function pack(id) {
  const fr = [{}, { open: CH[id].fbeard ? 1.1 : .95 }, { blink: true }].map(v => { const d = render(Object.assign({}, CH[id], v)); return tusche(low(d), COL[id], d.W, d.H).map(c => c.map(q => Math.max(0, Math.min(255, Math.round(q))))); });
  const n = new Map(); for (const f of fr) for (const c of f) n.set(key(c), (n.get(key(c)) || 0) + 1);
  const pal = [...n].sort((a, b) => b[1] - a[1]).slice(0, 250).map(e => e[0]), rgb = pal.map(k => [k >> 16, k >> 8 & 255, k & 255]), memo = new Map();
  const near = c => { const k = key(c); if (!memo.has(k)) { let b = 0, bd = 1e9; rgb.forEach((q, i) => { const d = (q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2 + (q[2] - c[2]) ** 2; if (d < bd) { bd = d; b = i; } }); memo.set(k, b); } return memo.get(k); };
  const ix = fr.map(f => f.map(near)); for (const f of ix.slice(1)) f.forEach((v, i) => { if (v === ix[0][i]) f[i] = 255; });
  const rle = f => { const o = []; for (let i = 0; i < f.length;) { let c = 1; while (c < 255 && f[i + c] === f[i]) c++; o.push(c, f[i]); i += c; } return Buffer.from(o).toString('base64'); };
  return { pal: pal.map(k => k.toString(16).padStart(6, '0')).join(''), f: ix.map(rle) };
}
if (!isMainThread) parentPort.on('message', id => parentPort.postMessage([id, pack(id)]));
else {
  const ids = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(CH), todo = ids.slice(), G = {}; if (fs.existsSync(OUT)) new Function('G', fs.readFileSync(OUT, 'utf8'))(G); const data = G.PORTRAITS || {}; let left = ids.length;
  const save = () => fs.writeFileSync(OUT, "'use strict';\n/* Porträts als Palette und Lauflängen, erzeugt mit tools/portraits/bake.js. Nicht von Hand ändern. */\nG.PORTRAITS = {\n" + Object.keys(CH).filter(k => data[k]).map(k => `  ${k}: ${JSON.stringify(data[k])},\n`).join('') + '};\n');
  for (let i = 0; i < Math.min(ids.length, Math.max(1, os.cpus().length - 1)); i++) { const w = new Worker(__filename), go = () => todo.length ? w.postMessage(todo.shift()) : w.terminate(); w.on('message', ([id, d]) => { data[id] = d; console.log(id); if (!--left) save(); go(); }); w.on('error', e => { throw e; }); go(); }
}
