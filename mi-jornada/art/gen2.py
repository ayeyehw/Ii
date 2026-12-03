# Dirección 2: colores planos, contorno negro fino, cuerpos distintos por personaje, caras mínimas.
def chk(name,rows):
    w=len(rows[0])
    for i,r in enumerate(rows): assert len(r)==w,(name,i,len(r),r)
    return '`\n'+'\n'.join(rows)+'`'
C={}
# Alto y flaco, bufanda larga que cuelga a un lado, manos en los bolsillos
C['largo']=dict(pal='h:"#5b3a2e", s:"#f3d3b0", r:"#c8423c", R:"#8f2b2b", t:"#6a7f8f", T:"#4d5d6b", p:"#2e2e3a", f:"#1a1a1a", k:"#000000"', rows=[
"....hhhhhh....",
"..hhhhhhhhhh..",
".hhhhhhhhhhhh.",
".hhhhhhhhhhhh.",
"hhhhhhhhhhhhhh",
"hhhshhhhshhhhh",
".hssssssssshh.",
".hskssssskssh.",
"..sssssssssh..",
"...rrrrrrrr...",
"..rrrrrrrrrr..",
"..trrRRRRrrt..",
".tttrttttrttt.",
".tttRttttRttt.",
".tTtrttttrtTt.",
".tTttttttttTt.",
".tTttttttttTt.",
"..TttttttttT..",
"..TttttttttT..",
"...tttttttt...",
"...pppppppp...",
"...ppp..ppp...",
"...ppp..ppp...",
"...ppp..ppp...",
"...ppp..ppp...",
"...ppp..ppp...",
"..ffff..ffff..",
])
# Baja y redonda, pelo enorme y esponjado, suéter grande con mangas que tapan las manos
C['esponja']=dict(pal='h:"#2b2236", H:"#3e3150", s:"#c98b62", y:"#e8c35a", Y:"#c79a33", p:"#3a3a4a", f:"#7a3b2e", k:"#000000"', rows=[
"...hhh..hhh.....",
".hhhhhhhhhhhhh..",
"hhhhhHhhhhhHhhh.",
"hhhhhhhhhhhhhhhh",
"hhhhhhhhhhhhhhhh",
"hhhHhhhhhhhhhHhh",
"hhhhssssssssshhh",
"hhhsssssssssssh.",
".hhskkssssskksh.",
"..ssssssssssss..",
"...ssssssssss...",
"..yyyyyyyyyyyy..",
".yyyyyyyyyyyyyy.",
"yyyYyyyyyyyyYyyy",
"yyyYyyyyyyyyYyyy",
"YyyYyyyyyyyyYyyY",
"YYYyyyyyyyyyyYYY",
".YYyyyyyyyyyyYY.",
"...pppp..pppp...",
"...ffff..ffff...",
])
# Hombros anchos, cabeza chica, jockey hacia atrás, chaqueta grande
C['ancho']=dict(pal='h:"#1e1a22", c:"#3d7be0", C:"#2a5bab", s:"#8d5a3c", g:"#4f9a5a", G:"#357040", w:"#efe8d8", m:"#6b3030", p:"#2f3b45", f:"#efe8d8", k:"#000000"', rows=[
"......cccc........",
".....cccccc.......",
"....ccccccccC.....",
".....CCCCCCCCC....",
".....hssssssh.....",
".....skssskss.....",
".....ssssssss.....",
"......ssmsss......",
".......ssss.......",
"..gggggwwwwggggg..",
".ggggggwwwwgggggg.",
"gggGgggwwwwgggGggg",
"gggGgggwwwwgggGggg",
"gggGgggwwwwgggGggg",
"ggGG.ggwwwwgg.GGgg",
"sss..ggwwwwgg..sss",
".....gggggggg.....",
".....pppppppp.....",
".....ppp..ppp.....",
".....ppp..ppp.....",
".....ppp..ppp.....",
"....ffff..ffff....",
])
# Mediana, coleta que sale hacia un lado, delantal del local, bandeja en la mano
C['delantal']=dict(pal='h:"#c2264b", H:"#8f1c38", s:"#f0c8a8", o:"#e8893a", w:"#f4efe4", W:"#cfc6b4", p:"#3a3554", f:"#3a2a2a", m:"#a0a0b0", k:"#000000"', rows=[
"....hhhhhhh.......",
"...hhhhhhhhhh.....",
"..hhhhhhhhhhhh....",
"..hhhhhhhhhhhhhhh.",
"..hhssshhhhhhhhhhh",
"..hsssssssshhh.hhH",
"..sskssssksh....hH",
"..sssssssssh......",
"...ssssmsss.......",
"....oooooo........",
"...oowwwwoo...ww..",
"..ooowwwwooo.mmmmm",
"..oo.wwwwoosss....",
"..oo.wwwwo........",
"..ss.wWWwo........",
".....wwwww........",
".....wwwww........",
".....pp.pp........",
".....pp.pp........",
".....pp.pp........",
"....fff.fff.......",
])
out=['// Dirección 2 (generado por gen2.py)']
for n,c in C.items():
    out.append('pal({ '+c['pal']+' })')
    out.append(f'sprite("u_{n}", {{ outline: "k" }}, {chk(n,c["rows"])})')
xs=[4,26,50,76];
out.append('pal({ a:"#2b2140", A:"#3a2d57", d:"#5a4a7a", n:"#7c6a99", l:"#f2d27a", L:"#c79a3c", z:"#1a1428", q:"#8b5a3c", Q:"#6b4230", v:"#4b7a6a", e:"#e0d6c2" })')
out.append('''scene("calle", { w: 200, h: 112, bg: "z" },
  rect(0, 0, 200, 58, "a"), rect(0, 0, 200, 4, "z"),
  rect(14, 14, 30, 22, "z"), rect(16, 16, 26, 18, "l"), vline(29, 16, 18, "L"), hline(16, 25, 26, "L"),
  rect(150, 14, 30, 22, "z"), rect(152, 16, 26, 18, "A"), vline(165, 16, 18, "d"), hline(152, 25, 26, "d"),
  rect(84, 22, 32, 36, "z"), rect(86, 24, 28, 34, "q"), rect(98, 24, 2, 34, "Q"), px(110, 42, "l"),
  rect(80, 14, 40, 6, "v"), text(91, 15, "PAN", "e"),
  rect(56, 30, 12, 16, "d"), rect(58, 32, 8, 12, "e"), rect(132, 28, 10, 14, "n"),
  rect(0, 58, 200, 3, "n"), rect(0, 61, 200, 51, "A"),
  (c) => { for (let x = 0; x < 200; x += 20) for (let y = 64; y < 112; y += 12) c.hline(x + ((y / 12) % 2) * 10, y, 18, "a") },
  stamp("u_largo", 40, 54), stamp("u_esponja", 72, 63), stamp("u_ancho", 108, 58), stamp("u_delantal", 146, 62))''')
out.append('scene("elenco2", { w: 104, h: 40, bg: "#000000" },\n  '+',\n  '.join(f'stamp("u_{n}", {x}, {36-len(C[n]["rows"])-1})' for n,x in zip(C,xs))+')')
open('plaza2.px.js','w').write('\n'.join(out)+'\n');print('ok')
