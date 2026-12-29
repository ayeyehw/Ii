--!strict
-- Una persona en la Plaza: su cuerpo, su sombra, el arma en la mano con su manera de pegar y, de noche, la luz del núcleo.
local Plaza = game:GetService("ReplicatedStorage").Plaza
local Cosas = require(Plaza.Cosas)
local Lugares = require(Plaza.Lugares)
local Reglas = require(Plaza.Reglas)
local Imagenes = require(script.Parent.Imagenes)
local Plano3D = require(script.Parent.Plano3D)
local Persona = {}
Persona.__index = Persona
local Paquete = require(Plaza.Paquete)
local T = Cosas.persona
local BARRE = 0.22 -- segundos que dura el barrido del mango largo
type Datos = {
	x: number, y: number, vista: number, camina: boolean, angulo: number, cabeza: number, anda: number, retrocede: number, armaN: number, tiros: number?, tensa: number, barre: number, sentado: number, vida: number, marcas: number, rueda: number, herida: number, grande: number, corazones: Plano3D.Lamina?, insignia: Plano3D.Lamina?, vidaDe: number,
	salto: { i: number, x: number, y: number, t: number }?, gesto: { i: number, t: number }?, cuerpo: Plano3D.Lamina, sombra: Plano3D.Lamina, arma: Plano3D.Lamina, tajo: Plano3D.Lamina?, flecha: Plano3D.Lamina?, globo: Plano3D.Lamina?, luz: PointLight, armaDe: string, cuadro: string, fase: number,
}
export type Persona = typeof(setmetatable({} :: Datos, Persona))

function Persona.nueva(x: number, y: number): Persona
	local cuerpo = Plano3D.parado(Imagenes.de("p1q0"), T.w, T.h)
	local sombra = Plano3D.acostado(Imagenes.de("sombra"), 16, 7, 40)
	local arma = Plano3D.parado(Imagenes.de("arma"), 15, 9)
	cuerpo.parte.Name, sombra.parte.Name, arma.parte.Name = "persona", "sombra", "arma"
	Plano3D.brilla(cuerpo, Imagenes.de("blanco"))
	local luz = Instance.new("PointLight")
	luz.Range, luz.Shadows, luz.Brightness = 8, false, 0
	luz.Parent = arma.parte
	return setmetatable({ x = x, y = y, vista = 2, camina = false, angulo = 0, cabeza = 1, anda = 0, retrocede = 0, armaN = 1, tensa = 0, barre = -9, sentado = 0, vida = Reglas.VIDA, marcas = 0, rueda = -9, herida = -9, grande = 1, vidaDe = -1, cuerpo = cuerpo, sombra = sombra, arma = arma, luz = luz, armaDe = "", fase = x % 3, cuadro = "" } :: Datos, Persona)
end
-- la gente se dibuja de lado: 2 mira a la derecha y 4 es su espejo
function Persona.vistaDe(a: number): number
	return if math.cos(a) < 0 then 4 else 2
end
function Persona.mano(p: Persona): (number, number, number) -- la boca del arma: x, y del pie y alto
	return p.x + math.cos(p.angulo) * 15, p.y + math.sin(p.angulo) * 9 * 0.6, 5 - math.sin(p.angulo) * 7
end
-- el gesto de cada arma: la de gatillo retrocede, la de mango barre y la de cuerda se suelta
function Persona.pega(p: Persona, t: number)
	if Reglas.ARMAS[p.armaN].varios then p.barre = t else p.retrocede = 3 end
end
local function extra(l: Plano3D.Lamina?, k: string, w: number, h: number, nombre: string): Plano3D.Lamina
	if l then return l end
	local n = Plano3D.parado(Imagenes.de(k), w, h)
	Plano3D.brilla(n, Imagenes.de("blanco"))
	n.parte.Name = nombre
	return n
end
function Persona.marca(p: Persona, k: string): boolean return bit32.band(p.marcas, (Paquete.MARCAS :: any)[k]) > 0 end
local function suelta(l: Plano3D.Lamina?): Plano3D.Lamina?
	if l then l.parte:Destroy() end
	return nil
end
function Persona.dibuja(p: Persona, t: number, dt: number, luces: number)
	-- dónde se ve: de pie, sentada o en el aire
	local x, y, sube, z, vista = p.x, p.y, 0, nil :: number?, p.vista
	local f, paso = 0, "q"
	local salto = p.salto
	if salto then
		local a = Lugares.ATAJOS[salto.i]
		local e = (t - salto.t) / a.dura
		if e >= 1 then p.salto = nil else
			local u = if a.alto > 0 then e else e * e
			x, y, sube = salto.x + (a.tx - salto.x) * u, salto.y + (a.ty - salto.y) * u, math.sin(math.pi * e) * a.alto
			z = math.max(salto.y, a.ty) + 2
			if a.alto > 0 then f, paso = 2, "c" else paso = "s" end
		end
	end
	local asiento = Lugares.ASIENTOS[p.sentado]
	if p.salto then -- ya está
	elseif asiento then
		x, y, sube, z, vista = asiento.x, asiento.y, asiento.sube, asiento.y + 1, asiento.vista
		f, paso = math.floor((t + p.fase) / 0.7) % 2, "s"
	elseif p.camina then
		p.anda += dt * 10
		f, paso = math.floor(p.anda) % 4, "c"
	else
		p.anda = 0
		f = math.floor((t + p.fase) * 8) % 8
	end
	local g = p.gesto
	if g and t - g.t > 2.4 then p.gesto = nil; g = nil; p.globo = suelta(p.globo) end
	if g and Reglas.GESTOS[g.i] == "baile" and not asiento then
		sube += math.abs(math.sin((t - g.t) * 9)) * 3
		if math.floor((t - g.t) * 4) % 2 == 1 then vista = if vista == 4 then 2 else 4 end
	end
	p.retrocede = math.max(0, p.retrocede - dt * 22)
	local clave = `p{p.cabeza}{paso}{f}`
	if p.cuadro ~= clave .. vista then
		p.cuadro = clave .. vista
		p.cuerpo.dibujo.ColorMapContent = Imagenes.de(clave, vista == 4)
	end
	-- lo que le pasa: rueda, está en el suelo, creció, acaba de recibir un golpe
	local cae = Persona.marca(p, "cae")
	local grande = if Persona.marca(p, "grande") then 2 else 1
	if p.grande ~= grande then
		p.grande, p.cuerpo.w, p.cuerpo.h = grande, T.w * grande, T.h * grande
		p.cuerpo.parte.Size = Vector3.new(T.w * grande * Plano3D.PX, T.h * grande * Plano3D.PX, 0.05)
	end
	local rodando = (t - p.rueda) / Reglas.RUEDA.dura
	local vuelta = if cae then math.pi / 2 elseif rodando < 1 then math.floor(rodando * 8) * (if vista == 4 then 1 else -1) * math.pi / 4 else nil
	p.cuerpo.dibujo.Transparency = if Persona.marca(p, "protegida") and math.floor(t * 10) % 2 == 0 then 0.5 else 0
	p.cuerpo.dibujo.Color3 = if t - p.herida < 0.14 then Color3.fromRGB(255, 110, 110) else Color3.new(1, 1, 1)
	p.cuerpo.parte.CFrame = Plano3D.marco(p.cuerpo, x, y, T.ox * grande, T.oy * grande, sube - (if cae then 9 * grande elseif rodando < 1 then 5 else 0), z, vuelta)
	local arriba = (z or y) + 2
	if p.vida < Reglas.VIDA and not cae then -- los corazones se ven solo si falta alguno
		local l = extra(p.corazones, "vida5", 49, 9, "corazones")
		p.corazones = l
		if p.vidaDe ~= p.vida then p.vidaDe = p.vida; l.dibujo.ColorMapContent = Imagenes.de("vida" .. p.vida) end
		l.dibujo.EmissiveStrength = luces * 0.6
		l.parte.CFrame = Plano3D.marco(l, x, y, 24.5, 9, sube + (if p.cuerpo.parte:FindFirstChild("nombre") then T.h * grande + 8 else T.h * grande - 4) + (if Persona.marca(p, "corona") then 9 else 0), arriba)
	elseif p.corazones then p.corazones = suelta(p.corazones) end
	local lleva = if Persona.marca(p, "corona") then "i_corona" elseif Persona.marca(p, "paz") then "i_paz" else nil
	if lleva and not cae and not (rodando < 1) then
		local n = p.insignia
		if n and n.parte.Name ~= lleva then n = suelta(n) end
		local q = Imagenes.tamano(lleva)
		local l = extra(n, lleva, q.X, q.Y, lleva)
		p.insignia = l
		l.dibujo.EmissiveStrength = luces * 0.6
		l.parte.CFrame = if lleva == "i_corona" then Plano3D.marco(l, x, y, q.X / 2, q.Y, sube + T.oy * grande - 3, arriba) else Plano3D.marco(l, x, y, q.X + 7, q.Y, sube + T.oy * grande - 6, arriba)
	elseif p.insignia then p.insignia = suelta(p.insignia) end
	p.sombra.parte.CFrame = Plano3D.marcoPiso(p.sombra, x, y, 0.06)
	if g then
		local k = "g_" .. Reglas.GESTOS[g.i]
		local n = p.globo
		if not n or n.parte.Name ~= k then
			suelta(n)
			local q = Imagenes.tamano(k)
			n = extra(nil, k, q.X, q.Y, k)
			p.globo = n
		end
		local globo = n :: Plano3D.Lamina
		globo.dibujo.EmissiveStrength = luces * 0.6
		globo.parte.CFrame = Plano3D.marco(globo, x, y, globo.w / 2, globo.h, sube + 23 + math.round(math.sin(math.min(1, (t - g.t) * 6) * math.pi) * 3), (z or y) + 3)
	end
	-- el arma gira en 24 pasos; mirando hacia arriba queda detrás del cuerpo
	local arma = Reglas.ARMAS[p.armaN]
	local e = (t - p.barre) / BARRE
	local giro = p.angulo
	if e < 1 then giro += math.rad(-80 + 160 * (1 - (1 - e) ^ 2)) end
	local a = math.round(giro / math.rad(15)) * math.rad(15)
	local alReves = math.cos(a) < -0.01
	local de = arma.dibujo .. (if alReves then "|" else "")
	if p.armaDe ~= de then
		if p.arma.w ~= arma.w then p.arma.w, p.arma.h = arma.w, arma.h; p.arma.parte.Size = Vector3.new(arma.w * Plano3D.PX, arma.h * Plano3D.PX, 0.05) end
		p.armaDe = de
		p.arma.dibujo.ColorMapContent = Imagenes.de(arma.dibujo, alReves)
		p.luz.Color = Color3.fromRGB(arma.luz[1], arma.luz[2], arma.luz[3])
	end
	p.arma.dibujo.Transparency = if cae or rodando < 1 then 1 else 0
	local r = arma.mano - p.retrocede + (if e < 1 then 3 else 0)
	local alto = sube + 4 + (if p.camina and f % 2 == 1 then 1 else 0)
	local linea = (z or y) + (if math.sin(a) < -0.5 then -1.5 else 1.5)
	local rota = -a + (if alReves then math.pi else 0)
	p.arma.parte.CFrame = Plano3D.marco(p.arma, x + math.cos(a) * r, y, arma.w / 2, arma.h / 2, alto - math.sin(a) * r * 0.7, linea, rota)
	p.luz.Brightness = luces * (1.6 + p.tensa * 2)
	if e < 1 then -- la media luna del barrido
		local l = extra(p.tajo, "tajo", 40, 72, "tajo")
		p.tajo = l
		local b = p.angulo
		l.dibujo.Transparency = if e > 0.7 then 0.55 else 0
		l.dibujo.EmissiveStrength = 0.4 + luces * 0.4
		l.parte.CFrame = Plano3D.marco(l, x + math.cos(b) * 20, y, 20, 36, sube + 8 - math.sin(b) * 20, linea + 1, -b)
	elseif p.tajo then p.tajo = suelta(p.tajo) end
	if p.tensa > 0.05 and arma.tensado > 0 then -- la flecha va hacia atrás mientras se tensa
		local l = extra(p.flecha, "flecha", 14, 5, "flechaLista")
		p.flecha = l
		l.dibujo.EmissiveStrength = p.tensa * 0.7
		local q = 9 - p.tensa * 5
		l.parte.CFrame = Plano3D.marco(l, x + math.cos(a) * q, y, 7, 2.5, alto - math.sin(a) * q * 0.7, linea + 0.5, -a)
	elseif p.flecha then p.flecha = suelta(p.flecha) end
	p.cuerpo.dibujo.EmissiveStrength = luces * 0.3 -- de noche se distingue siempre a la gente
end
function Persona.quita(p: Persona)
	for _, l in { p.cuerpo, p.sombra, p.arma, p.tajo, p.flecha, p.globo, p.corazones, p.insignia } :: { any } do l.parte:Destroy() end
end
return Persona
