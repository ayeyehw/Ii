--!strict
-- Los lugares donde pasa algo: atajos, asientos, faroles del árbol, Bruni, el quiosco y lo que se rompe. Los mismos números de la web.
local Cosas = require(script.Parent.Cosas)
local Lugares = {}
-- de dónde a dónde; alto es cuánto vuela y dura, los segundos
Lugares.ATAJOS = {
	{ k = "resbalin", x = 24, y = 180, tx = 24, ty = 266, dura = 0.52, alto = 0, texto = "Bajar" },
	{ k = "hongo", x = 694, y = 264, tx = 690, ty = 182, dura = 0.62, alto = 58, texto = "Saltar" },
}
-- x, y del asiento, cuánto sube el cuerpo y hacia dónde mira
Lugares.ASIENTOS = {
	{ x = 267, y = 482, sube = 5, vista = 2 }, { x = 285, y = 482, sube = 5, vista = 4 }, { x = 435, y = 482, sube = 5, vista = 2 }, { x = 453, y = 482, sube = 5, vista = 4 },
	{ x = 432, y = 184, sube = 4, vista = 2 }, { x = 484, y = 185, sube = 4, vista = 4 },
}
Lugares.ARBOL = { x = 362, y = 176, ancho = 66, alto = 34 } -- las raíces: cada persona parada aquí enciende un farol
Lugares.FAROLES = { { 322, 180 }, { 341, 171 }, { 383, 171 }, { 402, 180 } }
Lugares.BRUNI = { x = 204, y = 170 }
Lugares.ARMERO = { x = 262, y = 534 }
Lugares.TABLERO = { x = 62, y = 528 }
Lugares.QUIOSCO = { x = 668, y = 526 }
Lugares.FUENTE = { x = 360, y = 356, r = 100 }
Lugares.ESCONDITE = { x = 34, y = 430, r = 14 }
Lugares.BANCA_DE = { 1, 1, 2, 2, 3, 4 } -- a cuál de los cuatro asientos de la plaza pertenece cada puesto
Lugares.PISO = { { 90, 290 }, { 220, 290 }, { 500, 290 }, { 620, 300 }, { 100, 380 }, { 240, 440 }, { 480, 440 }, { 620, 400 }, { 300, 176 }, { 600, 178 }, { 230, 545 }, { 540, 545 }, { 360, 520 }, { 158, 412 } } -- donde aparecen cosas
Lugares.CERCA = 30 -- hasta dónde alcanza la mano
Lugares.GALLINAS = { "Pepa", "Turbo", "Doña Clara", "Dorada" }
Lugares.PISTA = { x0 = 462, x1 = 628, y = 524, carril = 16 }
Lugares.CARRERA = { espera = 10, dura = 13, fiesta = 5 } -- segundos
Lugares.AVISOS = {
	{ x = 362, y = 172, r = 26, texto = "Escuchar", titulo = "El árbol", cuerpo = "Respira. Duerme hace mucho. Cada persona que se para en sus raíces enciende un farol; dicen que con cuatro se mueve." },
	{ x = 546, y = 166, r = 28, texto = "Tocar", titulo = "Café", cuerpo = "Cerrado por ahora. Igual sale olor a pan." },
	{ x = 360, y = 578, r = 26, texto = "Leer", titulo = "Mercadillo", cuerpo = "El camino al sur todavía no está abierto." },
	{ x = 672, y = 184, r = 20, texto = "Leer", titulo = "Bosque", cuerpo = "El camino al bosque todavía no está abierto." },
}
for _, q in Cosas.puestas do -- los ocho puestos esperan cerrados a sus vecinos
	if q.y == 262 and q.x < 700 then table.insert(Lugares.AVISOS, { x = q.x, y = 274, r = 20, texto = "Golpear", titulo = "Puesto cerrado", cuerpo = "Nadie contesta. Quien lo atendía todavía no vuelve." }) end
end

-- lo que se rompe: tres pasos (entero, trizado, casi roto) y después desaparece un rato
local SE_ROMPE: { [string]: string } = { tinaja = "trozo_vidrio", huevoTriste = "trozo_claro", huevoSerio = "trozo_claro", calabaza = "trozo_naranja", colmena = "trozo_naranja", huevos = "trozo_claro", farolViejo = "trozo_vidrio" }
export type Blanco = { k: string, x: number, y: number, ancho: number, alto: number, rompe: string? }
Lugares.BLANCOS = {} :: { Blanco }
Lugares.MUNECOS = 4 -- los primeros cuatro no se rompen: cuentan para la prueba del patio
for _, m in { { "muneco", 440, 436 }, { "muneco", 128, 547 }, { "pollo", 196, 547 }, { "diana", 262, 560 } } :: { { any } } do
	table.insert(Lugares.BLANCOS, { k = m[1], x = m[2], y = m[3], ancho = 13, alto = 28 })
end
for _, q in Cosas.puestas do
	local con = SE_ROMPE[q.k]
	if con then local s = Cosas.sprites[q.k]; table.insert(Lugares.BLANCOS, { k = q.k, x = q.x, y = q.y, ancho = s.w / 2 - 1, alto = s.oy - 4, rompe = con }) end
end
function Lugares.enFuente(x: number, y: number): boolean -- al lado del agua, por cualquier lado
	local f = Lugares.FUENTE
	return math.sqrt((x - f.x) ^ 2 + ((y - f.y) / 0.6) ^ 2) < f.r
end
function Lugares.enRaices(x: number, y: number): boolean
	local a = Lugares.ARBOL
	return ((x - a.x) / a.ancho) ^ 2 + ((y - a.y) / a.alto) ^ 2 < 1
end
function Lugares.lejos(ax: number, ay: number, bx: number, by: number): number
	return math.sqrt((ax - bx) ^ 2 + (ay - by) ^ 2)
end
-- por dónde va cada gallina (0 a 1): cada una tiene seis tramos con su velocidad; la más rápida llega justo antes del final
function Lugares.avance(plan: { { number } }, e: number): { number }
	local total = {}
	for i, l in plan do total[i] = 0; for _, v in l do total[i] += 1 / v end end
	local k = Lugares.CARRERA.dura * 0.94 / math.min(table.unpack(total))
	local sale = {}
	for i, l in plan do
		local queda, r = e, 1
		for j, v in l do
			local d = k / v
			if queda < d then r = (j - 1 + math.max(0, queda) / d) / #l; break end
			queda -= d
		end
		sale[i] = r
	end
	return sale
end
function Lugares.gana(plan: { { number } }): number
	local mejor, cual = math.huge, 1
	for i, l in plan do local s = 0; for _, v in l do s += 1 / v end; if s < mejor then mejor, cual = s, i end end
	return cual
end
return Lugares
