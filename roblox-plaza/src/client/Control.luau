--!strict
-- Cómo se maneja: teclado y mouse, control de consola, o dos palancas en el celular (izquierda camina, derecha apunta y dispara).
local UIS = game:GetService("UserInputService")
local Control = {}
Control.mueve, Control.mira, Control.dispara = Vector2.zero, nil :: Vector2?, false
Control.mouse = nil :: Vector2? -- si apunta con mouse, dónde está
Control.palancas = {} :: { [string]: { origen: Vector2, ahora: Vector2 } }
Control.alTeclear = function(_: string) end -- "usar", "rodar", "especial", "objeto", "frasco" o el número de un gesto
local RADIO = 54
Control.RADIO = RADIO
local TECLAS = { [Enum.KeyCode.One] = "1", [Enum.KeyCode.Two] = "2", [Enum.KeyCode.Three] = "3", [Enum.KeyCode.Four] = "4", [Enum.KeyCode.Five] = "5",
	[Enum.KeyCode.E] = "usar", [Enum.KeyCode.ButtonX] = "usar", [Enum.KeyCode.Space] = "rodar", [Enum.KeyCode.ButtonB] = "rodar", [Enum.KeyCode.Q] = "especial", [Enum.KeyCode.ButtonY] = "especial",
	[Enum.KeyCode.F] = "objeto", [Enum.KeyCode.ButtonL1] = "objeto", [Enum.KeyCode.R] = "frasco", [Enum.KeyCode.ButtonR1] = "frasco" }
local dedos: { [InputObject]: string } = {}
local izq, der = Vector2.zero, Vector2.zero
local gatillo, boton = false, false

local function abajo(...: Enum.KeyCode): number
	for _, k in { ... } do if UIS:IsKeyDown(k) then return 1 end end
	return 0
end
local function zona(v: Vector2): Vector2
	return if v.Magnitude < 0.22 then Vector2.zero elseif v.Magnitude > 1 then v.Unit else v
end
function Control.empieza()
	UIS.InputBegan:Connect(function(e: InputObject, usado: boolean)
		if e.UserInputType == Enum.UserInputType.Touch and not usado then
			local p = Vector2.new(e.Position.X, e.Position.Y)
			local camara = workspace.CurrentCamera
			local lado = if camara and p.X > camara.ViewportSize.X / 2 then "der" else "izq"
			if not Control.palancas[lado] then dedos[e] = lado; Control.palancas[lado] = { origen = p, ahora = p } end
		elseif e.UserInputType == Enum.UserInputType.MouseButton1 and not usado then boton = true
		elseif e.KeyCode == Enum.KeyCode.ButtonR2 then gatillo = true
		elseif not usado and TECLAS[e.KeyCode] then Control.alTeclear(TECLAS[e.KeyCode]) end
	end)
	UIS.InputChanged:Connect(function(e: InputObject)
		local lado = dedos[e]
		if lado then Control.palancas[lado].ahora = Vector2.new(e.Position.X, e.Position.Y)
		elseif e.UserInputType == Enum.UserInputType.MouseMovement then Control.mouse = Vector2.new(e.Position.X, e.Position.Y)
		elseif e.KeyCode == Enum.KeyCode.Thumbstick1 then izq = zona(Vector2.new(e.Position.X, -e.Position.Y))
		elseif e.KeyCode == Enum.KeyCode.Thumbstick2 then der = zona(Vector2.new(e.Position.X, -e.Position.Y)) end
	end)
	UIS.InputEnded:Connect(function(e: InputObject)
		local lado = dedos[e]
		if lado then dedos[e] = nil; Control.palancas[lado] = nil
		elseif e.UserInputType == Enum.UserInputType.MouseButton1 then boton = false
		elseif e.KeyCode == Enum.KeyCode.ButtonR2 then gatillo = false
		elseif e.KeyCode == Enum.KeyCode.Thumbstick1 then izq = Vector2.zero
		elseif e.KeyCode == Enum.KeyCode.Thumbstick2 then der = Vector2.zero end
	end)
	-- si la ventana pierde el foco no llega el aviso de soltar
	UIS.WindowFocusReleased:Connect(function() boton, gatillo = false, false end)
end
local function palanca(lado: string): Vector2
	local p = Control.palancas[lado]
	return if p then zona((p.ahora - p.origen) / RADIO) else Vector2.zero
end
function Control.lee()
	local k = Enum.KeyCode
	local v = Vector2.new(abajo(k.D, k.Right) - abajo(k.A, k.Left), abajo(k.S, k.Down) - abajo(k.W, k.Up))
	if UIS:GetFocusedTextBox() then v = Vector2.zero end
	if v.Magnitude > 1 then v = v.Unit end
	local ti, td = palanca("izq"), palanca("der")
	Control.mueve = if ti.Magnitude > 0 then ti elseif izq.Magnitude > 0 then izq else v
	local mira = if td.Magnitude > 0 then td else der
	Control.mira = if mira.Magnitude > 0 then mira else nil
	local tipo = UIS:GetLastInputType()
	if tipo == Enum.UserInputType.Touch or tipo == Enum.UserInputType.Gamepad1 then Control.mouse = nil end
	Control.dispara = boton or gatillo or td.Magnitude > 0
end
function Control.modo(): string
	local tipo = UIS:GetLastInputType()
	return if tipo == Enum.UserInputType.Touch then "dedo" elseif tipo == Enum.UserInputType.Gamepad1 then "control" else "teclado"
end
-- cómo se llama la tecla de usar según con qué se juega
function Control.tecla(): string
	return ({ dedo = "", control = "X  ", teclado = "E  " })[Control.modo()]
end
return Control
