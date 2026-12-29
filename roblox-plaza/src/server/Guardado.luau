--!strict
-- Guarda a cada persona en la nube de Roblox. Solo un servidor a la vez puede escribir a alguien, y si no se pudo leer no se guarda nada
-- encima. En Studio hace falta publicar el juego y permitir el acceso (LEEME.md); sin eso se juega igual, sin guardar.
local DataStoreService = game:GetService("DataStoreService")
local RunService = game:GetService("RunService")
local Guardado = {}
local almacen: DataStore? = nil
pcall(function() almacen = DataStoreService:GetDataStore("plaza-1") end)
local AQUI = if game.JobId ~= "" then game.JobId else "estudio"
local INTENTOS = if RunService:IsStudio() then 1 else 6
local function mio(v: any): boolean
	local c = type(v) == "table" and v.candado
	return type(c) ~= "table" or c.de == AQUI or type(c.t) ~= "number" or os.time() - c.t > 300
end
-- lo guardado y si se podrá guardar después
function Guardado.abre(id: number): (any, boolean)
	local a = almacen
	if not a then return nil, false end
	for i = 1, INTENTOS do
		local perfil: any, ocupado = nil, false
		local bien = pcall(function()
			a:UpdateAsync("p" .. id, function(v: any)
				perfil, ocupado = nil, not mio(v) and i < INTENTOS -- otro servidor todavía lo está guardando: se espera
				if ocupado then return nil end
				perfil = if type(v) == "table" then v.perfil else nil
				return { perfil = perfil, candado = { de = AQUI, t = os.time() } }
			end)
		end)
		if bien and not ocupado then return perfil, true end
		if i < INTENTOS then task.wait(3) end
	end
	return nil, false
end
function Guardado.guarda(id: number, perfil: any, cierra: boolean): boolean
	local a = almacen
	if not a then return false end
	return (pcall(function()
		a:UpdateAsync("p" .. id, function(v: any)
			if not mio(v) then return nil end
			return { perfil = perfil, candado = if cierra then nil else { de = AQUI, t = os.time() } }
		end)
	end))
end
-- las marcas del patio son de todos los servidores: junta las de aquí con las guardadas
function Guardado.marcas(junta: (any) -> any)
	local a = almacen
	if a then pcall(function() a:UpdateAsync("marcas", function(v: any) return junta(v) end) end) end
end
return Guardado
