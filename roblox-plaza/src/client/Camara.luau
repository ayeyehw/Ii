--!strict
-- La cámara fija: siempre el mismo ángulo, lejos y con lente angosto para que el pixel se vea parejo.
local Medidas = require(game:GetService("ReplicatedStorage").Plaza.Medidas)
local Plano3D = require(script.Parent.Plano3D)
local Camara = {}
Camara.LENTE = 10 -- grados; más angosto = pixel más parejo, pero más lejos de las luces
local fx: number?, fy: number? = nil, nil
local sacude = 0
function Camara.golpe(fuerza: number) sacude = math.max(sacude, fuerza) end
function Camara.sigue(dt: number, x: number, y: number)
	local c = workspace.CurrentCamera
	if not c then return end
	local v = c.ViewportSize
	local cx, cy = Medidas.centro(x, y, if v.Y > 0 then v.X / v.Y else 16 / 9)
	local k = 1 - math.exp(-7 * dt)
	local nx, ny = (fx or cx) + (cx - (fx or cx)) * k, (fy or cy) + (cy - (fy or cy)) * k
	fx, fy = nx, ny
	sacude = math.max(0, sacude - dt * 14)
	local mx, mz = Medidas.mundo(nx + (math.random() - 0.5) * sacude, ny + (math.random() - 0.5) * sacude)
	local foco = Vector3.new(mx, 0, mz)
	c.CameraType = Enum.CameraType.Scriptable
	c.FieldOfView = Camara.LENTE
	c.CFrame = CFrame.fromMatrix(foco + Plano3D.ATRAS * Medidas.distancia(Camara.LENTE), Vector3.xAxis, Plano3D.ARRIBA, Plano3D.ATRAS)
	c.Focus = CFrame.new(foco)
end
-- el punto del dibujo bajo un punto de la pantalla, a la altura de las manos
function Camara.apunta(p: Vector2): (number, number)
	local c = workspace.CurrentCamera :: Camera
	local r = c:ScreenPointToRay(p.X, p.Y) -- el mouse se mide desde debajo de la barra de Roblox
	local k = (0.9 - r.Origin.Y) / r.Direction.Y
	local q = r.Origin + r.Direction * k
	return Medidas.dibujo(q.X, q.Z)
end
return Camara
