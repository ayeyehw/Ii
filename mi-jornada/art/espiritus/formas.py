import math, numpy as np
from motor import Hoja, hx, LUZ
TAU = 2 * math.pi
def ruido(u, v, sem):  # ruido suave hecho de senos (fijo en el cuerpo, así se mueve con él)
    r = np.zeros_like(u)
    for i in range(4):
        a = sem * 1.7 + i * 2.3; f = 1.6 + i * 1.3
        r += np.sin(u * f * math.cos(a) * 6 + v * f * math.sin(a) * 3 + sem * 3.1 + i) / (i + 1)
    return r / 2.1
def cuerpo(h, mats, x0, x1, cy, hmax, perfil, fase, amp=1.2, k=5.0, panza=0.5, manchas=None, escamas=0.0, luz=1.0):
    """pez de perfil mirando a la derecha. mats = (cuerpo, panza, mancha) ; devuelve pos(t, v) para pegar cosas"""
    L = x1 - x0; t = (h.X - x0) / L; val = (t >= 0) & (t <= 1)
    tt = np.clip(t, 0, 1)
    yc = cy + amp * np.sin(TAU * fase - k * (1 - tt)) * (1 - tt) ** 1.5
    hh = hmax * perfil(tt); v = (h.Y - yc) / np.maximum(hh, 1e-3)
    mask = val & (np.abs(v) <= 1)
    nz = np.sqrt(np.clip(1 - v * v, 0, 1)); nx = (tt - 0.55) * 0.5
    sh = 0.6 - 0.4 * v * luz - 0.28 * (1 - nz) + 0.08 * (tt - 0.5)
    if escamas:
        u = tt * L / 3.2; w = v * hmax / 2.4 + 0.5 * (np.floor(u) % 2)
        arco = (((u % 1) < 0.16) & ((w % 1) > 0.25)) & (np.abs(v) < 0.75) & (tt > 0.15) & (tt < 0.8)
        sh = sh - escamas * arco
    h.campo(mats[0], mask, sh)
    if mats[1]: h.campo(mats[1], mask & (v > panza), sh + 0.15)
    if manchas is not None and mats[2]:
        n = ruido(tt * 1.1, v * 0.55, manchas); h.campo(mats[2], mask & (n > 0.3) & (v < panza + 0.15), sh)
    def pos(tq, vq=0.0):
        yq = cy + amp * math.sin(TAU * fase - k * (1 - tq)) * (1 - tq) ** 1.5
        return (x0 + L * tq, yq + vq * hmax * perfil(tq))
    return pos
ELIPSE = lambda t: np.sqrt(np.clip(1 - (2 * t - 1) ** 2, 0, 1)) ** 0.85 * (0.62 + 0.38 * t ** 0.6)
KOI = lambda t: np.sqrt(np.clip(1 - (2 * t - 1) ** 2, 0, 1)) ** 0.7 * (0.45 + 0.55 * np.clip(t * 1.25, 0, 1) ** 0.7)
def velo(h, m, base, largo, alto, fase, olas=3, abierto=1.0, shade=0.55, dir=-1, horquilla=0.35, rayos=1.2, onda=1.8):
    """aleta de velo que flamea: dos lóbulos desde base (x, y) hacia dir, con rayos"""
    bx, by = base; arr, aba = [], []
    N = 16
    for i in range(N + 1):
        q = i / N; fl = math.sin(TAU * fase + q * olas) * onda * q ** 1.3
        hh = alto * (0.18 + q ** 0.75) * abierto
        arr.append((bx + dir * largo * q * (1 + 0.12 * math.sin(TAU * fase + 1)), by - hh + fl))
        aba.append((bx + dir * largo * q * (1 + 0.12 * math.sin(TAU * fase + 2.4)), by + hh + fl * 0.8))
    muesca = (bx + dir * largo * (1 - horquilla), by + math.sin(TAU * fase + olas * 0.7) * onda * 0.6)
    pts = arr + [muesca] + aba[::-1]
    def grad(X, Y):
        ang = np.arctan2(Y - by, (X - bx) * dir + 0.01)
        return shade + 0.12 * np.cos(ang * 9 * rayos) - np.hypot(X - bx, Y - by) / (largo * 4)
    return h.poli(m, pts, grad=grad)
def aleta(h, m, puntos, shade=0.5):
    return h.poli(m, puntos, shade)
def ojo(h, x, y, r=1, iris='#9fd8ff', blanco='#fffaf0', pupila='#0c0a1c'):
    x, y = int(round(x)), int(round(y))
    if r == 1:
        h.px(x, y, pupila); h.px(x, y - 1, pupila); h.px(x - 1, y, iris); h.px(x - 1, y - 1, blanco)
    elif r == 2:
        for dy in range(-1, 2):
            for dx in range(-1, 2): h.px(x + dx, y + dy, iris)
        h.px(x, y, pupila); h.px(x + 1, y, pupila); h.px(x, y + 1, pupila); h.px(x - 1, y - 1, blanco); h.px(x - 1, y - 2, pupila); h.px(x, y - 2, pupila); h.px(x + 1, y - 2, pupila)
        h.px(x + 2, y - 1, pupila); h.px(x + 2, y, pupila)
def linea(h, pts, col):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        for i in range(n + 1): h.px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col)
