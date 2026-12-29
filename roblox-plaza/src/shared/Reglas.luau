--!strict
-- Lo que el servidor acepta de cada persona. Nada de aquí confía en lo que manda el juego: ni el tipo, ni la distancia, ni el ritmo.
local Plano = require(script.Parent.Plano)
local Reglas = {}
Reglas.VELOCIDAD = 82 -- píxeles por segundo
Reglas.CABEZAS = 54 -- las personas de Pixel Plains
Reglas.CADENCIA = 0.16 -- segundos entre disparos
Reglas.ALCANCE = 250
Reglas.MUNECOS = { { k = "muneco", x = 440, y = 436 }, { k = "muneco", x = 128, y = 547 }, { k = "pollo", x = 196, y = 547 } }

export type Persona = { x: number, y: number, t: number, credito: number, golpe: number, vista: number, camina: boolean, angulo: number, cabeza: number }
function Reglas.nueva(t: number): Persona
	return { x = Plano.INICIO[1], y = Plano.INICIO[2], t = t, credito = 20, golpe = -1, vista = 2, camina = false, angulo = 0, cabeza = 1 }
end
local function numero(v: any): boolean
	return type(v) == "number" and v == v and math.abs(v) < 1e5
end
-- un paso: se acepta si llega caminando al ritmo normal (con un poco de holgura por la conexión) y cae donde se puede pisar
function Reglas.paso(p: Persona, t: number, x: any, y: any, vista: any, camina: any, angulo: any): boolean
	if not (numero(x) and numero(y) and numero(vista) and numero(angulo)) or type(camina) ~= "boolean" then return false end
	p.credito = math.min(120, p.credito + math.max(0, t - p.t) * Reglas.VELOCIDAD * 1.25)
	p.t = t
	local d = math.sqrt((x - p.x) ^ 2 + (y - p.y) ^ 2)
	if d > p.credito or not Plano.libre(x, y) then return false end
	p.credito -= d
	p.x, p.y, p.vista, p.camina, p.angulo = x, y, math.clamp(math.floor(vista), 1, 4), camina, angulo % (2 * math.pi)
	return true
end
-- un golpe a un muñeco: ritmo del arma y distancia posible
function Reglas.golpe(p: Persona, t: number, i: any): boolean
	if not numero(i) then return false end
	local m = Reglas.MUNECOS[i]
	if not m or t - p.golpe < Reglas.CADENCIA * 0.75 then return false end
	if math.sqrt((m.x - p.x) ^ 2 + (m.y - p.y) ^ 2) > Reglas.ALCANCE + 20 then return false end
	p.golpe = t
	return true
end
return Reglas
