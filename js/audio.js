'use strict';
/* Klang komplett synthetisch über Web Audio */
(() => {
  let ac, out, ambGain, ambTimer, noiseBuf, verb;
  const A = G.au = { on: true };
  const t0 = () => ac.currentTime;
  A.init = () => {
    if (ac) { ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    out = ac.createGain(); out.gain.value = .55; out.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // kleiner Hall
    verb = ac.createConvolver(); const L = ac.sampleRate * 1.6, ir = ac.createBuffer(2, L, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const b = ir.getChannelData(c); for (let i = 0; i < L; i++) b[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3); }
    verb.buffer = ir; const vg = ac.createGain(); vg.gain.value = .25; verb.connect(vg); vg.connect(out);
    ambGain = ac.createGain(); ambGain.gain.value = .5; ambGain.connect(out);
  };
  A.mute = m => { A.on = !m; if (out) out.gain.setTargetAtTime(m ? 0 : .55, t0(), .05); };
  const env = (g, at, a, d, peak) => { g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(peak, at + a); g.gain.exponentialRampToValueAtTime(.0001, at + a + d); };
  const noise = (at, dur, f, q, peak, dest = out, type = 'bandpass') => {
    const s = ac.createBufferSource(); s.buffer = noiseBuf; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = ac.createGain(); env(g, at, .005, dur, peak); s.connect(fl); fl.connect(g); g.connect(dest); s.start(at, Math.random() * .5); s.stop(at + dur + .1);
  };
  const tone = (at, f, dur, peak, type = 'sine', dest = out, wet) => {
    const o = ac.createOscillator(); o.type = type; o.frequency.value = f; const g = ac.createGain(); env(g, at, .006, dur, peak);
    o.connect(g); g.connect(dest); if (wet) g.connect(verb); o.start(at); o.stop(at + dur + .05);
  };
  A.step = surf => { if (!ac) return; const f = { grass: 900, gravel: 2400, stone: 1500, parquet: 700, boards: 600, terracotta: 1200 }[surf] || 900; noise(t0(), surf === 'gravel' ? .09 : .05, f * (.9 + Math.random() * .2), surf === 'parquet' ? 3 : 1.4, surf === 'gravel' ? .22 : .14); };
  A.blip = () => { if (!ac) return; tone(t0(), 620 + Math.random() * 40, .03, .025, 'triangle'); };
  A.sel = () => { if (!ac) return; tone(t0(), 880, .08, .06, 'triangle'); tone(t0() + .05, 1320, .1, .05, 'triangle'); };
  A.door = () => { if (!ac) return; noise(t0(), .35, 300, 2, .2); tone(t0() + .1, 110, .25, .08, 'triangle'); };
  A.click = () => { if (!ac) return; noise(t0(), .03, 3000, 4, .25); tone(t0(), 1800, .02, .05, 'square'); };
  const bell = (at, f, v = .12) => { for (const [m, a] of [[1, 1], [2.76, .4], [5.4, .2], [.5, .3]]) tone(at, f * m, 2.6 / m + .4, v * a, 'sine', out, true); };
  A.chime = () => { if (!ac) return; const n = [659, 523, 587, 392], t = t0(); n.forEach((f, i) => bell(t + i * .6, f, .09)); bell(t + 3, 330, .14); };
  const pianoNote = (at, f, dur, v = .1, dest = out) => { for (const [m, a] of [[1, 1], [2, .35], [3, .15], [4, .06]]) tone(at, f * m * (1 + (Math.random() - .5) * .003), dur / m + .3, v * a, 'sine', dest, true); };
  const mid = n => 440 * Math.pow(2, (n - 69) / 12);
  A.piano = () => { // Die Moldau (Smetana, 1874), Anfang des Hauptthemas
    if (!ac) return; const t = t0() + .05, b = .32;
    const mel = [[64, 1], [66, 1], [67, 1], [69, 1], [71, 2], [71, 2], [72, 2], [72, 2], [71, 4], [69, 2], [69, 2], [67, 2], [67, 2], [66, 4]];
    let k = 0; for (const [n, l] of mel) { pianoNote(t + k * b, mid(n), l * b * 1.4, .1); k += l === 1 ? 1 : l / 2 * 1.0; }
    [[40, 0], [47, 0], [52, 4], [48, 8], [47, 12]].forEach(([n, s]) => pianoNote(t + s * b, mid(n), 2.4, .07));
  };
  A.gramo = () => { // kleiner Walzer mit Knistern, gefiltert wie aus dem Trichter
    if (!ac) return; const t = t0() + .1, lp = ac.createBiquadFilter(); lp.type = 'bandpass'; lp.frequency.value = 1400; lp.Q.value = .7; const g = ac.createGain(); g.gain.value = 1.4; lp.connect(g); g.connect(out);
    const mel = [76, 0, 79, 0, 79, 0, 78, 0, 76, 0, 74, 0, 72, 0, 74, 76, 74, 0, 71, 0, 0, 0, 72, 0, 74, 0, 76, 0, 79, 0, 77, 76, 74, 0, 0, 0];
    const bass = [48, 55, 55, 43, 55, 55, 48, 55, 55, 43, 53, 53];
    const b = .22; mel.forEach((n, i) => n && pianoNote(t + i * b, mid(n), .5, .09, lp));
    bass.forEach((n, i) => pianoNote(t + i * b * 3, mid(n + (i % 3 ? 12 : 0)), .3, i % 3 ? .04 : .07, lp));
    for (let i = 0; i < 80; i++) noise(t + Math.random() * 8, .01, 4000, 1, .05 + Math.random() * .05);
  };
  A.whistle = () => { if (!ac) return; const t = t0(); for (const [s, d] of [[0, .35], [.45, .8]]) for (const f of [880, 1109, 1318]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f * .97, t + s); o.frequency.linearRampToValueAtTime(f, t + s + .08); env(g, t + s, .04, d, .035); o.connect(g); g.connect(out); o.start(t + s); o.stop(t + s + d + .1); } for (let i = 0; i < 10; i++) noise(t + 1.3 + i * .16, .07, 1800, 1, .08); };
  A.brake = () => { if (!ac) return; const t = t0(); for (let i = 0; i < 3; i++) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(2300 + i * 310, t); o.frequency.linearRampToValueAtTime(1500 + i * 200, t + 3.2); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.012, t + .4); g.gain.linearRampToValueAtTime(.008, t + 2.6); g.gain.linearRampToValueAtTime(0, t + 3.4); o.connect(g); g.connect(out); o.start(t); o.stop(t + 3.5); } noise(t, 3.2, 900, .5, .05, out, 'lowpass'); };
  A.creak = () => { if (!ac) return; for (let i = 0; i < 4; i++) { const t = t0() + i * .42, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(180, t); o.frequency.linearRampToValueAtTime(140 + (i % 2) * 40, t + .2); env(g, t, .03, .2, .02); o.connect(g); g.connect(out); o.start(t); o.stop(t + .3); } };
  A.splash = () => { if (!ac) return; for (let i = 0; i < 8; i++) noise(t0() + i * .05 + Math.random() * .04, .12, 1500 + Math.random() * 2500, 1.2, .07); };
  A.purr = () => { if (!ac) return; for (let i = 0; i < 10; i++) noise(t0() + i * .16, .12, 90, 3, .4, out, 'lowpass'); };
  A.echo = () => { if (!ac) return; for (let i = 0; i < 5; i++) { tone(t0() + i * .28, 520 - i * 6, .25, .09 / (i + 1), 'triangle', out, true); tone(t0() + i * .28 + .08, 390, .25, .06 / (i + 1), 'triangle', out, true); } };
  A.lampSound = on => { if (!ac) return; A.click(); if (on) noise(t0() + .03, .3, 500, .5, .08); };
  A.crackle = () => { if (!ac) return; for (let i = 0; i < 12; i++) noise(t0() + Math.random() * 1.2, .015, 2000 + Math.random() * 3000, 2, .2); };
  A.schwengel = (v = 1) => { if (!ac || v < .03) return; noise(t0(), .5, 190, 5, .16 * v, out, 'lowpass'); noise(t0() + .1, .3, 620, 9, .03 * v, verb); noise(t0() + .5, .16, 110, 2, .4 * v, out, 'lowpass'); }; // Balken knarrt, Gestänge setzt auf
  A.tief = (v = 1) => { if (!ac) return; const t = t0(), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(70, t); f.frequency.linearRampToValueAtTime(190, t + 2.6); f.frequency.linearRampToValueAtTime(70, t + 5.4); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3 * v, t + 2.6); g.gain.linearRampToValueAtTime(0, t + 5.6); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + 5.8); }; // ein langer Zug Luft aus der Tiefe, im Takt von G.atem
  A.chop = (v = 1) => { if (!ac || v < .03) return; noise(t0(), .06, 900, 1.6, .34 * v); noise(t0(), .11, 260, 2, .5 * v, out, 'lowpass'); noise(t0() + .33, .1, 420, 1.4, .07 * v, verb); };
  A.amboss = (v = 1) => { if (!ac || v < .03) return; for (let i = 0; i < 3; i++) { noise(t0() + i * .55, .09, 210, 2, .42 * v, out, 'lowpass'); tone(t0() + i * .55, 196, .5, .035 * v, 'triangle', out, true); tone(t0() + i * .55, 523, .3, .014 * v, 'sine', out, true); } }; // dreimal, von unten
  A.stimme = () => { if (!ac) return; [[92, .3], [78, .42], [84, .36]].forEach(([f, d], i) => { const t = t0() + .1 + i * .62; tone(t, f, d, .16, 'sawtooth', verb); tone(t + .03, f * 1.5, d, .05, 'triangle', verb); noise(t, d, 420, 3, .05, verb); }); }; // Silben, die noch nicht sitzen
  A.haue = (v = 1) => { if (!ac || v < .03) return; for (let i = 0; i < 9; i++) { const t = t0() + i * .62 + (i % 3) * .03; noise(t, .05, 1500, 7, .1 * v); noise(t, .16, 210, 2, .14 * v, out, 'lowpass'); } }; // Hauen auf Stein, weit weg
  A.feder = () => { if (!ac) return; for (let i = 0; i < 7; i++) noise(t0() + i * .11 + (i % 3) * .02, .06 + (i % 2) * .04, 3200 + (i % 3) * 500, 3, .05); };
  A.knock = (v = 1) => { if (!ac) return; for (let i = 0; i < 3; i++) noise(t0() + i * .26, .07, 240, 2.5, .5 * v, out, 'lowpass'); };
  A.vogel = () => { if (!ac) return; const t = t0() + .1; [[3100, 3900, .09], [3900, 3300, .07], [4200, 4300, .05], [4200, 4300, .05], [3500, 2700, .16], [3000, 4100, .12]].reduce((s, [a, b, d]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(a, t + s); o.frequency.exponentialRampToValueAtTime(b, t + s + d); env(g, t + s, .01, d, .07); o.connect(g); g.connect(out); g.connect(verb); o.start(t + s); o.stop(t + s + d + .2); return s + d + .09; }, 0); }; // ein Rotkehlchen
  A.lied = (v = 1) => { if (!ac || v < .03) return; let s = 0; for (const [n, d] of [[57, 1.1], [60, .5], [59, .5], [57, .9], [52, 1.2], [55, .5], [57, .5], [53, 1.6]]) { const o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain(), t = t0() + s; o.type = 'triangle'; o.frequency.value = mid(n); l.frequency.value = 5.2; lg.gain.value = 2.4; l.connect(lg); lg.connect(o.frequency); env(g, t, .12, d * 1.1, .09 * v); o.connect(g); g.connect(out); g.connect(verb); o.start(t); l.start(t); o.stop(t + d * 1.4); l.stop(t + d * 1.4); s += d * .82; } }; // jemand singt, weiter hinten
  A.stein = () => { if (!ac) return; noise(t0(), .3, 700, 1.4, .16); noise(t0() + .24, .12, 180, 2, .5, out, 'lowpass'); }; // Stein auf Mörtel
  // Umgebungsgeräusche je Raum
  let sm = 0;
  A.amb = kind => {
    clearInterval(ambTimer); if (!ac) return;
    ambTimer = setInterval(() => {
      if (!A.on) return; const t = t0();
      if (kind === 'out' && Math.random() < .35) { const f = 2600 + Math.random() * 1400, n = 2 + (Math.random() * 4 | 0); for (let i = 0; i < n; i++) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f, t + i * .12); o.frequency.exponentialRampToValueAtTime(f * (Math.random() < .5 ? 1.4 : .7), t + i * .12 + .08); env(g, t + i * .12, .01, .07, .025); o.connect(g); g.connect(ambGain); o.start(t + i * .12); o.stop(t + i * .12 + .12); } }
      if (kind === 'out' && Math.random() < .2) noise(t, 1.5, 500, .3, .03, ambGain, 'lowpass');
      if (kind === 'tal') { noise(t, 1.1, 900 + Math.random() * 300, .5, .012, ambGain, 'lowpass'); if (Math.random() < .12) noise(t, 2.6, 260, .4, .05, ambGain, 'lowpass'); } // im Tal: nur Wasser und Wind, kein Vogel
      if (kind === 'fire') for (let i = 0; i < 4; i++) noise(t + Math.random() * .5, .012, 1800 + Math.random() * 3000, 2, .06 + Math.random() * .08, ambGain);
      if (kind === 'train') { const v = G.trainV ?? 1; if (v < .05 || Math.random() > v + .15) return; noise(t, .035, 700, 3, .14, ambGain); noise(t + .16, .035, 620, 3, .11, ambGain); noise(t, .9, 120, .6, .05, ambGain, 'lowpass'); }
      if (kind === 'keller' && Math.random() < .3) { const f = 1100 + Math.random() * 500; tone(t, f, .09, .02, 'sine', ambGain, true); tone(t + .05, f * 1.5, .06, .01, 'sine', ambGain, true); } // Tropfen
      if (kind === 'rad') { noise(t, .8, 700, .5, .03, ambGain, 'lowpass'); if (Math.random() < .5) noise(t + .1, .18, 240, 6, .1, ambGain); } // Wasser und Holz
      if (kind === 'mahl') { noise(t, .62, 130, .8, .2, ambGain, 'lowpass'); noise(t + .1, .4, 1100, .7, .022, ambGain); } // Stein auf Stein
      if (kind === 'dach') { if (Math.random() < .3) noise(t, 1.8, 420, .5, .045, ambGain, 'lowpass'); if (Math.random() < .05) A.creak(); } // Wind im Dach
      if (kind === 'summ') { sm = (sm + 1) % 36; const n = [45, 0, 47, 0, 48, 0, 47, 45, 0, 0, 43, 0, 45, 0, 0, 0, 44, 0][sm]; if (n) tone(t, mid(n) * .985, 1, .05, 'triangle', ambGain, true); } // jemand summt, knapp daneben
      if (kind === 'clock') { noise(t, .02, 3500, 6, .08, ambGain); noise(t + .5, .02, 2800, 6, .06, ambGain); }
      if (kind === 'in' && Math.random() < .08) { const f = 3000 + Math.random() * 800; tone(t, f, .06, .006, 'sine', ambGain); tone(t + .12, f * 1.1, .06, .005, 'sine', ambGain); }
    }, kind === 'clock' ? 1000 : 500);
  };
})();
