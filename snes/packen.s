; Auspacken und der Raum am Stück. Gehört zu spiel.s. Das Format steht in packen.c
.bss
mvn_r: .res 4                ; mvn aus der Quelle nach Bank $7F, danach rts
mvn_w: .res 4                ; mvn innerhalb von Bank $7F
.code

; zq, zq + 2: Quelle. Y: Ziel in Bank $7F, A: Ende des Ziels. Danach steht Y am Ende
auspacken:
  sta vt
  lda #$7F54
  sta mvn_r
  sta mvn_w
  lda #$607F
  sta mvn_w + 2
  lda zq + 2
  and #$FF
  ora #$6000
  sta mvn_r + 2
  ldx zq
@bank:                       ; lda a: liest aus der Bank der Quelle, mvn stellt sie um
  sep #$20
  lda zq + 2
  pha
  plb
  rep #$20
  cpy vt
  bcc :+
  phk
  plb
  rts
:
  lda a:0,x
  inx
  bit #$80
  bne @kurz
  bit #$40
  bne @wieder
  and #$3F
  jsr mvn_r
  bra @bank
@kurz:
  sta va
  and #$0F
  sta vb
  lda va
  lsr
  lsr
  lsr
  lsr
  and #7
  inc                        ; Länge − 1
@kopie:                      ; vb Abstand − 1
  stx vs
  pha
  tya
  clc
  sbc vb
  tax
  pla
  jsr mvn_w
  ldx vs
  bra @bank
@wieder:
  sta va
  lda a:0,x
  inx
  sta vb
  lda va
  bit #$20
  bne @weit
  lda vb
  and #$FF
  sta vb
  lda va
  and #$1F
  inc
  cmp #32
  bcc @kopie
  bra @lang
@weit:
  inx
  and #$1F
  inc
  inc
  cmp #33
  bcc @kopie
@lang:                       ; A = 31 + g − 1
  sta va
  lda a:0,x
  inx
  and #$FF
  cmp #$FF
  beq :+
  clc
  adc va
  bra @kopie
: lda a:0,x
  inx
  inx
  dec
  bra @kopie

; ---------- Raum: je Kachel ihre Nummer, am Stück in Bank $7F ----------
; g_blk zeigt auf die Karte des Raums: 0 heißt die nächste neue Nummer, sonst Nummer + 1.
; g_karte zeigt auf den Unterschied der Tageszeit oder ist null: vorn die erste neue Nummer, dann 0 gleich, 1 die nächste neue, sonst Nummer + 2
ebnen:
  stz g_flach
  lda #$7F
  sta g_flach + 2
  lda RD_CW
  ldx RD_CH
  jsr mal
  asl
  sta zg                     ; Länge
  lda g_blk
  sta zq
  lda g_blk + 2
  sta zq + 2
  ldy #0
  lda zg
  jsr auspacken
  stz zn
  ldx #0
@g: lda f:$7F0000,x
  beq @gn
  dec
  sta f:$7F0000,x
  inx
  inx
  cpx zg
  bne @g
  bra @um
@gn:
  lda zn
  sta f:$7F0000,x
  inc zn
  inx
  inx
  cpx zg
  bne @g
@um:
  lda g_karte
  ora g_karte + 2
  beq @aus
  lda g_karte
  sta zq
  lda g_karte + 2
  sta zq + 2
  ldy zg
  tya
  asl
  inc
  inc
  jsr auspacken
  ldx zg
  lda f:$7F0000,x
  sta zn
  inx
  inx
  stx zt
  lda #$7F
  sta zt + 2
  ldy #0
@u: lda [zt],y
  bne @uw
@un:
  iny
  iny
  cpy zg
  bne @u
@aus:
  rts
@uw:
  tyx
  dec
  beq @neu
  dec
  sta f:$7F0000,x
  bra @un
@neu:
  lda zn
  sta f:$7F0000,x
  inc zn
  bra @un
