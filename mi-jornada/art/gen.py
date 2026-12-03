# Genera plaza.px.js a partir de partes intercambiables (verifica anchos).
W=22
def g(name, rows):
    for i,r in enumerate(rows): assert len(r)==W,(name,i,len(r),r)
    return '`\n'+'\n'.join(rows)+'`'
FACE=[
"......................",
"......................",
"......................",
"......................",
".....SSSSSSSSSs.......",
"...SSSSSSSSSSSSss.....",
"..SSSSSSSSSSSSSsss....",
"..SSSSSSSSSSSSSsss....",
"..SSSSSSSSSSSSSsss....",
"..SSSSSSSSSSSSssss....",
"..sSSSSSSSSSSSsssq....",
"...sSSSSSSSSSssqq.....",
"....qsssssssssqq......",
"......qqqqqqqqq.......",
]
def eyes(pairs):
    rows=[list('.'*W) for _ in range(14)]
    for x,y,c in pairs: rows[y][x]=c
    return [''.join(r) for r in rows]
EYES={
 'puntos': eyes([(6,8,'k'),(6,9,'k'),(12,8,'k'),(12,9,'k'),(9,11,'m'),(4,10,'b'),(14,10,'b')]),
 'grandes': eyes([(5,8,'k'),(6,8,'k'),(5,9,'w'),(6,9,'k'),(11,8,'k'),(12,8,'k'),(11,9,'w'),(12,9,'k'),(9,11,'m'),(10,11,'m'),(3,10,'b'),(14,10,'b')]),
 'cansados': eyes([(5,8,'q'),(6,8,'q'),(5,9,'k'),(6,9,'k'),(11,8,'q'),(12,8,'q'),(11,9,'k'),(12,9,'k'),(9,11,'m')]),
 'serios': eyes([(5,7,'k'),(6,8,'k'),(6,9,'k'),(13,7,'k'),(12,8,'k'),(12,9,'k'),(8,11,'m'),(9,11,'m'),(10,11,'m')]),
}
HAIR={
 'desordenado':[
"......hh..hhh.........",
"....hhhhhhhjhh........",
"...hhjhhhhhhjhhh......",
"..hhhhhhhhhhhhhhhh....",
".hhhhhhhhhhhhhhhhhh...",
"hhhhHhhhhhhhhhhhhhhh..",
".hhHhh.....hhhhhhhhh..",
".hhh........hhhhHhh...",
".hh..........hhhHhh...",
"..h..........hhhHh....",
"..h...........hhHh....",
"................HH....",
"......................",
"......................"],
 'largo':[
"......................",
".....hhhhhhhhh........",
"...hhhhhhjhhhhhh......",
"..hhhhhhjhhhhhhhh.....",
".hhhhhhjhhhhhhhhhh....",
".hhhhhh.hhhhhhhhhh....",
".hhhh....hhhhhhhhh....",
".hhh.......hhhhhhh....",
".hh..........hhhhhh...",
".hh..........hhhhhh...",
".hh...........hhhhh...",
".hhh..........hhhhh...",
".hhH.........hHhhhh...",
".hhH........Hhhhhhh...",
".hHH........hHhhHh....",
".hH..........hHhHh....",
".H............HhH....."],
 'coleta':[
"......................",
"......hhhhhhhh........",
"....hhhhhhhhhhhh......",
"...hhhjjhhhhhhhhh.....",
"..hhhhhhhhhhhhhhhh....",
"..hhhhhhhhhhhhhhhh....",
".hhh.hhhhhhhh.hhhh....",
".hh............hhh....",
"Hhh.............hh....",
"hHh.............h.....",
"hhH...................",
"hhhH..................",
".hhh..................",
"..hH.................."],
 'rizado':[
".....hh.hhh.hh........",
"...hhhhhhhhhhhhhh.....",
"..hhhjhhhhhjhhhhhh....",
".hhhhhhhhhhhhhhhhhh...",
"hhhjhhhhhhhhhhjhhhhh..",
"hhhhhhhhhhhhhhhhhhhh..",
"hhhhh.h.hhh.h.hhhhhh..",
"hhhh.............hhh..",
"hhh...............hh..",
"hhH...............hh..",
".hH...............Hh..",
".H.................H..",
"......................",
"......................"],
 'flequillo':[
"..........hh..........",
".....hhhhhhhhhh.......",
"...hhhhhhhhhhhhhh.....",
"..hhhjhhhhhhhhhhhh....",
"..hhhhhhhhhhhhhhhh....",
".hhhhhhhhhhhhhhhhhh...",
".hhhhhhhhhhhhhhhhhh...",
".hhhhhhhhhhhhhhhhhh...",
".hh..............hh...",
".hh..............hh...",
".hH..............Hh...",
".hH..............Hh...",
"..H..............H....",
"......................"],
 'jockey':[
"......................",
".......cccccc.........",
".....cccCcccccc.......",
"....cccccccccccc......",
"...ccCccccccccccc.....",
"..ccccccccccccccccc...",
"..zzzzzzzzzzzzzzzzzzzz",
"..hh..........hhh.....",
"..h............hh.....",
"......................",
"......................",
"......................",
"......................",
"......................"],
}
BODY={
 'poleron':[
"........qssq..........",
"......vvttttvvv.......",
".....tTtwttwttvv......",
"....tTttwttwttvvt.....",
"...tTtvttttttttvvt....",
"...tTtvtvvvvvvtvvt....",
"...Ttvttvttttvtvtv....",
"...Ssvttvvvvvvtvss....",
"...sqvttttttttvvqq....",
".....vvvvvvvvvvvv....."],
 'rayas':[
"........qssq..........",
"......TTTTTTTtt.......",
".....TTttttttttv......",
"....SwwwwwwwwwwwwS....",
"...SSTtttttttttvsq....",
"...SswwwwwwwwwwwsS....",
"...ssTtttttttttvqq....",
"...sqwwwwwwwwwwwqq....",
".....Tttttttttttv.....",
".....vvvvvvvvvvvv....."],
 'delantal':[
"........qssq..........",
"......tTTTTTTtt.......",
".....tTwwwwwwwtv......",
"....tTtwwwwwwwtvt.....",
"...tTtvwwwwwwwtvvt....",
"...TtvwwwwwwwwwvvT....",
"...SsvwwqwwwqwwvvS....",
"...sqvwwqqqqqwwvqq....",
"...qq.wwwwwwwww.qq....",
"......wwwwwwwww......."],
 'sueter':[
"........qssq..........",
".....tTTTTTTTtt.......",
"....tTTtttttttttv.....",
"...tTTttttttttttvv....",
"..tTTtvtttttttttvvt...",
"..tTtvttttttttttvvt...",
"..Ttvvttttttttttvvvt..",
"..tTv.tttttttttt.vvt..",
"..TTt.tttttttttt.vvv..",
"......vvvvvvvvvvv....."],
 'chaqueta':[
"........qssq..........",
"......tTwwwwtvv.......",
".....tTtwwwwtvvv......",
"....tTttwwwwtvvvt.....",
"...tTtvtwwwwtvvvvt....",
"...tTtvtwwwwtvvvvt....",
"...TtvttwwwwtvvvtT....",
"...SsvttwwwwtvvvsS....",
"...sqvttwwwwtvvvqq....",
".....vvvvvvvvvvvv....."],
}
LEGS={
 'pantalon':[
"......oPPPPPPPPo......",
"......oPPPpoPPPo......",
"......oPPPo.oPPo......",
"......oPPPo.oPPo......",
"......oPPPo.oPPo......",
".....ffgGf..fggGf.....",
".....fggggf.fgggff...."],
 'shorts':[
"......oPPPPPPPPo......",
"......oPPPo.oPPo......",
".......Ss...sSq.......",
".......Ss...sSq.......",
".......ww...wwq.......",
".....ffgGf..fggGf.....",
".....fggggf.fgggff...."],
 'falda':[
"......PPPPPPPPPo......",
".....PPPPPPPPPPPo.....",
"....PPpPPPPPPPPPoo....",
".......Ss...sSq.......",
".......Ss...sSq.......",
".....ffgGf..fggGf.....",
".....fggggf.fgggff...."],
}
for k,v in list(BODY.items())+list(LEGS.items())+list(HAIR.items())+list(EYES.items()): g(k,v)
EYEPOS={'puntos':[(6,8),(12,8)],'grandes':[(5,8),(11,8)],'cansados':[(5,8),(11,8)],'serios':[(5,8),(11,8)]}
def blink(e):
    rows=[list('.'*W) for _ in range(14)]
    for x,y in EYEPOS[e]:
        for dx in (0,1):
            rows[y][x+dx]='S'; rows[y+1][x+dx]='k'
    return [''.join(r) for r in rows]
def lift(rows, side):
    out=[]
    for r in range(len(rows)):
        cur=list(rows[r]); src=rows[r+1] if r+1<len(rows) else '.'*W
        for c in range(W):
            if (c<11)==(side=='L'):
                v=src[c]
                cur[c]=v if v!='.' else ('_' if rows[r][c]!='.' else '.')
            else: cur[c]='.'
        out.append(''.join(cur))
    return out
CHARS=[
 ('kai',  dict(skin='#e9b48e',hair='#7a4630',top='#3f6fb5',bottom='#3a3554',shoes='#a24a3a',cap='#d9534f',h='desordenado',e='puntos',b='poleron',l='pantalon')),
 ('maite',dict(skin='#f2c6a4',hair='#2b1e2e',top='#e86fa8',bottom='#5b4a8a',shoes='#3a2a2a',cap='#d9534f',h='largo',e='grandes',b='rayas',l='falda')),
 ('nico', dict(skin='#c98b62',hair='#1e1a22',top='#5cb85c',bottom='#2f3b45',shoes='#e8e2d0',cap='#f0ad4e',h='jockey',e='serios',b='chaqueta',l='pantalon')),
 ('feña', dict(skin='#f0c8a8',hair='#c2264b',top='#f0ad4e',bottom='#3a3554',shoes='#a24a3a',cap='#d9534f',h='coleta',e='grandes',b='delantal',l='shorts')),
 ('bruno',dict(skin='#8d5a3c',hair='#2a1c16',top='#8e5cc4',bottom='#3a3554',shoes='#2b2b33',cap='#d9534f',h='rizado',e='cansados',b='sueter',l='pantalon')),
 ('sofi', dict(skin='#f5d0b5',hair='#d8a85a',top='#2f3b45',bottom='#3d4b78',shoes='#a24a3a',cap='#d9534f',h='flequillo',e='puntos',b='poleron',l='pantalon')),
]
out=['// GENERADO por gen.py — personajes de la Plaza armados por partes (cabeza, ojos, pelo, cuerpo, piernas).',
 'pal({ k: "#1c1426", w: "#f4efe4", b: "#f08a8a", m: "#a8404a" })']
for name,c in CHARS:
    out.append(f'shades("qsS", "{c["skin"]}", {{ spread: 0.22, shift: 14 }})')
    out.append(f'shades("Hhj", "{c["hair"]}", {{ spread: 0.34 }})')
    out.append(f'shades("vtT", "{c["top"]}", {{ spread: 0.36 }})')
    out.append(f'shades("oPp", "{c["bottom"]}", {{ spread: 0.28 }})')
    out.append(f'shades("fgG", "{c["shoes"]}", {{ spread: 0.3 }})')
    out.append(f'shades("zcC", "{c["cap"]}", {{ spread: 0.34 }})')
    parts=[f'grid(0, 0, {g("f",FACE)})', f'grid(0, 0, {g("e",EYES[c["e"]])})', f'grid(0, 14, {g("b",BODY[c["b"]])})', f'grid(0, 24, {g("l",LEGS[c["l"]])})', f'grid(0, 0, {g("h",HAIR[c["h"]])})']
    out.append(f'sprite("{name}", {{ w: 22, h: 31, selout: "k" }},\n  ' + ',\n  '.join(parts) + ')')
    out.append(f'anim("{name}_quieto", {{ w: 22, h: 31, selout: "k" }},\n  ' + ',\n  '.join(parts) + f',\n  frame({{ ms: 2200 }}), frame({{ ms: 140 }}, grid(0, 0, {g("bl",blink(c["e"]))})))')
    L=LEGS[c["l"]]
    out.append(f'anim("{name}_camina", {{ w: 22, h: 31, selout: "k", fps: 8 }},\n  ' + ',\n  '.join(parts) + f',\n  frame(), frame(grid(0, 24, {g("la",lift(L,"L"))})), frame(), frame(grid(0, 24, {g("lb",lift(L,"R"))})))')
names=[n for n,_ in CHARS]

out.append('scene("elenco", { w: %d, h: 40, bg: "#efdcbc" },\n  %s)' % (len(names)*28+4, ',\n  '.join(f'stamp("{n}", {4+i*28}, 3)' for i,n in enumerate(names))))
open('plaza.px.js','w').write('\n'.join(out)+'\n')
print('ok')
