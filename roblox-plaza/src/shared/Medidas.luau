--!strict
-- De los píxeles del dibujo al mundo de Roblox. La cámara mira hacia abajo con seno 0,6 y coseno 0,8: un círculo del piso se ve
-- aplastado a 0,6, igual que en el dibujo, así que el piso se estira 1/0,6 hacia el fondo y todo lo parado mira de frente a la cámara.
local Medidas = {}
Medidas.PX = 0.1 -- studs por píxel
Medidas.SEN, Medidas.COS = 0.6, 0.8
Medidas.W, Medidas.H = 720, 592
Medidas.CX, Medidas.CY = 360, 356
Medidas.VISTA = 240 -- píxeles del dibujo que se ven de alto

function Medidas.mundo(x: number, y: number): (number, number)
	return (x - Medidas.CX) * Medidas.PX, (y - Medidas.CY) * Medidas.PX / Medidas.SEN
end
function Medidas.dibujo(X: number, Z: number): (number, number)
	return X / Medidas.PX + Medidas.CX, Z * Medidas.SEN / Medidas.PX + Medidas.CY
end
-- a qué distancia se pone la cámara para ver VISTA píxeles de alto con ese ángulo de lente
function Medidas.distancia(lente: number): number
	return Medidas.VISTA * Medidas.PX / 2 / math.tan(math.rad(lente / 2))
end
-- el centro de la cámara: sigue a la persona sin mostrar más allá del dibujo; en la calle de arriba sube para ver techos y cielo
function Medidas.centro(x: number, y: number, aspecto: number): (number, number)
	local ancho = math.min(Medidas.W, Medidas.VISTA * aspecto * 1.1) / 2
	local alto = Medidas.VISTA / 2
	local sube = 55 * math.clamp((264 - y) / 64, 0, 1)
	return math.clamp(x, ancho, Medidas.W - ancho), math.clamp(y - 14 - sube, alto - 55, Medidas.H - alto)
end
return Medidas
