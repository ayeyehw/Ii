--!strict
-- Pedacitos, humo y pétalos sueltos: saltan, caen y se apagan. Las piezas se reciclan.
local Imagenes = require(script.Parent.Imagenes)
local Plano3D = require(script.Parent.Plano3D)
local Polvo = {}
type Grano = { l: Plano3D.Lamina, x: number, y: number, alto: number, vx: number, vy: number, va: number, peso: number, nace: number, dura: number, cuadros: number, k: string, f: number }
local LEJOS = CFrame.new(0, -500, 0)
local vivos: { Grano }, libres: { Plano3D.Lamina } = {}, {}
local partes: { BasePart }, marcos: { CFrame } = {}, {}
local function nuevo(k: string, w: number, h: number, g: any, t: number)
	if #vivos > 90 then return end
	local l = table.remove(libres) or Plano3D.parado(Imagenes.de(k), w, h)
	l.w, l.h = w, h
	l.parte.Size, l.parte.Name = Vector3.new(w * Plano3D.PX, h * Plano3D.PX, 0.05), "polvo"
	l.dibujo.ColorMapContent, l.dibujo.Transparency = Imagenes.de(k), 0
	g.l, g.nace, g.f = l, t, 0
	table.insert(vivos, g)
end
-- algo que se rompe: n pedazos saltan desde (x, y) y quedan un momento en el piso
function Polvo.pedazos(k: string, x: number, y: number, n: number, t: number)
	for i = 1, n do
		local a = i / n * 2 * math.pi + math.random()
		nuevo(k, 4, 4, { x = x, y = y, alto = 8 + math.random() * 8, vx = math.cos(a) * (18 + math.random() * 34), vy = math.sin(a) * (10 + math.random() * 16), va = 50 + math.random() * 50, peso = 260, dura = 0.7 + math.random() * 0.4, cuadros = 0, k = k }, t)
	end
end
-- una nubecita al caer o al partir
function Polvo.nube(x: number, y: number, t: number)
	for i = -1, 1, 2 do nuevo("vapor0", 14, 11, { x = x, y = y + 1, alto = 2, vx = i * 26, vy = 0, va = 6, peso = 0, dura = 0.42, cuadros = 6, k = "vapor" }, t) end
end
function Polvo.pasa(dt: number, t: number)
	table.clear(partes)
	table.clear(marcos)
	for i = #vivos, 1, -1 do
		local g = vivos[i]
		local e = (t - g.nace) / g.dura
		table.insert(partes, g.l.parte)
		if e >= 1 then
			table.insert(marcos, LEJOS)
			table.insert(libres, g.l)
			table.remove(vivos, i)
		else
			g.x += g.vx * dt
			g.y += g.vy * dt
			g.va -= g.peso * dt
			g.alto += g.va * dt
			if g.alto < 1 then g.alto, g.va, g.vx, g.vy = 1, -g.va * 0.35, g.vx * 0.5, g.vy * 0.5 end
			if g.cuadros > 0 then
				local f = math.min(g.cuadros - 1, math.floor(e * g.cuadros))
				if f ~= g.f then g.f = f; g.l.dibujo.ColorMapContent = Imagenes.de(g.k .. f) end
			elseif e > 0.75 then g.l.dibujo.Transparency = 0.5 end
			table.insert(marcos, Plano3D.marco(g.l, g.x, g.y, g.l.w / 2, g.l.h / 2, g.alto))
		end
	end
	if #partes > 0 then workspace:BulkMoveTo(partes, marcos, Enum.BulkMoveMode.FireCFrameChanged) end
end
return Polvo
