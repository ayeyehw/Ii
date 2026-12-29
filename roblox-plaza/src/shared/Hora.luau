--!strict
-- El color de cada hora, el mismo de la Plaza web (nueva/escena.js): hora, color que tiñe todo y cuánto alumbran los faroles.
local Hora = {}
local MOMENTOS = {
	{ 0, 88, 82, 176, 1 }, { 5.2, 92, 84, 178, 1 }, { 6.6, 246, 192, 210, 0.7 }, { 8.4, 255, 240, 222, 0 }, { 11, 255, 255, 252, 0 }, { 14, 255, 255, 252, 0 },
	{ 17.2, 255, 241, 216, 0 }, { 19.2, 255, 197, 169, 1 }, { 20.4, 176, 120, 184, 1 }, { 21.4, 88, 82, 176, 1 }, { 24, 88, 82, 176, 1 },
}
export type Momento = { r: number, g: number, b: number, luces: number, noche: number }
function Hora.momento(h: number): Momento
	h = h % 24
	local i = 1
	while i < #MOMENTOS - 1 and MOMENTOS[i + 1][1] <= h do i += 1 end
	local a, b = MOMENTOS[i], MOMENTOS[i + 1]
	local k = (h - a[1]) / (b[1] - a[1])
	local function m(j: number): number return a[j] + (b[j] - a[j]) * k end
	local r = m(2)
	return { r = r / 255, g = m(3) / 255, b = m(4) / 255, luces = m(5), noche = math.clamp((190 - r) / 90, 0, 1) }
end
function Hora.cielo(h: number): string
	h = h % 24
	if h >= 20.9 or h < 5.8 then return "cieloNoche" end
	return if h < 7.6 or h >= 18.2 then "cieloTarde" else "cieloDia"
end
return Hora
