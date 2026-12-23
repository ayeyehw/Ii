# El plano de la Plaza nueva en píxeles del mundo: lo comparten el suelo, la escena de prueba y, después, el juego.
W, H = 720, 592
CX = 360
MOS = (CX, 356); K = .6               # centro del mosaico (y de la fuente) y cuánto se aplasta un círculo en el piso
PLAZA = (48, 212, 672, 490, 58)       # la explanada: x0, y0, x1, y1, radio de las esquinas de abajo
CALLE = (0, 148, W, 200)              # la calle de arriba, sobre la terraza: por la izquierda al Huerto, por la derecha al Bosque
MURO = (200, 220)                     # la cara del muro de la terraza
ESCALA = (308, 412)                   # la gran escalera pintada: x0, x1
CAMINO = (326, 470, 394, H)           # hacia el Mercadillo
PATIO = (22, 508, 300, 576)           # patio de práctica
PISTA = (424, 510, 704, 576)          # pista de las gallinas: cuatro carriles de 16
JARDIN = (116, 143, 27)            # jardineras curvas alrededor del mosaico: radio de adentro, de afuera y medio ángulo
VEC = ['coral', 'sol', 'teal', 'lila', 'rosa', 'azul', 'menta', 'cobre']  # un color por vecino rescatado: su puesto y su rayo del mosaico
PUESTOS = [('pan', 80), ('sopa', 144), ('botas', 208), ('frascos', 272), ('musica', 448), ('cometas', 512), ('llaves', 576), ('chatarra', 640)]
YP = 262                              # la línea donde pisan los puestos
EDIFICIOS = {'fragua': (172, 150), 'casitas': (360, 157), 'cafe': (546, 150)}
MUNECOS = [(128, 545), (196, 545)]
