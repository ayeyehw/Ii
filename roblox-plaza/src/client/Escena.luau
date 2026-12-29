--!strict
-- La Plaza: el piso, el cielo, cada cosa en su lugar, las luces y el paso del día.
local Lighting = game:GetService("Lighting")
local Plaza = game:GetService("ReplicatedStorage").Plaza
local Cosas = require(Plaza.Cosas)
local Hora = require(Plaza.Hora)
local Lugares = require(Plaza.Lugares)
local Medidas = require(Plaza.Medidas)
local Imagenes = require(script.Parent.Imagenes)
local Plano3D = require(script.Parent.Plano3D)
local Escena = {}
local PX = Medidas.PX

type Cosa = { l: Plano3D.Lamina, k: string, f: number, m: boolean, n: number, luz: boolean, cuadro: string, x: number, y: number, base: CFrame, faro: number? }
type Luz = { luz: PointLight, fuerza: number, fase: number, fuego: boolean }
local cosas: { Cosa } = {}
local luces: { Luz } = {}
local charcos: { { d: Decal, a: number } } = {}
local pisos: { { d: Decal, k: string, de: string } } = {}
local cielo: Plano3D.Lamina
local cieloDe = "cieloDia"
local agujas: { Part } = {}
local ojos: Cosa? = nil
local CUADROS: { [string]: number } = { fuente = 9, reloj = 5, antorcha = 8, meta = 5, gato = 1.2 } -- cuadros por segundo de lo que se mueve solo
local temblor: { [Cosa]: number } = {} -- cuándo les pegaron
local blancos: { [number]: Cosa } = {} -- la cosa de cada blanco de Lugares
local faros: { { c: Cosa, luz: PointLight, charco: Decal, v: number } } = {} -- los faroles de las raíces
local despierto = 0 -- cuánto abre los ojos el árbol
Escena.hongo = -9 -- cuándo saltaron en el hongo
Escena.carrera = false
Escena.nota = -9 -- cuándo terminó la prueba: los tres jueces levantan su cartel
Escena.hora = 12

local function pon(k: string, x: number, y: number, f: number, m: boolean, z: number, sube: number?): Cosa
	local s = Cosas.sprites[k]
	local l = Plano3D.parado(Imagenes.de(k .. f, m), s.w, s.h)
	l.parte.Name = k
	l.parte.CFrame = Plano3D.marco(l, x, y, if m then s.w - s.ox else s.ox, s.oy, sube, z)
	local c: Cosa = { l = l, k = k, f = f, m = m, n = s.n, luz = s.luz, cuadro = "", x = x, y = y, base = l.parte.CFrame }
	table.insert(cosas, c)
	return c
end
local function piso(k: string, y0: number, alto: number, hondo: number)
	local l = Plano3D.acostado(Imagenes.de(k), Medidas.W, alto, hondo)
	l.parte.Name = k
	l.parte.CFrame = Plano3D.marcoPiso(l, Medidas.W / 2, y0 + alto / 2, 0.02)
	Plano3D.brilla(l, Imagenes.de(k .. "m"))
	table.insert(pisos, { d = l.dibujo, k = k, de = k })
end
function Escena.arma()
	-- nada de brillos ni sombras del motor: el dibujo ya trae su luz pintada; de noche alumbran los faroles
	Lighting.LightingStyle = Enum.LightingStyle.Realistic
	Lighting.Brightness, Lighting.GlobalShadows = 0, false
	Lighting.EnvironmentDiffuseScale, Lighting.EnvironmentSpecularScale = 0, 0
	Lighting.FogEnd = 100000
	cielo = Plano3D.acostado(Imagenes.de("cieloDia"), Medidas.W, 140, 120)
	cielo.parte.Name = "cielo"
	cielo.parte.CFrame = Plano3D.marcoPiso(cielo, Medidas.W / 2, 0, 0)
	Plano3D.brilla(cielo, Imagenes.de("blanco"))
	piso("fondo", 0, 143, 100)
	piso("suelo", 143, 449, 100)
	for _, q in Cosas.puestas do
		pon(q.k, q.x, q.y, q.f, q.m, q.z)
		if q.k == "reloj" then
			for i, a in { { 12, Color3.fromRGB(138, 36, 88) }, { 8, Color3.fromRGB(198, 60, 98) } } :: { { any } } do
				local p = Plano3D.pieza(Vector3.new(i * PX, a[1] * PX, 0.05))
				p.Color, p.Name = a[2], "aguja"
				agujas[i] = p
			end
			local mx, mz = Medidas.mundo(q.x, q.y)
			Escena.caraReloj = CFrame.fromMatrix(Vector3.new(mx, 0, mz) + Vector3.xAxis * 3 * PX + Plano3D.ARRIBA * 84 * PX + Plano3D.ATRAS * 0.1, Vector3.xAxis, Plano3D.ARRIBA, Plano3D.ATRAS)
		end
		for _, u in Cosas.luces[q.k] or {} do
			local p = Plano3D.pieza(Vector3.one * 0.1)
			p.Transparency, p.Name = 1, "luz"
			local mx, mz = Medidas.mundo(q.x + u[1], q.y)
			p.Position = Vector3.new(mx, 0, mz) + Plano3D.ARRIBA * (-u[2] * PX) + Plano3D.ATRAS * 1.2
			local e = Instance.new("PointLight")
			e.Color, e.Range, e.Shadows, e.Brightness = Color3.fromHex(u[4]), u[3] * PX * 2, false, 0
			e.Parent = p
			table.insert(luces, { luz = e, fuerza = u[5], fase = q.x * 0.37 + q.y, fuego = q.k == "antorcha" or q.k == "fragua" })
		end
		local primera = Cosas.luces[q.k]
		if primera then -- el charco de luz en el piso, en niveles planos
			local r = primera[1][3] * 1.25
			local l = Plano3D.acostado(Imagenes.de(if q.k == "fuente" or q.k == "arbolon" then "luzFria" else "luzCalida"), r * 2, r * 2 * Medidas.SEN, 60)
			l.parte.CFrame = Plano3D.marcoPiso(l, q.x, q.y, 0.04)
			l.parte.Name = "charco"
			Plano3D.brilla(l, Imagenes.de("blanco"))
			l.dibujo.Transparency = 1
			table.insert(charcos, { d = l.dibujo, a = primera[1][5] })
		end
	end
	ojos = pon("ojosArbol", 362, 158, 0, false, 147, 83)
	for i, b in Lugares.BLANCOS do for _, c in cosas do if c.k == b.k and c.x == b.x and c.y == b.y then blancos[i] = c end end end
	for i, q in Lugares.FAROLES do
		local c = pon("farolito", q[1], q[2], 0, false, q[2])
		c.faro = i
		local e = Instance.new("PointLight")
		e.Color, e.Range, e.Shadows, e.Brightness = Color3.fromHex("#8fe9ff"), 7, false, 0
		e.Parent = c.l.parte
		local l = Plano3D.acostado(Imagenes.de("luzFria"), 60, 36, 60)
		l.parte.CFrame, l.parte.Name = Plano3D.marcoPiso(l, q[1], q[2], 0.05), "charco"
		Plano3D.brilla(l, Imagenes.de("blanco"))
		l.dibujo.Transparency = 1
		faros[i] = { c = c, luz = e, charco = l.dibujo, v = 0 }
	end
end
Escena.caraReloj = CFrame.identity

function Escena.golpea(i: number, t: number)
	if blancos[i] then temblor[blancos[i]] = t end
end
-- 0 entero, 1 trizado, 2 casi roto, 3 ya no está
function Escena.rompe(i: number, paso: number)
	local c = blancos[i]
	c.f = math.min(paso, c.n - 1)
	c.l.dibujo.Transparency = if paso >= 3 then 1 else 0
end
local function pinta(c: Cosa, f: number, noche: boolean)
	local clave = c.k .. f .. (if noche and c.luz then "n" else "")
	if clave == c.cuadro then return end
	c.cuadro = clave
	c.l.dibujo.ColorMapContent = Imagenes.de(clave, c.m)
	if c.luz then c.l.dibujo.EmissiveMaskContent = Imagenes.de(c.k .. f .. "m", c.m) end
end
-- cada cuadro: t en segundos, (px, py) dónde está quien juega, raices cuántas personas hay bajo el árbol
function Escena.pasa(t: number, dt: number, px: number, py: number, raices: number)
	local m = Hora.momento(Escena.hora)
	local ambiente = Color3.new(m.r, m.g, m.b)
	Lighting.Ambient, Lighting.OutdoorAmbient = ambiente, ambiente
	local brillo = m.luces * (1 - (m.r + m.g + m.b) / 3 * 0.6)
	local noche = m.luces > 0.3
	for _, p in pisos do
		local k = if noche then p.k .. "n" else p.k
		if p.de ~= k then p.de = k; p.d.ColorMapContent = Imagenes.de(k) end
		p.d.EmissiveStrength = brillo
	end
	local k = Hora.cielo(Escena.hora)
	if k ~= cieloDe then cieloDe = k; cielo.dibujo.ColorMapContent = Imagenes.de(k) end
	cielo.dibujo.EmissiveStrength = 1 - (m.r + m.g + m.b) / 3 -- el cielo ya trae el color de la hora
	despierto = math.clamp(despierto + (if raices >= 4 then dt else -dt) * 1.4, 0, 1)
	for _, c in cosas do
		local f = c.f
		local v = CUADROS[c.k]
		if v then f = math.floor(t * v + (if c.k == "antorcha" then c.x else 0)) % c.n end
		if c.k == "hongoSalto" then local e = t - Escena.hongo; f = if e < 0.1 then 1 elseif e < 0.32 then 2 else 0
		elseif c.k == "jueces" then f = if t - Escena.nota < 5 then 3 else math.floor(t * 0.6) % 3
		elseif c.k == "partida" then f = if Escena.carrera then 1 else 0
		elseif c.k == "quiosco" or c.k == "quioscoDuerme" then c.l.dibujo.Transparency = if (c.k == "quiosco") == (m.noche < 0.6 or Escena.carrera) then 0 else 1 end
		local g = temblor[c]
		if g then
			local e = t - g
			if c.k == "muneco" or c.k == "pollo" or c.k == "diana" then f = math.min(c.n - 1, if e < 0.09 then 1 elseif e < 0.24 then 2 elseif e < 0.36 then 3 else 0) end
			if c.k == "diana" and e > 0.24 then f = 0 end
			local queda = math.max(0, 0.2 - e) -- lo que se rompe tiembla
			if c.l.parte and c.k ~= "muneco" and c.k ~= "pollo" then c.l.parte.CFrame = c.base + Vector3.xAxis * (math.round(math.sin(e * 70) * queda * 10) * PX) end
			if e > 0.42 then temblor[c] = nil end
		end
		if c == ojos then -- el árbol dormido: de noche abre los ojos si alguien se acerca
			local d = math.sqrt((px - c.x) ^ 2 + (py - c.y) ^ 2)
			c.l.dibujo.Transparency = if m.noche > 0.6 and d < 120 or despierto > 0.5 then 0 else 1
			f = if t % 5 < 0.12 then c.n - 1 else 0
		end
		local faro = c.faro and faros[c.faro]
		if faro then -- se enciende de a uno, por cada persona en las raíces
			faro.v = math.clamp(faro.v + (if (c.faro :: number) <= raices then dt else -dt) * 3, 0, 1)
			local vive = faro.v * (0.94 + 0.06 * math.sin(t * 3 + c.x))
			pinta(c, f, faro.v > 0.3)
			c.l.dibujo.EmissiveStrength, faro.luz.Brightness = vive, vive * (0.3 + m.luces)
			faro.charco.Transparency, faro.charco.EmissiveStrength = 1 - vive * (0.45 + 0.45 * m.luces), vive * 0.7
		else
			pinta(c, f, noche)
			if c.luz then c.l.dibujo.EmissiveStrength = brillo end
		end
	end
	for _, u in luces do
		local vive = if u.fuego then 0.86 + 0.14 * math.sin(t * 9 + u.fase) * math.sin(t * 5.3 + u.fase * 2) else 0.97 + 0.03 * math.sin(t * 1.7 + u.fase)
		u.luz.Brightness = m.luces * u.fuerza * vive * 1.1
		u.luz.Enabled = m.luces > 0.02
	end
	for _, c in charcos do c.d.Transparency = 1 - m.luces * c.a; c.d.EmissiveStrength = m.luces * 0.75 end
	for i, a in agujas do
		local giro = -(if i == 1 then Escena.hora % 1 else Escena.hora / 12 % 1) * 2 * math.pi
		a.CFrame = Escena.caraReloj * CFrame.Angles(0, 0, giro) * CFrame.new(0, a.Size.Y / 2 - 0.2, 0)
	end
end
return Escena
