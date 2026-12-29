--!strict
-- Lo que anda suelto: monedas y cosas en el piso, lo que se lanza, bombas y explosiones, flechas que caen, el rayo y las gallinas.
-- Solo se ve: qué pasa de verdad lo decide el servidor.
local Plaza = game:GetService("ReplicatedStorage").Plaza
local Cosas = require(Plaza.Cosas)
local Plano = require(Plaza.Plano)
local Imagenes = require(script.Parent.Imagenes)
local Plano3D = require(script.Parent.Plano3D)
local Suelto = {}
type Piso = { l: Plano3D.Lamina, s: Plano3D.Lamina, x: number, y: number, x0: number, y0: number, nace: number, va: { x: number, y: number }?, desde: number }
type Vuelo = { l: Plano3D.Lamina, x0: number, y0: number, x: number, y: number, nace: number, dura: number, alto: number, giro: boolean, recto: boolean, alLlegar: (() -> ())? }
type Efecto = { l: Plano3D.Lamina, x: number, y: number, nace: number, dura: number, k: string, cuadros: number, f: number, giro: number, alto: number }
type Gallina = { l: Plano3D.Lamina, x: number, y: number, tx: number, ty: number, espera: number, hasta: number, color: number, f: string, corre: number }
local piso: { [number]: Piso } = {}
local vuelos: { Vuelo }, efectos: { Efecto }, gallinas: { Gallina } = {}, {}, {}
local G = Cosas.sprites.corredoras
local function lamina(k: string, nombre: string, luz: boolean?): Plano3D.Lamina
	local t = Imagenes.tamano(k)
	local l = Plano3D.parado(Imagenes.de(k), t.X, t.Y)
	l.parte.Name = nombre
	Plano3D.brilla(l, Imagenes.de("blanco"))
	if luz then l.dibujo.EmissiveStrength = 0.7 end
	return l
end
function Suelto.pon(id: number, k: string, x: number, y: number, x0: number, y0: number, t: number)
	if piso[id] then return end
	local s = Plano3D.acostado(Imagenes.de("sombra"), 9, 4, 40)
	s.parte.Name = "sombra"
	piso[id] = { l = lamina("i_" .. k, "cosa"), s = s, x = x, y = y, x0 = x0, y0 = y0, nace = t, desde = 0 }
end
local function quita(id: number)
	local c = piso[id]
	c.l.parte:Destroy()
	c.s.parte:Destroy()
	piso[id] = nil
end
function Suelto.toma(id: number, quien: { x: number, y: number }?, t: number) -- vuela a quien la tomó
	local c = piso[id]
	if not c then return end
	if quien then c.va, c.desde = quien :: any, t else quita(id) end
end
function Suelto.lanza(k: string, x0: number, y0: number, x: number, y: number, t: number, dura: number)
	table.insert(vuelos, { l = lamina("i_" .. k, "lanzada", true), x0 = x0, y0 = y0, x = x, y = y, nace = t, dura = dura, alto = 34, giro = true, recto = false })
end
local function diana(x: number, y: number, t: number, dura: number)
	local l = Plano3D.acostado(Imagenes.de("diana"), 48, 28, 36)
	l.parte.Name = "marca"
	table.insert(efectos, { l = l, x = x, y = y, nace = t, dura = dura, k = "diana", cuadros = 0, f = 0, giro = 0, alto = 0 })
end
function Suelto.bomba(x: number, y: number, t: number, dura: number) -- cae del cielo
	diana(x, y, t, dura)
	table.insert(vuelos, { l = lamina("i_bomba", "bomba", true), x0 = x, y0 = y, x = x, y = y, nace = t, dura = dura, alto = 190, giro = true, recto = true })
end
function Suelto.boom(x: number, y: number, t: number)
	table.insert(efectos, { l = lamina("boom0", "boom", true), x = x, y = y, nace = t, dura = 0.42, k = "boom", cuadros = 5, f = 0, giro = 0, alto = 12 })
end
function Suelto.rayo(x: number, y: number, a: number, alto: number, t: number)
	table.insert(efectos, { l = lamina("rayo", "rayo", true), x = x + math.cos(a) * 137, y = y, nace = t, dura = 0.3, k = "rayo", cuadros = 0, f = 0, giro = -a, alto = alto - math.sin(a) * 137 })
end
function Suelto.flecha(x: number, y: number, t: number, alLlegar: () -> ())
	table.insert(vuelos, { l = lamina("flecha", "flechaCae", true), x0 = x, y0 = y, x = x, y = y, nace = t, dura = 0.28, alto = 120, giro = false, recto = true, alLlegar = alLlegar })
end
local function gallina(x: number, y: number, dorada: boolean, hasta: number, corre: number)
	local color = if dorada then 3 else math.random(0, 2)
	local l = lamina("corredoras" .. color * 4, "gallinaSuelta")
	table.insert(gallinas, { l = l, x = x, y = y, tx = x, ty = y, espera = 0, hasta = hasta, color = color, f = "", corre = corre })
end
function Suelto.nace(x: number, y: number, dorada: boolean, t: number, dura: number) gallina(x, y, dorada, t + dura, 0) end
function Suelto.estampida(t: number)
	for _ = 1, 16 do gallina(-20 - math.random() * 160, 200 + math.random() * 360, math.random() < 0.1, t + 16, 80 + math.random() * 60) end
end
function Suelto.pasa(dt: number, t: number, luces: number)
	for id, c in piso do
		c.l.dibujo.EmissiveStrength = 0.15 + luces * 0.5
		local e = math.min(1, (t - c.nace) / 0.4)
		local x, y, alto = c.x0 + (c.x - c.x0) * e, c.y0 + (c.y - c.y0) * e, math.sin(e * math.pi) * 20 + math.round(math.sin(t * 3 + id) * 1.2 + 1.2)
		if c.va then
			local q = (t - c.desde) / 0.18
			if q >= 1 then quita(id); continue end
			x, y, alto = x + (c.va.x - x) * q, y + (c.va.y - y) * q, alto + 9 * q
		end
		c.l.parte.CFrame = Plano3D.marco(c.l, x, y, c.l.w / 2, c.l.h, alto)
		c.s.parte.CFrame = Plano3D.marcoPiso(c.s, x, y, 0.05)
	end
	for i = #vuelos, 1, -1 do
		local v = vuelos[i]
		local e = (t - v.nace) / v.dura
		if e >= 1 then
			v.l.parte:Destroy()
			table.remove(vuelos, i)
			if v.alLlegar then v.alLlegar() end
		else
			local alto = if v.recto then (1 - e) * v.alto else math.sin(e * math.pi) * v.alto + 9 * (1 - e)
			v.l.parte.CFrame = Plano3D.marco(v.l, v.x0 + (v.x - v.x0) * e, v.y0 + (v.y - v.y0) * e, v.l.w / 2, v.l.h / 2, alto + 5, nil, if v.giro then math.floor(e * 8) * math.pi / 4 else -math.pi / 2)
		end
	end
	for i = #efectos, 1, -1 do
		local f = efectos[i]
		local e = (t - f.nace) / f.dura
		if e >= 1 then f.l.parte:Destroy(); table.remove(efectos, i); continue end
		if f.k == "diana" then
			f.l.dibujo.Transparency = if e > 0.6 and math.floor(t * 12) % 2 == 0 then 0.5 else 0
			f.l.parte.CFrame = Plano3D.marcoPiso(f.l, f.x, f.y, 0.07)
			continue
		end
		if f.cuadros > 0 then
			local n = math.floor(e * f.cuadros)
			if n ~= f.f then f.f = n; f.l.dibujo.ColorMapContent = Imagenes.de(f.k .. n); f.l.dibujo.EmissiveStrength = if n > 2 then 0.1 else 0.7 end
		elseif e > 0.6 then f.l.dibujo.Transparency = 0.5 end
		f.l.parte.CFrame = Plano3D.marco(f.l, f.x, f.y, f.l.w / 2, f.l.h / 2, f.alto, f.y + 6, f.giro)
	end
	for i = #gallinas, 1, -1 do
		local g = gallinas[i]
		if t > g.hasta or g.x > 760 then g.l.parte:Destroy(); table.remove(gallinas, i); continue end
		local anda = true
		if g.corre > 0 then g.x += g.corre * dt
		elseif t < g.espera then anda = false
		else
			local dx, dy = g.tx - g.x, g.ty - g.y
			local d = math.sqrt(dx * dx + dy * dy)
			if d < 2 then
				anda, g.espera = false, t + 0.6 + math.random() * 2.5
				g.tx, g.ty = g.x + math.random(-46, 46), g.y + math.random(-30, 30)
			else
				local nx, ny = Plano.camina(g.x, g.y, dx / d * 24 * dt, dy / d * 24 * dt)
				if math.abs(nx - g.x) + math.abs(ny - g.y) < 0.01 then g.tx, g.ty = g.x, g.y end -- topó: se queda
				g.x, g.y = nx, ny
			end
		end
		local k = "corredoras" .. g.color * 4 + (if anda then math.floor(t * (if g.corre > 0 then 14 else 7) + i) % 4 else 0)
		local espejo = g.corre == 0 and g.tx < g.x - 1
		local clave = k .. tostring(espejo)
		if clave ~= g.f then g.f = clave; g.l.dibujo.ColorMapContent = Imagenes.de(k, espejo) end
		g.l.parte.CFrame = Plano3D.marco(g.l, math.round(g.x), math.round(g.y), G.ox, G.oy, if g.corre > 0 then math.round(math.abs(math.sin(t * 14 + i)) * 2) else 0)
	end
end
return Suelto
