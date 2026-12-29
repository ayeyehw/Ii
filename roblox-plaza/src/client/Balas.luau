--!strict
-- Balas: piezas que se reciclan y se mueven todas de una vez. También la prueba de 100, 200 y 400 a la vez.
local Plaza = game:GetService("ReplicatedStorage").Plaza
local Lugares = require(Plaza.Lugares)
local Reglas = require(Plaza.Reglas)
local Imagenes = require(script.Parent.Imagenes)
local Plano3D = require(script.Parent.Plano3D)
local Balas = {}
type Bala = { l: Plano3D.Lamina, k: string, x: number, y: number, alto: number, vx: number, vy: number, giro: number, queda: number, tensa: number, de: number, mia: boolean }
local LEJOS = CFrame.new(0, -500, 0)
local vivas: { Bala }, prueba: { Plano3D.Lamina } = {}, {}
local libres: { [string]: { Plano3D.Lamina } } = { bala = {}, flecha = {} }
Balas.gente = {} :: { { id: number, x: number, y: number } } -- a quién le pueden dar
Balas.rotas = {} :: { [number]: boolean } -- lo que ya no está: las balas pasan
local chispas: { { l: Plano3D.Lamina, x: number, y: number, alto: number, nace: number } } = {}
local partes: { BasePart }, marcos: { CFrame } = {}, {}

local function lamina(k: string, w: number, h: number?): Plano3D.Lamina
	local l = Plano3D.parado(Imagenes.de(k), w, h or w)
	Plano3D.brilla(l, Imagenes.de("blanco"))
	l.parte.Name = k
	return l
end
-- mia: solo las de quien juega cuentan golpes; las demás se ven
function Balas.dispara(x: number, y: number, alto: number, angulo: number, arma: number, tensa: number, mia: boolean, de: number)
	local flecha = Reglas.ARMAS[arma].tensado > 0
	local lejos = if tensa < 0 then Reglas.ESPECIAL[arma].alcance else Reglas.ARMAS[arma].alcance
	local k, v = if flecha then "flecha" else "bala", if flecha then 210 + 190 * tensa else 230
	local l = table.remove(libres[k]) or (if flecha then lamina(k, 14, 5) else lamina(k, 9))
	table.insert(vivas, { l = l, k = k, x = x, y = y, alto = alto, vx = math.cos(angulo) * v, vy = math.sin(angulo) * v, giro = if flecha then -angulo else 0, queda = lejos / v, tensa = tensa, de = de, mia = mia })
end
local function chispa(x: number, y: number, alto: number, t: number)
	local l: Plano3D.Lamina
	if #chispas >= 12 then l = (table.remove(chispas, 1) :: any).l else l = lamina("chispa", 11) end
	table.insert(chispas, { l = l, x = x, y = y, alto = alto, nace = t })
end
-- choca: devuelve el número del blanco tocado, o quién
local function toca(b: Bala): (number?, number?)
	for i, m in Lugares.BLANCOS do
		-- se apunta al cuerpo que se ve, no a los pies: cuenta desde la cabeza hasta el piso
		if not Balas.rotas[i] and math.abs(b.x - m.x) < m.ancho and b.y > m.y - m.alto and b.y < m.y + 8 then return i, nil end
	end
	for _, q in Balas.gente do if q.id ~= b.de and math.abs(b.x - q.x) < 8 and b.y > q.y - 22 and b.y < q.y + 7 then return nil, q.id end end
	return nil, nil
end
function Balas.cuantas(n: number)
	while #prueba < n do table.insert(prueba, lamina("bala", 9)) end
	while #prueba > n do
		local l = table.remove(prueba) :: Plano3D.Lamina
		l.parte:Destroy()
	end
end
function Balas.pasa(dt: number, t: number, luces: number, alTocar: (number?, number?, number) -> ())
	table.clear(partes)
	table.clear(marcos)
	local brillo = luces * 0.6 -- las balas nunca se apagan con la noche
	for i = #vivas, 1, -1 do
		local b = vivas[i]
		b.x += b.vx * dt
		b.y += b.vy * dt
		b.queda -= dt
		local i2, quien = toca(b)
		if i2 or quien or b.queda <= 0 then
			chispa(b.x, b.y, b.alto, t)
			if (i2 or quien) and b.mia then alTocar(i2, quien, b.tensa) end
			table.insert(partes, b.l.parte)
			table.insert(marcos, LEJOS)
			table.insert(libres[b.k], b.l)
			table.remove(vivas, i)
		else
			b.l.dibujo.EmissiveStrength = brillo
			table.insert(partes, b.l.parte)
			table.insert(marcos, Plano3D.marco(b.l, b.x, b.y, b.l.w / 2, b.l.h / 2, b.alto, nil, b.giro))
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
