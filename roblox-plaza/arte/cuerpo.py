# El cuerpo propio de La Plaza: 3 cabezas sobre el mismo cuerpo, 3 vistas (frente, lado, espalda) y 7 cuadros.
# Cuadros: 0 quieto, 1 respira, 2 pestañea, 3-6 camina. El lado mira a la derecha; la izquierda es su espejo.
from PIL import Image
AN, AL, PIE = 21, 27, 25   # tamaño del cuadro y línea del pie
PAL = {'k':'#1d1430','s':'#f7cba0','S':'#d9936f','p':'#ef8f86','w':'#fbf0d8','W':'#cdb6c4','V':'#9d86a8','r':'#ea4d63','R':'#a62c52',
 'y':'#f8bd45','Y':'#d07a34','c':'#3f9191','C':'#2a6078','d':'#23405e','g':'#f6c65a','G':'#c9813c','b':'#8a4f4c','B':'#573146',
 'h':'#6a4bb0','H':'#46308a','i':'#9b7be0','m':'#7a4fc0','M':'#523390','n':'#a87ff0','q':'#f3e6ff'}
CARA = ['sssssssss','ssksssKss'.lower(),'ssksssk ss'.replace(' ',''),'spsssssps']
def g(t): return [l for l in t.strip('\n').split('\n')]
CABEZAS = {
 'cresta': {'frente': g('''
......kk.k.....
.....krrkrk....
....kkrRrRkk...
..kkwwwwwwwkk..
.kwwwwwwwwwwWk.
.kwwwwwwwwwwWk.
kwwwwwyyywwwwWk
kwwssSyYySssWWk
kwwsssssssssWWk
kwwssksssksswWk
kwwssksssksswWk
kWwspsssssps WVk
.kWWsssssssWWk.
..kkWVVVVVWkk..'''),'lado': g('''
.....kk.k......
....krrkrk.....
...kkrRrRkk....
..kwwwwwwwwkk..
.kwwwwwwwwwwwk.
.kWwwwwwwwwwwk.
kWwwwwwwwwyyykk
kWwwwwwwssSyYYk
kWwwwwwssssssk.
kWWwwwwsksskk..
kWWwwwwskssksk.
kVWWwwwspssspk.
.kVWWwwwsssskk.
..kkVWWWWkkk...'''),'espalda': g('''
......k.kk.....
.....krkrrk....
....kkRrRrkk...
..kkwwwwwwwkk..
.kwwwwwwwwwwWk.
.kwwwwwwwwwwWk.
kwwwwwwwwwwwwWk
kwwwwwwwwwwwWWk
kwwwwwwwwwwwWWk
kwwwwwwwwwwwWWk
kWwwwwwwwwwWWWk
kWWwwwwwwwWWWVk
.kWWWWWWWWWWVk.
..kkWVVVVVVkk..''')},
 'mechon': {'frente': g('''
.......kk......
....kkkihk.....
...kiihhhhkk...
..kihhhhhhhhk..
.kihhhhhhhhhHk.
.kihhhhhhhhhHk.
kihhihhhhihhhHk
kihhshihhshhhHk
khhsshhshsshhHk
khhssksssksshHk
.khssksssksshk.
.kHspsssssps k.
..kssssssssk...
...kkSSSSkk....'''),'lado': g('''
......kk.......
..kkkkihk......
.kiihhhhhkkk...
kihhhhhhhhhhk..
kihhhhhhhhhhhk.
kihhhhhhhhihhk.
khhhhhhhhhshhk.
kHhhhhhihssshk.
kHhhhhhsssssk..
kHHhhhhskssksk.
.kHHhhsskssksk.
.kHHHhspssspk..
..kkHHsssssk...
....kkSSSkk....'''),'espalda': g('''
......kk.......
.....khikkk....
...kkhhhhiik...
..khhhhhhhhik..
.kihhhhhhhhhHk.
.kihhhhhhhhhHk.
kihhhhhhhhhhhHk
kihhhhhhhhhhhHk
khhhhhhhhhhhHHk
khhhhihhhhhhHHk
.khhhhhhhhhHHk.
.kHhhHhhhHhHHk.
..kHHkHHHkHHk..
...kk.kkk.kk...''')},
 'hongo': {'frente': g('''
.....kkkkk.....
...kknnnmmkk...
..knnqqmmmmMk..
.knnmqqmmmqmMk.
knnmmmmmmmmmmMk
knqmmmqqqmmmqMk
kmmmmmqqqmmmmMk
kMMMmmmmmmmMMMk
.kkkkSSSSSkkkk.
..kssksssksSk..
..kssksssksSk..
..kspssssspSk..
..kssssssssSk..
...kkSSSSSkk...'''),'lado': g('''
.....kkkkk.....
...kknnnmmkk...
..knnqqmmmmMk..
.knnmqqmmmqmMk.
knnmmmmmmmmmmMk
knqmmmmqqqmmmMk
kmmmmmmqqqmmmMk
kMMMmmmmmmmMMMk
.kkkkSSSSSkkkk.
..kSsssskssk...
..kSssssksssk..
..kSssssspssk..
..kSsssssssk...
...kkSSSSSkk...'''),'espalda': g('''
.....kkkkk.....
...kknnnmmkk...
..knnmmmqqmMk..
.knqmmmmqqmmMk.
knnmmmmmmmmmmMk
knmmqqqmmmmqmMk
kmmmqqqmmmmmmMk
kMMMmmmmmmmMMMk
.kkkkSSSSSkkkk.
..kssssssssSk..
..kssssssssSk..
..kssssssssSk..
..kSsssssssSk..
...kkSSSSSkk...''')}}
CUERPOS = {'frente': g('''
..kgggggGk..
.kcgggGGCdk.
ksccccccCCsk
kScccgccCdSk
.kkCCCCCdkk.'''),'lado': g('''
..kgggGk....
.kcccgGCk...
.kccssCCk...
.kccsSCdk...
..kCCCdk....'''),'espalda': g('''
..kGgggGGk..
.kccccccCdk.
kscccccCCdsk
kSccccCCddSk
.kkCCCCddkk.''')}
P_F = [g('''
..kbbkkbBk..
..kBBkkBBk..
..kkkkkkkk..'''), g('''
..kbbkkbBk..
..kkkkkBBk..
......kkkk..'''), g('''
..kbbkkbBk..
..kBBkkkkk..
..kkkk......''')]
P_L = [g('''
..kbbBk.....
..kBBBBk....
..kkkkkk....'''), g('''
..kbbkBBk...
.kBBk.kBBk..
.kkk...kkk..'''), g('''
...kbbBk....
..kkkBBBk...
....kkkkk...''')]
# por cuadro: (piernas, sube el cuerpo, baja la cabeza, pestañea)
CUADROS = [(0,0,0,0),(0,0,1,0),(0,0,0,1),(1,0,0,0),(0,1,0,0),(2,0,0,0),(0,1,0,0)]
rgb = lambda h: tuple(int(h[i:i+2],16) for i in (1,3,5))+(255,)
def pone(im, G, x, y, cierra=False):
    for j,l in enumerate(G):
        l=l.replace(' ','')
        for i,c in enumerate(l):
            if c=='.': continue
            im.putpixel((x+i,y+j), rgb(PAL[c]))
def ojos_cerrados(G):
    G=[l.replace(' ','') for l in G]; r=[list(l) for l in G]
    for i in range(1,len(r[9])-1):
        if r[9][i]=='k' and r[10][i]=='k' and r[9][i-1] in 'sp' and r[9][i+1] in 'spk' and 1<i<len(r[9])-1:
            r[9][i]='s'
            if r[10][i-1]=='s': r[10][i-1]='k'
    return [''.join(l) for l in r]
def cuadro(cab, vista, n):
    p,sube,baja,cierra=CUADROS[n]; im=Image.new('RGBA',(AN,AL)); lado=vista=='lado'
    pies=(P_L if lado else P_F); pone(im, pies[p] if not(lado and n==5) else pies[1], 5, PIE-3)
    pone(im, CUERPOS[vista], 5, PIE-8)
    if sube: pone(im, CUERPOS[vista], 5, PIE-9)  # al subir no queda hueco sobre las piernas
    c=CABEZAS[cab][vista]; c=ojos_cerrados(c) if cierra and vista!='espalda' else c
    pone(im, c, 3, PIE-21-sube+baja); return im
def arma():
    im=Image.new('RGBA',(15,9)); pone(im, g('''
...kkkkkkk.....
..kggggggGkkk..
.kgGkqekGGGGek.
.kGGkeEkGYYYek.
..kkkkkkkkkkk..
.kbBk..........
.kBBk..........
..kk...........'''),0,0); return im
PAL.update({'e':'#7fe6ff','E':'#3f9fd0'})
VISTAS=['frente','lado','espalda']
def tira(cab):  # 7 cuadros por 3 vistas
    im=Image.new('RGBA',(AN*7,AL*3))
    for v,V in enumerate(VISTAS):
        for n in range(7): im.paste(cuadro(cab,V,n),(n*AN,v*AL))
    return im
