--!strict
-- Balas: piezas que se reciclan y se mueven todas de una vez. También la prueba de 100, 200 y 400 a la vez.
local Plaza = game:GetService("ReplicatedStorage").Plaza
local Reglas = require(Plaza.Reglas)
local Imagenes = require(script.Parent.Imagenes)
local Plano3D = require(script.Parent.Plano3D)
local Balas = {}
type Bala = { l: Plano3D.Lamina, x: number, y: number, alto: number, vx: number, vy: number, queda: number }
local LEJOS = CFrame.new(0, -500, 0)
local vivas: { Bala }, libres: { Plano3D.Lamina }, prueba: { Plano3D.Lamina } = {}, {}, {}
local chispas: { { l: Plano3D.Lamina, x: number, y: number, alto: number, nace: number } } = {}
local partes: { BasePart }, marcos: { CFrame } = {}, {}

local function lamina(k: string, w: number): Plano3D.Lamina
	local l = Plano3D.parado(Imagenes.de(k), w, w)
	Plano3D.brilla(l, Imagenes.de("blanco"))
	l.parte.Name = k
	return l
end
function Balas.dispara(x: number, y: number, alto: number, angulo: number)
	local l = table.remove(libres) or lamina("bala", 9)
	table.insert(vivas, { l = l, x = x, y = y, alto = alto, vx = math.cos(angulo) * 230, vy = math.sin(angulo) * 230, queda = Reglas.ALCANCE / 230 })
end
local function chispa(x: number, y: number, alto: number, t: number)
	local l: Plano3D.Lamina
	if #chispas >= 12 then l = (table.remove(chispas, 1) :: any).l else l = lamina("chispa", 11) end
	table.insert(chispas, { l = l, x = x, y = y, alto = alto, nace = t })
end
-- choca: devuelve el número del muñeco tocado
local function toca(b: Bala): number?
	for i, m in Reglas.MUNECOS do
		-- se apunta al cuerpo que se ve, no a los pies: cuenta desde la cabeza hasta el piso
		if math.abs(b.x - m.x) < 13 and b.y > m.y - 28 and b.y < m.y + 8 then return i end
	end
	return nil
end
function Balas.cuantas(n: number)
	while #prueba < n do table.insert(prueba, lamina("bala", 9)) end
	while #prueba > n do
		local l = table.remove(prueba) :: Plano3D.Lamina
		l.parte:Destroy()
	end
end
function Balas.pasa(dt: number, t: number, luces: number, alTocar: (number, number, number, number) -> ())
	table.clear(partes)
	table.clear(marcos)
	local brillo = luces * 0.6 -- las balas nunca se apagan con la noche
	for i = #vivas, 1, -1 do
		local b = vivas[i]
		b.x += b.vx * dt
		b.y += b.vy * dt
		b.queda -= dt
		local i2 = toca(b)
		if i2 or b.queda <= 0 then
			chispa(b.x, b.y, b.alto, t)
			if i2 then alTocar(i2, b.x, b.y, b.alto) end
			table.insert(partes, b.l.parte)
			table.insert(marcos, LEJOS)
			table.insert(libres, b.l)
			table.remove(vivas, i)
		else
			b.l.dibujo.EmissiveStrength = brillo
			table.insert(partes, b.l.parte)
			table.insert(marcos, Plano3D.marco(b.l, b.x, b.y, 4.5, 4.5, b.alto))
		end
	end
	local n = #prueba
	for i, l in prueba do -- brazos en espiral que salen de la fuente
		local u = ((i * 0.618034) % 1 + t * 0.16) % 1
		local a = (i % 8) / 8 * 2 * math.pi + u * 2.6 + t * 0.35
		local r = 60 + u * 190
		l.dibujo.EmissiveStrength = brillo
		table.insert(partes, l.parte)
		table.insert(marcos, Plano3D.marco(l, 360 + math.cos(a) * r, 370 + math.sin(a) * r * 0.6, 4.5, 4.5, 9))
	end
	for i = #chispas, 1, -1 do
		local c = chispas[i]
		local e = (t - c.nace) / 0.16
		if e >= 1 then
			c.l.parte:Destroy()
			table.remove(chispas, i)
		else
			c.l.dibujo.Transparency = if e > 0.6 then 0.5 else 0
			table.insert(partes, c.l.parte)
			table.insert(marcos, Plano3D.marco(c.l, c.x, c.y + 1, 5.5, 5.5, c.alto, nil, if e > 0.4 then math.rad(45) else 0))
		end
	end
	if #partes > 0 then workspace:BulkMoveTo(partes, marcos, Enum.BulkMoveMode.FireCFrameChanged) end
	return n
end
return Balas
