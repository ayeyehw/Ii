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
	{ k = "gatillo", nombre = "Gatillo", dibujo = "arma", w = 15, h = 9, mano = 8, cadencia = 0.16, dano = 9, tensado = 0, alcance = 250, varios = false, luz = { 127, 230, 255 }, medallas = { 450, 800, 1100 } },
	{ k = "mango", nombre = "Mango largo", dibujo = "lanza", w = 25, h = 7, mano = 11, cadencia = 0.5, dano = 28, tensado = 0, alcance = 50, varios = true, luz = { 190, 120, 255 }, medallas = { 450, 800, 1100 } },
	{ k = "cuerda", nombre = "Cuerda", dibujo = "arco", w = 10, h = 17, mano = 10, cadencia = 0.3, dano = 10, tensado = 34, alcance = 330, varios = false, luz = { 255, 180, 96 }, medallas = { 400, 750, 1050 } },
} :: { Arma }
-- la pelea entre personas, con los números de la web: cinco corazones, y nadie recibe dos golpes seguidos
Reglas.VIDA = 5
Reglas.SANA = 20 -- segundos por corazón que vuelve solo
Reglas.RUEDA = { dura = 0.25, espera = 1, corre = 2.4 } -- rodar: mientras dura no te pegan
Reglas.INTOCABLE, Reglas.CAIDA, Reglas.PROTEGE, Reglas.PAZ = 0.45, 1.3, 3, 5 -- tras un golpe; en el suelo; al volver; sin pelear para quedar en paz
Reglas.CORRE, Reglas.DURA = 1.6, 12 -- la estrella: cuánto más rápido y cuántos segundos (el hongo dura lo mismo)
Reglas.BEBE, Reglas.VUELO = 6, 0.55 -- segundos entre un frasco y otro; los que tarda en caer algo lanzado
Reglas.CARGA = 12 -- golpes que piden las especiales
-- por arma: nombre, hasta dónde llega, cuántos golpes puede dar y cuánto más fuerte pega cada uno
Reglas.ESPECIAL = { { nombre = "Ráfaga", alcance = 350, golpes = 21, mult = 1.2, dura = 2.2 }, { nombre = "Rayo", alcance = 262, golpes = 24, mult = 3.5, dura = 0.6 }, { nombre = "Lluvia de flechas", alcance = 230, golpes = 40, mult = 1.6, dura = 2.4 } }
Reglas.GESTOS = { "saludo", "baile", "risa", "amor", "enojo" }

export type Persona = { x: number, y: number, t: number, credito: number, golpe: number, dado: { [any]: number }, vista: number, camina: boolean, angulo: number, cabeza: number, arma: number, tiros: number, tensa: number, sentado: number, gesto: number, reto: { fin: number, suma: number, arma: number }?,
	vida: number, herida: number, sana: number, intocable: number, rodar: number, ruedo: number, cae: number?, paz: boolean, pazEn: number, rapido: number, grande: number, carga: number, cadena: number, bebe: number, mejoras: { number }, esp: { hasta: number, queda: number }? }
function Reglas.nueva(t: number): Persona
	return { x = Plano.INICIO[1], y = Plano.INICIO[2], t = t, credito = 20, golpe = -1, dado = {}, vista = 2, camina = false, angulo = 0, cabeza = 1, arma = 1, tiros = 0, tensa = 0, sentado = 0, gesto = -9,
		vida = Reglas.VIDA, herida = -99, sana = t, intocable = 0, rodar = -9, ruedo = -9, paz = false, pazEn = 0, rapido = 0, grande = 0, carga = 0, cadena = 0, bebe = -9, mejoras = { 0, 0, 0 } }
end
local function numero(v: any): boolean
	return type(v) == "number" and v == v and math.abs(v) < 1e5
end
local function entero(v: any, max: number): boolean
	return numero(v) and v % 1 == 0 and v >= 1 and v <= max
end
Reglas.entero, Reglas.numero = entero, numero
-- un paso: se acepta si llega caminando al ritmo normal (con un poco de holgura por la conexión) y cae donde se puede pisar
function Reglas.paso(p: Persona, t: number, x: any, y: any, vista: any, camina: any, angulo: any, tiros: any, tensa: any): boolean
	if not (numero(x) and numero(y) and numero(vista) and numero(angulo) and numero(tiros) and numero(tensa)) or type(camina) ~= "boolean" or p.cae then return false end
	p.credito = math.min(160, p.credito + math.max(0, t - p.t) * Reglas.VELOCIDAD * 1.25 * (if t < p.rapido + 0.5 then Reglas.CORRE else 1))
	p.t = t
	local d = math.sqrt((x - p.x) ^ 2 + (y - p.y) ^ 2)
	if d > p.credito or d > 0 and not Plano.libre(x, y) then return false end
	p.credito -= d
	if d > 6 then p.sentado = 0 end
	p.x, p.y, p.vista, p.camina, p.angulo = x, y, math.clamp(math.floor(vista), 1, 4), camina, angulo % (2 * math.pi)
	p.tiros, p.tensa = math.floor(tiros) % 256, math.clamp(tensa, 0, 1)
	return true
end
-- mejora: cuántas veces la reforzó Bruni; remate: el tercer golpe seguido pega la mitad más
function Reglas.dano(arma: number, tensa: number, mejora: number?, remate: boolean?): number
	local a = Reglas.ARMAS[arma]
	return math.round((a.dano + a.tensado * tensa * tensa) * (1 + 0.08 * (mejora or 0)) * (if remate then 1.5 else 1))
end
function Reglas.cadena(antes: number, pasaron: number): number -- golpes seguidos: se corta si pasa más de un segundo y algo
	return if pasaron < 1.3 then antes + 1 else 1
end
-- el ritmo: cuándo se acepta un golpe a esa cosa o persona. tensa -1 es un golpe de la especial, que ya se pagó
local function ritmo(p: Persona, t: number, clave: any, tensa: number): boolean
	if p.cae then return false end
	if tensa < 0 then
		local e = p.esp
		if not e or t > e.hasta or e.queda < 1 then return false end
		e.queda -= 1
		return true
	end
	local a = Reglas.ARMAS[p.arma]
	if t - p.golpe >= math.max(a.cadencia, tensa * Reglas.TENSA) * 0.75 then
		p.cadena = Reglas.cadena(p.cadena, t - p.golpe)
		p.golpe = t
		p.carga = math.min(Reglas.CARGA, p.carga + 1)
	elseif not (a.varios and t - p.golpe < 0.12 and p.dado[clave] ~= p.golpe) then return false end -- el barrido toca varios a la vez, una vez cada uno
	p.dado[clave] = p.golpe
	return true
end
local function fuerza(p: Persona, tensa: number): number
	return if tensa < 0 then -1 elseif Reglas.ARMAS[p.arma].tensado > 0 then math.clamp(tensa, 0, 1) else 0
end
local function llega(p: Persona, x: number, y: number, tensa: number): boolean
	return Lugares.lejos(x, y, p.x, p.y) <= (if tensa < 0 then Reglas.ESPECIAL[p.arma].alcance else Reglas.ARMAS[p.arma].alcance) + 24
end
-- un golpe a un blanco: ritmo del arma, distancia posible y, con el arco, que haya pasado el tiempo de tensarlo. Devuelve el daño, o nada.
function Reglas.golpe(p: Persona, t: number, i: any, tensa: any): number?
	if not entero(i, #Lugares.BLANCOS) or not numero(tensa) then return nil end
	local m = Lugares.BLANCOS[i]
	tensa = fuerza(p, tensa)
	if not llega(p, m.x, m.y, tensa) or not ritmo(p, t, i, tensa) then return nil end
	local mejora = if p.reto then 0 else p.mejoras[p.arma] -- en la prueba todos parten iguales
	local d = if tensa < 0 then math.round(Reglas.dano(p.arma, 0, mejora) * Reglas.ESPECIAL[p.arma].mult) else Reglas.dano(p.arma, tensa, mejora, p.cadena % 3 == 0)
	if p.reto and tensa >= 0 and i <= Lugares.MUNECOS and p.reto.arma == p.arma then p.reto.suma += d end
	return d
end
function Reglas.enPaz(p: Persona, t: number): boolean return p.paz and t >= p.pazEn end
-- le quita corazones a alguien; devuelve si le llegó. Rodando, recién golpeado, recién llegado o en el suelo, no
function Reglas.hiere(p: Persona, t: number, dano: number): boolean
	if p.cae or t < p.rodar or t < p.intocable then return false end
	p.vida, p.herida, p.sana, p.intocable, p.sentado = math.max(0, p.vida - dano), t, t, t + Reglas.INTOCABLE, 0
	p.credito += 12 -- el empujón
	if p.vida == 0 then p.cae, p.reto, p.esp = t + Reglas.CAIDA, nil, nil end
	return true
end
-- una persona le pega a otra: los dos en son de pelea, a distancia y a ritmo
function Reglas.pega(p: Persona, a: Persona, clave: any, t: number, tensa: any): boolean
	if p == a or not numero(tensa) or Reglas.enPaz(p, t) or Reglas.enPaz(a, t) then return false end
	tensa = fuerza(p, tensa)
	if not llega(p, a.x, a.y, tensa) or not ritmo(p, t, clave, tensa) then return false end
	p.pazEn, a.pazEn = t + Reglas.PAZ, t + Reglas.PAZ
	return Reglas.hiere(a, t, if tensa < 0 then 2 else ({ 1, 2, 1 + math.floor(tensa * 2 + 0.01) })[p.arma])
end
function Reglas.rueda(p: Persona, t: number): boolean
	if p.cae or t - p.ruedo < Reglas.RUEDA.espera * 0.9 then return false end
	p.ruedo, p.rodar, p.sentado = t, t + Reglas.RUEDA.dura + 0.05, 0
	p.credito += Reglas.VELOCIDAD * Reglas.RUEDA.corre * Reglas.RUEDA.dura * 1.2
	return true
end
function Reglas.especial(p: Persona, t: number): boolean
	if p.cae or p.reto or p.carga < Reglas.CARGA then return false end -- en la prueba del patio todos parten iguales
	local e = Reglas.ESPECIAL[p.arma]
	p.carga, p.sentado, p.esp = 0, 0, { hasta = t + e.dura, queda = e.golpes }
	return true
end
-- el paso del tiempo: la vida que vuelve y quien se levanta. Devuelve true si acaba de volver
function Reglas.vive(p: Persona, t: number): boolean
	if p.cae then
		if t < p.cae then return false end
		p.cae, p.vida, p.x, p.y, p.intocable, p.credito, p.t = nil, Reglas.VIDA, Plano.INICIO[1], Plano.INICIO[2], t + Reglas.PROTEGE, 20, t
		return true
	end
	if p.vida < Reglas.VIDA and t - p.sana >= Reglas.SANA then p.vida += 1; p.sana = t end
	return false
end
-- cuánto avanza la rotura con ese daño (0 entero, 1 trizado, 2 casi roto, 3 roto)
function Reglas.rompe(paso: number, dano: number): number
	return math.min(3, paso + (if dano >= 90 then 3 elseif dano >= 25 then 2 else 1))
end
function Reglas.atajo(p: Persona, i: any): boolean
	if not entero(i, #Lugares.ATAJOS) or p.cae then return false end
	local a = Lugares.ATAJOS[i]
	if Lugares.lejos(p.x, p.y, a.x, a.y) > Lugares.CERCA + 8 then return false end
	p.x, p.y, p.sentado = a.tx, a.ty, 0
	return true
end
function Reglas.sienta(p: Persona, i: any, ocupado: (number) -> boolean): boolean
	if not entero(i, #Lugares.ASIENTOS) or p.cae then return false end
	local a = Lugares.ASIENTOS[i]
	if ocupado(i) or Lugares.lejos(p.x, p.y, a.x, a.y) > Lugares.CERCA then return false end
	p.sentado = i
	return true
end
function Reglas.toma(p: Persona, i: any): boolean -- Bruni y el armero prestan
	if not entero(i, #Reglas.ARMAS) or p.reto then return false end
	local b, a = Lugares.BRUNI, Lugares.ARMERO
	if math.min(Lugares.lejos(p.x, p.y, b.x, b.y), Lugares.lejos(p.x, p.y, a.x, a.y)) > Lugares.CERCA + 8 then return false end
	if p.arma ~= i then p.arma, p.carga, p.esp = i, 0, nil end
	return true
end
function Reglas.medalla(arma: number, suma: number): number
	local n = 0
	for _, m in Reglas.ARMAS[arma].medallas do if suma >= m then n += 1 end end
	return n
end
return Reglas
