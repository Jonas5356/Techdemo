// Packt Daten so, dass die Konsole sie schnell auspacken kann (auspacken in packen.s). Sucht die kürzeste Zerlegung.
// Ein Steuerbyte:  00LLLLLL  L+1 Byte folgen roh
//                  010LLLLL  Wiederholung, Abstand−1 im nächsten Byte, Länge L+2
//                  011LLLLL  Wiederholung, Abstand−1 in den nächsten zwei Byte, Länge L+3
//                  1LLLAAAA  Wiederholung, Abstand A+1, Länge L+2
// LLLLL = 31: ein weiteres Byte E, Länge 33+E oder 34+E. E = 255: die Länge steht in den zwei Byte danach
#include <stdlib.h>
#include <string.h>
typedef unsigned char u8;
#define LANG 60000
static int mehr(int l, int g) { return l < g + 31 ? 0 : l < g + 31 + 255 ? 1 : 3; }
int packe(const u8 *d, int n, u8 *aus) {
  int *c = malloc((n + 1) * 4), *wl = malloc((n + 1) * 4), *wa = malloc((n + 1) * 4), *kopf = malloc(65536 * 4), *vor = malloc((n + 1) * 4);
  int *l0 = calloc(n + 1, 4), *a0 = calloc(n + 1, 4), *l1 = calloc(n + 1, 4), *a1 = calloc(n + 1, 4), *l2 = calloc(n + 1, 4), *a2 = calloc(n + 1, 4);
  memset(kopf, -1, 65536 * 4);
  for (int i = 0; i + 1 < n; i++) {
    int h = d[i] | d[i + 1] << 8, p = kopf[h], k = 0;
    while (p >= 0 && k++ < 600) {
      int o = i - p, l = 2; while (i + l < n && l < LANG && d[p + l] == d[i + l]) l++;
      if (o <= 16 && l > l0[i]) l0[i] = l, a0[i] = o;
      if (o <= 256 && l > l1[i]) l1[i] = l, a1[i] = o;
      if (l > l2[i]) l2[i] = l, a2[i] = o;
      if (l >= 2000) break;
      p = vor[p];
    }
    vor[i] = kopf[h]; kopf[h] = i;
  }
  c[n] = 0;
  for (int i = n - 1; i >= 0; i--) {
    int b = 1 << 30, bl = 0, ba = 0, q;
    for (int l = 1; l <= 64 && i + l <= n; l++) if ((q = 1 + l + c[i + l]) < b) b = q, bl = l, ba = 0;
    for (int l = 2; l <= l0[i] && l <= 9; l++) if ((q = 1 + c[i + l]) <= b) b = q, bl = l, ba = a0[i];
    int g = l1[i] < 700 ? l1[i] : 700; for (int l = 2; l <= g; l++) if ((q = 2 + mehr(l, 2) + c[i + l]) < b) b = q, bl = l, ba = a1[i];
    if (l1[i] > 700 && (q = 5 + c[i + l1[i]]) < b) b = q, bl = l1[i], ba = a1[i];
    g = l2[i] < 700 ? l2[i] : 700; for (int l = 3; l <= g; l++) if ((q = 3 + mehr(l, 3) + c[i + l]) < b) b = q, bl = l, ba = a2[i];
    if (l2[i] > 700 && (q = 6 + c[i + l2[i]]) < b) b = q, bl = l2[i], ba = a2[i];
    c[i] = b; wl[i] = bl; wa[i] = ba;
  }
  int m = 0;
  for (int i = 0; i < n; i += wl[i]) {
    int l = wl[i], a = wa[i];
    if (!a) { aus[m++] = l - 1; memcpy(aus + m, d + i, l); m += l; }
    else if (a <= 16 && l <= 9) aus[m++] = 128 | (l - 2) << 4 | (a - 1);
    else { int g = a <= 256 ? 2 : 3, x = l - g; aus[m++] = (g == 2 ? 64 : 96) | (x < 31 ? x : 31); aus[m++] = a - 1; if (g == 3) aus[m++] = a - 1 >> 8;
      if (x >= 31) { x -= 31; if (x < 255) aus[m++] = x; else { aus[m++] = 255; aus[m++] = l; aus[m++] = l >> 8; } } }
  }
  free(c); free(wl); free(wa); free(kopf); free(vor); free(l0); free(a0); free(l1); free(a1); free(l2); free(a2); return m;
}
int entpacke(const u8 *q, int m, u8 *z) {
  int n = 0; const u8 *e = q + m;
  while (q < e) {
    int t = *q++, l, a;
    if (t < 64) { l = t + 1; memcpy(z + n, q, l); q += l; n += l; continue; }
    if (t & 128) l = (t >> 4 & 7) + 2, a = (t & 15) + 1;
    else { int g = t & 32 ? 3 : 2; l = (t & 31) + g; a = *q++ + 1; if (g == 3) a += *q++ << 8; if ((t & 31) == 31) { int x = *q++; if (x == 255) l = q[0] | q[1] << 8, q += 2; else l += x; } }
    for (int i = 0; i < l; i++, n++) z[n] = z[n - a];
  }
  return n;
}
