--!strict
-- El juego de cada persona: arma la Plaza y la mueve cuadro a cuadro.
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local StarterGui = game:GetService("StarterGui")
local TextChatService = game:GetService("TextChatService")
local Plaza = ReplicatedStorage:WaitForChild("Plaza")
local Red = ReplicatedStorage:WaitForChild("Red")
local Hora = require(ReplicatedStorage.Plaza.Hora)
local Lugares = require(ReplicatedStorage.Plaza.Lugares)
local Medidas = require(ReplicatedStorage.Plaza.Medidas)
local Paquete = require(ReplicatedStorage.Plaza.Paquete)
local Plano = require(ReplicatedStorage.Plaza.Plano)
local Reglas = require(ReplicatedStorage.Plaza.Reglas)
local Ambiente = require(script.Ambiente)
local Balas = require(script.Balas)
local Camara = require(script.Camara)
local Carrera = require(script.Carrera)
local Control = require(script.Control)
local Escena = require(script.Escena)
local Imagenes = require(script.Imagenes)
local Panel = require(script.Panel)
local Persona = require(script.Persona)
local Plano3D = require(script.Plano3D)
local Polvo = require(script.Polvo)
local yo = Players.LocalPlayer
local Paso, Golpe = Red:WaitForChild("Paso") :: UnreliableRemoteEvent, Red:WaitForChild("Golpe") :: RemoteEvent
local Cabeza, Accion = Red:WaitForChild("Cabeza") :: RemoteEvent, Red:WaitForChild("Accion") :: RemoteEvent
assert(Plaza)

Imagenes.carga()
Escena.arma()
Ambiente.arma()
Carrera.arma()
pcall(function() StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.Health, false) end)
pcall(function() StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.Backpack, false) end)

local p = Persona.nueva(Plano.INICIO[1], Plano.INICIO[2])
p.angulo, p.tiros = -0.4, 0
local bruni = Persona.nueva(Lugares.BRUNI.x, Lugares.BRUNI.y) -- cuida la puerta de su fragua y presta armas
bruni.cabeza, bruni.armaN, bruni.cuerpo.parte.Name = Reglas.CABEZAS + 1, 2, "bruni"
Panel.nombre(bruni.cuerpo.parte, "Bruni")
local function otroCuerpo(d: number)
	p.cabeza = (p.cabeza - 1 + d) % Reglas.CABEZAS + 1
	Cabeza:FireServer(p.cabeza)
end
type Otra = { p: Persona.Persona, x: number, y: number, visto: number }
local otras: { [number]: Otra } = {}
local marcas: { { id: number, nombre: string, suma: number, arma: number } } = {}
local modoHora, listo, enviado, lejosDesde = 1, 0, 0, 0
local rotos: { [number]: number } = {} -- cuánto le falta a cada cosa que se rompe
local reto: { fin: number, suma: number }? = nil
local quieto = 0 -- hasta cuándo no se maneja (en el aire)
local tensaDesde: number? = nil

local function gesto(i: number)
	if p.gesto and os.clock() - p.gesto.t < 0.5 then return end
	p.gesto = { i = i, t = os.clock() }
	Accion:FireServer("gesto", i)
end
Control.empieza()
Panel.arma({
	{ textos = { "Hora real", "Día", "Tarde", "Noche" }, alCambiar = function(n) modoHora = n end },
	{ textos = { "‹" }, ancho = 40, alCambiar = function() otroCuerpo(-1) end },
	{ textos = { "Personaje ›" }, ancho = 108, alCambiar = function() otroCuerpo(1) end },
	{ textos = { "0 balas", "100 balas", "200 balas", "400 balas" }, alCambiar = function(n) Balas.cuantas(({ 0, 100, 200, 400 })[n]) end },
	{ textos = { "Gestos" }, ancho = 78, alCambiar = function()
		if Panel.eligiendo then Panel.cierra(); return end
		local l: { Panel.Opcion } = {}
		for i, g in Reglas.GESTOS do l[i] = { texto = "", dibujo = "g_" .. g } end
		Panel.elige(l, gesto)
	end },
})

-- lo que pasa con un lugar -----------------------------------------------------------------------------------
local function salta(q: Persona.Persona, i: number, t: number)
	local a = Lugares.ATAJOS[i]
	q.salto = { i = i, x = q.x, y = q.y, t = t }
	q.x, q.y, q.sentado, q.camina = a.tx, a.ty, 0, false
	if a.alto > 0 then Escena.hongo = t end
end
local function sienta(i: number)
	p.sentado = i
	Accion:FireServer("sienta", i)
end
local function presta()
	local l: { Panel.Opcion } = {}
	for i, a in Reglas.ARMAS do l[i] = { texto = a.nombre, dibujo = a.dibujo, elegida = i == p.armaN } end
	Panel.elige(l, function(i)
		p.armaN, p.tensa, tensaDesde = i, 0, nil
		Accion:FireServer("arma", i)
		Panel.cuenta(Reglas.ARMAS[i].nombre, ({ "Mantén apretado y dispara sin parar.", "Un barrido ancho: pega a todo lo que tengas cerca.", "Mantén apretado para tensar y suelta. Mientras más tensa, más fuerte." })[i], os.clock())
	end)
end
local function tablero()
	local l = {}
	for i, m in marcas do l[i] = `{i}. {m.nombre}  {m.suma}  ({Reglas.ARMAS[m.arma].nombre})` end
	Panel.cuenta("Récords del patio", if #l > 0 then table.concat(l, "\n") else "Nadie ha dejado su marca. Pega todo lo que puedas en 20 segundos.", os.clock())
end
type Lugar = { x: number, y: number, r: number, texto: string, usa: () -> () }
local lugares: { Lugar } = {}
for i, a in Lugares.ATAJOS do table.insert(lugares, { x = a.x, y = a.y, r = 22, texto = a.texto, usa = function()
	local t = os.clock()
	Accion:FireServer("atajo", i)
	salta(p, i, t)
	quieto = t + a.dura
end }) end
for i, a in Lugares.ASIENTOS do table.insert(lugares, { x = a.x, y = a.y, r = 17, texto = "Sentarse", usa = function() sienta(i) end }) end
for _, a in Lugares.AVISOS do table.insert(lugares, { x = a.x, y = a.y, r = a.r, texto = a.texto, usa = function() Panel.cuenta(a.titulo, a.cuerpo, os.clock()) end }) end
table.insert(lugares, { x = Lugares.BRUNI.x, y = Lugares.BRUNI.y + 4, r = 26, texto = "Pedir un arma", usa = presta })
table.insert(lugares, { x = Lugares.ARMERO.x, y = Lugares.ARMERO.y, r = 24, texto = "Cambiar arma", usa = presta })
table.insert(lugares, { x = Lugares.TABLERO.x - 16, y = Lugares.TABLERO.y, r = 18, texto = "Récords", usa = tablero })
table.insert(lugares, { x = Lugares.TABLERO.x + 20, y = Lugares.TABLERO.y, r = 20, texto = "Prueba de 20 s", usa = function() if not reto then Accion:FireServer("reto") end end })
table.insert(lugares, { x = Lugares.QUIOSCO.x, y = Lugares.QUIOSCO.y, r = 30, texto = "Hacer barra", usa = function()
	if Carrera.corre(os.clock()) then return end
	local l: { Panel.Opcion } = {}
	for i, n in Lugares.GALLINAS do l[i] = { texto = n, dibujo = "corredoras" .. (i - 1) * 4, elegida = i == Carrera.favorita } end
	Panel.elige(l, function(i) Carrera.favorita = i; Accion:FireServer("carrera") end)
end })
local abierto: Lugar? = nil -- desde dónde se abrió lo que se está leyendo o eligiendo
local cerca: Lugar? = nil
local function usa()
	if Panel.eligiendo then return end
	if p.sentado > 0 then sienta(0) elseif cerca then abierto = cerca; cerca.usa() end
end
local function buscaLugar()
	cerca = nil
	local mejor = math.huge
	for _, l in lugares do
		local d = Lugares.lejos(p.x, p.y, l.x, l.y)
		if d < l.r and d / l.r < mejor then mejor, cerca = d / l.r, l end
	end
	if abierto and Lugares.lejos(p.x, p.y, abierto.x, abierto.y) > abierto.r + 10 then abierto = nil; Panel.cierra(); Panel.calla() end
	Panel.usa(if p.sentado > 0 then "Pararse" elseif cerca then cerca.texto else nil, usa)
end
Control.alTeclear = function(que)
	if que == "usar" then usa() else gesto(tonumber(que) :: number) end
end

-- golpes -------------------------------------------------------------------------------------------------------
local function golpeado(i: number, mio: boolean, tensa: number)
	local m = Lugares.BLANCOS[i]
	if not m or rotos[i] == 3 then return end
	local t = os.clock()
	Escena.golpea(i, t)
	if m.rompe then Polvo.pedazos(m.rompe, m.x, m.y, 3, t) end
	if mio then
		local dano = Reglas.dano(p.armaN, tensa)
		if not m.rompe then
			local mx, mz = Medidas.mundo(m.x + math.random(-6, 6), m.y)
			Panel.dano(Vector3.new(mx, 0, mz) + Plano3D.ARRIBA * 4.6 + Plano3D.ATRAS * 1.5, dano, t)
			if reto and i <= Lugares.MUNECOS then reto.suma += dano end
		end
		Camara.golpe(1 + dano / 16)
		Golpe:FireServer(i, tensa)
	end
end
local function ataca(t: number, tensa: number)
	listo = t + Reglas.ARMAS[p.armaN].cadencia
	p.tiros = ((p.tiros or 0) + 1) % 256
	Persona.pega(p, t)
	if not Reglas.ARMAS[p.armaN].varios then
		local bx, by, alto = Persona.mano(p)
		Balas.dispara(bx, by, alto, p.angulo, p.armaN, tensa, true)
		return
	end
	for i, m in Lugares.BLANCOS do -- el barrido: todo lo que quede cerca y al frente
		local dx, dy = m.x - p.x, (m.y - 2 - p.y) / 0.6
		local d = math.sqrt(dx * dx + dy * dy)
		local giro = math.abs((math.atan2(dy * 0.6, dx) - p.angulo + math.pi) % (2 * math.pi) - math.pi)
		if d < Reglas.ARMAS[p.armaN].alcance and (giro < 1.45 or d < 15) then golpeado(i, true, 0) end
	end
end
Golpe.OnClientEvent:Connect(function(i: any) if type(i) == "number" then golpeado(i, false, 0) end end)

-- lo que llega -------------------------------------------------------------------------------------------------
Paso.OnClientEvent:Connect(function(b: buffer)
	local t = os.clock()
	for _, q in Paquete.lee(b) do
		if q.id == yo.UserId then
			-- si el servidor me tiene en otro lado por más de un segundo, manda el servidor
			if Lugares.lejos(q.x, q.y, p.x, p.y) < 40 then lejosDesde = t elseif t - lejosDesde > 1 then p.x, p.y, lejosDesde = q.x, q.y, t end
		else
			local o = otras[q.id]
			if not o then
				local nueva: Otra = { p = Persona.nueva(q.x, q.y), x = q.x, y = q.y, visto = t }
				local j = Players:GetPlayerByUserId(q.id)
				if j then Panel.nombre(nueva.p.cuerpo.parte, j.DisplayName) end
				otras[q.id] = nueva
				o = nueva
			end
			o.x, o.y, o.visto = q.x, q.y, t
			local c = o.p
			c.vista, c.camina, c.angulo, c.cabeza, c.armaN, c.tensa, c.sentado = q.vista, q.camina, q.angulo, q.cabeza, q.arma, q.tensa, q.sentado
			if c.tiros and c.tiros ~= q.tiros then -- disparó: se ve su bala o su barrido
				Persona.pega(c, t)
				if not Reglas.ARMAS[q.arma].varios then local bx, by, alto = Persona.mano(c); Balas.dispara(bx, by, alto, q.angulo, q.arma, 0.5, false) end
			end
			c.tiros = q.tiros
		end
	end
end)
local llega: { [string]: (...any) -> () } = {
	rompe = function(i: number, paso: number)
		local b, t = Lugares.BLANCOS[i], os.clock()
		if (rotos[i] or 0) == paso then return end
		if paso == 3 or rotos[i] == 3 then
			Plano.abre(b.x, b.y, paso == 3)
			Polvo.nube(b.x, b.y, t)
			if paso == 3 and b.rompe then Polvo.pedazos(b.rompe, b.x, b.y, 12, t) end
		end
		rotos[i] = paso
		Balas.rotas[i] = paso == 3
		Escena.rompe(i, paso)
	end,
	atajo = function(id: number, i: number) local o = otras[id]; if o then salta(o.p, i, os.clock()); o.x, o.y = o.p.x, o.p.y end end,
	gesto = function(id: number, i: number) local o = otras[id]; if o then o.p.gesto = { i = i, t = os.clock() } end end,
	marcas = function(l: any) marcas = l end,
	reto = function() reto = { fin = os.clock() + Reglas.RETO, suma = 0 }; Panel.calla() end,
	fin = function(suma: number, arma: number, puesto: number)
		Escena.nota = os.clock()
		reto = nil
		local m = ({ "", " Medalla de bronce.", " Medalla de plata.", " Medalla de oro." })[Reglas.medalla(arma, suma) + 1]
		Panel.cuenta("Se acabó el tiempo", `Hiciste {suma} de daño.{m}{if puesto > 0 then ` Quedaste en el lugar {puesto}.` else ""}`, os.clock())
	end,
	carrera = function(plan: any, espera: number) Carrera.empieza(plan, espera, os.clock()) end,
}
Accion.OnClientEvent:Connect(function(que: string, ...: any) local f = llega[que]; if f then f(...) end end)
TextChatService.MessageReceived:Connect(function(m: TextChatMessage)
	local id = m.TextSource and m.TextSource.UserId
	local quien = if id == yo.UserId then p elseif id and otras[id] then otras[id].p else nil
	if quien then Panel.dice(quien.cuerpo.parte, m.Text, os.clock()) end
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
	local v = if t < quieto then Vector2.zero else Control.mueve
	p.camina = v.Magnitude > 0
	if p.camina then
		if p.sentado > 0 then sienta(0) end
		p.x, p.y = Plano.camina(p.x, p.y, v.X * Reglas.VELOCIDAD * dt, v.Y * Reglas.VELOCIDAD * dt)
	end
	if Control.mira then p.angulo = math.atan2(Control.mira.Y, Control.mira.X)
	elseif Control.mouse then
		local mx, my = Camara.apunta(Control.mouse)
		p.angulo = math.atan2(my - p.y, mx - p.x)
	elseif p.camina then p.angulo = math.atan2(v.Y, v.X) end
	p.vista = Persona.vistaDe(p.angulo)
	-- pegar: con el arco se tensa y sale al soltar; las otras, mientras se mantenga
	local arma = Reglas.ARMAS[p.armaN]
	if t < quieto then tensaDesde, p.tensa = nil, 0
	elseif arma.tensado > 0 then
		if Control.dispara and t >= listo then
			tensaDesde = tensaDesde or t
			p.tensa = math.min(1, (t - (tensaDesde :: number)) / Reglas.TENSA)
		elseif tensaDesde then
			local fuerza = p.tensa
			tensaDesde, p.tensa = nil, 0
			if p.sentado > 0 then sienta(0) end
			ataca(t, fuerza)
		end
	elseif Control.dispara and t >= listo then
		if p.sentado > 0 then sienta(0) end
		ataca(t, 0)
	end
	if t - enviado > 1 / 15 then
		enviado = t
		Paso:FireServer(p.x, p.y, p.vista, p.camina, p.angulo, p.tiros, p.tensa)
	end
	-- la hora cambia de a poco, también al apretar el botón
	local meta = if modoHora == 2 then 13 elseif modoHora == 3 then 19.2 elseif modoHora == 4 then 22.5 else horaDeVerdad()
	local falta = (meta - Escena.hora) % 24
	Escena.hora = if falta < 0.02 or falta > 23.98 then meta else (Escena.hora + math.min(falta, dt * 7)) % 24
	local momento = Hora.momento(Escena.hora)
	local luces = momento.luces
	local gente, raices = { p }, if Lugares.enRaices(p.x, p.y) then 1 else 0
	for id, o in otras do
		if t - o.visto > 3 then Persona.quita(o.p); otras[id] = nil
		else
			local k = 1 - math.exp(-12 * dt)
			if not o.p.salto then
				o.p.x += (o.x - o.p.x) * k
				o.p.y += (o.y - o.p.y) * k
			end
			table.insert(gente, o.p)
			if Lugares.enRaices(o.p.x, o.p.y) then raices += 1 end
			Persona.dibuja(o.p, t, dt, luces)
		end
	end
	Escena.carrera = Carrera.corre(t)
	Escena.pasa(t, dt, p.x, p.y, raices)
	Persona.dibuja(p, t, dt, luces)
	if Lugares.lejos(p.x, p.y, bruni.x, bruni.y) < 90 then bruni.angulo = math.atan2(p.y - bruni.y, p.x - bruni.x); bruni.vista = Persona.vistaDe(bruni.angulo) end
	Persona.dibuja(bruni, t, dt, luces)
	Balas.pasa(dt, t, luces, function(i, tensa) golpeado(i, true, tensa) end)
	Ambiente.pasa(t, momento.noche, gente :: any)
	Polvo.pasa(dt, t)
	local dice, gana = Carrera.pasa(t)
	if gana then
		local n = Lugares.GALLINAS[gana]
		Panel.avisa(if gana == Carrera.favorita then `¡Ganó {n}, la tuya!` else `Ganó {n}`, t, 4)
		Carrera.favorita = 0
	elseif reto then Panel.avisa(`{math.max(0, math.ceil(reto.fin - t))} s     {reto.suma}`, t, 0.3)
	elseif dice and p.x > 400 and p.y > 440 then Panel.avisa(dice, t, 0.3) end
	buscaLugar()
	Panel.pasa(dtReal, t)
	Camara.sigue(dt, p.x, p.y)
end)
