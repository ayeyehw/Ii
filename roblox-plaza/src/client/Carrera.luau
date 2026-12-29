--!strict
-- La carrera de gallinas: se hace barra gratis y, si gana la tuya, hay monedas. El servidor manda el plan recién al salir.
local Plaza = game:GetService("ReplicatedStorage").Plaza
local Cosas = require(Plaza.Cosas)
local Lugares = require(Plaza.Lugares)
local Imagenes = require(script.Parent.Imagenes)
local Plano3D = require(script.Parent.Plano3D)
local Carrera = {}
Carrera.favorita = 0
local S, P, C = Cosas.sprites.corredoras, Lugares.PISTA, Lugares.CARRERA
local gallinas: { { l: Plano3D.Lamina, f: number } } = {}
local plan: { { number } }? = nil
local sale = 0
local avisado = false
function Carrera.arma()
	for i = 1, 4 do
		local l = Plano3D.parado(Imagenes.de("corredoras" .. (i - 1) * 4), S.w, S.h)
		l.parte.Name = "gallina"
		gallinas[i] = { l = l, f = (i - 1) * 4 }
	end
end
function Carrera.empieza(nuevo: { { number } }?, espera: number, t: number)
	plan, sale, avisado = nuevo, t + espera, false
end
function Carrera.hay(t: number): boolean return t < sale end
function Carrera.corre(t: number): boolean return plan ~= nil and t >= sale and t < sale + C.dura end
-- devuelve lo que hay que contar arriba: cuánto falta, o quién ganó (una sola vez)
function Carrera.pasa(t: number): (string?, number?)
	local avance, gana, dice = { 0, 0, 0, 0 }, 0, nil :: string?
	local e = t - sale
	if e < 0 then dice = `Las gallinas salen en {math.ceil(-e)}`
	elseif plan then
		if e < C.dura then avance = Lugares.avance(plan, e)
		elseif e < C.dura + C.fiesta then
			gana = Lugares.gana(plan)
			avance = Lugares.avance(plan, C.dura)
		else plan = nil end
	end
	for i, g in gallinas do
		local k = avance[i]
		local corre = k > 0 and k < 1
		local f = (i - 1) * 4 + (if corre or gana == i then math.floor(t * 14 + i) % 4 else 0)
		if f ~= g.f then g.f = f; g.l.dibujo.ColorMapContent = Imagenes.de("corredoras" .. f) end
		local y = P.y + (i - 1) * P.carril
		g.l.parte.CFrame = Plano3D.marco(g.l, math.round(P.x0 + k * (P.x1 - P.x0)), y, S.ox, S.oy, if corre then math.round(math.abs(math.sin(t * 14 + i)) * 2) elseif gana == i then math.round(math.abs(math.sin(t * 8)) * 7) else 0, y + 1)
	end
	if gana > 0 and not avisado then avisado = true; return dice, gana end
	return dice, nil
end
return Carrera
