# Espíritus nuevos del estanque (muestras para proponer). Mismo motor que raros.py.
import math, numpy as np
from motor import Hoja, hx
from formas import *

def carbonilla(fr, F=4):  # común de la fragua: un pececito de carbón con grietas de brasa que respiran
    f = fr / F; h = Hoja(32, 22)
    carbon = h.material(['#151219', '#231e28', '#352d38', '#4b4150', '#625668'])
    aletm = h.material(['#1c1820', '#2e2832', '#463c48'])
    sw = math.sin(TAU * f) * 1.3; cy = 11
    h.poli(aletm, [(8, cy), (3, cy - 4 + sw), (4.5, cy), (3, cy + 4 + sw), (8, cy + 1)], 0.5)
    h.poli(aletm, [(13, cy - 3), (15, cy - 6.5 + sw * 0.4), (19, cy - 3.5)], 0.55)
    pos = cuerpo(h, (carbon, None, None), 7, 26, cy, 4.6, ELIPSE, f, amp=0.9, escamas=0.18)
    h.pixel(); h.contorno('#08060a')
    vivo = 0.5 + 0.5 * math.sin(TAU * f)
    brasa = ['#7a2410', '#c4461a', '#ff7a2a', '#ffb347'][int(vivo * 3.99)]
    for a, b, c in (((0.3, -0.3), (0.4, 0.05), (0.47, -0.15)), ((0.55, 0.4), (0.62, 0.05), (0.7, 0.2)), ((0.6, -0.55), (0.66, -0.3), (0.74, -0.45))):
        linea(h, [pos(*a), pos(*b), pos(*c)], brasa)
    x, y = pos(0.48, 0.0); h.px(x, y, '#ffe48f' if vivo > 0.6 else brasa)
    o = pos(0.86, -0.2); h.px(o[0], o[1], '#ff9a3a'); h.px(o[0], o[1] - 1, '#ffe48f')
    if fr % 2 == 0: h.px(pos(0.6, -1.4)[0], pos(0.6, -1.4)[1] - 1, '#ff7a2a')  # una chispa que se escapa
    return h.img

def goteron(fr, F=4):  # común de la lluvia: una gota que se cayó del tejado y le salió cola
    f = fr / F; h = Hoja(32, 22)
    agua = h.material(['#2a4c8c', '#3f6fb8', '#64a0e0', '#9ccdf6', '#d6f0ff'], alfa=225)
    cola = h.material(['#305aa0', '#5590d4', '#8cc4f0'], alfa=210)
    cx, cy = 18, 12; e = 1 + 0.06 * math.sin(TAU * f)
    sw = math.sin(TAU * f) * 1.5
    h.poli(cola, [(cx - 5, cy), (cx - 11, cy - 4 + sw), (cx - 9.5, cy + 0.5), (cx - 11, cy + 4 + sw), (cx - 5, cy + 2)], 0.55)
    h.elipse(agua, cx, cy + 1, 5.6 * e, 5.0 / e, luz=1.0)
    h.poli(agua, [(cx - 3.2, cy - 2.5), (cx - 2.5 + sw * 0.3, cy - 9.5), (cx + 2.8, cy - 3.2)], grad=lambda X, Y: 0.85 - (Y - cy + 9) * 0.03)
    h.pixel(); h.contorno('#0e1a36', mezcla=0.45)
    h.px(cx - 2, cy - 2, '#ffffff'); h.px(cx - 3, cy - 1, '#e6f6ff')
    ojo(h, cx + 3, cy + 1, 1, iris='#2a4c8c')
    if fr in (1, 2): h.px(cx + 1, cy + 7, '#9ccdf6')  # gotea
    return h.img

def pez_almohada(fr, F=6):  # rara de los sueños: una almohada con aletas que nunca termina de despertar
    f = fr / F; h = Hoja(48, 30)
    tela = h.material(['#5a4a7a', '#7d6aa2', '#a594c8', '#cbbde6', '#ece4fa', '#fffaff'])
    funda = h.material(['#8a6a5a', '#b8907a', '#e2bca2', '#f8dcc4'])
    borla = h.material(['#a8486a', '#d06a8a', '#f29ab2'])
    aletm = h.material(['#6c5a92', '#9a88c4', '#cbbde6'], alfa=220)
    resp = 1 + 0.045 * math.sin(TAU * f); cx, cy = 23, 16
    sw = math.sin(TAU * f) * 1.6
    h.poli(aletm, [(cx - 11, cy), (cx - 18, cy - 5 + sw), (cx - 16, cy + 0.5), (cx - 18, cy + 6 + sw), (cx - 11, cy + 2)], 0.55)
    w, hh = 12 * resp, 7.5 / resp ** 0.5
    # el cuerpo: un rectángulo inflado, más hundido al medio
    pts = []
    for i in range(48):
        a = TAU * i / 48; c, s = math.cos(a), math.sin(a)
        r = 1 / (abs(c) ** 4 + abs(s) ** 4) ** 0.25
        dent = 1 - 0.1 * abs(math.sin(2 * a)) ** 3
        pts.append((cx + w * c * r * dent, cy + hh * s * r * dent))
    h.poli(tela, pts, grad=lambda X, Y: 0.9 - (Y - cy + hh) / (2 * hh) * 0.55 - (X - cx) * 0.012 - 0.18 * (np.abs(X - cx) / w) ** 4)
    # la funda bordada en la mitad de abajo
    h.poli(funda, [(cx - w * 0.82, cy + hh * 0.35), (cx + w * 0.82, cy + hh * 0.35), (cx + w * 0.75, cy + hh * 0.75), (cx - w * 0.75, cy + hh * 0.75)], 0.6)
    h.poli(aletm, [(cx + 2, cy + hh * 0.7), (cx - 1, cy + hh + 3 + sw * 0.5), (cx + 5, cy + hh + 1)], 0.6)
    h.pixel(); h.contorno('#1c1430')
    for sx in (-1, 1):  # borlas de las esquinas que se mecen
        for sy in (-1, 1):
            bx, by = cx + sx * w * 0.92, cy + sy * hh * 0.86; s2 = int(round(math.sin(TAU * f + sx + sy) * 0.6))
            h.px(bx + sx, by + sy, '#f29ab2'); h.px(bx + sx * 2, by + sy * 2 + s2, '#d06a8a'); h.px(bx + sx * 2, by + sy * 3 + s2, '#a8486a')
    # costura de punto y el ojo dormido
    for x in range(int(cx - w * 0.7), int(cx + w * 0.7), 2): h.px(x, cy - hh * 0.62, '#8a78b4')
    ex, ey = cx + w * 0.55, cy - 1
    for dx in (-1, 0, 1): h.px(ex + dx, ey + (dx == 0), '#2a1e44')
    h.px(ex + 2, ey + 3, '#d06a8a'); h.px(ex + 3, ey + 3, '#d06a8a')  # cachetito
    # las zetas que suben del sueño
    for i in range(2):
        q = ((fr + i * 3) % 6) / 6.0; zx, zy = cx + w * 0.6 + 2 + q * 5, cy - hh - 1 - q * 7
        col = '#ece4fa' if q < 0.7 else '#a594c8'
        if zy > 0:
            for dx, dy in ((0, 0), (1, 0), (2, 0), (1, 1), (0, 2), (1, 2), (2, 2)): h.px(zx + dx, zy + dy, col)
    return h.img

def sin_cara(fr, F=6):  # legendaria de la luna roja: larga, pálida, sin ojos; la boca la tiene de lado
    f = fr / F; h = Hoja(64, 40)
    piel = h.material(['#5c4a4c', '#8a7472', '#b4a29a', '#d8cbbf', '#efe6da', '#fffaf2'])
    vena = h.material(['#5a0c18', '#8c1424', '#c02a34'])
    jir = h.material(['#3e2a30', '#6a4a4e', '#946e6c', '#bba29a'], alfa=215)
    boca = h.material(['#1a0408', '#3c0a12', '#6a1420'], borde=False)
    cy = 20; abre = 0.5 + 0.5 * math.sin(TAU * f)
    LARGA = lambda t: np.sqrt(np.clip(1 - (2 * t - 1) ** 2, 0, 1)) ** 0.55 * (0.5 + 0.5 * np.clip(t * 1.6, 0, 1))
    p = lambda tq: (6 + 50 * tq, cy + 2.6 * math.sin(TAU * f - 6.5 * (1 - tq)) * (1 - tq) ** 1.3)
    # jirones de aleta, arriba y abajo, rotos
    for side in (-1, 1):
        pts = []
        for i in range(13):
            tq = 0.08 + i * 0.065; x, y = p(tq); rot = (1.0 if i % 3 else 0.35)
            pts.append((x, y + side * (4.2 + (3.6 if i % 2 else 0.6) * rot + 1.2 * math.sin(TAU * f + i * 0.9))))
        base = [(p(t)[0], p(t)[1] + side * 2.5) for t in np.linspace(0.86, 0.08, 10)]
        h.poli(jir, pts + base, 0.55)
    h.poli(jir, [(p(0)[0] + 1, p(0)[1]), (p(0)[0] - 6, p(0)[1] - 6 + math.sin(TAU * f) * 2), (p(0)[0] - 3, p(0)[1]), (p(0)[0] - 7, p(0)[1] + 5 + math.sin(TAU * f) * 2)], 0.5)
    pos = cuerpo(h, (piel, None, None), 6, 56, cy, 6.4, LARGA, f, amp=2.6, k=6.5)
    # la boca vertical en el costado, que se abre y se cierra
    bx, by = pos(0.62, 0.0); alto = 2.2 + 4.0 * abre; ancho = 0.8 + 1.9 * abre
    h.elipse(boca, bx, by, ancho, alto, luz=0.3)
    h.pixel(); h.contorno('#140608')
    # venas rojas que laten
    late = '#c02a34' if abre > 0.5 else '#8c1424'
    for (t0, v0, t1, v1) in ((0.2, -0.3, 0.42, -0.55), (0.25, 0.35, 0.5, 0.6), (0.7, -0.6, 0.85, -0.3), (0.74, 0.5, 0.9, 0.2)):
        a, b = pos(t0, v0), pos(t1, v1); linea(h, [a, b], late)
    # dientes alrededor de la boca
    bx, by = int(round(bx)), int(round(by)); a2, w2 = int(round(alto)), int(round(ancho))
    for yy in range(by - a2 + 1, by + a2):
        h.px(bx - w2, yy, '#fffaf2' if yy % 2 else '#3c0a12')
        if w2 >= 1: h.px(bx + w2, yy, '#efe6da' if yy % 2 == 0 else '#3c0a12')
    if abre > 0.3: h.px(bx, by, '#c02a34')
    # la cara: lisa, solo una hendidura donde debería ir el ojo
    o = pos(0.93, -0.15); h.px(o[0], o[1], '#b4a29a'); h.px(o[0] - 1, o[1], '#8a7472')
    if fr in (2, 3):  # una gota roja que se le cae
        g = pos(0.62, 1.2); h.px(g[0], g[1] + 1 + (fr == 3), '#c02a34')
    return h.img

MUESTRAS = ['carbonilla', 'goteron', 'pez_almohada', 'sin_cara']

# ================= DE LA FRAGUA =================
def pez_escoria(fr, F=4):  # común: un grumo de escoria que flota sin saber cómo
    f = fr / F; h = Hoja(32, 22)
    esc = h.material(['#2a2422', '#433a34', '#5e5248', '#7c6e60', '#9a8a78'])
    mancha = h.material(['#3a2c26', '#5a4232', '#7a5a40'])
    aletm = h.material(['#3a302a', '#5a4c40', '#7c6c5c'])
    cy = 11; sw = math.sin(TAU * f) * 1.2
    h.poli(aletm, [(9, cy), (4, cy - 3.5 + sw), (5.5, cy + 0.5), (4, cy + 4 + sw), (9, cy + 1.5)], 0.5)
    pos = cuerpo(h, (esc, None, mancha), 8, 25, cy, 5.2, ELIPSE, f, amp=0.7, manchas=2.0)
    for dx, dy, r in ((13, -4.2, 1.6), (18, -4.6, 1.4), (21, 4.4, 1.3)): h.elipse(esc, dx, cy + dy, r, r * 0.9, luz=1.0)  # grumos
    h.pixel(); h.contorno('#0e0a08')
    for t, v in ((0.3, -0.2), (0.5, 0.35), (0.62, -0.4), (0.4, 0.5)):  # agujeritos de burbuja
        x, y = pos(t, v); h.px(x, y, '#1e1816')
    x, y = pos(0.55, 0.05); h.px(x, y, '#ff7a2a' if fr % 2 else '#c4461a')  # un poro que sigue caliente
    o = pos(0.86, -0.25); ojo(h, o[0], o[1], 1, iris='#c8b8a2')
    return h.img

def clavo_nadador(fr, F=4):  # poco común: un clavo doblado que se escapó del yunque
    f = fr / F; h = Hoja(32, 22)
    hierro = h.material(['#2a2a34', '#454654', '#6a6c7c', '#9a9cac', '#cfd0dc'])
    oxido = h.material(['#5a2a14', '#8a4420', '#b8662e'])
    aletm = h.material(['#3a3c4a', '#6a6c7c', '#9a9cac'], alfa=220)
    cy = 11; sw = math.sin(TAU * f) * 1.4
    pts = [(24, cy), (19, cy + 0.3 * sw), (13, cy - 0.6 + 0.6 * sw), (9, cy - 2.5 + sw)]
    h.trazo(hierro, pts, 3.2, 0.6, ancho_fin=1.4)
    h.poli(aletm, [(9, cy - 2.5 + sw), (4, cy - 6 + sw * 1.4), (6, cy - 2 + sw), (4.5, cy + 1.5 + sw * 1.4)], 0.55)
    h.elipse(hierro, 25, cy, 1.8, 4.4, luz=1.0)  # la cabeza del clavo
    h.pixel(); h.contorno('#0c0c14')
    for x, y in ((15, cy - 1), (20, cy + 1), (17, cy)): h.px(x, y, '#8a4420')
    ojo(h, 26, cy - 1, 1, iris='#ffb347')
    if fr == 0: h.px(25, cy - 3, '#ffffff')
    return h.img

def lucio_fuelle(fr, F=4):  # poco común: un lucio con fuelle de cuero en la panza; respira por Bruni
    f = fr / F; h = Hoja(32, 22)
    cuero = h.material(['#3a2216', '#5c3622', '#80502e', '#a8703e', '#cc9454'])
    madera = h.material(['#3a2614', '#5a3c20', '#7e5a32', '#a07a46'])
    aletm = h.material(['#4a2c1a', '#7a4e2c', '#a8703e'])
    cy = 11; inf = 1 + 0.18 * math.sin(TAU * f); sw = math.sin(TAU * f) * 1.2
    h.poli(aletm, [(6, cy), (2, cy - 3.5 + sw), (3.5, cy), (2, cy + 3.5 + sw), (6, cy + 1)], 0.5)
    pos = cuerpo(h, (cuero, None, None), 5, 29, cy, 4.2 * inf, lambda t: np.sqrt(np.clip(1 - (2 * t - 1) ** 2, 0, 1)) ** 0.6 * (0.55 + 0.45 * np.clip(1.6 - t * 1.2, 0, 1)), f, amp=0.6)
    h.poli(madera, [(22, cy - 1.8), (29.5, cy - 0.3), (22, cy + 1.2)], 0.6)  # el hocico de madera, como la boquilla
    h.pixel(); h.contorno('#120a06')
    for x in range(9, 21, 2):  # los pliegues del fuelle
        a, b = int(cy - 3 * inf), int(cy + 3 * inf)
        for y in range(a, b + 1): h.px(x, y, '#3a2216')
    for x in (10, 14, 18): h.px(x, cy - 3 * inf - 1, '#d8c090')  # remaches
    o = pos(0.72, -0.3); ojo(h, o[0], o[1], 1, iris='#ffe48f')
    if fr == 1: h.px(31, cy - 1, '#ffb347'); h.px(30, cy - 2, '#ff7a2a')  # resopla una chispa
    return h.img

def pez_lingote(fr, F=6):  # raro: un lingote de cobre recién colado al que le salieron aletas
    f = fr / F; h = Hoja(48, 30)
    cobre = h.material(['#4a1e10', '#7a3418', '#a8501e', '#d07a30', '#f0a850', '#ffd890'])
    lado = h.material(['#3a160c', '#5e2614', '#86401c', '#a85a26'])
    aletm = h.material(['#6a2c14', '#a8501e', '#e08a40', '#ffc070'], alfa=230)
    cx, cy = 24, 15; b = math.sin(TAU * f) * 0.6; sw = math.sin(TAU * f) * 2
    h.poli(aletm, [(cx - 12, cy + b), (cx - 19, cy - 6 + sw), (cx - 16, cy + b), (cx - 19, cy + 6 + sw), (cx - 12, cy + 2 + b)], 0.55)
    h.poli(aletm, [(cx - 4, cy - 5 + b), (cx - 1, cy - 10 + sw * 0.4), (cx + 4, cy - 10 + sw * 0.4), (cx + 6, cy - 5 + b)], 0.6)
    # el lingote: trapecio con cara de arriba
    h.poli(lado, [(cx - 13, cy - 2 + b), (cx + 13, cy - 2 + b), (cx + 11, cy + 6 + b), (cx - 11, cy + 6 + b)], 0.45)
    h.poli(cobre, [(cx - 13, cy - 2 + b), (cx - 10, cy - 6 + b), (cx + 10, cy - 6 + b), (cx + 13, cy - 2 + b)], grad=lambda X, Y: 0.7 - (Y - cy) * 0.04)
    a = math.sin(TAU * f + 2) * 1.4
    h.poli(aletm, [(cx + 2, cy + 6 + b), (cx - 2, cy + 11 + a), (cx + 3, cy + 10 + a), (cx + 6, cy + 6 + b)], 0.55)
    h.pixel(); h.contorno('#1c0804')
    # el sello de Bruni: un martillito estampado
    for dx, dy in ((-2, 0), (-1, 0), (0, 0), (1, 0), (0, 1), (0, 2)): h.px(cx - 2 + dx, cy + 1 + dy + b, '#5e2614')
    # un brillo que cruza la cara de arriba de cuadro en cuadro
    sx = cx - 9 + fr * 3.4
    for k in range(3): h.px(sx + k, cy - 5 + k + b, '#fff4d0' if k == 1 else '#ffd890')
    ojo(h, cx + 9, cy + 1 + b, 1, iris='#ffe48f'); h.px(cx + 11, cy + 4 + b, '#3a160c')
    return h.img

def salamandra_temple(fr, F=6):  # legendaria: la salamandra que Bruni usa para templar; nada, pero arde igual
    f = fr / F; h = Hoja(64, 40)
    piel = h.material(['#3a0c10', '#6a1414', '#9a2418', '#c8401e', '#e86a2a', '#ffa048'])
    panza = h.material(['#8a3a14', '#c86a2a', '#f0a050', '#ffd890'])
    fuego = h.material(['#ff5a1a', '#ff9a2a', '#ffd25a', '#fff6c8'], emis=True, borde=False)
    pata = h.material(['#4a1010', '#7a1c14', '#a83218'])
    cy = 21; p = lambda tq: (8 + 48 * tq, cy + 2.2 * math.sin(TAU * f - 6 * (1 - tq)) * (1 - tq) ** 1.2)
    # las patas que reman (detrás)
    for tq, ph in ((0.62, 0), (0.32, 1.6)):
        x, y = p(tq); s = math.sin(TAU * f + ph) * 3
        h.trazo(pata, [(x, y + 2), (x - 2 + s, y + 7), (x - 4 + s, y + 8)], 2.2, 0.45, ancho_fin=1.4)
    LARG = lambda t: np.sqrt(np.clip(1 - (2 * t - 1) ** 2, 0, 1)) ** 0.5 * (0.35 + 0.65 * np.clip(t * 1.5, 0, 1)) * (1 - 0.25 * np.clip((t - 0.7) * 3, 0, 1) * (t < 0.86))
    pos = cuerpo(h, (piel, panza, None), 8, 56, cy, 5.6, LARG, f, amp=2.2, k=6, panza=0.35)
    h.elipse(piel, 52, p(0.92)[1], 5.4, 4.2, luz=1.0)  # la cabeza ancha
    for tq, ph in ((0.62, 2.2), (0.32, 3.8)):  # las patas de adelante
        x, y = pos(tq, 0.6); s = math.sin(TAU * f + ph) * 3
        h.trazo(pata, [(x, y), (x - 1 + s, y + 5), (x - 3 + s, y + 6.5)], 2.0, 0.6, ancho_fin=1.3)
    # la cresta de fuego en el lomo
    for i in range(9):
        tq = 0.28 + i * 0.07; x, y = pos(tq, -1.0); hh = 3 + 2.4 * abs(math.sin(TAU * f * 2 + i * 1.3))
        h.poli(fuego, [(x - 1.6, y + 1), (x + 1.4, y + 1), (x + 0.6 + math.sin(TAU * f + i), y - hh)], grad=lambda X, Y, y0=y: 0.2 + (y0 - Y) * 0.16)
    # la punta de la cola encendida
    x, y = p(0.02); fl = math.sin(TAU * f * 2) * 1.2
    h.poli(fuego, [(x + 2, y - 1.5), (x + 2, y + 1.5), (x - 5, y + fl - 1), (x - 3, y + fl)], grad=lambda X, Y: 0.2 + (x + 2 - X) * 0.12)
    h.pixel(); h.contorno('#140404'); h.brillo(90)
    for t, v in ((0.4, -0.2), (0.5, 0.1), (0.6, -0.3), (0.7, 0.05), (0.45, 0.3)):  # manchas de brasa
        a_ = pos(t, v); h.px(a_[0], a_[1], '#ffd25a' if (fr + int(t * 10)) % 3 else '#ff9a2a')
    ojo(h, 54, p(0.92)[1] - 1.5, 1, iris='#ffe48f'); h.px(57, p(0.92)[1] + 1, '#3a0c10'); h.px(56, p(0.92)[1] + 1.5, '#3a0c10')
    for i in range(2):  # vapor: el agua hierve donde pasa
        q = ((fr + i * 3) % 6) / 6; y = cy - 10 - q * 9
        if y > 0: h.px(30 + i * 8 + q * 2, y, '#e8eef8' if q < 0.6 else '#a8b4c8')
    return h.img

# ================= DE LA LLUVIA =================
def renacuajo_charco(fr, F=4):  # común: un renacuajo de charco que lleva un pedacito de cielo
    f = fr / F; h = Hoja(32, 22)
    barro = h.material(['#1e1a14', '#3a3024', '#564836', '#74644c'])
    cola_m = h.material(['#2a2418', '#4a3e2c', '#6a5a40'], alfa=220)
    cx, cy = 20, 11
    pts = [(cx - 3, cy)] + [(cx - 3 - i * 1.6, cy + math.sin(TAU * f + i * 0.9) * (0.3 + i * 0.35)) for i in range(1, 8)]
    h.trazo(cola_m, pts, 2.6, 0.5, ancho_fin=0.6)
    h.elipse(barro, cx, cy, 4.6, 3.6, luz=1.0)
    h.pixel(); h.contorno('#0a0806')
    for dx, dy, c in ((-1, -1, '#8cc8f0'), (0, -1, '#bfe4ff'), (-1, 0, '#64a0e0')): h.px(cx + dx, cy + dy, c)  # el cielo reflejado
    ojo(h, cx + 3, cy - 1, 1, iris='#c8b890')
    return h.img

def pez_paraguas(fr, F=4):  # poco común: un paraguas que alguien dejó abierto bajo la lluvia, y se quedó
    f = fr / F; h = Hoja(32, 22)
    tela = h.material(['#5a1a2e', '#8a2a44', '#b8445e', '#e0708a', '#ffa8bc'])
    franja = h.material(['#2a3a6a', '#3e5a96', '#6a8ac4', '#9cb8e8'])
    mango = h.material(['#3a2414', '#6a4424', '#9a6a3a'])
    cx, cy = 18, 9; ab = 0.85 + 0.15 * math.sin(TAU * f)
    pts = [(cx + 8 * ab * math.cos(a), cy - 7 * math.sin(a) * (0.75 + 0.25 * ab)) for a in np.linspace(0, math.pi, 17)]
    ondas = [(cx + 8 * ab * math.cos(a), cy + 1.2 * abs(math.sin(a * 4))) for a in np.linspace(math.pi, 0, 9)]
    m = h.poli(tela, pts + ondas, grad=lambda X, Y: 0.8 - (X - cx) * 0.04 - (Y - cy + 7) * 0.03)
    h.campo(franja, m & ((np.floor((np.arctan2(cy - h.Y, h.X - cx)) / (math.pi / 4)) % 2) == 1), 0.6)
    sw = math.sin(TAU * f) * 1.5
    h.trazo(mango, [(cx, cy), (cx - 1, cy + 6), (cx - 2 + sw * 0.4, cy + 9), (cx - 4 + sw * 0.4, cy + 9.5)], 1.2, 0.6)
    h.pixel(); h.contorno('#140a12')
    ojo(h, cx + 4, cy - 2, 1, iris='#ffe48f')
    if fr in (0, 2): h.px(cx + 9, cy + 2, '#9ccdf6')  # gotea del borde
    return h.img

def caracol_tejado(fr, F=4):  # poco común: un caracol que se mudó a una teja y ahora es del estanque
    f = fr / F; h = Hoja(32, 22)
    teja = h.material(['#4a1a10', '#7a2e18', '#a84a26', '#d06a3a', '#f09460'])
    baba = h.material(['#2a4a6a', '#4a7aa0', '#7ab0d4', '#b4dcf4'], alfa=230)
    cx, cy = 14, 10; ex = math.sin(TAU * f) * 0.8
    h.poli(baba, [(cx - 9, cy + 6), (cx + 9 + ex, cy + 6), (cx + 12 + ex, cy + 3), (cx + 10 + ex, cy + 1), (cx + 4, cy + 4), (cx - 8, cy + 4.5)], grad=lambda X, Y: 0.7 - (Y - cy) * 0.05)
    # la teja curva como concha, en tres capas
    for i, (dx, r) in enumerate(((-3, 6.5), (0, 5.4), (3, 4.2))):
        h.elipse(teja, cx + dx, cy, r, r * 0.8, luz=1.0, base=-0.05 * i)
    h.pixel(); h.contorno('#140806')
    for dx in (-4, -1, 2): h.px(cx + dx, cy - 3, '#f09460'); h.px(cx + dx, cy + 2, '#4a1a10')
    for i, dx in enumerate((0, 2)):  # los cuernitos con ojos
        bx, by = cx + 10 + ex + dx, cy + 1
        top = by - 4 - (1 if (fr + i) % 2 else 0)
        for y in range(int(top), int(by)): h.px(bx, y, '#4a7aa0')
        h.px(bx, top - 1, '#0c0a1c')
    return h.img

def anguila_trueno(fr, F=6):  # rara: una anguila que se tragó un relámpago y no lo quiere devolver
    f = fr / F; h = Hoja(48, 30)
    piel = h.material(['#0c1028', '#161e44', '#22306a', '#34488e', '#5068b0'])
    panza = h.material(['#2a3a6a', '#4a62a0', '#7a94cc'])
    rayo = h.material(['#ffd23a', '#ffec8a', '#fffbe0'], emis=True, borde=False)
    aletm = h.material(['#161e44', '#2a3a74', '#4a62a0'], alfa=220)
    cy = 15
    p = lambda tq: (4 + 40 * tq, cy + 3.2 * math.sin(TAU * f - 7 * (1 - tq)) * (1 - tq) ** 1.0)
    pts_a = [(p(t)[0], p(t)[1] - 3.4 * math.sin(math.pi * min(1, t * 1.2)) ** 0.4) for t in np.linspace(0.02, 0.85, 14)]
    pts_b = [(p(t)[0], p(t)[1] + 3.4 * math.sin(math.pi * min(1, t * 1.2)) ** 0.4) for t in np.linspace(0.85, 0.02, 14)]
    h.poli(aletm, pts_a + pts_b, 0.55)
    LG = lambda t: np.sqrt(np.clip(1 - (2 * t - 1) ** 2, 0, 1)) ** 0.35 * (0.45 + 0.55 * np.clip(t * 1.4, 0, 1))
    pos = cuerpo(h, (piel, panza, None), 4, 44, cy, 3.2, LG, f, amp=3.2, k=7, panza=0.4)
    carga = fr in (1, 4)
    if carga:  # el relámpago se le ve por dentro
        zz = [pos(t, (0.45 if i % 2 else -0.45)) for i, t in enumerate(np.linspace(0.15, 0.85, 9))]
        h.trazo(rayo, zz, 1.1, 0.4)
    h.pixel(); h.contorno('#04060e'); h.brillo(100 if carga else 40)
    o = pos(0.93, -0.3); ojo(h, o[0], o[1], 1, iris='#ffec8a')
    if carga:
        for dx, dy in ((2, -4), (3, -5), (-1, 4)): h.px(o[0] + dx, o[1] + dy, '#fffbe0')
    return h.img

def arcoiris_ahogado(fr, F=6):  # legendario: el arcoíris de una tarde de lluvia que cayó al estanque
    f = fr / F; h = Hoja(64, 40)
    bandas = [h.material(c, alfa=215) for c in (['#8a2a3a', '#c8445a', '#f07a8a'], ['#8a4a1a', '#d07a2a', '#f8b060'], ['#8a7a1a', '#d8c03a', '#fff08a'],
              ['#2a6a3a', '#48a85a', '#8ae09a'], ['#1a4a8a', '#3a7ad0', '#8ab8f4'], ['#4a2a8a', '#7a4ac8', '#b48af0'])]
    velo_m = h.material(['#5a6aa0', '#8aa0d8', '#c8d8f8', '#f4f8ff'], alfa=150)
    cy = 20
    yc0 = cy + 1.6 * math.sin(TAU * f - 5)
    velo(h, velo_m, (12, yc0), 12, 9, f, olas=2.4, horquilla=0.25, onda=2.8)
    x0, x1 = 10, 56; L = x1 - x0
    t = np.clip((h.X - x0) / L, 0, 1)
    yc = cy + 1.6 * np.sin(TAU * f - 5 * (1 - t)) * (1 - t) ** 1.5
    hh = 9 * KOI(t); v = (h.Y - yc) / np.maximum(hh, 1e-3)
    dentro_ = (h.X >= x0) & (h.X <= x1) & (np.abs(v) <= 1)
    sh = 0.7 - 0.3 * v - 0.2 * (1 - np.sqrt(np.clip(1 - v * v, 0, 1)))
    idx = np.clip(np.floor((v + 1) / 2 * 6), 0, 5).astype(int)
    for i, m in enumerate(bandas): h.campo(m, dentro_ & (idx == i), sh)
    fl = math.sin(TAU * f + 1) * 1.2
    a, c = x0 + L * 0.35, x0 + L * 0.7
    h.poli(velo_m, [(a, cy - 7), (a + 3, cy - 13 + fl), (c - 2, cy - 12 + fl), (c, cy - 6)], 0.6)
    h.pixel(); h.contorno('#1a1430', mezcla=0.4)
    # ojos tristes, caídos, y una lágrima que se suma al agua
    ox, oy = x0 + L * 0.9, cy - 2
    h.px(ox, oy, '#1a1430'); h.px(ox - 1, oy - 1, '#1a1430'); h.px(ox + 1, oy, '#1a1430')
    ly = oy + 2 + (fr % 3)
    h.px(ox, ly, '#bfe4ff')
    for i in range(3):  # burbujas de colores
        q = ((fr + i * 2) % 6) / 6; y = cy - 12 - q * 12
        if y > 0: h.px(x0 + L * (0.3 + i * 0.2), y, ['#f07a8a', '#fff08a', '#8ab8f4'][i])
    return h.img

# ================= DE LOS SUEÑOS =================
def pez_bostezo(fr, F=4):  # común: un pez redondo que bosteza tanto que contagia
    f = fr / F; h = Hoja(32, 22)
    piel = h.material(['#3a3a6a', '#56569a', '#7a7ac4', '#a8a8e6', '#d4d4fa'])
    panza = h.material(['#8a8ac4', '#bcbcec', '#e8e8ff'])
    aletm = h.material(['#4a4a86', '#7a7ac4', '#a8a8e6'], alfa=220)
    cx, cy = 17, 11; sw = math.sin(TAU * f) * 1.2
    h.poli(aletm, [(cx - 6, cy), (cx - 11, cy - 4 + sw), (cx - 9.5, cy), (cx - 11, cy + 4 + sw), (cx - 6, cy + 1)], 0.55)
    h.elipse(piel, cx, cy, 7, 6.2, luz=1.0)
    h.elipse(panza, cx + 1, cy + 3, 5, 2.6, luz=0.6)
    boca = [0, 1, 3, 1][fr]
    h.pixel(); h.contorno('#12122a')
    mx, my = cx + 5, cy + 1
    if boca:
        for dy in range(-boca + 1, boca + 1):
            h.px(mx, my + dy, '#1a0e22'); h.px(mx + 1, my + dy, '#1a0e22')
        if boca == 3: h.px(mx, my + 1, '#d06a8a')
    else: h.px(mx, my, '#12122a'); h.px(mx + 1, my, '#12122a')
    ex, ey = cx + 3, cy - 2
    if boca == 3:
        for dx in (-1, 0, 1): h.px(ex + dx, ey, '#12122a')  # ojos apretados
        h.px(ex + 2, ey + 1, '#bfe4ff')
    else: h.px(ex, ey, '#12122a'); h.px(ex + 1, ey, '#12122a'); h.px(ex - 1, ey - 1, '#7a7ac4')  # párpado caído
    return h.img

def calcetin_perdido(fr, F=4):  # común: todos los calcetines que se pierden terminan aquí
    f = fr / F; h = Hoja(32, 22)
    lana = h.material(['#5a1a2a', '#8a2a3e', '#c04a5a', '#e8788a', '#ffb0bc'])
    raya = h.material(['#d8c8a8', '#f0e4cc', '#fffaf0'])
    cy = 10; sw = math.sin(TAU * f)
    # la caña del calcetín (atrás, ondulando) y el pie (adelante)
    pts = [(6, cy - 1 + sw * 1.4), (10, cy - 0.5 + sw * 0.8), (15, cy + sw * 0.2), (19, cy + 1)]
    m = h.trazo(lana, pts, 5.2, 0.6, ancho_fin=4.6)
    h.campo(raya, m & (((h.X + sw) % 4) < 1.4) & (h.X < 17), 0.7)
    h.elipse(lana, 22, cy + 2.6, 5.4, 3.4, luz=1.0)
    h.elipse(raya, 25.5, cy + 3, 2.2, 2.6, luz=0.9)  # la punta de otro color
    h.pixel(); h.contorno('#140608')
    ojo(h, 24, cy + 1, 1, iris='#ffe48f')
    if fr % 2: h.px(4, cy - 2 + sw * 1.4, '#e8788a')  # un hilo suelto
    return h.img

def pez_de_cuento(fr, F=4):  # poco común: un libro de cuentos que nada abriendo y cerrando las tapas
    f = fr / F; h = Hoja(32, 22)
    tapa = h.material(['#1a2a4a', '#2a4472', '#3e62a0', '#5a86c8'])
    hoja_m = h.material(['#a89878', '#d8c8a4', '#f4ecd4', '#fffaf0'])
    oro = h.material(['#8a6a1a', '#d0a83a', '#ffe08a'])
    cx, cy = 18, 11; ab = 0.3 + 0.7 * (0.5 + 0.5 * math.sin(TAU * f))
    sw = math.sin(TAU * f) * 1.4
    h.poli(tapa, [(cx - 7, cy), (cx - 12, cy - 4 + sw), (cx - 10.5, cy), (cx - 12, cy + 4 + sw), (cx - 7, cy + 1)], 0.5)  # un marcapáginas de cola
    for s in (-1, 1):  # las dos tapas que se abren como aletas
        h.poli(tapa, [(cx - 6, cy), (cx + 7, cy), (cx + 6, cy + s * 6.5 * ab), (cx - 6, cy + s * 6 * ab)], 0.55 if s > 0 else 0.7)
        h.poli(hoja_m, [(cx - 5, cy), (cx + 6, cy), (cx + 5, cy + s * 5.6 * ab), (cx - 5, cy + s * 5.2 * ab)], 0.75)
    h.pixel(); h.contorno('#0a1022')
    for k in (2, 4):  # renglones
        for x in range(cx - 4, cx + 4, 1):
            if (x + k) % 3: h.px(x, cy - k * ab, '#8a7a5a'); h.px(x, cy + k * ab, '#8a7a5a')
    ojo(h, cx + 7, cy, 1, iris='#ffe08a')
    return h.img

def medusa_manta(fr, F=4):  # poco común: una medusa hecha de una frazada de retazos, tibia
    f = fr / F; h = Hoja(32, 22)
    retazos = [h.material(c) for c in (['#6a3a5a', '#9a5a84', '#c88ab0', '#ecc0da'], ['#3a5a6a', '#5a849a', '#8ab4c8', '#c0e0ec'], ['#7a6a3a', '#a8925a', '#d4c08a', '#f4e4b8'])]
    fleco = h.material(['#8a6a5a', '#c4a090', '#ecd4c4'])
    cx, cy = 16, 10; pul = 1 + 0.1 * math.sin(TAU * f); rx, ry = 7.5 * pul, 6.5 / pul ** 0.5
    for i in range(7):  # los flecos (detrás)
        x = cx - 6 + i * 2; s_ = math.sin(TAU * f + i * 0.9) * 1.2
        h.trazo(fleco, [(x, cy + 1), (x + s_ * 0.5, cy + 5), (x + s_, cy + 9 - (i % 2))], 1.0, 0.6)
    u, v = (h.X - cx) / rx, (h.Y - cy) / ry
    domo = (u * u + v * v <= 1) & (h.Y <= cy + 1.2)
    nz = np.sqrt(np.clip(1 - u * u - v * v, 0, 1)); sh = 0.45 + 0.5 * (-u * 0.45 - v * 0.75 + nz * 0.55)
    celda = (np.floor((h.X - cx + 20) / 3.6) + np.floor((h.Y - cy + 20) / 3.2)).astype(int) % 3
    for i in range(3): h.campo(retazos[i], domo & (celda == i), sh)
    h.pixel(); h.contorno('#1a1020')
    for x in range(cx - 7, cx + 8): h.px(x, cy + 1, '#f4e4b8' if x % 2 else '#a8925a')  # el ribete
    h.px(cx + 1, cy - 2, '#1a1020'); h.px(cx + 4, cy - 2, '#1a1020'); h.px(cx + 2, cy - 1, '#c8344a' if fr % 2 else '#9a5a84')
    return h.img

def pez_pesadilla(fr, F=6):  # legendario: el que nada en los sueños que no cuentas en la mañana
    f = fr / F; h = Hoja(64, 40)
    piel = h.material(['#0a0612', '#160c24', '#24143a', '#381e54', '#522a74'])
    humo = h.material(['#140a22', '#24143a', '#3a2256', '#5a3680'], alfa=170)
    cy = 20
    for i in range(3):  # el humo de la cola y las aletas, que se deshace
        ph = TAU * f + i * 2.1; yy = cy + (i - 1) * 6
        pts = [(16, yy - 2), (8 - i * 2, yy - 6 + math.sin(ph) * 3), (2 + i, yy + math.sin(ph + 1) * 4), (8, yy + 5 + math.sin(ph + 2) * 2), (16, yy + 2)]
        h.poli(humo, pts, 0.5)
    pos = cuerpo(h, (piel, None, None), 14, 58, cy, 10, KOI, f, amp=1.8, k=5)
    fl = math.sin(TAU * f + 1) * 2
    a = pos(0.4, -1); c = pos(0.75, -1)
    h.poli(humo, [(a[0], a[1] + 2), (a[0] + 3, a[1] - 7 + fl), (c[0] - 4, c[1] - 9 + fl), (c[0], c[1] + 2)], 0.5)
    h.pixel(); h.contorno('#020104')
    # muchos ojos que parpadean a destiempo
    for i, (t, v) in enumerate(((0.35, -0.4), (0.45, 0.2), (0.55, -0.5), (0.62, 0.35), (0.7, -0.15), (0.8, 0.4), (0.5, -0.05))):
        x, y = pos(t, v); x, y = int(round(x)), int(round(y))
        if (fr + i * 2) % 6 == 0: h.px(x, y, '#381e54'); h.px(x + 1, y, '#381e54'); continue
        h.px(x, y, '#ffe9f0'); h.px(x + 1, y, '#ffe9f0'); h.px(x + (i % 2), y, '#c02a5a')
    # la sonrisa de dientes finos
    mx, my = pos(0.93, 0.25)
    for dx in range(-5, 2):
        h.px(mx + dx, my, '#020104')
        if dx % 2: h.px(mx + dx, my - 1, '#f4ecf8')
        else: h.px(mx + dx, my + 1, '#f4ecf8')
    o = pos(0.88, -0.35); h.px(o[0], o[1], '#ff3a6a'); h.px(o[0] + 1, o[1], '#ffb0c4')
    return h.img

# ================= DE LA LUNA ROJA =================
def pez_diente(fr, F=4):  # común: una muela que se cayó sola y aprendió a nadar
    f = fr / F; h = Hoja(32, 22)
    diente = h.material(['#8a8070', '#b8ac98', '#dcd2c0', '#f4eee0', '#ffffff'])
    raiz = h.material(['#6a2a2a', '#9a4a42', '#c47a6a'])
    aletm = h.material(['#9a8a7a', '#c8bcaa', '#ece4d4'], alfa=220)
    cx, cy = 17, 10; sw = math.sin(TAU * f) * 1.4; b = math.sin(TAU * f) * 0.5
    h.poli(aletm, [(cx - 5, cy + b), (cx - 10, cy - 4 + sw), (cx - 8.5, cy + b), (cx - 10, cy + 4 + sw), (cx - 5, cy + 1.5 + b)], 0.55)
    for dx in (-2, 2):  # las raíces abajo
        h.trazo(raiz, [(cx + dx, cy + 3 + b), (cx + dx * 1.3 + sw * 0.2, cy + 8 + b)], 2.2, 0.5, ancho_fin=1.2)
    h.elipse(diente, cx, cy + b, 5.6, 4.6, luz=1.0)
    for dx in (-3, 0, 3): h.elipse(diente, cx + dx, cy - 3.4 + b, 1.8, 1.5, luz=1.0)  # las cúspides
    h.pixel(); h.contorno('#1a1010')
    ojo(h, cx + 3, cy + b, 1, iris='#c02a34')
    if fr == 2: h.px(cx + 2, cy + 10 + b, '#c02a34')
    return h.img

def pez_susurro(fr, F=4):  # común: tiene la boca cosida, pero igual lo escuchas
    f = fr / F; h = Hoja(32, 22)
    piel = h.material(['#3a3a42', '#5a5a64', '#7c7c88', '#a4a4ae', '#cfcfd6'])
    aletm = h.material(['#4a4a54', '#7c7c88', '#a4a4ae'], alfa=170)
    cy = 11; sw = math.sin(TAU * f) * 1.6
    h.poli(aletm, [(8, cy), (2, cy - 5 + sw), (4, cy), (2, cy + 5 + sw), (8, cy + 1)], 0.5)
    pos = cuerpo(h, (piel, None, None), 7, 27, cy, 4.4, ELIPSE, f, amp=0.8)
    h.pixel(); h.contorno('#0e0e14')
    mx, my = pos(0.97, 0.15)
    for dx in (-3, -2, -1, 0): h.px(mx + dx, my, '#1a1a22')
    for dx in (-3, -1): h.px(mx + dx, my - 1, '#c02a34'); h.px(mx + dx, my + 1, '#c02a34')  # el hilo rojo
    o = pos(0.82, -0.35); h.px(o[0], o[1], '#e8e8f0')
    for i in range(2):  # el susurro: letras que se escapan como burbujas
        q = ((fr + i * 2) % 4) / 4; x = mx + 2 + q * 5; y = my - 2 - q * 6 - i
        if y > 0: h.px(x, y, '#cfcfd6' if q < 0.5 else '#7c7c88')
    return h.img

def pez_muneca(fr, F=4):  # poco común: la cabeza de una muñeca de loza, con aletas de cinta
    f = fr / F; h = Hoja(32, 22)
    loza = h.material(['#9a8a8a', '#c8b8b4', '#e8dcd6', '#f8f0ec', '#ffffff'])
    pelo = h.material(['#2a1410', '#4a2418', '#6a3a24'])
    cinta = h.material(['#6a0e1a', '#9a1a2a', '#c8344a', '#e86a7a'])
    cx, cy = 18, 11; sw = math.sin(TAU * f) * 1.6; b = math.sin(TAU * f + 1) * 0.5
    h.trazo(cinta, [(cx - 5, cy + b), (cx - 9, cy - 2 + sw), (cx - 13, cy - 1 + sw * 1.4)], 1.4, 0.6)
    h.trazo(cinta, [(cx - 5, cy + 1 + b), (cx - 9, cy + 3 + sw), (cx - 12, cy + 4 + sw * 1.4)], 1.4, 0.55)
    h.elipse(loza, cx, cy + b, 6, 6.2, luz=1.0)
    h.poli(pelo, [(cx - 6, cy - 1 + b), (cx - 5, cy - 6 + b), (cx, cy - 7 + b), (cx + 5, cy - 5.5 + b), (cx + 3, cy - 3.5 + b), (cx - 2, cy - 3 + b), (cx - 4, cy + 2 + b)], 0.6)
    h.pixel(); h.contorno('#1a0c0c')
    ex, ey = cx + 2, cy + b
    h.px(ex, ey, '#3a6ac0'); h.px(ex, ey - 1, '#1a1a2a'); h.px(ex + 1, ey - 1, '#1a1a2a')  # un ojo
    h.px(ex + 4, ey, '#1a0c0c'); h.px(ex + 4, ey - 1, '#1a0c0c')  # el otro: un hueco
    for dx, dy in ((0, 1), (1, 2), (1, 3), (2, 4)): h.px(ex + 3 + dx * 0.5, ey + dy - 3, '#6a5a5a')  # la trizadura
    h.px(ex + 2, ey + 3, '#c8344a')  # la boquita pintada
    return h.img

def pez_sin_sombra(fr, F=6):  # raro: no tiene sombra; si lo miras bien, tampoco tiene cuerpo
    f = fr / F; h = Hoja(48, 30)
    vidrio = h.material(['#2a2a3a', '#4a4a5e', '#6a6a82'], alfa=55, borde=True)
    aletm = h.material(['#3a3a4e', '#5a5a72'], alfa=45)
    cy = 15
    yc0 = cy + 1.2 * math.sin(TAU * f - 5)
    velo(h, aletm, (12, yc0), 9, 6, f, olas=2.4, horquilla=0.3, onda=2.0)
    pos = cuerpo(h, (vidrio, None, None), 10, 42, cy, 6.6, KOI, f, amp=1.2)
    h.pixel(); h.contorno('#d8d8e8', mezcla=0.0)
    # solo se le ven los huesitos y el ojo
    for t in np.linspace(0.25, 0.8, 7):
        a, b = pos(t, -0.55), pos(t, 0.55)
        if int(t * 20) % 2 == 0: linea(h, [a, b], (220, 220, 236, 120))
    linea(h, [pos(0.15, 0), pos(0.88, 0)], (220, 220, 236, 140))
    o = pos(0.88, -0.3); h.px(o[0], o[1], '#ff2a3a'); h.px(o[0] + 1, o[1], '#ffb0b8')
    if fr % 3 == 0: h.px(o[0] - 1, o[1] - 1, '#ff2a3a')
    return h.img

def duerme_debajo(fr, F=6):  # mítico: lo que duerme bajo el estanque. La luna roja lo despierta un poco
    f = fr / F; h = Hoja(88, 56)
    piel = h.material(['#06040a', '#0e0a16', '#1a1224', '#2a1c36', '#3e2a4c', '#56385e'])
    panza = h.material(['#1a1020', '#2e1e34', '#46304c', '#62445e'])
    barba = h.material(['#1a1224', '#3a2a46', '#5a4466'], alfa=220)
    marca = h.material(['#6a0a14', '#a8141e', '#e0283a', '#ff7a7a'], emis=True, borde=False)
    luzm = h.material(['#3a8a8a', '#6ad0c8', '#c8fff4'], emis=True, borde=False)
    cx, cy = 46, 28; resp = 1 + 0.03 * math.sin(TAU * f)
    # la cola enorme que apenas se mueve
    ct = math.sin(TAU * f) * 2.5
    h.poli(piel, [(cx - 26, cy), (cx - 38, cy - 14 + ct), (cx - 42, cy - 13 + ct), (cx - 33, cy + ct * 0.5), (cx - 42, cy + 14 + ct), (cx - 38, cy + 15 + ct), (cx - 26, cy + 4)], 0.4)
    h.elipse(piel, cx - 4, cy, 26 * resp, 17 * resp, luz=1.0)
    h.elipse(piel, cx + 16, cy - 1, 18, 18 * resp, luz=1.0)  # la cabezota
    h.elipse(panza, cx + 6, cy + 11, 22, 6, luz=0.6)
    # la mandíbula de abajo, cerrada
    h.poli(panza, [(cx + 14, cy + 6), (cx + 34, cy + 2), (cx + 33, cy + 6), (cx + 16, cy + 12)], 0.5)
    for i in range(4):  # las barbas que flotan
        bx, by = cx + 28 - i * 3, cy + 6 + i
        s = math.sin(TAU * f + i) * 2
        h.trazo(barba, [(bx, by), (bx + 2 + s, by + 6), (bx + s * 1.5, by + 12 - i)], 1.4, 0.5, ancho_fin=0.6)
    # la luna roja reflejada en la frente
    h.elipse(marca, cx + 18, cy - 10, 4.2, 4.2, luz=0.4, base=0.1 + 0.1 * math.sin(TAU * f))
    h.elipse(piel, cx + 19.6, cy - 11, 3.2, 3.4, luz=0.8)  # la sombra que la vuelve luna menguante
    h.pixel(); h.contorno('#000000', mezcla=0.7); h.brillo(70)
    # el párpado: casi siempre cerrado; en un cuadro se abre una rendija roja
    ex, ey = cx + 24, cy - 2
    if fr == 3:
        for dx in range(-3, 4): h.px(ex + dx, ey, '#ff2a3a' if abs(dx) < 2 else '#a8141e')
        h.px(ex, ey, '#ffd0d0')
    else:
        for dx in range(-4, 5): h.px(ex + dx, ey + (1 if abs(dx) < 2 else 0), '#8a6a9a')
        for dx in range(-4, 5, 2): h.px(ex + dx, ey + 2 + (abs(dx) < 2), '#3e2a4c')  # pestañas
    for x in range(cx + 15, cx + 34):  # la boca cerrada, larga
        y = cy + 5 - (x - cx - 15) * 0.15; h.px(x, y, '#000000'); h.px(x, y - 1, '#62445e')
    # pecas que brillan en el lomo, en hilera
    for i in range(9):
        a = -2.4 + i * 0.22; x = cx - 4 + 25 * math.cos(a) * 0.95; y = cy + 17 * math.sin(a) * 0.95 + 3
        c = '#c8fff4' if (i + fr) % 4 == 0 else '#3a8a8a'
        h.px(x, y, c)
    for i in range(3):  # burbujas lentas de la nariz
        q = ((fr + i * 2) % 6) / 6; y = cy - 16 - q * 14
        if y > 0: h.px(cx + 32 + i, y, '#8a7a9a' if q > 0.5 else '#c8bcd8')
    return h.img

FAMILIAS_NUEVAS = {
    'fragua': ['carbonilla', 'pez_escoria', 'clavo_nadador', 'lucio_fuelle', 'pez_lingote', 'salamandra_temple'],
    'lluvia': ['goteron', 'renacuajo_charco', 'pez_paraguas', 'caracol_tejado', 'anguila_trueno', 'arcoiris_ahogado'],
    'suenos': ['pez_bostezo', 'calcetin_perdido', 'pez_de_cuento', 'medusa_manta', 'pez_almohada', 'pez_pesadilla'],
    'luna': ['pez_diente', 'pez_susurro', 'pez_muneca', 'pez_sin_sombra', 'sin_cara', 'duerme_debajo'],
}
