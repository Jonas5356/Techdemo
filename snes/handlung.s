; Handlung: Befehle aus handlung.js, Sprechen, Fragen, Nahansichten, wer da ist und was gerade geht. Gehört zu spiel.s
; Je Raum der Handlung liegt in der Tafelbank ein Eintrag gesch_*: Dinge von bis, Türen, Auslöser von bis, was beim ersten Betreten kommt und sein Merker, der Sitz am Anfang,
; Zahl der Leute, dann die Zustände (Merker, Nummer) bis zu Merker $FFFF, dann je Mensch Bedingung und Person (Bit 8: übersetzt).

.bss
g_rec: .res 2                ; Eintrag des Raums, 0: keiner oder Rundgang
g_felder:
g_d0: .res 2
g_d1: .res 2
g_a0: .res 2
g_t0: .res 2
g_t1: .res 2
g_ein: .res 2
g_besuch: .res 2
g_start: .res 2
g_ln: .res 2
g_ende:
g_lt: .res 2                 ; hier fangen die Leute an
zst: .res 2                  ; Zustand des Raums: Tageszeit oder einer der Handlung
d_an: .res 128               ; je Ding: gilt gerade
t_an: .res 32                ; je Auslöser
s_nr: .res 2
r_x0: .res 2
r_z0: .res 2
r_x1: .res 2
r_z1: .res 2
begleiter: .res 2            ; Person, die mitgeht
wert: .res 32                ; Merker mit mehr als zwei Werten
neu_da: .res 2               ; so viele Bilder bis zu dem, was beim ersten Betreten kommt
redet: .res 2
steht_t: .res 2              ; so lange steht Hollerer schon
bed_pc: .res 2
bed_t: .res 2
; Sprechen
pe: .res 2
schild_da: .res 2
schild_b: .res 2
pt_tafel: .res 2
fr_wer: .res 2
fr_text: .res 2
fr_art: .res 2
fr_n: .res 2
fr_satz: .res 2
fr_by: .res 2
fr_zus: .res 2               ; was unter dem Original steht: Übersetzung oder „Sie verstehen kein Wort“, $FFFF nichts
fr_seite: .res 2             ; ... auf einer eigenen Seite
fr_gez: .res 2
wort_x: .res 2
wort_n: .res 2
rot: .res 2
sp_schnitt: .res 2
zuletzt_u: .res 2           ; Nummer der zuletzt gezeigten Übersetzung, für pruefen.py
zeil_bis: .res 2
tag: .res 2

.code
; =====================================================================
;  Befehle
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
  .word b_ansicht, b_notiz, b_wahl, b_steht, b_lampe, b_schluss, b_globus, b_sitzt
  .word b_fremd, b_lern, b_wert, b_begleiter, b_nichtmit, b_dabei, b_blick, b_raum, b_steh, b_vergiss, b_ja, b_nein, b_zurueck, b_tag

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
  jsr leute_los
  jsr wer_da
  stz steht_t
  stz taste
  rts
b_ja:                         ; Ende einer Bedingung
  lda #1
  rts
b_nein:
  lda #0
  rts
b_merke:
  jsr hol2
  jsr merke
  bra befehl
b_vergiss:
  jsr hol2
  jsr merk_ort
  sep #$20
  eor #$FF
  and merker,x
  sta merker,x
  rep #$20
  jmp befehl
b_falsch:                     ; springen, wenn nicht gemerkt
  jsr hol2
  jsr gemerkt
  php
  jsr hol2
  plp
  bne :+
  sta pc
: jmp befehl
b_wahr:
  jsr hol2
  jsr gemerkt
  php
  jsr hol2
  plp
  beq :+
  sta pc
: jmp befehl
b_geh:
  jsr hol2
  sta pc
  jmp befehl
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
b_wahl:                       ; je nach Wert der so vielte Sprung
  jsr hol1
  asl
  tay
  jsr hol1
  lda wert,y
  asl
  clc
  adc pc
  sta pc
  jsr hol2
  sta pc
  jmp befehl
b_wert:
  jsr hol1
  asl
  tay
  jsr hol1
  sta wert,y
  jmp befehl
b_nichtmit:                   ; springen, wenn jemand anders oder niemand mitgeht
  jsr hol1
  sta va
  jsr hol2
  ldx va
  cpx begleiter
  beq :+
  sta pc
: jmp befehl
b_begleiter:
  jsr hol1
  sta begleiter
b_dabei:
  jsr wer_da
  jmp befehl
b_tag:
  jsr hol1
  sta tag
  jmp befehl
b_steh:
  jsr aufstehen
  jmp befehl
b_zurueck:
  jsr zurueck_treten
  jmp befehl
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
b_lern:                       ; Zahl, je Zahl neuer Wörter ein Text, die Merker
  jsr hol1
  sta fr_n
  lda pc
  sta fr_text
  lda fr_n
  asl
  adc pc
  sta pc
  stz fr_wer
@w: jsr hol2
  pha
  jsr gemerkt
  bne :+
  inc fr_wer
  lda 1,s
  jsr merke
: pla
  dec fr_n
  bne @w
  lda fr_wer
  beq :+
  dec
  asl
  adc fr_text
  tax
  lda f:HANDLUNG,x
  jsr hinweis
: jmp befehl
b_lampe:
  lda lampe
  eor #1
  sta lampe
  jsr zustand
  lda #LAMPE_VON             ; das Licht geht an oder aus: nur die Zeilen, in denen sich etwas ändert, zwei je Bild
  ldx #LAMPE_BIS
  jsr zeilen_neu
  jmp befehl
zeilen_neu:                   ; Zeilen A bis X
  stx zeil_bis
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
  cmp zeil_bis
  bcc @z
  rts
b_globus:
  lda #1536
  sta gl_v
  jmp befehl
b_schluss:
  inc schluss
  jmp befehl

b_raum:                       ; Raum, x, z, Richtung, Tageszeit oder 255, Text der Tafel oder $FFFF
  stz box_an
  stz pt_zeig
  stz schild
  stz mehr
  stz spielt
  stz hin_h
  stz hin_t
  inc kartneu
  jsr blende_aus
  jsr hol1
  pha
  jsr hol2
  pha
  jsr hol2
  pha
  jsr hol1
  pha
  jsr hol1
  cmp #255
  beq :+
  sta zeit
  asl
  tax
  lda zeit_uhr,x
  sta uhr
: jsr hol2
  cmp #$FFFF
  beq :+
  jsr karte_zeigen
: pla
  sta dir
  pla
  sta pz
  pla
  sta px
  pla
  asl
  sta raum
  jsr raum_auf
  lda RD_NAME
  jsr hinweis
  lda #42
  sta neu_da
  jmp befehl

b_blick:                      ; wer, wohin: Richtung oder 128 + Person
  jsr hol1
  sta fr_wer
  jsr hol1
  bit #128
  beq @hin
  and #127
  jsr wo_ist
  bcs @aus
  lda va
  sta t3
  lda vb
  sta t4
  lda fr_wer
  jsr wo_ist
  bcs @aus
  lda t3
  sec
  sbc va
  sta va
  lda t4
  sec
  sbc vb
  sta vb
  jsr richtung
@hin:
  ldx fr_wer
  cpx #1
  bne :+
  sta dir
  bra @aus
: pha
  txa
  jsr mensch_nr
  pla
  bcs @aus
  jsr stell_hin
@aus:
  jmp befehl

stell_hin:                    ; Mensch X schaut nach A und bleibt so
  pha
  lda m_art,x
  and #4                     ; wer sitzt, bleibt, wie er ist
  beq :+
  pla
  rts
: pla
  sta m_dir,x
  lda #$7FFF
  sta m_schau,x
  rts
richtung:                     ; va, vb → A 0 vorn, 1 hinten, 2 rechts, 3 links
  lda va
  sta t0
  lda vb
  sta t1
  lda va
  bpl :+
  eor #$FFFF
  inc
: sta t2
  lda vb
  bpl :+
  eor #$FFFF
  inc
: cmp t2
  bcs @tief
  lda #2
  ldx t0
  bpl :+
  inc
: rts
@tief:
  lda #0
  ldx t1
  bmi :+
  bne :++
: inc
: rts
mensch_nr:                    ; Person A → X Mensch × 2 in diesem Raum. Übertrag gesetzt: nicht hier
  ldx g_rec
  beq @nein
  sta fr_n
  ldx g_lt
  ldy #0
@m: cpy kf_leute
  beq @nein
  lda f:T(2),x
  and #$FF
  cmp fr_n
  bne :+
  lda m_fort,y
  bne :+
  tyx
  clc
  rts
: inx
  inx
  inx
  inx
  iny
  iny
  bra @m
@nein:
  sec
  rts
wo_ist:                       ; Person A → va, vb. Übertrag gesetzt: nicht hier
  cmp #1
  bne :+
  lda px
  sta va
  lda pz
  sta vb
  clc
  rts
: jsr mensch_nr
  bcs :+
  lda m_x,x
  sta va
  lda m_z,x
  sta vb
: rts

; =====================================================================
;  Wer ist da, und was geht gerade?
; =====================================================================
bedingung:                    ; A = Befehle oder 0 → A 1 oder 0. X bleibt
  cmp #0
  bne :+
  inc
  rts
: phx
  pei (pc)
  sta pc
  jsr befehl
  sta bed_t
  pla
  sta pc
  plx
  lda bed_t
  rts

gesch_laden:                  ; nach dem Raumkopf: Ist das ein Raum der Handlung?
  ldx raum
  lda f:T(geschichten),x
  ldy rundgang
  beq :+
  lda #0
: sta g_rec
  tax
  beq @tag
  ldy #0
: lda f:T(0),x
  sta g_felder,y
  inx
  inx
  iny
  iny
  cpy #g_ende - g_felder
  bne :-
  lda g_d0
  sta RD_D0
  lda g_d1
  sta RD_D1
  lda g_a0
  sta RD_A0
  jsr welcher_zustand
  sta zst
  rts
@tag:
  lda zeit
  sta zst
  ldx #126                   ; im Rundgang gilt alles
  lda #1
: sta d_an,x
  dex
  dex
  bpl :-
  rts
welcher_zustand:              ; → A, dabei auch g_lt
  lda g_rec
  clc
  adc #g_ende - g_felder
  tax
  ldy #0
  sty bed_t
@z: lda f:T(0),x
  cmp #$FFFF
  beq @der
  ldy bed_t                  ; schon gefunden? Dann nur noch bis ans Ende der Liste
  bne @weiter
  phx
  jsr gemerkt
  plx
  cmp #0
  beq @weiter
  lda f:T(2),x
  inc
  sta bed_t
@weiter:
  inx
  inx
  inx
  inx
  bra @z
@der:
  lda f:T(2),x
  inx
  inx
  inx
  inx
  stx g_lt
  ldy bed_t
  beq :+
  tya
  dec
: rts

wer_da:                       ; alle Bedingungen des Raums prüfen
  lda g_rec
  bne :+
  rts
: jsr wer_da_leise
  jsr welcher_zustand
  cmp zst
  beq @aus
  ldx raum
  beq @aus
  sta zst                    ; der Raum sieht jetzt anders aus
  jsr zustand
  lda r0
  clc
  adc #RZ
  tax
  lda r0
  jsr zeilen_neu
@aus:
  rts
wer_da_leise:
  ldx g_lt
  ldy #0
@m: cpy kf_leute
  beq @dinge
  lda f:T(2),x
  and #$FF
  cmp begleiter              ; wer mitgeht, bleibt bis Teil B an seinem Platz stehen
  beq @da
  lda f:T(0),x
  phy
  jsr bedingung
  ply
  eor #1
  bra :+
@da:
  lda #0
: sta m_fort,y
  inx
  inx
  inx
  inx
  iny
  iny
  bra @m
@dinge:
  ldx g_d0
  ldy #0
@d: cpx g_d1
  beq @ausl
  phy
  lda f:T(dinge + 26),x      ; Leute gelten, wenn sie da sind
  bmi :+
  tay
  lda m_fort,y
  eor #1
  bra :++
: lda f:T(dinge + 24),x
  jsr bedingung
: ply
  sta d_an,y
  iny
  iny
  txa
  clc
  adc #DING
  tax
  bra @d
@ausl:
  ldx g_t0
  ldy #0
@a: cpx g_t1
  beq @fertig
  lda f:T(ausloeser + 10),x  ; jeder nur einmal
  cmp #$FFFF
  beq :+
  phy
  phx
  jsr gemerkt
  plx
  ply
  cmp #0
  beq :+
  lda #0
  bra :++
: phy
  lda f:T(ausloeser + 14),x
  jsr bedingung
  ply
: sta t_an,y
  iny
  iny
  txa
  clc
  adc #16
  tax
  bra @a
@fertig:
  rts

leute_los:                    ; das Gespräch ist zu Ende
  ldx #0
@m: cpx kf_leute
  beq @aus
  lda m_schau,x
  cmp #$4000
  bcc :++
  lda m_art,x                ; wer nicht herumgeht, bleibt so stehen
  lsr
  bcs :+
  lda m_dir,x
  sta m_dir0,x
: lda #1
  sta m_schau,x
: inx
  inx
  bra @m
@aus:
  rts

ausloesen:                    ; je Bild einmal: Übertrag gesetzt, wenn etwas geschehen ist
  lda g_rec
  beq @nichts
  lda neu_da
  beq @a0
  dec
  sta neu_da
  bne @nichts
  lda g_besuch
  jsr gemerkt
  bne @nichts
  lda g_besuch
  jsr merke
  lda g_ein
  jsr lauf
  sec
  rts
@a0:
  lda lauft
  beq :+
  stz steht_t
: inc steht_t
  bne :+
  dec steht_t
: ldx g_t0
  ldy #0
@a: cpx g_t1
  beq @nichts
  lda t_an,y
  beq @weiter
  lda f:T(ausloeser + 8),x
  cmp #$FFFF
  beq @ort
  cmp steht_t
  bcc @los
@ort:
  lda px
  cmp f:T(ausloeser + 0),x
  bcc @weiter
  cmp f:T(ausloeser + 2),x
  bcs @weiter
  lda pz
  cmp f:T(ausloeser + 4),x
  bcc @weiter
  cmp f:T(ausloeser + 6),x
  bcc @los
@weiter:
  iny
  iny
  txa
  clc
  adc #16
  tax
  bra @a
@nichts:
  clc
  rts
@los:
  lda f:T(ausloeser + 12),x
  pha
  lda f:T(ausloeser + 10),x
  cmp #$FFFF
  beq :+
  jsr merke
: pla
  jsr lauf
  sec
  rts

; =====================================================================
;  Sprechen
; =====================================================================
; Person in A: Porträt und Namensschild bereitstellen. 0 ist der Erzähler
person:
  cmp #0
  bne :+
  stz schild                 ; kein Porträt, geladenes bleibt liegen
  stz pt_zeig
  rts
: sta wer
  dec
  asl
  asl
  asl
  asl
  asl
  sta pe
  tax
  lda f:T(personen + 16),x   ; mit Namen bekannt?
  cmp #$FFFF
  beq @erster
  jsr gemerkt
  beq @erster
  lda pe
  inc
  bra :+
@erster:
  lda pe
: cmp schild_da
  beq @schild
  sta schild_da
  lsr
  lda #0
  bcc :+
  lda #448
: sta t0
  ldx pe
  lda f:T(personen + 18),x
  bcc :+
  lda f:T(personen + 20),x
: sta schild_b
  lda f:T(personen + 12),x
  clc
  adc t0
  sta p_src
  lda f:T(personen + 14),x
  sta p_bank
  lda #448
  sta p_len
  lda #V_TEXT + K_SCHILD * 8
  sta p_ziel
  stz p_art
  jsr q_dazu
@schild:
  lda #1
  sta schild
  lda wer
  cmp pt_akt
  beq @da
  stz pt_zeig
  jsr bild                   ; das alte erst verschwinden lassen
  lda wer
  sta pt_akt
  ldx pe
  lda f:T(personen + 0),x
  sta pt_tafel
  lda f:T(personen + 2),x
  sta p_src
  lda f:T(personen + 4),x
  sta p_bank
  lda #96
  sta p_len
  lda #128
  sta p_ziel
  lda #2
  sta p_art
  jsr q_dazu
  ldx pe
  lda f:T(personen + 6),x
  sta p_src
  lda f:T(personen + 8),x
  sta p_bank
  lda f:T(personen + 10),x
  sta p_len
  lda #V_OBJ + $600
  sta p_ziel
  stz p_art
  jsr q_dazu
  jsr q_leer
@da:
  lda #1
  sta pt_zeig
  rts

kasten_hoch:                  ; A Zeilen Text → Höhe und Lage des Kastens, mindestens vier Zeilen
  cmp #4
  bcs :+
  lda #4
: sta t0
  asl
  adc t0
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
  rts
zeilen_zahl:                  ; Text A → Zahl der Zeilen
  tax
  lda f:TEXTZEILEN,x
  and #$FF
  rts

; Fremde Sprache: wer, Text, Art (Bit 0 ruthenisch, Bit 7 ohne Hinweis), Zahl der möglichen Übersetzer, Merker des Satzes, je Übersetzer Person, Text, Merker
b_fremd:
  jsr hol1
  sta fr_wer
  jsr hol2
  sta fr_text
  jsr hol1
  sta fr_art
  jsr hol1
  sta fr_n
  sta fr_gez
  jsr hol2
  sta fr_satz
  stz fr_by
  lda #$FFFF
  sta fr_zus
@u: lda fr_gez
  beq @fertig
  dec
  sta fr_gez
  jsr hol1
  sta t5
  cmp begleiter              ; wer mitgeht, übersetzt zuerst
  beq @nimm
  lda fr_by
  bne @weiter
  lda t5
  jsr mensch_nr
  bcs @weiter
  txa
  asl
  adc g_lt
  tax
  lda f:T(2),x
  bit #$100
  beq @weiter
@nimm:
  lda t5
  sta fr_by
  jsr hol2
  sta fr_zus
  jsr hol2
  sta fr_n
  bra @u
@weiter:
  jsr hol2
  jsr hol2
  bra @u
@fertig:
  lda fr_satz                ; ins Notizbuch, siehe Teil „Das Tal“
  cmp #$FFFF
  beq @hinw
  jsr merke
  lda fr_by
  beq @hinw
  lda fr_n
  jsr merke
@hinw:
  lda fr_by
  bne @los
  lda fr_art
  bit #128
  bne @los
  and #1
  clc
  adc #MERK_FREMD
  pha
  jsr gemerkt
  bne :+
  lda 1,s
  jsr merke
  lda fr_art
  and #1
  asl                        ; je zwei Texte: hier und im Lesebuch
  adc #TEXT_FREMD
  sta fr_zus
: pla
@los:
  stz fr_seite
  lda fr_text
  jsr zeilen_zahl
  sta t5
  lda fr_zus
  cmp #$FFFF
  beq @hoch
  jsr zeilen_zahl
  ldx fr_by
  beq :+
  inc
: pha
  clc
  adc t5
  cmp #8
  bcc @beide
  pla                        ; zu viel für einen Kasten: die Übersetzung kommt auf die nächste Seite
  inc fr_seite
  cmp t5
  bcs @hoch
  lda t5
  bra @hoch
@beide:
  sta t5
  pla
  lda t5
@hoch:
  cmp #$FFFF
  bne :+
  lda t5
: jsr kasten_hoch
  stz sp_schnitt
  bra sprich

b_sag:
  jsr hol1
  sta fr_wer
  jsr hol2
  sta fr_text
  stz fr_by
  lda #$FFFF
  sta fr_zus
  lda #4
  jsr kasten_hoch
  stz sp_schnitt
  lda fr_wer                 ; Erzähler und Hollerer schräg und braun
  cmp #2
  bcs sprich
  lda #GLYPHEN_JE
  sta sp_schnitt
sprich:
  lda #$FFFF
  sta zuletzt_u
  lda #$00FF
  jsr leeren
  stz mehr
  lda fr_wer
  jsr person
  ldx #0                     ; was schräg steht, ist braun. Fremde Wörter sind immer dunkel, die Bedeutung rot
  lda sp_schnitt
  beq :+
  inx
: stx box_pal
  lda sp_schnitt
  sta schnitt
  lda #1
  sta box_an
  sta kartneu
  lda fr_text
  sta zuletzt
  jsr text_anfang
  stz ty
  jsr q_leer
@seite:
  stz schnell
  jsr tippe
  cmp #0
  bne @halt
  lda fr_zus
  cmp #$FFFF
  beq @fertig
  lda fr_seite
  bne @eigen
  jsr zeile_tiefer
  jsr zusatz
  bra @fertig
@eigen:
  jsr weiter_taste
  lda #$00FF
  jsr leeren
  inc kartneu
  jsr zusatz
@fertig:
  lda #$FFFF
  sta fr_zus
  jsr weiter_taste
  inc kartneu
  jmp befehl
@halt:                        ; nächste Seite
  jsr weiter_taste
  lda tptr
  pha
  lda #$00FF
  jsr leeren
  pla
  sta tptr
  inc kartneu
  bra @seite

zusatz:                       ; „Name übersetzt:“, darunter der Satz, oder schräg der Hinweis
  lda fr_by
  beq @hinw
  dec
  asl
  asl
  asl
  asl
  asl
  tax
  lda f:T(personen + 16),x
  cmp #$FFFF
  beq @erster
  phx
  jsr gemerkt
  plx
  cmp #0
  beq @erster
  inx
  inx
@erster:
  lda f:T(personen + 22),x
  ldy #2 * GLYPHEN_JE
  sty schnitt
  jsr text_ganz
  lda tx
  clc
  adc #4
  sta tx
  lda #TEXT_UEBERSETZT
  jsr text_ort
: jsr text_schritt
  cmp #0
  bne :-
  jsr zeile_tiefer
  stz schnitt
  bra @satz
@hinw:
  lda #GLYPHEN_JE
  sta schnitt
@satz:
  lda fr_zus
  sta zuletzt_u
  jsr text_anfang
  lda #1
  sta schnell
  jsr tippe
  rts

zeile_tiefer:
  stz tx
  lda ty
  clc
  adc #12
  sta ty
  rts

; schreibt weiter bis zum Ende (A = 0) oder zum Seitenende (A = 2)
tippe:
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
  jsr spalten_an
  jsr bild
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
  pla
  rts

weiter_taste:
  lda #1
  sta mehr
  sta kartneu
  sta wartet
@w: jsr bild
  lda takt
  and #$1F
  bne :+
  lda mehr
  eor #1
  sta mehr
  inc kartneu
: lda taste
  and #T_A | T_B
  beq @w
  stz mehr
  stz wartet
  rts

; ---------- Wörter, die Hollerer schon kennt: rot unterstrichelt, dahinter klein die Bedeutung ----------
wort_ende:                    ; tptr steht hinter dem Zeichen 5
  ldx tptr
  lda f:TEXTE,x
  jsr gemerkt
  php
  ldx tptr
  lda f:TEXTE + 2,x
  and #$FF
  sta wort_n
  inx
  inx
  inx
  stx tptr
  plp
  bne @kennt
  txa
  clc
  adc wort_n
  sta tptr
  lda #$FFFF
  sta wort_x
  rts
@kennt:
  jsr strich
  lda schnitt
  pha
  lda #3 * GLYPHEN_JE
  sta schnitt
  inc rot
  inc tx
@z: ldx tptr
  inc tptr
  lda f:TEXTE,x
  and #$FF
  jsr zeichen
  dec wort_n
  bne @z
  inc tx
  stz rot
  pla
  sta schnitt
  lda #$FFFF
  sta wort_x
  rts
wort_bruch:                   ; das Wort geht in der nächsten Zeile weiter. Bekannt? Das steht erst an seinem Ende
  stz wort_x
  rts
strich:                       ; von wort_x bis tx jeder zweite Punkt, drei Zeilen unter der Schrift
  lda ty
  clc
  adc #13
  asl
  adc lb
  sta gziel
  lda tx                     ; der Anfang des Worts ist längst übertragen: noch einmal
  lsr
  lsr
  lsr
  cmp smax
  bcc :+
  sta smax
: lda wort_x
  lsr
  lsr
  lsr
  cmp smin
  bcs @p
  sta smin
@p: lda wort_x
  cmp tx
  bcs @aus
  lsr
  lsr
  lsr
  ldx lc
  jsr mal
  clc
  adc gziel
  pha
  lda wort_x
  and #7
  eor #7
  tax
  lda bits,x
  plx
  sep #$20
  ora f:$7E0001,x
  sta f:$7E0001,x
  rep #$20
  inc wort_x
  inc wort_x
  bra @p
@aus:
  rts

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
  lda #4 * GLYPHEN_JE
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
  pla
  asl
  asl
  asl
  asl
  pha
  tax
  lda f:T(ansichten + 14),x
  jsr text_ganz
  jsr spalten_an
  lda #$9802                 ; ab Zeile 24
  sta titel
  inc kartneu
  jsr q_leer
  jsr schwarz
  stz scx
  stz scy
  plx
  lda f:T(ansichten + 0),x
  sta p_src
  lda f:T(ansichten + 2),x
  sta p_bank
  lda f:T(ansichten + 4),x
  sta p_len
  lda #V_KACHELN
  sta p_ziel
  phx
  jsr dma_vram
  plx
  lda f:T(ansichten + 6),x
  sta p_src
  lda f:T(ansichten + 8),x
  sta p_bank
  lda #2048
  sta p_len
  lda #V_KARTE1
  sta p_ziel
  phx
  jsr dma_vram
  plx
  lda f:T(ansichten + 10),x
  sta p_src
  lda f:T(ansichten + 12),x
  sta p_bank
  lda #224
  sta p_len
  lda #16
  sta p_ziel
  jsr dma_farben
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
