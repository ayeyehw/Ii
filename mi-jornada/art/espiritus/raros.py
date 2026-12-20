import math, numpy as np
from motor import Hoja, hx
from formas import *

def koi_luna(fr, F=6):
    f = fr / F; h = Hoja(48, 30)
    velo_ = h.material(['#353276', '#4f4ca0', '#7774cc', '#a6a2ec', '#d6d2ff'], alfa=200)
    aletm = h.material(['#3b3a78', '#5c5aa6', '#8b88d4', '#c6c2f6'], alfa=230)
    body = h.material(['#28345e', '#41548c', '#6d84bf', '#a2b7e4', '#d3e0fb', '#f4f8ff'])
    panza = h.material(['#5a6aa0', '#94a8da', '#cddcfa', '#f6faff'])
    mancha = h.material(['#8a4f6a', '#c57a86', '#ec9f8e', '#ffc8a2', '#ffe9cc'])
    pos = cuerpo(h, (None, None, None), 10, 41, 15, 6.2, KOI, f, amp=1.3) if False else None
    # primero lo de atrás: el velo de la cola y la aleta de arriba
    yc0 = 15 + 1.3 * math.sin(TAU * f - 5) * 1.0
    velo(h, velo_, (13, yc0), 12, 7.0, f, olas=3.0, horquilla=0.28, onda=2.2)
    p = lambda tq: (10 + 31 * tq, 15 + 1.3 * math.sin(TAU * f - 5 * (1 - tq)) * (1 - tq) ** 1.5)
    a, b = p(0.36), p(0.72); fl = math.sin(TAU * f + 1) * 0.8
    aleta(h, aletm, [(a[0], a[1] - 4.5), (a[0] + 3, a[1] - 9 + fl), (b[0] - 3, b[1] - 8.5 + fl), (b[0] + 1, b[1] - 5)], 0.6)
    pos = cuerpo(h, (body, panza, mancha), 10, 41, 15, 6.2, KOI, f, amp=1.3, manchas=4.0, escamas=0.1)
    # aletas de abajo (delante)
    c = pos(0.7, 0.75); fl = math.sin(TAU * f + 2.2) * 1.2
    aleta(h, aletm, [(c[0], c[1] - 1), (c[0] - 5, c[1] + 4.5 + fl), (c[0] - 1.5, c[1] + 4 + fl), (c[0] + 2, c[1] + 0.5)], 0.55)
    d = pos(0.35, 0.8); fl = math.sin(TAU * f + 3) * 1.0
    aleta(h, aletm, [(d[0], d[1] - 1), (d[0] - 3.5, d[1] + 3.5 + fl), (d[0] + 1, d[1] + 0.5)], 0.5)
    h.pixel(); h.contorno('#141230')
    # detalles a pixel
    o = pos(0.9, -0.25); ojo(h, o[0], o[1], 1, iris='#ffe9a8')
    m = pos(0.62, -0.55)  # la marca de luna creciente en la frente
    for dx, dy in ((0, 0), (1, -1), (2, -1), (3, 0), (1, 0)): pass
    hc = pos(0.82, -0.62)
    for dx, dy, c in ((0, 0, '#fff4c4'), (1, -1, '#fff4c4'), (2, -1, '#ffffff'), (-1, 0, '#ffe48f')): h.px(hc[0] + dx, hc[1] + dy, c)
    # bigotes que se mecen
    bo = pos(1.0, 0.2); sw = math.sin(TAU * f) * 1.2
    linea(h, [(bo[0], bo[1]), (bo[0] + 2, bo[1] + 2 + sw * 0.5), (bo[0] + 3, bo[1] + 4 + sw)], '#e8e4ff')
    return h.img

def raya_vela(fr, F=6):  # raya vista desde arriba que lleva una vela encendida en la espalda
    f = fr / F; h = Hoja(48, 30)
    ala = h.material(['#3a1f3a', '#5c2f48', '#8a4450', '#b8645a', '#dc8c6e', '#f4b48a'])
    vientre = h.material(['#4a2a44', '#7a4458', '#a86668'])
    cola_m = h.material(['#2c1830', '#4c2a3c', '#704050'])
    cera = h.material(['#8a7a6a', '#c8b8a2', '#efe4d0', '#fffaf0'])
    llama = h.material(['#ff7a2a', '#ffb347', '#ffe48f', '#fffbe0'], emis=True, borde=False)
    cx, cy = 26, 16
    # la cola larga que latiguea
    pts = [(cx - 8 + 0, cy)] + [(cx - 8 - i * 2.2, cy + math.sin(TAU * f + i * 0.7) * (0.4 + i * 0.25)) for i in range(1, 9)]
    h.trazo(cola_m, pts, 1.6, 0.4, ancho_fin=0.6)
    # las alas: un rombo que ondula de punta a punta
    w = math.sin(TAU * f) * 2.2
    top = [(cx + 12, cy), (cx + 8, cy - 4), (cx + 3, cy - 9 - w * 0.4), (cx - 2, cy - 13 - w), (cx - 6, cy - 9 - w * 0.6), (cx - 9, cy - 3), (cx - 9, cy)]
    bot = [(cx - 9, cy), (cx - 9, cy + 3), (cx - 6, cy + 9 + w * 0.6), (cx - 2, cy + 13 + w), (cx + 3, cy + 9 + w * 0.4), (cx + 8, cy + 4)]
    def gr(X, Y):
        d = np.abs(Y - cy) / 12.0; ax = (X - cx) / 10.0
        return 0.75 - d * 0.55 - ax * 0.12 + 0.1 * np.cos(np.abs(Y - cy) * 1.3 - TAU * f) * d
    h.poli(ala, top + bot, grad=gr)
    h.elipse(vientre, cx + 2, cy, 5.5, 3.2, luz=0.6, base=-0.1)
    # cabeza con cuernitos (las aletas cefálicas)
    h.poli(ala, [(cx + 10, cy - 2), (cx + 13, cy - 3), (cx + 12, cy), (cx + 13, cy + 3), (cx + 10, cy + 2)], 0.55)
    # la vela de cera y su llama
    h.poli(cera, [(cx - 1, cy - 1), (cx + 1.5, cy - 1), (cx + 1.5, cy - 7), (cx - 1, cy - 7)], grad=lambda X, Y: 0.85 - (X - cx + 1) * 0.15)
    fl = [0, 0.6, 0.2, -0.4, -0.6, 0.1][fr % 6]
    h.poli(llama, [(cx - 1.2, cy - 7), (cx + 1.8, cy - 7), (cx + 1.3 + fl, cy - 10), (cx + 0.3 + fl * 1.6, cy - 13.5), (cx - 0.8 + fl, cy - 10)], grad=lambda X, Y: 0.15 + (cy - 7 - Y) * 0.12)
    h.pixel(); h.contorno('#1a0c1c'); h.brillo(80)
    # manchas que brillan en las alas (se encienden por turno)
    for i, (dx, dy) in enumerate(((-2, -7), (3, -5), (-2, 7), (3, 5), (-4, -3), (-4, 3))):
        c = '#ffd27a' if (i + fr) % 3 == 0 else '#e8955a'
        h.px(cx + dx, cy + dy + (math.sin(TAU * f) * 1.0 if abs(dy) > 5 else 0), c)
    h.px(cx + 12, cy - 1, '#120a14'); h.px(cx + 12, cy + 1, '#120a14')
    return h.img

def pez_nube(fr, F=6):  # una nube con cara de pez que llueve
    f = fr / F; h = Hoja(48, 30)
    nube = h.material(['#5a6a96', '#8094c4', '#a8bce6', '#cfdcf8', '#eef4ff', '#ffffff'])
    sombra = h.material(['#46547e', '#64769e', '#8498c4'])
    aleta = h.material(['#6a7cb0', '#9cb0e0', '#cfdcf8'], alfa=230)
    gota = h.material(['#4a7acc', '#7ab0f0', '#bfe0ff'], borde=False)
    infla = 1 + 0.05 * math.sin(TAU * f)
    cx, cy = 25, 13
    # la colita y las aletas, detrás
    sw = math.sin(TAU * f) * 1.5
    h.poli(aleta, [(cx - 11, cy + 1), (cx - 17, cy - 4 + sw), (cx - 15.5, cy + 1.5), (cx - 17, cy + 6 + sw), (cx - 11, cy + 3)], 0.6)
    h.poli(aleta, [(cx - 2, cy - 7 * infla), (cx + 1, cy - 11 + sw * 0.5), (cx + 4, cy - 7 * infla)], 0.6)
    # el cuerpo de nube: bolitas encimadas
    for (dx, dy, r) in ((-7, 2, 5.5), (-2, -2, 6.5), (4, -1, 6), (8, 2, 5), (0, 4, 6.5), (-5, 5, 4.5), (6, 5, 4.5)):
        h.elipse(nube, cx + dx * infla, cy + dy * infla, r * infla, r * 0.86 * infla, luz=1.0)
    h.elipse(sombra, cx + 1, cy + 8.5 * infla, 8.5, 1.8, luz=0.4)
    h.poli(aleta, [(cx + 3, cy + 6), (cx + 0, cy + 10 + sw * 0.6), (cx + 5, cy + 7.5)], 0.6)
    # las gotas que caen (se repiten cada 6 cuadros)
    for i, x in enumerate((-6, -1, 4, 9)):
        y = cy + 11 + ((fr * 2 + i * 3) % 7) * 1.0
        if y < 29: h.elipse(gota, cx + x, y, 0.65, 1.2, luz=0.5)
    h.pixel(); h.contorno('#1c2240')
    ojo(h, cx + 8, cy - 1, 1, iris='#5a6a96')
    h.px(cx + 9, cy + 1, '#9cb0e0')  # una lágrima
    h.px(cx + 9, cy + 2 + (fr % 3 == 0), '#7ab0f0')
    h.px(cx + 11, cy + 2, '#5a6a96')
    for dx, dy in ((-4, -4), (3, -5)): h.px(cx + dx, cy + dy, '#ffffff')
    return h.img

def caballito_runa(fr, F=6):  # caballito de mar de jade con una runa que se enciende
    f = fr / F; h = Hoja(48, 30)
    piel = h.material(['#14403c', '#1f6158', '#2f8a74', '#4cb08e', '#7fd6ae', '#c2f2d6'])
    aleta = h.material(['#2a7a70', '#5ac0b0', '#a6ecdc'], alfa=210)
    runa = h.material(['#7affd8', '#c8fff0', '#ffffff'], emis=True, borde=False)
    cx, cy = 24, 15; b = math.sin(TAU * f) * 0.8
    # la cola: baja y se enrolla hacia adelante
    pts = [(cx - 0.5, cy + 3 + b), (cx - 1.5, cy + 6 + b), (cx - 1.8, cy + 8.5 + b)]
    for i in range(16):
        a_ = math.pi + i * 0.36; r_ = 3.6 - i * 0.17
        pts.append((cx + 1.6 + math.cos(a_) * r_, cy + 9.5 + b + math.sin(a_) * -r_))
    h.trazo(piel, pts, 2.6, 0.45, ancho_fin=0.9)
    # el cuerpo curvo (panza hacia la derecha)
    h.elipse(piel, cx + 0.8, cy - 0.5 + b, 3.4, 5.2, rot=0.2, luz=1.0)
    h.elipse(piel, cx + 1.2, cy - 7 + b, 2.8, 2.6, luz=1.0)  # la cabeza
    h.poli(piel, [(cx + 2, cy - 8.6 + b), (cx + 9, cy - 8 + b), (cx + 9, cy - 6 + b), (cx + 3, cy - 5.5 + b)], grad=lambda X, Y: 0.55 - (Y - cy - b + 7) * 0.06)  # el hocico
    # la aleta de la espalda que vibra
    v = math.sin(TAU * f * 2) * 1.2
    h.poli(aleta, [(cx - 2.2, cy - 3 + b), (cx - 7 + v, cy - 1.5 + b), (cx - 6.5 - v, cy + 1.5 + b), (cx - 2.2, cy + 2 + b)], 0.6)
    # la corona de púas
    for i, dx in enumerate((-1, 1, 3)):
        h.poli(piel, [(cx + dx - 0.8, cy - 9 + b), (cx + dx + 0.2, cy - 12 + b - (i == 1)), (cx + dx + 1.2, cy - 9 + b)], 0.7)
    h.pixel(); h.contorno('#0a1e1c')
    # los anillos del cuerpo (rayitas)
    for k in range(-4, 4, 2): h.px(cx + 3, cy + k + b, '#1f6158')
    # la runa del pecho: se enciende de a poco
    br = ['#2f8a74', '#5ac0b0', '#a6ecdc', '#ffffff', '#a6ecdc', '#5ac0b0'][fr % 6]
    for dx, dy in ((0, 0), (0, 1), (0, 2), (1, 0), (-1, 1), (1, 2)): h.px(cx + dx, cy - 2 + dy + b, br)
    ojo(h, cx + 2, cy - 8 + b, 1, iris='#ffe48f')
    return h.img

def hoja_viva(fr, F=6):  # una hoja de otoño que decidió ser pez
    f = fr / F; h = Hoja(48, 30)
    hoja = h.material(['#3a4a18', '#5a7424', '#7ea030', '#a8c844', '#d4e870'])
    borde_ot = h.material(['#7a3416', '#b8561e', '#e08a2a', '#ffc04a'])
    tallo = h.material(['#4a3218', '#7a5428', '#a87a3a'])
    cx, cy = 25, 15; sw = math.sin(TAU * f)
    # la hoja: forma de gota alargada con la punta hacia adelante, que se dobla al nadar
    L = 22; pts_a, pts_b = [], []
    for i in range(25):
        q = i / 24; x = cx - L / 2 + L * q; hh = 6.2 * math.sin(math.pi * q) ** 0.8 * (0.7 + 0.3 * q)
        yb = cy + sw * 1.6 * (1 - q) ** 2 + math.sin(q * 6 + TAU * f) * 0.4
        pts_a.append((x, yb - hh)); pts_b.append((x, yb + hh * 0.9))
    h.poli(borde_ot, pts_a + pts_b[::-1], 0.6)
    inner_a = [(x, y + 1.3) for x, y in pts_a[2:-2]]; inner_b = [(x, y - 1.2) for x, y in pts_b[2:-2]]
    def gr(X, Y): return 0.7 - (Y - cy) * 0.07 + 0.08 * np.sin((X - cx) * 1.3 + (Y - cy) * 0.9)
    h.poli(hoja, inner_a + inner_b[::-1], grad=gr)
    # el tallo como cola
    h.trazo(tallo, [(cx - L / 2 + 0.5, cy + sw * 1.6), (cx - L / 2 - 3, cy + sw * 2.4 - 1), (cx - L / 2 - 6, cy + sw * 3 - 3)], 1.6, 0.5, ancho_fin=0.9)
    h.pixel(); h.contorno('#1a1e0a')
    # las nervaduras
    for i in range(int(cx - L / 2 + 2), int(cx + L / 2 - 2)):
        q = (i - (cx - L / 2)) / L; yb = cy + sw * 1.6 * (1 - q) ** 2
        h.px(i, yb, '#c8e070' if i % 2 else '#a8c844')
        if i % 4 == 0 and q < 0.8: h.px(i - 1, yb - 2, '#5a7424'); h.px(i - 1, yb + 2, '#5a7424'); h.px(i - 2, yb - 3, '#5a7424')
    # un agujerito de bicho y la cara
    h.px(cx - 3, cy - 3 + sw, (0, 0, 0, 0)); ojo(h, cx + 8, cy - 1, 1, iris='#ffe48f')
    h.px(cx + 10, cy + 1, '#3a4a18')
    return h.img

# ---------------- legendarios (64×40) ----------------
def ballena_farol(fr, F=6):  # ballenita azul con un farol colgando de la frente
    f = fr / F; h = Hoja(64, 40)
    piel = h.material(['#101a3e', '#1a2c5e', '#27437e', '#3a5e9e', '#5a82c0', '#86aadc'])
    panza = h.material(['#5a6e98', '#8aa0c4', '#b8cae6', '#e0eaf8'])
    cola_m = h.material(['#101a3e', '#1a2c5e', '#27437e', '#3a5e9e'])
    cana_m = h.material(['#2a2a3e', '#4a4a62'])
    luz = h.material(['#ff9a3a', '#ffc85a', '#ffe9a0', '#fffbe8'], emis=True, borde=False)
    perc = h.material(['#3a4a6a', '#6a7a96', '#a0aec4'])
    cx, cy = 34, 22; b = math.sin(TAU * f) * 0.7
    # la cola (aleta horizontal de ballena) que sube y baja
    ct = math.sin(TAU * f) * 3.2
    h.trazo(piel, [(cx - 14, cy + 1 + b), (cx - 20, cy + ct * 0.5), (cx - 23, cy + ct * 0.8)], 6, 0.45, ancho_fin=3)
    h.poli(cola_m, [(cx - 23, cy + ct * 0.8), (cx - 28, cy - 4 + ct), (cx - 30, cy - 3 + ct), (cx - 25, cy + ct * 0.9), (cx - 30, cy + 5 + ct), (cx - 28, cy + 6 + ct), (cx - 23, cy + 1 + ct * 0.8)], 0.5)
    # el cuerpo grande y la cabeza cuadradita
    h.elipse(piel, cx, cy + b, 16, 10, luz=1.0)
    h.elipse(piel, cx + 9, cy - 1 + b, 9, 9.5, luz=1.0)
    # la panza con pliegues
    m = h.elipse(panza, cx + 2, cy + 6 + b, 15, 4.6, luz=0.7)
    pl = m & (((h.Y - (cy + 4 + b)) % 2.2) < 0.7) & (h.Y > cy + 3.5 + b)
    h.campo(panza, pl, 0.2)
    # la aleta del pecho
    a = math.sin(TAU * f + 1) * 1.5
    h.poli(cola_m, [(cx + 3, cy + 5 + b), (cx - 3, cy + 11 + a + b), (cx + 1, cy + 11 + a + b), (cx + 6, cy + 6 + b)], 0.45)
    # la caña de la frente y el farol que se mece
    sw = math.sin(TAU * f + 0.6) * 1.6
    tip = (cx + 20 + sw, cy - 8 + b)
    h.trazo(cana_m, [(cx + 10, cy - 10 + b), (cx + 15, cy - 15 + b), (cx + 19 + sw * 0.6, cy - 14 + b), tip], 1.0, 0.4)
    h.poli(cana_m, [(tip[0] - 2, tip[1]), (tip[0] + 2, tip[1]), (tip[0] + 1.5, tip[1] + 1.2), (tip[0] - 1.5, tip[1] + 1.2)], 0.5)
    h.elipse(luz, tip[0], tip[1] + 3.4, 2.4, 2.6, luz=0.5, base=0.25 + 0.1 * math.sin(TAU * f * 2))
    # percebes
    for dx, dy in ((-6, -8), (-3, -9), (2, -9.5)): h.elipse(perc, cx + dx, cy + dy + b, 1.2, 0.9, luz=0.8)
    h.pixel(); h.contorno('#080c20'); h.brillo(90)
    ojo(h, cx + 13, cy + 1 + b, 1, iris='#ffe9a0')
    h.px(cx + 17, cy + 5 + b, '#101a3e'); h.px(cx + 16, cy + 5 + b, '#101a3e'); h.px(cx + 15, cy + 5 + b, '#101a3e')  # la sonrisa
    # el resoplido: burbujitas que suben
    for i in range(3):
        y = cy - 12 - ((fr + i * 2) % 6) * 2 + b
        if y > 1: h.px(cx + 6 + (i % 2), y, '#bfe0ff' if i else '#ffffff')
    # brillo del farol sobre la cara
    h.px(cx + 17, cy - 3 + b, '#ffc85a')
    return h.img

def koi_jotun(fr, F=6):  # koi de hielo de Jötunheim: escamas de escarcha, cuernos de cristal y aliento frío
    f = fr / F; h = Hoja(64, 40)
    velo_m = h.material(['#2a4a7a', '#4a7ab0', '#7ab0dc', '#b4dcf4', '#e8f8ff'], alfa=205)
    aletm = h.material(['#2a4a7a', '#5a8cc0', '#9ccce8', '#dcf4ff'], alfa=225)
    body = h.material(['#1a2a54', '#28467e', '#3e6aa8', '#64a0d2', '#9cd0ee', '#d4f0ff'])
    panza = h.material(['#5a86b4', '#94c4e4', '#cce8f8', '#f4fcff'])
    escarcha = h.material(['#7ab4dc', '#bfe4f8', '#f0fcff', '#ffffff'])
    hielo = h.material(['#5aa0d0', '#9ad8f4', '#d4f4ff', '#ffffff'], emis=True)
    x0, x1, cy = 14, 54, 20
    yc0 = cy + 1.4 * math.sin(TAU * f - 5)
    velo(h, velo_m, (16, yc0), 15, 8.5, f, olas=2.6, horquilla=0.3, onda=2.6)
    p = lambda tq: (x0 + (x1 - x0) * tq, cy + 1.4 * math.sin(TAU * f - 5 * (1 - tq)) * (1 - tq) ** 1.5)
    a, c = p(0.3), p(0.7); fl = math.sin(TAU * f + 1) * 1.0
    # aleta de arriba con puntas de hielo
    h.poli(aletm, [(a[0], a[1] - 6), (a[0] + 2, a[1] - 11 + fl), (a[0] + 7, a[1] - 13 + fl), (c[0] - 4, c[1] - 12 + fl), (c[0], c[1] - 7)], 0.6)
    pos = cuerpo(h, (body, panza, escarcha), x0, x1, cy, 8.4, KOI, f, amp=1.4, manchas=7.0, escamas=0.12)
    # aletas de abajo
    d = pos(0.68, 0.8); fl = math.sin(TAU * f + 2.2) * 1.4
    h.poli(aletm, [(d[0], d[1] - 1), (d[0] - 7, d[1] + 6 + fl), (d[0] - 2, d[1] + 5.5 + fl), (d[0] + 2.5, d[1] + 0.5)], 0.55)
    e = pos(0.32, 0.85)
    h.poli(aletm, [(e[0], e[1] - 1), (e[0] - 4.5, e[1] + 4.5 + fl * 0.7), (e[0] + 1.5, e[1] + 0.5)], 0.5)
    # los cuernos de cristal
    hd = pos(0.84, -0.8)
    h.poli(hielo, [(hd[0] - 2, hd[1] + 1), (hd[0] - 5, hd[1] - 7), (hd[0] - 3.5, hd[1] - 7.5), (hd[0] + 0.5, hd[1] + 0.5)], grad=lambda X, Y: 0.4 + (hd[1] - Y) * 0.06)
    h.poli(hielo, [(hd[0] + 1, hd[1] + 1), (hd[0] + 1.5, hd[1] - 6), (hd[0] + 3, hd[1] - 5.5), (hd[0] + 3, hd[1] + 1)], grad=lambda X, Y: 0.3 + (hd[1] - Y) * 0.06)
    # cresta de esquirlas en la espalda
    for tq in (0.42, 0.5, 0.58):
        q = pos(tq, -0.95); h.poli(hielo, [(q[0] - 1.2, q[1] + 0.5), (q[0] + 0.2, q[1] - 3.5), (q[0] + 1.4, q[1] + 0.5)], 0.6)
    h.pixel(); h.contorno('#0a1430'); h.brillo(70)
    o = pos(0.9, -0.25); ojo(h, o[0], o[1], 1, iris='#e8f8ff')
    bo = pos(1.0, 0.25); sw = math.sin(TAU * f) * 1.3
    linea(h, [(bo[0], bo[1]), (bo[0] + 3, bo[1] + 2 + sw * 0.5), (bo[0] + 4, bo[1] + 5 + sw)], '#d4f0ff')
    # el aliento: copos que salen de la boca
    for i in range(4):
        k = (fr + i * 1.5) % 6 / 6.0
        h.px(bo[0] + 2 + k * 7, bo[1] - 2 - k * 4 + math.sin(i + k * 6) * 1.2, '#ffffff' if k < 0.5 else '#9ad8f4')
    return h.img

def sierpe_yunque(fr, F=6):  # sierpe de hierro forjado con grietas de metal fundido y cabeza de yunque
    f = fr / F; h = Hoja(64, 40)
    hierro = h.material(['#14121a', '#24202c', '#3a3442', '#58505e', '#7a7280', '#a49aa6'])
    fundido = h.material(['#c83a1a', '#ff7a2a', '#ffb347', '#ffe48f'], emis=True, borde=False)
    chispa = h.material(['#ffb347', '#ffe48f', '#fffbe0'], emis=True, borde=False)
    cyb = 21
    yw = lambda x: cyb + math.sin(x * 0.2 - TAU * f) * 4.2 * min(1, (x + 2) / 22)
    # las placas del cuerpo, de la cola a la cabeza
    xs = list(range(4, 50, 3))
    for i, x in enumerate(xs):
        r = 1.2 + 3.6 * min(1, i / 9)
        if x > 44: r = 4.4
        h.elipse(fundido, x + 1.9, yw(x + 1.9), r * 0.7, r * 1.08, luz=0.3, base=0.25)
        h.elipse(hierro, x, yw(x), r * 0.9, r, luz=1.0)
    # la cabeza de yunque: un bloque con cuerno (bigornia) hacia adelante
    hx_, hy = 52, yw(48) - 1
    h.poli(hierro, [(hx_ - 5, hy - 5), (hx_ + 4, hy - 5), (hx_ + 6, hy - 3), (hx_ + 12, hy - 3), (hx_ + 6, hy - 1), (hx_ + 5, hy + 3), (hx_ + 2, hy + 4), (hx_ - 5, hy + 4)],
           grad=lambda X, Y: 0.75 - (Y - hy + 5) * 0.06)
    h.poli(fundido, [(hx_ + 4, hy + 1.5), (hx_ + 8, hy + 0.5), (hx_ + 5, hy + 3)], 0.4)  # la boca con brasas
    # la cresta de chispas
    for i, x in enumerate(xs[3:-1]):
        if (i + fr) % 2 == 0: h.elipse(chispa, x, yw(x) - 4.8 - (i % 2), 0.8, 1.3, luz=0.2, base=0.4)
    h.pixel(); h.contorno('#08060c', mezcla=0.7); h.brillo(95)
    # el ojo de brasa
    h.px(hx_ + 1, hy - 2, '#ffe48f'); h.px(hx_ + 2, hy - 2, '#ff7a2a')
    # chispas que saltan
    for i in range(5):
        k = ((fr + i * 1.3) % 6) / 6.0; x = 12 + i * 8 + k * 3
        h.px(x, yw(x) - 6 - k * 10, '#ffe48f' if k < 0.5 else '#ff7a2a')
    return h.img

# ---------------- míticos (88×56) ----------------
def ojo_estanque(fr, F=6):  # un ojo enorme con párpados de carne y tentáculos que se retuercen
    f = fr / F; h = Hoja(88, 56)
    carne = h.material(['#2a0a1e', '#4a1430', '#6e2244', '#963458', '#c04e70', '#e27a92'])
    tent = h.material(['#2a0a1e', '#4a1430', '#6e2244', '#963458', '#b8486a'])
    ventosa = h.material(['#c86a86', '#f0a0b4', '#ffd0dc'])
    blanco = h.material(['#a8909a', '#d4c0c4', '#f0e4e2', '#fffaf6'])
    iris = h.material(['#5a0a2a', '#a01e4a', '#e0426a', '#ff7a98', '#ffc0cc'], emis=True)
    pupila = h.material(['#06020a', '#140812'], borde=False)
    cx, cy = 44, 22; b = math.sin(TAU * f) * 1.0
    # los tentáculos, detrás, colgando y retorciéndose
    for i in range(7):
        bx = cx - 15 + i * 5; ph = i * 1.1
        pts = [(bx, cy + 8 + b)]
        for j in range(1, 10):
            pts.append((bx + math.sin(TAU * f + ph + j * 0.55) * (0.5 + j * 0.45) + (i - 3) * j * 0.35, cy + 8 + b + j * 2.5))
        h.trazo(tent, pts, 3.4 - abs(i - 3) * 0.2, 0.5, ancho_fin=0.8)
        for j in (2, 4, 6):  # las ventosas
            x, y = pts[j]; h.elipse(ventosa, x + 0.6, y, 0.7, 0.6, luz=0.5)
    # la masa de carne que rodea el ojo
    h.elipse(carne, cx, cy + 2 + b, 21, 15, luz=1.0)
    for (dx, dy, r) in ((-16, 6, 7), (16, 6, 7), (-10, -10, 6), (10, -10, 6)): h.elipse(carne, cx + dx, cy + dy + b, r, r * 0.85, luz=1.0)
    # el ojo: blanco con venas, iris y pupila que se dilata
    h.elipse(blanco, cx, cy + b, 14, 11, luz=1.0)
    look = math.sin(TAU * f) * 2.2
    h.elipse(iris, cx + look, cy + b, 7.2, 7.2, luz=0.6, base=0.05)
    pr = 2.6 + 1.2 * (0.5 + 0.5 * math.sin(TAU * f * 2))
    h.elipse(pupila, cx + look, cy + b, pr * 0.62, pr * 1.25, luz=0.2)
    # los párpados (se entrecierran un poco en un cuadro)
    cierra = 3.5 if fr == 3 else 0
    h.poli(carne, [(cx - 16, cy + b), (cx - 10, cy - 11 + cierra + b), (cx, cy - 13 + cierra * 1.3 + b), (cx + 10, cy - 11 + cierra + b), (cx + 16, cy + b), (cx + 13, cy - 8 + b), (cx, cy - 10 + cierra + b), (cx - 13, cy - 8 + b)],
           grad=lambda X, Y: 0.7 - (Y - cy + 12) * 0.04)
    h.poli(carne, [(cx - 16, cy + b), (cx - 11, cy + 10 + b), (cx, cy + 12 + b), (cx + 11, cy + 10 + b), (cx + 16, cy + b), (cx + 12, cy + 8 + b), (cx, cy + 9.5 + b), (cx - 12, cy + 8 + b)],
           grad=lambda X, Y: 0.45 - (Y - cy) * 0.03)
    h.pixel(); h.contorno('#12030c', mezcla=0.6); h.brillo(80)
    # venas rojas en el blanco
    for (sx, sy, dx, dy) in ((-12, -2, 1, 0.3), (-11, 3, 1, -0.2), (11, -3, -1, 0.4), (12, 2, -1, -0.3), (-6, -8, 0.4, 1), (6, 8, -0.4, -1)):
        for k in range(4): h.px(cx + sx + dx * k, cy + sy + dy * k + b + (k % 2) * 0.4, '#c0405a' if k < 3 else '#e08a9a')
    # los brillos del ojo
    h.px(cx + look - 3, cy - 3 + b, '#ffffff'); h.px(cx + look - 2, cy - 3 + b, '#ffffff'); h.px(cx + look - 3, cy - 2 + b, '#ffffff')
    h.px(cx + look + 3, cy + 3 + b, '#ffd0dc')
    # motas que flotan alrededor
    for i in range(6):
        a = TAU * (f + i / 6); r = 26 + (i % 2) * 6
        h.px(cx + math.cos(a) * r, cy + math.sin(a) * r * 0.55 + b, '#ff7a98' if i % 2 else '#ffc0cc')
    return h.img

def carpa_reina(fr, F=6):  # la carpa reina: koi enorme de oro y carmesí, con corona, velos dobles y perlas
    f = fr / F; h = Hoja(88, 56)
    velo1 = h.material(['#6a1426', '#a82a3a', '#d8504e', '#f48a6a', '#ffc4a0'], alfa=195)
    velo2 = h.material(['#8a5a14', '#c08a2a', '#e8b84a', '#ffe08a', '#fff6d0'], alfa=170)
    aletm = h.material(['#7a1a2a', '#b83a44', '#e06a5e', '#ffa88a'], alfa=220)
    body = h.material(['#5a1a14', '#8a3018', '#c05a1e', '#e8902a', '#fcc248', '#fff0a0'])
    panza = h.material(['#b8762a', '#e8b04a', '#fcdc88', '#fff6d6'])
    mancha = h.material(['#5a0a1a', '#8a1428', '#c02a3a', '#e8505a', '#ff8a86'])
    oro = h.material(['#8a5a14', '#c89028', '#f4c848', '#fff0a0'], emis=True)
    perla = h.material(['#b8b0c8', '#e4dcf0', '#ffffff'])
    joya = h.material(['#5a0a4a', '#a0207a', '#e05ab0', '#ffb0e4'], emis=True, borde=False)
    x0, x1, cy = 22, 76, 26
    yc0 = cy + 1.8 * math.sin(TAU * f - 5)
    # dos velos de cola: uno dorado más largo atrás y uno carmesí encima
    velo(h, velo2, (24, yc0), 23, 13, f + 0.08, olas=2.4, horquilla=0.25, onda=3.6)
    velo(h, velo1, (24, yc0), 19, 11, f, olas=2.8, horquilla=0.3, onda=3.0)
    p = lambda tq: (x0 + (x1 - x0) * tq, cy + 1.8 * math.sin(TAU * f - 5 * (1 - tq)) * (1 - tq) ** 1.5)
    a, c = p(0.25), p(0.72); fl = math.sin(TAU * f + 1) * 1.6
    # aleta dorsal larga en velo
    h.poli(velo1, [(a[0], a[1] - 8), (a[0] + 3, a[1] - 16 + fl), (a[0] + 12, a[1] - 20 + fl), (c[0] - 6, c[1] - 18 + fl * 1.2), (c[0] - 1, c[1] - 14 + fl), (c[0] + 2, c[1] - 10)], grad=lambda X, Y: 0.55 + 0.12 * np.cos((X - a[0]) * 0.9))
    pos = cuerpo(h, (body, panza, mancha), x0, x1, cy, 11.5, KOI, f, amp=1.8, manchas=11.0, escamas=0.11)
    # aletas de abajo en velo
    d = pos(0.68, 0.8); fl = math.sin(TAU * f + 2.2) * 2.0
    h.poli(aletm, [(d[0], d[1] - 1), (d[0] - 10, d[1] + 10 + fl), (d[0] - 4, d[1] + 10.5 + fl), (d[0] + 3, d[1] + 1)], 0.55)
    e = pos(0.36, 0.85)
    h.poli(aletm, [(e[0], e[1] - 1), (e[0] - 7, e[1] + 8 + fl * 0.7), (e[0] - 2, e[1] + 7.5 + fl * 0.7), (e[0] + 2, e[1] + 0.5)], 0.5)
    # el collar de perlas
    for k in range(6):
        q = pos(0.74 - k * 0.012, -0.5 + k * 0.32); h.elipse(perla, q[0], q[1], 1.1, 1.1, luz=1.0)
    # la corona
    hd = pos(0.86, -0.95)
    h.poli(oro, [(hd[0] - 6, hd[1] + 1), (hd[0] - 6, hd[1] - 5), (hd[0] - 4, hd[1] - 2), (hd[0] - 2, hd[1] - 7), (hd[0], hd[1] - 2.5), (hd[0] + 2, hd[1] - 7), (hd[0] + 4, hd[1] - 2), (hd[0] + 6, hd[1] - 5), (hd[0] + 6, hd[1] + 1)],
           grad=lambda X, Y: 0.85 - (Y - hd[1] + 6) * 0.05)
    h.elipse(joya, hd[0], hd[1] - 1.5, 1.3, 1.3, luz=0.6, base=0.2)
    h.pixel(); h.contorno('#1a0608', mezcla=0.6); h.brillo(75)
    o = pos(0.91, -0.22); ojo(h, o[0], o[1], 1, iris='#ffe08a')
    h.px(o[0] - 1, o[1] - 2, '#1a0608'); h.px(o[0], o[1] - 2, '#1a0608'); h.px(o[0] + 1, o[1] - 2, '#1a0608')  # una ceja severa
    # bigotes largos de reina
    bo = pos(1.0, 0.3); sw = math.sin(TAU * f) * 1.6
    linea(h, [(bo[0], bo[1]), (bo[0] + 3, bo[1] + 2), (bo[0] + 6, bo[1] + 5 + sw * 0.5), (bo[0] + 7, bo[1] + 9 + sw)], '#ffe08a')
    linea(h, [(bo[0] - 1, bo[1] - 2), (bo[0] + 3, bo[1] - 2 + sw * 0.3), (bo[0] + 7, bo[1] + sw * 0.6)], '#fcc248')
    # destellos que giran alrededor
    for i in range(5):
        a = TAU * (f + i / 5); x = 48 + math.cos(a) * 34; y = 26 + math.sin(a) * 20
        h.px(x, y, '#fff6d0'); h.px(x + 1, y, '#ffe08a') if i % 2 else None
    return h.img
