--!strict
-- Una persona en la Plaza: su cuerpo, su sombra, el arma en la mano y, de noche, la luz del núcleo.
local Plaza = game:GetService("ReplicatedStorage").Plaza
local Cosas = require(Plaza.Cosas)
local Imagenes = require(script.Parent.Imagenes)
local Plano3D = require(script.Parent.Plano3D)
local Persona = {}
Persona.__index = Persona
local T = Cosas.persona
type Datos = { x: number, y: number, vista: number, camina: boolean, angulo: number, cabeza: number, anda: number, retrocede: number, cuerpo: Plano3D.Lamina, sombra: Plano3D.Lamina, arma: Plano3D.Lamina, luz: PointLight, armaAl: boolean?, cuadro: string, fase: number }
export type Persona = typeof(setmetatable({} :: Datos, Persona))

function Persona.nueva(x: number, y: number): Persona
	local cuerpo = Plano3D.parado(Imagenes.de("p1q0"), T.w, T.h)
	local sombra = Plano3D.acostado(Imagenes.de("sombra"), 16, 7, 40)
	local arma = Plano3D.parado(Imagenes.de("arma"), 15, 9)
	cuerpo.parte.Name, sombra.parte.Name, arma.parte.Name = "persona", "sombra", "arma"
	Plano3D.brilla(cuerpo, Imagenes.de("blanco"))
	local luz = Instance.new("PointLight")
	luz.Color, luz.Range, luz.Shadows, luz.Brightness = Color3.fromRGB(127, 230, 255), 8, false, 0
	luz.Parent = arma.parte
	return setmetatable({ x = x, y = y, vista = 2, camina = false, angulo = 0, cabeza = 1, anda = 0, retrocede = 0, cuerpo = cuerpo, sombra = sombra, arma = arma, luz = luz, fase = x % 3, cuadro = "" } :: Datos, Persona)
end
-- la gente se dibuja de lado: 2 mira a la derecha y 4 es su espejo
function Persona.vistaDe(a: number): number
	return if math.cos(a) < 0 then 4 else 2
end
function Persona.mano(p: Persona): (number, number, number) -- la boca del arma: x, y del pie y alto
	return p.x + math.cos(p.angulo) * 15, p.y + math.sin(p.angulo) * 9 * 0.6, 5 - math.sin(p.angulo) * 7
end
function Persona.dibuja(p: Persona, t: number, dt: number, luces: number)
	local f, paso = 0, "q"
	if p.camina then
		p.anda += dt * 10
		f, paso = math.floor(p.anda) % 4, "c"
	else
		p.anda = 0
		f = math.floor((t + p.fase) * 8) % 8
	end
	p.retrocede = math.max(0, p.retrocede - dt * 22)
	local clave = `p{p.cabeza}{paso}{f}`
	if p.cuadro ~= clave .. p.vista then
		p.cuadro = clave .. p.vista
		p.cuerpo.dibujo.ColorMapContent = Imagenes.de(clave, p.vista == 4)
	end
	p.cuerpo.parte.CFrame = Plano3D.marco(p.cuerpo, p.x, p.y, T.ox, T.oy)
	p.sombra.parte.CFrame = Plano3D.marcoPiso(p.sombra, p.x, p.y, 0.06)
	-- el arma gira en 24 pasos; mirando hacia arriba queda detrás del cuerpo
	local a = math.round(p.angulo / math.rad(15)) * math.rad(15)
	local alReves = math.cos(a) < -0.01
	if p.armaAl ~= alReves then p.armaAl = alReves; p.arma.dibujo.ColorMapContent = Imagenes.de("arma", alReves) end
	local r = 8 - p.retrocede
	p.arma.parte.CFrame = Plano3D.marco(p.arma, p.x + math.cos(a) * r, p.y, 7.5, 4.5, 4 - math.sin(a) * r * 0.7 + (if p.camina and f % 2 == 1 then 1 else 0), p.y + (if math.sin(a) < -0.5 then -1.5 else 1.5), -a + (if alReves then math.pi else 0))
	p.luz.Brightness = luces * 1.6
	p.cuerpo.dibujo.EmissiveStrength = luces * 0.3 -- de noche se distingue siempre a la gente
end
function Persona.quita(p: Persona)
	p.cuerpo.parte:Destroy()
	p.sombra.parte:Destroy()
	p.arma.parte:Destroy()
end
return Persona
