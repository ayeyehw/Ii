--!strict
-- La lluvia de bombas: caen del cielo cada vez más seguido y queda quien aguanta. Reglas puras; el servidor las aplica y avisa.
local Lluvia = {}
Lluvia.INTRO, Lluvia.DURA, Lluvia.SOLA, Lluvia.ESPERA = 4.2, 90, 30, 120 -- segundos: antes de la primera; lo más que dura; a solas; hasta poder pedir otra
Lluvia.AVISO, Lluvia.RADIO, Lluvia.DANO = 1.2, 22, 2
Lluvia.PREMIO, Lluvia.EMPATE, Lluvia.A_SOLAS = 50, 20, 15 -- monedas
export type Bomba = { id: number, x: number, y: number, en: number }
export type Juego = { t0: number, fin: number, sig: number, n0: number, num: number, vivos: { [any]: boolean }, caen: { Bomba } }
function Lluvia.nueva(t: number, quienes: { any }): Juego
	local vivos = {}
	for _, q in quienes do vivos[q] = true end
	local t0 = t + Lluvia.INTRO
	return { t0 = t0, fin = t0 + (if #quienes > 1 then Lluvia.DURA else Lluvia.SOLA), sig = t0, n0 = #quienes, num = 0, vivos = vivos, caen = {} }
end
function Lluvia.quedan(e: Juego): { any }
	local l = {}
	for q in e.vivos do table.insert(l, q) end
	return l
end
-- las que se anuncian ahora y las que revientan ahora
function Lluvia.pasa(e: Juego, t: number, donde: { { x: number, y: number } }, azar: () -> number, libre: (number, number) -> boolean): ({ Bomba }, { Bomba })
	local nuevas: { Bomba }, revientan: { Bomba } = {}, {}
	while t >= e.sig and t < e.fin do
		local k = math.clamp((e.sig - e.t0) / (e.fin - e.t0), 0, 1)
		for _ = 1, 1 + math.floor(k * 2.99) do
			local x, y = 360, 470
			for _ = 1, 12 do
				local q = if #donde > 0 and azar() < 0.45 then donde[math.min(#donde, math.floor(azar() * #donde) + 1)] else nil
				if q then x, y = q.x + (azar() - 0.5) * 70, q.y + (azar() - 0.5) * 50 else x, y = 40 + azar() * 640, 180 + azar() * 390 end
				x, y = math.round(x), math.round(y)
				if libre(x, y) then break end
			end
			if not libre(x, y) then x, y = 360, 470 end
			e.num += 1
			local b = { id = e.num, x = x, y = y, en = e.sig + Lluvia.AVISO }
			table.insert(e.caen, b)
			table.insert(nuevas, b)
		end
		e.sig += 0.65 - k * 0.47
	end
	for i = #e.caen, 1, -1 do if t >= e.caen[i].en then table.insert(revientan, table.remove(e.caen, i) :: Bomba) end end
	return nuevas, revientan
end
-- ¿terminó? cuánto gana cada quien que sigue de pie, y si hay corona
function Lluvia.termina(e: Juego, t: number): (boolean, number, boolean)
	local n = #Lluvia.quedan(e)
	if n > 0 and t < e.fin + Lluvia.AVISO and not (e.n0 > 1 and n == 1) then return false, 0, false end
	return true, if e.n0 < 2 then Lluvia.A_SOLAS elseif n == 1 then Lluvia.PREMIO else Lluvia.EMPATE, e.n0 > 1 and n == 1
end
return Lluvia
