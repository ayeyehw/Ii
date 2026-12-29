--!strict
-- El servidor: sabe dónde está cada persona, revisa lo que llega y lo reparte 15 veces por segundo. También cuida lo que comparten todos:
-- lo que está roto, la carrera de gallinas y las marcas del patio. No dibuja nada.
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local Lugares = require(ReplicatedStorage.Plaza.Lugares)
local Paquete = require(ReplicatedStorage.Plaza.Paquete)
local Plano = require(ReplicatedStorage.Plaza.Plano)
local Reglas = require(ReplicatedStorage.Plaza.Reglas)
local Red = ReplicatedStorage:WaitForChild("Red") :: any
Players.CharacterAutoLoads = false

local personas: { [Player]: Reglas.Persona } = {}
local rotas: { [number]: { paso: number, vuelve: number } } = {}
local marcas: { { id: number, nombre: string, suma: number, arma: number } } = {}
local carrera: { sale: number, fin: number, plan: { { number } } }? = nil
local function avisaMenos(j: Player, ...: any)
	for _, otra in Players:GetPlayers() do if otra ~= j then Red.Accion:FireClient(otra, ...) end end
end
local function entra(j: Player)
	if personas[j] then return end
	personas[j] = Reglas.nueva(os.clock())
	for i, r in rotas do Red.Accion:FireClient(j, "rompe", i, r.paso) end
	Red.Accion:FireClient(j, "marcas", marcas)
end
Players.PlayerAdded:Connect(entra)
for _, j in Players:GetPlayers() do entra(j) end
Players.PlayerRemoving:Connect(function(j) personas[j] = nil end)

Red.Paso.OnServerEvent:Connect(function(j: Player, ...: any)
	local p = personas[j]
	if p then Reglas.paso(p, os.clock(), ...) end
end)
Red.Golpe.OnServerEvent:Connect(function(j: Player, i: any, tensa: any)
	local p, t = personas[j], os.clock()
	local dano = p and Reglas.golpe(p, t, i, tensa)
	if not dano then return end
	if Lugares.BLANCOS[i].rompe then
		local r = rotas[i] or { paso = 0, vuelve = 0 }
		if r.paso >= 3 then return end
		r.paso, r.vuelve = Reglas.rompe(r.paso, dano), t + Reglas.VUELVE
		rotas[i] = r
		if r.paso == 3 then Plano.abre(Lugares.BLANCOS[i].x, Lugares.BLANCOS[i].y, true) end
		Red.Accion:FireAllClients("rompe", i, r.paso)
	end
	for _, otra in Players:GetPlayers() do if otra ~= j then Red.Golpe:FireClient(otra, i) end end
end)
Red.Cabeza.OnServerEvent:Connect(function(j: Player, n: any)
	local p = personas[j]
	if p and Reglas.entero(n, Reglas.CABEZAS) then p.cabeza = n end
end)
local hace: { [string]: (Player, Reglas.Persona, number, any) -> () } = {
	arma = function(_, p, _, i) Reglas.toma(p, i) end,
	sienta = function(_, p, _, i)
		if i == 0 then p.sentado = 0; return end
		Reglas.sienta(p, i, function(n)
			for _, q in personas do if q ~= p and q.sentado == n then return true end end
			return false
		end)
	end,
	atajo = function(j, p, _, i) if Reglas.atajo(p, i) then avisaMenos(j, "atajo", j.UserId, i) end end,
	gesto = function(j, p, t, i)
		if not Reglas.entero(i, #Reglas.GESTOS) or t - p.gesto < 0.5 then return end
		p.gesto = t
		avisaMenos(j, "gesto", j.UserId, i)
	end,
	reto = function(j, p, t)
		if p.reto or Lugares.lejos(p.x, p.y, Lugares.TABLERO.x, Lugares.TABLERO.y) > Lugares.CERCA + 8 then return end
		p.reto = { fin = t + Reglas.RETO, suma = 0, arma = p.arma }
		Red.Accion:FireClient(j, "reto")
	end,
	carrera = function(_, p, t)
		if carrera or Lugares.lejos(p.x, p.y, Lugares.QUIOSCO.x, Lugares.QUIOSCO.y) > Lugares.CERCA + 8 then return end
		local plan = {}
		for i = 1, 4 do plan[i] = {}; for k = 1, 6 do plan[i][k] = 0.75 + math.random() * 0.55 end end
		local sale = t + Lugares.CARRERA.espera
		carrera = { sale = sale, fin = sale + Lugares.CARRERA.dura + Lugares.CARRERA.fiesta, plan = plan }
		Red.Accion:FireAllClients("carrera", plan, Lugares.CARRERA.espera)
	end,
}
Red.Accion.OnServerEvent:Connect(function(j: Player, que: any, dato: any)
	local p = personas[j]
	local f = if type(que) == "string" then hace[que] else nil
	if p and f then f(j, p, os.clock(), dato) end
end)
local function anota(j: Player, suma: number, arma: number): number -- cada persona sale una vez, con su mejor marca
	local mia: { id: number, nombre: string, suma: number, arma: number }? = nil
	for _, m in marcas do if m.id == j.UserId then mia = m end end
	if suma <= 0 or mia and mia.suma >= suma then return 0 end
	if mia then mia.suma, mia.arma = suma, arma else table.insert(marcas, { id = j.UserId, nombre = j.DisplayName, suma = suma, arma = arma }) end
	table.sort(marcas, function(a: any, b: any) return a.suma > b.suma end)
	marcas[9] = nil
	for i, m in marcas do if m.id == j.UserId then return i end end
	return 0
end

local junta = 0
RunService.Heartbeat:Connect(function(dt: number)
	junta += dt
	if junta < 1 / 15 then return end
	junta = 0
	local t = os.clock()
	local lista: { Paquete.Fila } = {}
	for j, p in personas do
		table.insert(lista, { id = j.UserId, x = p.x, y = p.y, vista = p.vista, camina = p.camina, angulo = p.angulo, cabeza = p.cabeza, arma = p.arma, tiros = p.tiros, tensa = p.tensa, sentado = p.sentado })
		local r = p.reto
		if r and t >= r.fin then
			p.reto = nil
			local puesto = anota(j, r.suma, r.arma)
			Red.Accion:FireClient(j, "fin", r.suma, r.arma, puesto)
			if puesto > 0 then Red.Accion:FireAllClients("marcas", marcas) end
		end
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
			Red.Accion:FireAllClients("rompe", i, 0)
		end
	end
	if carrera and t >= carrera.fin then carrera = nil end
end)
