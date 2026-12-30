"""Rechnet einen Raum in allen seinen Zuständen (Tageszeiten, Lampe) auf SNES-Kacheln um.
Der Kniff für die Tageszeiten: Jeder Bildpunkt bekommt eine Farbnummer, die in allen Zuständen gilt, nur die Farbtabelle wechselt.
Wo das nicht reicht (Lampenschein, helle Fenster, Dinge, die nur nachts da sind), bekommt der Zustand eigene Kacheln."""
import base64, glob, hashlib, json, math, os, pickle
os.environ.setdefault("OMP_NUM_THREADS", "1"); os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
import numpy as np
from PIL import Image
import sparen
H = os.path.dirname(os.path.abspath(__file__)); Z = H + '/zwischen/'; E = 256; GRUND = (0x1d, 0x16, 0x30); VOLL = 0xffff
rund = lambda p: np.round(np.round(p / 255 * 31) * 255 / 31)
def abst(X, p): return np.maximum((X * X).sum(1)[:, None] - 2 * X @ p.T + (p * p).sum(1)[None], 0)
def km(rng, X, k, C=None, it=8):
    X = np.asarray(X, np.float32)
    if C is None:
        C = [X[rng.integers(len(X))]]; d = ((X - C[0]) ** 2).sum(1)
        for _ in range(k - 1): C.append(X[rng.choice(len(X), p=d / d.sum()) if d.sum() > 0 else 0]); d = np.minimum(d, ((X - C[-1]) ** 2).sum(1))
        C = np.array(C, np.float32)
    for _ in range(it):
        a = abst(X, C).argmin(1); n = np.bincount(a, minlength=k); s = np.stack([np.bincount(a, X[:, i], k) for i in range(X.shape[1])], 1); C = np.where(n[:, None] > 0, s / np.maximum(n, 1)[:, None], C).astype(np.float32)
    return C
def lade(n, m='RGB'): return Image.open(Z + 'raeume/' + n + '.png').convert(m)
def klein(im, fill): # auf ein Vielfaches von drei auffüllen, dann genau 2:3
    w, h = -(-im.width // 3) * 3, -(-im.height // 3) * 3; o = Image.new(im.mode, (w, h), fill); o.paste(im, (0, 0)); return np.asarray(o.resize((w // 3 * 2, h // 3 * 2), Image.LANCZOS), np.float32)

def gitter(R):
    """Hindernisse und die Stellen, an denen Hollerer ganz verdeckt ist: je Raumkachel 8×8 Bit. Gleiche Muster stehen nur einmal da.
    Vorn die Karten (je Raumkachel zwei Byte), dahinter die Muster. Ein Eintrag zählt vom Anfang seiner Karte."""
    roh = [[base64.b64decode(z[k]) if z[k] else b'' for z in R['zustand']] for k in ('zu', 'durch')]; karten = list(dict.fromkeys(q for k in roh for q in k if q)); L = len(karten[0]) // 8 * 2; muster = {}
    o = b''
    for i, q in enumerate(karten): o += b''.join((L * (len(karten) - i) + muster.setdefault(q[j:j + 8], len(muster)) * 8).to_bytes(2, 'little') for j in range(0, len(q), 8))
    return dict(gitter=o + b''.join(muster), zu=[karten.index(q) * L for q in roh[0]], durch=[karten.index(q) * L if q else None for q in roh[1]])
def raum(R):
    rng = np.random.default_rng(5); name = R['raum']; S = len(R['zustand']); fest = name == 'kanzlei'; bilder = [klein(lade(f'{name}_{s}'), GRUND) for s in range(S)]; h, w = bilder[0].shape[:2]
    # Kleine Räume liegen mitten im Bild. Rechts und unten bleibt Rand, weil das Programm immer zwei Spalten und eine Zeile vorausliest
    PX, PY = max(0, (256 - w) // 2), 16 if fest else max(0, (224 - h) // 2); bw, bh = max(w, 256), max(h, 224); BW, BH = -(-(bw + 16) // 32), -(-(bh + 8) // 32); CW, CH = BW * 4, BH * 4
    def kacheln(a, fill): o = np.empty((CH * 8, CW * 8, *a.shape[2:]), np.float32); o[:] = fill; o[PY:PY + a.shape[0], PX:PX + a.shape[1]] = a; return o.reshape(CH, 8, CW, 8, *a.shape[2:]).swapaxes(1, 2).reshape(CH * CW, 64, *a.shape[2:])
    X = np.stack([kacheln(b, GRUND) for b in bilder]); n = X.shape[1]  # Zustand, Kachel, Punkt, Farbe
    phasen = [kacheln(klein(lade(f'kanzlei_0_{i}'), GRUND), GRUND) for i in range(1, 8)] if fest else []
    # Paletten: sechs gelten gemeinsam über alle Zustände, die siebte gehört jeder Tageszeit allein, vor allem für Lichthöfe und helle Fenster.
    # In der Kanzlei gelten alle sieben für beide Zustände, damit die Lampe ohne Abblenden angehen kann
    KG = 7 if fest else 6; V = np.concatenate(list(X)) if fest else X.transpose(1, 2, 0, 3).reshape(n, 64, 3 * S); probe = V if len(V) <= 1500 else V[rng.choice(len(V), 1500, replace=False)]; f = np.concatenate([probe.mean(1), probe.std(1)], 1); g = abst(f, km(rng, f, KG, it=12)).argmin(1); pal = [None] * KG; best = None
    fehl = lambda T, p: np.concatenate([abst(T[i:i + 2000].reshape(-1, T.shape[2]), p).min(1).reshape(-1, 64).sum(1) for i in range(0, len(T), 2000)])
    for r in range(7):
        for j in range(KG):
            m = probe[g == j].reshape(-1, probe.shape[2]); m = m if len(m) else probe[rng.integers(len(probe))]; m = m if len(m) <= 5000 else m[rng.choice(len(m), 5000, replace=False)]; pal[j] = km(rng, m, 15, pal[j] if r and (g == j).any() else None)
        e = np.stack([fehl(probe, p) for p in pal], 1); g = e.argmin(1); q = e.min(1).sum()
        if best is None or q < best[0]: best = (q, [p.copy() for p in pal])
    pal = best[1]; P = [np.stack([rund(p[:, (0 if fest else s) * 3:(0 if fest else s) * 3 + 3]) for p in pal]) for s in range(S)]  # Zustand → Paletten×15×3
    def frei(T, Q): e = np.stack([fehl(T, p) for p in Q], 1); g = e.argmin(1); N = np.empty(T.shape[:2], np.uint8); [N.__setitem__(np.where(g == j)[0], abst(T[g == j].reshape(-1, 3), Q[j]).argmin(1).reshape(-1, 64)) for j in range(len(Q)) if (g == j).any()]; return g, N, np.sqrt(e.min(1) / 192)
    if fest: G0, N0, _ = frei(X[0], P[0])
    else:
        e = np.stack([fehl(V, p) for p in pal], 1); G0 = e.argmin(1); N0 = np.empty((n, 64), np.uint8)
        for j in range(KG):
            m = np.where(G0 == j)[0]
            for i in range(0, len(m), 2000): N0[m[i:i + 2000]] = abst(V[m[i:i + 2000]].reshape(-1, 3 * S), pal[j]).argmin(1).reshape(-1, 64)
        for s in range(S): # die eigene Farbtabelle: mit den schlechtesten Kacheln anfangen, dann die nehmen, denen sie am meisten hilft
            alt = ((P[s][G0[:, None], N0] - X[s]) ** 2).sum((1, 2)); m = np.argsort(-alt)[:60]; p = None
            for _ in range(6):
                q = X[s][m].reshape(-1, 3); p = km(rng, q if len(q) <= 6000 else q[rng.choice(len(q), 6000, replace=False)], 15, p); gut = alt - fehl(X[s], p); m = np.argsort(-gut)[:max(30, min(400, int((gut > 192 * 60).sum())))]
            P[s] = np.concatenate([P[s], rund(p)[None]])
    zust, eigen = [], []
    for s in range(S):
        ist = P[s][G0[:, None], N0]; ej = np.sqrt(((ist - X[s]) ** 2).mean((1, 2))); g, N, eb = frei(X[s], P[s]); anders = (np.abs(X[s] - X[0]).max((1, 2)) > 6) if fest else (ej > 9) & (ej - eb > 3); zust.append((np.where(anders, g, G0), np.where(anders[:, None], N, N0))); eigen.append(int(anders.sum()))
    OX, OY = round(PX + R['ox'] * 2 / 3), round(PY + R['oy'] * 2 / 3); um = []
    for i, q in enumerate(R['dinge']):
        if not q['w']: continue
        x0, y0 = math.floor(q['x'] / 3) * 3 - 6, math.floor(q['y'] / 3) * 3 - 6; a = Image.new('L', (-(-int(q['x'] + q['w'] + 6 - x0) // 3) * 3, -(-int(q['y'] + q['h'] + 6 - y0) // 3) * 3), 0); a.paste(lade(f'{name}_d{i}', 'RGBA').getchannel('A'), (round(q['x'] - x0), round(q['y'] - y0))); a = np.asarray(a.resize((a.width // 3 * 2, a.height // 3 * 2), Image.LANCZOS)) >= 128
        sx, sy = PX + int(x0 // 3 * 2), PY + int(y0 // 3 * 2); cx, cy = sx // 8, sy // 8; b = np.zeros((-(-(sy % 8 + a.shape[0]) // 8) * 8, -(-(sx % 8 + a.shape[1]) // 8) * 8), bool); b[sy % 8:sy % 8 + a.shape[0], sx % 8:sx % 8 + a.shape[1]] = a; um.append((i, q['key'], cx, cy, b))
    if not fest: # ähnliche Kacheln zusammenlegen, siehe sparen.py. Draußen mehr als in den Stuben
        ding = np.zeros(n, bool)
        for _, _, cx, cy, a in um:
            f = a.reshape(a.shape[0] // 8, 8, a.shape[1] // 8, 8).mean((1, 3)) > .08
            for y, x in np.argwhere(f):
                if 0 <= cy + y < CH and 0 <= cx + x < CW: ding[(cy + y) * CW + cx + x] = True
        zust = sparen.sparen(zust, P, ding, *((3.5, 1.05) if R['ext'] else (3.1, .85)), not R['ext'])
    guete = [round(float(np.sqrt(((P[s][zust[s][0][:, None], zust[s][1]] - X[s]) ** 2).mean())), 2) for s in range(S)]
    pool, daten = {}, []
    merk = bytearray()
    def nr(t, g): # gleiche Kachel in anderer Farbtabelle: eigene Nummer, dafür steht die Farbtabelle bei der Kachel
        k = t.tobytes() + bytes([int(g)])
        if k not in pool: pool[k] = len(daten); merk.append(int(g) + 1 << 2); daten.append(np.stack([np.packbits(((t.reshape(8, 8) + 1) >> b) & 1, axis=1)[:, 0] for b in range(4)]))
        return pool[k]
    bl, bdat, karten, tafeln, tafel = {}, [], [], [], []
    def bloecke(tk):
        o = np.empty(BW * BH, np.uint16)
        for by in range(BH):
            for bx in range(BW):
                c = [(by * 4 + j) * CW + bx * 4 + i for j in range(4) for i in range(4)]; b = np.array(tk[c], '<u2').tobytes()
                if b not in bl:
                    if len(bdat) >= 2048: raise OverflowError
                    bl[b] = len(bdat) * 32; bdat.append(b)
                o[by * BW + bx] = bl[b]
        return o.astype('<u2').tobytes()
    for g, N in zust:
        tk, alt = np.array([nr(t, j) for t, j in zip(N, g)]), len(bdat)
        try: karten.append(bloecke(tk))
        except OverflowError: tafeln.append(b''.join(bdat[:alt])); bl.clear(); bdat.clear(); karten.append(bloecke(tk))
        tafel.append(len(tafeln))
    tafeln.append(b''.join(bdat))
    bewegt = None
    if fest: # Pendeluhr: Kacheln, die sich in den acht Augenblicken ändern
        idx = np.where(np.any([np.abs(q - X[0]).max((1, 2)) > 6 for q in phasen], 0))[0]; bewegt = [[int(i % CW), int(i // CW)] for i in idx]; alle = []
        for q in [X[0]] + phasen: g, N, _ = frei(q[idx], P[0]); gl = np.abs(q[idx] - X[0][idx]).max((1, 2)) <= 6; g = np.where(gl, G0[idx], g); N = np.where(gl[:, None], N0[idx], N); alle.append([[nr(t, p), int(p + 1) << 2] for t, p in zip(N, g)])
        assert not {tuple(q) for q in bewegt} & {(int(i % CW), int(i // CW)) for i in np.where(np.abs(X[1] - X[0]).max((1, 2)) > 6)[0]}, 'Uhr und Lampe'
        bewegt = {'ort': bewegt, 'bild': alle}
    lz = [int(i // CW) for i in np.where([zust[0][0][c] != zust[-1][0][c] or (zust[0][1][c] != zust[-1][1][c]).any() for c in range(n)])[0]] if fest else [0]
    T = np.stack(daten).astype(np.uint8); roh = np.stack([T[:, 0], T[:, 1]], 2).reshape(-1, 16), np.stack([T[:, 2], T[:, 3]], 2).reshape(-1, 16); roh = np.concatenate(roh, 1).tobytes()
    # ---------- Wer steht wovor? Je Kachel eine Liste: ab welcher Tiefe welcher Umriss vor der Figur liegt ----------
    mauer = kacheln(klein(lade(f'{name}_mauer', 'RGBA').getchannel('A'), 0), 0) >= 128 if R['mauer'] else np.zeros((n, 64), bool)
    masken, listen, lnr = {}, bytearray(2), {}; mbl, mdat, mkarten, fertig = {}, [], [], {}
    def maske(m):
        if m.all(): return VOLL
        k = np.packbits(m).tobytes(); return masken.setdefault(k, len(masken) * 8)
    for z in R['zustand']:
        sicht = tuple(i for i, _, _, _, _ in um if z['an'][i])
        if sicht not in fertig:
            je = [[] for _ in range(n)]
            for i, key, cx, cy, a in um:
                if i not in sicht or key <= .3: continue  # so weit hinten steht niemand
                for y in range(a.shape[0] // 8):
                    if not 0 <= cy + y < CH or key <= ((cy + y) * 8 - 2 - OY) / 16: continue
                    for x in range(a.shape[1] // 8):
                        if 0 <= cx + x < CW:
                            m = a[y * 8:y * 8 + 8, x * 8:x * 8 + 8]
                            if m.any(): je[(cy + y) * CW + cx + x].append((key, m.reshape(64)))
            zelle = np.zeros(n, np.uint16)
            for c in range(n):
                L = sorted(je[c], key=lambda q: -q[0]); m = mauer[c].copy(); oben = (c // CW * 8 + 53 - OY) / 16; ein = []
                if m.any(): ein.append((0x7f00, maske(m)))
                for k, (key, a) in enumerate(L):
                    m |= a
                    if k + 1 < len(L) and L[k + 1][0] == key: continue
                    v = (round(key * E), maske(m)); ein = [v] if key > oben else ein + [v]
                if not ein: continue
                b = b''.join(int(v).to_bytes(2, 'little') for p in ein[::-1] for v in p) + b'\0\0'
                if b not in lnr: lnr[b] = len(listen); listen.extend(b)
                zelle[c] = lnr[b]
            o = np.empty(BW * BH, np.uint16)
            for q in range(BW * BH):
                by, bx = divmod(q, BW); b = np.array([zelle[(by * 4 + j) * CW + bx * 4 + i] for j in range(4) for i in range(4)], '<u2').tobytes()
                if b not in mbl: mbl[b] = len(mdat) * 32; mdat.append(b)
                o[q] = mbl[b]
            fertig[sicht] = o.astype('<u2').tobytes()
        mkarten.append(fertig[sicht])
    assert len(listen) < 65536 and len(masken) < 8192 and len(mdat) * 32 <= 65536 and len(daten) <= 16384, (name, len(listen), len(masken), len(bdat), len(daten))
    fd = lambda s: b''.join(b'\0\0' + b''.join((int(q[0]) | int(q[1]) << 5 | int(q[2]) << 10).to_bytes(2, 'little') for q in np.round(p / 255 * 31)) for p in P[s])
    ueber = np.concatenate([P[2 if S == 6 else 0][zust[2 if S == 6 else 0][0][:, None], zust[2 if S == 6 else 0][1]].reshape(CH, CW, 8, 8, 3).swapaxes(1, 2).reshape(CH * 8, CW * 8, 3), P[-1][zust[-1][0][:, None], zust[-1][1]].reshape(CH, CW, 8, 8, 3).swapaxes(1, 2).reshape(CH * 8, CW * 8, 3)], 1)[:bh]; Image.fromarray(ueber.astype(np.uint8)).save(Z + f'vorschau_{name}.png')
    return dict(name=name, w=bw, h=bh, BW=BW, BH=BH, OX=OX, OY=OY, kacheln=roh, merk=bytes(merk), bloecke=[tafeln[i] for i in tafel], karten=karten, mbloecke=b''.join(mdat), mkarten=mkarten, listen=bytes(listen), masken=b''.join(masken), farben=[fd(s) for s in range(S)], **gitter(R), licht=[z['licht'] for z in R['zustand']], bewegt=bewegt, lampe=(min(lz), max(lz) + 1), eigen=eigen, guete=guete, zahl=(len(daten), [len(q) // 32 for q in tafeln], len(masken), len(listen), len(mdat)))

def mit_vorrat(R): # nur neu rechnen, wenn sich am Raum oder an diesem Programm etwas geändert hat
    q = hashlib.sha256(open(__file__, 'rb').read() + open(H + '/sparen.py', 'rb').read() + json.dumps(R, sort_keys=True).encode())
    for f in sorted(glob.glob(Z + f"raeume/{R['raum']}_*.png")):
        if R['raum'] != 'kirche' or 'kirche_altar' not in f: q.update(open(f, 'rb').read())
    f = Z + f"fertig_{R['raum']}.bin"; k = q.hexdigest()
    if os.path.exists(f):
        a, d = pickle.load(open(f, 'rb'))
        if a == k: return d
    d = raum(R); pickle.dump((k, d), open(f, 'wb')); return d
def alle():
    from multiprocessing import Pool
    A = json.load(open(Z + 'raeume.json')); reihe = sorted(A['raeume'], key=lambda r: -r['w'] * r['h'])
    with Pool(4) as p: d = {q['name']: q for q in p.imap_unordered(mit_vorrat, reihe, 1)}
    return A, d

if __name__ == '__main__':
    A, D = alle()
    for r in A['raeume']: d = D[r['raum']]; print(r['raum'].ljust(14), d['BW'] * 4, 'x', d['BH'] * 4, 'Kacheln, Blöcke, Masken, Listen', d['zahl'], 'eigene je Zustand', d['eigen'], 'Abweichung', d['guete'])
