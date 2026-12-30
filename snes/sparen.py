"""Legt ähnliche Kacheln zusammen, damit das ganze Tal in die ROM passt.
Eine Kachel darf durch eine andere ersetzt werden, wenn beide zu allen Tageszeiten an derselben Stelle fast gleich aussehen. Verglichen wird vor allem
das leicht verwischte Bild, so wie das Auge Laub, Gras und Kies sieht. In unruhigen Flächen ist mehr erlaubt als in glatten, und keine Einzelheit
(ein Viertel einer Kachelbreite) darf stark abweichen. Dadurch bleiben Gesichter, Pfosten und Kanten stehen. Was allein im Raum steht, wird strenger behandelt."""
import heapq
import numpy as np
def verwischt(a):
    q = np.pad(a, ((0, 0), (1, 1), (1, 1), (0, 0)), mode='edge'); q = (q[:, :-2] + 2 * q[:, 1:-1] + q[:, 2:]) / 4; return (q[:, :, :-2] + 2 * q[:, :, 1:-1] + q[:, :, 2:]) / 4
def zusammen(C, streng, T, M, vor=None, innen=False):
    """C: Kachel, 8, 8, Farbwerte. streng: Faktor je Kachel (1 normal, kleiner strenger). vor: Zahl der Kacheln am Anfang, die es schon gibt.
    Gibt für jede Kachel die Nummer der Kachel zurück, die sie vertritt."""
    u, K = len(C), C.shape[3]; vor = vor or 0; E = verwischt(verwischt(C)); fein = verwischt(C).reshape(u, 4, 2, 4, 2, K).mean((2, 4)).reshape(u, -1).astype(np.float32); std = np.minimum(np.sqrt((C - E).var((1, 2)).mean(1)), 13)  # harte Kontraste sind Dinge und kein Laub
    F = np.concatenate([E.reshape(u, 4, 2, 4, 2, K).mean((2, 4)).reshape(u, -1) * np.sqrt(4 * .8 / (64 * K)), C.reshape(u, -1) * np.sqrt(.2 / (64 * K))], 1).astype(np.float32); F -= F.mean(0)
    if u > 200: F = F @ np.linalg.eigh(np.cov(F[::max(1, u // 4000)].T))[1][:, -96:].astype(np.float32)
    if innen: streng = streng * np.clip(C.mean((1, 2, 3)) / 70, .4, 1)  # im Dunkeln ist jeder Unterschied kleiner, also auch der erlaubte
    g1, g2 = (T * streng * (2.5 + std)) ** 2 / 16, (M * streng * (4 + std)) ** 2; q = (F * F).sum(1); I, J = [], []
    def grob(a, b): o = np.empty(len(a), np.float32); [o.__setitem__(slice(i, i + 100000), ((fein[a[i:i + 100000]] - fein[b[i:i + 100000]]) ** 2).reshape(-1, 16, K).mean(2).max(1)) for i in range(0, len(a), 100000)]; return o
    for i in range(vor, u, 1000):
        a, b = np.nonzero(q[i:i + 1000, None] + q[None] - 2 * F[i:i + 1000] @ F.T <= g1[i:i + 1000, None]); a += i; ok = grob(a, b) <= g2[a]; I.append(a[ok]); J.append(b[ok])
    I, J = np.concatenate(I), np.concatenate(J); o = np.argsort(J, kind='stable'); I = I[o]; ab = np.searchsorted(J[o], np.arange(u + 1)); L = [I[ab[k]:ab[k + 1]] for k in range(u)]; offen = np.ones(u, bool); offen[:vor] = False
    for k in range(vor): offen[L[k]] = False  # was es schon gibt, kostet nichts
    for k in np.nonzero(offen)[0]: L[k] = np.append(L[k], k)
    h = [(-len(L[k]), k) for k in range(vor, u) if len(L[k])]; heapq.heapify(h); wahl = list(range(vor))
    while offen.any():
        c, k = heapq.heappop(h); r = int(offen[np.unique(L[k])].sum())
        if r and r < -c: heapq.heappush(h, (-r, k))
        elif r: wahl.append(k); offen[L[k]] = False
    W = np.array(wahl); ziel = np.arange(u)
    for i in range(vor, u, 1000): # die nächste nehmen, bei der auch die Einzelheiten stimmen
        a = np.arange(i, min(i + 1000, u)); D = q[W][None] - 2 * F[a] @ F[W].T; x = np.argsort(D, 1)[:, :12]; e = grob(np.repeat(a, x.shape[1]), W[x].ravel()).reshape(x.shape) / g2[a][:, None]; ziel[a] = W[x[np.arange(len(a)), np.where(e <= 1, 0, e).argmin(1)]]
    ziel[W] = W; return ziel
def sparen(zust, P, einzeln, T, M, innen):
    """zust: je Tageszeit Palettennummer und Farbnummern aller Kacheln. einzeln: Kacheln mit Dingen darauf."""
    S = len(zust); g = np.stack([q[0] for q in zust]).astype(np.uint8); N = np.stack([q[1] for q in zust]).astype(np.uint8); n = g.shape[1]; alle = np.concatenate([g[..., None], N], 2); basis = np.zeros(n, int); KG = 6
    for c in range(n): # die Fassung, die zu den meisten Tageszeiten gilt
        m = {}; [m.setdefault(alle[s, c].tobytes(), []).append(s) for s in range(S)]; basis[c] = max(m.values(), key=len)[0]
    B = alle[basis, np.arange(n)]; gilt = (alle == B[None]).all(2) & (B[:, 0] < KG); da = gilt.any(0); neu = alle.copy(); farbe = lambda t, s: P[s][t[:, 0][:, None], t[:, 1:]].reshape(-1, 8, 8, 3).astype(np.float32) * (1.4 if s == S - 1 else 1)
    U, inv = np.unique(B[da], axis=0, return_inverse=True); inv = inv.ravel(); st = np.ones(len(U)); np.minimum.at(st, inv, np.where(einzeln[da], .8, 1)); z = zusammen(np.concatenate([farbe(U, s) for s in (0, 2, 4, 5)], 3), st, T, M, innen=innen); B[da] = U[z][inv]; da2 = U[np.unique(z)]
    for s in range(S):
        neu[s][gilt[s]] = B[gilt[s]]; e = np.nonzero(~gilt[s])[0]
        if len(e): V, iv = np.unique(alle[s][e], axis=0, return_inverse=True); X = np.concatenate([da2, V]); z = zusammen(farbe(X, s), np.full(len(X), .9), T * .85, M * .85, len(da2), innen); neu[s][e] = X[z[len(da2):]][iv.ravel()]
    return [(neu[s, :, 0].astype(int), neu[s, :, 1:]) for s in range(S)]
