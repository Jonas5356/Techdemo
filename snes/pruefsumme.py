"""Trägt Größe und Prüfsumme in den Kopf der ROM ein."""
import sys
f = sys.argv[1]; d = bytearray(open(f, 'rb').read()); n = len(d); ex = n > 0x400000; k = (0x40FFC0 if ex else 0xFFC0) + 0x1C; assert n == 0x600000 if ex else n & (n - 1) == 0, n
d[k - 5] = (n // 1024 - 1).bit_length(); d[k:k + 4] = b'\xff\xff\0\0'; s = sum(d) + (sum(d[0x400000:]) if ex else 0) & 0xffff  # 6 MB: die letzten zwei zählen doppelt, sie erscheinen im Adressraum zweimal
d[k:k + 4] = (s ^ 0xffff).to_bytes(2, 'little') + s.to_bytes(2, 'little'); open(f, 'wb').write(d); print(f'{f}: {n // 1024} KB, Prüfsumme {s:04x}')
