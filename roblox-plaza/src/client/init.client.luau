--!strict
-- El juego de cada persona: arma la Plaza y la mueve cuadro a cuadro.
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local StarterGui = game:GetService("StarterGui")
local Plaza = ReplicatedStorage:WaitForChild("Plaza")
local Red = ReplicatedStorage:WaitForChild("Red")
local Hora = require(ReplicatedStorage.Plaza.Hora)
local Medidas = require(ReplicatedStorage.Plaza.Medidas)
local Plano = require(ReplicatedStorage.Plaza.Plano)
local Reglas = require(ReplicatedStorage.Plaza.Reglas)
local Balas = require(script.Balas)
local Camara = require(script.Camara)
local Control = require(script.Control)
local Escena = require(script.Escena)
local Imagenes = require(script.Imagenes)
local Panel = require(script.Panel)
local Persona = require(script.Persona)
local Plano3D = require(script.Plano3D)
local yo = Players.LocalPlayer
local Paso, Golpe, Cabeza = Red:WaitForChild("Paso") :: UnreliableRemoteEvent, Red:WaitForChild("Golpe") :: RemoteEvent, Red:WaitForChild("Cabeza") :: RemoteEvent
assert(Plaza)

Imagenes.carga()
Escena.arma()
pcall(function() StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.Health, false) end)
pcall(function() StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.Backpack, false) end)

local p = Persona.nueva(Plano.INICIO[1], Plano.INICIO[2])
p.angulo = -0.4
local function otroCuerpo(d: number)
	p.cabeza = (p.cabeza - 1 + d) % Reglas.CABEZAS + 1
	Cabeza:FireServer(p.cabeza)
end
type Otra = { p: Persona.Persona, x: number, y: number, visto: number }
local otras: { [number]: Otra } = {}
local modoHora, listo, enviado, lejosDesde = 1, 0, 0, 0

Control.empieza()
Panel.arma({
	{ textos = { "Hora real", "Día", "Tarde", "Noche" }, alCambiar = function(n) modoHora = n end },
	{ textos = { "‹" }, ancho = 40, alCambiar = function() otroCuerpo(-1) end },
	{ textos = { "Personaje ›" }, ancho = 108, alCambiar = function() otroCuerpo(1) end },
	{ textos = { "0 balas", "100 balas", "200 balas", "400 balas" }, alCambiar = function(n) Balas.cuantas(({ 0, 100, 200, 400 })[n]) end },
})

local function golpeado(i: number, mio: boolean)
	local m = Reglas.MUNECOS[i]
	if not m then return end
	local t = os.clock()
	Escena.golpea(m.x, m.y, t)
	if mio then
		local mx, mz = Medidas.mundo(m.x + math.random(-6, 6), m.y)
		Panel.dano(Vector3.new(mx, 0, mz) + Plano3D.ARRIBA * 4.6 + Plano3D.ATRAS * 1.5, math.random(8, 12), t)
		Camara.golpe(1.6)
		Golpe:FireServer(i)
	end
end
Golpe.OnClientEvent:Connect(function(i: any) if type(i) == "number" then golpeado(i, false) end end)
Paso.OnClientEvent:Connect(function(lista: { { any } })
	local t = os.clock()
	for _, q in lista do
		if q[1] == yo.UserId then
			-- si el servidor me tiene en otro lado por más de un segundo, manda el servidor
			local d = math.sqrt((q[2] - p.x) ^ 2 + (q[3] - p.y) ^ 2)
			if d < 40 then lejosDesde = t elseif t - lejosDesde > 1 then p.x, p.y, lejosDesde = q[2], q[3], t end
		else
			local o = otras[q[1]]
			if not o then
				local nueva: Otra = { p = Persona.nueva(q[2], q[3]), x = q[2], y = q[3], visto = t }
				otras[q[1]] = nueva
				o = nueva
			end
			o.x, o.y, o.visto = q[2], q[3], t
			o.p.vista, o.p.camina, o.p.angulo, o.p.cabeza = q[4], q[5], q[6], q[7]
		end
	end
end)

local function horaDeVerdad(): number
	local d = os.date("*t") :: any
	return d.hour + d.min / 60 + d.sec / 3600
end
Escena.hora = horaDeVerdad()
lejosDesde = os.clock()

RunService:BindToRenderStep("Plaza", Enum.RenderPriority.Camera.Value + 1, function(dtReal: number)
	local dt, t = math.min(dtReal, 0.05), os.clock()
	Control.lee()
	local v = Control.mueve
	p.camina = v.Magnitude > 0
	if p.camina then p.x, p.y = Plano.camina(p.x, p.y, v.X * Reglas.VELOCIDAD * dt, v.Y * Reglas.VELOCIDAD * dt) end
	if Control.mira then p.angulo = math.atan2(Control.mira.Y, Control.mira.X)
	elseif Control.mouse then
		local mx, my = Camara.apunta(Control.mouse)
		p.angulo = math.atan2(my - p.y, mx - p.x)
	elseif p.camina then p.angulo = math.atan2(v.Y, v.X) end
	p.vista = Persona.vistaDe(p.angulo)
	if Control.dispara and t >= listo then
		listo = t + Reglas.CADENCIA
		p.retrocede = 3
		local bx, by, alto = Persona.mano(p)
		Balas.dispara(bx, by, alto, p.angulo)
	end
	if t - enviado > 1 / 15 then
		enviado = t
		Paso:FireServer(p.x, p.y, p.vista, p.camina, p.angulo)
	end
	-- la hora cambia de a poco, también al apretar el botón
	local meta = if modoHora == 2 then 13 elseif modoHora == 3 then 19.2 elseif modoHora == 4 then 22.5 else horaDeVerdad()
	local falta = (meta - Escena.hora) % 24
	Escena.hora = if falta < 0.02 or falta > 23.98 then meta else (Escena.hora + math.min(falta, dt * 7)) % 24
	local luces = Hora.momento(Escena.hora).luces
	Escena.pasa(t, p.x, p.y)
	Persona.dibuja(p, t, dt, luces)
	for id, o in otras do
		if t - o.visto > 3 then Persona.quita(o.p); otras[id] = nil
		else
			local k = 1 - math.exp(-12 * dt)
			o.p.x += (o.x - o.p.x) * k
			o.p.y += (o.y - o.p.y) * k
			Persona.dibuja(o.p, t, dt, luces)
		end
	end
	Balas.pasa(dt, t, luces, function(i) golpeado(i, true) end)
	Panel.pasa(dtReal, t)
	Camara.sigue(dt, p.x, p.y)
end)
