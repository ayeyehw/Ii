--!strict
-- Lo de cada persona en la pantalla: vida, monedas y nivel arriba a la izquierda; los botones redondos de la derecha; y la ventana con
-- cuadrados para los personajes y para lo que da la fuente.
local GuiService = game:GetService("GuiService")
local Perfil = require(game:GetService("ReplicatedStorage").Plaza.Perfil)
local Control = require(script.Parent.Control)
local Imagenes = require(script.Parent.Imagenes)
local Panel = require(script.Parent.Panel)
local Estado = {}
local VIDRIO, CREMA, ORO = Panel.VIDRIO, Panel.CREMA, Panel.ORO
Estado.COLOR = { Color3.fromRGB(196, 186, 204), Color3.fromRGB(120, 184, 255), Color3.fromRGB(204, 136, 255), Color3.fromRGB(255, 208, 92) }
local function imagen(k: string, por: number): ImageLabel
	local t, d = Imagenes.tamano(k), Instance.new("ImageLabel")
	d.BackgroundTransparency, d.Size, d.ImageContent, d.ResampleMode = 1, UDim2.fromOffset(t.X * por, t.Y * por), Imagenes.de(k), Enum.ResamplerMode.Pixelated
	return d
end
local corazones, monedas, nivel, barra = Instance.new("ImageLabel"), Instance.new("TextLabel"), Instance.new("TextLabel"), Instance.new("Frame")
type Redondo = { b: TextButton, icono: ImageLabel, lleno: Frame, cuantos: TextLabel, tecla: TextLabel, k: string }
local redondos: { [string]: Redondo } = {}
local TECLAS = { rodar = { "Espacio", "B" }, especial = { "Q", "Y" }, objeto = { "F", "L1" }, frasco = { "R", "R1" } }
local function texto(tam: number, color: Color3): TextLabel
	local l = Instance.new("TextLabel")
	Panel.rotulo(l, tam, Enum.Font.GothamBold, color)
	l.TextWrapped = false
	return l
end
local function redondo(que: string, x: number, y: number, d: number)
	local b = Instance.new("TextButton")
	b.Name, b.Text, b.AnchorPoint, b.Position, b.Size = que, "", Vector2.new(0.5, 0.5), UDim2.new(1, x, 1, y), UDim2.fromOffset(d, d)
	b.BackgroundColor3, b.BackgroundTransparency, b.ClipsDescendants = VIDRIO, 0.25, false
	Panel.marco(b, d, 1.5)
	local lleno = Instance.new("Frame") -- cuánto falta: un aro que crece desde el centro
	lleno.AnchorPoint, lleno.Position, lleno.BackgroundColor3, lleno.BackgroundTransparency, lleno.Size = Vector2.new(0.5, 0.5), UDim2.fromScale(0.5, 0.5), ORO, 0.55, UDim2.fromScale(0, 0)
	local c = Instance.new("UICorner")
	c.CornerRadius, c.Parent, lleno.Parent = UDim.new(1, 0), lleno, b
	local icono = imagen("i_rodar", 3)
	icono.AnchorPoint, icono.Position, icono.Parent = Vector2.new(0.5, 0.5), UDim2.fromScale(0.5, 0.5), b
	local cuantos, tecla = texto(15, CREMA), texto(11, ORO)
	cuantos.Position, cuantos.Size, cuantos.Parent = UDim2.new(1, -20, 0, -4), UDim2.fromOffset(22, 18), b
	cuantos.TextStrokeColor3, cuantos.TextStrokeTransparency = VIDRIO, 0
	tecla.Position, tecla.Size, tecla.Parent = UDim2.new(0, -10, 1, -4), UDim2.new(1, 20, 0, 14), b
	b.Activated:Connect(function() Control.alTeclear(que) end)
	b.Parent = Panel.gui
	redondos[que] = { b = b, icono = icono, lleno = lleno, cuantos = cuantos, tecla = tecla, k = "i_rodar" }
end
function Estado.arma()
	local f = Instance.new("Frame")
	f.Name, f.Position, f.Size, f.BackgroundColor3, f.BackgroundTransparency = "estado", UDim2.fromOffset(14, GuiService.TopbarInset.Height + 10), UDim2.fromOffset(170, 62), VIDRIO, 0.3
	Panel.marco(f, 12, 1)
	corazones = imagen("vida5", 2)
	corazones.Position, corazones.Parent = UDim2.fromOffset(12, 9), f
	local m = imagen("i_moneda", 2)
	m.Position, m.Parent = UDim2.fromOffset(12, 34), f
	monedas = texto(16, CREMA)
	nivel = texto(13, ORO)
	monedas.Position, monedas.Size, monedas.TextXAlignment, monedas.Parent = UDim2.fromOffset(36, 34), UDim2.fromOffset(60, 18), Enum.TextXAlignment.Left, f
	nivel.Position, nivel.Size, nivel.TextXAlignment, nivel.Parent = UDim2.fromOffset(94, 31), UDim2.fromOffset(64, 16), Enum.TextXAlignment.Right, f
	local fondo = Instance.new("Frame")
	fondo.Position, fondo.Size, fondo.BackgroundColor3, fondo.BorderSizePixel, fondo.Parent = UDim2.fromOffset(98, 49), UDim2.fromOffset(60, 4), Color3.fromRGB(70, 58, 92), 0, f
	barra.Size, barra.BackgroundColor3, barra.BorderSizePixel, barra.Parent = UDim2.fromScale(0, 1), ORO, 0, fondo
	f.Parent = Panel.gui
	redondo("rodar", -54, -68, 68)
	redondo("especial", -134, -58, 60)
	redondo("objeto", -48, -150, 56)
	redondo("frasco", -48, -222, 50)
end
function Estado.vida(n: number) corazones.ImageContent = Imagenes.de("vida" .. n) end
function Estado.perfil(p: Perfil.Perfil)
	local n, lleva, pide = Perfil.nivel(p.xp)
	monedas.Text, nivel.Text, barra.Size = tostring(p.monedas), `Nivel {n}`, UDim2.fromScale(if pide > 0 then lleva / pide else 1, 1)
end
-- un botón redondo: qué dibujo lleva, cuánto está listo (0 a 1) y cuántos quedan
function Estado.redondo(que: string, k: string, listo: number, cuantos: number?)
	local r = redondos[que]
	if r.k ~= k then
		local t = Imagenes.tamano(k)
		local por = if t.X <= 10 and t.Y <= 10 then 3 elseif t.X <= 17 then 2 else 1
		r.k, r.icono.ImageContent, r.icono.Size = k, Imagenes.de(k), UDim2.fromOffset(t.X * por, t.Y * por)
	end
	local e = math.clamp(listo, 0, 1)
	r.lleno.Size = UDim2.fromScale(e, e)
	r.lleno.Visible = e < 1 or que == "especial"
	r.icono.ImageTransparency = if e < 1 or cuantos == 0 then 0.4 else 0
	r.cuantos.Text = if cuantos then tostring(cuantos) else ""
	local modo = Control.modo()
	r.tecla.Text = if modo == "dedo" then "" else TECLAS[que][if modo == "control" then 2 else 1]
end

-- la ventana ---------------------------------------------------------------------------------------------------
export type Celda = { dibujo: string, texto: string, color: Color3, tapada: boolean?, elegida: boolean? }
local ventana: Frame? = nil
function Estado.cierra()
	if ventana then ventana:Destroy(); ventana = nil; GuiService.SelectedObject = nil end
end
function Estado.abierta(): boolean return ventana ~= nil end
function Estado.abre(titulo: string, celdas: { Celda }, alElegir: ((number) -> ())?)
	Estado.cierra()
	Panel.cierra()
	Panel.calla()
	local f = Instance.new("Frame")
	local filas = math.ceil(#celdas / 5)
	f.Name, f.AnchorPoint, f.Position, f.Size = "ventana", Vector2.new(0.5, 0.5), UDim2.new(0.5, 0, 0.5, 14), UDim2.new(0, 452, math.min(0.74, 1), 0)
	f.BackgroundColor3, f.BackgroundTransparency, f.Active = VIDRIO, 0.08, true
	local tope = Instance.new("UISizeConstraint")
	tope.MaxSize, tope.Parent = Vector2.new(452, 62 + filas * 94), f
	Panel.marco(f, 16, 1.5)
	local l = texto(18, ORO)
	l.Position, l.Size, l.TextXAlignment, l.Text, l.Parent = UDim2.fromOffset(18, 12), UDim2.new(1, -80, 0, 26), Enum.TextXAlignment.Left, titulo, f
	local x = Instance.new("TextButton")
	x.Name, x.AnchorPoint, x.Position, x.Size, x.Text, x.Font, x.TextSize, x.TextColor3, x.BackgroundTransparency = "cerrar", Vector2.new(1, 0), UDim2.new(1, -6, 0, 4), UDim2.fromOffset(44, 44), "X", Enum.Font.GothamBold, 18, CREMA, 1
	x.Activated:Connect(Estado.cierra)
	x.Parent = f
	local s = Instance.new("ScrollingFrame")
	s.Position, s.Size, s.BackgroundTransparency, s.BorderSizePixel, s.ScrollBarThickness = UDim2.fromOffset(14, 48), UDim2.new(1, -20, 1, -60), 1, 0, 5
	s.CanvasSize, s.ScrollBarImageColor3 = UDim2.fromOffset(0, filas * 94), ORO
	local g = Instance.new("UIGridLayout")
	g.CellSize, g.CellPadding, g.SortOrder, g.Parent, s.Parent = UDim2.fromOffset(76, 86), UDim2.fromOffset(8, 8), Enum.SortOrder.LayoutOrder, s, f
	for i, c in celdas do
		local b = Instance.new("TextButton")
		b.LayoutOrder, b.Text, b.Font, b.TextSize, b.TextColor3, b.TextYAlignment = i, c.texto, Enum.Font.GothamMedium, 12, c.color, Enum.TextYAlignment.Bottom
		b.BackgroundColor3, b.BackgroundTransparency, b.Name = if c.elegida then Color3.fromRGB(74, 56, 104) else Color3.fromRGB(40, 31, 64), 0.1, "celda"
		local borde = Instance.new("UIStroke")
		borde.Color, borde.Thickness, borde.ApplyStrokeMode, borde.Transparency, borde.Parent = c.color, if c.elegida then 2.5 else 1.5, Enum.ApplyStrokeMode.Border, if c.tapada then 0.6 else 0, b
		local r = Instance.new("UICorner")
		r.CornerRadius, r.Parent = UDim.new(0, 10), b
		local d = imagen(c.dibujo, 2)
		d.AnchorPoint, d.Position = Vector2.new(0.5, 1), UDim2.new(0.5, 0, 1, -20)
		if c.tapada then d.ImageColor3, d.ImageTransparency = Color3.fromRGB(14, 10, 26), 0.25 end -- quien no tienes todavía: solo su silueta
		d.Parent = b
		if alElegir and not c.tapada then b.Activated:Connect(function() Estado.cierra(); alElegir(i) end) end
		b.Parent = s
	end
	f.Parent, ventana = Panel.gui, f
	if Control.modo() == "control" then GuiService.SelectedObject = x end
end
return Estado
