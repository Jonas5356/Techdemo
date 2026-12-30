; Leute, Rauch, Bewegungen an Ort und Stelle, flackerndes Licht. Gehört zu spiel.s
; Die Daten eines Raums rechnet leute_rechnen.py. Vorn steht je Tageszeit, wo ihr Kopf liegt, darin Zahl und Ort der Listen, alles vom Anfang des Blocks gezählt.
; Figuren bestehen aus Teilen zu 16×16. Jede hat eigene feste Plätze im Figurenspeicher. Ein neues Bild wird erst gezeigt, wenn alle seine Teile im selben Bildwechsel übertragen werden.
; Hinter etwas zu stehen heißt: Davor liegt ein Umriss aus Figurenteilen, der die Figur löscht und selbst hinter dem Raum liegt.

LEUTE_MAX = 16
KINO_MAX = 32
LISTE_MAX = 60               ; Einträge der Teileliste
PLAETZE = 108
MUSS_WEG = 154               ; so nah kommt man sich nicht, 0,6 Raumkacheln
KOPF_LANG = 24
MENSCH_LANG = 38
S_MENSCH = 0                 ; Art in der Reihenfolge von vorn nach hinten
S_RAUCH = $100
S_HOLLERER = $300

.bss
; Kopf der Tageszeit
UMRISSE_MAX = 32
FAHNEN_MAX = 32
u_x: .res UMRISSE_MAX * 2     ; Umrisse und Rauchfahnen, damit es schnell geht
u_y: .res UMRISSE_MAX * 2
u_key: .res UMRISSE_MAX * 2
u_platz: .res UMRISSE_MAX * 2
u_teil: .res UMRISSE_MAX * 2
f_x: .res FAHNEN_MAX * 2
f_y: .res FAHNEN_MAX * 2
f_key: .res FAHNEN_MAX * 2
f_bogen: .res FAHNEN_MAX * 2
b_tafel: .res 16
b_bild: .res 16
b_platz: .res 16
b_zeit: .res 16
d_n: .res 2                   ; wer von den Leuten im Bild ist, dicht hintereinander
d_x: .res LEUTE_MAX * 2
d_y: .res LEUTE_MAX * 2
d_key: .res LEUTE_MAX * 2
v_vx: .res 2                  ; Ecke des Bereichs hinter Hollerer, in Kacheln
v_vy: .res 2
kf_kino: .res 2
kf_kinol: .res 2
kf_leute: .res 2
kf_leutel: .res 2
kf_um: .res 2
kf_uml: .res 2
kf_bogen: .res 2
kf_bogenl: .res 2
kf_fahne: .res 2
kf_fahnel: .res 2
kf_flacker: .res 2
kf_rauch: .res 2
; je Mensch, Reihenfolge wie in den Daten
m_x: .res LEUTE_MAX * 2
m_z: .res LEUTE_MAX * 2
m_key: .res LEUTE_MAX * 2
m_dir0: .res LEUTE_MAX * 2
m_hub: .res LEUTE_MAX * 2
m_blick: .res LEUTE_MAX * 2
m_gruppe: .res LEUTE_MAX * 2
m_art: .res LEUTE_MAX * 2     ; 1 geht, 2 lässt sich nicht aufhalten, 4 sitzt, 8 arbeitet spiegelverkehrt, 16 ohne Schatten
m_zeig: .res LEUTE_MAX * 2    ; Tafel: je Bild die Teileliste
m_farbe: .res LEUTE_MAX * 2
m_weg: .res LEUTE_MAX * 2
m_wegn: .res LEUTE_MAX * 2
m_folge: .res LEUTE_MAX * 2
m_folgen: .res LEUTE_MAX * 2
m_takt: .res LEUTE_MAX * 2
m_schritt: .res LEUTE_MAX * 2
m_platz: .res LEUTE_MAX * 2
m_wegi: .res LEUTE_MAX * 2
m_mit: .res LEUTE_MAX * 2     ; Arbeit im Takt mit Sägegrube oder Kessel
; was sich ändert
m_lauf:
m_xl: .res LEUTE_MAX * 2
m_zl: .res LEUTE_MAX * 2
m_sxl: .res LEUTE_MAX * 2
m_sxh: .res LEUTE_MAX * 2
m_szl: .res LEUTE_MAX * 2
m_szh: .res LEUTE_MAX * 2
m_rest: .res LEUTE_MAX * 2
m_pause: .res LEUTE_MAX * 2
m_schau: .res LEUTE_MAX * 2
m_zeit: .res LEUTE_MAX * 2
m_anim: .res LEUTE_MAX * 2
m_dir: .res LEUTE_MAX * 2
m_bild: .res LEUTE_MAX * 2    ; gewünscht
m_sp: .res LEUTE_MAX * 2
m_zeigt: .res LEUTE_MAX * 2   ; liegt im Figurenspeicher
m_zsp: .res LEUTE_MAX * 2
m_pal: .res LEUTE_MAX * 2
m_sx: .res LEUTE_MAX * 2
m_sy: .res LEUTE_MAX * 2
m_da: .res LEUTE_MAX * 2      ; im Bild
m_nah: .res LEUTE_MAX * 2     ; Abstand zu Hollerer
m_ende:
; Rauch: je Bogen gewünschtes und gezeigtes Bild
b_zeigt: .res 16
b_da: .res 16
; Bewegungen
k_takt: .res KINO_MAX * 2
k_n: .res KINO_MAX * 2
k_tab: .res KINO_MAX * 2
k_mit: .res KINO_MAX * 2
k_zeit: .res KINO_MAX * 2
k_frei: .res 2               ; so viele Kacheln haben in diesem Bild noch Zeit
k_rueck: .res 2              ; so viele Bilder seit dem letzten Mal
k_schritt: .res KINO_MAX * 2
k_p: .res KINO_MAX * 2
k_r: .res KINO_MAX * 2
k_von: .res 2
; Farbtabellen der Figuren
p_wer: .res 16
p_zeit: .res 16
z_inhalt: .res PLAETZE * 2    ; Nummer des Teils auf jedem Platz
; Teileliste für den Bildwechsel
l_n: .res 2
l_z: .res LISTE_MAX * 2
l_s: .res LISTE_MAX * 2
l_b: .res LISTE_MAX * 2
; von vorn nach hinten
s_n: .res 2
s_key: .res 128
s_was: .res 128
w_was: .res UMRISSE_MAX * 2   ; die Umrisse in diesem Bild, von vorn nach hinten
w_um: .res 2
w_i: .res 2
gr_an: .res 2
le_von: .res 2
fl_zeit: .res 2
fl_stufe: .res 2
rnd: .res 2
le_warm: .res 2              ; so viele dunkle Bilder nach dem Laden
le_spaet: .res 2             ; zum Prüfen: so oft musste ein Bild warten

.code
; ---------- Raum: Kacheln ausbreiten ----------
ebnen:                       ; Raster und Blöcke → je Kachel ihre Nummer, am Stück in Bank $7F
  stz g_flach
  lda #$7F
  sta g_flach + 2
  ldx #0
  stz zr                     ; Rasterzeile mal Byte je Zeile
  stz va                     ; Kachelzeile
@zeile:
  lda va
  and #3
  asl
  asl
  asl
  sta zo
  lda RD_CW
  lsr
  lsr
  sta zc
  ldy zr
@block:
  lda [g_karte],y
  iny
  iny
  phy
  clc
  adc zo
  tay
  lda [g_blk],y
  sta f:$7F0000,x
  iny
  iny
  lda [g_blk],y
  sta f:$7F0002,x
  iny
  iny
  lda [g_blk],y
  sta f:$7F0004,x
  iny
  iny
  lda [g_blk],y
  sta f:$7F0006,x
  txa
  clc
  adc #8
  tax
  ply
  dec zc
  bne @block
  inc va
  lda va
  and #3
  bne :+
  sty zr
: lda va
  cmp RD_CH
  bne @zeile
  rts

flach:                       ; A = Zeile → Anfang der Zeile in Bank $7F
  ldx RD_CW
  jsr mal
  asl
  rts

; ---------- Laden, bei dunklem Bild ----------
leben_laden:
  ldx #kf_kino               ; alles auf null
: stz a:0,x
  inx
  inx
  cpx #le_von
  bcc :-
  stz pt_akt                 ; die Plätze der Porträts werden mitbenutzt
  lda #$FFFF
  ldx #PLAETZE * 2 - 2
: sta z_inhalt,x
  dex
  dex
  bpl :-
  ldx #14
: sta p_wer,x
  dex
  dex
  bpl :-
  sta gl_alt
  lda raum
  bne :+
  jmp figuren_fest           ; Kanzlei: Graf und Kleinteile liegen immer da
: SOFORT SCHATTEN, 64, V_OBJ + 12 * 16
  SOFORT SCHATTEN + 64, 64, V_OBJ + 28 * 16
  lda licht
  bmi :+                     ; der Schein liegt, wo sonst Leute liegen
  SOFORT LICHT_KACHELN, L_LICHT_KACHELN, V_LICHT + K_LICHT * 8
  SOFORT LICHT_KARTE, L_LICHT_KARTE, V_LICHTKARTE
:
  lda RD_LEB
  sta g_leb
  lda RD_LEB + 2
  sta g_leb + 2
  bne :+
  rts
: lda #.loword(LEUTETAFEL)
  sta g_tafel
  lda #^LEUTETAFEL
  sta g_tafel + 2
  lda zeit
  asl
  tay
  lda [g_leb],y
  tay
  ldx #0
: lda [g_leb],y
  sta kf_kino,x
  iny
  iny
  inx
  inx
  cpx #KOPF_LANG
  bne :-
  asl kf_kino                ; Zahlen doppelt, dann passen sie zum Index
  asl kf_leute
  asl kf_bogen
  asl kf_um
  asl kf_fahne
  lda kf_leute
  ora kf_fahne
  beq :+
  lda #6
: sta le_warm
  ; Farben des Rauchs hinter den Zeichen
  lda kf_rauch
  clc
  adc g_leb
  sta p_src
  lda g_leb + 2
  sta p_bank
  lda #8
  sta p_len
  lda #128 + 6 * 16 + 5
  sta p_ziel
  jsr dma_farben
  ; Leute: je Mensch die Felder verteilen
  ldx #0
  ldy kf_leutel
@m: cpx kf_leute
  beq @kino
  phx
  lda #MENSCH_LANG / 2
  sta t0
: lda [g_leb],y
  sta m_x,x
  iny
  iny
  txa
  clc
  adc #LEUTE_MAX * 2
  tax
  dec t0
  bne :-
  plx
  lda m_dir0,x
  sta m_dir,x
  txa                        ; nicht alle auf einmal losgehen lassen
  asl
  asl
  asl
  asl
  adc #30
  sta m_pause,x
  lda m_wegi,x               ; erster Wegpunkt
  pha
  asl
  asl
  asl
  adc 1,s
  asl
  sta 1,s
  pla
  sta m_wegi,x
  inx
  inx
  bra @m
@kino:
  ldx #0
  ldy kf_kinol
@k: cpx kf_kino
  beq @aus
  lda [g_leb],y
  sta k_takt,x
  iny
  iny
  lda [g_leb],y
  asl
  sta k_n,x
  iny
  iny
  lda [g_leb],y
  sta k_tab,x
  iny
  iny
  lda [g_leb],y
  sta k_mit,x
  iny
  iny
  txa
  xba
  lsr
  sta k_zeit,x
  inx
  inx
  bra @k
@aus:
  ldx #0                     ; Umrisse, Fahnen, Bögen
  ldy kf_uml
@u: cpx kf_um
  beq @f0
  lda [g_leb],y
  sta u_x,x
  iny
  iny
  lda [g_leb],y
  sta u_y,x
  iny
  iny
  lda [g_leb],y
  sta u_key,x
  iny
  iny
  lda [g_leb],y
  sta u_platz,x
  iny
  iny
  lda [g_leb],y
  sta u_teil,x
  iny
  iny
  inx
  inx
  bra @u
@f0:
  ldx #0
  ldy kf_fahnel
@f: cpx kf_fahne
  beq @b0
  lda [g_leb],y
  sta f_x,x
  iny
  iny
  lda [g_leb],y
  sta f_y,x
  iny
  iny
  lda [g_leb],y
  sta f_key,x
  iny
  iny
  lda [g_leb],y
  sta f_bogen,x
  iny
  iny
  inx
  inx
  bra @f
@b0:
  ldx #0
  ldy kf_bogenl
@b: cpx kf_bogen
  beq :+
  lda [g_leb],y
  sta b_tafel,x
  iny
  iny
  lda [g_leb],y
  sta b_bild,x
  iny
  iny
  lda [g_leb],y
  sta b_platz,x
  iny
  iny
  txa                        ; nicht alle im selben Augenblick weiter
  asl
  sta b_zeit,x
  inx
  inx
  bra @b
: rts

; ---------- Je Bild ----------
rest_rechnen:                ; was dieser Bildwechsel noch schafft, in Achteln einer Bildzeile
  lda #184
  sta rest
  ldx e_n
  beq @w
@e: lda e_l - 2,x
  lsr
  lsr
  lsr
  lsr
  sta va
  lsr
  lsr
  sta vb                     ; ×5/64 + 4 ist etwas mehr als gemessen
  lda va
  lsr
  clc
  adc vb
  lsr
  adc #3
  sta va
  lda rest
  sec
  sbc va
  sta rest
  dex
  dex
  bne @e
@w: lda w_n
  lsr
  sta va
  lda rest
  sec
  sbc va
  ldx sp_an
  beq :+
  sec
  sbc #92
: ldx fig_neu
  beq :+
  sec
  sbc #46
: bpl :+
  lda #0
: sta rest
  rts

leben:                       ; nach Kamera, Verdecken und Nachladen
  lda g_leb + 2
  beq @aus
  lda raum
  beq @aus
  jsr rest_rechnen
  jsr leute_gehen
  jsr leute_bilder
  jsr rauch_bilder
  jsr umrisse
  inc k_rueck
  jsr bildzeile              ; wird es knapp, warten die Bewegungen an Ort und Stelle ein Bild
  sec
  sbc #225
  bcs :+
  adc #262
: cmp #140
  bcs :+
  eor #$FFFF                 ; eine Kachel braucht vier bis fünf Zeilen, danach ist noch zu zeichnen
  adc #177
  lsr
  lsr
  sta k_frei
  jsr kino
: jmp flackern
@aus:
  stz s_n
  stz w_um
  rts

zufall:
  lda rnd
  asl
  asl
  clc
  adc rnd
  adc #$3619
  sta rnd
  xba
  rts

abstand:                     ; va, vb mit Vorzeichen → A ungefähr die Länge
  lda va
  bpl :+
  eor #$FFFF
  inc
  sta va
: lda vb
  bpl :+
  eor #$FFFF
  inc
  sta vb
: cmp va
  bcc :+                     ; vb kleiner
  pha
  lda va
  sta vb
  pla
  sta va
: lda vb                     ; groß + 3/8 klein
  lsr
  lsr
  sta vt
  lsr
  clc
  adc vt
  adc va
  bpl :+
  lda #$7FFF
: rts

; Wohin gehen, wen ansehen, was arbeiten? Am Ende steht in m_bild die Teileliste
leute_gehen:
  stz gr_an
  ldx #0
@nah:
  cpx kf_leute
  beq @los
  lda #$7FFF
  sta m_nah,x
  lda px
  sec
  sbc m_x,x
  sta va
  clc
  adc #1200
  cmp #2400
  bcs @fern
  lda pz
  sec
  sbc m_z,x
  sta vb
  clc
  adc #1200
  cmp #2400
  bcs @fern
  jsr abstand
  sta m_nah,x
  cmp m_blick,x
  bcs :+
  lda #72
  sta m_schau,x
  lda m_gruppe,x
  beq :+
  sta gr_an
:
@fern:
  inx
  inx
  bra @nah
@los:
  ldx #0
@mensch:
  cpx kf_leute
  bne :+
  rts
: lda gr_an
  beq :+
  cmp m_gruppe,x
  bne :+
  lda #72
  sta m_schau,x
: lda m_schau,x
  beq @tut
  dec m_schau,x
  bne @schaut
  lda m_dir0,x               ; wieder wie vorher
  sta m_dir,x
  bra @steht
@schaut:                     ; zu Hollerer wenden
  lda px
  sec
  sbc m_x,x
  sta va
  sta t3
  lda pz
  sec
  sbc m_z,x
  sta vb
  sta t4
  jsr abstand                ; danach: va größer, vb kleiner
  lda t3
  bpl :+
  eor #$FFFF
  inc
: cmp va
  bne @tief
  cmp vb
  beq @tief
  lda #2
  ldy t3
  bpl @dr
  inc
  bra @dr
@tief:
  lda #0
  ldy t4
  bpl @dr
  inc
@dr:
  sta m_dir,x
@steht:                      ; zwei Bilder zum Atmen
  txa
  xba
  lsr
  lsr
  lsr
  adc takt
  and #63
  cmp #32
  lda #3
  rol
  jmp @gerade
@tut:
  lda m_folgen,x
  beq :+
  jmp @arbeit
: lda m_art,x
  lsr
  bcc @steht
  ; unterwegs
  lda m_pause,x
  beq :+
  dec m_pause,x
  bra @steht
: lda m_rest,x
  bne @schritt
  jsr abschnitt
  lda m_rest,x
  bne @schritt
  jmp @ziel
@schritt:
  lda m_xl,x
  clc
  adc m_sxl,x
  sta t1
  lda m_x,x
  adc m_sxh,x
  sta t3
  lda m_zl,x
  clc
  adc m_szl,x
  sta t2
  lda m_z,x
  adc m_szh,x
  sta t4
  lda m_art,x
  and #2
  bne @frei
  lda px                     ; steht Hollerer im Weg?
  sec
  sbc t3
  sta va
  lda pz
  sec
  sbc t4
  sta vb
  jsr abstand
  cmp #MUSS_WEG
  bcs @frei
  cmp m_nah,x
  bcs @frei
  lda #36
  sta m_pause,x
  jmp @steht
@frei:
  lda t1
  sta m_xl,x
  lda t2
  sta m_zl,x
  lda t3
  sta m_x,x
  lda t4
  sta m_z,x
  lda m_anim,x
  clc
  adc #34
  cmp #6 * 256
  bcc :+
  sbc #6 * 256
: sta m_anim,x
  dec m_rest,x
  bne @geht
@ziel:                       ; genau auf den Punkt, dann eine Weile bleiben
  lda m_wegi,x
  clc
  adc m_weg,x
  adc #12
  tay
  lda [g_leb],y
  cmp #$FFFF
  bne :+
  jsr zufall
  and #$FF
  adc #120
: sta m_pause,x
  iny
  iny
  lda [g_leb],y
  sta m_x,x
  iny
  iny
  lda [g_leb],y
  sta m_z,x
  stz m_xl,x
  stz m_zl,x
  stz m_rest,x
  lda m_wegn,x               ; nächster Abschnitt
  asl
  asl
  asl
  adc m_wegn,x
  asl
  sta va
  lda m_wegi,x
  clc
  adc #18
  cmp va
  bcc :+
  lda #0
: sta m_wegi,x
@geht:
  lda m_anim,x
  xba
  and #7
@gerade:                     ; A Bild der Richtung m_dir
  sta va
  lda m_dir,x
  cmp #3
  bne :+
  lda #1
  sta m_sp,x
  lda #2
  bra :++
: stz m_sp,x
: asl
  asl
  asl
  clc
  adc va
  bra @bild
@arbeit:
  lda m_mit,x
  beq @allein
  jsr mit_takt
  bra @dreh
@allein:
  lda m_zeit,x
  clc
  adc #256
  cmp m_takt,x
  bcc :++
  sbc m_takt,x
  pha
  lda m_schritt,x
  inc
  cmp m_folgen,x
  bcc :+
  lda #0
: sta m_schritt,x
  pla
: sta m_zeit,x
@dreh:
  stz m_sp,x
  lda m_art,x
  and #8
  beq :+
  inc m_sp,x
: lda m_schritt,x
  clc
  adc m_folge,x
  tay
  lda [g_leb],y
  and #$FF
@bild:
  asl
  adc m_zeig,x
  tay
  lda [g_tafel],y
  sta m_bild,x
  inx
  inx
  jmp @mensch

abschnitt:                   ; nächstes Wegstück laden
  lda m_wegi,x
  clc
  adc m_weg,x
  tay
  lda [g_leb],y
  sta m_rest,x
  iny
  iny
  lda [g_leb],y
  sta m_sxl,x
  iny
  iny
  lda [g_leb],y
  sta m_sxh,x
  iny
  iny
  lda [g_leb],y
  sta m_szl,x
  iny
  iny
  lda [g_leb],y
  sta m_szh,x
  iny
  iny
  lda m_rest,x
  beq :+
  lda [g_leb],y
  sta m_dir,x
  sta m_dir0,x
: rts

mit_takt:                    ; der Säger bewegt sich mit dem Sägeblatt, das zum Bild des Raums gehört
  sta va
  ldy #0
@g: cpy kf_kino
  beq @aus
  lda k_mit,y
  cmp va
  bne :+
  lda k_schritt,y
  lsr
  sta m_schritt,x
  rts
: iny
  iny
  bra @g
@aus:
  rts

; ---------- Wer ist zu sehen, und welche Teile fehlen noch? ----------
ENTLANG_X = 40
leute_bilder:
  stz s_n
  stz w_um
  stz d_n
  lda vz
  sta va
  lda #S_HOLLERER
  jsr einreihen
  lda kf_leute
  bne :+
  rts
: ldx #0                     ; Lage im Bild
@o: lda m_x,x
  lsr
  lsr
  lsr
  lsr
  clc
  adc RD_OX
  sec
  sbc camx
  sta m_sx,x
  clc
  adc #ENTLANG_X
  cmp #256 + 2 * ENTLANG_X
  bcs @fern
  lda m_z,x
  lsr
  lsr
  lsr
  lsr
  clc
  adc RD_OY
  sec
  sbc camy
  sec
  sbc m_hub,x
  sta m_sy,x
  clc
  adc #8
  cmp #224 + 72
  bcs @fern
  lda #1
  bra :+
@fern:
  lda #0
: sta m_da,x
  inx
  inx
  cpx kf_leute
  bne @o
  ldx le_von                 ; jedes Mal bei einem anderen anfangen, dann kommt jeder dran
  inx
  inx
  cpx kf_leute
  bcc :+
  ldx #0
: stx le_von
@m: lda m_da,x
  beq @naechst
  jsr farbtabelle
  bcs @nicht
  lda m_bild,x
  cmp m_zeigt,x
  beq @da
  tay
  lda m_platz,x
  sta vm
  phx
  jsr holen
  plx
  bcs @spaet
  lda m_bild,x
  sta m_zeigt,x
@da: ; dasselbe Bild kann gespiegelt sein
  lda m_sp,x
  sta m_zsp,x
@zeig:
  lda m_z,x
  clc
  adc m_key,x
  sta va
  ldy d_n
  sta d_key,y
  lda m_sx,x
  sta d_x,y
  lda m_sy,x
  sta d_y,y
  iny
  iny
  sty d_n
  txa
  phx
  jsr einreihen
  plx
  bra @naechst
@spaet:
  inc le_spaet
  lda m_zeigt,x              ; das alte bleibt noch stehen
  bne @zeig
@nicht:
  stz m_da,x
@naechst:
  inx
  inx
  cpx kf_leute
  bcc :+
  ldx #0
: cpx le_von
  bne @m
  rts

farbtabelle:                 ; Übertrag gesetzt: Die Farben sind noch nicht da
  ldy m_pal,x
  lda p_wer,y
  cmp m_farbe,x
  beq @hat
  ldy #0                     ; hat sie schon jemand?
@s: lda p_reihe,y
  and #$FF
  phy
  tay
  lda p_wer,y
  cmp m_farbe,x
  beq @hat2
  ply
  iny
  cpy #6
  bne @s
  ldy #0                     ; eine, die gerade niemand braucht
@f: lda p_reihe,y
  and #$FF
  phy
  tay
  lda takt
  sec
  sbc p_zeit,y
  cmp #3
  bcs @nimm
  ply
  iny
  cpy #6
  bne @f
  sec
  rts
@nimm:
  lda m_farbe,x
  sta p_wer,y
  tya
  sta m_pal,x
  asl
  asl
  asl
  clc
  adc #128
  sta p_ziel
  lda m_farbe,x
  clc
  adc #.loword(LEUTEFARBEN)
  sta p_src
  lda #^LEUTEFARBEN
  sta p_bank
  lda #32
  sta p_len
  lda #2
  sta p_art
  lda takt
  sta p_zeit,y
  phx
  jsr q_dazu
  plx
  ply
  sec
  rts
@hat2:
  tya
  sta m_pal,x
  ply
  tay
@hat:
  lda takt
  sta p_zeit,y
  lda q_kopf                 ; erst, wenn die Farben übertragen sind
  cmp q_ende
  beq :+
  lda m_zeigt,x
  bne :+
  sec
  rts
: clc
  rts
p_reihe: .byte 10, 14, 0, 2, 4, 6 ; in den Tabellen 4 bis 7 wirkt die Laterne

; Teileliste Y in der Tafel, Plätze ab vm. Übertrag gesetzt: passt nicht mehr in diesen Bildwechsel
holen:
  lda [g_tafel],y
  beq @leer
  sta va
  sty vb
  stz vt
  ldx vm
@z: iny
  iny
  iny
  iny
  iny
  iny
  lda [g_tafel],y
  cmp z_inhalt,x
  beq :+
  lda vt
  clc
  adc #12
  sta vt
: inx
  inx
  dec va
  bne @z
  lda vt
  beq @ja
  cmp rest
  beq :+
  bcs @nein
: lda vb                     ; eintragen
  tay
  lda [g_tafel],y
  sta va
  ldx vm
@e: iny
  iny
  iny
  iny
  iny
  iny
  lda [g_tafel],y
  cmp z_inhalt,x
  beq :+
  phy
  jsr teil_holen
  ply
: inx
  inx
  dec va
  bne @e
@ja:
@leer:
  clc
  rts
@nein:
  sec
  rts

teil_holen:                  ; A Nummer des Teils, X Platz × 2. X bleibt
  sta z_inhalt,x
  phx
  ldy l_n
  pha
  xba
  and #$FF
  lsr
  ora #64 << 8
  clc
  adc #TEILE_BANK
  sta l_b,y
  sta l_b + 2,y
  pla
  xba                        ; × 128 in der Bank
  lsr
  bcc :+
  ora #$8000
: and #$FF80
  sta l_s,y
  ora #64
  sta l_s + 2,y
  lda zelle_nr,x
  asl
  asl
  asl
  asl
  adc #V_OBJ
  sta l_z,y
  adc #$100
  sta l_z + 2,y
  tya
  clc
  adc #4
  sta l_n
  lda rest
  sec
  sbc #12
  sta rest
  plx
  rts

einreihen:                   ; va Tiefe, A was. Von vorn nach hinten
  sta vb
  ldx s_n
  cpx #126
  bcs @voll
  inc s_n
  inc s_n
@s: cpx #0
  beq @hier
  lda s_key - 2,x
  cmp va
  bcs @hier
  sta s_key,x
  lda s_was - 2,x
  sta s_was,x
  dex
  dex
  bra @s
@hier:
  lda va
  sta s_key,x
  lda vb
  sta s_was,x
@voll:
  rts

; ---------- Rauch ----------
; Alle Fahnen derselben Größe teilen sich ein Bild
rauch_bilder:
  lda kf_bogen
  bne :+
  rts
: ldx #14
: stz b_da,x
  dex
  dex
  bpl :-
  ldx #0
@f: cpx kf_fahne
  beq @boegen
  lda f_x,x
  sec
  sbc camx
  clc
  adc #72
  cmp #256 + 96
  bcs @fort
  lda f_y,x
  sec
  sbc camy
  cmp #224 + 88
  bcs @fort
  lda f_key,x
  sta va
  ldy f_bogen,x
  lda #1
  sta b_da,y
  txa
  ora #S_RAUCH
  phx
  jsr einreihen
  plx
@fort:
  inx
  inx
  bra @f
@boegen:
  ldx #0
@b: dec b_zeit,x             ; alle 17 Bildwechsel ein Bild weiter
  bpl :+
  lda #16
  sta b_zeit,x
  lda b_bild,x
  inc
  cmp #12
  bcc *+5
  lda #0
  sta b_bild,x
: lda b_da,x
  beq @nb
  lda b_bild,x
  asl
  adc b_tafel,x
  tay
  lda [g_tafel],y
  cmp b_zeigt,x
  beq @nb
  pha
  tay
  lda b_platz,x
  sta vm
  phx
  jsr holen
  plx
  pla
  bcs @nb
  sta b_zeigt,x
@nb:
  inx
  inx
  cpx kf_bogen
  bne @b
  rts

; ---------- Umrisse vor den Leuten ----------
umrisse:
  ldx #0
@u: cpx kf_um
  bne :+
  rts
: lda u_x,x
  sec
  sbc camx
  sta t3
  clc
  adc #16
  cmp #256 + 16
  bcs @fort
  lda u_y,x
  sec
  sbc camy
  sta t4
  clc
  adc #16
  cmp #224 + 16
  bcs @fort
  lda u_teil,x               ; Bit 15: vor einer Rauchfahne
  bmi @ja
  ldy d_n                    ; steht jemand dahinter?
@m: dey
  dey
  bmi @fort
  lda d_x,y
  sec
  sbc t3
  clc
  adc #40 - 8
  cmp #80
  bcs @m
  lda d_y,y                  ; Fuß
  sec
  sbc t4
  clc
  adc #8
  cmp #84
  bcs @m
  lda d_key,y
  cmp u_key,x
  bcs @m
@ja:
  phx
  ldy u_platz,x
  lda u_teil,x
  and #$7FFF
  cmp z_inhalt,y
  beq @liegt
  pha
  lda rest
  cmp #12
  pla
  bcc @keins
  tyx
  jsr teil_holen
  plx
  phx
@liegt:
  txa                        ; sie kommen schon der Tiefe nach, von vorn nach hinten
  ldy w_um
  sta w_was,y
  iny
  iny
  sty w_um
@keins:
  plx
@fort:
  inx
  inx
  jmp @u

; ---------- Zeichnen ----------
teile_zeigen:                ; Teileliste Y, ox_, oy_ Fuß im Bild, oa Merkmale, vm Plätze, vt gespiegelt
  lda [g_tafel],y
  bne :+
  rts
: sta va
@t: iny
  iny
  lda on
  cmp #128
  bcs @voll
  lda vt
  beq :+
  lda ox_
  sec
  sbc [g_tafel],y
  sec
  sbc #16
  bra :++
: lda [g_tafel],y
  clc
  adc ox_
: sta vb
  iny
  iny
  clc
  adc #15
  cmp #256 + 15
  bcs @weg
  lda [g_tafel],y
  clc
  adc oy_
  sta vs
  clc
  adc #15
  cmp #224 + 15
  bcs @weg
  ldx on
  lda vb                     ; das obere Bit von x; die folgende Stelle überschreibt der nächste Eintrag
  xba
  and #1
  sta oamg,x
  txa
  asl
  asl
  tax
  lda vb
  and #$FF
  sta vb
  lda vs
  xba
  and #$FF00
  ora vb
  sta oam,x
  inc on
  sty vb
  ldy vm
  lda zelle_nr,y
  ora oa
  sta oam + 2,x
  ldy vb
@weg:
  iny
  iny
  inc vm
  inc vm
  dec va
  bne @t
@voll:
  rts

leute_zeigen:                ; alles, was in der Reihe steht, von vorn nach hinten. Umrisse stehen in einer eigenen
  stz n1
  stz w_i
@n: ldx w_i
  cpx w_um
  beq @keiner
  ldy w_was,x
  ldx n1
  cpx s_n
  beq :+
  lda s_key,x
  cmp u_key,y
  bcs @nimm
: jmp @umriss
@keiner:
  ldx n1
  cpx s_n
  bne @nimm
  jmp @schatten
@nimm:
  inc n1
  inc n1
  lda s_was,x
  cmp #S_RAUCH
  bcc @mensch
  cmp #S_HOLLERER
  bcs :+
  jmp @ding
: jsr hollerer
  bra @n
@mensch:
  tax
  lda m_sx,x
  sta ox_
  lda m_sy,x
  sta oy_
  lda m_platz,x
  sta vm
  lda m_zsp,x
  sta vt
  beq :+
  lda #$4000
: ora #$3000
  sta oa
  lda m_pal,x
  xba
  ora oa
  sta oa
  ldy m_zeigt,x
  jsr teile_zeigen
  bra @n
@ding:
  and #$FF
  tax
  lda f_x,x
  sec
  sbc camx
  sta ox_
  lda f_y,x
  sec
  sbc camy
  sta oy_
  ldy f_bogen,x
  lda b_platz,y
  sta vm
  stz vt
  lda #$3C00
  sta oa
  lda b_zeigt,y
  beq :+
  tay
  jsr teile_zeigen
: jmp @n
@umriss:                      ; Y: ein Teil, Rang 0: hinter dem Raum
  inc w_i
  inc w_i
  ldx on
  cpx #128
  bcs @uvoll
  inc on
  lda u_y,y
  sec
  sbc camy
  xba
  and #$FF00
  sta vb
  lda u_x,y
  sec
  sbc camx
  sta va
  xba
  and #1
  sta oamg,x
  txa
  asl
  asl
  tax
  lda va
  and #$FF
  ora vb
  sta oam,x
  lda u_platz,y
  tay
  lda zelle_nr,y
  sta oam + 2,x
@uvoll:
  jmp @n
@schatten:
  ldx #0
@s: cpx kf_leute
  beq @aus
  lda m_da,x
  beq :+
  lda m_art,x
  and #16
  bne :+
  lda m_sx,x
  sec
  sbc #8
  sta ox_
  clc
  adc #15
  cmp #256 + 15
  bcs :+
  lda m_sy,x
  sec
  sbc #9
  sta oy_
  clc
  adc #15
  cmp #224 + 15
  bcs :+
  lda #$3C0C
  sta oa
  phx
  lda #0
  jsr teil
  plx
: inx
  inx
  bra @s
@aus:
  rts

; ---------- Bewegungen an Ort und Stelle ----------
kino:
  lda kf_kino
  bne :+
  rts
: lda k_rueck                ; die Zeit läuft auch weiter, wenn Bilder ausgelassen wurden
  cmp #100
  bcc :+
  lda #100
: stz k_rueck
  xba
  sta va
  ldx kf_kino
@zeit:
  dex
  dex
  lda k_zeit,x
  clc
  adc va
  sta k_zeit,x
  txa
  bne @zeit
  ldx k_von                  ; reihum, damit bei Gedränge jeder drankommt
  inx
  inx
  cpx kf_kino
  bcc :+
  ldx #0
: stx k_von
@g: lda k_r,x                ; noch etwas vom letzten Schritt offen?
  bne @offen
  lda k_zeit,x
  cmp k_takt,x
  bcs :+
  jmp @naechst
: sbc k_takt,x
  sta k_zeit,x
  lda k_schritt,x
  inc
  inc
  cmp k_n,x
  bcc :+
  lda #0
: sta k_schritt,x
  clc
  adc k_tab,x
  tay
  lda [g_leb],y
  tay
  lda [g_leb],y
  sta k_r,x
  iny
  iny
  tya
  sta k_p,x
  lda k_r,x
  beq @naechst
@offen:
  phx
  sta zn
  ldy k_p,x
@z: lda rest
  cmp #4
  bcc @halt
  dec k_frei
  bmi @leerlauf
  lda [g_leb],y              ; Spalte, Zeile
  sta zk
  iny
  iny
  lda [g_leb],y              ; Kachel
  sta zt
  iny
  iny
  phy
  jsr zelle_neu
  ply
  dec zn
  bne @z
@leerlauf:
  stz k_frei
@halt:
  plx
  tya
  sta k_p,x
  lda zn
  sta k_r,x
@naechst:
  inx
  inx
  cpx kf_kino
  bcc :+
  ldx #0
: cpx k_von
  beq :+
  jmp @g
: rts

zelle_neu:                   ; zk Spalte und Zeile, zt Kachel: eintragen und, wenn sie im Speicher liegt, übertragen
  lda zk
  xba
  and #$FF
  sta zr
  ldx RD_CW
  jsr mal
  sta zo
  lda zk
  and #$FF
  sta zc
  clc
  adc zo
  asl
  tax
  lda zt
  sta f:$7F0000,x
  lda zc                     ; im geladenen Ausschnitt?
  sec
  sbc c0
  cmp #RS
  bcc :+
  rts
: lda zr
  sec
  sbc r0
  cmp #RZ
  bcc :+
  rts
: ldx zr
  lda mod29,x
  and #$FF
  ldx #RS
  jsr mal
  sta zo
  ldx zc
  lda mod34,x
  and #$FF
  clc
  adc zo
  asl
  asl
  asl
  asl
  ldy l_n
  sta l_z,y
  lda zt                     ; × 32
  xba
  and #$FF
  lsr
  lsr
  lsr
  sta zo
  lda zt
  asl
  asl
  asl
  asl
  asl
  clc
  adc k_lo
  sta l_s,y
  lda zo
  adc k_bank
  and #$FF
  ora #32 << 8
  sta l_b,y
  iny
  iny
  sty l_n
  lda rest
  sec
  sbc #4
  sta rest
  ; Liegt sie angeschnitten vor Hollerer? Dann den Ausschnitt neu machen
  lda zr
  sec
  sbc v_vy
  cmp #7
  bcs @aus
  lda zc
  sec
  sbc v_vx
  cmp #5
  bcs @aus
  ldx zr
  lda mod7 + 7,x
  and #$FF
  sta zo
  asl
  asl
  adc zo
  sta zo
  ldx zc
  lda mod5 + 5,x
  and #$FF
  clc
  adc zo
  asl
  tax
  lda v_maske,x
  cmp #NICHTS
  beq @aus
  inc v_frisch,x
  inc v_kino
@aus:
  rts

; ---------- Feuer und Lampen ----------
flackern:
  lda kf_flacker
  beq @aus
  dec fl_zeit
  bpl @aus
  lda #5
  sta fl_zeit
  jsr zufall
  and #3
  cmp #3
  bne :+
  lda #0
: cmp fl_stufe
  beq @aus
  sta fl_stufe
  lda #224
  sta p_len
  lda #16
  sta p_ziel
  lda #2
  sta p_art
  lda fl_stufe
  beq @voll
  dec
  beq :+
  lda #224
: clc
  adc kf_flacker
  adc g_leb
  sta p_src
  lda g_leb + 2
  sta p_bank
  jmp q_dazu
@voll:
  lda g_farben
  sta p_src
  lda g_farben + 2
  sta p_bank
  jmp q_dazu
@aus:
  rts

; ---------- Hollerer geht nicht durch Leute ----------
jemand:                      ; Ort t1, t2: Übertrag gesetzt, wenn dort jemand ist. Weggehen geht immer
  ldx kf_leute
@m: dex
  dex
  bmi @frei
  lda t1
  sec
  sbc m_x,x
  sta va
  clc
  adc #MUSS_WEG
  cmp #2 * MUSS_WEG
  bcs @m
  lda t2
  sec
  sbc m_z,x
  sta vb
  clc
  adc #MUSS_WEG
  cmp #2 * MUSS_WEG
  bcs @m
  jsr abstand
  cmp #MUSS_WEG
  bcs @m
  sta vs
  lda px
  sec
  sbc m_x,x
  sta va
  lda pz
  sec
  sbc m_z,x
  sta vb
  jsr abstand
  cmp vs                     ; war er schon näher, darf er
  bcc @m
  beq @m
  sec
  rts
@frei:
  clc
  rts
