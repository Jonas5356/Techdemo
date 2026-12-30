"""Lädt die ROM in einen SNES-Emulator (libretro-Kern), drückt Tasten, liest den Arbeitsspeicher und macht Bilder."""
import ctypes as C, json, os, re, sys
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); KERN = '/usr/lib/x86_64-linux-gnu/libretro/%s_libretro.so'
TASTEN = dict(b=0, select=2, start=3, oben=4, unten=5, links=6, rechts=7, a=8, x=9)
class Spielinfo(C.Structure): _fields_ = [('path', C.c_char_p), ('data', C.c_void_p), ('size', C.c_size_t), ('meta', C.c_char_p)]
class Emu:
    def __init__(s, rom, kern='bsnes_mercury_accuracy'):
        s.l = C.CDLL(KERN % kern); s.taste = set(); s.fmt = 0; s.bild_ = None; s.n = 0; s.keep = []; s.wahl = {}
        F = lambda sig, f: (s.keep.append(sig(f)), s.keep[-1])[1]
        def env(cmd, data):
            c = cmd
            if cmd == 10: s.fmt = C.cast(data, C.POINTER(C.c_int))[0]; return True
            if c in (9, 31): C.cast(data, C.POINTER(C.c_char_p))[0] = b'/tmp'; return True
            if cmd == 16: # Einstellungen des Kerns: überall die erste, also die übliche
                q, i = C.cast(data, C.POINTER(C.c_char_p)), 0
                while q[i]: s.wahl[q[i]] = C.create_string_buffer(q[i + 1].split(b'; ')[1].split(b'|')[0]); i += 2
                return True
            if cmd == 15: q = C.cast(data, C.POINTER(C.c_char_p)); v = s.wahl.get(q[0]); C.cast(data, C.POINTER(C.c_void_p))[1] = C.addressof(v) if v else None; return bool(v)
            if cmd == 27: C.cast(data, C.POINTER(C.c_void_p))[0] = C.cast(s.l.retro_api_version, C.c_void_p); return True  # Meldungen des Kerns ins Leere
            if cmd == 17: C.cast(data, C.POINTER(C.c_bool))[0] = False; return True
            return False
        def vid(data, w, h, pitch):
            if data: s.roh = (C.string_at(data, pitch * h), w, h, pitch)
        s.l.retro_set_environment(F(C.CFUNCTYPE(C.c_bool, C.c_uint, C.c_void_p), env)); s.l.retro_set_video_refresh(F(C.CFUNCTYPE(None, C.c_void_p, C.c_uint, C.c_uint, C.c_size_t), vid))
        s.l.retro_set_audio_sample(F(C.CFUNCTYPE(None, C.c_int16, C.c_int16), lambda a, b: None)); s.l.retro_set_audio_sample_batch(F(C.CFUNCTYPE(C.c_size_t, C.c_void_p, C.c_size_t), lambda d, n: n)); s.l.retro_set_input_poll(F(C.CFUNCTYPE(None), lambda: None))
        s.l.retro_set_input_state(F(C.CFUNCTYPE(C.c_int16, C.c_uint, C.c_uint, C.c_uint, C.c_uint), lambda p, d, i, k: int(p == 0 and any(TASTEN[t] == k for t in s.taste))))
        s.l.retro_init()
        d = open(rom, 'rb').read(); s.buf = C.create_string_buffer(d, len(d)); g = Spielinfo(rom.encode(), C.cast(s.buf, C.c_void_p), len(d), None)
        s.l.retro_load_game.restype = C.c_bool; assert s.l.retro_load_game(C.byref(g)), 'ROM nicht geladen'; s.l.retro_set_controller_port_device(0, 1)
        s.l.retro_get_memory_data.restype = C.c_void_p; s.l.retro_get_memory_size.restype = C.c_size_t; s.ram = (C.c_uint8 * 0x20000).from_address(s.l.retro_get_memory_data(2)); s.marken = {}
        for l in open(H + '/bau/marken.txt'): m = re.match(r'al (\w+) \.(\w+)$', l); s.marken.setdefault(m[2], int(m[1], 16)) if m else None
    def lauf(s, n=1, *t):
        s.taste = set(t)
        for _ in range(n): s.l.retro_run(); s.n += 1
        s.taste = set()
    def drueck(s, *t): s.lauf(3, *t); s.lauf(3)
    def w(s, name, i=0): a = s.marken[name] + i * 2; v = s.ram[a] | s.ram[a + 1] << 8; return v
    def setz(s, name, v, i=0): a = s.marken[name] + i * 2; s.ram[a] = v & 255; s.ram[a + 1] = v >> 8 & 255
    def bild(s, name=None):
        d, w, h, p = s.roh
        if p == w * 4: a = np.frombuffer(d, np.uint8).reshape(h, p)[:, :w * 4].reshape(h, w, 4)[..., 2::-1]
        else: q = np.frombuffer(d, '<u2').reshape(h, p // 2)[:, :w]; r, g, b = (q >> 11, q >> 6 & 31, q & 31) if s.fmt == 2 else (q >> 10 & 31, q >> 5 & 31, q & 31); a = np.stack([r, g, b], 2) * 255 // 31
        im = Image.fromarray(a[:, ::w // 256].astype(np.uint8))
        if name: im.save(name)
        return im

# ---------- Prüfungen ----------
P = json.load(open(H + '/zwischen/probe.json')) if os.path.exists(H + '/zwischen/probe.json') else None
def bis(e, bedingung, grenze=900, *t):
    for i in range(grenze):
        if bedingung(): return i
        e.lauf(1, *t)
    raise SystemExit(f'hängt: takt {e.w("takt")} pc {e.w("pc"):x} wartet {e.w("wartet")} spielt {e.w("spielt")}')
def neues_spiel(e): e.lauf(70); e.drueck('a'); bis(e, lambda: e.w('wartet') == 4); e.drueck('a'); bis(e, lambda: e.w('wartet') == 1, 900)
def frei_(e): return e.w('spielt') == 1
glatt = lambda t: re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', t).replace('A drücken', 'E drücken')).strip()
def weiterlesen(e, log):
    """Bis zum nächsten Halt; schreibt auf, was gezeigt wird."""
    while True:
        bis(e, lambda: e.w('wartet') or frei_(e) or e.w('schluss'), 900, *(['b'] if e.n % 8 < 4 else [])); w = e.w('wartet')
        if frei_(e) or w == 2 or e.w('schluss'): return
        if w == 1:
            t = glatt(P['texte'][e.w('zuletzt')])
            if not log or log[-1] != ('text', t) or e.neu: log.append(('text', t))
            e.neu = False
            pc = e.w('pc'); e.drueck('a'); e.neu = e.w('pc') != pc or e.w('wartet') != 0 or frei_(e)
        if w == 3: log.append(('ansicht',)); e.drueck('a'); bis(e, lambda: e.w('wartet') == 0)
def nachspielen(kern, von, schritt):
    V = json.load(open(H + '/zwischen/vorlage.json')); fehler = 0
    for L in V['laeufe'][von::schritt]:
        e = Emu(H + '/bau/tycha.sfc', kern); neues_spiel(e); e.neu = True; soll, ist = [], []; weiterlesen(e, ist); hin = {}
        for z in L['log']:
            art = z[0]
            if art == 'text': soll.append(('text', glatt(z[1]))); continue
            if art == 'ansicht': soll.append(('ansicht',)); continue
            if soll != ist: break
            if art == 'frage':
                o = [glatt(P['texte'][e.w('opt_text', i)]) for i in range(e.w('opt_n'))]; assert e.w('wartet') == 2, (L['n'], z)
                if o != [glatt(t) for t in z[1]]: print('Antworten anders', L['n'], z[1], o); fehler += 1; break
                for _ in range(z[2]): e.drueck('unten')
                assert e.w('opt_w') == z[2]; e.drueck('a'); e.neu = True; weiterlesen(e, ist); continue
            assert frei_(e), (L['n'], z)
            if art == 'reden': e.lauf(2)
            else:
                # Zuerst derselbe Platz. Liegt er genau an der Grenze der Reichweite, dann einer der anderen, von denen aus es geht
                plaetze = [(5.6, 5.4, 0)] if art == 'tuer' else [z[2:]] + [(o[0], o[1], d) for o in V['orte']['punkte'] for d in range(4) if o[3] and o[3][d] == z[1]][3::7]
                for x, y, d in plaetze:
                    e.setz('sitzt', 0); e.setz('px', round(x * 256)); e.setz('pz', round(y * 256)); e.setz('dir', d); e.lauf(3)
                    if art == 'tuer' or e.w('fund') == z[1] * 24: break
            if art == 'tuer':
                bis(e, lambda: not frei_(e), 60, 'unten')
            else:
                if art == 'hin': f = e.w('fund'); assert f == z[1] * 24, (L['n'], z, f)
                e.drueck('a')
            e.neu = True; weiterlesen(e, ist)
        if L['ende'] != 'card': ist = ist[:len(soll)]  # nach 90 Schritten hört die Mitschrift auf, auch mitten im Gespräch
        if soll != ist:
            k = next((i for i, (a, b) in enumerate(zip(soll, ist)) if a != b), min(len(soll), len(ist)))
            print('Lauf', L['n'], 'weicht ab bei', k, soll[k - 1:k + 2], ist[k - 1:k + 2]); fehler += 1
        m = {P['merker'][i][6:] for i in range(len(P['merker'])) if P['merker'][i].startswith('notiz:') and e.ram[e.marken['merker'] + i // 8] >> (i % 8) & 1}
        if m != set(L['notizen']): print('Lauf', L['n'], 'Gutachten anders', m ^ set(L['notizen'])); fehler += 1
        print(f"Lauf {L['n']}: {len(ist)} Texte gleich" if soll == ist else f"Lauf {L['n']}: {len(ist)} Texte")
        os._exit(fehler) if schritt >= 16 else None
    return fehler
def reichweite(kern, von, schritt):
    """An jedem Punkt des Raums und in jede Richtung: Bietet die ROM dasselbe an wie das Original? Und sind dieselben Stellen versperrt?"""
    V = json.load(open(H + '/zwischen/vorlage.json'))['orte']; e = Emu(H + '/bau/tycha.sfc', kern); neues_spiel(e); e.neu = True; weiterlesen(e, []); n = ab = 0; bei = []
    for x, z, zu, k in V['punkte'][von::schritt]:
        if zu: continue
        for d in range(4):
            e.setz('px', round(x * 256)); e.setz('pz', round(z * 256)); e.setz('dir', d); e.lauf(2); f = e.w('fund'); f = -1 if f == 0xffff else f // 24; n += 1
            if f != k[d]: ab += 1; bei.append((x, z, d, k[d], f))
    # Die ROM nähert Entfernungen nur an. An der äußersten Grenze der Reichweite darf sie deshalb in bis zu 2 von 100 Fällen anders entscheiden
    s = json.load(open(H + '/zwischen/raum.json'))['sitze'][0]; e.setz('px', round(s['x'] * 256)); e.setz('pz', round(s['z'] * 256)); e.setz('dir', s['dir']); e.setz('sitzt', 1); e.lauf(2); f = e.w('fund'); sitz = V['sitz'] == (-1 if f == 0xffff else f // 24)
    print(f'Reichweite: {n} Blicke, {ab} anders, vom Stuhl aus', 'gleich' if sitz else f'anders: {V["sitz"]} {f}', bei[:3]); return ab > n * .02 or not sitz
def laufen(kern, saat):
    """Irrt umher und prüft jeden Schritt: nie in einem Hindernis (das Raster der ROM ist auf eine sechzehntel Raumkachel genau), nie ohne Grund stehen geblieben, Tempo wie im Original."""
    rng = np.random.default_rng(saat); e = Emu(H + '/bau/tycha.sfc', kern); neues_spiel(e); e.neu = True; weiterlesen(e, []); W, D = P['raum']; r = .3
    hit = lambda x, z, g: x < r - g or z < r - g or x > W - r + g or z > D - r + g or any(a - r + g < x < a + w + r - g and b - r + g < z < b + h + r - g for a, b, w, h in P['solids']); fehl = 0; orte = set(); lahm = gesamt = 0
    for _ in range(130):
        t = [q for q in (['links', 'rechts'][rng.integers(2)] if rng.random() < .7 else None, ['oben', 'unten'][rng.integers(2)] if rng.random() < .7 else None) if q]; b = ['b'] if rng.random() < .5 else []; v = (4.4 if b else 2.7) / 60 * 256 * (.707 if len(t) == 2 else 1)
        e.lauf(2, *t, *b)
        for _ in range(int(rng.integers(5, 45))):
            if not frei_(e): e.neu = True; weiterlesen(e, []); break
            x0, z0, t0 = e.w('px'), e.w('pz'), e.w('takt'); e.lauf(1, *t, *b); x, z = e.w('px'), e.w('pz')
            if not frei_(e): continue
            gesamt += 1; lahm += e.w('takt') == t0
            orte.add((x >> 5, z >> 5)); dx, dz = x - x0, z - z0; sx = ('rechts' in t) - ('links' in t); sz = ('unten' in t) - ('oben' in t)
            if hit(x / 256, z / 256, .07): fehl += 1; print('im Hindernis', x / 256, z / 256)
            if sx and dx == 0 and not hit((x + sx * (v + 1.5)) / 256, z0 / 256, -.07): fehl += 1; print('grundlos gestoppt (quer)', x / 256, z / 256, t)
            if sz and dz == 0 and not hit(x / 256, (z + sz * (v + 1.5)) / 256, -.07): fehl += 1; print('grundlos gestoppt (Tiefe)', x / 256, z / 256, t)
            if dx and abs(abs(dx) - v) > 1.1 or dz and abs(abs(dz) - v) > 1.1: fehl += 1; print('Tempo', dx, dz, v)
            if fehl > 5: return fehl
    fehl += lahm > gesamt * .002  # Bilder, in denen das Programm beim Laufen nicht fertig wurde
    print(f'Laufen: {len(orte)} Stellen besucht, {fehl} Fehler, {lahm} von {gesamt} Bildern zu spät'); return fehl
if __name__ == '__main__':
    was, kern, a = sys.argv[1], sys.argv[2], [int(v) for v in sys.argv[3:]]
    f = {'nachspielen': nachspielen, 'reichweite': reichweite, 'laufen': laufen}[was](kern, *a); sys.stdout.flush(); os._exit(1 if f else 0)
