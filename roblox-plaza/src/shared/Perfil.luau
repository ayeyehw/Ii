--!strict
-- Lo que se guarda de cada persona: monedas, experiencia, personajes, mochila y lo que ya hizo hoy. Reglas puras; el servidor las aplica.
local Cosas = require(script.Parent.Cosas)
local Perfil = {}
Perfil.TOPE = 9 -- cuántos caben de cada cosa
Perfil.FRASCOS = 3
Perfil.DESEO, Perfil.DIEZ, Perfil.LLUVIA = 50, 450, 10 -- monedas
Perfil.MUNDO_DIA = 250 -- monedas que sueltan al día las cosas rotas, por persona
Perfil.MEDALLA = { 5, 10, 25 } -- la primera vez que ganas cada una
Perfil.MEJORA = 3 -- hasta dónde refuerza Bruni con monedas; más arriba pide cristales del calabozo
function Perfil.cuesta(k: number): number return 10 * (k + 1) + 6 * k * k end
Perfil.BARRA = 15 -- si gana tu gallina
Perfil.PARTE = { 2, 5, 16 } -- personajes con que se empieza
Perfil.RAREZAS = { "Común", "Raro", "Épico", "Legendario" }
Perfil.AZAR = { 0.744, 0.2, 0.05, 0.006 } -- la fuente siempre da un personaje; esto se muestra antes de pedir
Perfil.DEVUELVE = { 5, 10, 25, 50 } -- si ya lo tenías
Perfil.SEGURO, Perfil.SEGURO4 = 40, 180 -- deseos sin épico, o sin legendario, y el siguiente lo es
-- lo que cabe en la mochila. lanza: se apunta; r y dano: qué tan ancho y cuántos corazones
export type Objeto = { nombre: string, dice: string, lanza: boolean?, r: number?, dano: number? }
Perfil.OBJETOS = {
	corazon = { nombre = "Corazón", dice = "Cura toda tu vida." },
	estrella = { nombre = "Estrella", dice = "Corres más rápido un rato." },
	hongo = { nombre = "Hongo", dice = "Te hace enorme un rato." },
	rosa = { nombre = "Rosa", dice = "Para quien tengas al lado: le cura la vida." },
	huevo = { nombre = "Huevo", dice = "Algo se mueve adentro." },
	bomba = { nombre = "Bomba", dice = "Apunta y suelta.", lanza = true, r = 26, dano = 2 },
	fuego = { nombre = "Bola de fuego", dice = "Apunta y suelta.", lanza = true, r = 18, dano = 1 },
	diamante = { nombre = "Diamante", dice = "Se cambia por 25 monedas." },
} :: { [string]: Objeto }
Perfil.ORDEN = { "corazon", "estrella", "hongo", "rosa", "huevo", "bomba", "fuego", "diamante" }
Perfil.SUELO = { "moneda", "moneda", "moneda", "moneda", "moneda", "bomba", "fuego", "corazon", "huevo", "estrella", "hongo", "rosa" } -- lo que aparece solo en el piso

export type Hoy = { d: string, mundo: number, bancas: { boolean }, banca: boolean, hallado: boolean, rosas: { string } }
export type Perfil = { v: number, monedas: number, xp: number, propios: { number }, cara: number, inv: { [string]: number }, frascos: number, sin3: number, sin4: number, patio: { number }, medallas: { number }, mejoras: { number }, rosas: number, corona: string, hoy: Hoy }
local function hoyNuevo(d: string): Hoy
	return { d = d, mundo = 0, bancas = { false, false, false, false }, banca = false, hallado = false, rosas = {} }
end
function Perfil.nuevo(): Perfil
	return { v = 1, monedas = 60, xp = 0, propios = table.clone(Perfil.PARTE), cara = Perfil.PARTE[1], inv = {}, frascos = Perfil.FRASCOS, sin3 = 0, sin4 = 0, patio = { 0, 0, 0 }, medallas = { 0, 0, 0 }, mejoras = { 0, 0, 0 }, rosas = 0, corona = "", hoy = hoyNuevo("") }
end
local function entero(v: any, hasta: number): number
	return if type(v) == "number" and v == v then math.clamp(math.floor(v), 0, hasta) else 0
end
-- lo guardado puede venir de una versión vieja o dañado: se toma solo lo que calza
function Perfil.limpia(g: any): Perfil
	local p = Perfil.nuevo()
	if type(g) ~= "table" then return p end
	p.monedas, p.xp, p.rosas = entero(g.monedas, 999999), entero(g.xp, 1e7), entero(g.rosas, 99999)
	p.sin3, p.sin4, p.frascos = entero(g.sin3, 999), entero(g.sin4, 999), entero(g.frascos, Perfil.FRASCOS)
	for _, n in if type(g.propios) == "table" then g.propios else {} do
		local c = entero(n, #Cosas.rareza)
		if c > 0 and not table.find(p.propios, c) then table.insert(p.propios, c) end
	end
	if table.find(p.propios, g.cara) then p.cara = g.cara end
	for k in Perfil.OBJETOS do local n = entero(if type(g.inv) == "table" then g.inv[k] else 0, Perfil.TOPE); if n > 0 then p.inv[k] = n end end
	for i = 1, 3 do
		p.patio[i] = entero(if type(g.patio) == "table" then g.patio[i] else 0, 99999)
		p.mejoras[i] = entero(if type(g.mejoras) == "table" then g.mejoras[i] else 0, Perfil.MEJORA)
		p.medallas[i] = entero(if type(g.medallas) == "table" then g.medallas[i] else 0, 3)
	end
	p.corona = if type(g.corona) == "string" then g.corona else ""
	local h = g.hoy
	if type(h) == "table" and type(h.d) == "string" then
		p.hoy = hoyNuevo(h.d)
		p.hoy.mundo, p.hoy.banca, p.hoy.hallado = entero(h.mundo, Perfil.MUNDO_DIA), h.banca == true, h.hallado == true
		for i = 1, 4 do p.hoy.bancas[i] = type(h.bancas) == "table" and h.bancas[i] == true end
		for _, r in if type(h.rosas) == "table" then h.rosas else {} do if type(r) == "string" then table.insert(p.hoy.rosas, r) end end
	end
	return p
end
function Perfil.dia(p: Perfil, d: string) if p.hoy.d ~= d then p.hoy = hoyNuevo(d) end end
function Perfil.gana(p: Perfil, n: number) p.monedas = math.min(999999, p.monedas + n) end
function Perfil.paga(p: Perfil, n: number): boolean
	if p.monedas < n then return false end
	p.monedas -= n
	return true
end
function Perfil.guarda(p: Perfil, k: string): boolean
	if not Perfil.OBJETOS[k] or (p.inv[k] or 0) >= Perfil.TOPE then return false end
	p.inv[k] = (p.inv[k] or 0) + 1
	return true
end
function Perfil.saca(p: Perfil, k: string): boolean
	local n = p.inv[k] or 0
	if n < 1 then return false end
	p.inv[k] = if n > 1 then n - 1 else nil :: any
	return true
end
-- experiencia total → nivel, cuánto lleva y cuánto pide el siguiente
function Perfil.nivel(xp: number): (number, number, number)
	local n = 1
	while n < 50 do
		local pide = math.round(15 * n ^ 1.3)
		if xp < pide then return n, xp, pide end
		xp -= pide
		n += 1
	end
	return n, 0, 0
end
-- un deseo a la fuente: siempre sale alguien. azar() da un número de 0 a 1
export type Salio = { c: number, rareza: number, repetido: boolean, vuelven: number }
function Perfil.deseo(p: Perfil, azar: () -> number, minimo: number): Salio
	p.sin3 += 1
	p.sin4 += 1
	local r, rareza, suma = azar(), 1, 0
	for i = 4, 2, -1 do suma += Perfil.AZAR[i]; if r < suma then rareza = i; break end end
	rareza = math.max(rareza, minimo)
	if p.sin3 >= Perfil.SEGURO then rareza = math.max(rareza, 3) end
	if p.sin4 >= Perfil.SEGURO4 then rareza = 4 end
	if rareza >= 3 then p.sin3 = 0 end
	if rareza == 4 then p.sin4 = 0 end
	local entre = {}
	for i, q in Cosas.rareza do if q == rareza then table.insert(entre, i) end end
	local c = entre[math.min(#entre, math.floor(azar() * #entre) + 1)]
	local ya = table.find(p.propios, c) ~= nil
	if ya then Perfil.gana(p, Perfil.DEVUELVE[rareza]) else table.insert(p.propios, c) end
	return { c = c, rareza = rareza, repetido = ya, vuelven = if ya then Perfil.DEVUELVE[rareza] else 0 }
end
-- termina una prueba del patio: monedas por cada medalla nueva
function Perfil.prueba(p: Perfil, arma: number, suma: number, medalla: number): number
	p.patio[arma] = math.max(p.patio[arma], suma)
	local paga = 0
	for i = p.medallas[arma] + 1, medalla do paga += Perfil.MEDALLA[i]; p.xp += 15 end
	p.medallas[arma] = math.max(p.medallas[arma], medalla)
	Perfil.gana(p, paga)
	return paga
end
return Perfil
