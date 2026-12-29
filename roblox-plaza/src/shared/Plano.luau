--!strict
-- Por dónde se camina. Es la traducción de mi-jornada/lib/plaza-plano.mjs: si allá se mueve algo, se mueve también aquí.
-- Se usa igual en el juego de cada persona y en el servidor.
local Plano = {}
local CX, CY, K = 360, 356, 0.6
Plano.INICIO = { 360, 452 }
Plano.RADIO = 4 -- medio ancho de los pies

local function elipse(x: number, y: number, cx: number, cy: number, rx: number, ry: number): boolean
	return ((x - cx) / rx) ^ 2 + ((y - cy) / ry) ^ 2 < 1
end
local function en(x: number, y: number, x0: number, y0: number, x1: number, y1: number): boolean
	return x >= x0 and x <= x1 and y >= y0 and y <= y1
end
local function jardinera(x: number, y: number): boolean -- los arbustos curvos alrededor del mosaico
	local dx, dy = x - CX, (y - CY) / K
	local r = math.sqrt(dx * dx + dy * dy)
	if r < 111 or r > 147 then return false end
	return math.abs(math.deg(math.atan2(dy, dx)) % 90 - 45) < 29
end
local function odeon(x: number, y: number): boolean
	return elipse(x, y, 158, 418, 58, 34) and not elipse(x, y, 158, 412, 44, 17) and not en(x, y, 145, 412, 171, 456)
end
function Plano.terreno(x: number, y: number): boolean
	if y < 200 then
		if y <= 190 then return y >= 160 and x >= 0 and x <= 720 or en(x, y, 158, 146, 186, 160) end
		return en(x, y, 314, 190, 406, 200)
	end
	if y < 264 then return en(x, y, 314, 200, 406, 264) end
	if x >= 0 and x <= 720 and y <= 492 and (y <= 486 or x > 250 and x < 470) then
		return not elipse(x, y, CX, CY, 57, 33) and not jardinera(x, y) and not odeon(x, y) and not elipse(x, y, 562, 438, 51, 23)
	end
	if en(x, y, 330, 480, 390, 592) then return true end
	if en(x, y, 132, 480, 206, 516) or en(x, y, 26, 512, 296, 572) then return true end
	return en(x, y, 502, 480, 526, 518) or en(x, y, 428, 514, 700, 572)
end

type Bloque = { x: number, y: number, w: number, h: number, abierto: boolean? }
local bloques: { Bloque } = {}
local function pie(w: number, h: number, l: { { number } }) -- lo que choca, por su base
	for _, p in l do table.insert(bloques, { x = p[1] - w / 2, y = p[2] - h, w = w, h = h }) end
end
pie(6, 4, { { 240, 197 }, { 610, 196 }, { 314, 489 }, { 406, 489 }, { 70, 336 }, { 650, 336 }, { 238, 489 }, { 482, 489 }, { 303, 203 }, { 417, 203 }, { 40, 404 }, { 48, 350 }, { 676, 410 }, { 666, 352 } })
pie(28, 9, { { 106, 460 }, { 210, 460 } })
pie(54, 12, { { 188, 492 } })
pie(28, 8, { { 458, 186 } })
pie(18, 6, { { 500, 170 } })
pie(22, 8, { { 248, 158 }, { 260, 163 }, { 106, 163 }, { 46, 552 }, { 64, 558 }, { 54, 566 } })
pie(24, 8, { { 100, 190 } })
pie(16, 6, { { 128, 547 }, { 196, 547 }, { 440, 436 } })
pie(24, 6, { { 262, 560 } })
pie(62, 8, { { 62, 516 } })
pie(50, 8, { { 262, 522 } })
pie(10, 5, { { 30, 520 }, { 294, 524 } })
pie(96, 30, { { 668, 511 } })
pie(26, 8, { { 607, 514 } })
pie(18, 8, { { 20, 330 }, { 16, 392 }, { 34, 444 }, { 10, 500 }, { 702, 330 }, { 706, 394 }, { 688, 446 }, { 716, 480 } })
pie(14, 6, { { 676, 300 } })
pie(12, 4, { { 204, 170 } }) -- Bruni
-- algo que se rompió (o volvió): deja pasar, o no
function Plano.abre(x: number, y: number, abierto: boolean)
	for _, b in bloques do
		if math.abs(b.x + b.w / 2 - x) < 1 and math.abs(b.y + b.h - y) <= 6 then b.abierto = abierto end
	end
end

function Plano.libre(x: number, y: number): boolean
	if not Plano.terreno(x, y) then return false end
	for _, b in bloques do
		if not b.abierto and x > b.x - Plano.RADIO and x < b.x + b.w + Plano.RADIO and y > b.y and y < b.y + b.h + 2 then return false end
	end
	return true
end
-- camina resbalando por los bordes: prueba el paso entero y, si choca, cada eje por separado
function Plano.camina(x: number, y: number, dx: number, dy: number): (number, number)
	local pasos = math.max(1, math.ceil(math.max(math.abs(dx), math.abs(dy)) / 3))
	dx /= pasos
	dy /= pasos
	for _ = 1, pasos do
		if Plano.libre(x + dx, y + dy) then x += dx; y += dy
		elseif dx ~= 0 and Plano.libre(x + dx, y) then x += dx
		elseif dy ~= 0 and Plano.libre(x, y + dy) then y += dy
		else break end
	end
	return x, y
end
return Plano
