--!strict
-- Un dibujo en el mundo: una lámina transparente con su imagen. Las paradas miran de frente a la cámara, así todos los puntos de una
-- lámina están a la misma distancia y Roblox las ordena por su pie: quien está más abajo en la pantalla queda adelante.
local Medidas = require(game:GetService("ReplicatedStorage").Plaza.Medidas)
local PX, SEN, COS = Medidas.PX, Medidas.SEN, Medidas.COS
local X, ARRIBA, ATRAS = Vector3.xAxis, Vector3.new(0, COS, -SEN), Vector3.new(0, SEN, COS)
local Plano3D = {}
Plano3D.ARRIBA, Plano3D.ATRAS, Plano3D.PX = ARRIBA, ATRAS, PX

local carpeta = Instance.new("Folder")
carpeta.Name = "Dibujos"
carpeta.Parent = workspace

export type Lamina = { parte: Part, dibujo: Decal, w: number, h: number }
function Plano3D.pieza(tam: Vector3): Part
	local p = Instance.new("Part")
	p.Anchored, p.CanCollide, p.CanTouch, p.CanQuery, p.CastShadow = true, false, false, false, false
	p.TopSurface, p.BottomSurface, p.Material = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth, Enum.Material.SmoothPlastic
	p.Size = tam
	p.Parent = carpeta
	return p
end
local function lamina(imagen: Content, w: number, h: number, alto: number, fondo: number): Lamina
	local p = Plano3D.pieza(Vector3.new(w * PX, alto, fondo))
	p.Transparency = 1
	local d = Instance.new("Decal")
	d.Face = Enum.NormalId.Back
	d.ResampleMode = Enum.ResamplerMode.Pixelated
	d.ColorMapContent = imagen
	d.Parent = p
	return { parte = p, dibujo = d, w = w, h = h }
end
-- algo parado: (x, y) es el pie en el dibujo; ox, oy dónde está ese pie dentro de la imagen; sube lo levanta del piso;
-- z dice con qué línea se ordena y no cambia dónde se ve
function Plano3D.marco(l: Lamina, x: number, y: number, ox: number, oy: number, sube: number?, z: number?, giro: number?): CFrame
	local mx, mz = Medidas.mundo(x, y)
	local adelante = ((z or y) - y) * PX / SEN * COS
	local c = Vector3.new(mx, 0, mz) + X * ((l.w / 2 - ox) * PX) + ARRIBA * ((oy - l.h / 2 + (sube or 0)) * PX) + ATRAS * adelante
	local f = CFrame.fromMatrix(c, X, ARRIBA, ATRAS)
	return if giro then f * CFrame.Angles(0, 0, giro) else f
end
function Plano3D.parado(imagen: Content, w: number, h: number): Lamina
	return lamina(imagen, w, h, h * PX, 0.05)
end
-- algo pintado en el piso, centrado en (x, y). hondo hunde el centro de la pieza para que se dibuje antes que lo parado
function Plano3D.acostado(imagen: Content, w: number, h: number, hondo: number): Lamina
	return lamina(imagen, w, h, h * PX / SEN, hondo)
end
function Plano3D.marcoPiso(l: Lamina, x: number, y: number, alto: number): CFrame
	local mx, mz = Medidas.mundo(x, y)
	return CFrame.fromMatrix(Vector3.new(mx, alto - l.parte.Size.Z / 2, mz), X, -Vector3.zAxis, Vector3.yAxis)
end
function Plano3D.brilla(l: Lamina, mascara: Content)
	l.dibujo.EmissiveMaskContent = mascara
	l.dibujo.EmissiveTint = Color3.new(1, 1, 1)
	l.dibujo.EmissiveStrength = 0
end
return Plano3D
