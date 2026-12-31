"""Rechnet die Leute und den Rauch auf Figurenteile um. Jede Figur hat eine Farbtabelle, die Farbnummern gelten in jedem Licht.
Ein Bild besteht aus Teilen zu 16×16. Gleiche Teile stehen nur einmal da; was sich beim Atmen oder Gehen nur verschiebt, wird wieder benutzt."""
import json, os, pickle
import numpy as np
from PIL import Image
import raum_rechnen
from raum_rechnen import km, abst, rund
H = os.path.dirname(os.path.abspath(__file__)); Z = H + '/zwischen/'; E = 256
FX, FY = 42, 87  # Fuß in den Zellen zu 84×90
B, HO, SX, SY = 64, 64, 32, 60  # Bild einer Figur: Fuß bei (32, 60)
lade = lambda n: np.asarray(Image.open(Z + 'leute/' + n + '.png').convert('RGBA'), np.float32)
zellen = lambda a: a.reshape(90, a.shape[1] // 84, 84, 4).swapaxes(0, 1)
def verlust(z, achse, w): # Was geht verloren, wenn jede dritte Zeile oder Spalte wegfällt? Der Kopf zählt mehr
    a = np.moveaxis(z[..., :3] * (z[..., 3:] > 0), achse, 1); g = np.ones(90); g[22:46] = 4; n = 0
    for i in range(1, a.shape[1] - 1):
        if (i - 22) % 3 == w: d = np.minimum(np.abs(a[:, i] - a[:, i - 1]), np.abs(a[:, i] - a[:, i + 1])).sum(-1); n += (d * (g[i] if achse == 1 else g[None])).sum()
    return n
def phase(z): return tuple(min(range(3), key=lambda w: verlust(z, ax, w)) for ax in (2, 1))
def knapp(z, w): # Zellen auf zwei Drittel: je drei Spalten und Zeilen fällt eine weg
    xs = [x for x in range(84) if (x - 22) % 3 != w[0]]; ys = [y for y in range(90) if (y - 22) % 3 != w[1]]; q = z[:, ys][:, :, xs]; fx, fy = sum(x < FX for x in xs), sum(y < FY for y in ys)
    o = np.zeros((len(z), HO + 40, B + 40, 4), np.float32); y, x = SY - fy + 20, SX - fx + 20; o[:, y:y + q.shape[1], x:x + q.shape[2]] = q; assert not o[:, :20, :, 3].any() and not o[:, -20:, :, 3].any() and not o[:, :, :20, 3].any() and not o[:, :, -20:, 3].any(); return o[:, 20:-20, 20:-20]
class Vorrat:
    """Teile zu 16×16. zerlege() deckt ein Bild mit möglichst wenigen, möglichst schon vorhandenen Teilen."""
    def __init__(s): s.t, s.nr, s.wer = [], {}, []
    def dazu(s, t):
        k = t.tobytes()
        if k not in s.nr: s.nr[k] = len(s.t); s.t.append(t.copy()); s.wer.append((t > 0).sum())
        return s.nr[k]
    def zerlege(s, a, neu=1.0, eigen=()):
        a = np.pad(a, 16); offen = a > 0; aus = []
        while offen.any():
            ys, xs = np.where(offen); best = None
            ii = np.pad(offen.astype(int).cumsum(0).cumsum(1), ((1, 0), (1, 0))); g = ii[16:, 16:] - ii[:-16, 16:] - ii[16:, :-16] + ii[:-16, :-16]  # offene Punkte je Fenster
            # ein vorhandenes Teil passt, wenn alle seine Punkte mit dem Bild übereinstimmen
            for k in eigen:
                t = s.t[k]; m = t > 0; n = int(m.sum())
                if n < 24: continue
                y0, x0 = np.argwhere(m)[0]; c = t[y0, x0]
                for y, x in np.argwhere(a[y0:a.shape[0] - 15 + y0, x0:a.shape[1] - 15 + x0] == c):
                    f = a[y:y + 16, x:x + 16]
                    if (f[m] == t[m]).all():
                        w = int((offen[y:y + 16, x:x + 16] & m).sum())
                        if best is None or w > best[0]: best = (w, y, x, k)
            y1 = ys.min(); w = g.max(); yy, xx = np.where(g == w); j = np.lexsort((xx, yy))[0]; frisch = (int(w), int(yy[j]), int(xx[j]))
            # von oben nach unten decken: das Fenster beginnt bei der obersten offenen Zeile
            z = g[y1]; j = int(z.argmax()); mitte = np.where(z == z.max())[0]; frisch = (int(z.max()), int(y1), int(mitte[len(mitte) // 2]))
            if best and best[0] >= frisch[0] * .55: w, y, x, k = best; m = s.t[k] > 0; offen[y:y + 16, x:x + 16] &= ~m
            else: w, y, x = frisch; k = s.dazu(np.where(offen[y:y + 16, x:x + 16], a[y:y + 16, x:x + 16], 0).astype(np.uint8)); offen[y:y + 16, x:x + 16] = False
            aus.append((x - 16, y - 16, k))
        return aus

# ---------- Was die Leute tun ----------
RICHT = lambda dx, dz: (2 if dx > 0 else 3) if abs(dx) > abs(dz) else (0 if dz > 0 else 1)
def arbeit(n):
    """Bildfolge einer Arbeit: Takte je Schritt mal 256, Bilder (ab 24), Schritt am Anfang. Dieselben Zeiten wie in js/chars.js"""
    w = n['werk']; t = lambda q: [24 + k for k in q]
    if w == 'hacken': return 1536, t([0 if q < 1 else 1 if q < 1.2 else 2 if q < 1.5 else 3 if q < 2.6 else 4 for q in np.arange(28) / 10 + .01]), 0
    if w == 'klauben': return 1536, t([0 if q < .8 else 1 if q < 1.3 else 2 if q < 1.7 else 1 if q < 1.9 else 2 if q < 2.2 else 3 if q < 2.9 else 2 for q in np.arange(34) / 10 + .01]), int(n['x'] * 1.37 % 3.4 * 10) % 34
    if w == 'ruehren': return round(.374 * 15360), t(range(8)), 0
    if w == 'saegen': return round(.154 * 15360), t([int(np.floor(-2 + np.sin((3 + i * .154) * 3.4) * 8 + .5)) + 10 for i in range(12)]), 0
    if w == 'schnitzen': return 1536, t([[0, 1, 2, 3, 3, 0][int(q / .7 % 1 * 6)] if q < 4.2 else 4 if q < 5.8 else 5 for q in np.arange(64) / 10 + .01]), 0
    if w == 'pfluegen': return round(.714 * 15360), t([0, 0, 1, 2, 2, 1]), 0
def braucht(n): # Bilder in der Zählung der Zellen: 0–23 je Richtung acht, ab 24 die Arbeit. Richtung 3 ist Richtung 2 gespiegelt
    r = lambda d: 2 if d == 3 else d; s = {r(n['dir']) * 8 + f for f in (6, 7)}
    if n['blick'] or n.get('rede') and not n['sitzt']: s |= {d * 8 + f for d in range(3) for f in (6, 7)}
    if n['weg']: P = n['weg']; s |= {r(RICHT(b[0] - a[0], b[1] - a[1])) * 8 + f for a, b in zip(P, P[1:] + P[:1]) if a != b for f in range(8)}
    if n['werk']: s |= set(arbeit(n)[1])
    return s
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32
TON = np.array([[176, 172, 178], [206, 202, 202], [230, 226, 220], [246, 242, 234]], float); RF = 5  # Farbnummern des Rauchs in der Farbtabelle der Zeichen
def rauchbild(s, w, h): # zwölf Bilder; halb durchsichtig geht auf der Konsole nicht, also im Raster. Fuß der Fahne bei (8, h - 2) im Original
    a = np.asarray(Image.open(Z + f'leute/rauch_{s}.png').convert('RGBA'), np.float32); o = []
    for k in range(0, 24, 2):
        q = a[:, k * w:k * w + w]; al = q[..., 3:] / 255; m = np.concatenate([q[..., :3] * al, al * 255], 2); W, HH = -(-w // 3) * 3, -(-h // 3) * 3; v = np.zeros((HH, W, 4), np.float32); v[HH - h:, :w] = m
        k2 = np.stack([np.asarray(Image.fromarray(v[..., c]).resize((W // 3 * 2, HH // 3 * 2), Image.LANCZOS)) for c in range(4)], 2); al = np.clip(k2[..., 3] / 255, 0, 1); f = k2[..., :3] / np.maximum(al, .01)[..., None]; y, x = np.mgrid[:al.shape[0], :al.shape[1]]
        nr = np.abs(f[..., None, :] - TON).sum(-1).argmin(-1) + RF; g = np.where(al * 1.35 > BAYER[y % 4, x % 4], nr, 0).astype(np.uint8); b = np.zeros((96, 96), np.uint8); b[92 - g.shape[0]:92, 20:20 + g.shape[1]] = g; o.append(b)  # Fuß bei (25, 91)
    return o, (20 + round(8 * 2 / 3), 92 - round(2 * 2 / 3))
class Block: # Daten mit Zeigern, die vom Anfang des Blocks zählen
    def __init__(s): s.d = bytearray(); s.schon = {}
    def leg(s, b):
        b = bytes(b)
        if b not in s.schon: s.schon[b] = len(s.d); s.d += b
        return s.schon[b]
w16 = lambda *v: b''.join((int(q) & 0xffff).to_bytes(2, 'little') for q in v)
STUFE = 16  # Größe der Umrissteile
ZUSAMMEN = [('stationmaster', 'baeuerin')]  # teilen sich eine Farbtabelle. In Gesprächen gehören drei Tabellen dem Porträt, es bleiben drei für alle Leute im Bild
def alle(A, RD, LNR=None):
    L = json.load(open(Z + 'leute.json')); rng = np.random.default_rng(11); v = Vorrat(); tafel = Block(); tafel.d += b'\0\0'; brauch = {}; b15 = lambda c: (lambda q: int(q[0]) | int(q[1]) << 5 | int(q[2]) << 10)(np.round(np.asarray(c, float) / 255 * 31))
    for r in A['raeume']:
        for z in r['zustand']:
            for n in z.get('leute', []): brauch.setdefault(n['bogen'], set()).update(braucht(n))
    def bilder(liste, fuss, index, eigen): # Bildliste → Tafel aus Zeigern auf Teilelisten; gleiche Teile bleiben auf demselben Platz
        zeiger = {}; alt = []; mx = 0
        for i, b in liste:
            t = v.zerlege(b, eigen=range(eigen, len(v.t))); p = [None] * max(len(t), 1); rest = []
            for q in t:
                j = next((j for j, o in enumerate(alt) if j < len(p) and p[j] is None and o[2] == q[2]), None)
                if j is None: rest.append(q)
                else: p[j] = q
            for q in rest: p[p.index(None)] = q
            p = [q for q in p if q]; alt = p; mx = max(mx, len(p)); zeiger[i] = tafel.leg(w16(len(p), *[c for x, y, k in p for c in (x - fuss[0], y - fuss[1], k)]))
        return tafel.leg(w16(*[zeiger.get(i, 0) for i in range(index)])), mx
    figur, farben, FNR, probe = {}, bytearray(), {}, {}
    roh = {}; paar = {k: g for g in ZUSAMMEN for k in g}; ptab = {}
    for k, q in L['wer'].items():
        if k not in brauch: continue
        w = phase(zellen(lade(k))[[6, 14, 22]]); g = sorted(brauch[k]); li = np.stack([knapp(zellen(lade(f'{k}_{i}'))[g], w) for i in range(q['licht'])], 4); da = li[..., 3, 0] >= 128; roh[k] = (g, da, li[..., :3, :][da].transpose(0, 2, 1).reshape(-1, 3 * q['licht']))
    for k, q in L['wer'].items():
        if k not in brauch: continue
        s, da, X = roh[k]; g = paar.get(k, (k,)); assert len({L['wer'][j]['licht'] for j in g}) == 1, g
        if g not in ptab: XX = np.concatenate([roh[j][2] for j in g]); ptab[g] = km(rng, XX if len(XX) <= 6000 else XX[rng.choice(len(XX), 6000, False)], 15, it=14)
        p = ptab[g]; N = np.zeros(da.shape, np.uint8); N[da] = np.concatenate([abst(X[i:i + 20000], p).argmin(1) for i in range(0, len(X), 20000)]) + 1
        for i in range(q['licht']):
            f = w16(0, *[b15(c) for c in p[:, i * 3:i * 3 + 3]])
            if f not in FNR: FNR[f] = len(farben) // 32; farben += f
            FNR[k, i] = FNR[f]
        eigen = len(v.t); zeig, mx = bilder(list(zip(s, N)), (SX, SY), 24 + (0 if not q['werk'] else {'klauben': 4, 'saegen': 17, 'ruehren': 8, 'schnitzen': 6, 'pfluegen': 3, 'hacken': 5}[q['werk']]), eigen); figur[k] = (zeig, mx, dict(zip(s, N > 0))); probe[k] = (zeig, dict(zip(s, N)), [w16(*[b15(c) for c in p[:, i * 3:i * 3 + 3]]) for i in range(q['licht'])])
    rauch = {}
    for s, (w, h) in L['rauch'].items(): b, fuss = rauchbild(s, w, h); zeig, mx = bilder(list(enumerate(b)), fuss, 12, len(v.t)); rauch[float(s)] = (zeig, mx, np.any([q > 0 for q in b], 0), fuss); probe[float(s)] = (zeig, dict(enumerate(b)), fuss)
    rf = np.asarray(Image.open(Z + 'leute/rauchfarben.png').convert('RGB'), np.float32); bloecke, zahl = {}, {}
    for r in A['raeume']:
        name = r['raum']; D = RD[name]; B = Block(); koepfe = []; B.d += bytes(2 * len(r['zustand']))
        if name == 'kanzlei': continue
        OX, OY, CW, CH = D['OX'], D['OY'], D['BW'] * 4, D['BH'] * 4; um = [(i, key, cx, cy, np.unpackbits(b)[:f[0] * f[1]].reshape(f) > 0) for i, key, cx, cy, f, b in D['um']]
        if D['mauer'] is not None: m = np.unpackbits(D['mauer']).reshape(CH, CW, 8, 8).swapaxes(1, 2).reshape(CH * 8, CW * 8) > 0; um.append((None, 127, 0, 0, m))
        for s, z in enumerate(r['zustand']):
            laterne = (name, s) in (LNR or {})
            for start in ((0,) if laterne else (56, 0)):  # wenn es geht, hinter den Plätzen der Porträts
                merk = len(B.d), dict(B.schon)
                feld = {}  # je Ding: wo jemand dahinter vorbeikommt
                def dahinter(sil, x, y, key): # Gestalt sil mit linker oberer Ecke x, y und Tiefe key
                    for i, k2, cx, cy, b in um:
                        if i is not None and (not z['an'][i] or k2 <= key): continue
                        X0, Y0, X1, Y1 = max(x, cx * 8, 0), max(y, cy * 8, 0), min(x + sil.shape[1], cx * 8 + b.shape[1], CW * 8), min(y + sil.shape[0], cy * 8 + b.shape[0], CH * 8)
                        if X0 >= X1 or Y0 >= Y1: continue
                        t = sil[Y0 - y:Y1 - y, X0 - x:X1 - x] & b[Y0 - cy * 8:Y1 - cy * 8, X0 - cx * 8:X1 - cx * 8]
                        if t.any(): f = feld.setdefault(i, (k2, cx * 8, cy * 8, b, np.zeros(b.shape, bool))); f[4][Y0 - cy * 8:Y1 - cy * 8, X0 - cx * 8:X1 - cx * 8] |= t
                leute, platz = [], start
                for n in z['leute']:
                    zeig, mx, sil = figur[n['bogen']]; key = n['z'] + n['keyOff']; hub = round(n['hub'] * 2 / 3); P = n['weg'] or []; los = min(range(len(P)), key=lambda i: abs(P[i][0] - n['x']) + abs(P[i][1] - n['z'])) if P else 0; n = dict(n, x=P[los][0], z=P[los][1]) if P else n; art = (1 if P else 0) | 2 * n['frei'] | 4 * n['sitzt'] | 8 * (n['werk'] == 'hacken' and n['dir'] == 3) | 16 * (n['sitzt'] or n['hub'] > 0)
                    ort = lambda x, zz: (OX + (round(x * E) >> 4), OY + (round(zz * E) >> 4) - hub)
                    # im Stand: alle Richtungen, in die er sich wenden kann
                    for d in ({n['dir']} | (set(range(4)) if n['blick'] or n.get('rede') and not n['sitzt'] else set())): zeigt_ = [f for f in sil if f < 24 and f // 8 == (2 if d == 3 else d) and f % 8 > 5]; _st(sil, zeigt_, d == 3, *ort(n['x'], n['z']), key, dahinter)
                    w = [f for f in sil if f >= 24]
                    if w: _st(sil, w, bool(art & 8), *ort(n['x'], n['z']), key, dahinter)
                    weg = b''
                    for i, a in enumerate(P):
                        b = P[(i + 1) % len(P)]; dx, dz = b[0] - a[0], b[1] - a[1]; l = float(np.hypot(dx, dz)); T = max(1, round(l / n['tempo'] * 60)); d = RICHT(dx, dz) if l else 0; st = lambda q: int(round(q * E * 65536 / T)) if l else 0; ps = 0xffff if n['pause'] is None else round(n['pause'] * 60)
                        weg += w16(T if l else 0, st(dx), st(dx) >> 16, st(dz), st(dz) >> 16, d, ps, round(b[0] * E), round(b[1] * E))
                        if l:
                            fr = [f for f in sil if f < 24 and f // 8 == (2 if d == 3 else d)]; N_ = max(2, int(l * 8))
                            for j in range(N_ + 1): x, zz = a[0] + dx * j / N_, a[1] + dz * j / N_; _st(sil, fr, d == 3, *ort(x, zz), zz + n['keyOff'], dahinter)
                            if n['blick'] or n.get('rede'):
                                for j in range(0, N_ + 1, 2): x, zz = a[0] + dx * j / N_, a[1] + dz * j / N_; [_st(sil, [f for f in sil if f < 24 and f // 8 == (2 if d2 == 3 else d2) and f % 8 > 5], d2 == 3, *ort(x, zz), zz + n['keyOff'], dahinter) for d2 in range(4)]
                    ar = arbeit(n) if n['werk'] else None; gr = {None: 0}.get(n['gruppe'], 1 + sum(map(ord, n['gruppe'] or '')) % 250)
                    leute.append(w16(round(n['x'] * E), round(n['z'] * E), round(n['keyOff'] * E), n['dir'], hub, round(n['blick'] * E), gr, art, zeig, FNR[n['bogen'], n['licht']] * 32, B.leg(weg) if P else 0, len(P), B.leg(ar[1]) if ar else 0, len(ar[1]) if ar else 0, ar[0] if ar else 0, ar[2] if ar else 0, platz * 2, los, {'saegen': 1, 'ruehren': 2}.get(n['werk'], 0))); platz += mx
                boegen, fahnen, kasten = {}, [], []
                for q in z['rauch']:
                    for x, y, gr in q['pts']:
                        ph = int(x * .37) % 24 // 2 // 4 * 4 if gr <= .3 else 0; zeig, mx, sil, fuss = rauch[gr]; 
                        if (zeig, ph) not in boegen: boegen[zeig, ph] = (len(boegen), platz * 2); platz += mx
                        nr = boegen[zeig, ph][0]; X, Y = D['PX'] + round(x * 2 / 3), D['PY'] + round(y * 2 / 3); fahnen.append((X, Y, round(max(q['key'], 0) * E), nr * 2)); kasten.append((X - fuss[0], Y - fuss[1], sil.shape, q['key'])); dahinter(sil, X - fuss[0], Y - fuss[1], q['key'])
                masken, mplatz = [], {}
                for i, (key, x, y, b, soll) in feld.items():
                    soll = soll.copy(); b2 = np.pad(b, ((0, 16), (0, 16)))
                    while soll.any():
                        y1 = int(np.where(soll.any(1))[0][0]); band = soll[y1:y1 + 16]; x1 = int(np.where(band.any(0))[0][0]); t = b2[y1:y1 + 16, x1:x1 + 16]; soll[y1:y1 + 16, x1:x1 + 16] = False; tn = v.dazu(t.astype(np.uint8)); immer = any(a < x + x1 + 16 and x + x1 < a + f[1] and c < y + y1 + 16 and y + y1 < c + f[0] and kk < key for a, c, f, kk in kasten)
                        if tn not in mplatz: mplatz[tn] = platz * 2; platz += 1
                        masken.append((x + x1, y + y1, min(0x7f00, round(key * E)), mplatz[tn], tn | immer << 15))
                rauchton = rf[z['licht'], :4]
                if fahnen: # halb durchsichtig geht nicht, also die Töne mit dem mischen, was im Mittel dahinter liegt
                    g = np.asarray(Image.open(Z + f'raeume/{name}_{s}.png').convert('RGB'), np.float32); hinten = np.mean([g[max(0, int(y) - 40):max(1, int(y) - 4), max(0, int(x) - 4):int(x) + 24].reshape(-1, 3).mean(0) for q in z['rauch'] for x, y, _ in q['pts']], 0); rauchton = rauchton * .5 + hinten * .5
                probe[name, s] = [b15(c) for c in rauchton]; fk = D['flacker'][s]; liste = lambda q: B.leg(b''.join(q)) if q else 0
                kino = [w16(g['takt'], len(g['schritte']), B.leg(b''.join(w16(B.leg(w16(len(c)) + b''.join(bytes((x, y)) + w16(t) for x, y, t in c))) for c in g['schritte'])), 1 if 'sawpit' in g['wer'] else 2 if 'kessel' in g['wer'] else 0) for g in D['kino'][s]]
                fahnen.sort(key=lambda q: -q[2]); masken.sort(key=lambda q: -q[2]); hoch = 68 if laterne else 108
                if platz > hoch and start: del B.d[merk[0]:]; B.schon = merk[1]; continue
                assert platz <= hoch and (start or not z.get('geschichte')), (name, s, platz, 'Plätze'); zahl[name, s] = dict(platz=platz - start, leute=len(leute), masken=len(masken), rauch=len(fahnen), boegen=len(boegen), kino=len(kino))
                koepfe.append(w16(len(kino), liste(kino), len(leute), liste(leute), len(masken), liste([w16(*m) for m in masken]), len(boegen), liste([w16(z, ph, p) for (z, ph), (_, p) in boegen.items()]), len(fahnen), liste([w16(*q) for q in fahnen]), B.leg(b''.join(fk)) if fk else 0, B.leg(w16(*[b15(c) for c in rauchton]))))
                break
        ofs = [len(B.d) + i * 24 for i in range(len(koepfe))]; B.d[:len(ofs) * 2] = w16(*ofs); B.d += b''.join(koepfe); assert len(B.d) < 65536; bloecke[name] = bytes(B.d)
    probe['tafel'] = bytes(tafel.d); pickle.dump(probe, open(Z + 'leute_probe.bin', 'wb'))  # für pruefen_raeume.py: die Bilder, bevor sie zerlegt wurden
    teile = np.stack(v.t); T = teile.reshape(-1, 2, 8, 2, 8).swapaxes(2, 3).reshape(-1, 8, 8); e = [np.packbits((T >> b) & 1, axis=2)[:, :, 0] for b in range(4)]; roh = np.concatenate([np.stack(e[:2], 2).reshape(-1, 16), np.stack(e[2:], 2).reshape(-1, 16)], 1).tobytes()
    return dict(teile=roh, tafel=bytes(tafel.d), farben=bytes(farben), bloecke=bloecke, zahl=zahl, figur={k: q[1] for k, q in figur.items()}, rauch={k: q[1] for k, q in rauch.items()})
def _st(sil, fr, sp, X, Y, key, dahinter):
    if not fr: return
    a = np.any([sil[f] for f in fr], 0); a = a[:, ::-1] if sp else a; dahinter(a, X - (B - SX if sp else SX), Y - SY, key)
if __name__ == '__main__':
    A, RD = raum_rechnen.alle(); q = alle(A, RD, {(r['raum'], 5): 1 for r in A['raeume']}); print(len(q['teile']) // 128, 'Teile', {k: len(q[k]) for k in ('teile', 'tafel', 'farben')}, 'Räume', sum(map(len, q['bloecke'].values())), q['figur'], q['rauch'])
    for k, z in q['zahl'].items():
        if k[1] in (2, 4, 5): print(*k, z) if z['platz'] > 30 else 0
