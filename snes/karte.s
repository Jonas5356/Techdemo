; Die gezeichnete Talkarte: Ort wählen, hingehen. Gehört zu spiel.s
; Das Papier liegt auf Ebene 1, Name und Gehzeit stehen auf der Textebene, Weg, Standort und Auswahl sind Figurenteile zu 8×8 Punkten.
; kt_ort: je Ort x, y, Schildchen links, oben, Breite, Raum × 2, Name, frei. WEGTAFEL: je Paar 20 Byte, siehe umrechnen.py
KT_TEXT = 22                 ; erste Textzeile
KT_MERK = $3600              ; Farbtabelle 3, vorn

karte_auf:                   ; der Raum muss auf der Karte liegen
  stz spielt
  stz lauft
  jsr blende_aus
  lda RD_PLATZ
  sta kt_hier
  sta kt_sel
  stz kt_geht
  stz hin_h
  stz hin_t
  stz box_an
  stz pt_zeig
  stz schild
  stz pt_akt                 ; die Zeichen überschreiben das Porträt
  jsr licht_weg
  jsr leinwand
  jsr kt_text
  lda #$8002 | KT_TEXT << 8
  sta titel
  inc kartneu
  jsr q_leer
  jsr schwarz
  stz scx
  stz scy
  SOFORT ANSICHT_KARTE, L_ANSICHT_KARTE, V_KACHELN
  SOFORT ANSICHTKARTE_KARTE, 2048, V_KARTE1
  SOFORT KARTENTEILE, L_KARTENTEILE, V_OBJ + 96 * 16
  DMAV ANSICHTPAL_KARTE, 224, 16
  jsr dma_farben
  sep #$20
  lda #$03                   ; Figurenteile 8×8
  sta $2101
  rep #$20
  lda #$15
  sta ebenen
  inc kt_an
  stz hell
  jsr blende_ein
  lda #5
  sta wartet
@wahl:
  jsr bild
  lda taste
  bit #T_B | T_X
  bne @bleib
  bit #T_A | T_START
  bne @hin
  ldy #0
  bit #T_OBEN
  bne @nach
  iny
  bit #T_UNTEN
  bne @nach
  iny
  bit #T_LINKS
  bne @nach
  iny
  bit #T_RECHTS
  beq @wahl
@nach:
  sty t0
  lda kt_sel
  asl
  asl
  adc t0
  tax
  lda kt_wahl,x
  and #$FF
  cmp kt_sel
  beq @wahl
  sta kt_sel
  jsr kt_text
  bra @wahl
@bleib:
  lda kt_hier
  sta kt_sel
@hin:
  stz wartet
  lda kt_sel
  cmp kt_hier
  beq @zu
  ; unterwegs
  jsr kt_paar
  inc kt_geht
  stz kt_u
  jsr kt_text
@geh:
  ldx kt_p
  lda kt_u
  clc
  adc f:WEGTAFEL + 6,x
  sta kt_u
  jsr bild
  ldx kt_p
  lda f:WEGTAFEL + 4,x
  dec
  xba                        ; Zahl der Punkte × 256
  cmp kt_u
  bcs @geh
  lda kt_u                   ; ganz am Ziel stehen bleiben
  sta t0
  ldx kt_p
  lda f:WEGTAFEL + 4,x
  dec
  xba
  sta kt_u
  ldx #20
  jsr bilder
  ldx kt_p
  lda f:WEGTAFEL + 8,x
  jsr zeit_vergeht
  ldx kt_p
  lda f:WEGTAFEL + 12,x
  sta px
  lda f:WEGTAFEL + 14,x
  sta pz
  lda f:WEGTAFEL + 16,x
  sta dir
  lda kt_sel
  jsr kt_ort_x
  lda kt_ort + 10,x
  sta raum
@zu:
  jsr blende_aus
  jsr schwarz
  stz kt_an
  stz kt_geht
  sep #$20
  lda #$63
  sta $2101
  rep #$20
  stz titel
  jsr raum_auf
  lda RD_NAME
  jmp hinweis

kt_ort_x:                     ; A = Ort → X = Versatz
  asl
  asl
  asl
  asl
  tax
  rts
kt_paar:                      ; kt_p = Versatz des Wegs von hier zum gewählten Ort
  lda kt_hier
  asl
  asl
  asl
  adc kt_hier
  adc kt_sel
  ldx #20
  jsr mal
  sta kt_p
  rts

; ---------- Uhr: Minuten seit Mitternacht. Sie läuft nur auf Wegen ----------
zeit_vergeht:                 ; A = Minuten
  jsr zeit_dann
  sty uhr
  stx zeit
  rts
zeit_dann:                    ; A = Minuten → Y = Uhr, X = Tageszeit
  clc
  adc uhr
  cmp #1440
  bcc :+
  sbc #1440
: tay
  ldx #10
: cmp zeit_ab,x
  bcs :+
  dex
  dex
  bpl :-
  ldx #10                    ; nach Mitternacht
: txa
  lsr
  tax
  rts
zeit_ab:  .word 300, 510, 690, 840, 1050, 1200
zeit_uhr: .word 420, 570, 720, 930, 1080, 1290

; ---------- drei Zeilen unter der Karte ----------
kt_text:
  ldx #L_LEINWAND - 2
  lda #0
: sta f:$7E0000 + LEINWAND,x
  dex
  dex
  bpl :-
  jsr leinwand
  lda #2 * GLYPHEN_JE
  sta schnitt
  lda #3
  sta ty
  lda kt_sel
  jsr kt_ort_x
  lda kt_ort + 12,x
  jsr text_ganz
  stz schnitt
  lda #16
  sta ty
  lda kt_geht
  beq :+
  lda #GLYPHEN_JE
  sta schnitt
  lda #TEXT_UNTERWEGS
  jsr text_ganz
  bra @fertig
: lda kt_sel
  cmp kt_hier
  bne @weg
  lda #TEXT_HIER
  jsr text_ganz
  lda zeit
  asl
  tax
  lda zeit_text,x
  jsr text_dazu
  lda #TEXT_BLEIBEN
  bra @unten
@weg:
  jsr kt_paar
  tax
  lda f:WEGTAFEL + 10,x
  jsr text_ganz
  lda tx
  clc
  adc #5
  sta tx
  lda #TEXT_FUSS
  jsr text_dazu
  ldx kt_p
  lda f:WEGTAFEL + 8,x
  jsr zeit_dann
  txa
  asl
  tax
  lda zeit_text,x
  jsr text_dazu
  lda #TEXT_GEHEN
@unten:
  pha
  lda #TEXT_PUNKT
  jsr text_dazu
  lda #29
  sta ty
  pla
  jsr text_ganz
@fertig:
  stz smin
  lda #27
  sta smax
  jmp spalten_an

text_dazu:                    ; Text A in derselben Zeile anhängen
  ldx tx
  phx
  jsr text_anfang
  plx
  stx tx
: jsr text_schritt
  cmp #0
  bne :-
  rts

; ---------- Zeichen auf der Karte ----------
kt_zeichen:
  lda kt_geht
  beq :+
  jmp @unterwegs
: lda takt                   ; Rahmen um das Schildchen, blinkt
  and #63
  cmp #45
  bcs @marke
  lda kt_sel
  jsr kt_ort_x
  lda kt_ort + 4,x
  sta t1
  lda kt_ort + 6,x
  sta t2
  lda kt_ort + 8,x
  clc
  adc t1
  sec
  sbc #8
  sta t3                     ; rechte Ecken
  lda t1
  ldy #KT_MERK | KT_ECKE
  jsr @oben_unten
  lda t3
  ldy #KT_MERK | KT_ECKE | $4000
  jsr @oben_unten
  lda t1
@strich:
  clc
  adc #8
  cmp t3
  bcs @marke
  sta t4
  ldy #KT_MERK | KT_STRICH
  jsr @oben_unten
  lda t4
  bra @strich
@oben_unten:
  sta ox_
  sty oa
  lda t2
  sta oy_
  lda #0
  jsr teil
  lda t2
  clc
  adc #3
  sta oy_
  lda oa
  ora #$8000
  sta oa
  lda #0
  jmp teil
@marke:
  lda kt_hier                ; „Hier sind Sie“, hüpft
  jsr kt_ort_x
  lda kt_ort,x
  sec
  sbc #3
  sta ox_
  lda takt
  and #31
  cmp #16
  lda kt_ort + 2,x
  sbc #24
  sta oy_
  lda #KT_MERK | KT_MARKE
  sta oa
  lda #0
  jsr teil
  lda kt_sel
  cmp kt_hier
  bne :+
  rts
: lda takt                   ; der Weg: jeder dritte Punkt, sie wandern
  lsr
  lsr
  lsr
  and #$FF
  sta $4204
  sep #$20
  lda #3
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
  lda $4216                  ; 0, 1, 2
  ldy #3
  ldx kt_p
  pha
  lda f:WEGTAFEL + 4,x
  sta t2
  pla
  bra @punkte
@unterwegs:
  lda kt_u                   ; der Mann vorn am Weg
  xba
  and #$FF
  pha
  jsr @punkt
  lda ox_
  sbc #3
  sta ox_
  lda oy_
  sbc #6
  sta oy_
  lda takt
  and #8
  beq :+
  dec oy_
: lda #KT_MERK | KT_MANN
  sta oa
  lda #0
  jsr teil
  pla
  inc
  sta t2
  ldy #2
  lda #0
@punkte:                      ; ab Punkt A jeder Y-te, bis t2
  sty t3
@p: cmp t2
  bcs @aus
  pha
  jsr @punkt
  lda #KT_MERK | KT_PUNKT
  sta oa
  lda #0
  jsr teil
  pla
  clc
  adc t3
  bra @p
@aus:
  rts
@punkt:                       ; Punkt A des Wegs → ox_, oy_. Übertrag gesetzt
  ldx kt_p
  asl
  sta t0
  lda f:WEGTAFEL + 2,x
  bpl :+
  lda #0
  sec
  sbc t0
  sta t0
: lda f:WEGTAFEL,x
  clc
  adc t0
  tax
  lda f:KARTENPUNKTE,x
  and #$FF
  sta ox_
  lda f:KARTENPUNKTE + 1,x
  and #$FF
  sta oy_
  sec
  rts
