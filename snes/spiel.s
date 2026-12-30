; Das Tal der Tycha, SNES-Fassung. Titel, Kanzlei mit dem Gespräch, Rundgang durchs ganze Tal.
; Unterprogramme beginnen und enden mit 16-Bit-Akku und 16-Bit-Indizes, Datenbank $80, Direktseite 0.
; Ein Bild lang warten heißt "jsr bild". Das erledigt auch alles, was nebenher läuft.
.p816
.smart +
.include "bau/daten.inc"

; ---------- Bildspeicher (Wortadressen) ----------
V_KACHELN = $0000            ; Ebene 1 und 2, vier Bit
V_KARTE1  = $4000            ; 64 Spalten
V_KARTE2  = $4800
V_KARTE3  = $4C00
; Der Raum liegt als Ring im Speicher: 34 Spalten zu 29 Zeilen Kacheln, Platz = (Zeile mod 29) × 34 + (Spalte mod 34).
; Beim Gehen kommt vorn eine Reihe dazu und ersetzt die hinten. Dahinter 35 Plätze für das, was Hollerer verdeckt
RS = 34
RZ = 29
K_VOR   = RS * RZ
K_LEER  = K_VOR + 35
V_TEXT    = $5000            ; Ebene 3, zwei Bit
V_OBJ     = $6000
; Hinter den Porträts: der Laternenschein. Karte 32×64, Kacheln zwei Bit, dahinter die Flamme als Figurenteil
V_LICHTKARTE = $7400
V_LICHT   = $7000            ; hier zählen die Kachelnummern los
K_LICHT   = 384
K_LEINWAND = 32              ; Kachelnummern in Ebene 3
K_SCHILD   = 340
K_HINWEIS  = 368
K_TITEL    = 340
; ---------- Arbeitsspeicher in Bank $7E ----------
LEINWAND = $2000             ; 28 Spalten zu 11 Kacheln
LEIN2    = $3400             ; Hinweis: 28 Spalten zu 5 Kacheln
KARTE    = $3E00             ; Abbild der Textebene
KBUF = $4600                 ; Kacheln neuer Reihen: drei Zeilen und eine Spalte
SBUF = KBUF + 3 * RS * 32
VBUF = SBUF + RZ * 32        ; die 35 verdeckenden Kacheln
RD_FELDER = 52               ; Länge des Raumkopfs vor den Tageszeiten
Z_LANG = 28
L_LEINWAND = 28 * 176
L_LEIN2    = 28 * 80
; ---------- Tasten ----------
T_B = $8000
T_SELECT = $2000
T_START = $1000
T_OBEN = $0800
T_UNTEN = $0400
T_LINKS = $0200
T_RECHTS = $0100
T_A = $0080
T_X = $0040
T_RICHTUNG = $0F00

.zeropage
t0: .res 2
t1: .res 2
t2: .res 2
t3: .res 2
t4: .res 2
t5: .res 2
bereit: .res 2               ; 1: Bild ist fertig vorbereitet, der Bildwechsel darf übertragen
takt: .res 2
pad: .res 2
taste: .res 2                ; neu gedrückt
hell: .res 2                 ; 0–15, $80 dunkel geschaltet
dunkel: .res 2               ; Abzug für den Titel
ebenen: .res 2
p_src: .res 2
p_bank: .res 2
p_len: .res 2
p_ziel: .res 2
p_art: .res 2                ; 0 Bildspeicher, 2 Farben
q_kopf: .res 2
q_ende: .res 2
; Text zeichnen
tx: .res 2
ty: .res 2
tptr: .res 2
schnitt: .res 2
g0: .res 1
g1: .res 1
g2: .res 1
gs: .res 1
gptr: .res 2
gziel: .res 2
gzeile: .res 2
lb: .res 2                   ; Leinwand: Adresse und Byte je Spalte
lc: .res 2
smin: .res 2                 ; veränderte Spalten
smax: .res 2
; Figur
px: .res 2
pz: .res 2
dir: .res 2
sitzt: .res 2
lauft: .res 2
anim: .res 2
ruhe: .res 2
fignr: .res 2
figalt: .res 2
fig_neu: .res 2
glb_neu: .res 2
sperre: .res 2
dx_: .res 2
dz_: .res 2
; Objekte
on: .res 2
ox_: .res 2
oy_: .res 2
oa: .res 2
; Raum: Zeiger in die ROM, je drei Byte und eins Luft
g_karte: .res 4
g_vor: .res 4
g_farben: .res 4
g_zu: .res 4
g_durch: .res 4
g_blk: .res 4
g_vblk: .res 4
g_list: .res 4
g_mask: .res 4
g_merk: .res 4                ; je Kachel die Farbtabelle
g_flach: .res 4                ; der Raum am Stück, siehe ebnen
g_leb: .res 4
g_tafel: .res 4
rest: .res 2
n1: .res 2
k_lo: .res 2
k_bank: .res 2
camx: .res 2                 ; linke obere Ecke des Bildes im Raum
camy: .res 2
scx: .res 2                  ; was der Bildwechsel einträgt
scy: .res 2
c0: .res 2                   ; geladener Ausschnitt: erste Spalte und Zeile, dazu mod 34 und mod 29
r0: .res 2
c0m: .res 2
r0m: .res 2
; beim Laden einer Reihe
zc: .res 2
zr: .res 2
zg: .res 2
zo: .res 2
zp_: .res 2
zn: .res 2
zk: .res 2
zt: .res 4
zq: .res 4
; beim Verdecken
vx: .res 2
vy: .res 2
vz: .res 2
vm: .res 2
vs: .res 2
va: .res 2
vb: .res 2
vt: .res 2
n0: .res 2                   ; nur im Bildwechsel
; Befehle
pc: .res 2
tiefe: .res 2

.bss
oam: .res 512
oamh: .res 32
oamg: .res 134                ; eins mehr, weil 16 Bit breit gelöscht wird
q_s: .res 64
q_b: .res 64
q_l: .res 64
q_z: .res 64
q_a: .res 64
merker: .res 64
reihe: .res 32
stapel: .res 32
spielt: .res 2
fund: .res 2                 ; gefundenes Ding (Versatz in "dinge"), $FFFF keins
fundwert: .res 2
lampe: .res 2
pendel: .res 2
gl_bild: .res 2              ; Globus: Bild und Schwung in 1/256
gl_v: .res 2
gl_alt: .res 2
box_an: .res 2
box_h: .res 2
box_o: .res 2
box_pal: .res 2
wer: .res 2
pt_akt: .res 2
pt_zeig: .res 2
pt_bild: .res 2
schild: .res 2
spricht: .res 2
mehr: .res 2
titel: .res 2
tafel: .res 2
hin_h: .res 2
hin_t: .res 2
schnell: .res 2
schluss: .res 2
opt_n: .res 2
opt_w: .res 2
opt_text: .res 16
opt_ziel: .res 16
opt_seen: .res 16
kartneu: .res 2
raum: .res 2                 ; Nummer × 2
zeit: .res 2                 ; 0 Morgen … 5 Nacht
rundgang: .res 2
uhr: .res 2                   ; Minuten seit Mitternacht
kt_an: .res 2                 ; die Talkarte ist zu sehen
kt_hier: .res 2
kt_sel: .res 2
kt_geht: .res 2
kt_p: .res 2
kt_u: .res 2
sitz_ix: .res 2
licht: .res 2                ; Versatz in LICHT_FARBEN, $FFFF ohne Laterne
li_an: .res 2                ; 0 aus, 1 an, 2 an und oben ein Hinweis
li_x: .res 2
li_y: .res 2
li_l: .res 2
li_r: .res 2
li_z: .res 2
menue: .res 2
rd: .res RD_FELDER
e_n: .res 2                  ; eilige Übertragungen für den nächsten Bildwechsel, alle aus Bank $7E. Bit 15 im Ziel: senkrecht
e_v: .res 32
e_s: .res 32
e_l: .res 32
w_n: .res 2                  ; einzelne Einträge der Karten
w_a: .res 160
w_d: .res 160
sp_an: .res 2                ; eine Spalte Kacheln wartet
sp_ziel: .res 2
sp_wart: .res 2
sp_ri: .res 2                ; letzte Bewegung des Bildes: 1 rechts, $FFFF links
km_n: .res 2                 ; belegte Kartenwörter und Zeilen im Zwischenspeicher
kb_n: .res 2
kmap: .res 300
v_zelle: .res 70             ; was gerade auf den 35 Plätzen liegt
v_maske: .res 70
v_neu: .res 2
v_frisch: .res 70             ; einzelne Plätze neu ausschneiden, weil sich ihre Kachel bewegt hat
v_kino: .res 2
v_frei: .res 2
v_ab: .res 2                  ; zwischen diesen Tiefen ändert sich nichts
v_bis: .res 2
on_alt: .res 2
v_px: .res 2
v_pz: .res 2
v_sitzt: .res 2
v_durch: .res 2
nmi_max: .res 2              ; letzte Bildzeile, in der noch übertragen wurde (für pruefen.py)
wartet: .res 2               ; worauf: 1 weiterlesen, 2 Antwort, 3 Nahansicht, 4 Tafel. Damit kann pruefen.py mitspielen
zuletzt: .res 2              ; Nummer des zuletzt gezeigten Textes

.code
; Manche Emulatoren suchen den Kopf der ROM auch um 512 Byte versetzt, also bei $81B0. Dort darf nichts liegen, was wie einer aussieht
mod34: .repeat 256, i
  .byte i .mod RS
.endrepeat
  .res $B0, $FF
kopf_falsch:
  .res $50, $FF
.assert kopf_falsch = $81B0, error, "Stelle verschoben"
; =====================================================================
;  Start
; =====================================================================
start2:
  rep #$38
  ldx #$1FFF
  txs
  lda #0
  tcd
  sep #$20
  lda #$80
  pha
  plb
  lda #$8F
  sta $2100
  stz $4200
  lda #1
  sta $420D                  ; schneller Zugriff auf die ROM
  ldx #$2101                 ; alle Bildregister auf null
@r: stz a:0,x
  stz a:0,x
  inx
  cpx #$2134
  bne @r
  rep #$20
  lda #0
  ldx #0
@z: sta f:$7E0000,x
  inx
  inx
  cpx #$1F00
  bne @z
  ldx #$2000
@w: sta f:$7E0000,x
  inx
  inx
  bne @w
  sep #$20
  lda #$80                   ; Bildspeicher wortweise
  sta $2115
  rep #$20
  stz $2116                  ; Bildspeicher leeren
  ldx #0
@v: stz $2118
  dex
  bne @v
  sep #$20
  lda #$09                   ; Modus 1, Textebene ganz vorn
  sta $2105
  lda #(V_KARTE1 >> 8) | 1
  sta $2107
  lda #(V_KARTE2 >> 8)
  sta $2108
  lda #(V_KARTE3 >> 8)
  sta $2109
  lda #0
  sta $210B
  lda #(V_TEXT >> 12)
  sta $210C
  lda #$63                   ; Figuren aus 16er- und 32er-Teilen
  sta $2101
  lda #$FF                   ; Ebenen um eine Zeile nach unten, dann stimmt die oberste Bildzeile
  sta $2112
  sta $2112
  lda #$03                   ; Textebene auf dem Nebenschirm nur zwischen den Grenzen von Fenster 1
  sta $2124
  lda #$04
  sta $212F
  rep #$20
  jsr grundlagen
  lda #$FFFF
  sta fund
  sta figalt
  sta gl_alt
  lda #1
  sta zeit
  lda #128
  sta on_alt
  lda start_ort
  sta px
  lda start_ort + 2
  sta pz
  jsr raum_laden
  sep #$20
  lda $4210
  lda #$81
  sta $4200
  rep #$20
  cli
  jmp titelbild

; Was immer im Bildspeicher bleibt: Rahmen, Kleinteile, Farben
.macro DMAV quelle, laenge, ziel
  lda #.loword(quelle)
  sta p_src
  lda #^(quelle)
  sta p_bank
  lda #laenge
  sta p_len
  lda #ziel
  sta p_ziel
.endmacro
.macro SOFORT quelle, laenge, ziel
  DMAV quelle, laenge, ziel
  jsr dma_vram
.endmacro
.macro REIHE_AN quelle, laenge, ziel
  DMAV quelle, laenge, ziel
  stz p_art
  jsr q_dazu
.endmacro

grundlagen:
  SOFORT RAHMEN, L_RAHMEN, V_TEXT
  SOFORT LICHT_KACHELN, L_LICHT_KACHELN, V_LICHT + K_LICHT * 8
  SOFORT LICHT_KARTE, L_LICHT_KARTE, V_LICHTKARTE
  SOFORT FLAMME, 64, V_OBJ + (30 * 16 + 12) * 16
  SOFORT FLAMME + 64, 64, V_OBJ + (31 * 16 + 12) * 16
  SOFORT AUGE, 64, V_OBJ + (30 * 16 + 14) * 16
  SOFORT AUGE + 64, 64, V_OBJ + (31 * 16 + 14) * 16
figuren_fest:                 ; was die Leute im Tal überschreiben
  ldx #0                     ; Kleinteile: sechs Zeilen zu vier Kacheln
@k: phx
  txa
  xba
  lsr                        ; ×128
  clc
  adc #.loword(KLEINTEILE)
  sta p_src
  lda #^KLEINTEILE
  sta p_bank
  lda #128
  sta p_len
  txa
  xba
  clc
  adc #V_OBJ + 12 * 16
  sta p_ziel
  jsr dma_vram
  plx
  inx
  cpx #6
  bne @k
  ldx #0                     ; der Graf: zwei Bilder zu sechs Zeilen
@g: phx
  txa
  xba
  lsr
  clc
  adc #.loword(GRAF)
  sta p_src
  lda #^GRAF
  sta p_bank
  lda #128
  sta p_len
  txa
  xba
  clc
  adc #V_OBJ + 4 * 16
  sta p_ziel
  jsr dma_vram
  lda p_src
  clc
  adc #768
  sta p_src
  lda p_ziel
  clc
  adc #64
  sta p_ziel
  jsr dma_vram
  plx
  inx
  cpx #6
  bne @g
  rts

dma_vram:
  lda p_ziel
  sta $2116
  lda #$1801
  bra dma_los
dma_farben:
  sep #$20
  lda p_ziel
  sta $2121
  rep #$20
  lda #$2200
dma_los:
  sta $4300
  lda p_src
  sta $4302
  lda p_len
  sta $4305
  sep #$20
  lda p_bank
  sta $4304
  lda #1
  sta $420B
  rep #$20
  rts

; ---------- Warteschlange für den Bildwechsel ----------
; teilt in Stücke zu 2 KB. Reihenfolge bleibt erhalten
q_dazu:
@voll:
  lda q_ende
  inc
  inc
  and #$3F
  cmp q_kopf
  bne @platz
  jsr warte
  bra @voll
@platz:
  tay
  ldx q_ende
  lda p_src
  sta q_s,x
  lda p_bank
  sta q_b,x
  lda p_ziel
  sta q_z,x
  lda p_art
  sta q_a,x
  lda p_len
  cmp #2049
  bcs @teil
  sta q_l,x
  sty q_ende
  rts
@teil:
  lda #2048
  sta q_l,x
  sty q_ende
  lda p_len
  sec
  sbc #2048
  sta p_len
  lda p_src
  clc
  adc #2048
  sta p_src
  lda p_ziel
  clc
  adc #1024
  sta p_ziel
  bra @voll

q_leer:                       ; warten, bis alles übertragen ist
  jsr bild
  lda q_kopf
  cmp q_ende
  bne q_leer
  rts

; =====================================================================
;  Bildwechsel
; =====================================================================
nmi2:
  rep #$38
  pha
  phx
  phy
  phb
  phd
  lda #0
  tcd
  sep #$20
  lda #$80
  pha
  plb
  lda $4210
  rep #$20
  jsr licht_kopf
  lda bereit
  bne :+
  jmp nmi_aus
: stz $2102                  ; Figurentabelle
  lda #$0400
  sta $4300
  lda #.loword(oam)
  sta $4302
  lda #544
  sta $4305
  sep #$20
  lda #0
  sta $4304
  lda #1
  sta $420B
  rep #$20
  jsr uebertragen            ; was zum mitlaufenden Bild gehört
  ldy #1                     ; Teile der Figuren und bewegte Kacheln
  ldx #0
  cpx l_n
  beq @lw
@l: lda l_z,x
  sta $2116
  lda l_s,x
  sta $4302
  lda l_b,x                  ; Bank und Länge
  sta $4304
  sty $420B
  inx
  inx
  cpx l_n
  bcc @l
  stz l_n
@lw:
  lda #$1801
  sta $4300
  lda fig_neu
  beq @glb
  jsr bildzeile              ; wird es zu knapp, kommt das neue Bild der Figur einen Bildwechsel später
  cmp #225
  bcc @glb
  cmp #254
  bcs @glb
  stz fig_neu
  lda fignr                  ; ×768
  asl
  adc fignr
  xba
  clc
  adc #.loword(HOLLERER)
  sta $4302
  ldy #^HOLLERER
  ldx #V_OBJ
@fz:
  stx $2116
  lda #128
  sta $4305
  sep #$20
  tya
  sta $4304
  lda #1
  sta $420B
  rep #$20
  txa
  clc
  adc #$100
  tax
  cpx #V_OBJ + $600
  bne @fz
@glb:
  lda glb_neu
  beq @queue
  stz glb_neu
  lda gl_alt                 ; Bild ×256
  xba
  clc
  adc #.loword(GLOBUS)
  sta $4302
  ldx #V_OBJ + 12 * 16
@gz:
  stx $2116
  lda #64
  sta $4305
  sep #$20
  lda #^GLOBUS
  sta $4304
  lda #1
  sta $420B
  rep #$20
  txa
  clc
  adc #$100
  tax
  cpx #V_OBJ + 12 * 16 + $400
  bne @gz
@queue:
@q: ldx q_kopf
  cpx q_ende
  beq @reg
  lda q_l,x                  ; reicht die Zeit noch? Eine Bildzeile schafft gut 160 Byte
  asl
  xba
  and #$FF
  clc
  adc #2
  sta n0
  jsr bildzeile
  cmp #225
  bcc @reg
  adc n0
  cmp #262
  bcs @reg
  lda q_a,x
  bne @farbe
  lda q_z,x
  sta $2116
  lda #$1801
  bra @los
@farbe:
  sep #$20
  lda q_z,x
  sta $2121
  rep #$20
  lda #$2200
@los:
  sta $4300
  lda q_s,x
  sta $4302
  lda q_l,x
  sta $4305
  sep #$20
  lda q_b,x
  sta $4304
  lda #1
  sta $420B
  rep #$20
  txa
  inc
  inc
  and #$3F
  sta q_kopf
  bra @q
@reg:
  jsr bildzeile
  cmp #225
  bcs :+
  adc #262                   ; schon im nächsten Bild
: cmp nmi_max
  bcc :+
  sta nmi_max
: sep #$20
  lda hell
  sta $2100
  lda scx                    ; Lage der beiden Raumebenen
  sta $210D
  lda scx + 1
  sta $210D
  lda scx
  sta $210F
  lda scx + 1
  sta $210F
  rep #$20
  lda scy                    ; eine Zeile nach unten, dann stimmt die oberste Bildzeile
  dec
  sta n0
  sep #$20
  lda n0
  sta $210E
  lda n0 + 1
  sta $210E
  lda n0
  sta $2110
  lda n0 + 1
  sta $2110
@joy:
  lda $4212
  lsr
  bcs @joy
  rep #$20
  lda $4218
  tax
  eor pad
  and $4218
  sta taste
  stx pad
  inc takt
  stz bereit
nmi_aus:
  rep #$30
  pld
  plb
  ply
  plx
  pla
  rti

bildzeile:                    ; A = Zeile, in der der Strahl gerade ist
  sep #$20
  lda $213F
  lda $2137
  lda $213D
  xba
  lda $213D
  and #1
  xba
  rep #$20
  rts

warte:                        ; nur den Bildwechsel abwarten
  inc bereit
: wai
  lda bereit
  bne :-
  rts

bild:
  jsr nebenher
  lda titel
  bmi :+
  jsr kamera
  jsr verdecken
  jsr hollerer_bild
  jsr fenster
  jsr leben
: jsr objekte
  lda kartneu
  beq :+
  stz kartneu
  jsr karte_bauen
: jsr licht_lage
  jmp warte

bilder:                       ; X Bilder warten
: phx
  jsr bild
  plx
  dex
  bne :-
  rts

; ---------- Was nebenher läuft ----------
nebenher:
  lda spielt                 ; Hinweis abräumen
  lda hin_t
  beq @idle
  dec
  sta hin_t
  bne @idle
  stz hin_h
  inc kartneu
@idle:
  inc ruhe
  lda ruhe
  cmp #100
  bcc :+
  stz ruhe
: lda titel                  ; Tafel oder Nahansicht: kein Raum zu sehen
  bmi @fertig
  lda raum                   ; Pendeluhr und Globus stehen in der Kanzlei
  bne @fertig
  lda takt                   ; Pendel: alle 15 Bilder
  sta $4204
  sep #$20
  lda #15
  sta $4206
  nop
  nop
  nop
  nop
  nop
  nop
  nop
  nop
  rep #$20
  lda $4214
  and #7
  cmp pendel
  beq @globus
  sta pendel
  jsr pendel_an
@globus:
  lda gl_v                   ; Schwung nimmt ab
  lsr
  lsr
  lsr
  lsr
  lsr
  lsr
  sta t0
  lda gl_v
  sec
  sbc t0
  sta gl_v
  clc
  adc #5
  adc gl_bild
  cmp #GLOBUS_BILDER * 256
  bcc :+
  sbc #GLOBUS_BILDER * 256
: sta gl_bild
  xba
  and #$FF
  cmp gl_alt
  beq @fertig
  sta gl_alt
  inc glb_neu
@fertig:
  rts

pendel_an:                    ; Kacheln der Uhr austauschen
  lda pendel
  ldx #PENDEL_JE * 10
  jsr mal
  tay
  lda #PENDEL_JE
  sta t1
  stz p_art
@k: lda #32
  sta p_len
  lda pendel_tab,y
  sta p_src
  lda pendel_tab + 2,y
  sta p_bank
  lda pendel_tab + 4,y
  sta p_ziel
  phy
  jsr q_dazu
  ply
  ldx w_n
  lda pendel_tab + 6,y
  sta w_a,x
  lda pendel_tab + 8,y
  sta w_d,x
  inx
  inx
  stx w_n
  tya
  clc
  adc #10
  tay
  dec t1
  bne @k
  rts

; =====================================================================
;  Figuren
; =====================================================================
; ein Teil: ox_, oy_, oa (Nummer und Merkmale), A = 0 klein, 2 groß
teil:
  ldx on
  cpx #128
  bcs @voll
  sep #$20
  sta oamg,x
  lda ox_ + 1
  and #1
  ora oamg,x
  sta oamg,x
  rep #$20
  txa
  asl
  asl
  tax
  lda oa
  sta oam + 2,x
  sep #$20
  lda ox_
  sta oam,x
  lda oy_
  sta oam + 1,x
  rep #$20
  inc on
@voll:
  rts

; 32×48: ox_, oy_, oa
figur:
  lda #2
  jsr teil
  lda oy_
  clc
  adc #32
  sta oy_
  lda oa
  clc
  adc #$40
  sta oa
  lda #0
  jsr teil
  lda ox_
  clc
  adc #16
  sta ox_
  inc oa
  inc oa
  lda #0
  jmp teil

objekte:
  stz on
  lda titel
  bpl :++
  lda kt_an
  beq :+
  jsr kt_zeichen
: jmp @rest
: ; Blase über dem, was in Reichweite ist
  lda spielt
  beq @portraet
  ldx fund
  bmi @portraet
  lda dinge + 18,x
  sec
  sbc camx
  sta ox_
  lda takt
  and #$20
  beq :+
  lda #1
: clc
  adc dinge + 20,x
  sec
  sbc camy
  sta oy_
  lda dinge + 16,x
  tax
  lda blasen_nr,x
  and #$FF
  sta oa
  lda blasen_hoch,x
  and #1
  xba
  ora oa
  ora #$3C00                 ; vorn, Palette 6
  sta oa
  lda #0
  jsr teil
@portraet:
  lda pt_zeig
  beq @leute
  jsr portraet
@leute:
  ; der Reihe nach von vorn nach hinten: Globus, Hollerer, Graf
  stz t5                     ; Hollerer schon gezeichnet?
  lda raum
  beq :++
  lda s_n
  beq :+
  jsr leute_zeigen
: jsr hollerer
  bra @schatten
:
  lda globus_ort + 4
  cmp pz
  beq @v1
  bcs @gl
@v1:
  jsr hollerer
@gl:
  lda globus_ort
  sta ox_
  lda globus_ort + 2
  sta oy_
  lda #$3E0C
  sta oa
  lda #0
  jsr teil
  lda oy_
  clc
  adc #16
  sta oy_
  lda #$3E2C
  sta oa
  lda #0
  jsr teil
  lda graf_ort + 4
  cmp pz
  beq @v2
  bcs @gr
@v2:
  jsr hollerer
@gr:
  lda graf_ort
  sta ox_
  lda graf_ort + 2
  sta oy_
  lda #$3A04
  sta oa
  lda ruhe
  cmp #50
  bcc :+
  lda #$3A08
  sta oa
: jsr figur
  jsr hollerer
@schatten:
  lda sitzt
  bne @rest
  lda px
  lsr
  lsr
  lsr
  lsr
  clc
  adc RD_OX
  sbc #15                    ; Übertrag ist gelöscht, also 16
  sec
  sbc camx
  sta ox_
  lda pz
  lsr
  lsr
  lsr
  lsr
  clc
  adc RD_OY
  sec
  sbc #9
  sec
  sbc camy
  sta oy_
  lda #$2C0E
  sta oa
  lda #0
  jsr teil
  lda ox_
  clc
  adc #16
  sta ox_
  lda #$6C0E
  sta oa
  lda #0
  jsr teil
@rest:                        ; was beim letzten Mal mehr war, aus dem Bild schieben
  lda on
  cmp on_alt
  bcs :+
  lda on_alt
: sta t0
  lda on
  sta on_alt
  tax
  asl
  asl
  tay
@w: cpx t0
  bcs @hoch
  lda #$F000
  sta oam,y
  iny
  iny
  iny
  iny
  stz oamg,x
  inx
  bra @w
@hoch:                        ; je vier Einträge in ein Byte
  stz oamg,x
  stz oamg + 2,x
  lda t0
  clc
  adc #3
  lsr
  lsr
  sta t0
  bne :+
  rts
: sep #$20
  ldx #0
  ldy #0
@h: lda oamg + 3,x
  asl
  asl
  ora oamg + 2,x
  asl
  asl
  ora oamg + 1,x
  asl
  asl
  ora oamg,x
  sta oamh,y
  inx
  inx
  inx
  inx
  iny
  cpy t0
  bne @h
  rep #$20
  rts

hollerer_bild:                ; Bild bestimmen
  lda sitzt
  beq @steht
  lda ruhe
  cmp #50
  lda dir
  rol                        ; 2 × Richtung + Atem
  clc
  adc #32
  bra @nr
@steht:
  lda lauft
  beq @atem
  lda anim
  xba
  and #7
  bra @f
@atem:
  lda ruhe
  cmp #50
  lda #3
  rol
@f: sta t0
  lda dir
  asl
  asl
  asl
  clc
  adc t0
@nr:
  clc
  adc RD_HUT
  cmp figalt
  beq :+
  sta figalt
  sta fignr
  inc fig_neu
: rts

hollerer:
  lda t5
  bne @aus
  inc t5
  lda px
  lsr
  lsr
  lsr
  lsr
  clc
  adc RD_OX
  sbc #15                    ; Übertrag ist gelöscht, also 16
  sec
  sbc camx
  sta ox_
  lda pz
  lsr
  lsr
  lsr
  lsr
  clc
  adc RD_OY
  sec
  sbc #45
  sec
  sbc camy
  sta oy_
  lda licht
  bmi :+
  jsr licht_ort
: lda #$2800
  sta oa
  jsr figur
@aus:
  rts

; 25 Teile zu 16×16, Bild 0 ruhig, 1 spricht, 2 blinzelt
portraet:
  lda takt
  sta $4204
  sep #$20
  lda #204
  sta $4206
  nop
  nop
  nop
  nop
  nop
  nop
  nop
  nop
  rep #$20
  lda $4216
  cmp #8
  bcs :+
  ldy #100
  bra @da
: ldy #0
  lda spricht
  beq @da
  lda takt
  and #8
  beq @da
  ldy #50
@da:
  lda pt_akt
  dec
  beq :+
  tya
  clc
  adc #tafel_graf - tafel_player
  tay
: lda box_o
  sec
  sbc #10
  asl
  asl
  asl
  sta oy_
  lda #5
  sta t0
@z: lda #16
  sta ox_
@s: lda tafel_player,y
  sta oa
  phy
  lda #0
  jsr teil
  ply
  iny
  iny
  lda ox_
  clc
  adc #16
  sta ox_
  cmp #96
  bne @s
  lda oy_
  clc
  adc #16
  sta oy_
  dec t0
  bne @z
  rts

; =====================================================================
;  Textebene
; =====================================================================
leinwand:                     ; große Leinwand wählen
  lda #LEINWAND
  sta lb
  lda #176
  sta lc
  rts
leeren:                       ; A: $00FF Papier, 0 durchsichtig
  pha
  jsr leinwand
  pla
  stz tx
  stz ty
  ldx #L_LEINWAND - 2
: sta f:$7E0000 + LEINWAND,x
  dex
  dex
  bpl :-
  lda #$FFFF
  sta smin
  stz smax
  DMAV $7E0000 + LEINWAND, L_LEINWAND, V_TEXT + K_LEINWAND * 8
  stz p_art
  jmp q_dazu

spalten_an:                   ; veränderte Spalten übertragen
  lda smin
  bmi @nichts
  ldx #176
  jsr mal
  pha
  clc
  adc #LEINWAND
  sta p_src
  lda #$7E
  sta p_bank
  pla
  lsr
  clc
  adc #V_TEXT + K_LEINWAND * 8
  sta p_ziel
  lda smax
  sec
  sbc smin
  inc
  ldx #176
  jsr mal
  sta p_len
  stz p_art
  lda #$FFFF
  sta smin
  stz smax
  jmp q_dazu
@nichts:
  rts

mal:                          ; A × X, je acht Bit
  sep #$20
  sta $4202
  txa
  sta $4203
  nop
  nop
  nop
  nop
  rep #$20
  lda $4216
  rts

; ein Zeichen, A = Nummer im Schriftsatz (ab 8), an tx, ty
zeichen:
  sec
  sbc #8
  clc
  adc schnitt
zeichen_roh:
  pha
  asl
  asl
  asl
  asl
  asl
  sta gptr
  lda tx
  and #7
  sep #$20
  sta gs
  rep #$20
  lda tx
  lsr
  lsr
  lsr
  pha
  cmp smin
  bcs :+
  sta smin
: inc
  inc
  cmp #28
  bcc :+
  lda #27
: cmp smax
  bcc :+
  sta smax
: pla
  ldx lc
  jsr mal
  clc
  adc lb
  adc ty
  adc ty
  sta gziel
  lda #16
  sta gzeile
@zeile:
  ldx gptr
  lda f:GLYPHEN,x
  beq @weiter
  sep #$20
  sta g1
  xba
  sta g0
  stz g2
  ldy #0
  lda gs
  beq @fertig
@schieb:
  lsr g0
  ror g1
  ror g2
  dec
  bne @schieb
@fertig:
  ldx gziel
  lda g0
  eor #$FF
  and f:$7E0000,x
  sta f:$7E0000,x
  lda g0
  ora f:$7E0001,x
  sta f:$7E0001,x
  rep #$20
  txa
  clc
  adc lc
  tax
  sep #$20
  lda g1
  beq @dritte
  eor #$FF
  and f:$7E0000,x
  sta f:$7E0000,x
  lda g1
  ora f:$7E0001,x
  sta f:$7E0001,x
@dritte:
  lda g2
  beq @ende
  rep #$20
  txa
  clc
  adc lc
  tax
  sep #$20
  lda g2
  eor #$FF
  and f:$7E0000,x
  sta f:$7E0000,x
  lda g2
  ora f:$7E0001,x
  sta f:$7E0001,x
@ende:
  rep #$20
@weiter:
  inc gptr
  inc gptr
  inc gziel
  inc gziel
  dec gzeile
  beq :+
  jmp @zeile
:
  plx
  lda f:BREITEN,x
  and #$FF
  clc
  adc tx
  sta tx
  rts

text_anfang:                  ; A = Textnummer
  asl
  tax
  lda f:TEXTORT,x
  sta tptr
  stz tx
  rts

; nächstes Zeichen. A = 0 Ende, 2 Seitenende, sonst weiter
text_schritt:
  ldx tptr
  lda f:TEXTE,x
  and #$FF
  beq @aus
  inc tptr
  cmp #8
  bcs @glyph
  cmp #2
  beq @aus
  cmp #3
  beq @rein
  stz tx
  lda ty
  clc
  adc #12
  sta ty
  lda #1
  rts
@rein:
  lda f:TEXTE + 1,x
  and #$FF
  sta tx
  inc tptr
  rts
@glyph:
  jsr zeichen
  lda #1
@aus:
  rts

text_ganz:                    ; ohne Warten
  jsr text_anfang
: jsr text_schritt
  cmp #0
  bne :-
  rts

; ---------- Hinweis am oberen Rand, A = Textnummer ----------
hinweis:
  pha
  lda #LEIN2
  sta lb
  lda #80
  sta lc
  stz ty
  stz schnitt
  ldx #L_LEIN2 - 2
  lda #$00FF
: sta f:$7E0000 + LEIN2,x
  dex
  dex
  bpl :-
  lda 1,s
  jsr text_ganz
  lda #$FFFF
  sta smin
  stz smax
  REIHE_AN $7E0000 + LEIN2, L_LEIN2, V_TEXT + K_HINWEIS * 8
  pla
  tax
  lda text_zeilen,x
  and #$FF
  tax
  lda #0
: clc
  adc #60                    ; längere Hinweise bleiben länger stehen
  dex
  bne :-
  clc
  adc #110
  sta hin_t
  lda ty
  clc
  adc #16 + 7
  lsr
  lsr
  lsr
  sta hin_h
  inc kartneu
  jmp leinwand

; ---------- die ganze Textebene aus dem Zustand aufbauen ----------
.macro SETZE                  ; A = Eintrag, X = Versatz
  sta f:$7E0000 + KARTE,x
.endmacro
karte_bauen:
  ldx #2046
  lda #0
: SETZE
  dex
  dex
  bpl :-
  lda box_an
  bne :+
  jmp @keinebox
: ; Kasten
  lda box_o
  sta t0
  lda box_h
  sta t1
  jsr kasten
  lda box_h                  ; Inhalt
  sta t1
  lda box_o
  inc
  sta t0
  lda box_pal
  xba
  asl
  asl
  ora #$2000 + K_LEINWAND
  sta t2
  lda #11
  sta t3
  jsr feld
  lda mehr
  beq :+
  lda box_o
  sec
  adc box_h
  jsr zeile_x
  lda #$2405
  sta f:$7E0000 + KARTE + 58,x
: lda pt_zeig
  beq :+
  jsr rahmen
: lda schild
  beq @keinebox
  jsr namensschild
@keinebox:
  lda titel
  and #$FF
  beq :++
  cmp #1
  bne :+
  jsr titel_feld
  bra :++
: lda #11                    ; Tafel: Schrift auf dunklem Grund. titel = Zeile × 256 | 2
  sta t3
  lda titel
  and #$7F00
  xba
  sta t0
  lda #7
  sta t1
  lda #$2C00 + K_LEINWAND
  sta t2
  jsr feld
: lda hin_h
  beq :+
  sta t1
  lda #1
  sta t0
  jsr kasten
  lda hin_h
  sta t1
  lda #2
  sta t0
  lda #5
  sta t3
  lda #$2000 + K_HINWEIS
  sta t2
  jsr feld
: REIHE_AN $7E0000 + KARTE, 2048, V_KARTE3
  rts

zeile_x:                      ; A = Zeile → X = Versatz
  xba
  lsr
  lsr
  tax
  rts

; Rahmen über die ganze Breite: Zeile t0, innen t1 Zeilen hoch
kasten:
  lda t0
  jsr zeile_x
  lda #$2402
  sta f:$7E0000 + KARTE + 2,x
  lda #$6402
  sta f:$7E0000 + KARTE + 60,x
  lda #$2403
  jsr @quer
  ldy t1
@z: txa
  clc
  adc #64
  tax
  lda #$2404
  sta f:$7E0000 + KARTE + 2,x
  lda #$6404
  sta f:$7E0000 + KARTE + 60,x
  dey
  bne @z
  txa
  clc
  adc #64
  tax
  lda #$A402
  sta f:$7E0000 + KARTE + 2,x
  lda #$E402
  sta f:$7E0000 + KARTE + 60,x
  lda #$A403
@quer:
  phx
  ldy #28
: sta f:$7E0000 + KARTE + 4,x
  inx
  inx
  dey
  bne :-
  plx
  rts

; 28 Spalten Leinwand: Zeile t0, t1 Zeilen, erster Eintrag t2, Kacheln je Spalte t3
feld:
  lda t0
  jsr zeile_x
@z: phx
  lda t2
  ldy #28
: sta f:$7E0000 + KARTE + 4,x
  clc
  adc t3
  inx
  inx
  dey
  bne :-
  plx
  txa
  clc
  adc #64
  tax
  inc t2
  dec t1
  bne @z
  rts

; Rand um das Porträt: innen Spalten 2–10, zehn Zeilen über dem Kasten
rahmen:
  lda box_o
  sec
  sbc #11
  jsr zeile_x
  lda #$2406
  sta f:$7E0000 + KARTE + 2,x
  lda #$6406
  sta f:$7E0000 + KARTE + 22,x
  phx
  ldy #9
  lda #$2407
: sta f:$7E0000 + KARTE + 4,x
  inx
  inx
  dey
  bne :-
  plx
  ldy #10
: txa
  clc
  adc #64
  tax
  lda #$2408
  sta f:$7E0000 + KARTE + 2,x
  lda #$6408
  sta f:$7E0000 + KARTE + 22,x
  dey
  bne :-
  rts

namensschild:
  lda box_o
  dec
  jsr zeile_x
  lda pt_zeig
  beq :+
  txa
  clc
  adc #20
  tax
: lda #$2800 + K_SCHILD
  sta t0
  ldy wer
  lda schild_breite,y
  and #$FF
  sta t1
  lda #2
  sta t2
@r: phx
  ldy t1
  lda t0
: sta f:$7E0000 + KARTE + 4,x
  inc
  inx
  inx
  dey
  bne :-
  plx
  txa
  clc
  adc #64
  tax
  lda t0
  clc
  adc #14
  sta t0
  dec t2
  bne @r
  rts

titel_feld:                   ; Schriftzug 30×5, darunter die Leinwand
  ldx #5 * 64 + 2
  lda #$2C00 + K_TITEL
  ldy #5
@z: phx
  phy
  ldy #30
: sta f:$7E0000 + KARTE,x
  inc
  inx
  inx
  dey
  bne :-
  ply
  plx
  pha
  txa
  clc
  adc #64
  tax
  pla
  dey
  bne @z
  lda #10
  sta t0
  lda #10
  sta t1
  lda #11
  sta t3
  lda #$2C00 + K_LEINWAND
  sta t2
  jmp feld

; =====================================================================
;  Blenden, Tafeln, Titel
; =====================================================================
blende_aus:
: jsr bild
  lda hell
  beq :+
  dec
  sta hell
  bra :-
: jsr q_leer
  rts
blende_ein:
  lda le_warm                ; Leute und Rauch erst holen, dann hell werden
  beq :+
  dec le_warm
  jsr bild
  bra blende_ein
: lda hell
  cmp #15
  beq :+
  inc
  sta hell
  jsr bild
  bra :-
: rts
schwarz:                      ; Bild abschalten, um viel auf einmal zu laden
  lda #$80
  sta hell
  jmp warte

tafel_leer:                   ; Leinwand ohne Papier
  lda #0
  jsr leeren
  jmp leinwand

; Texttafel auf Schwarz, A = Text
karte_zeigen:
  pha
  jsr tafel_leer
  lda #2 * GLYPHEN_JE
  sta schnitt
  pla
  jsr text_ganz
  jsr spalten_an
  lda #$8A02
  sta titel
  lda #$04
  sta ebenen
  stz box_an
  stz pt_zeig
  inc kartneu
  jsr q_leer
  jsr blende_ein
  lda #4
  sta wartet
  ldy #260
@w: phy
  jsr bild
  ply
  lda taste
  and #T_A | T_B | T_START
  bne @weg
  dey
  bne @w
@weg:
  stz wartet
  jsr blende_aus
  stz titel
  inc kartneu
  jsr q_leer
  lda #$17
  sta ebenen
  rts

titelbild:
  lda start_ort
  sta px
  lda start_ort + 2
  sta pz
  lda start_ort + 4
  sta dir
  stz sitzt
  lda #1
  sta titel
  lda #11
  sta dunkel
  REIHE_AN TITEL, L_TITEL, V_TEXT + K_TITEL * 8
  jsr tafel_leer
  lda #GLYPHEN_JE
  sta schnitt
  lda #TEXT_UNTER
  jsr text_ganz
  lda #2 * GLYPHEN_JE
  sta schnitt
  lda #52
  sta ty
  lda #TEXT_NEU
  jsr text_ganz
  lda #66
  sta ty
  lda #TEXT_RUND
  jsr text_ganz
  stz menue
  jsr titel_pfeil
  jsr spalten_an
  inc kartneu
  jsr q_leer
  jsr blende_ein
@wahl:
  jsr bild
  lda taste
  bit #T_OBEN | T_UNTEN | T_SELECT
  beq :+
  lda menue
  eor #1
  sta menue
  jsr titel_pfeil
  jsr spalten_an
  bra @wahl
: and #T_A | T_START
  beq @wahl
  jsr blende_aus
  stz titel
  stz dunkel
  lda menue
  beq :+
  jmp rundgang_an
:
  lda #TEXT_START
  jsr karte_zeigen
  lda #$FFFF
  sta fund
  inc kartneu
  jsr q_leer
  jsr blende_ein
  lda #TEXT_NAME
  jsr hinweis
  ldx #60
  jsr bilder
  lda #EIN_BETRETEN
  jsr lauf

  jmp spiel

titel_pfeil:                  ; Pfeil vor „Neues Spiel“ oder „Rundgang“
  ldx #350
  lda #0
: sta f:$7E0000 + LEINWAND + 5 * 176,x
  dex
  dex
  bpl :-
  jsr leinwand
  lda #42
  sta tx
  lda #52
  ldx menue
  beq :+
  lda #66
: sta ty
  lda #3 * GLYPHEN_JE
  jsr zeichen_roh
  lda #5
  sta smin
  lda #6
  sta smax
  rts

; Rundgang: überall hin, ohne Handlung. SELECT wechselt die Tageszeit, START führt zurück zum Titel
rundgang_an:
  inc rundgang
  inc kartneu
  lda #RAUM_DORF * 2
  sta raum
  lda zeit_uhr + 2
  sta uhr
  lda dorf_ort
  sta px
  lda dorf_ort + 2
  sta pz
  lda dorf_ort + 4
  sta dir
  lda #$FFFF
  sta fund
  jsr raum_auf
  lda RD_NAME
  jsr hinweis
  jmp spiel

raum_auf:                     ; bei ausgeblendetem Bild: Raum laden und zeigen
  stz hin_h
  stz hin_t
  stz sitzt
  stz lauft
  inc kartneu
  jsr schwarz
  jsr raum_laden
  stz hell
  jsr q_leer
  jmp blende_ein

; =====================================================================
;  Spielschleife
; =====================================================================
spiel:
  lda #1
  sta spielt
  jsr suchen
  jsr bild
  lda taste
  and #T_A
  beq @gehen
  ldx fund
  bmi @gehen
  jsr nimm
  bra @danach
@gehen:
  lda rundgang
  beq :+
  lda taste
  bit #T_START
  bne @titel
  bit #T_X                   ; draußen im Tal: die Karte
  beq :+
  ldx RD_PLATZ
  bmi :+
  jsr karte_auf
  bra @danach
: bit #T_SELECT
  beq :+
  jsr zeit_weiter
  bra @danach
: jsr bewegen
  jsr tuer
@danach:
  lda schluss
  beq spiel
  jsr blende_aus             ; Ende der Probe
  lda #TEXT_ENDE
  jsr karte_zeigen
  bra @neustart
@titel:
  stz spielt
  jsr blende_aus
@neustart:
  sep #$20
  stz $4200
  sei
  rep #$20
  jmp start2

zeit_weiter:
  stz spielt
  stz lauft
  lda zeit
  inc
  cmp #6
  bcc :+
  lda #0
: sta zeit
  asl
  tax
  lda zeit_uhr,x
  sta uhr
  lda sitzt
  pha
  jsr blende_aus
  jsr schwarz
  jsr raum_laden
  pla
  sta sitzt
  stz hell
  jsr q_leer
  jsr blende_ein
  lda zeit
  asl
  tax
  lda zeit_text,x
  jmp hinweis

nimm:                         ; X = Versatz in dinge
  lda dinge + 14,x
  pha
  lda dinge,x
  cmp #1
  bne @los
  ldy dinge + 22,x           ; hinsetzen
  sty sitz_ix
  lda sitze,y
  sta px
  lda sitze + 2,y
  sta pz
  lda sitze + 4,y
  sta dir
  inc sitzt
  stz lauft
@los:
  pla
  jmp lauf

tuer:
  lda lauft
  bne :+
  rts
: ldy RD_A0
@a: lda ausgaenge + 8,y
  cmp #$FFFF
  bne :+
  lda ausgaenge,y            ; Ende der Liste
  cmp #$FFFF
  bne :+
  rts
: lda px
  cmp ausgaenge,y
  bcc @weiter
  cmp ausgaenge + 2,y
  bcs @weiter
  lda pz
  cmp ausgaenge + 4,y
  bcc @weiter
  cmp ausgaenge + 6,y
  bcs @weiter
  lda ausgaenge + 14,y       ; gilt der Weg zu dieser Tageszeit?
  xba
  and #$FF
  beq @da
  sta t0
  ldx zeit
  lda bits,x
  and t0
  and #$FF
  bne @da
@weiter:
  tya
  clc
  adc #16
  tay
  bra @a
@da:
  stz lauft
  lda ausgaenge + 8,y
  cmp #$FFFD
  beq @zu
  cmp #$FFFE
  beq @handlung
  bcs @karte
  asl                        ; in einen anderen Raum
  pha
  stz spielt
  phy
  jsr blende_aus
  ply
  pla
  sta raum
  lda ausgaenge + 10,y
  sta px
  lda ausgaenge + 12,y
  cmp #$FFFF                 ; in den Gängen bleibt er auf seiner Höhe
  bne @tief
  lda pz
  cmp #358                   ; 1,4 bis 6,2
  bcs :+
  lda #358
: cmp #1587
  bcc @tief
  lda #1587
@tief:
  sta pz
  lda ausgaenge + 14,y
  bit #4                     ; ein weiter Weg
  beq :+
  pha
  phy
  lda #180
  jsr zeit_vergeht
  ply
  pla
: and #3
  sta dir
  jsr raum_auf
  lda RD_NAME
  jmp hinweis
@handlung:
  lda pz                     ; einen Schritt zurück
  sec
  sbc #90
  sta pz
  lda #EIN_TUER
  jmp lauf
@zu:                          ; abgesperrt
  lda ausgaenge + 10,y
  pha
  jsr zurueck_treten
  pla
  jmp hinweis
@karte:                       ; hinaus ins Tal
  jsr zurueck_treten
  jmp karte_auf
zurueck_treten:               ; eine halbe Raumkachel zurück, und stehen, bis die Taste losgelassen wird
  lda dir
  asl
  asl
  tax
  lda px
  clc
  adc zurueck,x
  sta px
  lda pz
  clc
  adc zurueck + 2,x
  sta pz
  inc sperre
  rts
zurueck: .word 0, .loword(-128), 0, 128, .loword(-128), 0, 128, 0

licht_weg:                    ; die Tafel braucht ihre Farben zurück
  DMAV TEXT_PALETTE, 32, 0
  lda #2
  sta p_art
  jmp q_dazu

; ---------- Laufen ----------
bewegen:
  lda pad
  and #T_RICHTUNG
  bne :+
  stz sperre
  stz lauft
  stz anim
  rts
: ldx sperre
  bne @steh
  ldx sitzt
  beq @lauf
  ldy sitz_ix
  lda sitze + 6,y            ; aufstehen, Taste erst wieder loslassen
  sta px
  lda sitze + 8,y
  sta pz
  lda sitze + 10,y
  sta dir
  stz sitzt
  inc sperre
@steh:
  stz lauft
  rts
@lauf:
  ldy #0                     ; Tempo: gehen, eilen; schräg langsamer
  lda pad
  and #T_B
  beq :+
  ldy #4
: lda pad
  and #T_LINKS | T_RECHTS
  beq :+
  lda pad
  and #T_OBEN | T_UNTEN
  beq :+
  iny
  iny
: lda tempo,y
  cpy #0
  bne :+
  pha
  lda takt
  lsr
  pla
  adc #0
: sta t0
  stz dx_
  stz dz_
  lda pad
  bit #T_RECHTS
  beq :+
  ldx t0
  stx dx_
  ldx #2
  stx dir
: bit #T_LINKS
  beq :+
  lda #0
  sec
  sbc t0
  sta dx_
  ldx #3
  stx dir
  lda pad
: bit #T_UNTEN
  beq :+
  ldx t0
  stx dz_
  stz dir
: bit #T_OBEN
  beq :+
  lda #0
  sec
  sbc t0
  sta dz_
  ldx #1
  stx dir
: lda #1
  sta lauft
  lda anim
  clc
  adc schritt,y
  cmp #6 * 256
  bcc :+
  sbc #6 * 256
: sta anim
  ; erst quer, dann in die Tiefe
  lda px
  clc
  adc dx_
  sta t1
  lda pz
  sta t2
  jsr frei
  bcs :+
  lda t1
  sta px
: lda px
  sta t1
  lda pz
  clc
  adc dz_
  sta t2
  jsr frei
  bcs :+
  lda t2
  sta pz
: rts
tempo:   .word 11, 8, 19, 13
schritt: .word 38, 38, 55, 55

; ---------- Was ist in Reichweite? Wie findCand in js/game.js ----------
suchen:
  lda #$FFFF
  sta fund
  lda #$2000                 ; nicht höher, sonst läuft der Vergleich mit Vorzeichen über
  sta fundwert
  ldx RD_D0
  cpx RD_D1
  bne @ding
  rts
@ding:
  lda dinge,x
  cmp #1
  bne :+
  lda sitzt
  beq :+
  jmp @naechst
: lda dinge + 6,x             ; Abstand zum nächsten Punkt des Rechtecks, in 1/32
  sec
  sbc px
  bpl @x
  lda dinge + 10,x
  sec
  sbc px
  bmi @x
  lda #0
@x: jsr achtel
  sta dx_
  lda dinge + 8,x
  sec
  sbc pz
  bpl @z
  lda dinge + 12,x
  sec
  sbc pz
  bmi @z
  lda #0
@z: jsr achtel
  sta dz_
  lda dx_
  bpl :+
  eor #$FFFF
  inc
: sta t0
  lda dz_
  bpl :+
  eor #$FFFF
  inc
: cmp t0
  bcs :+
  tay
  lda t0
  sty t0
: ; A größer, t0 kleiner: A − A/8 + t0/2, mindestens A
  cmp #128
  bcc :+
  jmp @naechst
: sta t1
  lsr
  lsr
  lsr
  sta t2
  lda t0
  lsr
  clc
  adc t1
  sec
  sbc t2
  cmp t1
  bcs :+
  lda t1
: sta t1                     ; t1 Abstand
  sta t2                     ; t2 bis zum Rand der Figur
  lda dinge,x
  cmp #2
  bne :+
  lda t2
  sec
  sbc #10
  bpl *+5
  lda #0
  sta t2
: lda dinge + 2,x
  ldy sitzt
  beq :+
  clc
  adc #19
: cmp t2
  bcs :+
  jmp @naechst
: ; Anteil in Blickrichtung
  lda dir
  cmp #2
  bcc @tief
  lsr                        ; 2 rechts, 3 links
  lda dx_
  bra @vz
@tief:
  lsr                        ; 0 vorn, 1 hinten
  lda dz_
@vz:
  bcc :+
  eor #$FFFF
  inc
: sta t3
  lda t2
  cmp #2
  bcs :+
  lda #26
  bra @wert
: lda t3
  bmi @naechst
  beq @naechst
  asl                        ; ×10 gegen Abstand ×3
  asl
  adc t3
  asl
  sta t4
  lda t1
  asl
  adc t1
  cmp t4
  beq :+
  bcs @naechst
: sep #$20                   ; 26 × Anteil / Abstand
  lda #26
  sta $4202
  lda t3
  sta $4203
  nop
  nop
  nop
  nop
  rep #$20
  lda $4216
  sta $4204
  sep #$20
  lda t1
  sta $4206
  nop
  nop
  nop
  nop
  nop
  nop
  nop
  nop
  rep #$20
  lda $4214
@wert:
  sta t4
  lda t2
  asl
  asl
  sec
  sbc dinge + 4,x
  sec
  sbc t4
  sta t4
  sec
  sbc fundwert
  bpl @naechst
  lda t4
  sta fundwert
  stx fund
@naechst:
  txa
  clc
  adc #24
  tax
  cpx RD_D1
  bcs :+
  jmp @ding
: rts

achtel:                       ; mit Vorzeichen durch acht, gerundet
  clc
  adc #4
  cmp #$8000
  ror
  cmp #$8000
  ror
  cmp #$8000
  ror
  rts

; =====================================================================
;  Handlung
; =====================================================================
merk_ort:                     ; A = Nummer → X = Byte, A = Bit
  pha
  and #7
  tay
  pla
  lsr
  lsr
  lsr
  tax
  lda bits,y
  and #$FF
  rts
bits: .byte 1, 2, 4, 8, 16, 32, 64, 128
merke:
  jsr merk_ort
  sep #$20
  ora merker,x
  sta merker,x
  rep #$20
  rts
gemerkt:                      ; Nullflag gelöscht, wenn gesetzt
  jsr merk_ort
  sep #$20
  and merker,x
  rep #$20
  and #$FF
  rts

hol2:
  ldx pc
  inc pc
  inc pc
  lda f:HANDLUNG,x
  rts
hol1:
  ldx pc
  inc pc
  lda f:HANDLUNG,x
  and #$FF
  rts

lauf:                         ; A = Anfang
  sta pc
  stz tiefe
  stz spielt
  stz lauft
  stz taste
befehl:
  jsr hol1
  asl
  tax
  jmp (befehle,x)
befehle:
  .word b_ende, b_sag, b_frag, b_merke, b_falsch, b_wahr, b_geh, b_ruf, b_hinweis
  .word b_ansicht, b_notiz, b_reihum, b_steht, b_lampe, b_schluss, b_globus, b_sitzt

b_ende:
  ldx tiefe
  beq @aus
  dex
  dex
  stx tiefe
  lda stapel,x
  sta pc
  bra befehl
@aus:
  stz box_an
  stz pt_zeig
  stz schild
  stz mehr
  inc kartneu
  stz taste
  rts
b_merke:
  jsr hol2
  jsr merke
  bra befehl
b_falsch:                     ; springen, wenn nicht gemerkt
  jsr hol2
  jsr gemerkt
  php
  jsr hol2
  plp
  bne befehl
  sta pc
  bra befehl
b_wahr:
  jsr hol2
  jsr gemerkt
  php
  jsr hol2
  plp
  beq befehl
  sta pc
  bra befehl
b_geh:
  jsr hol2
  sta pc
  bra befehl
b_ruf:
  jsr hol2
  ldx tiefe
  ldy pc
  sta pc
  tya
  sta stapel,x
  inx
  inx
  stx tiefe
  jmp befehl
b_steht:                      ; springen, wenn er steht
  jsr hol2
  ldx sitzt
  bne :+
  sta pc
: jmp befehl
b_sitzt:
  jsr hol2
  ldx sitzt
  beq :+
  sta pc
: jmp befehl
b_hinweis:
  jsr hol2
  jsr hinweis
  jmp befehl
b_notiz:
  jsr hol2
  pha
  jsr gemerkt
  php
  jsr hol2
  plp
  bne @schon
  sta t5
  pla
  pei (t5)
  jsr merke
  pla
  jsr hinweis
  jmp befehl
@schon:
  pla
  jmp befehl
b_reihum:                     ; Zähler + 1, dann der so vielte Sprung
  jsr hol1
  asl
  tay
  jsr hol1
  sta t0
  lda reihe,y
  inc
  cmp t0
  bcc :+
  lda #0
: sta reihe,y
  asl
  clc
  adc pc
  sta pc
  jsr hol2
  sta pc
  jmp befehl
b_lampe:
  lda lampe
  eor #1
  sta lampe
  jsr zustand
  lda #LAMPE_VON             ; das Licht geht an oder aus: nur die Zeilen, in denen sich etwas ändert, zwei je Bild
@z: pha
  jsr zeile_laden
  lda 1,s
  inc
  jsr zeile_laden
  lda #$FFFF
  sta pendel
  jsr bild
  pla
  inc
  inc
  cmp #LAMPE_BIS
  bcc @z
  jmp befehl
b_globus:
  lda #1536
  sta gl_v
  jmp befehl
b_schluss:
  inc schluss
  jmp befehl

; ---------- Sprechen ----------
; Person in A: Porträt und Namensschild bereitstellen
person:
  cmp wer
  beq @alt
  sta wer
  tax
  bne @neu
@alt:
  jmp @gleich
@neu:
  cpx #1
  bne :+
  DMAV SCHILD_1, 448, V_TEXT + K_SCHILD * 8
  bra @sch
: DMAV SCHILD_2, 448, V_TEXT + K_SCHILD * 8
@sch:
  stz p_art
  jsr q_dazu
@gleich:
  lda wer
  sta schild
  cmp pt_akt
  bne :+
  jmp @da
: tay
  bne :+
  jmp @da
: ;                   ; Erzähler: kein Porträt, geladenes bleibt liegen
  stz pt_zeig
  sty t5
  pei (t5)
  jsr bild                   ; das alte erst verschwinden lassen
  pla
  sta pt_akt
  cmp #1
  bne :+
  DMAV PORTRAETPAL_PLAYER, 96, 128
  bra @pal
: DMAV PORTRAETPAL_GRAF, 96, 128
@pal:
  lda #2
  sta p_art
  jsr q_dazu
  lda pt_akt
  cmp #1
  bne :+
  DMAV PORTRAET_PLAYER, L_PORTRAET_PLAYER, V_OBJ + $600
  bra @bild
: DMAV PORTRAET_GRAF, L_PORTRAET_GRAF, V_OBJ + $600
@bild:
  stz p_art
  jsr q_dazu
  jsr q_leer
@da:
  lda wer
  beq :+
  lda #1
: sta pt_zeig
  rts

b_sag:
  jsr hol1
  pha
  lda #$00FF
  jsr leeren
  lda #7
  sta box_h
  lda #18
  sta box_o
  stz mehr
  pla
  pha
  jsr person
  pla
  cmp #2                     ; Erzähler und Hollerer schräg und braun
  bcs :+
  lda #GLYPHEN_JE
  sta schnitt
  lda #1
  sta box_pal
  bra @an
: stz schnitt
  stz box_pal
@an:
  lda #1
  sta box_an
  sta kartneu
  jsr hol2
  sta zuletzt
  jsr text_anfang
  stz ty
  jsr q_leer
@seite:
  stz schnell
  inc spricht
@tipp:
  ldy #1
  lda schnell
  beq :+
  ldy #8
: phy
  jsr text_schritt
  ply
  cmp #0
  beq @halt
  cmp #2
  beq @halt
  dey
  bne :-
  pha
  jsr spalten_an
  jsr bild
  pla
  lda taste
  and #T_A | T_B
  beq @tipp
  inc schnell
  bra @tipp
@halt:
  pha
  jsr spalten_an
  stz spricht
  jsr bild
  lda #1
  sta mehr
  sta kartneu
  sta wartet
@warten:
  jsr bild
  lda takt
  and #$1F
  bne :+
  lda mehr
  eor #1
  sta mehr
  inc kartneu
: lda taste
  and #T_A | T_B
  beq @warten
  stz mehr
  stz wartet
  pla
  beq @fertig
  lda tptr
  pha
  lda #$00FF
  jsr leeren
  pla
  sta tptr
  inc kartneu
  jmp @seite
@fertig:
  inc kartneu
  jmp befehl

; ---------- Fragen ----------
b_frag:
  jsr hol1
  sta t5                     ; Anzahl insgesamt
  stz opt_n
@o: jsr hol2                  ; schon gestellt?
  sta t0
  jsr hol2                   ; Bedingung
  sta t1
  jsr hol2
  sta t2
  jsr hol2
  sta t3
  lda t0
  cmp #$FFFF
  beq :+
  jsr gemerkt
  bne @weg
: lda t1
  cmp #$FFFF
  beq @nehmen
  and #$7FFF
  jsr gemerkt
  beq @nicht
  bit t1
  bmi @weg
  bra @nehmen
@nicht:
  bit t1
  bpl @weg
@nehmen:
  lda opt_n
  asl
  tax
  lda t0
  sta opt_seen,x
  lda t2
  sta opt_text,x
  lda t3
  sta opt_ziel,x
  inc opt_n
@weg:
  dec t5
  bne @o
  jsr hol2                   ; wohin, wenn nichts übrig ist
  ldx opt_n
  bne :+
  sta pc
  jmp befehl
: lda #$00FF
  jsr leeren
  lda opt_n                  ; Höhe nach Anzahl
  asl
  adc opt_n
  asl
  asl
  adc #4 + 7
  lsr
  lsr
  lsr
  sta box_h
  lda #25
  sec
  sbc box_h
  sta box_o
  lda #1
  jsr person
  stz box_pal
  stz schnitt
  lda #1
  sta box_an
  sta kartneu
  stz opt_w
@t: lda opt_w                 ; Antworten schreiben, je Bild eine
  asl
  tax
  asl
  sta t0
  asl
  adc t0
  sta ty
  lda opt_text,x
  jsr text_anfang
  lda #12
  sta tx
: jsr text_schritt
  cmp #0
  bne :-
  jsr spalten_an
  jsr bild
  inc opt_w
  lda opt_w
  cmp opt_n
  bne @t
  stz opt_w
  jsr farbe_um
  jsr pfeil
  stz taste
  lda #2
  sta wartet
@wahl:
  jsr spalten_an
  jsr bild
  lda taste
  bit #T_A
  bne @ja
  bit #T_UNTEN
  bne @runter
  bit #T_OBEN
  beq @wahl
  jsr farbe_um
  lda opt_w
  bne :+
  lda opt_n
: dec
  bra @neu
@runter:
  jsr farbe_um
  lda opt_w
  inc
  cmp opt_n
  bcc @neu
  lda #0
@neu:
  sta opt_w
  jsr farbe_um
  jsr pfeil
  bra @wahl
@ja:
  stz wartet
  lda opt_w
  asl
  tax
  lda opt_ziel,x
  sta pc
  lda opt_seen,x
  cmp #$FFFF
  beq :+
  jsr merke
: jmp befehl

zeile12:                      ; opt_w × 12
  lda opt_w
  asl
  adc opt_w
  asl
  asl
  rts

farbe_um:                     ; Zeile opt_w zwischen Tinte und Rot wechseln
  jsr zeile12
  clc
  adc #3
  asl
  clc
  adc #LEINWAND
  sta t0
  ldy #28
@s: ldx t0
  lda #12
  sta t1
  sep #$20
: lda f:$7E0001,x
  eor f:$7E0000,x
  sta f:$7E0000,x
  inx
  inx
  dec t1
  bne :-
  rep #$20
  lda t0
  clc
  adc #176
  sta t0
  dey
  bne @s
  stz smin
  lda #27
  sta smax
  rts

pfeil:                        ; erste Spalte leeren, Pfeil vor die gewählte Zeile
  ldx #174
  lda #$00FF
: sta f:$7E0000 + LEINWAND,x
  dex
  dex
  bpl :-
  jsr leinwand
  jsr zeile12
  sta ty
  stz tx
  lda #3 * GLYPHEN_JE
  jsr zeichen_roh
  stz smin
  lda #27
  sta smax
  rts

; ---------- Nahansicht ----------
b_ansicht:
  jsr hol1
  pha
  stz hin_h                  ; ein Hinweis würde das Bild verdecken
  stz hin_t
  stz box_an
  stz pt_zeig
  stz schild
  inc kartneu
  jsr blende_aus
  jsr tafel_leer
  lda #GLYPHEN_JE
  sta schnitt
  lda 1,s
  asl
  tax
  lda ansicht_text,x
  jsr text_ganz
  jsr spalten_an
  lda #$9802                 ; ab Zeile 24
  sta titel
  inc kartneu
  jsr q_leer
  jsr schwarz
  stz scx
  stz scy
  pla
  bne :+
  SOFORT ANSICHT_ONUFRY, L_ANSICHT_ONUFRY, V_KACHELN
  SOFORT ANSICHTKARTE_ONUFRY, 2048, V_KARTE1
  DMAV ANSICHTPAL_ONUFRY, 224, 16
  bra @f
: SOFORT ANSICHT_KATASTER, L_ANSICHT_KATASTER, V_KACHELN
  SOFORT ANSICHTKARTE_KATASTER, 2048, V_KARTE1
  DMAV ANSICHTPAL_KATASTER, 224, 16
@f: jsr dma_farben
  lda #$05
  sta ebenen
  stz hell
  jsr blende_ein
  lda #3
  sta wartet
: jsr bild
  lda taste
  and #T_A | T_B
  beq :-
  stz wartet
  jsr blende_aus
  jsr schwarz
  jsr raum_laden
  stz titel
  inc kartneu
  stz hell
  jsr q_leer
  jsr blende_ein
  jmp befehl

; =====================================================================
.include "raum.s"
.include "leute.s"
.include "karte.s"
.include "bau/tabellen.inc"

.segment "STUMPF"             ; Bank 0: gleich weiter nach Bank $80, dort liest der Prozessor schnell und dort liegt das Programm
kalt:
  sei
  clc
  xce
  jml f:$800000 + .loword(start2)
wechsel:
  jml f:$800000 + .loword(nmi2)
unterbr:
  jml f:$800000 + .loword(irq)

.segment "KOPF"
  .byte "00", "TYCH"         ; Hersteller, Spiel
  .res 10, 0
  .byte "DAS TAL DER TYCHA    "
  .byte $31 | EXHIROM << 2   ; HiROM oder ExHiROM, schnell
  .byte $00                  ; nur ROM
  .byte $08                  ; Größe, trägt pruefsumme.py ein
  .byte $00
  .byte $01                  ; NTSC
  .byte $33
  .byte $00
  .word $FFFF, $0000         ; Prüfsumme

.segment "VEKTOR"
  .word 0, 0, unterbr, unterbr, unterbr, wechsel, 0, unterbr
  .word 0, 0, unterbr, 0, unterbr, unterbr, kalt, unterbr

.include "bau/baenke.inc"
