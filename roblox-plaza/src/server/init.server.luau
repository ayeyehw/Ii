--!strict
-- El servidor: sabe dónde está cada persona, revisa lo que llega y lo reparte 15 veces por segundo. No dibuja nada.
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local Reglas = require(ReplicatedStorage.Plaza.Reglas)
local Red = ReplicatedStorage.Red
Players.CharacterAutoLoads = false

local personas: { [Player]: Reglas.Persona } = {}
local function entra(j: Player) personas[j] = personas[j] or Reglas.nueva(os.clock()) end
Players.PlayerAdded:Connect(entra)
for _, j in Players:GetPlayers() do entra(j) end
Players.PlayerRemoving:Connect(function(j) personas[j] = nil end)

Red.Paso.OnServerEvent:Connect(function(j: Player, ...: any)
	local p = personas[j]
	if p then Reglas.paso(p, os.clock(), ...) end
end)
Red.Golpe.OnServerEvent:Connect(function(j: Player, i: any)
	local p = personas[j]
	if not p or not Reglas.golpe(p, os.clock(), i) then return end
	for _, otra in Players:GetPlayers() do
		if otra ~= j then Red.Golpe:FireClient(otra, i) end
	end
end)
Red.Cabeza.OnServerEvent:Connect(function(j: Player, n: any)
	local p = personas[j]
	if p and type(n) == "number" and n % 1 == 0 and n >= 1 and n <= Reglas.CABEZAS then p.cabeza = n end
end)

local junta = 0
RunService.Heartbeat:Connect(function(dt: number)
	junta += dt
	if junta < 1 / 15 then return end
	junta = 0
	local lista = {}
	for j, p in personas do
		table.insert(lista, { j.UserId, math.round(p.x * 10) / 10, math.round(p.y * 10) / 10, p.vista, p.camina, math.round(p.angulo * 100) / 100, p.cabeza })
	end
	-- un envío rápido lleva menos de 1000 bytes: se parte en grupos de 12 personas
	for i = 1, #lista, 12 do Red.Paso:FireAllClients(table.move(lista, i, math.min(i + 11, #lista), 1, {})) end
end)
