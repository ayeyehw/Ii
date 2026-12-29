--!strict
-- La vida de la Plaza: humo de la fragua, vapor del café, mariposas, palomas que se espantan, pétalos que caen y luciérnagas de noche.
local Cosas = require(game:GetService("ReplicatedStorage").Plaza.Cosas)
local Imagenes = require(script.Parent.Imagenes)
local Plano3D = require(script.Parent.Plano3D)
local Ambiente = {}
export type Gente = { { x: number, y: number, camina: boolean } }
type Bicho = { l: Plano3D.Lamina, k: string, clave: string, ox: number, oy: number }
local LEJOS = CFrame.new(0, -500, 0)
local HUMOS = { { "fragua", 0, 136, "humo" }, { "cafe", 10, 128, "vapor" } } -- de qué sale, x y alto desde el pie, y qué
local MARIPOSAS = { { 262, 330 }, { 462, 326 }, { 258, 446 }, { 466, 440 }, { 64, 214 }, { 118, 208 }, { 612, 214 }, { 196, 480 }, { 488, 496 } }
local PALOMAS = { { 300, 330 }, { 312, 336 }, { 292, 342 }, { 420, 300 }, { 432, 306 }, { 520, 330 }, { 530, 338 }, { 250, 300 } }
local CEREZOS = { { 20, 330, 70, 62 }, { 34, 444, 60, 56 }, { 690, 394, 60, 56 }, { 106, 460, 26, 30 }, { 210, 460, 26, 30 } } -- x, y del pie, ancho y alto de la copa
local PETALOS, LUCES = 26, 30
local humos: { { b: Bicho, x: number, y: number, alto: number, i: number } } = {}
local mariposas: { Bicho }, palomas: { { b: Bicho, vuela: number, d: number } }, petalos: { Bicho }, luces: { Bicho } = {}, {}, {}, {}
local partes: { BasePart }, marcos: { CFrame } = {}, {}

local function azar(i: number): number -- siempre el mismo número para el mismo i
	local v = math.sin(i * 127.1 + 311.7) * 43758.5453
	return v - math.floor(v)
end
local function bicho(k: string, brilla: boolean?): Bicho
	local s = Cosas.sprites[k]
	local w, h = if s then s.w else 3, if s then s.h else 3
	local l = Plano3D.parado(Imagenes.de(k .. "0"), w, h)
	l.parte.Name = k
	if brilla then Plano3D.brilla(l, Imagenes.de("blanco")); l.dibujo.EmissiveStrength = 0.9 end
	return { l = l, k = k, clave = "0", ox = if s then s.ox else 1.5, oy = if s then s.oy else 1.5 }
end
local function pon(b: Bicho, f: number, espejo: boolean, x: number, y: number, alto: number, z: number?)
	local clave = f .. (if espejo then "|" else "")
	if b.clave ~= clave then b.clave = clave; b.l.dibujo.ColorMapContent = Imagenes.de(b.k .. f, espejo) end
	table.insert(partes, b.l.parte)
	table.insert(marcos, Plano3D.marco(b.l, x, y, if espejo then b.l.w - b.ox else b.ox, b.oy, alto, z))
end
local function quita(b: Bicho)
	table.insert(partes, b.l.parte)
	table.insert(marcos, LEJOS)
end
function Ambiente.arma()
	for _, h in HUMOS do for _, q in Cosas.puestas do
		if q.k == h[1] then for i = 0, 2 do table.insert(humos, { b = bicho(h[4] :: string), x = q.x + (h[2] :: number), y = q.y, alto = h[3] :: number, i = i }) end end
	end end
	for i in MARIPOSAS do mariposas[i] = bicho("mariposas") end
	for i in PALOMAS do palomas[i] = { b = bicho("palomas"), vuela = 0, d = if i % 2 == 0 then 1 else -1 } end
	for i = 1, PETALOS do petalos[i] = bicho("petalo") end
	for i = 1, LUCES do luces[i] = bicho("luciernaga", true) end
end
function Ambiente.pasa(t: number, noche: number, gente: Gente)
	table.clear(partes)
	table.clear(marcos)
	for _, h in humos do
		local u = (t * 0.42 + h.i / 3 + h.x * 0.013) % 1
		pon(h.b, math.min(5, math.floor(u * 6)), false, math.round(h.x + u * 9 + math.sin(u * 6 + h.i) * 2), h.y, math.round(h.alto + u * 26), h.y + 1)
	end
	for i, b in mariposas do
		local c = MARIPOSAS[i]
		if noche > 0.6 then quita(b) else
			local x, y = c[1] + math.sin(t * 0.7 + i * 2) * 15 + math.sin(t * 2.3 + i) * 4, c[2] + math.cos(t * 0.5 + i) * 7
			pon(b, (i % 4) * 2 + math.floor(t * 9 + i) % 2, false, math.round(x), y, math.round(13 + math.sin(t * 3 + i) * 4))
		end
	end
	for i, p in palomas do
		local c = PALOMAS[i]
		if p.vuela == 0 then for _, g in gente do if g.camina and math.abs(g.x - c[1]) < 26 and math.abs(g.y - c[2]) < 17 then p.vuela = t + i * 0.037 end end end
		local e = if p.vuela > 0 then t - p.vuela else -1
		if e > 14 then p.vuela, e = 0, -1 end
		if e < 0 then pon(p.b, if math.sin(t / 0.77 + i * 2) > 0.2 and math.floor(t * 5) % 2 == 1 then 1 else 0, i % 2 == 1, c[1], c[2], 0)
		else
			local k = if e < 1.5 then e / 1.5 elseif e > 12.5 then (14 - e) / 1.5 else 1
			if k >= 1 then quita(p.b) else pon(p.b, 2 + math.floor(t * 14 + i) % 4, p.d < 0, math.round(c[1] + p.d * k * 90), c[2], math.round(k * k * 130 + k * 14), c[2] + 60) end
		end
	end
	for i, b in petalos do -- caen, planean y descansan un rato en el piso
		local c, dura = CEREZOS[i % #CEREZOS + 1], 9 + azar(i) * 6
		local v = t / dura + azar(i + 40)
		local n, u = math.floor(v), v % 1
		local k = math.min(1, u / 0.72)
		local gira = math.sin(k * 26 + i) > 0 and u < 0.72
		pon(b, (if i % 3 == 0 then 1 else 0) + (if gira then 0 else 2), false, math.round(c[1] + (azar(i * 3 + n) - 0.5) * c[3] + k * 44 + math.sin(k * 11 + i) * 7 * (1 - k)), c[2] + 8 * azar(i + n * 7), math.round(c[4] * (1 - k)) + 0.5)
	end
	for i, b in luces do
		local v = math.sin(t / 0.64 + i * 1.9)
		if noche < 0.7 or v < -0.1 then quita(b) else
			pon(b, if v > 0.5 then 1 else 0, false, math.round(azar(i) * 720 + math.sin(t / 1.9 + i) * 15), 150 + azar(i + 70) * 90, math.round(8 + azar(i + 9) * 26 + math.cos(t / 1.5 + i * 2) * 9))
		end
	end
	workspace:BulkMoveTo(partes, marcos, Enum.BulkMoveMode.FireCFrameChanged)
end
return Ambiente
