--!strict
-- El juego de cada persona: arma la Plaza y la mueve cuadro a cuadro.
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local StarterGui = game:GetService("StarterGui")
local TextChatService = game:GetService("TextChatService")
local Plaza = ReplicatedStorage:WaitForChild("Plaza")
local Red = ReplicatedStorage:WaitForChild("Red")
local Cosas = require(ReplicatedStorage.Plaza.Cosas)
local Hora = require(ReplicatedStorage.Plaza.Hora)
local Lugares = require(ReplicatedStorage.Plaza.Lugares)
local Medidas = require(ReplicatedStorage.Plaza.Medidas)
local Paquete = require(ReplicatedStorage.Plaza.Paquete)
local Perfil = require(ReplicatedStorage.Plaza.Perfil)
local Plano = require(ReplicatedStorage.Plaza.Plano)
local Reglas = require(ReplicatedStorage.Plaza.Reglas)
local Ambiente = require(script.Ambiente)
local Balas = require(script.Balas)
local Camara = require(script.Camara)
local Carrera = require(script.Carrera)
local Control = require(script.Control)
local Escena = require(script.Escena)
local Estado = require(script.Estado)
local Imagenes = require(script.Imagenes)
local Panel = require(script.Panel)
local Persona = require(script.Persona)
local Plano3D = require(script.Plano3D)
local Polvo = require(script.Polvo)
local Suelto = require(script.Suelto)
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
type Otra = { p: Persona.Persona, x: number, y: number, visto: number }
local otras: { [number]: Otra } = {}
local marcas: { { id: number, nombre: string, suma: number, arma: number } } = {}
local modoHora, listo, enviado, lejosDesde = 1, 0, 0, 0
local rotos: { [number]: number } = {} -- cuánto le falta a cada cosa que se rompe
local reto: { fin: number, suma: number }? = nil
local quieto = 0 -- hasta cuándo no se maneja (en el aire)
local tensaDesde: number? = nil
local perfil = Perfil.nuevo()
local leido = false -- ya llegó lo guardado
local enMano: string? = nil -- la cosa que lleva el botón
local seguidos, golpeEn = 0, -9 -- golpes seguidos: el tercero remata
local rueda, listaRueda = Vector2.zero, 0
local bebe = -9
local nivelAntes = 0

local function gesto(i: number)
	if p.gesto and os.clock() - p.gesto.t < 0.5 then return end
	p.gesto = { i = i, t = os.clock() }
	Accion:FireServer("gesto", i)
end
local personajes: () -> (), mochila: () -> ()
local function gestos()
	if Panel.eligiendo then Panel.cierra(); return end
	local l: { Panel.Opcion } = {}
	for i, g in Reglas.GESTOS do l[i] = { texto = "", dibujo = "g_" .. g } end
	Panel.elige(l, gesto)
end
Control.empieza()
Panel.arma({
	{ textos = { "Mochila" }, ancho = 84, alCambiar = function() mochila() end },
	{ textos = { "Personajes" }, ancho = 104, alCambiar = function() personajes() end },
	{ textos = { "Gestos" }, ancho = 74, alCambiar = gestos },
	{ textos = { "Pelea", "En paz" }, ancho = 72, alCambiar = function(n)
		Accion:FireServer("paz", n == 2)
		Panel.cuenta(if n == 2 then "En paz" else "Pelea", if n == 2 then "Nadie te puede pegar ni tú a nadie. Parte cinco segundos después de tu última pelea." else "Tus golpes llegan a la gente, y los suyos a ti.", os.clock())
	end },
	{ textos = { "Hora real", "Día", "Tarde", "Noche" }, prueba = true, alCambiar = function(n) modoHora = n end },
	{ textos = { "0 balas", "100 balas", "200 balas", "400 balas" }, prueba = true, alCambiar = function(n) Balas.cuantas(({ 0, 100, 200, 400 })[n]) end },
})
Estado.arma()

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
local presta: () -> ()
local function refuerza()
	local l: { Panel.Opcion } = {}
	for i, a in Reglas.ARMAS do
		local k = perfil.mejoras[i]
		l[i] = { texto = if k < Perfil.MEJORA then `+{k + 1}: {Perfil.cuesta(k)}` else `+{k}`, dibujo = a.dibujo }
	end
	Panel.cuenta("Reforzar", "Cada refuerzo pega un 8 % más. Con monedas llego hasta +3; para más me tienes que traer cristales.", os.clock())
	Panel.elige(l, function(i) if perfil.mejoras[i] < Perfil.MEJORA then Accion:FireServer("mejora", i) else presta() end end)
end
function presta()
	if reto then return end
	local l: { Panel.Opcion } = {}
	for i, a in Reglas.ARMAS do l[i] = { texto = a.nombre, dibujo = a.dibujo, elegida = i == p.armaN } end
	local deBruni = Lugares.lejos(p.x, p.y, Lugares.BRUNI.x, Lugares.BRUNI.y) < 60
	if deBruni then l[#l + 1] = { texto = "Reforzar", dibujo = "i_moneda" } end
	Panel.elige(l, function(i)
		if i > #Reglas.ARMAS then refuerza(); return end
		p.armaN, p.tensa, tensaDesde = i, 0, nil
		Accion:FireServer("arma", i)
		Panel.cuenta(Reglas.ARMAS[i].nombre, ({ "Mantén apretado y dispara sin parar.", "Un barrido ancho: pega a todo lo que tengas cerca.", "Mantén apretado para tensar y suelta. Mientras más tensa, más fuerte." })[i], os.clock())
	end)
end
local function pideDeseo(n: number)
	if perfil.monedas < (if n == 1 then Perfil.DESEO else Perfil.DIEZ) then Panel.cuenta("Fuente", "No te alcanzan las monedas. Rompe cosas, prueba el patio o hazle barra a una gallina.", os.clock()); return end
	Accion:FireServer("deseo", n)
end
local function fuente()
	local A = Perfil.AZAR
	Panel.cuenta("Pide un deseo", `Siempre sale un personaje. Común {A[1] * 100} %, raro {A[2] * 100} %, épico {A[3] * 100} %, legendario {A[4] * 100} %. Si ya lo tienes, vuelven monedas. Épico seguro cada {Perfil.SEGURO} y legendario cada {Perfil.SEGURO4}.`, os.clock())
	Panel.elige({
		{ texto = `1 por {Perfil.DESEO}`, dibujo = "i_moneda" }, { texto = `10 por {Perfil.DIEZ}`, dibujo = "i_moneda" },
		{ texto = "Llenar", dibujo = "i_frasco" }, { texto = `Lluvia: {Perfil.LLUVIA}`, dibujo = "i_bomba" },
	}, function(i)
		if i < 3 then pideDeseo(if i == 1 then 1 else 10)
		elseif i == 3 then Accion:FireServer("llena"); Panel.cuenta("Frascos llenos", "Cada uno cura tres corazones.", os.clock())
		else Accion:FireServer("lluvia") end
	end)
end
function personajes()
	if Estado.abierta() then Estado.cierra(); return end
	local l: { Estado.Celda }, cual = {}, {}
	for vuelta = 1, 2 do -- primero quienes ya tienes
		for i, q in Cosas.rareza do
			local mia = table.find(perfil.propios, i) ~= nil
			if mia == (vuelta == 1) then
				table.insert(l, { dibujo = `p{i}q0`, texto = Perfil.RAREZAS[q], color = Estado.COLOR[q], tapada = not mia, elegida = i == p.cabeza })
				table.insert(cual, i)
			end
		end
	end
	Estado.abre(`Personajes: {#perfil.propios} de {#Cosas.rareza}`, l, function(i) p.cabeza = cual[i]; Cabeza:FireServer(cual[i]) end)
end
local function usaCosa(k: string)
	local o = Perfil.OBJETOS[k]
	if (perfil.inv[k] or 0) < 1 or Persona.marca(p, "cae") then return end
	if not o.lanza then Accion:FireServer("usa", k); return end
	local x, y = p.x + math.cos(p.angulo) * 95, p.y + math.sin(p.angulo) * 95 * 0.7
	if Control.mouse then x, y = Camara.apunta(Control.mouse) end
	local d = Lugares.lejos(x, y, p.x, p.y)
	if d > 150 then x, y = p.x + (x - p.x) / d * 150, p.y + (y - p.y) / d * 150 end
	Accion:FireServer("lanza", { k = k, x = x, y = y })
end
function mochila()
	if Panel.eligiendo then Panel.cierra(); return end
	Estado.cierra()
	local l: { Panel.Opcion }, cual = {}, {}
	for _, k in Perfil.ORDEN do
		local n = perfil.inv[k]
		if n then table.insert(l, { texto = `{n}`, dibujo = "i_" .. k, elegida = k == enMano }); table.insert(cual, k) end
	end
	if #l == 0 then Panel.cuenta("Mochila", "Está vacía. En el piso aparecen cosas, y al romper algo a veces salta otra.", os.clock()); return end
	Panel.elige(l, function(i)
		local k = cual[i]
		local o = Perfil.OBJETOS[k]
		Panel.cuenta(o.nombre, o.dice, os.clock())
		Panel.elige({ { texto = if o.lanza then "Llevar" else "Usar" }, { texto = if o.lanza then "Soltar" else "Llevar" }, if o.lanza then nil else { texto = "Soltar" } } :: any, function(n)
			local que = if o.lanza then n + 1 else n
			if que == 1 then usaCosa(k) elseif que == 2 then enMano = k else Accion:FireServer("suelta", k) end
		end)
	end)
end
local function tablero()
	local l = {}
	for i, m in marcas do l[i] = `{i}. {m.nombre}  {m.suma}  ({Reglas.ARMAS[m.arma].nombre})` end
	Panel.cuenta("Récords del patio", if #l > 0 then table.concat(l, "\n") .. `\n\nTu mejor: {perfil.patio[1]}, {perfil.patio[2]} y {perfil.patio[3]}.` else "Nadie ha dejado su marca. Pega todo lo que puedas en 20 segundos.", os.clock())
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
	Panel.cuenta("Barra", `Elige una gallina. Es gratis, y si gana la tuya hay {Perfil.BARRA} monedas.`, os.clock())
	local l: { Panel.Opcion } = {}
	for i, n in Lugares.GALLINAS do l[i] = { texto = n, dibujo = "corredoras" .. (i - 1) * 4, elegida = i == Carrera.favorita } end
	Panel.elige(l, function(i) Carrera.favorita = i; Accion:FireServer("carrera", i) end)
end })
table.insert(lugares, { x = Lugares.ESCONDITE.x, y = Lugares.ESCONDITE.y, r = Lugares.ESCONDITE.r, texto = "Buscar", usa = function() Accion:FireServer("escondite") end })
local laFuente: Lugar = { x = Lugares.FUENTE.x, y = Lugares.FUENTE.y, r = Lugares.FUENTE.r + 4, texto = "Fuente", usa = fuente }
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
	if not cerca and Lugares.enFuente(p.x, p.y) then cerca = laFuente end
	if abierto and Lugares.lejos(p.x, p.y, abierto.x, abierto.y) > abierto.r + 10 then abierto = nil; Panel.cierra(); Panel.calla() end
	Panel.usa(if p.sentado > 0 then "Pararse" elseif cerca then cerca.texto else nil, usa)
end
local ESP = Reglas.ESPECIAL
local rafagas: { { en: number, x: number, y: number, alto: number, a: number, mia: boolean, de: number } } = {}
local function pegaA(id: number, tensa: number)
	local o = otras[id]
	if not o or Persona.marca(p, "paz") or Persona.marca(o.p, "paz") then return end
	Accion:FireServer("pega", { id = id, tensa = tensa })
end
local golpeado: (number, boolean, number) -> ()
local function zona(dentro: (number, number, number) -> boolean, tensa: number) -- todo lo que haya en un pedazo de piso
	for i, m in Lugares.BLANCOS do if dentro(m.x, m.y - 2, i) then golpeado(i, true, tensa) end end
	for id, o in otras do if dentro(o.p.x, o.p.y, 0) then pegaA(id, tensa) end end
end
local function especial(q: Persona.Persona, id: number, arma: number, a: number, cx: number, cy: number, t: number)
	local mia = q == p
	local bx, by, alto = Persona.mano(q)
	if arma == 1 then for i = 0, 2 do table.insert(rafagas, { en = t + i * 0.16, x = bx, y = by, alto = alto, a = a, mia = mia, de = id }) end
	elseif arma == 2 then
		Suelto.rayo(q.x, q.y, a, 8, t)
		Persona.pega(q, t)
		Camara.golpe(4)
		if mia then
			local c, s = math.cos(a), math.sin(a)
			zona(function(x, y)
				local dx, dy = x - q.x, y - q.y
				return dx * c + dy * s > -4 and dx * c + dy * s < 250 and math.abs(dy * c - dx * s) < 15
			end, -1)
		end
	else
		for i = 1, 16 do -- caen repartidas, siempre en los mismos lugares
			local r, g = 38 * math.sqrt(i / 16), i * 2.4
			local x, y = cx + math.cos(g) * r, cy + math.sin(g) * r * 0.7
			task.delay(0.15 + i * 0.09, function()
				Suelto.flecha(x, y, os.clock(), function()
					Polvo.nube(x, y, os.clock())
					if mia then zona(function(ax, ay) return Lugares.lejos(ax, ay, x, y) < 17 end, -1) end
				end)
			end)
		end
	end
end
local function blancoCerca(): (number, number) -- dónde cae la lluvia de flechas: en lo más cercano, o adelante
	local mejor, x, y = 170, p.x + math.cos(p.angulo) * 100, p.y + math.sin(p.angulo) * 70
	if Control.mouse then
		local mx, my = Camara.apunta(Control.mouse)
		local d = math.max(1, Lugares.lejos(mx, my, p.x, p.y))
		local k = math.min(1, 170 / d)
		return p.x + (mx - p.x) * k, p.y + (my - p.y) * k
	end
	for i, m in Lugares.BLANCOS do local d = Lugares.lejos(p.x, p.y, m.x, m.y); if d < mejor and rotos[i] ~= 3 then mejor, x, y = d, m.x, m.y end end
	for _, o in otras do local d = Lugares.lejos(p.x, p.y, o.p.x, o.p.y); if d < mejor then mejor, x, y = d, o.p.x, o.p.y end end
	return x, y
end
local cargaMia = 0
local botones: { [string]: () -> () } = {
	usar = usa,
	rodar = function()
		local t = os.clock()
		if t < listaRueda or t < quieto or Persona.marca(p, "cae") then return end
		listaRueda, p.rueda = t + Reglas.RUEDA.espera, t
		rueda = if Control.mueve.Magnitude > 0 then Control.mueve.Unit else Vector2.new(math.cos(p.angulo), math.sin(p.angulo))
		if p.sentado > 0 then sienta(0) end
		Accion:FireServer("rueda")
		Polvo.nube(p.x, p.y, t)
	end,
	especial = function()
		local t = os.clock()
		if cargaMia < Reglas.CARGA or reto or t < quieto or Persona.marca(p, "cae") then return end
		cargaMia = 0
		local x, y = blancoCerca()
		if p.sentado > 0 then sienta(0) end
		Accion:FireServer("especial", { a = p.angulo, x = x, y = y })
		especial(p, yo.UserId, p.armaN, p.angulo, x, y, t)
		Panel.avisa(ESP[p.armaN].nombre, t, 1)
	end,
	objeto = function() if enMano and (perfil.inv[enMano] or 0) > 0 then usaCosa(enMano) else mochila() end end,
	frasco = function()
		local t = os.clock()
		if perfil.frascos < 1 then Panel.cuenta("Sin agua", "Los frascos se llenan gratis en la fuente.", t); return end
		if t - bebe < Reglas.BEBE or p.vida >= Reglas.VIDA then return end
		bebe = t
		Accion:FireServer("frasco")
	end,
}
Control.alTeclear = function(que) if botones[que] then botones[que]() else gesto(tonumber(que) :: number) end end

-- golpes -------------------------------------------------------------------------------------------------------
function golpeado(i: number, mio: boolean, tensa: number)
	local m = Lugares.BLANCOS[i]
	if not m or rotos[i] == 3 then return end
	local t = os.clock()
	Escena.golpea(i, t)
	if m.rompe then Polvo.pedazos(m.rompe, m.x, m.y, 3, t) end
	if mio then
		if tensa >= 0 and t - golpeEn > 0.1 then seguidos, golpeEn = Reglas.cadena(seguidos, t - golpeEn), t end
		local remate = tensa >= 0 and seguidos % 3 == 0
		local mejora = if reto then 0 else perfil.mejoras[p.armaN]
		local dano = if tensa < 0 then math.round(Reglas.dano(p.armaN, 0, mejora) * ESP[p.armaN].mult) else Reglas.dano(p.armaN, tensa, mejora, remate)
		if not m.rompe then
			local mx, mz = Medidas.mundo(m.x + math.random(-6, 6), m.y)
			Panel.dano(Vector3.new(mx, 0, mz) + Plano3D.ARRIBA * 4.6 + Plano3D.ATRAS * 1.5, dano, t, remate)
			if reto and tensa >= 0 and i <= Lugares.MUNECOS then reto.suma += dano end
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
		Balas.dispara(bx, by, alto, p.angulo, p.armaN, tensa, true, yo.UserId)
		return
	end
	zona(function(x, y) -- el barrido: todo lo que quede cerca y al frente
		local dx, dy = x - p.x, (y - p.y) / 0.6
		local d = math.sqrt(dx * dx + dy * dy)
		local giro = math.abs((math.atan2(dy * 0.6, dx) - p.angulo + math.pi) % (2 * math.pi) - math.pi)
		return d < Reglas.ARMAS[p.armaN].alcance and (giro < 1.45 or d < 15)
	end, 0)
end
Golpe.OnClientEvent:Connect(function(i: any) if type(i) == "number" then golpeado(i, false, 0) end end)

-- lo que llega -------------------------------------------------------------------------------------------------
Paso.OnClientEvent:Connect(function(b: buffer)
	local t = os.clock()
	for _, q in Paquete.lee(b) do
		if q.id == yo.UserId then
			p.vida, p.marcas, cargaMia = q.vida, q.marcas, q.carga
			Estado.vida(q.vida)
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
			c.vista, c.camina, c.angulo, c.cabeza, c.armaN, c.tensa, c.sentado, c.vida, c.marcas = q.vista, q.camina, q.angulo, q.cabeza, q.arma, q.tensa, q.sentado, q.vida, q.marcas
			if c.tiros and c.tiros ~= q.tiros then -- disparó: se ve su bala o su barrido
				Persona.pega(c, t)
				if not Reglas.ARMAS[q.arma].varios then local bx, by, alto = Persona.mano(c); Balas.dispara(bx, by, alto, q.angulo, q.arma, 0.5, false, q.id) end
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
	perfil = function(q: any)
		perfil = q
		local t = os.clock()
		if not leido then leido, p.cabeza = true, q.cara end
		local n = Perfil.nivel(q.xp)
		if nivelAntes > 0 and n > nivelAntes then Panel.avisa(`Subiste a nivel {n}`, t, 3); Polvo.pedazos("trozo_vidrio", p.x, p.y - 8, 14, t) end
		nivelAntes = n
		if enMano and not q.inv[enMano] then enMano = nil end
		if not enMano then for _, k in Perfil.ORDEN do if q.inv[k] and k ~= "diamante" and k ~= "huevo" then enMano = k; break end end end
		Estado.perfil(q)
	end,
	dice = function(s: string) Panel.avisa(s, os.clock(), 3.5) end,
	premio = function(n: number, s: string) Panel.avisa(`{s}: +{n} monedas`, os.clock(), 3) end,
	piso = function(id: number, k: string, x: number, y: number, x0: number, y0: number) Suelto.pon(id, k, x, y, x0, y0, os.clock()) end,
	toma = function(id: number, quien: number) Suelto.toma(id, if quien == yo.UserId then p elseif otras[quien] then otras[quien].p else nil, os.clock()) end,
	herida = function(id: number, vida: number, dx: number, dy: number)
		local t = os.clock()
		local c = if id == yo.UserId then p elseif otras[id] then otras[id].p else nil
		if not c then return end
		c.vida, c.herida = vida, t
		Polvo.pedazos("petalo0", c.x, c.y - 4, 5, t)
		if c == p then
			p.x, p.y = Plano.camina(p.x, p.y, dx * 5, dy * 5)
			p.sentado = 0
			Camara.golpe(4)
			Estado.vida(vida)
		end
	end,
	ko = function(id: number, por: number)
		local t = os.clock()
		if id == yo.UserId then
			quieto, reto, tensaDesde, p.tensa = t + Reglas.CAIDA + 1, nil, nil, 0
			p.marcas = Paquete.MARCAS.cae
			Panel.avisa(if otras[por] then "Te dejó en el suelo" else "Al suelo", t, 1.3)
		elseif por == yo.UserId then Panel.avisa("K.O.", t, 1.5) end
	end,
	vuelve = function() p.x, p.y, quieto, p.marcas = Plano.INICIO[1], Plano.INICIO[2], 0, 0 end,
	rueda = function(id: number) local o = otras[id]; if o then o.p.rueda = os.clock(); Polvo.nube(o.p.x, o.p.y, os.clock()) end end,
	especial = function(id: number, arma: number, a: number, x: number, y: number) local o = otras[id]; if o then especial(o.p, id, arma, a, x, y, os.clock()) end end,
	lanza = function(id: number, k: string, x0: number, y0: number, x: number, y: number) Suelto.lanza(k, x0, y0, x, y, os.clock(), Reglas.VUELO) end,
	bomba = function(x: number, y: number, falta: number) Suelto.bomba(x, y, os.clock(), falta) end,
	boom = function(x: number, y: number)
		Suelto.boom(x, y, os.clock())
		Polvo.pedazos("trozo_naranja", x, y, 7, os.clock())
		local d = Lugares.lejos(x, y, p.x, p.y)
		if d < 140 then Camara.golpe(6 * (1 - d / 140)) end
	end,
	lluvia = function(espera: number) Panel.avisa("Algo cae del cielo. Aguanta de pie.", os.clock(), espera) end,
	escampa = function(nombres: { string }, corona: boolean)
		Panel.avisa(if #nombres == 0 then "Nadie quedó de pie" elseif corona then `{nombres[1]} aguantó y lleva la corona hoy` else `Aguantaron: {table.concat(nombres, ", ")}`, os.clock(), 5)
	end,
	salen = function(l: { Perfil.Salio })
		local c: { Estado.Celda } = {}
		for i, s in l do c[i] = { dibujo = `p{s.c}q0`, texto = if s.repetido then `+{s.vuelven}` else Perfil.RAREZAS[s.rareza], color = Estado.COLOR[s.rareza] } end
		Polvo.pedazos("trozo_vidrio", 360, 340, 14, os.clock())
		Estado.abre(if #l > 1 then "La fuente te trajo" else if l[1].repetido then "Ya lo conocías" else "Llegó alguien", c, function(i)
			p.cabeza = l[i].c
			Cabeza:FireServer(p.cabeza)
		end)
	end,
	rosa = function(id: number, para: number)
		local a, b = if id == yo.UserId then p else otras[id] and otras[id].p, if para == yo.UserId then p else otras[para] and otras[para].p
		if a and b then
			Suelto.lanza("rosa", a.x, a.y, b.x, b.y, os.clock(), 0.5)
			b.gesto = { i = 4, t = os.clock() }
		end
		if para == yo.UserId then Panel.avisa("Te regalaron una rosa", os.clock(), 3) end
	end,
	nace = function(_: number, x: number, y: number, dorada: boolean, dura: number)
		Suelto.nace(x, y, dorada, os.clock(), dura)
		Polvo.pedazos("trozo_claro", x, y, 8, os.clock())
		if dorada then Panel.avisa("Nació una gallina dorada", os.clock(), 3) end
	end,
	estampida = function() Suelto.estampida(os.clock()); Panel.avisa("Las gallinas también te quieren", os.clock(), 4) end,
	forjada = function(i: number, k: number)
		Polvo.pedazos("trozo_naranja", bruni.x + 14, bruni.y + 4, 12, os.clock())
		Camara.golpe(3)
		Panel.cuenta(`{Reglas.ARMAS[i].nombre} +{k}`, "Como nueva. Mejor que nueva.", os.clock())
	end,
	barra = function(i: number) Carrera.favorita = i end,
	reto = function() reto = { fin = os.clock() + Reglas.RETO, suma = 0 }; Panel.calla() end,
	fin = function(suma: number, arma: number, puesto: number, paga: number)
		Escena.nota = os.clock()
		reto = nil
		local m = ({ "", " Medalla de bronce.", " Medalla de plata.", " Medalla de oro." })[Reglas.medalla(arma, suma) + 1]
		Panel.cuenta("Se acabó el tiempo", `Hiciste {suma} de daño.{m}{if puesto > 0 then ` Quedaste en el lugar {puesto}.` else ""}{if paga > 0 then ` Ganas {paga} monedas.` else ""}`, os.clock())
	end,
	carrera = function(plan: any?, espera: number) Carrera.empieza(plan, espera, os.clock()) end,
}
Accion.OnClientEvent:Connect(function(que: string, ...: any) local f = llega[que]; if f then f(...) end end)
TextChatService.MessageReceived:Connect(function(m: TextChatMessage)
	local id = m.TextSource and m.TextSource.UserId
	local quien = if id == yo.UserId then p elseif id and otras[id] then otras[id].p else nil
	if quien == p and string.lower(m.Text) == "chicken love you" then Accion:FireServer("estampida") end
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
	local rueda1 = t - p.rueda < Reglas.RUEDA.dura
	p.camina = v.Magnitude > 0 and not rueda1
	if rueda1 then
		p.x, p.y = Plano.camina(p.x, p.y, rueda.X * Reglas.VELOCIDAD * Reglas.RUEDA.corre * dt, rueda.Y * Reglas.VELOCIDAD * Reglas.RUEDA.corre * dt)
	elseif p.camina then
		if p.sentado > 0 then sienta(0) end
		local corre = Reglas.VELOCIDAD * (if Persona.marca(p, "rapido") then Reglas.CORRE else 1)
		p.x, p.y = Plano.camina(p.x, p.y, v.X * corre * dt, v.Y * corre * dt)
	end
	if Control.mira then p.angulo = math.atan2(Control.mira.Y, Control.mira.X)
	elseif Control.mouse then
		local mx, my = Camara.apunta(Control.mouse)
		p.angulo = math.atan2(my - p.y, mx - p.x)
	elseif p.camina then p.angulo = math.atan2(v.Y, v.X) end
	p.vista = Persona.vistaDe(p.angulo)
	-- pegar: con el arco se tensa y sale al soltar; las otras, mientras se mantenga
	local arma = Reglas.ARMAS[p.armaN]
	if t < quieto or rueda1 then tensaDesde, p.tensa = nil, 0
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
	for i = #rafagas, 1, -1 do -- la ráfaga: tres abanicos de siete
		local g = rafagas[i]
		if t >= g.en then
			table.remove(rafagas, i)
			for k = -3, 3 do Balas.dispara(g.x, g.y, g.alto, g.a + k * 0.13, 1, -1, g.mia, g.de) end
		end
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
	table.clear(Balas.gente)
	Balas.gente[1] = { id = yo.UserId, x = p.x, y = p.y }
	for id, o in otras do table.insert(Balas.gente, { id = id, x = o.p.x, y = o.p.y }) end
	Balas.pasa(dt, t, luces, function(i, quien, tensa) if i then golpeado(i, true, tensa) elseif quien then pegaA(quien, tensa) end end)
	Suelto.pasa(dt, t, luces)
	Estado.redondo("rodar", "i_rodar", 1 - (listaRueda - t) / Reglas.RUEDA.espera)
	Estado.redondo("especial", Reglas.ARMAS[p.armaN].dibujo, cargaMia / Reglas.CARGA)
	Estado.redondo("objeto", "i_" .. (enMano or "bomba"), 1, if enMano then perfil.inv[enMano] or 0 else 0)
	Estado.redondo("frasco", "i_frasco", (t - bebe) / Reglas.BEBE, perfil.frascos)
	Ambiente.pasa(t, momento.noche, gente :: any)
	Polvo.pasa(dt, t)
	local dice, gana = Carrera.pasa(t)
	if gana then
		local n = Lugares.GALLINAS[gana]
		if gana ~= Carrera.favorita then Panel.avisa(`Ganó {n}`, t, 4) end
		Carrera.favorita = 0
	elseif reto then Panel.avisa(`{math.max(0, math.ceil(reto.fin - t))} s     {reto.suma}`, t, 0.3)
	elseif dice and p.x > 400 and p.y > 440 then Panel.avisa(dice, t, 0.3) end
	buscaLugar()
	Panel.pasa(dtReal, t)
	Camara.sigue(dt, p.x, p.y)
end)
