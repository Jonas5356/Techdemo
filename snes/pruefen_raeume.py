"""Prüft die begehbaren Räume: Bild Punkt für Punkt, Wege gegen das Original, Türen, Sitzplätze, Tempo.
Aufruf: python3 pruefen_raeume.py bild|wege|tueren|leute KERN RAUM[,RAUM…] oder karte KERN ORT[,ORT…]"""
import pickle, licht
from pruefen import *
A = json.load(open(H + '/zwischen/raeume.json')); NAMEN = [r['raum'] for r in A['raeume']]; Z = H + '/zwischen/'
KARTE = json.load(open(Z + 'karte.json')); PLATZ = {q['raum']: i for i, q in enumerate(KARTE['orte'])}; GROSS = ('dorf', 'schloss', 'felder', 'lager', 'klause', 'alm', 'minen', 'oberdorf')
LICHTFORM, LICHTFARBE = licht.alle(A['raeume']); _q = licht.muster(LICHTFORM)[0]; _q = np.concatenate([_q[::-1], _q]); SCHEIN = np.concatenate([_q[:, ::-1], _q], 1)  # Stufen 0–5, 192×192
S16 = lambda v: v - 65536 if v > 32767 else v
def rundgang(kern, raum=None, zeit=1):
    e = Emu(H + '/bau/tycha.sfc', kern); e.lauf(70); e.drueck('unten'); e.drueck('a'); bis(e, lambda: frei_(e), 300)
    if raum: hin(e, raum, zeit)
    return e
def hin(e, raum, zeit, x=None, z=None): # über den gewöhnlichen Weg beim Wechsel der Tageszeit
    r = A['raeume'][NAMEN.index(raum)]; e.setz('raum', NAMEN.index(raum) * 2); e.setz('zeit', (zeit + 5) % 6); s = ([q['spawn'] for o in A['raeume'][1:] for q in o['aus'] if q['to'] == raum and q['spawn'] and q['spawn'][1] is not None] + [w['an'] for z in KARTE['wege'] for i, w in enumerate(z) if w and KARTE['orte'][i]['raum'] == raum] + [[q['spawn'][0], 4] for o in A['raeume'] for q in o['aus'] if q['to'] == raum and q['spawn']])[0]
    e.setz('px', round((s[0] if x is None else x) * 256)); e.setz('pz', round((s[1] if z is None else z) * 256)); e.setz('sitzt', 0); e.drueck('select'); bis(e, lambda: frei_(e), 300); e.setz('hin_t', 1); e.lauf(4)
def bits(n, W, D, b64): # Raster des Originals → [Tiefe][Breite] in Achteln
    import base64; a = np.unpackbits(np.frombuffer(base64.b64decode(b64), np.uint8)).reshape(D, W, 8, 8).swapaxes(1, 2); return a.reshape(D * 8, W * 8).astype(bool)

class Soll: # setzt das Bild unabhängig von der ROM zusammen
    def __init__(s, name):
        s.r = A['raeume'][NAMEN.index(name)]; s.d = d = pickle.load(open(Z + f'fertig_{name}.bin', 'rb'))[1]; s.name = name; CW, CH = d['BW'] * 4, d['BH'] * 4; T = np.frombuffer(d['kacheln'], np.uint8).reshape(-1, 32)
        e = np.unpackbits(T.reshape(-1, 32, 1), axis=2); s.t = sum(e[:, [2 * i + b if b < 2 else 14 + 2 * i + b for i in range(8)]].astype(int) << b for b in range(4)); s.nr = []; s.merk = (np.frombuffer(d['merk'], np.uint8) >> 2).astype(int) - 1
        pal = lambda f: np.frombuffer(f, '<u2').reshape(7, 16).astype(int); s.pal = [[pal(f)] + [pal(q) for q in fl or []] for f, fl in zip(d['farben'], d['flacker'])]; s.leute = pickle.load(open(Z + 'leute_probe.bin', 'rb'))
        for k, B in zip(d['karten'], d['bloecke']): s.nr.append(np.frombuffer(B, '<u2').reshape(-1, 4, 4)[np.frombuffer(k, '<u2').reshape(d['BH'], d['BW']) // 32].swapaxes(1, 2).reshape(CH, CW).astype(int))
        s.um = []; px, py = max(0, (256 - round(-(-s.r['w'] // 3) * 2)) // 2), max(0, (224 - round(-(-s.r['h'] // 3) * 2)) // 2)
        def flach(im, x, y): c = Image.new('L', (-(-s.r['w'] // 3) * 3, -(-s.r['h'] // 3) * 3), 0); c.paste(im, (round(x), round(y))); a = np.asarray(c.resize((c.width // 3 * 2, c.height // 3 * 2), Image.LANCZOS)) >= 128; o = np.zeros((CH * 8, CW * 8), bool); o[py:py + a.shape[0], px:px + a.shape[1]] = a; return o
        for i, q in enumerate(s.r['dinge']):
            if q['w'] and q['key'] > .3: s.um.append((i, q['key'], flach(Image.open(Z + f'raeume/{name}_d{i}.png').convert('RGBA').getchannel('A'), q['x'], q['y'])))
        s.mauer = flach(Image.open(Z + f'raeume/{name}_mauer.png').convert('RGBA').getchannel('A'), 0, 0) if s.r['mauer'] else np.zeros((CH * 8, CW * 8), bool)
        m = {l.split(' = ')[0]: int(l.split('$')[1], 16) for l in open(H + '/bau/daten.inc') if '$' in l}; rom = open(H + '/bau/tycha.sfc', 'rb').read(); ab = lambda n: m[n] - 0xc00000 if m[n] >= 0xc00000 else m[n]; s.fig = np.frombuffer(rom[ab('HOLLERER'):][:61440], np.uint8).reshape(80, 6, 4, 32); s.figfarbe = np.frombuffer(rom[ab('HOLLERERFARBEN'):][:32 * A['lichter']], '<u2').reshape(-1, 16)
        s.durch = [bits(name, int(np.ceil(s.r['W'])), int(np.ceil(s.r['D'])), z['durch']) if z['durch'] else None for z in s.r['zustand']]
    def zellen(s, e, k):
        """Kacheln des Raums: das stehende Bild und darauf alle Schritte der Bewegungen bis zum jetzigen"""
        g = s.nr[k].copy(); roh = np.frombuffer(bytes(e.ram[0x10000:0x10000 + g.size * 2]), '<u2').reshape(g.shape).astype(int); offen = np.zeros(g.shape, bool)
        for i, q in enumerate(s.d['kino'][k]):
            for v in q['schritte'][1:e.w('k_schritt', i) // 2 + 1]:
                for x, y, t in v: g[y, x] = t
            if e.w('k_r', i):
                for v in q['schritte']:
                    for x, y, t in v: offen[y, x] = True
        s.falsch = int(((g != roh) & ~offen).sum()); return np.where(offen, roh, g)
    def tafelbild(s, wer, ort): # Welches Bild gehört zu dieser Teileliste?
        z, b, f = s.leute[wer]; T = np.frombuffer(s.leute['tafel'], '<u2'); return next((b[i] for i in b if T[z // 2 + i] == ort), None)
    def bild(s, e, k):
        px, pz, cx, cy = e.w('px'), e.w('pz'), e.w('camx'), e.w('camy'); d, r = s.d, s.r; zst = r['zustand'][k]; X, Y = d['OX'] + (px >> 4) - 16, d['OY'] + (pz >> 4) - 45; z = pz / 256 + (e.w('sitzt') and r['sitze'][0]['keyOff']); F = s.fig[e.w('figalt')]; fig = np.zeros((48, 32), int)
        for y in range(6):
            for x in range(4): q = np.unpackbits(F[y, x].reshape(32, 1), axis=1).astype(int); fig[y * 8:y * 8 + 8, x * 8:x * 8 + 8] = sum(q[[2 * i + b if b < 2 else 14 + 2 * i + b for i in range(8)]] << b for b in range(4))
        g = s.zellen(e, k)[cy // 8:cy // 8 + 29, cx // 8:cx // 8 + 33]; pal = s.pal[k][e.w('fl_stufe') if d['flacker'][k] else 0]; roh = pal[s.merk[g][..., None], s.t[g].reshape(*g.shape, 64)]; o = roh.reshape(*g.shape, 8, 8).swapaxes(1, 2).reshape(g.shape[0] * 8, g.shape[1] * 8)[cy % 8:cy % 8 + 224, cx % 8:cx % 8 + 256].copy(); matt = np.zeros(o.shape, bool)
        def vorn(tiefe):
            v = s.mauer[cy:cy + 224, cx:cx + 256].copy()
            for i, key, a in s.um:
                if zst['an'][i] and round(key * 256) > round(tiefe * 256): v |= a[cy:cy + 224, cx:cx + 256]
            return v
        def setz(a, x, y, farbe, tiefe, dunkel=False, frei=None): # Bild mit Farbnummern an Bildschirmstelle x, y
            m = np.zeros(o.shape, int); y0, x0, y1, x1 = max(0, y), max(0, x), min(224, y + a.shape[0]), min(256, x + a.shape[1])
            if y0 >= y1 or x0 >= x1: return
            m[y0:y1, x0:x1] = a[y0 - y:y1 - y, x0 - x:x1 - x]; v = vorn(tiefe) if frei is None else frei; ok = (m > 0) & ~v; o[ok] = farbe[m[ok]]; matt[ok] = dunkel
        dinge = []; leer = np.zeros(o.shape, bool); s.zahl = 0
        for i, n in enumerate(zst['leute']): # Leute, wo sie nach dem Programm gerade sind, aber mit den unzerlegten Bildern
            x, y = d['OX'] + (S16(e.w('m_x', i)) >> 4) - cx, d['OY'] + (S16(e.w('m_z', i)) >> 4) - cy - round(n['hub'] * 2 / 3); a = s.tafelbild(n['bogen'], e.w('m_zeigt', i))
            if a is None or not (-32 < x < 288 and -8 < y < 288): continue
            s.zahl += 1; a = a[:, ::-1] if e.w('m_zsp', i) else a; f = np.concatenate([[0], np.frombuffer(s.leute[n['bogen']][2][n['licht']], '<u2')]).astype(int); dinge.append((S16(e.w('m_z', i)) / 256 + n['keyOff'], 1, a, x - 32, y - 60, f, e.w('m_pal', i) < 8))
            if not n['sitzt'] and not n['hub']: dinge.append((-9, 0, 'schatten', x, y))
        RT = np.array([0] * 5 + s.leute.get((s.name, k), [0] * 4)); bogen = {}
        for q in zst['rauch']:
            for x, y, gr in q['pts']:
                ph = int(x * .37) % 24 // 2 // 4 * 4 if gr <= .3 else 0; b = bogen.setdefault((gr, ph), len(bogen)); a = s.tafelbild(gr, e.w('b_zeigt', b)); fuss = s.leute[gr][2]
                if a is not None: dinge.append((max(q['key'], 0), 2, a, d['PX'] + round(x * 2 / 3) - cx - fuss[0], d['PY'] + round(y * 2 / 3) - cy - fuss[1], RT))
        dinge.append((z, 3)); dinge.sort(key=lambda q: q[0]); voll = s.durch[k] is not None and s.durch[k][pz >> 5, px >> 5]; yy, xx = np.mgrid[cy:cy + 224, cx:cx + 256]; hv = vorn(z) & (((xx & 1) == (yy & 1)) | (not voll))
        for q in dinge:
            if len(q) > 2 and isinstance(q[2], str): y, x = np.mgrid[:16, :16]; setz(((x - 7.5) / 7.8) ** 2 + ((y - 8) / 2.6) ** 2 <= 1, q[3] - 8, q[4] - 9, np.array([0, -1]), 0, frei=leer)
            elif q[1] == 3:
                if not e.w('sitzt'): y, x = np.mgrid[:16, :32]; setz(((x - 15.5) / 8.5) ** 2 + ((y - 8) / 2.7) ** 2 <= 1, X - cx, Y + 36 - cy, np.array([0, -1]), 0, frei=leer)
                setz(fig, X - cx, Y - cy, s.figfarbe[zst['licht']], z, frei=hv)
                if (s.name, k) in LICHTFARBE: y, x = np.mgrid[:4, :4]; setz(((x % 3 > 0) | (y % 3 > 0)).astype(int), X + 19 - cx, Y + 23 - cy, np.array([0, 0x1e | 0x1b << 5 | 0x15 << 10]), z, frei=hv)
            elif q[1] == 2: setz(*q[2:], q[0])
            else: setz(*q[2:6], q[0], q[6])
        if (s.name, k) in LICHTFARBE: # den Schein dazuzählen
            f = np.array([[0, 0, 0]] + licht.farben(LICHTFARBE[s.name, k])); st = np.zeros((o.shape[0] + 400, o.shape[1] + 400), int); y, x = Y + 25 - 96 + 200 - cy, X + 16 - 96 + 200 - cx; st[y:y + 192, x:x + 192] = SCHEIN; dazu = f[st[200:-200, 200:-200]]
            o = np.where((o < 0) | matt, o, sum(np.minimum((o >> 5 * c & 31) + dazu[..., c], 31) << 5 * c for c in range(3)))
        return o

def bild(kern, raeume):
    """An Zufallsorten zu allen Tageszeiten: Stimmt jeder Bildpunkt? Hingelaufen wird ein Stück, damit auch das Nachladen geprüft ist."""
    e = rundgang(kern); fehl = 0; rng = np.random.default_rng(3)
    for n in raeume:
        s = Soll(n); schlecht = punkte = 0; r = s.r; W, D = int(np.ceil(r['W'])), int(np.ceil(r['D'])); orte = falsch = koepfe = 0; worst = None
        for k in range(6):
            zu = bits(n, W, D, r['zustand'][k]['zu']); frei = np.argwhere(~zu); anz = 7 if n in GROSS else 3
            for v in range(anz):
                if v == 0: hin(e, n, k, *[(q + .5) / 8 for q in frei[rng.integers(len(frei))][::-1]])
                else: j, i = frei[rng.integers(len(frei))]; e.setz('px', int(i) * 32 + 16); e.setz('pz', int(j) * 32 + 16); e.setz('dir', int(rng.integers(4)))
                # das Bild holt höchstens drei Punkte je Bild auf, also warten, bis es steht
                for _ in range(400):
                    c = (e.w('camx'), e.w('camy')); e.lauf(2)
                    if c == (e.w('camx'), e.w('camy')): break
                e.lauf(12); m = None
                for versuch in range(6): # Der Bildschirm zeigt den Stand von einem Bild davor, und manches bewegt sich: der beste Vergleich zählt
                    soll = s.bild(e, k); zellen = s.falsch; hat = s.zahl; leer = blase(e, soll.shape) if e.w('fund') != 0xffff else False
                    for _ in range(2):
                        e.lauf(1); m2 = (farben(e) != soll) & (soll >= 0) & np.logical_not(leer)
                        if m is None or m2.sum() < m.sum(): m = m2
                    if not m.any(): break
                falsch += zellen; koepfe += hat
                orte += 1; punkte += m.size; schlecht += int(m.sum())
                if m.sum() and (worst is None or m.sum() > worst[0]): worst = (int(m.sum()), k, e.w('px') / 256, e.w('pz') / 256, np.argwhere(m).min(0).tolist(), np.argwhere(m).max(0).tolist())
        print(f'{n}: {orte} Bilder, {koepfe} Leute, {schlecht} von {punkte} Punkten anders, {falsch} Kacheln falsch', worst or ''); fehl += (schlecht > orte * 6) + (falsch > 0)
    print('späteste Bildzeile beim Übertragen:', e.w('nmi_max'), '(bis 261 ist Zeit)'); return fehl + (e.w('nmi_max') > 261)
def vergleich(e, s, k):
    m = None
    for _ in range(6):
        soll = s.bild(e, k); leer = blase(e, soll.shape) if e.w('fund') != 0xffff else False
        for _ in range(2):
            e.lauf(1); m2 = (farben(e) != soll) & (soll >= 0) & np.logical_not(leer)
            if m is None or m2.sum() < m.sum(): m = m2
        if not m.any(): break
    return m
def farben(e): a = np.asarray(e.bild().convert('RGB'))[:224].astype(int) >> 3; return a[..., 0] | a[..., 1] << 5 | a[..., 2] << 10
def blase(e, form): # die Blase liegt vorn und wird nicht mitgerechnet
    m = np.zeros(form, bool); a = [e.ram[e.marken['oam'] + i] for i in range(4)]; m[max(0, a[1] - 1):a[1] + 18, a[0]:a[0] + 16] = True; return m

def wege(kern, raeume):
    """Irrt umher: nie in einem Hindernis, nie grundlos stehen geblieben, Tempo wie im Original, kein Bild zu spät."""
    fehl = 0; e = rundgang(kern)
    for n in raeume:
        r = A['raeume'][NAMEN.index(n)]; rng = np.random.default_rng(NAMEN.index(n) + 1000 * int(os.environ.get('SAAT', 0))); W, D = int(np.ceil(r['W'])), int(np.ceil(r['D'])); f = 0; orte = set(); spaet = gesamt = 0
        for k in ([1, 5, 4] if len({z['zu'] for z in r['zustand']}) > 1 else [1]):
            hin(e, n, k); zu = bits(n, W, D, r['zustand'][k]['zu']); t0, n0 = e.w('takt'), e.n; davor = 0; aus = [q['rect'] for q in r['aus']]; drin = [(j, i) for j, i in np.argwhere(~zu) if not any(a - .3 <= i / 8 <= a + w + .3 and c - .3 <= j / 8 <= c + h + .3 for a, c, w, h in aus)]
            for _ in range(330 if n in GROSS else 110):
                t = [q for q in (['links', 'rechts'][rng.integers(2)] if rng.random() < .75 else None, ['oben', 'unten'][rng.integers(2)] if rng.random() < .75 else None) if q]; b = ['b'] if rng.random() < .7 else []; v = (4.4 if b else 2.7) / 60 * 256 * (.707 if len(t) == 2 else 1); e.lauf(2, *t, *b)
                for _ in range(int(rng.integers(8, 60))):
                    x0, z0 = e.w('px'), e.w('pz')
                    if any(a - .15 <= x0 / 256 <= a + w + .15 and c - .15 <= z0 / 256 <= c + h + .15 for a, c, w, h in aus): j, i = drin[rng.integers(len(drin))]; bis(e, lambda: frei_(e), 300); (hin(e, n, k) if e.w('raum') != NAMEN.index(n) * 2 else None); e.setz('px', int(i) * 32 + 16); e.setz('pz', int(j) * 32 + 16); e.lauf(150); t0, n0 = e.w('takt'), e.n; davor = 0; break
                    e.lauf(1, *t, *b); x, z = e.w('px'), e.w('pz'); orte.add((x >> 5, z >> 5)); dx, dz = x - x0, z - z0; sx = ('rechts' in t) - ('links' in t); sz = ('unten' in t) - ('oben' in t); gesamt += 1
                    if zu[z >> 5, x >> 5]: f += 1; print(n, 'im Hindernis', x / 256, z / 256)
                    if e.w('takt') != t0 + (e.n - n0) & 0xffff: spaet += 1; t0, n0 = e.w('takt'), e.n; continue
                    L = [np.hypot(S16(e.w('m_x', q)) - x, S16(e.w('m_z', q)) - z) for q in range(e.w('kf_leute') // 2)]; neben = L and min(L) < 185  # hinter Leuten bleibt man stehen, aber nie in ihnen
                    if L and min(L) < 135 and min(L) < davor - 6 and (dx or dz): f += 1; print(n, 'durch jemanden hindurch', x / 256, z / 256, min(L))
                    davor = min(L) if L else 999
                    if neben: continue
                    if sx and dx == 0 and not zu[z0 >> 5, [int(x + sx * q) >> 5 for q in (v - 1, v + 1)]].any(): f += 1; print(n, 'grundlos gestoppt (quer)', x / 256, z / 256, t)
                    if sz and dz == 0 and not zu[[int(z + sz * q) >> 5 for q in (v - 1, v + 1)], x >> 5].any(): f += 1; print(n, 'grundlos gestoppt (Tiefe)', x / 256, z / 256, t)
                    if dx and abs(abs(dx) - v) > 1.1 or dz and abs(abs(dz) - v) > 1.1: f += 1; print(n, 'Tempo', dx, dz, v)
                    if f > 5: return f
        print(f'{n}: {len(orte)} Stellen, {f} Fehler, {spaet} von {gesamt} Bildern zu spät'); fehl += f + (spaet > gesamt * .002)
    print('späteste Bildzeile beim Übertragen:', e.w('nmi_max'), '(bis 261 ist Zeit)'); return fehl + (e.w('nmi_max') > 261)

def leute(kern, raeume):
    """Sieht den Leuten zu: Sind alle im Bild, die es sein müssten? Bleiben sie auf ihren Wegen, bei ihrem Tempo, außerhalb der Hindernisse? Wenden sie sich zu, wenn man kommt?"""
    e = rundgang(kern); fehl = 0
    for n in raeume:
        r = A['raeume'][NAMEN.index(n)]; W, D = int(np.ceil(r['W'])), int(np.ceil(r['D'])); fehlt = fern = stock = blicke = geht = 0; d = pickle.load(open(Z + f'fertig_{n}.bin', 'rb'))[1]; zahl = 0
        for k in range(6):
            z = r['zustand'][k]; zu = bits(n, W, D, z['zu'])
            for i, q in enumerate(z['leute']):
                zahl += 1; frei = np.argwhere(~zu); ab = np.hypot((frei[:, 1] + .5) / 8 - q['x'], (frei[:, 0] + .5) / 8 - q['z']); j = frei[np.abs(ab - 3.6).argmin()]; hin(e, n, k, (j[1] + .5) / 8, (j[0] + .5) / 8); e.lauf(40); los = [(S16(e.w('m_x', c)), S16(e.w('m_z', c))) for c in range(len(z['leute']))]; ruhig = [0] * len(los); P = q['weg'] or []; war = None
                for t in range(420 if P else 60):
                    e.lauf(1)
                    for c, m in enumerate(z['leute']):
                        x, y = S16(e.w('m_x', c)), S16(e.w('m_z', c)); sx, sy = d['OX'] + (x >> 4) - e.w('camx'), d['OY'] + (y >> 4) - e.w('camy') - round(m['hub'] * 2 / 3)
                        if m['weg']: M = m['weg']; ab = min(strecke(x / 256, y / 256, *a, *b) for a, b in zip(M, M[1:] + M[:1])); fern += ab > .02
                        elif abs(x / 256 - m['x']) > .01 or abs(y / 256 - m['z']) > .01: fern += 1
                        if -12 < sx < 268 and 4 < sy < 270: ruhig[c] = ruhig[c] + 1 if not e.w('m_da', c) else 0; fehlt += ruhig[c] == 12
                    if P:
                        x, y = S16(e.w('m_x', i)) / 256, S16(e.w('m_z', i)) / 256
                        if war and (x, y) != war: geht += 1; v = np.hypot(x - war[0], y - war[1]) * 60; stock += v > q['tempo'] + .7
                        war = (x, y)
                if q['blick'] > .9: # hingehen und ansehen lassen
                    x, y = S16(e.w('m_x', i)) / 256, S16(e.w('m_z', i)) / 256; ab = np.hypot((frei[:, 1] + .5) / 8 - x, (frei[:, 0] + .5) / 8 - y); j = frei[np.abs(ab - .8).argmin()]; e.setz('px', int(j[1]) * 32 + 16); e.setz('pz', int(j[0]) * 32 + 16); e.lauf(20); dx, dz = e.w('px') - S16(e.w('m_x', i)), e.w('pz') - S16(e.w('m_z', i)); soll = (2 if dx > 0 else 3) if abs(dx) > abs(dz) else (0 if dz > 0 else 1)
                    if np.hypot(dx, dz) < q['blick'] * 245 and abs(abs(dx) - abs(dz)) > 6 and e.w('m_dir', i) != soll: blicke += 1; print(n, k, q['id'], 'sieht nicht her', dx, dz, e.w('m_dir', i), soll)
        f = fehlt + fern + stock + blicke; print(f"{n}: {zahl} Leute zu allen Zeiten, {geht} Schritte, {fehlt} fehlten im Bild, {fern} neben dem Weg, {stock} zu schnell, {blicke} sahen nicht her; warten musste ein Bild {e.w('le_spaet')} mal"); fehl += f
    return fehl
def strecke(x, y, a, b, c, d): l = (c - a) ** 2 + (d - b) ** 2; t = min(1, max(0, ((x - a) * (c - a) + (y - b) * (d - b)) / l)) if l else 0; return np.hypot(x - a - t * (c - a), y - b - t * (d - b))

def tueren(kern, raeume):
    """Durch jede Tür in den richtigen Raum an den richtigen Platz. Manche führen nachts woandershin oder sind zu. Hinaus ins Tal geht es über die Ortswahl. Dazu jeder Sitzplatz."""
    e = rundgang(kern); fehl = 0; n_t = n_s = 0
    for n in raeume:
        r = A['raeume'][NAMEN.index(n)]; W, D = int(np.ceil(r['W'])), int(np.ceil(r['D']))
        for q, k in [(q, k) for q in r['aus'] for k in ([1, 4, 5] if q['nachts'] or any(q['hinweis']) else [1])]:
            hin(e, n, k); zu = bits(n, W, D, r['zustand'][k]['zu']); a, b, w, h = q['rect']; ok = None; to, s = (q['nachts']['to'], q['nachts']['spawn']) if q['nachts'] and k == 5 else (q['to'], q['spawn']); gesperrt = q['hinweis'][k]
            for d, (dx, dz) in {'oben': (0, 1), 'unten': (0, -1), 'links': (1, 0), 'rechts': (-1, 0)}.items(): # von außen auf die Tür zu
                x, z = a + w / 2 + dx * (w / 2 + .3), b + h / 2 + dz * (h / 2 + .3)
                if not (0 < x < r['W'] and 0 < z < r['D']) or zu[int(z * 8), int(x * 8)]: continue
                e.setz('px', round(x * 256)); e.setz('pz', round(z * 256)); e.lauf(2)
                for i in range(60):
                    e.lauf(1, d)
                    if not frei_(e) or e.w('sperre'): break
                if gesperrt: e.lauf(12); gesagt = e.w('hin_h') > 0; ok = ok is not False and e.w('raum') == NAMEN.index(n) * 2 and frei_(e) and (gesagt or n in ('s_kueche', 'k_keller')); e.setz('hin_t', 1); e.lauf(3); continue  # es kommt der Hinweis, oder die Steine liegen davor
                if q['karte']:
                    if frei_(e): continue
                    bis(e, lambda: e.w('wartet') == 5, 300); e.drueck('b'); bis(e, lambda: frei_(e), 300); e.lauf(20); ok = e.w('raum') == NAMEN.index(n) * 2; break
                elif frei_(e): continue
                else: z0 = e.w('pz') / 256; bis(e, lambda: frei_(e), 300); e.lauf(1); ok = True; s = [s[0], min(6.2, max(1.4, z0)), s[2]] if s[1] is None else s; ok = e.w("zeit") == (2 if q.get('stunden') and k == 1 else k)
                ok = ok and e.w('raum') == NAMEN.index(to) * 2 and abs(e.w('px') - s[0] * 256) < 2 and abs(e.w('pz') - s[1] * 256) < 2 and e.w('dir') == s[2]; break
            n_t += 1
            if not ok: fehl += 1; print('Tür', n, k, q, 'geht nicht' if ok is None else 'führt falsch', e.w('raum'), e.w('px') / 256, e.w('pz') / 256, e.w('dir'))
        for q in r['sitze']:
            hin(e, n, 3); ok = False
            W, D = int(np.ceil(r['W'])), int(np.ceil(r['D'])); zu = bits(n, W, D, r['zustand'][3]['zu']); nah = [(x, z) for x, z in [tuple(q['stand'])] + [((i + .5) / 8, (j + .5) / 8) for j, i in np.argwhere(~zu)] if np.hypot(x - q['x'], z - q['z']) < 1.15 or (x, z) == tuple(q['stand'])]
            for x, z, d in [(x, z, d) for x, z in nah[:1] + nah[1::max(1, len(nah) // 12)] for d in range(4)]:
                e.setz('px', round(x * 256)); e.setz('pz', round(z * 256)); e.setz('dir', d); e.lauf(3)
                if e.w('fund') != 0xffff:
                    e.drueck('a'); e.lauf(20); ok = e.w('sitzt') == 1 and abs(e.w('px') - q['x'] * 256) < 2 and abs(e.w('pz') - q['z'] * 256) < 2; e.lauf(10, 'unten'); ok = ok and e.w('sitzt') == 0 and abs(e.w('px') - q['stand'][0] * 256) < 2 and abs(e.w('pz') - q['stand'][1] * 256) < 2; break
            n_s += 1
            if not ok: fehl += 1; print('Sitz', n, q, e.w('fund'))
    print(f'{n_t} Türen und Wege, {n_s} Sitzplätze, {fehl} Fehler'); return fehl
def karte(kern, von):
    """Von jedem Ort aus zu jedem anderen: Auswahl mit dem Steuerkreuz wie im Original, Dauer, Uhr, Ankunft, danach das Bild. von: Nummern der Orte"""
    e = rundgang(kern); fehl = 0; zahl = 0; HOUR = [300, 510, 690, 840, 1050, 1200]; START = [420, 570, 720, 930, 1080, 1290]; K = KARTE; rng = np.random.default_rng(5); ab = lambda m: next((i for i in range(5, -1, -1) if m >= HOUR[i]), 5)
    for a in [int(v) for v in von.split(',')]:
        n = K['orte'][a]['raum']
        for z in range(len(K['orte'])):
            k = int(rng.integers(6)); hin(e, n, k); e.drueck('x'); bis(e, lambda: e.w('wartet') == 5, 300); weg = {a: []}; todo = [a]
            while todo: # der kürzeste Weg mit dem Steuerkreuz
                c = todo.pop(0)
                for t, m in zip(('oben', 'unten', 'links', 'rechts'), K['wahl'][c]):
                    if m not in weg: weg[m] = weg[c] + [t]; todo.append(m)
            if z not in weg: fehl += 1; print('nicht wählbar', a, z); continue
            for t in weg[z]: e.drueck(t); e.lauf(6)
            ok = e.w('kt_sel') == z; e.drueck('a'); t0 = e.n; bis(e, lambda: frei_(e), 600); e.lauf(1); zahl += 1
            if z == a: soll = (NAMEN.index(n) * 2, START[k], k); ist = (e.w('raum'), e.w('uhr'), e.w('zeit'))
            else: w = K['wege'][a][z]; m = (START[k] + w['min']) % 1440; soll = (NAMEN.index(K['orte'][z]['raum']) * 2, m, ab(m), *[round(v * 256) for v in w['an'][:2]], w['an'][2]); ist = tuple(e.w(q) for q in ('raum', 'uhr', 'zeit', 'px', 'pz', 'dir')); ok = ok and abs(e.n - t0 - w['secs'] * 60) < 110
            if not ok or ist != soll: fehl += 1; print('Karte', a, z, k, ist, soll, e.n - t0)
        # nach der Karte muss das Bild wieder stimmen
        e.setz('hin_t', 1); e.lauf(200); s = Soll(NAMEN[e.w('raum') // 2]); m = vergleich(e, s, e.w('zeit'))
        if m.sum() > 6: fehl += 1; print('Bild nach der Karte', NAMEN[e.w('raum') // 2], m.sum())
    print(f'Karte: {zahl} Wege, {fehl} Fehler'); return fehl
if __name__ == '__main__':
    f = {'bild': bild, 'wege': wege, 'tueren': tueren, 'leute': leute, 'karte': karte}[sys.argv[1]](sys.argv[2], sys.argv[3] if sys.argv[1] == 'karte' else NAMEN[1:] if sys.argv[3] == 'alle' else sys.argv[3].split(',')); sys.stdout.flush(); os._exit(1 if f else 0)
