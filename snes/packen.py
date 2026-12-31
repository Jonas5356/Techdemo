"""Packt Daten für die ROM, siehe packen.c. Fertiges bleibt in zwischen/gepackt/ liegen."""
import ctypes, hashlib, os, subprocess
H = os.path.dirname(os.path.abspath(__file__)); V = H + '/zwischen/gepackt/'; LIB = H + '/zwischen/packen.so'; _l = None
def lib():
    global _l
    if _l is None:
        if not os.path.exists(LIB) or os.path.getmtime(LIB) < os.path.getmtime(H + '/packen.c'): subprocess.check_call(['gcc', '-O2', '-shared', '-fPIC', '-o', LIB + f'.{os.getpid()}', H + '/packen.c']); os.replace(LIB + f'.{os.getpid()}', LIB)
        _l = ctypes.CDLL(LIB)
    return _l
STAND = hashlib.sha256(open(H + '/packen.c', 'rb').read()).digest()
def packe(b):
    b = bytes(b); f = V + hashlib.sha256(STAND + b).hexdigest()[:32]
    if os.path.exists(f): return open(f, 'rb').read()
    os.makedirs(V, exist_ok=True); a = ctypes.create_string_buffer(len(b) * 2 + 16); n = lib().packe(b, len(b), a); r = a.raw[:n]
    z = ctypes.create_string_buffer(len(b) + 16); assert lib().entpacke(r, n, z) == len(b) and z.raw[:len(b)] == b, 'Packen verändert die Daten'
    open(f + f'.{os.getpid()}', 'wb').write(r); os.replace(f + f'.{os.getpid()}', f); return r
def alle(L):
    """mehrere auf einmal, auf vier Prozesse verteilt"""
    from multiprocessing import Pool
    lib()
    with Pool(4) as p: return p.map(packe, L, 1)
