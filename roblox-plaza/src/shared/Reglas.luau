--!strict
-- Lo que el servidor acepta de cada persona. Nada de aquí confía en lo que manda el juego: ni el tipo, ni la distancia, ni el ritmo.
local Lugares = require(script.Parent.Lugares)
local Plano = require(script.Parent.Plano)
local Reglas = {}
Reglas.VELOCIDAD = 82 -- píxeles por segundo
Reglas.CABEZAS = require(script.Parent.Cosas).gente -- las personas de Pixel Plains que se eligen
Reglas.RETO = 20 -- segundos de la prueba del patio
Reglas.VUELVE = 25 -- segundos que tarda en volver algo roto
Reglas.TENSA = 0.6 -- segundos para tensar el arco entero
-- tres maneras de pelear: mantener apretado, un barrido que pega a todo lo de cerca, y tensar y soltar.
-- cadencia: segundos entre golpes; tensado: daño de más con el arco a tope; medallas: daño en la prueba para bronce, plata y oro
export type Arma = { k: string, nombre: string, dibujo: string, w: number, h: number, mano: number, cadencia: number, dano: number, tensado: number, alcance: number, varios: boolean, luz: { number }, medallas: { number } }
Reglas.ARMAS = {
	{ k = "gatillo", nombre = "Gatillo", dibujo = "arma", w = 15, h = 9, mano = 8, cadencia = 0.16, dano = 9, tensado = 0, alcance = 250, varios = false, luz = { 127, 230, 255 }, medallas = { 400, 700, 950 } },
	{ k = "mango", nombre = "Mango largo", dibujo = "lanza", w = 25, h = 7, mano = 11, cadencia = 0.5, dano = 28, tensado = 0, alcance = 50, varios = true, luz = { 190, 120, 255 }, medallas = { 400, 700, 950 } },
	{ k = "cuerda", nombre = "Cuerda", dibujo = "arco", w = 10, h = 17, mano = 10, cadencia = 0.3, dano = 10, tensado = 34, alcance = 330, varios = false, luz = { 255, 180, 96 }, medallas = { 350, 650, 900 } },
} :: { Arma }
Reglas.GESTOS = { "saludo", "baile", "risa", "amor", "enojo" }

export type Persona = { x: number, y: number, t: number, credito: number, golpe: number, dado: { [number]: number }, vista: number, camina: boolean, angulo: number, cabeza: number, arma: number, tiros: number, tensa: number, sentado: number, gesto: number, reto: { fin: number, suma: number, arma: number }? }
function Reglas.nueva(t: number): Persona
	return { x = Plano.INICIO[1], y = Plano.INICIO[2], t = t, credito = 20, golpe = -1, dado = {}, vista = 2, camina = false, angulo = 0, cabeza = 1, arma = 1, tiros = 0, tensa = 0, sentado = 0, gesto = -9 }
end
local function numero(v: any): boolean
	return type(v) == "number" and v == v and math.abs(v) < 1e5
end
local function entero(v: any, max: number): boolean
	return numero(v) and v % 1 == 0 and v >= 1 and v <= max
end
Reglas.entero = entero
-- un paso: se acepta si llega caminando al ritmo normal (con un poco de holgura por la conexión) y cae donde se puede pisar
function Reglas.paso(p: Persona, t: number, x: any, y: any, vista: any, camina: any, angulo: any, tiros: any, tensa: any): boolean
	if not (numero(x) and numero(y) and numero(vista) and numero(angulo) and numero(tiros) and numero(tensa)) or type(camina) ~= "boolean" then return false end
	p.credito = math.min(120, p.credito + math.max(0, t - p.t) * Reglas.VELOCIDAD * 1.25)
	p.t = t
	local d = math.sqrt((x - p.x) ^ 2 + (y - p.y) ^ 2)
	if d > p.credito or d > 0 and not Plano.libre(x, y) then return false end
	p.credito -= d
	if d > 6 then p.sentado = 0 end
	p.x, p.y, p.vista, p.camina, p.angulo = x, y, math.clamp(math.floor(vista), 1, 4), camina, angulo % (2 * math.pi)
	p.tiros, p.tensa = math.floor(tiros) % 256, math.clamp(tensa, 0, 1)
	return true
end
function Reglas.dano(arma: number, tensa: number): number
	local a = Reglas.ARMAS[arma]
	return math.round(a.dano + a.tensado * tensa * tensa)
end
-- un golpe a un blanco: ritmo del arma, distancia posible y, con el arco, que haya pasado el tiempo de tensarlo. Devuelve el daño, o nada.
function Reglas.golpe(p: Persona, t: number, i: any, tensa: any): number?
	if not entero(i, #Lugares.BLANCOS) or not numero(tensa) then return nil end
	local a, m = Reglas.ARMAS[p.arma], Lugares.BLANCOS[i]
	tensa = if a.tensado > 0 then math.clamp(tensa, 0, 1) else 0
	if Lugares.lejos(m.x, m.y, p.x, p.y) > a.alcance + 24 then return nil end
	if t - p.golpe >= math.max(a.cadencia, tensa * Reglas.TENSA) * 0.75 then p.golpe = t
	elseif not (a.varios and t - p.golpe < 0.12 and p.dado[i] ~= p.golpe) then return nil end -- el barrido toca varios a la vez, una vez cada uno
	p.dado[i] = p.golpe
	local d = Reglas.dano(p.arma, tensa)
	if p.reto and i <= Lugares.MUNECOS and p.reto.arma == p.arma then p.reto.suma += d end
	return d
end
-- cuánto avanza la rotura con ese daño (0 entero, 1 trizado, 2 casi roto, 3 roto)
function Reglas.rompe(paso: number, dano: number): number
	return math.min(3, paso + (if dano >= 25 then 2 else 1))
end
function Reglas.atajo(p: Persona, i: any): boolean
	if not entero(i, #Lugares.ATAJOS) then return false end
	local a = Lugares.ATAJOS[i]
	if Lugares.lejos(p.x, p.y, a.x, a.y) > Lugares.CERCA + 8 then return false end
	p.x, p.y, p.sentado = a.tx, a.ty, 0
	return true
end
function Reglas.sienta(p: Persona, i: any, ocupado: (number) -> boolean): boolean
	if not entero(i, #Lugares.ASIENTOS) then return false end
	local a = Lugares.ASIENTOS[i]
	if ocupado(i) or Lugares.lejos(p.x, p.y, a.x, a.y) > Lugares.CERCA then return false end
	p.sentado = i
	return true
end
function Reglas.toma(p: Persona, i: any): boolean -- Bruni y el armero prestan
	if not entero(i, #Reglas.ARMAS) then return false end
	local b, a = Lugares.BRUNI, Lugares.ARMERO
	if math.min(Lugares.lejos(p.x, p.y, b.x, b.y), Lugares.lejos(p.x, p.y, a.x, a.y)) > Lugares.CERCA + 8 then return false end
	p.arma = i
	return true
end
function Reglas.medalla(arma: number, suma: number): number
	local n = 0
	for _, m in Reglas.ARMAS[arma].medallas do if suma >= m then n += 1 end end
	return n
end
return Reglas
