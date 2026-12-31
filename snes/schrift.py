"""Holt die Pixelschriften (Adobe Times 10 Punkt für 75 dpi, dazu die kyrillische von Cronyx, beide aus X11) und schreibt zwischen/schrift.json: je Zeichen Breite und 16 Bildzeilen."""
import gzip, json, os, struct
HIER = os.path.dirname(os.path.abspath(__file__)); P = '/usr/share/fonts/X11/75dpi/'
ZEICHEN = ' !"\'(),-.:;?/0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzÄÖÜäöüß„“‚‘’…–—»«·×°%&+éáóĄĆĘŁŃÓŚŹŻąćęłńóśźż'
KYR = 'ІЇЄАБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЬЮЯабвгдежзийклмнопрстуфхцчшщьюяєії'; ZEICHEN += KYR
OBEN = 11  # Bildzeile der Grundlinie in der 16 Zeilen hohen Zelle

def pcf(fn):
    d = gzip.open(fn).read(); T = {}
    for i in range(struct.unpack('<I', d[4:8])[0]):
        t, f, s, o = struct.unpack('<4I', d[8 + 16 * i:24 + 16 * i]); T[t] = o
    def tab(t):
        o = T[t]; f = struct.unpack('<I', d[o:o + 4])[0]; return f, '>' if f & 4 else '<', o + 4
    f, e, o = tab(4)
    if f & 0x100: M = [tuple(b - 128 for b in d[o + 2 + 5 * i:o + 7 + 5 * i]) for i in range(struct.unpack(e + 'H', d[o:o + 2])[0])]
    else: M = [struct.unpack(e + '5h', d[o + 4 + 12 * i:o + 14 + 12 * i]) for i in range(struct.unpack(e + 'I', d[o:o + 4])[0])]
    f, e, o = tab(8); n = struct.unpack(e + 'I', d[o:o + 4])[0]; off = struct.unpack(e + f'{n}I', d[o + 4:o + 4 + 4 * n]); b = o + 20 + 4 * n; pad = 1 << (f & 3); bit = f >> 3 & 1
    f, e, o = tab(32); a, z, c, dd, _ = struct.unpack(e + '5H', d[o:o + 10]); G = {}
    for i in range((z - a + 1) * (dd - c + 1)):
        g = struct.unpack(e + 'H', d[o + 10 + 2 * i:o + 12 + 2 * i])[0]
        if g == 0xffff: continue
        l, r, w, asc, des = M[g]; st = ((r - l + 7) // 8 + pad - 1) // pad * pad
        G[chr((c + i // (z - a + 1) << 8) + a + i % (z - a + 1))] = (l, w, asc, [[d[b + off[g] + y * st + (x >> 3)] >> (7 - (x & 7) if bit else x & 7) & 1 for x in range(r - l)] for y in range(asc + des)])
    return G

F = {n: pcf(P + f + '.pcf.gz') for n, f in (('r', 'timR10'), ('i', 'timI10'), ('b', 'timB10'), ('k', 'timR08'))}  # k: klein und hochgestellt, für die Bedeutung bekannter Wörter
for n in 'r', 'b':
    for c in '„“‚‘’': F[n][c] = F['i'][c]  # die schrägen Anführungszeichen sind besser gezeichnet
HOCH = []
for n, f in (('r', 'crox1t'), ('i', 'crox1to'), ('b', 'crox1tb')):
    K = pcf(P.replace('75dpi', 'cyrillic') + f + '.pcf.gz')
    for c in KYR:
        if c in 'ІЇії': F[n][c] = F[n][dict(zip('ІЇії', 'IÏiï'))[c]]; HOCH.append((n, c)) if c in 'ІЇ' else None; continue
        if c in 'Єє': l, w, asc, R = K[{'Є': 'Э', 'є': 'э'}[c].encode('koi8-r').decode('latin-1')]; F[n][c] = (max(0, w - l - len(R[0])), w, asc, [r[::-1] for r in R]); continue  # gespiegelt
        F[n][c] = K[c.encode('koi8-r').decode('latin-1')]
for n, c in HOCH:  # das lateinische I ist niedriger als die kyrillischen Großbuchstaben: im Stamm strecken, soweit die Zelle reicht
    l, w, asc, R = F[n][c]; m = min(F[n]['К'][2] - F[n]['І' if c == 'Ї' else 'I'][2], OBEN - asc) if c == 'І' else min(1, OBEN - asc); m = max(0, m); k = asc - 4; F[n][c] = (l, w, asc + m, R[:k] + [R[k]] * m + R[k:]); print(n, c, asc, m)
out = {}
for n, G in F.items():
    out[n] = {}
    for c in dict.fromkeys(ZEICHEN):
        if n == 'k' and (c not in G or c in KYR + 'ĄĆĘŁŃÓŚŹŻ'): out[n][c] = [0, [0] * 16]; continue
        l, w, asc, R = G[c]; z = [0] * 16; l0 = max(0, l); breit = max([l0 + len(R[0]) if R else 0, w + (l0 - l)])
        if c == ' ': breit = 4
        for y, r in enumerate(R):
            k = OBEN - (3 if n == 'k' else 0) - asc + y
            if not 0 <= k < 16: assert not any(r), (n, c, k); continue
            for x, v in enumerate(r):
                if v: assert l0 + x < 16; z[k] |= 0x8000 >> (l0 + x)
        out[n][c] = [max(w, 1) + (n == 'i' and c == 'f') if c != ' ' else 5 if n == 'i' else 4, z]  # schräg hängen f und g über, das braucht mehr Abstand
os.makedirs(HIER + '/zwischen', exist_ok=True); json.dump({'zeichen': list(dict.fromkeys(ZEICHEN)), 'schrift': out}, open(HIER + '/zwischen/schrift.json', 'w'))
print('Schrift:', len(out['r']), 'Zeichen je Schnitt')
