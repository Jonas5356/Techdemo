"""Trägt Größe und Prüfsumme in den Kopf der ROM ein."""
import sys
f = sys.argv[1]; d = bytearray(open(f, 'rb').read()); k = 0xFFC0 + 0x1C; assert len(d) & (len(d) - 1) == 0, len(d)
d[0xFFD7] = (len(d) // 1024).bit_length() - 1; d[k:k + 4] = b'\xff\xff\0\0'; s = sum(d) & 0xffff; d[k:k + 4] = (s ^ 0xffff).to_bytes(2, 'little') + s.to_bytes(2, 'little'); open(f, 'wb').write(d); print(f'{f}: {len(d) // 1024} KB, Prüfsumme {s:04x}')
