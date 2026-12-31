; Räume: laden, mitlaufendes Bild, Verdecken, Hindernisse. Gehört zu spiel.s
; Daten eines Raums: Raster aus Blöcken zu 4×4 Kacheln, je Tageszeit eines. Ein Block hat 16 Kachelnummern. Zu jeder Kachel gehört ein Merkmal, ihre Farbtabelle.
; Dazu ein zweites Raster, das je Kachel auf eine Liste zeigt: ab welcher Tiefe welcher Umriss vor der Figur liegt.

RD_BR = rd                   ; Byte je Rasterzeile
RD_CW = rd + 2
RD_CH = rd + 4
RD_OX = rd + 6               ; Bildpunkt des Raumursprungs
RD_OY = rd + 8
RD_MX = rd + 10              ; so weit läuft das Bild
RD_MY = rd + 12
RD_W = rd + 34
RD_HUT = rd + 36             ; 40, wenn der Hut abgenommen ist
RD_NAME = rd + 38
RD_D0 = rd + 40              ; Dinge und Ausgänge
RD_D1 = rd + 42
RD_A0 = rd + 44
RD_PLATZ = rd + 46           ; Ort auf der Talkarte, $FFFF keiner
RD_LEB = rd + 48             ; was im Raum lebt, siehe leute.s
NICHTS = $FFFE               ; statt eines Umrisses
GANZ = $FFFF

.macro HOLKACHEL             ; A = Kachelnummer im Raum → 32 Byte an die Stelle $2181
  sta zt + 2
  xba
  and #$FF
  lsr
  lsr
  lsr
  tay
  lda zt + 2
  asl
  asl
  asl
  asl
  asl
  clc
  adc k_lo
  sta $4312
  tya
  adc k_bank
  sta $4314
  lda #32
  sta $4315
  lda #2
  sta $420B
.endmacro

; ---------- Zeiger für Tageszeit oder Lampe ----------
zustand:
  ldx raum
  lda f:T(raumliste),x
  clc
  adc #RD_FELDER
  sta zq
  lda #$C0
  sta zq + 2
  lda zst
  cpx #0
  bne :+
  lda lampe
: ldx #Z_LANG
  jsr mal
  clc
  adc zq
  sta zq
  ldy #0
: lda [zq],y
  sta g_karte,y
  iny
  iny
  cpy #24
  bne :-
  lda [zq],y                 ; Farben der Figur
  clc
  adc #.loword(HOLLERERFARBEN)
  sta t2
  iny
  iny
  lda [zq],y                 ; Farben des Laternenscheins, $FFFF: keine Laterne
  sta licht
  inc v_neu
  jmp ebnen

; Alles neu, nur bei dunklem Bild. raum, px, pz stehen schon fest
raum_laden:
  ldx raum
  lda f:T(raumliste),x
  tax
  ldy #0
: lda f:T(0),x
  sta rd,y
  inx
  inx
  iny
  iny
  cpy #RD_FELDER
  bne :-
  jsr gesch_laden
  ldx #0                     ; Umrisse und Merkmale
: lda rd + 18,x
  sta g_vblk,x
  inx
  inx
  cpx #16
  bne :-
  lda rd + 14
  sta k_lo
  lda rd + 16
  sta k_bank
  jsr zustand
  DMAV TEXT_PALETTE, 32, 0
  jsr dma_farben
  lda licht
  bmi :+
  DMAV LICHT_FARBEN, 16, 8   ; der Schein nimmt die Farbtabellen von Schild und Tafel
  lda licht
  clc
  adc p_src
  sta p_src
  jsr dma_farben
:
  DMAV OBJ_PALETTE, L_OBJ_PALETTE, 176
  jsr dma_farben
  jsr farben_dma
  jsr leben_laden
  lda g_rec
  beq :+
  jsr wer_da_leise
:
  lda #K_LEER * 16           ; leere Kachel, leere zweite Ebene
  sta $2116
  ldx #16
: stz $2118
  dex
  bne :-
  lda #V_KARTE2
  sta $2116
  lda #K_LEER
  ldx #1024
: sta $2118
  dex
  bne :-
  ldx #68
  lda #NICHTS
: sta v_maske,x
  dex
  dex
  bpl :-
  stz w_n
  stz e_n
  stz sp_an
  stz sp_ri
  stz sp_wart
  stz km_n
  stz kb_n
  stz v_durch
  lda #$FFFF
  sta pendel
  sta figalt
  jsr kamera_ziel
  lda t0
  sta camx
  sta scx
  lsr
  lsr
  lsr
  sta c0
  lda t1
  sta camy
  sta scy
  lsr
  lsr
  lsr
  sta r0
  jsr reste
  lda r0
: pha
  jsr zeile_laden
  jsr uebertragen
  pla
  inc
  pha
  sec
  sbc r0
  cmp #RZ
  pla
  bcc :-
  lda #$17
  sta ebenen
  rts

farben_dma:                   ; Raum und Figur
  lda g_farben
  sta p_src
  lda g_farben + 2
  sta p_bank
  lda #224
  sta p_len
  lda #16
  sta p_ziel
  jsr dma_farben
  lda t2
  sta p_src
  lda #^HOLLERERFARBEN
  sta p_bank
  lda #32
  sta p_len
  lda #192
  sta p_ziel
  jmp dma_farben

reste:                        ; c0 mod 34, r0 mod 29
  ldx c0
  lda mod34,x
  and #$FF
  sta c0m
  ldx r0
  lda mod29,x
  and #$FF
  sta r0m
  rts

; =====================================================================
;  Übertragen: im Bildwechsel oder bei dunklem Bild
; =====================================================================
uebertragen:
  ldx #0
  cpx w_n
  beq @eilig
@w: lda w_a,x
  sta $2116
  lda w_d,x
  sta $2118
  inx
  inx
  cpx w_n
  bne @w
  stz w_n
@eilig:
  lda #$1801
  sta $4300
  sep #$20
  lda #$7E
  sta $4304
  rep #$20
  ldx #0
  cpx e_n
  beq @spalte
@l: lda e_v,x
  sta $2116
  bpl :+
  sep #$20
  lda #$81                   ; senkrecht: nach jedem Wort eine Zeile tiefer
  sta $2115
  rep #$20
: lda e_s,x
  sta $4302
  lda e_l,x
  sta $4305
  lda #1
  sta $420B
  sep #$20
  lda #$80
  sta $2115
  rep #$20
  inx
  inx
  cpx e_n
  bne @l
  stz e_n
@spalte:
  lda sp_an
  beq @fertig
  jsr bildzeile              ; eine Spalte dauert elf Bildzeilen
  cmp #250
  bcs @fertig                ; dann eben im nächsten Bildwechsel
  stz sp_an
  lda #SBUF
  sta $4302
  ldy #1
  ldx sp_ziel
@c: stx $2116
  lda #32
  sta $4305
  sty $420B
  txa
  clc
  adc #RS * 16
  tax
  cpx #RS * RZ * 16
  bcc @c
@fertig:
  stz km_n
  stz kb_n
  rts

eilig:                        ; Eintrag: A Ziel, X Quelle, Y Länge
  phy
  phx
  ldx e_n
  sta e_v,x
  pla
  sta e_s,x
  pla
  sta e_l,x
  inx
  inx
  stx e_n
  rts

; =====================================================================
;  Eine Zeile oder Spalte des Raums holen
; =====================================================================
zeile_laden:                  ; A = Zeile
  sta zr
  tax
  lda mod29,x
  and #$FF
  ldx #RS
  jsr mal
  sta zn                     ; erster Platz dieser Zeile
  clc
  adc #RS
  sta vb
  lda zr
  jsr flach
  clc
  adc c0
  adc c0
  sta zg                     ; so weit vorn beginnt die Zeile in Bank $7F
  lda #KBUF
  clc
  adc kb_n
  sta zq
  lda c0m
  asl
  asl
  asl
  asl
  asl
  adc zq
  sta $2181
  stz $2183
  lda #$8000
  sta $4310
  lda zn
  clc
  adc c0m
  sta zk
  lda #RS
  sta va
  ldx km_n
@z: ldy zg
  lda [g_flach],y
  iny
  iny
  sty zg
  sta vs
  tay
  lda [g_merk],y
  and #$FF
  xba
  ora zk
  sta kmap,x
  inx
  inx
  lda vs
  HOLKACHEL
  lda zk
  inc
  cmp vb
  bcc :+
  lda zq
  sta $2181
  lda zn
: sta zk
  dec va
  bne @z
  ; Kacheln
  lda zn
  asl
  asl
  asl
  asl
  ldx zq
  ldy #RS * 32
  jsr eilig
  lda kb_n
  clc
  adc #RS * 32
  sta kb_n
  ; Karte: an den Grenzen zwischen zwei Kartenhälften teilen
  lda zr
  and #31
  asl
  asl
  asl
  asl
  asl
  clc
  adc #V_KARTE1
  sta zg
  lda c0
  sta zc
  lda #RS
  sta va
  lda km_n
  clc
  adc #kmap
  sta zq
@s: lda zc
  and #31
  sta zo
  lda #32
  sec
  sbc zo
  cmp va
  bcc :+
  lda va
: sta vs                     ; so viele am Stück
  lda zc
  and #32
  asl
  asl
  asl
  asl
  asl
  ora zg
  ora zo
  pha
  lda vs
  asl
  tay
  ldx zq
  clc
  adc zq
  sta zq
  pla
  jsr eilig
  lda zc
  clc
  adc vs
  sta zc
  lda va
  sec
  sbc vs
  sta va
  bne @s
  lda km_n
  clc
  adc #RS * 2
  sta km_n
  rts

spalte_laden:                 ; A = Spalte
  sta zc
  tax
  lda mod34,x
  and #$FF
  sta zn
  asl
  asl
  asl
  asl
  sta sp_ziel
  lda r0
  jsr flach
  clc
  adc zc
  adc zc
  sta zg
  lda RD_CW
  asl
  sta zo
  lda r0m
  sta vb
  ldx #RS
  jsr mal
  clc
  adc zn
  sta zk
  lda r0m
  asl
  asl
  asl
  asl
  asl
  adc #SBUF
  sta $2181
  stz $2183
  lda #$8000
  sta $4310
  lda #RZ
  sta va
  ldx km_n
@z: ldy zg
  lda [g_flach],y
  sta vs
  tay
  lda [g_merk],y
  and #$FF
  xba
  ora zk
  sta kmap,x
  inx
  inx
  lda vs
  HOLKACHEL
  lda zg
  clc
  adc zo
  sta zg
  lda zk
  clc
  adc #RS
  sta zk
  inc vb
  lda vb
  cmp #RZ
  bcc :+
  stz vb
  lda zn
  sta zk
  lda #SBUF
  sta $2181
: dec va
  beq *+5
  jmp @z
  inc sp_an
  ; Karte: 32 Zeilen, dann von vorn
  lda zc
  and #31
  sta zg
  lda zc
  and #32
  asl
  asl
  asl
  asl
  asl
  ora zg
  ora #V_KARTE1 | $8000
  sta zg
  lda r0
  and #31
  sta zo
  lda #32
  sec
  sbc zo
  cmp #RZ
  bcc :+
  lda #RZ
: sta vs
  asl
  tay
  lda km_n
  clc
  adc #kmap
  tax
  stx zq
  lda zo
  asl
  asl
  asl
  asl
  asl
  ora zg
  jsr eilig
  lda #RZ
  sec
  sbc vs
  beq :+
  asl
  tay
  lda vs
  asl
  adc zq
  tax
  lda zg
  jsr eilig
: lda km_n
  clc
  adc #RZ * 2
  sta km_n
  rts

; =====================================================================
;  Das Bild läuft mit
; =====================================================================
kamera_ziel:                  ; t0, t1: wohin das Bild soll
  lda px
  lsr
  lsr
  lsr
  lsr
  clc
  adc RD_OX
  sec
  sbc #128
  bpl :+
  lda #0
: cmp RD_MX
  bcc :+
  lda RD_MX
: sta t0
  lda pz
  lsr
  lsr
  lsr
  lsr
  clc
  adc RD_OY
  sec
  sbc #139
  bpl :+
  lda #0
: cmp RD_MY
  bcc :+
  lda RD_MY
: sta t1
  rts

schrittchen:                  ; Unterschied in A auf drei Punkte begrenzen
  cmp #$8000
  bcs :+
  cmp #4
  bcc :++
  lda #3
  rts
: cmp #$FFFD
  bcs :+
  lda #$FFFD
: rts

kamera:
  jsr kamera_ziel
  lda sp_an                  ; die letzte Spalte ist noch nicht übertragen: quer erst im nächsten Bild weiter
  bne :++
  lda t0
  sec
  sbc camx
  beq :++
  ldx #1
  cmp #0
  bpl :+
  ldx #$FFFF
: stx sp_ri
  jsr schrittchen
  clc
  adc camx
  sta camx
: lda t1
  sec
  sbc camy
  beq :+
  jsr schrittchen
  clc
  adc camy
  sta camy
: lda camx
  sta scx
  lda camy
  sta scy
  rts

; Fehlende Reihen nachladen. Zeilen müssen sofort da sein. Spalten haben eine Reserve und warten auf ein ruhiges Bild
fenster:
  lda camy
  lsr
  lsr
  lsr
  cmp r0
  beq @quer
  bcs @unten
  dec r0
  lda r0
  jsr zeile_laden
  bra @rest
@unten:
  lda r0
  clc
  adc #RZ
  jsr zeile_laden
  inc r0
@rest:
  jsr reste
@quer:
  lda sp_an
  bne @aus
  lda camx
  lsr
  lsr
  lsr
  sec
  sbc c0
  beq @gleich
  bmi @links                 ; fehlt schon
  cmp #2
  bcs @rechts
  lda sp_ri
  bmi @aus
  jsr ruhig
  bcc @aus
@rechts:
  lda c0
  clc
  adc #RS
  jsr spalte_laden
  inc c0
  bra @neu
@gleich:
  lda sp_ri
  bpl @aus
  lda c0
  beq @aus
  jsr ruhig
  bcc @aus
@links:
  dec c0
  lda c0
  jsr spalte_laden
@neu:
  stz sp_wart
  jmp reste
@aus:
  rts

ruhig:                        ; Übertrag gesetzt: jetzt ist Platz für eine Spalte
  lda sp_wart
  cmp #4
  bcs @ja
  lda e_n
  ora fig_neu
  bne @nein
  lda w_n
  cmp #30
  bcs @nein
@ja:
  sec
  rts
@nein:
  inc sp_wart
  clc
  rts

; =====================================================================
;  Verdecken: Was vor der Figur steht, kommt als Ausschnitt in die zweite Ebene
; =====================================================================
; Je Raumkachel 8×8 Bit. Vorn steht je Raumkachel, wo ihr Muster beginnt
ort_bit:                      ; Ort t1, t2 im Raster zu 1/8 Raumkachel → Y = Eintrag der Raumkachel, t0 = Zeile darin, t4 = Bit
  lda t2
  xba
  and #$FF
  ldx RD_W
  jsr mal
  sta t0
  lda t1
  xba
  and #$FF
  clc
  adc t0
  asl
  tay
  lda t2
  lsr
  lsr
  lsr
  lsr
  lsr
  and #7
  sta t0
  lda t1
  lsr
  lsr
  lsr
  lsr
  lsr
  and #7
  tax
  lda links_bits,x
  and #$FF
  sta t4
  rts
links_bits: .byte 128, 64, 32, 16, 8, 4, 2, 1

verdecken:
  lda px                     ; steht er still und ist nichts neu, bleibt alles, wie es ist
  cmp v_px
  bne :+
  lda pz
  cmp v_pz
  bne :+
  lda sitzt
  cmp v_sitzt
  bne :+
  lda v_neu
  ora v_kino
  bne :+
  rts
: lda px
  sta v_px
  lda pz
  sta v_pz
  lda sitzt
  sta v_sitzt
  lda px                     ; erste Spalte und Zeile unter der Figur, auch außerhalb des Raums
  lsr
  lsr
  lsr
  lsr
  clc
  adc RD_OX
  adc #64 - 16
  lsr
  lsr
  lsr
  sec
  sbc #8
  sta zn
  lda pz
  lsr
  lsr
  lsr
  lsr
  clc
  adc RD_OY
  adc #64 - 45
  lsr
  lsr
  lsr
  sec
  sbc #8
  sta vy
  lda pz                     ; Tiefe. Im Sitzen etwas weiter vorn
  ldx sitzt
  beq :+
  ldx sitz_ix
  clc
  adc sitze + 12,x
: sta vz
  ; Ganz verdeckt? Dann scheint er gerastert durch, wie im Original halb durchsichtig
  lda g_durch + 2
  beq @durch
  lda px
  sta t1
  lda pz
  sta t2
  jsr ort_bit
  lda [g_durch],y
  clc
  adc t0
  tay
  lda [g_durch],y
  and t4
  beq @durch
  lda #1
@durch:
  cmp v_durch
  beq @gleich
  sta v_durch
  inc v_kino                 ; alles davor neu schneiden, auf wenige Bilder verteilt
  ldx #68
  lda #1
: sta v_frisch,x
  dex
  dex
  bpl :-
@gleich:
  lda v_neu                  ; dieselben Kacheln, dieselbe Tiefe zwischen denselben Dingen: nichts zu tun
  ora v_kino
  bne @doch
  lda zn
  cmp v_vx
  bne @doch
  lda vy
  cmp v_vy
  bne @doch
  lda vz
  cmp v_ab
  bcc @doch
  cmp v_bis
  bcs @doch
  rts
@doch:
  lda zn
  sta v_vx
  lda vy
  sta v_vy
  stz v_ab
  lda #$FFFF
  sta v_bis
  lda #$FFFF
  ldx v_durch
  beq :+
  lda #$55AA
: sta zq + 2                 ; Raster: gerade und ungerade Zeilen
  lda #$FFFF
  sta va                     ; kleinster und größter neuer Platz
  stz vb
  stz v_kino
  lda #8                     ; so viele höchstens in diesem Bild
  sta v_frei
  lda #7
  sta zr
@zeile:
  lda vy                     ; Platzreihe
  clc
  adc #7
  tax
  lda mod7,x
  and #$FF
  sta vs
  asl
  asl
  adc vs
  sta zk
  lda vy
  and #3
  asl
  asl
  asl
  sta zo
  lda vy
  bmi :+
  lsr
  lsr
  ldx RD_BR
  jsr mal
  sta zg
: lda zn
  sta vx
  lda #5
  sta zc
  lda vx
  clc
  adc #5
  tax
  lda mod5,x
  and #$FF
  clc
  adc zk
  sta vs
@spalte:
  ; Was gilt hier?
  lda vy
  cmp RD_CH                  ; fängt auch negative ab
  bcs @leer
  lda vx
  cmp RD_CW
  bcs @leer
  lsr
  and #$FFFE
  clc
  adc zg
  tay
  lda [g_vor],y
  sta vt
  lda vx
  and #3
  asl
  adc zo
  adc vt
  tay
  lda [g_vblk],y
  beq @leer
  tay
@liste:
  lda [g_list],y
  beq @leer
  iny
  iny
  cmp vz
  beq :+
  bcs @da
: cmp v_ab
  bcc :+
  sta v_ab
: iny
  iny
  bra @liste
@da:
  cmp v_bis
  bcs :+
  sta v_bis
: lda [g_list],y
  bra @hat
@leer:
  lda vs                     ; nichts davor, und vorher war es auch so: schnell weiter
  asl
  tax
  lda #NICHTS
  cmp v_maske,x
  bne @hat
  jmp @naechst
@hat:
  sta vm
  lda vs
  asl
  tax
  lda vy
  and #$FF
  xba
  sep #$20
  lda vx
  rep #$20
  sta vt                     ; Zeile × 256 + Spalte
  cmp v_zelle,x
  bne @anders
  lda vm
  cmp v_maske,x
  bne @anders
  cmp #NICHTS
  beq @weiter
  lda v_neu
  bne @anders
  lda v_frisch,x
  beq @weiter
  dec v_frei
  bpl @anders
  inc v_kino                 ; der Rest kommt im nächsten Bild
@weiter:
  jmp @naechst
@anders:
  stz v_frisch,x
  lda v_maske,x              ; altes wegnehmen, wenn dort nichts Neues hinkommt
  cmp #NICHTS
  beq @setzen
  lda v_zelle,x
  cmp vt
  bne @weg
  lda vm
  cmp #NICHTS
  bne @setzen
@weg:
  lda v_zelle,x
  phx
  jsr karte2_ort
  ldy #K_LEER
  jsr wort_an
  plx
@setzen:
  lda vt
  sta v_zelle,x
  lda vm
  sta v_maske,x
  cmp #NICHTS
  beq @weiter
  ; Kachel und Merkmale aus dem Raster
  lda vy
  jsr flach
  clc
  adc vx
  adc vx
  tay
  lda [g_flach],y
  sta zt
  tay
  lda [g_merk],y
  and #$FF
  ora #$20
  xba
  sta zq
  lda vm                     ; ganz verdeckt: dieselbe Kachel wie im Raum
  cmp #GANZ
  bne @teil
  lda v_durch
  bne @teil
  ldx vy
  lda mod29,x
  and #$FF
  ldx #RS
  jsr mal
  ora zq                     ; die Merkmale stehen in anderen Bits, der Platz kommt unten dazu
  sta zq
  ldx vx
  lda mod34,x
  and #$FF
  clc
  adc zq
  bra @eintrag
@teil:
  lda zt
  jsr ausschneiden
  lda vs
  cmp va
  bcs :+
  sta va
: cmp vb
  bcc :+
  sta vb
: lda vs
  clc
  adc #K_VOR
  ora zq
@eintrag:
  tay
  lda vt
  jsr karte2_ort
  jsr wort_an
@naechst:
  inc vs                     ; nächster Platz, fünf je Reihe im Kreis
  lda vs
  sec
  sbc zk
  cmp #5
  bcc :+
  lda zk
  sta vs
: inc vx
  dec zc
  beq :+
  jmp @spalte
: inc vy
  dec zr
  beq :+
  jmp @zeile
: stz v_neu
  lda va                     ; neue Kacheln in einem Stück
  bmi @aus
  lda vb
  sec
  sbc va
  inc
  asl
  asl
  asl
  asl
  asl
  tay
  lda va
  asl
  asl
  asl
  asl
  asl
  clc
  adc #VBUF
  tax
  lda va
  clc
  adc #K_VOR
  asl
  asl
  asl
  asl
  jmp eilig
@aus:
  rts

karte2_ort:                   ; A = Zeile × 256 + Spalte → Platz in der zweiten Karte
  pha
  and #$1F00
  lsr
  lsr
  lsr
  sta zt + 2
  pla
  and #$1F
  ora zt + 2
  ora #V_KARTE2
  rts
wort_an:                      ; A Platz, Y Wort
  ldx w_n
  sta w_a,x
  tya
  sta w_d,x
  inx
  inx
  stx w_n
  rts

; Kachel A mit dem Umriss vm ausschneiden, nach Platz vs. Je Zeile zwei Wörter
ausschneiden:
  sta zt + 2
  xba
  and #$FF
  lsr
  lsr
  lsr
  tay
  lda zt + 2
  asl
  asl
  asl
  asl
  asl
  clc
  adc k_lo
  sta t0
  tya
  adc k_bank
  sta t1
  lda t0                     ; dieselbe Kachel, zweite Hälfte
  ora #16
  sta t2
  lda t1
  sta t3
  lda vm
  cmp #GANZ                  ; kommt hier nur gerastert vor: jede Zeile gleich, das geht schneller
  beq :+
  jmp @umriss
: lda vs
  asl
  asl
  asl
  asl
  asl
  tax
  lda zq + 2
  and #$FF
  sta zt + 2
  xba
  ora zt + 2
  sta zt + 2
  eor #$FFFF
  sta t4
  .repeat 8, i
  ldy #i * 2
  lda [t0],y
  .if i & 1
  and t4
  .else
  and zt + 2
  .endif
  sta f:$7E0000 + VBUF + i * 2,x
  lda [t2],y
  .if i & 1
  and t4
  .else
  and zt + 2
  .endif
  sta f:$7E0000 + VBUF + 16 + i * 2,x
  .endrepeat
  rts
@umriss:
  clc
  adc g_mask
  sta t4
  lda g_mask + 2
  adc #0
  sta t5
  lda vs
  asl
  asl
  asl
  asl
  asl
  tax
  .repeat 8, i
  ldy #i
  lda [t4],y
  .if i & 1
  and zq + 3
  .else
  and zq + 2
  .endif
  and #$FF
  sta zt + 2
  xba
  ora zt + 2
  sta zt + 2
  ldy #i * 2
  and [t0],y
  sta f:$7E0000 + VBUF + i * 2,x
  lda [t2],y
  and zt + 2
  sta f:$7E0000 + VBUF + 16 + i * 2,x
  .endrepeat
  rts

; ---------- Hindernisse ----------
frei:                         ; Ort t1, t2: Übertrag gesetzt, wenn etwas im Weg ist
  jsr ort_bit
  lda [g_zu],y
  clc
  adc t0
  tay
  lda [g_zu],y
  and t4
  bne :+
  jmp jemand
: sec
  rts

mod29: .repeat 256, i
  .byte i .mod RZ
.endrepeat
mod5: .repeat 261, i
  .byte i .mod 5
.endrepeat
mod7: .repeat 263, i
  .byte i .mod 7
.endrepeat

; =====================================================================
;  Hollerers Laterne
; =====================================================================
; Der Schein liegt auf der Textebene, die dann nur auf dem Nebenschirm steht und zum Bild dazugezählt wird.
; Steht oben ein Hinweis, gehört der obere Teil des Schirms dem Text. Eine Unterbrechung schaltet darunter auf den Schein um.
licht_lage:                   ; vor jedem Bildwechsel
  ldx #0
  lda licht
  bmi @da
  lda titel
  ora box_an
  bne @da
  lda ebenen
  cmp #$17
  bne @da
  inx
  lda hin_h
  beq @da
  inx
  clc
  adc #3
  asl
  asl
  asl
  sta li_z
@da:
  stx li_an
  rts

licht_kopf:                   ; im Bildwechsel: Einstellung für den oberen Bildrand
  sep #$20
  lda li_an
  bne :+
  lda ebenen
  sta $212C
  stz $212D
  stz $2130
  lda #$B3                   ; Abziehen von Raum und Figuren, nicht vom Text
  sta $2131
  lda dunkel
  ora #$E0
  sta $2132
  lda #$81
  sta $4200
  jmp @text
: lda #$02                   ; Nebenschirm dazuzählen
  sta $2130
  lda #$33
  sta $2131
  lda #$E0
  sta $2132
  lda li_l
  sta $2126
  lda li_r
  sta $2127
  lda li_an
  lsr
  bcc @beides
  lda #$81
  sta $4200
  rep #$20
  jmp licht_ebene
@beides:
.a8
  lda ebenen
  sta $212C
  stz $212D
  lda li_z
  sta $4209
  stz $420A
  lda #216
  sta $4207
  stz $4208
  lda #$B1
  sta $4200
@text:
  lda #V_KARTE3 >> 8
  sta $2109
  lda #V_TEXT >> 12
  sta $210C
  stz $2111
  stz $2111
  lda #$FF
  sta $2112
  sta $2112
  rep #$20
  rts

licht_ebene:                  ; auch aus der Unterbrechung, dort ist die Datenbank ungewiss
  sep #$20
  lda #$13
  sta f:$00212C
  lda #$04
  sta f:$00212D
  lda #(V_LICHTKARTE >> 8) | 2
  sta f:$002109
  lda #V_LICHT >> 12
  sta f:$00210C
  lda f:$7E0000 + li_x
  sta f:$002111
  lda f:$7E0000 + li_x + 1
  sta f:$002111
  lda f:$7E0000 + li_y
  sta f:$002112
  lda f:$7E0000 + li_y + 1
  sta f:$002112
  rep #$20
  rts

irq:
  rep #$30
  pha
  sep #$20
  lda f:$004211
  rep #$20
  jsr licht_ebene
  pla
  rti

licht_ort:                    ; ox_, oy_: linke obere Ecke der Figur
  lda #96 - 16
  sec
  sbc ox_
  sta li_x
  lda #96 - 25 - 1
  sec
  sbc oy_
  sta li_y
  lda ox_                    ; außerhalb des Scheins ist die Ebene abgeschnitten, sonst käme er am anderen Rand wieder herein
  sec
  sbc #96 - 16
  bpl :+
  lda #0
: sta li_l
  lda ox_
  clc
  adc #95 + 16
  cmp #256
  bcc :+
  lda #255
: sta li_r
  lda ox_                    ; die Flamme
  pha
  lda oy_
  pha
  clc
  adc #25 - 8
  sta oy_
  lda ox_
  clc
  adc #16 + 5 - 8
  sta ox_
  lda #$2C00 | 30 * 16 + 12
  sta oa
  lda #0
  jsr teil
  pla
  sta oy_
  pla
  sta ox_
  rts
