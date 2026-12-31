"""Letzter Schritt: rechnet die Bilder auf SNES-Kacheln und Farbpaletten um und packt alles in ROM-Bänke.
Maßstab 2:3, eine Raumkachel ist 16 Bildpunkte breit. Hintergrund 7 Paletten zu 15 Farben, Figuren je eine, Porträts drei."""
import glob, json, os, re
import leute_rechnen, packen
import numpy as np
from PIL import Image
import licht, raum_rechnen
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

daten, tab, FERN = {}, [], set()  # große Blöcke für die ROM-Bänke; kleine Tabellen als Assembler. FERN: liegt nicht beim Programm, sondern in der Tafelbank $C0
def wort(name, *w): tab.append(f'{name}: .word ' + ', '.join(str(int(v) & 0xffff) for v in w) if w else f'{name}:')
def byte(name, *w): tab.append(f'{name}: .byte ' + ', '.join(str(int(v) & 0xff) for v in w))
def fern(name, *w): FERN.add(name); wort(name, *w)

# ---------- die Räume, siehe raum_rechnen.py ----------
A, RD = raum_rechnen.alle(); KR = RD['kanzlei']; NR = {r['raum']: i for i, r in enumerate(A['raeume'])}
grund = np.array(raum_rechnen.GRUND, np.float32); e = lambda v: round(v * E); bytes16 = lambda a: np.asarray(a, np.uint16).astype('<u2').tobytes()
OX, OY = X0 + R['ox'] * 2 / 3, Y0 + R['oy'] * 2 / 3; schirm = lambda x, z: (round(OX + x * 16), round(OY + z * 16))
def buehne(a, fill): # in 2:3 verkleinern und auf den Bildschirm setzen
    im = Image.fromarray(a.astype(np.uint8)); w, h = round(im.width * 2 / 3), round(im.height * 2 / 3); im = im.resize((w, h), Image.LANCZOS); o = Image.new(im.mode, (256, 224), fill); o.paste(im, (X0, Y0)); return np.asarray(o, np.float32)
maske = {}
def ding(i, q):
    a = np.zeros((R['H'], R['W']), np.float32); al = lade(f'ding_{i}')[..., 3]; x, y = q['x'], q['y']; ya, xa = max(0, -y), max(0, -x); yb, xb = min(al.shape[0], R['H'] - y), min(al.shape[1], R['W'] - x); a[y + ya:y + yb, x + xa:x + xb] = al[ya:yb, xa:xb]; return buehne(a, 0) >= 128
bew = {q['i'] for q in R['beweglich']}
for i, q in enumerate(R['items']):
    if q['w'] and i not in bew: maske[i] = (q['key'], ding(i, q))
FIGB, FIGH, FUSSX, FUSSY = 32, 48, 16, 45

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
# Hollerer: 40 Bilder mit Hut, dann 40 ohne. In jedem Licht dieselben Farbnummern, nur die Farbtabelle wechselt
hb = []
for l in range(A['lichter']):
    q = {(b, s): lade(f'raeume/hollerer_{l}_{b}{s}') for b in (0, 1) for s in (0, 1)}; hb.append(np.stack([zelle(q[b, s][d * 68:d * 68 + 68, f * 40:f * 40 + 40], *WEG['player']) for b in (0, 1) for s, d, f in [(0, d, f) for d in range(4) for f in range(8)] + [(1, d, f) for d in range(4) for f in (6, 7)]]))
hb = np.stack(hb, 3); da = hb[..., 0, 3] >= 128; HX = hb[..., :3][da].reshape(-1, 3 * A['lichter']); hp = raum_rechnen.km(rng, probe(HX, 9000), 15, it=16); hn = np.zeros(da.shape, np.uint8); hn[da] = np.concatenate([raum_rechnen.abst(HX[i:i + 9000], hp).argmin(1) for i in range(0, len(HX), 9000)]) + 1
daten['HOLLERER'] = b''.join(objk(n) for n in hn); assert len(daten['HOLLERER']) <= 65536; daten['HOLLERERFARBEN'] = b''.join(cgram([rund(hp[:, l * 3:l * 3 + 3])]) for l in range(A['lichter'])); OP['player'] = np.zeros((15, 3))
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
namen = R['koepfe']; PB, PT = [], {}
for id in namen:
    a = lade('portraet_' + id, 'RGB'); x, y = 12, 4; bil = []
    for f in range(3): o = np.zeros((80, 80, 4), np.float32); o[:, :72, :3] = a[y:y + 80, f * 96 + x:f * 96 + x + 72]; o[:, :72, 3] = 255; bil.append(o)
    bl16 = lambda o: o.reshape(5, 16, 5, 16, 4).swapaxes(1, 2).reshape(25, 16, 16, 4); alle = np.concatenate([bl16(o) for o in bil]); sicht = [b[b[..., 3] > 0][:, :3] for b in alle]; pal = paletten(sicht, 3); m, dat, tafel = {}, [], []
    for b in alle:
        X = b[..., :3].reshape(-1, 3); e = [np.where(b[..., 3].reshape(-1) > 0, nah(X, p).min(1), 0).sum() for p in pal]; j = int(np.argmin(e)); n = np.where(b[..., 3] > 0, nah(X, pal[j]).argmin(1).reshape(16, 16) + 1, 0).astype(np.uint8); key = n.tobytes()
        if key not in m: m[key] = len(dat); dat.append(objk(n))
        k = m[key]; tafel.append((6 + k // 8 * 2) * 16 + k % 8 * 2 | j << 9 | 3 << 12)
    assert len(dat) <= 56; reihen = -(-len(dat) // 8); v = np.zeros((reihen * 2, 16, 32), np.uint8)
    for k, d in enumerate(dat): v[k // 8 * 2:k // 8 * 2 + 2, k % 8 * 2:k % 8 * 2 + 2] = np.frombuffer(d, np.uint8).reshape(2, 2, 32)
    daten['PORTRAET_' + id.upper()] = v.tobytes(); daten['PORTRAETPAL_' + id.upper()] = cgram(pal); fern('tafel_' + id, *tafel); PB.append((id, len(dat)))
# ---------- Laternenschein, siehe licht.py ----------
form, lfarbe = licht.alle(A['raeume']); lm, innen = licht.muster(form); lk, lkarte = {bytes(64): 384}, np.full((64, 32), 384); ldat = [np.zeros((8, 8), np.uint8)]
for y in range(12):
    for x in range(12):
        q = lm[y * 8:y * 8 + 8, x * 8:x * 8 + 8] - (2 if innen[y, x] else 0)
        if q.tobytes() not in lk: lk[q.tobytes()] = 384 + len(ldat); ldat.append(q.copy())
        for v in (0, 1):
            for h in (0, 1): lkarte[11 - y if v else 12 + y, 11 - x if h else 12 + x] = lk[q.tobytes()] | (3 if innen[y, x] else 2) << 10 | h << 14 | v << 15
assert len(ldat) <= 88; daten['LICHT_KACHELN'] = b''.join(ebenen(q, 2) for q in ldat); daten['LICHT_KARTE'] = bytes16(lkarte)
fuenf = lambda c: b''.join(int(q[0] | q[1] << 5 | q[2] << 10).to_bytes(2, 'little') for q in (lambda f: [np.zeros(3, int), *f[:3], np.zeros(3, int), *f[2:]])(licht.farben(c))); lnr = {}
for q, c in lfarbe.items(): lnr[fuenf(c)] = lnr.get(fuenf(c), len(lnr) * 16)
daten['LICHT_FARBEN'] = b''.join(lnr); LNR = {q: lnr[fuenf(c)] for q, c in lfarbe.items()}
flamme = np.zeros((16, 16), np.uint8); flamme[6:10, 6:10] = 2; flamme[[6, 6, 9, 9], [6, 9, 6, 9]] = 0; daten['FLAMME'] = objk(flamme)
daten['OBJ_PALETTE'] = bytes(32) + cgram([OP['player'], OP['graf'], OP['zeichen'], OP['globus']])  # OBJ-Paletten 3 (frei), 4, 5, 6, 7

# ---------- Talkarte: Papier, Zeichen, Wege ----------
KA = json.load(open(Z + 'karte.json')); PL = KA['orte']; farb = ['a8323e', 'fdf0d0', '2a1c20', 'e8c49a', 'c02a36']
teile = {'punkt': '55 55', 'marke': '2222222 2111112 2111112 2111112 2222222 ..111.. ...1... ...1...', 'ecke': '11111111 1 1 1 1 1 1 1', 'strich': '11111111', 'mann': '.3333. .3443. .3443. .3113. .3113. .3113. .3..3.'}; daten['KARTENTEILE'] = b''.join(ebenen(np.array([[int(c) if c != '.' else 0 for c in (z + [''] * 8)[y].ljust(8, '.')] for y in range(8)], np.uint8)) for z in (q.split() for q in teile.values())); [tab.append(f'KT_{k.upper()} = {96 + i}') for i, k in enumerate(teile)]
daten['OBJ_PALETTE'] = cgram([[hexf(c) for c in farb]]) + daten['OBJ_PALETTE'][32:]
punkte, ort_, wegtab = bytearray(), {}, []
for i in range(len(PL)):
    for j in range(i + 1, len(PL)): L = KA['wege'][i][j]['pts']; ort_[i, j] = (len(punkte), len(L)); punkte += bytes(v for x, y in L for v in (x, y + 8))
for i in range(len(PL)): # je Paar: erster Punkt, Schritt, Zahl, Tempo, Minuten, Dauer als Text, Ankunft
    for j in range(len(PL)):
        if i == j: wegtab += [0] * 10; continue
        w = KA['wege'][i][j]; p, l = ort_[min(i, j), max(i, j)]; assert ort_[min(i, j), max(i, j)][1] <= 126; a = w['an']; wegtab += [p if i < j else p + (l - 1) * 2, 2 if i < j else -2, l, round(l * 256 / (w['secs'] * 60)), w['min'], S['fest']['dauer'][w['dauer']], round(a[0] * E), round(a[1] * E), a[2], 0]
daten['KARTENPUNKTE'] = bytes(punkte); daten['WEGTAFEL'] = bytes16(np.array(wegtab) & 0xffff); PLNR = {q['raum']: i for i, q in enumerate(PL)}
wort('kt_ort', *[v for q in PL for v in (q['x'], q['y'] + 8, q['tag'][0] - 3, q['tag'][1] + 8 - 3, q['tag'][2] + 6, NR[q['raum']] * 2, S['fest']['orte'][PLNR[q['raum']]], 0)]); byte('kt_wahl', *[v for q in KA['wahl'] for v in q])

# ---------- Nahansichten ----------
def farben(T): # Kachelbild → Palettennummer und Farbnummern (1–15)
    X = T.reshape(-1, 64, 3); e = np.stack([((X[:, :, None] - p[None, None]) ** 2).sum(3).min(2).sum(1) for p in PAL], 1).argmin(1); n = np.stack([((X[i][:, None] - PAL[e[i]][None]) ** 2).sum(2).argmin(1) + 1 for i in range(len(X))]).astype(np.uint8)
    return e.reshape(T.shape[:2]), n.reshape(*T.shape[:2], 8, 8)
for v in [*R['ansichten'], 'karte']:
    a = lade('karte' if v == 'karte' else 'ansicht_' + v, 'RGB'); o = np.zeros((224, 256, 3), np.float32) + np.array(hexf('0c0810')); h, w = a.shape[:2]; y, x = max(8, (184 - h) // 2), (256 - w) // 2; o[y:y + h, x:x + w] = a; T = kach(o); P2 = paletten([t.reshape(64, 3) for t in T.reshape(-1, 8, 8, 3) if t.std() > 0] , 7); PAL = P2; e, n = farben(T); V2 = Vorrat(); km2 = np.array([[V2.nr(n[i, j]) | (int(e[i, j]) + 1) << 10 for j in range(32)] for i in range(28)]); assert len(V2.t) <= 1024
    N = v.upper(); daten['ANSICHT_' + N] = V2.daten(); daten['ANSICHTKARTE_' + N] = bytes16(km2).ljust(2048, b'\0'); daten['ANSICHTPAL_' + N] = cgram(P2)

# ---------- Schrift, Rahmen, Schilder, Titel (zwei Bit je Punkt) ----------
Zn = F['zeichen']; GL, BR = bytearray(), bytearray()
for s in 'ribk':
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
schilder = []
for i, q in enumerate(S['namen']): # je Person zwei, denn manche lernt man erst mit Namen kennen
    for k in (0, 1) if i else ():
        a = np.zeros((16, 112), np.uint8); t = S['texte'][q['text'][k]]['t']; px = q['breit'][k] + 14; n = -(-px // 8); b = n * 8; assert b <= 112, t; a[:, :b] = 1; a[0, :b] = a[15, :b] = 3; a[:, 0] = a[:, b - 1] = 3; a[1, 1:b - 1] = a[14, 1:b - 1] = 2; a[1:15, 1] = a[1:15, b - 2] = 2
        for y, x in ((0, 0), (0, b - 1), (15, 0), (15, b - 1)): a[y, x] = 0
        schreib(a, t, 'b', (b - q['breit'][k]) // 2, 1, 2); schilder.append((b''.join(ebenen(c, 2) for c in kach(a).reshape(-1, 8, 8)), n))
daten['SCHILDER'] = b''.join(q for q, _ in schilder)
t = lade('titel')[..., 3] / 255; o = np.zeros(t.shape, np.uint8); sh = np.zeros_like(t); sh[1:, 1:] = t[:-1, :-1]; o[sh > .45] = 1; o[t > .22] = 3; o[t > .58] = 2; daten['TITEL'] = b''.join(ebenen(k, 2) for k in kach(o).reshape(-1, 8, 8))
p2 = [['f8efd6', '3a2620', 'a8323e'], ['f8efd6', '5e4434', 'a87a3a'], ['a8323e', 'fff4dc', 'c89a4a'], ['0c0810', 'fbecc4', 'c09858']]; daten['TEXT_PALETTE'] = b''.join(b15(hexf(c)).to_bytes(2, 'little') for p in p2 for c in ['000000'] + p); tab.append(f'GRUND = {b15(grund)}')

# ---------- Texte und Befehle ----------
if len(S['code']) > 0xffff: raise SystemExit('Handlung zu groß für eine Bank')
daten['HANDLUNG'] = bytes(S['code']); tx = bytearray(); ofs = []
for t in S['texte']: ofs.append(len(tx)); tx += bytes(t['b'])
assert len(tx) < 0xffff; daten['TEXTE'] = bytes(tx); daten['TEXTORT'] = b''.join(o.to_bytes(2, 'little') for o in ofs); daten['TEXTZEILEN'] = bytes(t['z'] for t in S['texte'])
for k, v in S['OP'].items(): tab.append(f'OP_{k} = {v}')
fe = S['fest']; tab += [f'TEXT_{k.upper()} = {v}' for k, v in fe.items() if isinstance(v, int)]; assert len(S['merker']) <= 1024; tab += [f'MERKER_ZAHL = {len(S["merker"])}', f'WERT_ZAHL = {len(S["werte"])}', f'MERK_FREMD = {S["merkFremd"]}']

# ---------- Dinge zum Untersuchen, in 1/256 Raumkacheln ----------
e = lambda v: round(v * E)
st = R['start']['at']; wort('start_ort', e(st[0]), e(st[1]), st[2]); solids = R['solids']; W, D = R['breite'], R['tiefe']
DING = 28; Q = []  # Art, Reichweite in 1/32, Vorzug in 1/128, Rechteck, Befehl, Zeichen, Bildpunkt der Blase, Sitz, Bedingung (Befehl oder 0), Mensch (Nummer × 2 oder $FFFF)
def dazu(art, rect, reach, prio, ein, zei, bx, bz, hoch, sitz=0, bed=0, mensch=0xffff): x, y = OX + bx * 16, OY + bz * 16 - hoch * 2 / 3; a, b, w, h = rect; Q.append([art, round((.85 + reach) * 32), round(prio * 128), e(a), e(b), e(a + w), e(b + h), ein, zei, round(x) - 7, round(y) - 14, sitz, bed, mensch])
SITZE = []; sitz_dazu = lambda q: (SITZE.append([e(q['x']), e(q['z']), q['dir'], e(q['stand'][0]), e(q['stand'][1]), q['dir'] if q['standDir'] is None else q['standDir'], e(q['keyOff']), 0]), (len(SITZE) - 1) * 16)[1]
SG = {r['raum']: r for r in S['raeume']}; GESCH, GO, AUSL, PROBE = [], {}, [], {}; DVON, AUS, AVON, ENDEN = {}, [], {}, {}
def geschichte(r): # ein Raum der Handlung: eigene Dinge, Leute, Türen und Auslöser
    n = r['raum']; g = SG[n]; d0, sitz0 = len(Q), len(SITZE)
    for q in g['dinge']: a, b, w, h = q['rect']; dazu(0, q['rect'], 0, q['prio'], q['ein'], 3 if q['nah'] else 1, a + w / 2, b + h / 2, 50 if q['act'] == 'lamp' else 40, 0, q['bed'])
    for q in g['sitze']: dazu(1, [q['x'], q['z'], 0, 0], q['reach'], -.05, q['ein'], 2, q['x'], q['z'], 30, sitz_dazu(q), q['bed'])
    zus = [(k, z) for k, z in enumerate(r['zustand']) if z.get('geschichte') is not None]; wer = {q['key']: q for q in g['leute']}; L = zus[0][1]['leute'] if zus else []; leute = []; assert all([m['key'] for m in z['leute']] == [m['key'] for m in L] for _, z in zus)
    for i, m in enumerate(L): q = wer.pop(m['key'], None); leute += [q['bed'], q['wer'] | q['tl'] << 8] if q else [S['nichts_nein'], 0]; q and q['ein'] is not None and dazu(2, [m['x'], m['z'], 0, 0], q['reach'], .1, q['ein'], 0, m['x'], m['z'], 58, 0, 0, i * 2)
    if n == 'kanzlei': [dazu(2, [q['x'], q['z'], 0, 0], q['reach'], .1, wer.pop(q['id'])['ein'], 0, q['x'], q['z'], 58) for q in R['leute']]
    assert not wer, wer; d1, a0 = len(Q), len(AUS)
    for q in g['tueren']: a, b, w, h = q['rect']; AUS.append([e(a), e(a + w), e(b), e(b + h), 0xfffe, q['ein'], 0, 0])
    AUS.append([0xffff] * 8); t0 = len(AUSL)
    for q in g['ausloeser']: a, b, w, h = q['zone'] or (0, 0, 0, 0); AUSL.append([*((e(a), e(a + w), e(b), e(b + h)) if q['zone'] else (1, 0, 0, 0)), 0xffff if q['idle'] is None else round(q['idle'] * 60), q['merker'], q['ein'], q['bed']])
    mk = lambda f: 0xffff if not f else (lambda k: S['merker'].index(k))(*f); zst = [v for k, z in sorted(zus, key=lambda q: -len(q[1]['geschichte'])) for v in (mk(z['geschichte']), k)] or [0xffff, 0]; zst += [0xffff, zst[-1]] if zst[-2] != 0xffff else []
    start = 0xffff if g['start'] < 0 else (sitz0 + g['start']) * 16; GO[n] = len(GESCH); fern(f'gesch_{n}', d0 * DING, d1 * DING, a0 * 16, t0 * 16, len(AUSL) * 16, g['betreten'], g['besuch'], start, len(leute) // 2, *zst, *leute, 0); GESCH.append(n)
    PROBE[n] = dict(dinge=[d0, d1], leute=[m['key'] for m in L], tueren=[q['rect'] for q in g['tueren']], zustand=[k for k, _ in zus])
for r in A['raeume']: # Rundgang: Sitzplätze und Türen. Türen führen in einen Raum oder auf die Karte
    n = r['raum']; OX, OY = RD[n]['OX'], RD[n]['OY']
    if n in SG: geschichte(r)
    v = len(Q); n == 'kanzlei' or [dazu(1, [q['x'], q['z'], 0, 0], q['reach'], -.05, S['nichts'], 2, q['x'], q['z'], 30, sitz_dazu(q)) for q in r['sitze']]; DVON[n] = (v, len(Q))
    AVON[n] = len(AUS)
    for q in r['aus'] if n != 'kanzlei' else ():
        a, b, w, h = q['rect']; ort = [e(a), e(a + w), e(b), e(b + h)]; hin = lambda to, s, zeiten=0, stunden=0: AUS.append(ort + [NR[to], e(s[0]), 0xffff if s[1] is None else e(s[1]), s[2] | (4 if stunden else 0) | zeiten << 8])  # zeiten: Bit je Tageszeit, 0 immer
        if q['karte']: AUS.append(ort + [0xffff, 0, 0, 0])
        elif q['nachts']: hin(q['to'], q['spawn'], 31); hin(q['nachts']['to'], q['nachts']['spawn'], 32)
        else:
            auf = sum((h is None) << i for i, h in enumerate(q['hinweis']))
            if auf: hin(q['to'], q['spawn'], 0 if auf == 63 else auf, q.get('stunden', 0))
            for h in dict.fromkeys(q['hinweis']): # abgesperrt: der Satz dazu
                if h: AUS.append(ort + [0xfffd, fe['gesperrt'][h], 0, sum((v == h) << i for i, v in enumerate(q['hinweis'])) << 8])
    ENDEN[n] = len(AUS); AUS.append([0xffff] * 8)
fern('dinge', *[v for q in Q for v in q]); wort('sitze', *[v for q in SITZE for v in q]); wort('ausgaenge', *[v for q in AUS for v in q]); fern('ausloeser', *[v for q in AUSL for v in q]); x, z, d = A['start']['dorf']; tab.append(f'RAUM_DORF = {NR["dorf"]}\nDING = {DING}'); wort('dorf_ort', e(x), e(z), d); wort('zeit_text', *fe['zeiten'])
fern('raumnr', *[NR[r['raum']] * 2 for r in A['raeume']])
json.dump({'dinge': Q, 'geschichte': PROBE, 'sitze': SITZE, 'ding': DING, 'merker': S['merker'], 'werte': S['werte'], 'wer': S['wer'], 'namen': S['namen'], 'texte': [t['t'] for t in S['texte']], 'raum': [W, D], 'solids': solids, 'raeume': [dict(name=r['raum'], OX=RD[r['raum']]['OX'], OY=RD[r['raum']]['OY'], w=RD[r['raum']]['w'], h=RD[r['raum']]['h'], sitzbereich=DVON[r['raum']], aus=AUS[AVON[r['raum']]:ENDEN[r['raum']]]) for r in A['raeume']]}, open(Z + 'probe.json', 'w'))

# ---------- Bänke zu 64 KB ----------
# Bis 4 MB liegt alles ab $C0. Darüber hinaus (ExHiROM, wie bei den größten Spielen der Zeit) folgen die Bänke ab $40, und in der ersten davon liegt der Kopf der ROM.
# Zuerst die Kacheln aller Räume am Stück, auch über Bankgrenzen. Alles andere liegt jeweils ganz in einer Bank
adr = lambda o: 0xc00000 + o if o < 0x400000 else o
LB = leute_rechnen.alle(A, RD, LNR); daten['LEUTETAFEL'], daten['LEUTEFARBEN'] = LB['tafel'], LB['farben']; daten['SCHATTEN'] = objk(np.where(np.array([[((x - 7.5) / 7.8) ** 2 + ((y - 8) / 2.6) ** 2 <= 1 and (x + y) % 2 == 0 for x in range(16)] for y in range(16)]), 4, 0).astype(np.uint8))
wort('zelle_nr', *[q for y in range(6, 20, 2) for x in range(0, 16, 2) for q in [y * 16 + x]], *[y * 16 + x for y in (0, 2, 4) for x in (4, 6, 8, 10)], *[y * 16 + x for y in range(20, 30, 2) for x in range(0, 16, 2)])  # 16×16-Plätze im Figurenspeicher: 56 beim Porträt, 12 beim Grafen, 40 beim Laternenschein
am_stueck = bytearray(LB['teile']); tab.append('TEILE_BANK = $C1'); ORT = {}; KOPF = 0xff90
for n in NR: ORT[n, 'kacheln'] = adr(0x10000 + len(am_stueck)); am_stueck += RD[n]['kacheln']
assert len(am_stueck) <= 63 * 65536; baenke = [am_stueck[i:i + 65536] for i in range(0, len(am_stueck), 65536)]; stuecke = [(n, d) for n, d in daten.items()]; gleich = {}
def flach(n, s): # der Raum am Stück, je Kachel ihre Nummer
    d = RD[n]; k, b = np.frombuffer(d['karten'][s], '<u2').reshape(d['BH'], d['BW']) // 32, np.frombuffer(d['bloecke'][s], '<u2').reshape(-1, 4, 4); return b[k].swapaxes(1, 2).reshape(-1).astype(int)
# Karten: die erste je Raum ganz, die anderen als Unterschied. Eine Nummer, die zum ersten Mal vorkommt, ist meist um eins größer als die letzte neue und steht dann als 0 (im Unterschied als 1), das packt sich viel besser
def grund_(v): n = 0; o = np.empty(len(v), int); [(o.__setitem__(i, 0 if q == n else q + 1), n := n + (q == n)) for i, q in enumerate(v)]; return bytes16(o)
def unterschied(v, g):
    neu = set(v[v != g].tolist()) - set(g.tolist()); n = von = min(neu) if neu else 0; o = []
    for q, a in zip(v.tolist(), g.tolist()): o.append(0 if q == a else 1 if q == n else q + 2); n += q == n and q != a
    return bytes16([von, *o])
KART = {}
for n in NR:
    f = [flach(n, s) for s in range(len(RD[n]['karten']))]; assert len(f[0]) * 4 + 2 <= 65536 and max(v.max() for v in f) < 0xfffd; KART[n] = [grund_(f[0])] + [None if (v == f[0]).all() else unterschied(v, f[0]) for v in f[1:]]
gep = dict(zip([(n, s) for n in KART for s, q in enumerate(KART[n]) if q], packen.alle([q for n in KART for q in KART[n] if q])))
for n in NR:
    if n in LB['bloecke']: stuecke.append(((n, 'leben'), LB['bloecke'][n]))
    for k in ('merk', 'mbloecke', 'listen', 'masken', 'gitter'): stuecke.append(((n, k), RD[n][k]))
    for k in ('mkarten', 'farben'): stuecke += [((n, k, s), d) for s, d in enumerate(RD[n][k])]
stuecke += [((n, 'karte', s), d) for (n, s), d in gep.items()]
for n, d in sorted(stuecke, key=lambda q: -len(q[1])):
    if d in gleich and not isinstance(n, str): ORT[n] = gleich[d]; continue
    assert len(d) <= 65536, n
    for k, b in enumerate(baenke):
        if len(b) + len(d) <= (KOPF if k == 63 else 65536): break
    else: baenke.append(bytearray()); k = len(baenke) - 1
    ORT[n] = gleich[d] = adr((k + 1 << 16) + len(baenke[k])); baenke[k] += d
    if isinstance(n, str): tab.append(f'{n} = ${ORT[n]:06x}\nL_{n} = {len(d)}')
for n in NR: # Zeiger auf die Karten der Hindernisse
    for k in ('zu', 'durch'):
        for s, o in enumerate(RD[n][k]): ORT[n, k, s] = 0 if o is None else ORT[n, 'gitter'] + o
lang = lambda k: (ORT[k] & 0xffff, ORT[k] >> 16) if k in ORT else (0, 0)
for i, r in enumerate(A['raeume']):
    n = r['raum']; d = RD[n]; w = [d['BW'] * 2, d['BW'] * 4, d['BH'] * 4, d['OX'], d['OY'], d['w'] - 256, d['h'] - 224, *lang((n, 'kacheln')), *lang((n, 'mbloecke')), *lang((n, 'listen')), *lang((n, 'masken')), *lang((n, 'merk')), int(np.ceil(r['W'])), 40 if r['barhaupt'] else 0, fe['raeume'][n], DVON[n][0] * DING, DVON[n][1] * DING, AVON[n] * 16, PLNR.get(n, 0xffff), *(lang((n, 'leben')) if n in LB['bloecke'] else (0, 0))]
    for s in range(max(6, len(d['licht']))): s = min(s, len(d['licht']) - 1); w += [*lang((n, 'karte', s) if s else 0), *[v for k in ('mkarten', 'farben', 'zu', 'durch') for v in lang((n, k, s))], *lang((n, 'karte', 0)), d['licht'][s] * 32, LNR.get((n, s), 0xffff)]
    fern(f'raum_{i}', *w)
fern('raumliste', *[]); tab[-1] = 'raumliste: .word ' + ', '.join(f'raum_{i}' for i in range(len(NR))); fern('geschichten'); tab[-1] = 'geschichten: .word ' + ', '.join(f'gesch_{n}' if n in SG else '0' for n in NR)
# Je Person: Tafel und Daten des Porträts, Namensschild. Der zweite Name gilt, sobald der Merker gesetzt ist
fern('personen'); tab.pop(); PE = []
for i, w in enumerate(S['wer'][1:]):
    k = 'player' if w == 'me' else w; PE.append(f'  .word tafel_{k}, ' + ', '.join(str(v) for v in (*lang('PORTRAETPAL_' + k.upper()), *lang('PORTRAET_' + k.upper()), len(daten['PORTRAET_' + k.upper()]), *(lambda o: (o & 0xffff, o >> 16))(ORT['SCHILDER'] + i * 896), S['namen'][i + 1]['merker'], schilder[i * 2][1], schilder[i * 2 + 1][1], *S['namen'][i + 1]['text'], 0, 0, 0)))
FERN.add('personen'); tab.append('personen:\n' + '\n'.join(PE)); assert (ORT['SCHILDER'] & 0xffff) + len(daten['SCHILDER']) <= 65536
fern('ansichten', *[v for i, a in enumerate(R['ansichten']) for v in (*lang('ANSICHT_' + a.upper()), len(daten['ANSICHT_' + a.upper()]), *lang('ANSICHTKARTE_' + a.upper()), *lang('ANSICHTPAL_' + a.upper()), fe['ansichten'][i])])
# Pendeluhr in der Kanzlei: je Augenblick und Kachel Ort der Bilddaten, Platz im Bildspeicher, Platz in der Karte, Eintrag
bw = KR['bewegt']; wort('pendel_tab', *[v for bild in bw['bild'] for (x, y), (nr, at) in zip(bw['ort'], bild) for v in (*[(ORT['kanzlei', 'kacheln'] + nr * 32) >> s & 0xffff for s in (0, 16)], (y * 34 + x) * 16, 0x4000 + y * 32 + x, at << 8 | y * 34 + x)]); tab.append(f'PENDEL_JE = {len(bw["ort"])}'); tab += [f'LAMPE_VON = {KR["lampe"][0]}', f'LAMPE_BIS = {KR["lampe"][1]}']
os.makedirs(H + '/bau', exist_ok=True); tab.append(f'EXHIROM = {int(len(baenke) + 1 > 64)}')
for f in glob.glob(H + '/bau/bank*.bin'): os.remove(f)
for k, b in enumerate(baenke): open(H + f'/bau/bank{k}.bin', 'wb').write(bytes(b))
open(H + '/bau/daten.inc', 'w').write('\n'.join(l for l in '\n'.join(tab).split('\n') if ' = ' in l) + '\n'); ist = lambda t: re.match(r'\w+', t)[0] in FERN; TB = [t for t in tab if ' = ' not in t]; assert all(' = ' not in t or all(' = ' in l for l in t.split('\n')) for t in tab)
open(H + '/bau/tabellen.inc', 'w').write('\n'.join([t for t in TB if not ist(t)] + ['.segment "TAFEL"'] + [t for t in TB if ist(t)] + ['.code']) + '\n'); open(H + '/bau/baenke.inc', 'w').write('\n'.join(f'.segment "BANK{k + 1}"\n.incbin "bank{k}.bin"' for k in range(len(baenke))) + '\n')
n = len(baenke) + 1; ex = n > 64; n = max(64 + 32, -(-n // 16) * 16) if ex else 1 << (n - 1).bit_length(); assert n <= 96, 'mehr als 6 MB'; schluss = lambda: f'  STUMPF: start = ${KOPF:04X}, size = $0020, type = ro, fill = yes, fillval = $FF;\n  KOPF: start = $FFB0, size = $0030, type = ro, fill = yes, fillval = $00;\n  VEKT: start = $FFE0, size = $0020, type = ro, fill = yes, fillval = $00;\n'
cfg = open(H + '/rom.cfg').read().replace('# BAENKE_ORT\n', f'  ROM0: start = $8000, size = ${0x8000 if ex else KOPF - 0x8000:04X}, type = ro, fill = yes, fillval = $FF;\n' + ('' if ex else schluss()) + ''.join(f'  B{k}: start = $0000, size = ${KOPF if k == 64 else 0x10000:05X}, type = ro, fill = yes, fillval = $FF;\n' + (schluss() if k == 64 else '') for k in range(1, n))).replace('# BAENKE_TEIL\n', ''.join(f'  BANK{k}: load = B{k}, type = ro, optional = yes;\n' for k in range(1, n)))
open(H + '/bau/rom.cfg', 'w').write(cfg)
print(f'Räume: {len(NR)} mit {sum(len(RD[n]["kacheln"]) for n in NR) // 32} Kacheln; Porträts {PB}; Daten {sum(map(len, baenke)) / 1024:.0f} KB, ROM {n * 64} KB')
