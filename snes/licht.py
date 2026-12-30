"""Hollerers Laterne. Der Schein liegt als eigene Ebene über dem Bild und wird Punkt für Punkt dazugezählt.
Die Form ist überall gleich (fünf Stufen, dazwischen gerastert), die Farbe kommt aus Lichtproben des Originals, je Raum und Tageszeit."""
import json, os
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); Z = H + '/zwischen/'; R = 96  # Halbmesser in Bildpunkten, die Ebene hat 24×24 Kacheln
STUFEN = np.array([0, .07, .17, .32, .52, .8]); STAERKE = .85; RINGE = np.arange(4, 100, 8)
def proben(name, k): # mittlerer Zuwachs je Ring um die Laterne, in Einheiten der SNES-Farben (0–31)
    aus = []
    for s in (0, 1):
        L = []
        for an in (0, 1): m = Image.open(f'{Z}raeume/licht_{name}_{k}_{s * 2 + an}.png').convert('RGB'); L.append(np.asarray(m.resize((200, 134), Image.LANCZOS), np.float32) / 255 * 31)
        y, x = np.mgrid[:134, :200]; d = np.hypot(x - 99.5, (y - 66.5)); da = L[0].sum(2) > .5; D = L[1] - L[0]
        aus.append(np.stack([D[(np.abs(d - r) <= 4) & da].mean(0) if ((np.abs(d - r) <= 4) & da).any() else np.zeros(3) for r in RINGE]))
    return np.mean(aus, 0)
def alle(raeume):
    P = {(r['raum'], k): proben(r['raum'], k) for r in raeume if r['raum'] != 'kanzlei' for k, z in enumerate(r['zustand']) if r['laterne'] or z['zeit'] == 'nacht'}
    form = np.mean([p.sum(1) / p[:2].sum(1).mean() for p in P.values()], 0); form = np.minimum(np.minimum.accumulate(form), 1); form[-1] = 0
    farbe = {q: (p * form[:, None]).sum(0) / (form ** 2).sum() for q, p in P.items()}; return form, farbe
def schwelle(n=16): # unregelmäßiges Raster: weit auseinander liegende Punkte zuerst, dadurch sieht man weder Muster noch Nähte
    rng = np.random.default_rng(4); yy, xx = np.mgrid[:n, :n]; e = rng.random((n, n)) * 1e-3; o = np.zeros((n, n)); frei = np.ones((n, n), bool)
    for i in range(n * n):
        j = np.argmin(np.where(frei, e, 1e9)); y, x = divmod(j, n); frei[y, x] = False; o[y, x] = i; dy, dx = np.minimum((yy - y) % n, (y - yy) % n), np.minimum((xx - x) % n, (x - xx) % n); e += np.exp(-(dx * dx + dy * dy) / 3.6)
    return (o + .5) / (n * n)
def muster(form):
    """Ein Viertel, 96×96. Die anderen drei Viertel sind gespiegelt. Kacheln außen nehmen die Stufen 0–3, Kacheln innen 3–5, je mit eigener Farbtabelle.
    Gibt die Stufen je Punkt zurück und je Kachel, ob sie innen liegt."""
    y, x = np.mgrid[:R, :R] + .5; f = np.interp(np.hypot(x, y), np.r_[0, RINGE], np.r_[1, form]); s = np.tile(schwelle(), (6, 6)); k = np.clip(np.searchsorted(STUFEN, f, 'right') - 1, 0, 4); t = (f - STUFEN[k]) / (STUFEN[k + 1] - STUFEN[k]); m = (k + (t > s)).astype(np.uint8)
    T = m.reshape(12, 8, 12, 8).swapaxes(1, 2); innen = T.mean((2, 3)) > 3; T = np.where(innen[..., None, None], np.maximum(T, 3), np.minimum(T, 3)); return T.swapaxes(1, 2).reshape(R, R), innen
farben = lambda c: [np.clip(np.round(c * v * STAERKE), 0, 31).astype(int) for v in STUFEN[1:]]
if __name__ == '__main__':
    A = json.load(open(Z + 'raeume.json')); form, farbe = alle(A['raeume']); print('Form', form.round(2)); [print(q, f.round(1), [v.tolist() for v in farben(f)]) for q, f in farbe.items()]
    m, innen = muster(form); print('verschiedene Kacheln', len({m[y:y + 8, x:x + 8].tobytes() for y in range(0, R, 8) for x in range(0, R, 8)})); v = np.concatenate([m[::-1], m]); v = np.concatenate([v[:, ::-1], v], 1); zeig = []
    for n, k in [('k_keller', 1), ('k_keller', 5), ('k_tief', 1), ('k_tief', 5), ('schloss', 5), ('dorf', 5)]:
        L = [np.asarray((lambda q: q.resize((200, 134), Image.LANCZOS))(Image.open(f'{Z}raeume/licht_{n}_{k}_{i}.png').convert('RGB')), np.float32) / 255 * 31 for i in (0, 1)]; f = np.array([[0, 0, 0]] + farben(farbe[n, k])); zeig.append(np.hstack([L[1].round(), np.minimum(L[0].round() + f[np.pad(v, ((0, 0), (4, 4)))[29:163]], 31)]))
    im = np.vstack(zeig) / 31 * 255; Image.fromarray(im.astype(np.uint8)).resize((im.shape[1] * 2, im.shape[0] * 2), 0).save('/tmp/claude-0/s/205950283445/scratchpad/snes/l.png')
