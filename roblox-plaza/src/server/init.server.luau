--!strict
-- El servidor: sabe dónde está cada persona, revisa todo lo que llega y lo reparte 15 veces por segundo. Lleva la vida, las monedas y lo que
-- comparten todos: lo roto, lo que hay en el piso, la carrera, la lluvia de bombas y las marcas del patio. No dibuja nada.
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local Lluvia = require(ReplicatedStorage.Plaza.Lluvia)
local Lugares = require(ReplicatedStorage.Plaza.Lugares)
local Paquete = require(ReplicatedStorage.Plaza.Paquete)
local Perfil = require(ReplicatedStorage.Plaza.Perfil)
local Plano = require(ReplicatedStorage.Plaza.Plano)
local Reglas = require(ReplicatedStorage.Plaza.Reglas)
local Guardado = require(script.Guardado)
local Red = ReplicatedStorage:WaitForChild("Red") :: any
Players.CharacterAutoLoads = false

type Marca = { id: number, nombre: string, suma: number, arma: number }
type Cosa = { k: string, x: number, y: number, hasta: number, valor: number, suelta: boolean }
local personas: { [Player]: Reglas.Persona } = {}
local perfiles: { [Player]: Perfil.Perfil } = {} -- aparece cuando termina de leerse lo guardado
local guarda: { [Player]: boolean } = {}
local sucio: { [Player]: boolean } = {} -- a quién hay que mandarle su perfil de nuevo
local rotas: { [number]: { paso: number, vuelve: number } } = {}
local marcas: { Marca } = {}
local carrera: { sale: number, fin: number, plan: { { number } }, barra: { [Player]: number }, pagada: boolean }? = nil
local piso: { [number]: Cosa } = {}
local lanzadas: { { x: number, y: number, r: number, dano: number, en: number, de: Player } } = {}
local lluvia: Lluvia.Juego? = nil
local lluviaLista, otraCosa, estampida, numero, crias = 0, 0, 0, 0, 0
local azar = function() return math.random() end

local function hoy(): string return os.date("!%Y-%m-%d", os.time() - 3 * 3600) :: any end -- el día cambia a medianoche de Chile
local function todos(...: any) Red.Accion:FireAllClients(...) end
local function avisaMenos(j: Player, ...: any)
	for _, otra in Players:GetPlayers() do if otra ~= j then Red.Accion:FireClient(otra, ...) end end
end
local function dile(j: Player, texto: string) Red.Accion:FireClient(j, "dice", texto) end
local function perfil(j: Player): Perfil.Perfil?
	local q = perfiles[j]
	if q then Perfil.dia(q, hoy()); sucio[j] = true end
	return q
end
local function premia(j: Player, n: number, texto: string)
	local q = perfil(j)
	if q and n > 0 then Perfil.gana(q, n); Red.Accion:FireClient(j, "premio", n, texto) end
end

-- quién entra y quién sale ------------------------------------------------------------------------------------
local function entra(j: Player)
	if personas[j] then return end
	local p = Reglas.nueva(os.clock())
	p.cabeza = Perfil.PARTE[1]
	personas[j] = p
	for i, r in rotas do Red.Accion:FireClient(j, "rompe", i, r.paso) end
	for id, c in piso do Red.Accion:FireClient(j, "piso", id, c.k, c.x, c.y, c.x, c.y) end
	Red.Accion:FireClient(j, "marcas", marcas)
	local dato, seguro = Guardado.abre(j.UserId)
	if not personas[j] then if seguro and dato then Guardado.guarda(j.UserId, dato, true) end; return end -- se fue mientras se leía
	local q = Perfil.limpia(dato)
	perfiles[j], guarda[j], sucio[j] = q, seguro, true
	p.cabeza, p.mejoras = q.cara, q.mejoras
	if not seguro and not RunService:IsStudio() then dile(j, "Hoy no se pudo leer lo que tenías guardado. Lo que ganes ahora no va a quedar.") end
end
local guardando = 0
local function sale(j: Player)
	local q, si = perfiles[j], guarda[j]
	personas[j], perfiles[j], guarda[j], sucio[j] = nil, nil, nil, nil
	if lluvia then lluvia.vivos[j] = nil end
	if carrera then carrera.barra[j] = nil end
	if q and si then
		guardando += 1
		if not Guardado.guarda(j.UserId, q, true) then task.wait(2); Guardado.guarda(j.UserId, q, true) end
		guardando -= 1
	end
end
Players.PlayerAdded:Connect(entra)
for _, j in Players:GetPlayers() do task.spawn(entra, j) end
Players.PlayerRemoving:Connect(sale)
game:BindToClose(function()
	for _, j in Players:GetPlayers() do task.spawn(sale, j) end
	local t = os.clock()
	while guardando > 0 and os.clock() - t < 25 do task.wait(0.2) end
end)
local function juntaMarcas(l: any): { Marca } -- cada persona sale una vez, con su mejor marca
	local mejor: { [number]: Marca }, sale2: { Marca } = {}, {}
	for _, lista in { marcas :: any, l } do
		for _, m in if type(lista) == "table" then lista else {} do
			if type(m) == "table" and type(m.id) == "number" and type(m.suma) == "number" and type(m.nombre) == "string" and Reglas.entero(m.arma, #Reglas.ARMAS) and (not mejor[m.id] or mejor[m.id].suma < m.suma) then mejor[m.id] = m end
		end
	end
	for _, m in mejor do table.insert(sale2, m) end
	table.sort(sale2, function(a: any, b: any) return a.suma > b.suma end)
	for i = 9, #sale2 do sale2[i] = nil end
	return sale2
end
local function sincroniza() Guardado.marcas(function(v) marcas = juntaMarcas(v); return marcas end); todos("marcas", marcas) end
task.spawn(sincroniza)

-- el piso: monedas y cosas --------------------------------------------------------------------------------------
local function cae(k: string, x: number, y: number, x0: number, y0: number, valor: number, dura: number, suelta: boolean)
	numero += 1
	piso[numero] = { k = k, x = x, y = y, hasta = os.clock() + dura, valor = valor, suelta = suelta }
	todos("piso", numero, k, x, y, x0, y0)
end
local function cerca(x: number, y: number, lejos: number): (number, number) -- un lugar libre alrededor
	for _ = 1, 10 do
		local a, r = math.random() * 2 * math.pi, lejos * (0.6 + math.random() * 0.6)
		local nx, ny = math.round(x + math.cos(a) * r), math.round(y + math.sin(a) * r * 0.7)
		if Plano.libre(nx, ny) then return nx, ny end
	end
	return x, y + 14
end
local function bota(j: Player, x: number, y: number) -- lo que suelta algo al romperse
	local q = perfil(j)
	if not q then return end
	q.xp += 1
	local n = math.min(math.random(1, 3), Perfil.MUNDO_DIA - q.hoy.mundo)
	q.hoy.mundo += math.max(0, n)
	for _ = 1, n do local a, b = cerca(x, y, 18); cae("moneda", a, b, x, y, 1, 60, true) end
	if math.random() < 0.12 then
		local k = Perfil.SUELO[math.random(#Perfil.SUELO)]
		if k ~= "moneda" then local a, b = cerca(x, y, 20); cae(k, a, b, x, y, 0, 180, true) end
	end
end
local function rompe(i: number, dano: number, j: Player, t: number): boolean
	local b, r = Lugares.BLANCOS[i], rotas[i] or { paso = 0, vuelve = 0 }
	if not b.rompe or r.paso >= 3 then return false end
	r.paso, r.vuelve = Reglas.rompe(r.paso, dano), t + Reglas.VUELVE
	rotas[i] = r
	todos("rompe", i, r.paso)
	if r.paso == 3 then Plano.abre(b.x, b.y, true); bota(j, b.x, b.y) end
	return true
end

-- heridas ------------------------------------------------------------------------------------------------------
local function avisaHerida(j: Player, a: Reglas.Persona, de: Player?, dx: number, dy: number)
	local d = math.max(1, math.sqrt(dx * dx + dy * dy))
	todos("herida", j.UserId, a.vida, dx / d, dy / d)
	if not a.cae then return end
	if lluvia and lluvia.vivos[j] then lluvia.vivos[j] = nil end
	todos("ko", j.UserId, if de then de.UserId else 0)
end
local function revienta(x: number, y: number, r: number, dano: number, de: Player?, t: number)
	local juegan = if lluvia then lluvia.vivos else {}
	todos("boom", x, y, r)
	for j, a in personas do
		local dx, dy = a.x - x, a.y - y
		if j ~= de and (de or juegan[j]) and math.sqrt(dx * dx + dy * dy) <= r + 4 then
			local suya = de and personas[de]
			if de and (Reglas.enPaz(a, t) or suya and Reglas.enPaz(suya, t)) then continue end -- en paz no se recibe ni se da
			if de then a.pazEn = t + Reglas.PAZ; if suya then suya.pazEn = t + Reglas.PAZ end end
			if Reglas.hiere(a, t, dano) then avisaHerida(j, a, de, dx, dy) end
		end
	end
	if de then for i, b in Lugares.BLANCOS do if Lugares.lejos(x, y, b.x, b.y) <= r + 10 then rompe(i, 99, de, t) end end end
end

-- lo que llega ---------------------------------------------------------------------------------------------------
Red.Paso.OnServerEvent:Connect(function(j: Player, ...: any)
	local p = personas[j]
	if p then Reglas.paso(p, os.clock(), ...) end
end)
Red.Golpe.OnServerEvent:Connect(function(j: Player, i: any, tensa: any)
	local p, t = personas[j], os.clock()
	local dano = p and Reglas.golpe(p, t, i, tensa)
	if not dano or Lugares.BLANCOS[i].rompe and not rompe(i, dano, j, t) then return end
	for _, otra in Players:GetPlayers() do if otra ~= j then Red.Golpe:FireClient(otra, i) end end
end)
Red.Cabeza.OnServerEvent:Connect(function(j: Player, n: any)
	local p, q = personas[j], perfiles[j]
	if p and q and Reglas.entero(n, Reglas.CABEZAS) and table.find(q.propios, n) then p.cabeza, q.cara, sucio[j] = n, n, true end
end)
local function de(id: any): (Player?, Reglas.Persona?)
	for j, p in personas do if j.UserId == id then return j, p end end
	return nil, nil
end
local function junto(p: Reglas.Persona, q: { x: number, y: number }): boolean return Lugares.lejos(p.x, p.y, q.x, q.y) <= Lugares.CERCA + 8 end
local usa: { [string]: (Player, Reglas.Persona, Perfil.Perfil, number) -> boolean } = {
	corazon = function(j, p, _, t)
		if p.vida >= Reglas.VIDA then dile(j, "Tienes la vida llena."); return false end
		p.vida, p.sana = Reglas.VIDA, t
		return true
	end,
	estrella = function(_, p, _, t) p.rapido = t + Reglas.DURA; return true end,
	hongo = function(_, p, _, t) p.grande = t + Reglas.DURA; return true end,
	diamante = function(j) premia(j, 25, "Diamante cambiado"); return true end,
	rosa = function(j, p, _, t)
		local quien: Player?, mejor = nil, 44
		for o, q in personas do local d = Lugares.lejos(p.x, p.y, q.x, q.y); if o ~= j and d < mejor and not q.cae then quien, mejor = o, d end end
		if not quien then dile(j, "Acércate a alguien para regalársela."); return false end
		local q = personas[quien]
		q.vida, q.sana = Reglas.VIDA, t
		local suyo = perfil(quien)
		if suyo and not table.find(suyo.hoy.rosas, tostring(j.UserId)) then table.insert(suyo.hoy.rosas, tostring(j.UserId)); suyo.rosas += 1 end -- cuenta una por persona al día
		todos("rosa", j.UserId, quien.UserId)
		return true
	end,
	huevo = function(j, p, q, t)
		if crias >= 8 then dile(j, "Ya hay muchas gallinas sueltas."); return false end
		crias += 1
		task.delay(240, function() crias -= 1 end)
		q.xp += 3
		todos("nace", math.random(1e6), p.x, p.y, math.random() < 1 / 15, 240)
		return true
	end,
}
local hace: { [string]: (Player, Reglas.Persona, number, any) -> () } = {
	arma = function(_, p, _, i) Reglas.toma(p, i) end,
	sienta = function(j, p, _, i)
		if i == 0 then p.sentado = 0; return end
		local bien = Reglas.sienta(p, i, function(n)
			for _, q in personas do if q ~= p and q.sentado == n then return true end end
			return false
		end)
		local q = bien and perfil(j)
		if not q or q.hoy.banca then return end
		q.hoy.bancas[Lugares.BANCA_DE[i]] = true
		for n = 1, 4 do if not q.hoy.bancas[n] then return end end
		q.hoy.banca = true
		premia(j, 20, "Probaste todos los asientos")
	end,
	atajo = function(j, p, _, i) if Reglas.atajo(p, i) then avisaMenos(j, "atajo", j.UserId, i) end end,
	gesto = function(j, p, t, i)
		if not Reglas.entero(i, #Reglas.GESTOS) or t - p.gesto < 0.5 or p.cae then return end
		p.gesto = t
		avisaMenos(j, "gesto", j.UserId, i)
	end,
	reto = function(j, p, t)
		if p.reto or p.cae or not junto(p, Lugares.TABLERO) then return end
		p.reto, p.esp = { fin = t + Reglas.RETO, suma = 0, arma = p.arma }, nil
		Red.Accion:FireClient(j, "reto")
	end,
	carrera = function(j, p, t, i)
		if not Reglas.entero(i, 4) or not junto(p, Lugares.QUIOSCO) then return end
		if not carrera then
			local plan = {}
			for a = 1, 4 do plan[a] = {}; for k = 1, 6 do plan[a][k] = 0.75 + math.random() * 0.55 end end
			local sale1 = t + Lugares.CARRERA.espera
			carrera = { sale = sale1, fin = sale1 + Lugares.CARRERA.dura + Lugares.CARRERA.fiesta, plan = plan, barra = {}, pagada = false }
			-- el plan dice quién gana, así que se cuenta recién al salir
			todos("carrera", nil, Lugares.CARRERA.espera)
			task.delay(Lugares.CARRERA.espera, function() todos("carrera", plan, 0) end)
		end
		local c = carrera :: any
		if t < c.sale then c.barra[j] = i; Red.Accion:FireClient(j, "barra", i) end
	end,
	rueda = function(j, p, t) if Reglas.rueda(p, t) then avisaMenos(j, "rueda", j.UserId) end end,
	paz = function(_, p, _, v) if type(v) == "boolean" then p.paz = v end end,
	pega = function(j, p, t, d)
		if type(d) ~= "table" then return end
		local quien, a = de(d.id)
		if quien and a and Reglas.pega(p, a, quien, t, d.tensa) then avisaHerida(quien, a, j, a.x - p.x, a.y - p.y) end
	end,
	especial = function(j, p, t, d)
		if type(d) ~= "table" or not (Reglas.numero(d.a) and Reglas.numero(d.x) and Reglas.numero(d.y)) or Lugares.lejos(p.x, p.y, d.x, d.y) > 200 then return end
		if Reglas.especial(p, t) then avisaMenos(j, "especial", j.UserId, p.arma, d.a, d.x, d.y) end
	end,
	deseo = function(j, p, _, n)
		local q = if (n == 1 or n == 10) and Lugares.enFuente(p.x, p.y) then perfil(j) else nil
		if not q then return end
		if not Perfil.paga(q, if n == 1 then Perfil.DESEO else Perfil.DIEZ) then dile(j, "No te alcanzan las monedas."); return end
		local l, mejor = {}, 1
		for i = 1, n do
			local s = Perfil.deseo(q, azar, if i == 10 and mejor < 2 then 2 else 1) -- diez deseos traen al menos un raro
			l[i], mejor = s, math.max(mejor, s.rareza)
			if s.rareza >= 3 then avisaMenos(j, "dice", `A {j.DisplayName} le salió un personaje {string.lower(Perfil.RAREZAS[s.rareza])}`) end
		end
		q.xp += n
		Red.Accion:FireClient(j, "salen", l)
		if math.random() < 1 / 25 then premia(j, Perfil.DESEO, "La fuente devolvió una moneda") end
	end,
	lluvia = function(j, p, t)
		local q = if Lugares.enFuente(p.x, p.y) then perfil(j) else nil
		if not q or lluvia then return end
		if t < lluviaLista then dile(j, `La fuente descansa {math.ceil(lluviaLista - t)} segundos más.`); return end
		if not Perfil.paga(q, Perfil.LLUVIA) then dile(j, "No te alcanzan las monedas."); return end
		local l = {}
		for o, r in personas do if not r.cae then table.insert(l, o); r.vida = Reglas.VIDA end end
		lluvia = Lluvia.nueva(t, l)
		todos("lluvia", Lluvia.INTRO)
	end,
	llena = function(j, p) local q = if Lugares.enFuente(p.x, p.y) then perfil(j) else nil; if q then q.frascos = Perfil.FRASCOS end end,
	frasco = function(j, p, t)
		local q = perfil(j)
		if not q or p.cae or q.frascos < 1 or p.vida >= Reglas.VIDA or t - p.bebe < Reglas.BEBE then return end
		q.frascos -= 1
		p.bebe, p.vida, p.sana = t, math.min(Reglas.VIDA, p.vida + 3), t
	end,
	usa = function(j, p, t, k)
		local q = perfil(j)
		if not q or p.cae or type(k) ~= "string" or not usa[k] or (q.inv[k] or 0) < 1 then return end
		if usa[k](j, p, q, t) then Perfil.saca(q, k) end
	end,
	lanza = function(j, p, t, d)
		local q = perfil(j)
		if not q or p.cae or type(d) ~= "table" or type(d.k) ~= "string" or not (Reglas.numero(d.x) and Reglas.numero(d.y)) then return end
		local o = Perfil.OBJETOS[d.k]
		if not o or not o.lanza or Lugares.lejos(p.x, p.y, d.x, d.y) > 158 or not Perfil.saca(q, d.k) then return end
		table.insert(lanzadas, { x = d.x, y = d.y, r = o.r :: number, dano = o.dano :: number, en = t + Reglas.VUELO, de = j })
		todos("lanza", j.UserId, d.k, p.x, p.y, d.x, d.y)
	end,
	suelta = function(j, p, _, k)
		local q = perfil(j)
		if not q or p.cae or type(k) ~= "string" or not Perfil.saca(q, k) then return end
		local x, y = cerca(p.x, p.y, 40)
		cae(k, x, y, p.x, p.y, 0, 180, true)
	end,
	mejora = function(j, p, _, i)
		local q = if Reglas.entero(i, #Reglas.ARMAS) and junto(p, Lugares.BRUNI) then perfil(j) else nil
		if not q or q.mejoras[i] >= Perfil.MEJORA then return end
		if not Perfil.paga(q, Perfil.cuesta(q.mejoras[i])) then dile(j, "No te alcanzan las monedas."); return end
		q.mejoras[i] += 1
		Red.Accion:FireClient(j, "forjada", i, q.mejoras[i])
	end,
	escondite = function(j, p)
		local q = if junto(p, Lugares.ESCONDITE) then perfil(j) else nil
		if not q then return end
		if q.hoy.hallado then dile(j, "Aquí no queda nada. Mañana, quizás."); return end
		if not Perfil.guarda(q, "diamante") then dile(j, "No te cabe otro diamante."); return end
		q.hoy.hallado = true
		dile(j, "Había un diamante entre las hojas.")
	end,
	estampida = function(_, _, t)
		if t < estampida then return end
		estampida = t + 30
		todos("estampida", math.random(1e6))
	end,
}
Red.Accion.OnServerEvent:Connect(function(j: Player, que: any, dato: any)
	local p = personas[j]
	local f = if type(que) == "string" then hace[que] else nil
	if p and f then f(j, p, os.clock(), dato) end
end)

-- cada cuadro ----------------------------------------------------------------------------------------------------
local function terminaReto(j: Player, r: { suma: number, arma: number })
	local antes = 0
	for _, m in marcas do if m.id == j.UserId then antes = m.suma end end
	local puesto = 0
	if r.suma > antes then
		marcas = juntaMarcas({ { id = j.UserId, nombre = j.DisplayName, suma = r.suma, arma = r.arma } })
		for i, m in marcas do if m.id == j.UserId then puesto = i end end
	end
	local q, paga = perfil(j), 0
	if q then paga = Perfil.prueba(q, r.arma, r.suma, Reglas.medalla(r.arma, r.suma)) end
	Red.Accion:FireClient(j, "fin", r.suma, r.arma, puesto, paga)
	if puesto > 0 then task.spawn(sincroniza) end
end
local function pasaPiso(t: number)
	if t >= otraCosa then -- cada 20 segundos aparece algo, si no hay ya bastante
		otraCosa = t + 20
		local n, lugar = 0, Lugares.PISO[math.random(#Lugares.PISO)]
		local libre = true
		for _, c in piso do if not c.suelta then n += 1 end; if Lugares.lejos(c.x, c.y, lugar[1], lugar[2]) < 20 then libre = false end end
		if n < 6 and libre and next(personas) then cae(Perfil.SUELO[math.random(#Perfil.SUELO)], lugar[1], lugar[2], lugar[1], lugar[2], 5, 180, false) end
	end
	for id, c in piso do
		local quien: Player? = nil
		for j, p in personas do
			if perfiles[j] and not p.cae and Lugares.lejos(p.x, p.y, c.x, c.y) < (if c.k == "moneda" then 40 else 26) then quien = j; break end
		end
		local q = if quien then perfiles[quien] else nil
		if quien and q then
			if c.k == "moneda" then Perfil.gana(q, c.valor); q.xp += if c.valor > 1 then 1 else 0 elseif not Perfil.guarda(q, c.k) then quien = nil end
		end
		if quien or t > c.hasta then
			piso[id] = nil
			if quien then sucio[quien] = true end
			todos("toma", id, if quien then quien.UserId else 0)
		end
	end
end
local function pasaLluvia(e: Lluvia.Juego, t: number)
	local donde = {}
	for j in e.vivos do local p = personas[j]; if p then table.insert(donde, { x = p.x, y = p.y }) end end
	local nuevas, revientan = Lluvia.pasa(e, t, donde, azar, Plano.libre)
	for _, b in nuevas do todos("bomba", b.x, b.y, b.en - t) end
	for _, b in revientan do revienta(b.x, b.y, Lluvia.RADIO, Lluvia.DANO, nil, t) end
	local fin, premio, corona = Lluvia.termina(e, t)
	if not fin then return end
	lluvia, lluviaLista = nil, t + Lluvia.ESPERA
	local nombres = {}
	for _, j in Lluvia.quedan(e) do
		table.insert(nombres, j.DisplayName)
		premia(j, premio, "Aguantaste la lluvia")
		local q = perfil(j)
		if q then q.xp += 20; if corona then q.corona = hoy() end end
	end
	todos("escampa", nombres, corona)
end
local junta, autoguarda = 0, os.clock() + 120
RunService.Heartbeat:Connect(function(dt: number)
	junta += dt
	if junta < 1 / 15 then return end
	junta = 0
	local t = os.clock()
	pasaPiso(t)
	if lluvia then pasaLluvia(lluvia, t) end
	for i = #lanzadas, 1, -1 do
		local b = lanzadas[i]
		if t >= b.en then table.remove(lanzadas, i); revienta(b.x, b.y, b.r, b.dano, b.de, t) end
	end
	local lista: { Paquete.Fila } = {}
	local M, dia = Paquete.MARCAS, hoy()
	for j, p in personas do
		if Reglas.vive(p, t) then Red.Accion:FireClient(j, "vuelve") end
		local r, q = p.reto, perfiles[j]
		if r and t >= r.fin then p.reto = nil; terminaReto(j, r) end
		local s = (if Reglas.enPaz(p, t) then M.paz else 0) + (if q and q.corona == dia then M.corona else 0) + (if t < p.grande then M.grande else 0) + (if t < p.rapido then M.rapido else 0)
			+ (if t < p.rodar then M.rueda else 0) + (if p.cae then M.cae else 0) + (if t < p.intocable and not p.cae then M.protegida else 0)
		table.insert(lista, { id = j.UserId, x = p.x, y = p.y, vista = p.vista, camina = p.camina, angulo = p.angulo, cabeza = p.cabeza, arma = p.arma, tiros = p.tiros, tensa = p.tensa, sentado = p.sentado, vida = p.vida, carga = p.carga, marcas = s })
		if sucio[j] and q then sucio[j] = nil; Red.Accion:FireClient(j, "perfil", q) end
	end
	for i = 1, #lista, Paquete.POR_ENVIO do
		Red.Paso:FireAllClients(Paquete.arma(table.move(lista, i, math.min(i + Paquete.POR_ENVIO - 1, #lista), 1, {})))
	end
	for i, r in rotas do -- lo roto vuelve cuando no hay nadie parado encima
		local b, libre = Lugares.BLANCOS[i], t >= r.vuelve
		if libre and r.paso == 3 then for _, p in personas do if Lugares.lejos(p.x, p.y, b.x, b.y) < 26 then libre = false end end end
		if libre then
			rotas[i] = nil
			Plano.abre(b.x, b.y, false)
			todos("rompe", i, 0)
		end
	end
	if carrera then
		local c = carrera
		if not c.pagada and t >= c.sale + Lugares.CARRERA.dura then
			c.pagada = true
			local gana = Lugares.gana(c.plan)
			for j, i in c.barra do if i == gana then premia(j, Perfil.BARRA, `Ganó {Lugares.GALLINAS[gana]}, la tuya`) end end
		end
		if t >= c.fin then carrera = nil end
	end
	if t >= autoguarda then
		autoguarda = t + 120
		for j, q in perfiles do if guarda[j] then task.spawn(Guardado.guarda, j.UserId, q, false) end end
	end
end)
