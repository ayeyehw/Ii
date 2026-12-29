--!strict
-- Lo que se ve encima del mundo: las palancas del celular, los números de daño, el botón de usar, las tarjetas y elecciones, los nombres
-- y el panel de la prueba (hora, personaje y balas).
local Players = game:GetService("Players")
local GuiService = game:GetService("GuiService")
local TextService = game:GetService("TextService")
local Control = require(script.Parent.Control)
local Imagenes = require(script.Parent.Imagenes)
local Plano3D = require(script.Parent.Plano3D)
local Panel = {}
local ORO, VIDRIO, CREMA = Color3.fromRGB(226, 189, 116), Color3.fromRGB(24, 18, 42), Color3.fromRGB(250, 240, 218)
local gui = Instance.new("ScreenGui")
Panel.ORO, Panel.VIDRIO, Panel.CREMA, Panel.gui = ORO, VIDRIO, CREMA, gui
local anillos: { [string]: { base: Frame, bola: Frame } } = {}
local cuenta: TextLabel
local numeros: { { g: BillboardGui, t: TextLabel, p: Part, nace: number, base: Vector3 } } = {}

local function marco(de: GuiObject, radio: number, grosor: number)
	local c = Instance.new("UICorner")
	c.CornerRadius = UDim.new(0, radio)
	c.Parent = de
	local s = Instance.new("UIStroke")
	s.Color, s.Thickness, s.Transparency, s.ApplyStrokeMode = ORO, grosor, 0.25, Enum.ApplyStrokeMode.Border
	s.Parent = de
end
Panel.marco = marco
local function circulo(d: number, transparente: number): Frame
	local f = Instance.new("Frame")
	f.AnchorPoint, f.Size, f.BackgroundColor3, f.BackgroundTransparency, f.Visible = Vector2.new(0.5, 0.5), UDim2.fromOffset(d, d), VIDRIO, transparente, false
	marco(f, d, 1.5)
	f.Parent = gui
	return f
end
-- botones: cada uno muestra un texto y al tocarlo pasa al siguiente
Panel.abajo = function() end
function Panel.arma(botones: { { textos: { string }, ancho: number?, prueba: boolean?, alCambiar: (number) -> () } })
	gui.Name, gui.ResetOnSpawn, gui.IgnoreGuiInset, gui.DisplayOrder = "Plaza", false, true, 5
	for _, lado in { "izq", "der" } do anillos[lado] = { base = circulo(Control.RADIO * 2, 0.6), bola = circulo(46, 0.25) } end
	local alto = GuiService.TopbarInset.Height + 10
	local function filaDe(y: number): Frame
		local fila, orden = Instance.new("Frame"), Instance.new("UIListLayout")
		fila.BackgroundTransparency, fila.AnchorPoint = 1, Vector2.new(1, 0)
		fila.Position, fila.Size = UDim2.new(1, -14, 0, y), UDim2.fromOffset(560, 40)
		orden.FillDirection, orden.HorizontalAlignment, orden.Padding, orden.SortOrder = Enum.FillDirection.Horizontal, Enum.HorizontalAlignment.Right, UDim.new(0, 8), Enum.SortOrder.LayoutOrder
		orden.Parent, fila.Parent = fila, gui
		return fila
	end
	local arriba, prueba = filaDe(alto), filaDe(alto + 48)
	prueba.Visible = false
	local function caja(clase: string, orden: number, ancho: number, fila: Frame): any
		local b = Instance.new(clase :: any) :: any
		b.LayoutOrder, b.Size, b.BackgroundColor3, b.BackgroundTransparency, b.TextColor3 = orden, UDim2.fromOffset(ancho, 40), VIDRIO, 0.3, CREMA
		b.Font, b.TextSize = Enum.Font.GothamMedium, 15
		marco(b, 10, 1)
		b.Parent = fila
		return b
	end
	for i, q in botones do
		local b, n = caja("TextButton", i, q.ancho or 92, if q.prueba then prueba else arriba), 1
		b.Text, b.AutoButtonColor = q.textos[1], true
		b.Activated:Connect(function()
			n = n % #q.textos + 1
			b.Text = q.textos[n]
			q.alCambiar(n)
		end)
	end
	local mas = caja("TextButton", 90, 44, arriba) -- lo que solo sirve para probar queda escondido aquí
	mas.Text = "..."
	mas.Activated:Connect(function() prueba.Visible = not prueba.Visible end)
	cuenta = caja("TextLabel", 91, 74, prueba)
	Panel.abajo()
	gui.Parent = Players.LocalPlayer:WaitForChild("PlayerGui")
end
function Panel.dano(x: Vector3, n: number, t: number, remate: boolean?)
	local p = Plano3D.pieza(Vector3.one * 0.1)
	p.Transparency, p.Position, p.Name = 1, x, "numero"
	local g = Instance.new("BillboardGui")
	g.Size, g.LightInfluence, g.AlwaysOnTop = UDim2.fromOffset(80, 40), 0, true
	local l = Instance.new("TextLabel")
	l.Size, l.BackgroundTransparency, l.Text, l.Font, l.TextSize = UDim2.fromScale(1, 1), 1, tostring(n), Enum.Font.Arcade, if remate then 36 else 26
	l.TextColor3, l.TextStrokeColor3, l.TextStrokeTransparency = if remate then Color3.fromRGB(255, 176, 74) else Color3.fromRGB(255, 240, 190), Color3.fromRGB(58, 20, 48), 0
	l.Parent, g.Parent = g, p
	table.insert(numeros, { g = g, t = l, p = p, nace = t, base = x })
end

-- abajo al centro: el botón de usar, las opciones para elegir y la tarjeta con lo que dice un lugar. Arriba: un aviso corto.
local TITULO, TEXTO = Enum.Font.GothamBold, Enum.Font.GothamMedium
Panel.rotulo = nil :: any
local usar = Instance.new("TextButton")
local tarjeta, tarjetaTitulo, tarjetaCuerpo = Instance.new("Frame"), Instance.new("TextLabel"), Instance.new("TextLabel")
local aviso = Instance.new("TextLabel")
local fila2 = Instance.new("Frame")
local avisoHasta, tarjetaHasta = 0, 0
local alUsar: () -> () = function() end
Panel.eligiendo = false
local function rotulo(l: any, tam: number, fuente: Enum.Font, color: Color3)
	l.BackgroundTransparency, l.Font, l.TextSize, l.TextColor3, l.TextWrapped = 1, fuente, tam, color, true
end
Panel.rotulo = rotulo
function Panel.abajo()
	usar.AnchorPoint, usar.Position, usar.Size = Vector2.new(0.5, 1), UDim2.new(0.5, 0, 1, -26), UDim2.fromOffset(170, 52)
	usar.BackgroundColor3, usar.BackgroundTransparency, usar.TextColor3, usar.Font, usar.TextSize, usar.Visible, usar.Name = VIDRIO, 0.2, CREMA, TITULO, 18, false, "usar"
	marco(usar, 14, 1.5)
	usar.Activated:Connect(function() alUsar() end)
	usar.Parent = gui
	tarjeta.AnchorPoint, tarjeta.Position, tarjeta.Size, tarjeta.BackgroundColor3, tarjeta.BackgroundTransparency, tarjeta.Visible, tarjeta.Name = Vector2.new(0.5, 1), UDim2.new(0.5, 0, 1, -92), UDim2.fromOffset(330, 96), VIDRIO, 0.18, false, "tarjeta"
	marco(tarjeta, 14, 1.5)
	rotulo(tarjetaTitulo, 17, TITULO, ORO)
	rotulo(tarjetaCuerpo, 15, TEXTO, CREMA)
	tarjetaTitulo.Position, tarjetaTitulo.Size = UDim2.fromOffset(16, 10), UDim2.new(1, -32, 0, 20)
	tarjetaCuerpo.Position, tarjetaCuerpo.Size, tarjetaCuerpo.TextYAlignment = UDim2.fromOffset(16, 34), UDim2.new(1, -32, 1, -44), Enum.TextYAlignment.Top
	tarjetaTitulo.Parent, tarjetaCuerpo.Parent, tarjeta.Parent = tarjeta, tarjeta, gui
	aviso.AnchorPoint, aviso.Position, aviso.Size, aviso.Visible, aviso.Name = Vector2.new(0.5, 0), UDim2.new(0.5, 0, 0, GuiService.TopbarInset.Height + 62), UDim2.fromOffset(320, 38), false, "aviso"
	rotulo(aviso, 17, TITULO, CREMA)
	aviso.BackgroundColor3, aviso.BackgroundTransparency = VIDRIO, 0.25
	marco(aviso, 12, 1)
	aviso.Parent = gui
	fila2.AnchorPoint, fila2.Position, fila2.Size, fila2.BackgroundTransparency, fila2.Name = Vector2.new(0.5, 1), UDim2.new(0.5, 0, 1, -26), UDim2.fromOffset(560, 92), 1, "opciones"
	local o = Instance.new("UIListLayout")
	o.FillDirection, o.HorizontalAlignment, o.VerticalAlignment, o.Padding = Enum.FillDirection.Horizontal, Enum.HorizontalAlignment.Center, Enum.VerticalAlignment.Bottom, UDim.new(0, 10)
	o.Parent, fila2.Parent = fila2, gui
end
-- el botón de usar: sin texto se esconde
function Panel.usa(texto: string?, f: (() -> ())?)
	local v = texto ~= nil and not Panel.eligiendo
	if usar.Visible ~= v then usar.Visible = v end
	if texto then
		local s = Control.tecla() .. texto
		if usar.Text ~= s then usar.Text = s end
	end
	alUsar = f or function() end
end
function Panel.cuenta(titulo: string, cuerpo: string, t: number)
	tarjetaTitulo.Text, tarjetaCuerpo.Text = titulo, cuerpo
	local alto = TextService:GetTextSize(cuerpo, 15, TEXTO, Vector2.new(298, 1000)).Y
	tarjeta.Size, tarjeta.Visible, tarjetaHasta = UDim2.fromOffset(330, alto + 52), true, t + 3 + #cuerpo / 22
end
function Panel.calla() tarjeta.Visible = false end
function Panel.avisa(texto: string, t: number, dura: number)
	aviso.Text, aviso.Visible, avisoHasta = texto, true, t + dura
end
function Panel.cierra()
	if not Panel.eligiendo then return end
	Panel.eligiendo = false
	for _, h in fila2:GetChildren() do if h:IsA("TextButton") then h:Destroy() end end
	GuiService.SelectedObject = nil
end
-- botones grandes con dibujo y nombre; se cierran al elegir o al alejarse
export type Opcion = { texto: string, dibujo: string?, elegida: boolean? }
function Panel.elige(opciones: { Opcion }, alElegir: (number) -> ())
	Panel.cierra()
	Panel.eligiendo = true
	usar.Visible = false
	for i, q in opciones do
		local b = Instance.new("TextButton")
		b.Size, b.BackgroundColor3, b.BackgroundTransparency, b.Text, b.LayoutOrder = UDim2.fromOffset(if #opciones > 5 then 76 else 104, 84), VIDRIO, if q.elegida then 0 else 0.2, q.texto, i
		b.TextColor3, b.Font, b.TextSize, b.TextYAlignment, b.TextWrapped = if q.elegida then ORO else CREMA, TITULO, 14, if q.dibujo then Enum.TextYAlignment.Bottom else Enum.TextYAlignment.Center, true
		marco(b, 14, if q.elegida then 2.5 else 1.5)
		local aire = Instance.new("UIPadding")
		aire.PaddingBottom, aire.Parent = UDim.new(0, 9), b
		if q.dibujo then
			local t = Imagenes.tamano(q.dibujo)
			local por = math.max(1, math.floor(math.min(66 / t.X, 46 / t.Y))) -- siempre un número entero de veces: el pixel no se deforma
			local d = Instance.new("ImageLabel")
			d.BackgroundTransparency, d.AnchorPoint, d.Position, d.Size = 1, Vector2.new(0.5, 0.5), UDim2.new(0.5, 0, 0, 32), UDim2.fromOffset(t.X * por, t.Y * por)
			d.ImageContent, d.ResampleMode = Imagenes.de(q.dibujo), Enum.ResamplerMode.Pixelated
			d.Parent = b
		end
		b.Activated:Connect(function() Panel.cierra(); Panel.calla(); alElegir(i) end)
		b.Parent = fila2
		if i == 1 and game:GetService("UserInputService"):GetLastInputType() == Enum.UserInputType.Gamepad1 then GuiService.SelectedObject = b end
	end
end
-- el nombre sobre la cabeza y, encima, lo que dice en el chat (Roblox ya lo filtró)
function Panel.nombre(parte: Part, nombre: string)
	local g = Instance.new("BillboardGui")
	g.Name, g.Size, g.StudsOffsetWorldSpace, g.LightInfluence, g.AlwaysOnTop = "nombre", UDim2.fromOffset(150, 20), Plano3D.ARRIBA * 1.5, 0, true
	local l = Instance.new("TextLabel")
	l.Size, l.Text = UDim2.fromScale(1, 1), nombre
	rotulo(l, 14, TITULO, CREMA)
	l.TextStrokeColor3, l.TextStrokeTransparency = VIDRIO, 0.3
	l.Parent, g.Parent = g, parte
end
local dichos: { { g: BillboardGui, hasta: number } } = {}
function Panel.dice(parte: Part, texto: string, t: number)
	for i = #dichos, 1, -1 do if dichos[i].g.Parent == parte then dichos[i].g:Destroy(); table.remove(dichos, i) end end
	local tam = TextService:GetTextSize(texto, 15, TEXTO, Vector2.new(200, 120))
	local g = Instance.new("BillboardGui")
	g.Name, g.Size, g.LightInfluence, g.AlwaysOnTop = "dicho", UDim2.fromOffset(tam.X + 22, math.min(120, tam.Y) + 14), 0, true
	g.StudsOffsetWorldSpace, g.SizeOffset = Plano3D.ARRIBA * 2.1, Vector2.new(0, 0.5)
	local l = Instance.new("TextLabel")
	l.Size, l.Text = UDim2.fromScale(1, 1), texto
	rotulo(l, 15, TEXTO, CREMA)
	l.BackgroundColor3, l.BackgroundTransparency = VIDRIO, 0.15
	marco(l, 10, 1)
	l.Parent, g.Parent = g, parte
	table.insert(dichos, { g = g, hasta = t + 4 + #texto * 0.06 })
end
local suma, cuadros, peor = 0, 0, 0
function Panel.pasa(dt: number, t: number)
	for lado, a in anillos do
		local p = Control.palancas[lado]
		a.base.Visible, a.bola.Visible = p ~= nil, p ~= nil
		if p then
			local d = p.ahora - p.origen
			if d.Magnitude > Control.RADIO then d = d.Unit * Control.RADIO end
			local o = p.origen + GuiService:GetGuiInset()
			a.base.Position, a.bola.Position = UDim2.fromOffset(o.X, o.Y), UDim2.fromOffset(o.X + d.X, o.Y + d.Y)
		end
	end
	for i = #numeros, 1, -1 do
		local q = numeros[i]
		local e = (t - q.nace) / 0.7
		if e >= 1 then q.p:Destroy(); table.remove(numeros, i)
		else
			q.p.Position = q.base + Plano3D.ARRIBA * (1 - (1 - math.min(1, e * 2)) ^ 2) * 1.4
			q.t.TextTransparency = math.max(0, e * 3 - 2)
			q.t.TextStrokeTransparency = q.t.TextTransparency
		end
	end
	local alto = if Panel.eligiendo then -122 else -92 -- la tarjeta sube para no tapar lo que se elige
	if tarjeta.Position.Y.Offset ~= alto then tarjeta.Position = UDim2.new(0.5, 0, 1, alto) end
	if aviso.Visible and t > avisoHasta then aviso.Visible = false end
	if tarjeta.Visible and t > tarjetaHasta then tarjeta.Visible = false end
	for i = #dichos, 1, -1 do if t > dichos[i].hasta then dichos[i].g:Destroy(); table.remove(dichos, i) end end
	suma += dt
	cuadros += 1
	peor = math.max(peor, dt)
	if suma >= 1 then -- cuadros por segundo y, después de la raya, el peor momento de ese segundo
		cuenta.Text = `{math.round(cuadros / suma)} / {math.round(1 / peor)}`
		suma, cuadros, peor = 0, 0, 0
	end
end
return Panel
