"""Schritt 3 von 3: rechnet die Bilder auf SNES-Kacheln und Farbpaletten um und packt alles in ROM-Bänke.
Maßstab 2:3, eine Raumkachel ist 16 Bildpunkte breit. Hintergrund 7 Paletten zu 15 Farben, Figuren je eine, Porträts drei."""
import glob, json, os
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); Z = H + '/zwischen/'; R = json.load(open(Z + 'raum.json')); S = json.load(open(Z + 'handlung.json')); F = json.load(open(Z + 'schrift.json'))
rng = np.random.default_rng(7); X0, Y0, E = 30, 16, 256  # Lage des Raums auf dem Bildschirm; E: Einheiten je Raumkachel im Spiel
lade = lambda n, m='RGBA': np.asarray(Image.open(Z + n + '.png').convert(m), np.float32)
b15 = lambda c: (lambda q: int(q[0]) | int(q[1]) << 5 | int(q[2]) << 10)(np.round(np.asarray(c, float) / 255 * 31))
hexf = lambda s: [int(s[i:i + 2], 16) for i in (0, 2, 4)]
rund = lambda p: np.round(np.round(p / 255 * 31) * 255 / 31)

# ---------- Paletten ----------
def km(X, k, C=None, it=10):
    X = np.asarray(X, np.float32)
    if C is None: # weit auseinander liegende Startfarben, damit kleine Farbtupfer nicht verloren gehen
        C = [X[rng.integers(len(X))]]; d = ((X - C[0]) ** 2).sum(1)
        for _ in range(k - 1): C.append(X[rng.choice(len(X), p=d / d.sum()) if d.sum() > 0 else 0]); d = np.minimum(d, ((X - C[-1]) ** 2).sum(1))
        C = np.array(C, np.float32)
    for _ in range(it):
        a = ((X[:, None] - C[None]) ** 2).sum(2).argmin(1)
        for j in range(k):
            m = a == j
            if m.any(): C[j] = X[m].mean(0)
    return C
probe = lambda X, n: X if len(X) <= n else X[rng.choice(len(X), n, replace=False)]
def nah(X, p): return ((X[:, None] - p[None]) ** 2).sum(2)
def paletten(bloecke, P, K=15, runden=8):
    """bloecke: Liste von Farblisten (nur sichtbare Punkte). Gibt P Paletten zurück, die zusammen am besten passen."""
    f = np.array([np.r_[b.mean(0), b.std(0)] for b in bloecke]); g = nah(f, km(f, P)).argmin(1); pal = [None] * P; best = None
    for r in range(runden):
        for j in range(P):
            m = [b for b, q in zip(bloecke, g) if q == j]; X = np.concatenate(m) if m else bloecke[rng.integers(len(bloecke))]; pal[j] = km(probe(X, 3000), K, pal[j] if r and m else None)
        err = np.array([[nah(b, p).min(1).sum() for p in pal] for b in bloecke]); g = err.argmin(1); s = err.min(1).sum()
        if best is None or s < best[0]: best = (s, [rund(p) for p in pal])
    return best[1]
def cgram(pals): # Farbe 0 jeder Palette ist durchsichtig
    out = bytearray()
    for p in pals:
        for c in [0] + [b15(q) for q in p] + [0] * (15 - len(p)): out += int(c).to_bytes(2, 'little')
    return bytes(out)

# ---------- Kacheln ----------
def ebenen(t, bpp=4): # 8×8 Farbnummern in Bitebenen
    b = lambda k: np.packbits((t >> k) & 1, axis=1)[:, 0]; out = np.stack([b(0), b(1)], 1).tobytes(); return out + (np.stack([b(2), b(3)], 1).tobytes() if bpp == 4 else b'')
class Vorrat: # gleiche Kacheln nur einmal, auch gespiegelt
    def __init__(s): s.t = [np.zeros((8, 8), np.uint8)]; s.m = {s.t[0].tobytes(): 0}
    def nr(s, t):
        for v in (0, 1):
            for h in (0, 1):
                q = t[::-1] if v else t; q = q[:, ::-1] if h else q
                if q.tobytes() in s.m: return s.m[q.tobytes()] | h << 14 | v << 15
        s.m[t.tobytes()] = len(s.t); s.t.append(t.copy()); return len(s.t) - 1
    def daten(s): return b''.join(ebenen(t) for t in s.t)
kach = lambda a: a.reshape(a.shape[0] // 8, 8, a.shape[1] // 8, 8, *a.shape[2:]).swapaxes(1, 2)

daten, tab = {}, []  # große Blöcke für die ROM-Bänke; kleine Tabellen als Assembler
def wort(name, *w): tab.append(f'{name}: .word ' + ', '.join(str(int(v) & 0xffff) for v in w) if w else f'{name}:')
def byte(name, *w): tab.append(f'{name}: .byte ' + ', '.join(str(int(v) & 0xff) for v in w))

# ---------- der Raum ----------
grund = lade('raum_aus_0')[0, 0, :3] * 0 + np.array(hexf('1d1630'), np.float32)
def buehne(a, fill): # in 2:3 verkleinern und auf den Bildschirm setzen
    im = Image.fromarray(a.astype(np.uint8)); w, h = round(im.width * 2 / 3), round(im.height * 2 / 3); im = im.resize((w, h), Image.LANCZOS); o = Image.new(im.mode, (256, 224), fill); o.paste(im, (X0, Y0)); return np.asarray(o, np.float32)
RAUM = {('aus', k): buehne(lade(f'raum_aus_{k}', 'RGB'), tuple(int(v) for v in grund)) for k in range(8)}; RAUM['an', 0] = buehne(lade('raum_an_0', 'RGB'), tuple(int(v) for v in grund))
kk = {q: kach(v) for q, v in RAUM.items()}; a0, an = kk['aus', 0], kk['an', 0]
blk = [t.reshape(64, 3) for t in a0.reshape(-1, 8, 8, 3)] + [an[i, j].reshape(64, 3) for i, j in np.argwhere(np.abs(an - a0).max((2, 3, 4)) > 6)]
PAL = paletten(blk, 7); cg = cgram(PAL)
def farben(T): # Kachelbild → Palettennummer und Farbnummern (1–15)
    X = T.reshape(-1, 64, 3); e = np.stack([((X[:, :, None] - p[None, None]) ** 2).sum(3).min(2).sum(1) for p in PAL], 1).argmin(1); n = np.stack([((X[i][:, None] - PAL[e[i]][None]) ** 2).sum(2).argmin(1) + 1 for i in range(len(X))]).astype(np.uint8)
    return e.reshape(T.shape[:2]), n.reshape(*T.shape[:2], 8, 8)
FA = {q: farben(v) for q, v in kk.items()}
# Kacheln, die sich nur unmerklich ändern, sollen gleich bleiben
for q, v in FA.items():
    if q == ('aus', 0): continue
    gleich = np.abs(kk[q] - a0).max((2, 3, 4)) <= 6; v[0][gleich] = FA['aus', 0][0][gleich]; v[1][gleich] = FA['aus', 0][1][gleich]
V = Vorrat(); eintr = lambda p, n, vor=0: V.nr(n) | (int(p) + 1) << 10 | vor << 13
karte = lambda q: np.array([[eintr(FA[q][0][i, j], FA[q][1][i, j]) for j in range(32)] for i in range(28)])
bytes16 = lambda a: np.asarray(a, np.uint16).astype('<u2').tobytes()
K1 = {z: karte((z, 0)) for z in ('aus', 'an')}
# Pendeluhr: die Kacheln, die sich in den acht Augenblicken ändern
phasen = [karte(('aus', k)) for k in range(8)]; anders = np.argwhere(np.any([p != phasen[0] for p in phasen], 0)); (i0, j0), (i1, j1) = anders.min(0), anders.max(0) + 1; assert (i1 - i0) * (j1 - j0) <= 12, (i0, j0, i1, j1)
daten['PENDEL'] = b''.join(bytes16(p[i0:i1, j0:j1]) for p in phasen); wort('pendel_ort', i0 * 32 + j0, i1 - i0, (j1 - j0) * 2)

# ---------- Wer steht wovor? ----------
r = .3; solids = [s for s in R['solids']]; W, D = R['breite'], R['tiefe']
frei = lambda x, z: r <= x <= W - r and r <= z <= D - r and not any(a - r < x < a + w + r and b - r < z < b + h + r for a, b, w, h in solids)
gn = 16; ok = np.array([[frei(i / gn, j / gn) for i in range(int(W * gn) + 1)] for j in range(int(D * gn) + 1)]); sx, sz = round(R['start']['at'][0] * gn), round(R['start']['at'][1] * gn); err = np.zeros_like(ok); st = [(sz, sx)]; err[sz, sx] = True
while st:
    j, i = st.pop()
    for a, b in ((j + 1, i), (j - 1, i), (j, i + 1), (j, i - 1)):
        if 0 <= a < ok.shape[0] and 0 <= b < ok.shape[1] and ok[a, b] and not err[a, b]: err[a, b] = True; st.append((a, b))
OX, OY = X0 + R['ox'] * 2 / 3, Y0 + R['oy'] * 2 / 3; schirm = lambda x, z: (round(OX + x * 16), round(OY + z * 16))
maske = {}
def ding(i, q):
    a = np.zeros((R['H'], R['W']), np.float32); al = lade(f'ding_{i}')[..., 3]; x, y = q['x'], q['y']; ya, xa = max(0, -y), max(0, -x); yb, xb = min(al.shape[0], R['H'] - y), min(al.shape[1], R['W'] - x); a[y + ya:y + yb, x + xa:x + xb] = al[ya:yb, xa:xb]; return buehne(a, 0) >= 128
bew = {q['i'] for q in R['beweglich']}
for i, q in enumerate(R['items']):
    if q['w'] and i not in bew: maske[i] = (q['key'], ding(i, q))
mauer = buehne(lade('mauer')[..., 3], 0) >= 128
keys = sorted({k for k, _ in maske.values() if k < D}); baender = [0] + keys; K2 = {z: [] for z in ('aus', 'an')}
FIGB, FIGH, FUSSX, FUSSY = 32, 48, 16, 45
for bi, von in enumerate(baender): # Hollerers z liegt zwischen diesem und dem nächsten Wert
    bis = baender[bi + 1] if bi + 1 < len(baender) else D; m = mauer.copy(); erreichbar = np.zeros((224, 256), bool)
    for k, q in maske.values():
        if k > von: m |= q
    js = [j for j in range(ok.shape[0]) if von <= j / gn < bis or (j / gn - 1 / gn < von <= j / gn)]
    sitz = [(s['x'], s['z']) for s in R['sitze'] if von <= s['z'] < bis]
    for x, z in [(i / gn, j / gn) for j in js for i in np.flatnonzero(err[j])] + sitz: a, b = schirm(x, z); erreichbar[max(0, b - FUSSY - 1):b + 4, max(0, a - FUSSX - 1):a + 17] = True
    mk, ek = kach(m), kach(erreichbar)
    for z in K2:
        e, n = FA[z, 0]; k2 = np.zeros((28, 32), int)
        for i in range(28):
            for j in range(32):
                if ek[i, j].any() and mk[i, j].any(): k2[i, j] = eintr(e[i, j], np.where(mk[i, j], n[i, j], 0).astype(np.uint8), 1)
        K2[z].append(k2)
assert len(V.t) <= 1024, len(V.t)
daten['RAUM_KACHELN'] = V.daten(); daten['RAUM_PALETTE'] = cg; daten['RAUM_KARTE1'] = b''.join(bytes16(K1[z]).ljust(2048, b'\0') for z in ('aus', 'an')); daten['RAUM_KARTE2'] = b''.join(bytes16(k).ljust(2048, b'\0') for z in ('aus', 'an') for k in K2[z])
tab.append(f'BAENDER = {len(baender)}'); wort('band_z', *[round(k * E) for k in keys], 0x7fff)

# ---------- Figuren ----------
WEG = {'player': (0, 0), 'graf': (1, 1)}  # welche von je drei Spalten und Zeilen wegfällt; so gewählt, dass Augen, Brille und Hutband bleiben
def knapp(a, wx, wy): xs = [x for x in range(a.shape[1]) if x % 3 != wx]; ys = [y for y in range(a.shape[0]) if y % 3 != wy]; return a[ys][:, xs]
def zelle(a, wx, wy): # 40×68 → 32×48, Fuß bei (16, 45)
    q = knapp(a, wx, wy); fx = sum(x % 3 != wx for x in range(20)); fy = sum(y % 3 != wy for y in range(R['figur'][2])); o = np.zeros((FIGH + 8, FIGB + 8, 4), np.float32); y, x = FUSSY - fy + 4, FUSSX - fx + 4; o[y:y + q.shape[0], x:x + q.shape[1]] = q; assert not o[:4, :, 3].any() and not o[-4:, :, 3].any() and not o[:, :4, 3].any() and not o[:, -4:, 3].any(); return o[4:-4, 4:-4]
def farb1(bilder, K=15):
    X = np.concatenate([b[b[..., 3] >= 128][:, :3] for b in bilder]); p = rund(km(probe(X, 9000), K, it=16)); return p, [np.where(b[..., 3] >= 128, nah(b[..., :3].reshape(-1, 3), p).argmin(1).reshape(b.shape[:2]) + 1, 0).astype(np.uint8) for b in bilder]
objk = lambda n: b''.join(ebenen(t) for t in kach(n).reshape(-1, 8, 8))  # zeilenweise
OP = {}
def bogen(id, sit): a = lade(f'figur_{id}_{"sitzt" if sit else "geht"}'); return lambda f, d: zelle(a[d * 68:d * 68 + 68, f * 40:f * 40 + 40], *WEG[id])
g, s = bogen('player', 0), bogen('player', 1); pb = [g(f, d) for d in range(4) for f in range(8)] + [s(f, d) for d in range(4) for f in (6, 7)]; OP['player'], pn = farb1(pb); daten['HOLLERER'] = b''.join(objk(n) for n in pn)
stat = []; q = R['leute'][0]; assert len(R['leute']) == 1 and q['sit']; gx, gy = schirm(q['x'], q['z']); vorn = np.zeros((224, 256), bool)
for k, m in maske.values():
    if k > q['z'] + q['keyOff']: vorn |= m
gb = [bogen(q['id'], 1)(f, q['dir']) for f in (6, 7)]
for b in gb: b[..., 3][vorn[gy - FUSSY:gy - FUSSY + FIGH, gx - FUSSX:gx - FUSSX + FIGB]] = 0
OP['graf'], gnr = farb1(gb); daten['GRAF'] = b''.join(objk(n) for n in gnr); wort('graf_ort', gx - FUSSX, gy - FUSSY, round((q['z'] + q['keyOff']) * E))
[q] = R['beweglich']; gl = []
for k in range(q['n']):
    a = knapp(lade(f'beweglich_{q["i"]}_{k}'), 1, 1); o = np.zeros((32, 16, 4), np.float32); o[32 - a.shape[0]:, (16 - a.shape[1]) // 2:(16 - a.shape[1]) // 2 + a.shape[1]] = a; gl.append(o)
OP['globus'], gln = farb1(gl); daten['GLOBUS'] = b''.join(objk(n) for n in gln); it = R['items'][q['i']]; wort('globus_ort', round(X0 + (it['x'] + it['w'] / 2) * 2 / 3) - 8, round(Y0 + (it['y'] + it['h']) * 2 / 3) - 32, round(q['key'] * E)); tab.append(f'GLOBUS_BILDER = {q["n"]}')
# Blasen und Schatten
blase = '''
................
..11111111111...
.1222222222221..
.1222222222221..
.1222222222221..
.1222222222221..
.1222222222221..
.1222222222221..
.1222222222221..
.1222222222221..
..11111111111...
......121.......
.......1........
................
................
................'''.split()
zeich = {'punkte': ['', '', '', '..33.33.33', '..33.33.33'], 'ruf': ['.....33', '.....33', '.....33', '.....33', '', '.....33'], 'sitz': ['', '', '..3333333', '...33333', '....333', '.....3'], 'auge': ['', '...33333', '..3.....3', '.3..333..3', '..3.....3', '...33333']}
def bl(z):
    a = np.array([[int(c) if c != '.' else 0 for c in l] for l in blase], np.uint8)
    for y, l in enumerate(z):
        for x, c in enumerate(l):
            if c == '3': a[y + 3, x + 2] = 3
    return a
sch = np.array([[4 if ((x - 15.5) / 8.5) ** 2 + ((y - 8) / 2.7) ** 2 <= 1 and (x + y) % 2 == 0 else 0 for x in range(16)] for y in range(16)], np.uint8)
blasen = {k: bl(z) for k, z in zeich.items()}; OP['zeichen'] = [hexf(c) for c in ('6a4a1a', 'f6e2b0', '2a1a0a', '1c0e12')]
# Kleinteile liegen fest im Speicher: Spalten 12–15 der ersten sechs Zeilen und das Auge ganz am Ende
fest = np.zeros((6, 4, 32), np.uint8); leg = lambda y, x, n: fest.__setitem__((slice(y, y + 2), slice(x, x + 2)), np.frombuffer(objk(n), np.uint8).reshape(2, 2, 32))
leg(0, 2, sch); leg(2, 2, blasen['punkte']); leg(4, 2, blasen['ruf']); leg(4, 0, blasen['sitz']); daten['KLEINTEILE'] = fest.tobytes(); daten['AUGE'] = objk(blasen['auge'])
byte('blasen_nr', 2 * 16 + 14, 4 * 16 + 14, 4 * 16 + 12, 30 * 16 + 14 & 255); byte('blasen_hoch', 0, 0, 0, 1)

# ---------- Porträts: 72×80 Punkte in Originalgröße ----------
AUS = {'player': (12, 4), 'graf': (12, 4)}; namen = ['player', 'graf']; PB = []
for id in namen:
    a = lade('portraet_' + id, 'RGB'); x, y = AUS[id]; bil = []
    for f in range(3): o = np.zeros((80, 80, 4), np.float32); o[:, :72, :3] = a[y:y + 80, f * 96 + x:f * 96 + x + 72]; o[:, :72, 3] = 255; bil.append(o)
    bl16 = lambda o: o.reshape(5, 16, 5, 16, 4).swapaxes(1, 2).reshape(25, 16, 16, 4); alle = np.concatenate([bl16(o) for o in bil]); sicht = [b[b[..., 3] > 0][:, :3] for b in alle]; pal = paletten(sicht, 3); m, dat, tafel = {}, [], []
    for b in alle:
        X = b[..., :3].reshape(-1, 3); e = [np.where(b[..., 3].reshape(-1) > 0, nah(X, p).min(1), 0).sum() for p in pal]; j = int(np.argmin(e)); n = np.where(b[..., 3] > 0, nah(X, pal[j]).argmin(1).reshape(16, 16) + 1, 0).astype(np.uint8); key = n.tobytes()
        if key not in m: m[key] = len(dat); dat.append(objk(n))
        k = m[key]; tafel.append((6 + k // 8 * 2) * 16 + k % 8 * 2 | j << 9 | 3 << 12)
    assert len(dat) <= 96; reihen = -(-len(dat) // 8); v = np.zeros((reihen * 2, 16, 32), np.uint8)
    for k, d in enumerate(dat): v[k // 8 * 2:k // 8 * 2 + 2, k % 8 * 2:k % 8 * 2 + 2] = np.frombuffer(d, np.uint8).reshape(2, 2, 32)
    daten['PORTRAET_' + id.upper()] = v.tobytes(); daten['PORTRAETPAL_' + id.upper()] = cgram(pal); wort('tafel_' + id, *tafel); PB.append((id, len(v.tobytes()), len(dat)))
daten['OBJ_PALETTE'] = bytes(32) + cgram([OP['player'], OP['graf'], OP['zeichen'], OP['globus']])  # OBJ-Paletten 3 (frei), 4, 5, 6, 7

# ---------- Nahansichten ----------
for v in R['ansichten']:
    a = lade('ansicht_' + v, 'RGB'); o = np.zeros((224, 256, 3), np.float32) + np.array(hexf('0c0810')); h, w = a.shape[:2]; y, x = max(8, (184 - h) // 2), (256 - w) // 2; o[y:y + h, x:x + w] = a; T = kach(o); P2 = paletten([t.reshape(64, 3) for t in T.reshape(-1, 8, 8, 3) if t.std() > 0] , 7); PAL = P2; e, n = farben(T); V2 = Vorrat(); km2 = np.array([[V2.nr(n[i, j]) | (int(e[i, j]) + 1) << 10 for j in range(32)] for i in range(28)]); assert len(V2.t) <= 1024
    N = v.upper(); daten['ANSICHT_' + N] = V2.daten(); daten['ANSICHTKARTE_' + N] = bytes16(km2).ljust(2048, b'\0'); daten['ANSICHTPAL_' + N] = cgram(P2)

# ---------- Schrift, Rahmen, Schilder, Titel (zwei Bit je Punkt) ----------
Zn = F['zeichen']; GL, BR = bytearray(), bytearray()
for s in 'rib':
    for c in Zn: w, z = F['schrift'][s][c]; BR.append(w); GL += b''.join(int(q).to_bytes(2, 'little') for q in z)
pfeil = [0, 0, 0, 0, 0x2000, 0x3000, 0x3800, 0x3c00, 0x3800, 0x3000, 0x2000, 0, 0, 0, 0, 0]; daten['GLYPHEN'] = bytes(GL) + b''.join(q.to_bytes(2, 'little') for q in pfeil); daten['BREITEN'] = bytes(BR); tab.append(f'GLYPHEN_JE = {len(Zn)}')
def kl(t): return np.array([[int(c) if c != '.' else 0 for c in l] for l in t.split()], np.uint8)
ecke = kl('...22222 ..233333 .2333333 23331111 23311333 23313111 23313111 23313111'); kante = kl('22222222 33333333 33333333 11111111 33333333 11111111 11111111 11111111'); links = kante.T.copy()
mehr = kl('11222221 11122211 11112111 33333333 11111111 33333333 33333333 22222222'); r_ecke = kl('........ ........ ........ ........ ....2222 ....2333 ....2333 ....2331'); r_oben = kl('........ ........ ........ ........ 22222222 33333333 33333333 11111111'); r_links = r_oben.T.copy()
rahmen = [np.zeros((8, 8), np.uint8), np.ones((8, 8), np.uint8), ecke, kante, links, mehr, r_ecke, r_oben, r_links]; daten['RAHMEN'] = b''.join(ebenen(t, 2) for t in rahmen)
def schreib(a, t, s, x, y, c):
    for q in t:
        w, z = F['schrift'][s][q]
        for j in range(16):
            for i in range(16):
                if z[j] << i & 0x8000 and 0 <= y + j < a.shape[0]: a[y + j, x + i] = c
        x += w
raum_js = {i: n for i, n in enumerate(S['wer'])}; NAM = {'': ''}; breit = []
import re
for i, w in enumerate(S['wer']):
    a = np.zeros((16, 112), np.uint8); t = None
    if w:
        nr = S['fest']['namen'][i]; t = S['texte'][nr]['t']; px = S['namenBreite'][i] + 14; n = -(-px // 8); b = n * 8; a[:, :b] = 1; a[0, :b] = a[15, :b] = 3; a[:, 0] = a[:, b - 1] = 3; a[1, 1:b - 1] = a[14, 1:b - 1] = 2; a[1:15, 1] = a[1:15, b - 2] = 2
        for y, x in ((0, 0), (0, b - 1), (15, 0), (15, b - 1)): a[y, x] = 0
        schreib(a, t, 'b', (b - S['namenBreite'][i]) // 2, 1, 2); breit.append(n)
    else: breit.append(0)
    if w: daten[f'SCHILD_{i}'] = b''.join(ebenen(k, 2) for k in kach(a).reshape(-1, 8, 8))
byte('schild_breite', *breit)
t = lade('titel')[..., 3] / 255; o = np.zeros(t.shape, np.uint8); sh = np.zeros_like(t); sh[1:, 1:] = t[:-1, :-1]; o[sh > .45] = 1; o[t > .22] = 3; o[t > .58] = 2; daten['TITEL'] = b''.join(ebenen(k, 2) for k in kach(o).reshape(-1, 8, 8))
p2 = [['f8efd6', '3a2620', 'a8323e'], ['f8efd6', '5e4434', 'a87a3a'], ['a8323e', 'fff4dc', 'c89a4a'], ['0c0810', 'fbecc4', 'c09858']]; daten['TEXT_PALETTE'] = b''.join(b15(hexf(c)).to_bytes(2, 'little') for p in p2 for c in ['000000'] + p); tab.append(f'GRUND = {b15(grund)}')

# ---------- Texte und Befehle ----------
if len(S['code']) > 0xffff: raise SystemExit('Handlung zu groß für eine Bank')
daten['HANDLUNG'] = bytes(S['code']); tx = bytearray(); ofs = []
for t in S['texte']: ofs.append(len(tx)); tx += bytes(t['b'])
assert len(tx) < 0xffff; daten['TEXTE'] = bytes(tx); daten['TEXTORT'] = b''.join(o.to_bytes(2, 'little') for o in ofs); byte('text_zeilen', *[t['z'] for t in S['texte']])
for k, v in S['OP'].items(): tab.append(f'OP_{k} = {v}')
fe = S['fest']; tab += [f'TEXT_{k.upper()} = {v}' for k, v in fe.items() if isinstance(v, int)]; wort('ansicht_text', *fe['ansichten']); tab += [f'EIN_BETRETEN = {S["ein"]["betreten"]}', f'EIN_TUER = {S["ein"]["tuer"]}', f'MERKER_ZAHL = {len(S["merker"])}']

# ---------- Hindernisse und Dinge zum Untersuchen, in 1/256 Raumkacheln ----------
e = lambda v: round(v * E)
wort('hindernisse', *[v for a, b, w, h in solids for v in (e(a - r), e(a + w + r), e(b - r), e(b + h + r))], 0x7fff); wort('raum_grenzen', e(r), e(W - r), e(r), e(D - r)); [ex] = R['exits']; a, b, w, h = ex['rect']; wort('ausgang', e(a), e(a + w), e(b), e(b + h))
st = R['start']['at']; wort('start_ort', e(st[0]), e(st[1]), st[2]); [q] = R['sitze']; wort('sitz_ort', e(q['x']), e(q['z']), q['dir'], e(q['stand'][0]), e(q['stand'][1]), q['standDir'])
Q = []  # Art, Reichweite in 1/32, Vorzug in 1/128, Rechteck, Befehl, Zeichen, Bildpunkt der Blase
def dazu(art, rect, reach, prio, ein, zei, bx, bz, hoch): x, y = OX + bx * 16, OY + bz * 16 - hoch * 2 / 3; a, b, w, h = rect; Q.append([art, round((.85 + reach) * 32), round(prio * 128), e(a), e(b), e(a + w), e(b + h), ein, zei, round(x) - 7, round(y) - 14, 0])
for i, q in enumerate(R['inter']): a, b, w, h = q['rect']; dazu(0, q['rect'], 0, q['prio'], S['ein']['dinge'][i], 3 if q['nah'] else 1, a + w / 2, b + h / 2, 50 if q['act'] == 'lamp' else 40)
for i, q in enumerate(R['sitze']): dazu(1, [q['x'], q['z'], 0, 0], 0, -.05, S['ein']['sitze'][i], 2, q['x'], q['z'], 30)
for i, q in enumerate(R['leute']): dazu(2, [q['x'], q['z'], 0, 0], q['reach'], .1, S['ein']['leute'][i], 0, q['x'], q['z'], 58)
tab.append(f'DINGE = {len(Q)}'); wort('dinge', *[v for q in Q for v in q]); tab.append(f'OBEN_X = {round(OX)}\nOBEN_Y = {round(OY)}')
json.dump({'dinge': Q, 'merker': S['merker'], 'texte': [t['t'] for t in S['texte']], 'baender': len(baender), 'raum': [W, D], 'solids': solids}, open(Z + 'probe.json', 'w'))

# ---------- Bänke zu 64 KB ab $C1 ----------
baenke = []
for n, d in sorted(daten.items(), key=lambda q: -len(q[1])):
    assert len(d) <= 65536, n
    for k, b in enumerate(baenke):
        if len(b) + len(d) <= 65536: break
    else: baenke.append(bytearray()); k = len(baenke) - 1
    tab.append(f'{n} = ${0xc1 + k:02x}{len(baenke[k]):04x}\nL_{n} = {len(d)}'); baenke[k] += d
os.makedirs(H + '/bau', exist_ok=True)
for f in glob.glob(H + '/bau/bank*.bin'): os.remove(f)
for k, b in enumerate(baenke): open(H + f'/bau/bank{k}.bin', 'wb').write(bytes(b).ljust(65536, b'\xff'))
open(H + '/bau/daten.inc', 'w').write('\n'.join(l for l in '\n'.join(tab).split('\n') if ' = ' in l) + '\n'); open(H + '/bau/tabellen.inc', 'w').write('\n'.join(l for l in '\n'.join(tab).split('\n') if ' = ' not in l) + '\n'); open(H + '/bau/baenke.inc', 'w').write('\n'.join(f'.segment "BANK{k + 1}"\n.incbin "bank{k}.bin"' for k in range(len(baenke))) + '\n')
print(f'Raum: {len(V.t)} Kacheln, {len(baender)} Tiefenstufen; Porträts {PB}; Daten {sum(map(len, daten.values())) / 1024:.0f} KB in {len(baenke)} Bänken')
# Vorschau, ohne Emulator
def zeige(k, pal, kach_):
    o = np.zeros((224, 256, 3), np.uint8)
    for i in range(28):
        for j in range(32):
            v = int(k[i, j]); t = kach_[v & 1023]; t = t[::-1] if v >> 15 & 1 else t; t = t[:, ::-1] if v >> 14 & 1 else t; p = np.vstack([[255, 0, 255], pal[max(0, (v >> 10 & 7) - 1)]]); o[i * 8:i * 8 + 8, j * 8:j * 8 + 8] = p[t]
    return o
PR = [np.frombuffer(cg, '<u2')[i * 16 + 1:i * 16 + 16] for i in range(7)]; PR = [np.stack([(p & 31), (p >> 5 & 31), (p >> 10 & 31)], 1) * 255 // 31 for p in PR]
Image.fromarray(np.hstack([zeige(K1['aus'], PR, V.t), zeige(K1['an'], PR, V.t), zeige(K2['aus'][0], PR, V.t)])).save(Z + 'vorschau.png')
