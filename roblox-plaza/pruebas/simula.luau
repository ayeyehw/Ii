-- lune run pruebas/simula <API-Dump.json> <carpeta de salida>
-- Corre el juego de verdad (cliente y servidor) sobre un Roblox de mentira que revisa cada propiedad contra la lista oficial, y guarda
-- lo que se vería en varios momentos. pruebas/foto.mjs lo dibuja. No reemplaza probar en Studio.
local fs, luau, serde, rbx, process = require("@lune/fs"), require("@lune/luau"), require("@lune/serde"), require("@lune/roblox"), require("@lune/process")
local API, SALE = process.args[1], process.args[2]
local clases = {}
for _, c in serde.decode("json", fs.readFile(API)).Classes do
	local m = {}
	for _, x in c.Members do m[x.Name] = x end
	clases[c.Name] = { padre = c.Superclass, m = m }
end
local function miembro(clase, k) while clases[clase] do local x = clases[clase].m[k]; if x then return x end; clase = clases[clase].padre end return nil end
local function esClase(clase, k) while clases[clase] do if clase == k then return true end; clase = clases[clase].padre end return false end
local Enumera = setmetatable({}, { __index = function(todosE, e) local lista = setmetatable({}, { __index = function(t, k) local v = setmetatable({ Name = k, Value = if e == "RenderPriority" then 200 else 0 }, { __tostring = function() return k end }); rawset(t, k, v); return v end }); rawset(todosE, e, lista); return lista end })
local reloj, jugador = 100, nil
local function senal() local s = { f = {} }; function s:Connect(f) table.insert(s.f, f); return { Disconnect = function() end } end; function s:lanza(...) for _, f in s.f do f(...) end end; return s end
local metodos, todos = {}, {}
local I = {}
local function crea(clase, nombre)
	assert(clases[clase], "no existe la clase " .. clase)
	local o = { _c = clase, _p = { Name = nombre or clase }, _h = {}, _s = {} }
	local r = setmetatable(o, I); table.insert(todos, r); return r
end
I.__index = function(o, k)
	local p = rawget(o, "_p"); if p[k] ~= nil then return p[k] end
	if metodos[k] then return metodos[k] end
	local m = miembro(o._c, k)
	if m and m.MemberType == "Event" then o._s[k] = o._s[k] or senal(); return o._s[k] end
	for _, h in o._h do if h._p.Name == k then return h end end
	if m and m.MemberType == "Property" then
		if k == "Size" and o._c == "Part" then return rbx.Vector3.new(4, 1, 2) end
		return nil
	end
	error(`{o._c} no tiene "{k}"`, 2)
end
I.__newindex = function(o, k, v)
	local m = miembro(o._c, k)
	if not m or m.MemberType ~= "Property" then error(`{o._c}: la propiedad "{k}" no existe`, 2) end
	local s = m.Security; if type(s) == "table" and s.Write ~= "None" then error(`{o._c}.{k} no se puede cambiar desde un juego`, 2) end
	if m.Tags and table.find(m.Tags, "ReadOnly") then error(`{o._c}.{k} es solo de lectura`, 2) end
	if type(v) == "number" then assert(v == v, `{o._c}.{k} recibió un número imposible`) end
	if k == "Parent" then
		local a = o._p.Parent; if a then local i = table.find(a._h, o); if i then table.remove(a._h, i) end end
		if v then table.insert(v._h, o) end
	elseif k == "Position" and esClase(o._c, "BasePart") then o._p.CFrame = rbx.CFrame.new(v.X, v.Y, v.Z) end
	o._p[k] = v
end
function metodos:FindFirstChild(n) for _, h in self._h do if h._p.Name == n then return h end end return nil end
function metodos:WaitForChild(n) return assert(metodos.FindFirstChild(self, n), `falta {n} en {self._p.Name}`) end
function metodos:Destroy() self.Parent = nil; self._p.muerta = true; for _, h in table.clone(self._h) do metodos.Destroy(h) end end
local servicios = {}
local juego = { GetService = function(_, n) if not servicios[n] then assert(clases[n], n); servicios[n] = crea(n) end return servicios[n] end }
juego.JobId = "prueba"; juego.BindToClose = function(_, f) juego.alCerrar = f end
local S = function(n) return juego:GetService(n) end
local mundo = crea("Workspace"); servicios.Workspace = mundo
local cam = crea("Camera"); rawget(mundo, "_p").CurrentCamera = cam
rawget(cam, "_p").ViewportSize = rbx.Vector2.new(1280, 720)
function metodos:BulkMoveTo(p, c) assert(#p == #c); for i, x in p do assert(not x._p.muerta); x.CFrame = c[i] end end
function metodos:ScreenPointToRay(x, y) -- cámara que mira sin girar hacia los lados
	local v = cam._p.ViewportSize; local h = math.tan(math.rad(cam._p.FieldOfView / 2)); local q = cam._p.CFrame
	local d = q.LookVector + q.RightVector * ((x / v.X * 2 - 1) * h * v.X / v.Y) + q.UpVector * ((1 - (y + 36) / v.Y * 2) * h)
	return { Origin = q.Position, Direction = d.Unit }
end
local fotos = {}
function metodos:CreateEditableImage(o) assert(o.Size.X <= 1024 and o.Size.Y <= 1024); local e = { _img = true, w = o.Size.X, h = o.Size.Y }; table.insert(fotos, e); e.id = #fotos
	function e:WritePixelsBuffer(p, s, b) assert(buffer.len(b) == s.X * s.Y * 4); e.b = b end; return e end
function metodos:Base64Decode(b) return buffer.fromstring(serde.decompress("zstd", "") and "" or "") end
-- base 64 a mano: lune no la trae
local B64 = {}; for i = 1, 64 do B64[string.byte("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/", i)] = i - 1 end
function metodos:Base64Decode(b)
	local s = buffer.tostring(b); local n = #s // 4 * 3; local r = buffer.create(n); local j = 0
	for i = 1, #s, 4 do local a, q, c, d = string.byte(s, i, i + 3); local v = B64[a] * 262144 + B64[q] * 4096 + (B64[c] or 0) * 64 + (B64[d] or 0)
		buffer.writeu8(r, j, v // 65536); buffer.writeu8(r, j + 1, v // 256 % 256); buffer.writeu8(r, j + 2, v % 256); j += 3 end
	n -= (if string.sub(s, -2) == "==" then 2 elseif string.sub(s, -1) == "=" then 1 else 0)
	local f = buffer.create(n); buffer.copy(f, 0, r, 0, n); return f
end
function metodos:DecompressBuffer(b) return buffer.fromstring(serde.decompress("zstd", buffer.tostring(b))) end
-- la nube de Roblox: guarda copias, y solo acepta lo que de verdad se puede guardar
local nube, nubeCaida = {}, false
local function copia(v) if type(v) ~= "table" then return v end; local c, n = {}, 0; for k, x in v do n += 1; c[k] = copia(x) end; assert(#v == 0 or #v == n, "lista con huecos o mezclada"); return c end
function metodos:GetDataStore() return { UpdateAsync = function(_, k, f) if nubeCaida then error("sin conexión") end; local v = f(copia(nube[k])); if v ~= nil then nube[k] = copia(v) end; return v end } end
function metodos:IsStudio() return false end
local tareas = {}
local tarea = { spawn = function(f, ...) coroutine.wrap(f)(...) end, delay = function(s, f) table.insert(tareas, { reloj + s, f }) end, wait = function(s) reloj += 0; return s end }
local teclas = {}
function metodos:IsKeyDown(k) return teclas[k.Name] == true end
function metodos:GetFocusedTextBox() return nil end
local ultima = "Keyboard"
function metodos:GetLastInputType() return Enumera.UserInputType[ultima] end
function metodos:SetCoreGuiEnabled() end
function metodos:GetGuiInset() return rbx.Vector2.new(0, 36) end
local otra -- la segunda persona: la maneja la prueba, directo contra el servidor
function metodos:GetPlayers() return { jugador, otra } end
function metodos:GetPlayerByUserId(id) return if id == 7 then jugador elseif id == 8 then otra else nil end
function metodos:GetTextSize(s, tam, _, caja) local a = #s * tam * 0.55; return rbx.Vector2.new(math.min(a, caja.X), math.ceil(a / caja.X) * tam * 1.2) end
function metodos:GetChildren() return table.clone(self._h) end
function metodos:IsA(c) return esClase(self._c, c) end
local cuadro
function metodos:BindToRenderStep(_, _, f) cuadro = f end
local red = { subida = 0, bajada = 0 }
local cola = {}
function metodos:FireServer(...) red.subida += 1; local a = table.pack(...); table.insert(cola, function() self._s.OnServerEvent:lanza(jugador, table.unpack(a, 1, a.n)) end) end
function metodos:FireAllClients(...) red.bajada += 1; self.OnClientEvent:lanza(...) end
local paraOtra, miPerfil = {}, nil
function metodos:FireClient(j, ...) local que, dato = ...; if j == jugador and que == "perfil" then miPerfil = copia(dato) end; if j == jugador then local a = table.pack(...); table.insert(cola, function() self.OnClientEvent:lanza(table.unpack(a, 1, a.n)) end) else table.insert(paraOtra, { self._p.Name, ... }) end end
rawget(S("GuiService"), "_p").TopbarInset = { Height = 36 }
jugador = crea("Player"); rawget(jugador, "_p").UserId = 7; rawget(S("Players"), "_p").LocalPlayer = jugador
rawget(jugador, "_p").DisplayName = "Yo"; crea("PlayerGui").Parent = jugador
otra = crea("Player"); rawget(otra, "_p").UserId = 8; rawget(otra, "_p").DisplayName = "Amistad"
-- el árbol de archivos, igual que default.project.json
local fuente = {}
local function guion(clase, nombre, ruta, padre) local m = crea(clase, nombre); m.Parent = padre; fuente[m] = ruta; return m end
local plaza = crea("Folder", "Plaza"); plaza.Parent = S("ReplicatedStorage")
for _, f in fs.readDir("src/shared") do if string.match(f, "%.luau$") then guion("ModuleScript", string.sub(f, 1, -6), "src/shared/" .. f, plaza) end end
local arte = crea("Folder", "Arte"); arte.Parent = plaza
for _, f in fs.readDir("src/shared/Arte") do guion("ModuleScript", string.sub(f, 1, -6), "src/shared/Arte/" .. f, arte) end
local carpetaRed = crea("Folder", "Red"); carpetaRed.Parent = S("ReplicatedStorage")
crea("UnreliableRemoteEvent", "Paso").Parent = carpetaRed; crea("RemoteEvent", "Golpe").Parent = carpetaRed; crea("RemoteEvent", "Cabeza").Parent = carpetaRed; crea("RemoteEvent", "Accion").Parent = carpetaRed
local cliente = guion("LocalScript", "Juego", "src/client/init.client.luau", S("StarterPlayer"))
for _, f in fs.readDir("src/client") do if f ~= "init.client.luau" then guion("ModuleScript", string.sub(f, 1, -6), "src/client/" .. f, cliente) end end
local servidor = guion("Script", "Servidor", "src/server/init.server.luau", S("ServerScriptService"))
guion("ModuleScript", "Guardado", "src/server/Guardado.luau", servidor)
local Contenido = { fromObject = function(e) assert(e._img); return { img = e.id } end }
local horaFija = 13
if process.args[3] == "5" then nube.p7 = { perfil = { v = 1, monedas = 2000, xp = 14, propios = { 9 }, cara = 9, inv = { bomba = 3, hongo = 1, estrella = 1, huevo = 1, rosa = 1, corazon = 2, diamante = 1, basura = 4 }, frascos = 3 }, candado = { de = "otro", t = 0 } } end
local function corre(m, cache)
	local function pide(q) if cache[q] == nil then cache[q] = corre(q, cache) end return cache[q] end
	return luau.load(fs.readFile(fuente[m]), { debugName = fuente[m], environment = { game = juego, workspace = mundo, script = m, require = pide, Enum = Enumera, Instance = { new = function(c) return crea(c) end }, Content = Contenido,
		Vector3 = rbx.Vector3, Vector2 = rbx.Vector2, CFrame = rbx.CFrame, Color3 = rbx.Color3, UDim2 = rbx.UDim2, UDim = rbx.UDim,
		task = tarea, bit32 = bit32, os = { time = function() return 1700000000 + math.floor(reloj) end, clock = function() return reloj end, date = function(f) return if string.sub(f, 1, 1) == "!" then "2026-01-01" else { hour = horaFija, min = 0, sec = 0 } end } } })()
end
corre(servidor, {}); local modulos = {}; corre(cliente, modulos) -- la prueba mira el mismo plano que usa el juego
local laRed = S("RunService")
local function anda(seg, dt) dt = dt or 1 / 60; for _ = 1, math.round(seg / dt) do reloj += dt; local ya = cola; cola = {}; for _, f in ya do f() end; for i = #tareas, 1, -1 do if reloj >= tareas[i][1] then table.remove(tareas, i)[2]() end end; laRed.Heartbeat:lanza(dt); cuadro(dt) end end
local U = S("UserInputService")
local function boton(texto) for _, o in todos do if o._c == "TextButton" and o._p.Text == texto and not o._p.muerta then o.Activated:lanza(); return end end error("sin botón " .. texto) end
local function busca(n) local l = {}; for _, o in todos do if o._p.Name == n and o._p.Parent and not o._p.muerta then table.insert(l, o) end end return l end
local usadas = {}
-- la pantalla: dónde queda cada cuadro, texto e imagen (lo justo: anclas, filas, cuadrículas y tamaños máximos)
local function pantalla()
	local sale, V = {}, cam._p.ViewportSize
	local function u(d, w, h) return d.X.Scale * w + d.X.Offset, d.Y.Scale * h + d.Y.Offset end
	local function pone(o, x, y, w, h, de)
		local p = o._p
		if p.Visible == false or not esClase(o._c, "GuiObject") then return end
		local q = { x = x, y = y, w = w, h = h, k = o._c, n = p.Name }
		local c = p.BackgroundColor3; if c then q.fondo = { c.R, c.G, c.B, 1 - (p.BackgroundTransparency or 0) } end
		if p.Text then local l = p.TextColor3 or rbx.Color3.new(); q.s, q.tam, q.color = p.Text, p.TextSize, { l.R, l.G, l.B }; q.ax = p.TextXAlignment and p.TextXAlignment.Name; q.ay = p.TextYAlignment and p.TextYAlignment.Name; q.parte = p.TextWrapped; q.borde = p.TextStrokeTransparency and p.TextStrokeTransparency < 1 end
		if p.ImageContent then q.i = p.ImageContent.img; q.a = 1 - (p.ImageTransparency or 0); usadas[q.i] = true; local l = p.ImageColor3; if l then q.negro = l.R < 0.5 end end
		q.corta = o._c == "ScrollingFrame"
		local lista, rejilla, abajo = nil, nil, 0
		for _, h2 in o._h do if h2._c == "UIListLayout" then lista = h2._p elseif h2._c == "UIGridLayout" then rejilla = h2._p elseif h2._c == "UICorner" then q.radio = h2._p.CornerRadius.Offset + h2._p.CornerRadius.Scale * h elseif h2._c == "UIStroke" then local l = h2._p.Color; q.raya = { l.R, l.G, l.B, 1 - (h2._p.Transparency or 0), h2._p.Thickness } elseif h2._c == "UIPadding" then q.bajo = h2._p.PaddingBottom.Offset end end
		q.de = de; table.insert(sale, q); local yo2 = #sale
		local hijos = {}; for _, h2 in o._h do if esClase(h2._c, "GuiObject") and h2._p.Visible ~= false then table.insert(hijos, h2) end end
		if lista or rejilla then table.sort(hijos, function(a, b) return (a._p.LayoutOrder or 0) < (b._p.LayoutOrder or 0) end) end
		if lista then
			local total = -lista.Padding.Offset; for _, h2 in hijos do total += h2._p.Size.X.Offset + lista.Padding.Offset end
			assert(total <= V.X, `{p.Name} no cabe en la pantalla: {total}`)
			local cx = if lista.HorizontalAlignment.Name == "Right" then x + w - total else x + (w - total) / 2
			for _, h2 in hijos do local a, b = u(h2._p.Size, w, h); pone(h2, cx, if lista.VerticalAlignment and lista.VerticalAlignment.Name == "Bottom" then y + h - b else y, a, b, yo2); cx += a + lista.Padding.Offset end
		elseif rejilla then
			local cw, ch, px, py = rejilla.CellSize.X.Offset, rejilla.CellSize.Y.Offset, rejilla.CellPadding.X.Offset, rejilla.CellPadding.Y.Offset; local n = math.floor((w + px) / (cw + px))
			for i, h2 in hijos do pone(h2, x + (i - 1) % n * (cw + px), y + (i - 1) // n * (ch + py), cw, ch, yo2) end
		else for _, h2 in hijos do
			local a, b = u(h2._p.Size, w, h); for _, m in h2._h do if m._c == "UISizeConstraint" then a, b = math.min(a, m._p.MaxSize.X), math.min(b, m._p.MaxSize.Y) end end
			local px, py = 0, 0; if h2._p.Position then px, py = u(h2._p.Position, w, h) end; local an = h2._p.AnchorPoint or rbx.Vector2.new()
			pone(h2, x + px - an.X * a, y + py - an.Y * b, a, b, yo2) end end
	end
	for vuelta = 1, 2 do for _, o in todos do -- lo que flota sobre la gente va debajo de la pantalla
		if o._c == (if vuelta == 1 then "BillboardGui" else "ScreenGui") then else continue end
		if o._c == "ScreenGui" and o._p.Parent then for _, h in o._h do local p = h._p; if p.Visible ~= false and p.Size then local a, b = u(p.Size, V.X, V.Y); for _, m in h._h do if m._c == "UISizeConstraint" then a, b = math.min(a, m._p.MaxSize.X), math.min(b, m._p.MaxSize.Y) end end
			local x, y = u(p.Position or rbx.UDim2.new(), V.X, V.Y); local an = p.AnchorPoint or rbx.Vector2.new(); pone(h, x - an.X * a, y - an.Y * b, a, b) end end
		elseif o._c == "BillboardGui" and o._p.Parent and o._p.Parent._p.Parent then
			local q = cam._p.CFrame:PointToObjectSpace(o._p.Parent._p.CFrame.Position + (o._p.StudsOffsetWorldSpace or rbx.Vector3.new())); local hh = math.tan(math.rad(cam._p.FieldOfView / 2)) * -q.Z; local a, b = o._p.Size.X.Offset, o._p.Size.Y.Offset; local so = o._p.SizeOffset or rbx.Vector2.new()
			for _, h in o._h do pone(h, (q.X / (hh * V.X / V.Y) + 1) * V.X / 2 - a / 2 + so.X * a, (1 - q.Y / hh) * V.Y / 2 - b / 2 - so.Y * b, a, b) end
		end
	end end
	return sale
end
local function foto(nombre)
	local s = { camara = { cam._p.CFrame:GetComponents() }, lente = cam._p.FieldOfView, vista = { cam._p.ViewportSize.X, cam._p.ViewportSize.Y }, piezas = {}, luces = {} }
	local a = S("Lighting")._p.Ambient; s.ambiente = { a.R, a.G, a.B }
	for _, o in todos do local p = o._p; if o._c == "Part" and p.Parent and p.CFrame then
		local d; for _, h in o._h do if h._c == "Decal" then d = h._p end; if h._c == "PointLight" and h._p.Enabled ~= false and h._p.Brightness > 0 then local c = h._p.Color; table.insert(s.luces, { p.CFrame.X, p.CFrame.Y, p.CFrame.Z, c.R, c.G, c.B, h._p.Range, h._p.Brightness }) end end
		if (d and (d.Transparency or 0) < 1) or (p.Transparency or 0) < 1 then
			local q = { n = p.Name, c = { p.CFrame:GetComponents() }, t = { p.Size.X, p.Size.Y, p.Size.Z } }
			if d then assert(d.ResampleMode.Name == "Pixelated" and d.Face.Name == "Back"); q.i = d.ColorMapContent.img; q.a = 1 - (d.Transparency or 0); q.e = d.EmissiveStrength or 0; q.m = d.EmissiveMaskContent and d.EmissiveMaskContent.img; usadas[q.i] = true; if q.m then usadas[q.m] = true end
			else q.color = { p.Color.R, p.Color.G, p.Color.B } end
			table.insert(s.piezas, q)
		end end end
	s.gui = pantalla()
	fs.writeFile(`{SALE}/{nombre}.json`, serde.encode("json", s)); print(`foto {nombre}: {#s.piezas} piezas, {#s.luces} luces`)
end
local mia; local function pie() mia = mia or busca("persona")[1]; return mia._p.CFrame end -- la mía se crea primero
if not fs.isDir(SALE) then fs.writeDir(SALE) end
local clic = { UserInputType = Enumera.UserInputType.MouseButton1, KeyCode = {}, Position = rbx.Vector3.new() }
local PARTE = tonumber(require("@lune/process").args[3]) -- 1 a 5: solo ese tramo; sin nada, todo seguido
local function va(n) return PARTE == nil or PARTE == n end
anda(1); if va(1) then foto("dia")
local antes = pie(); teclas.D = true; anda(0.5); foto("camina"); teclas.D = nil
assert((pie().X - antes.X) > 3.5 and pie().X - antes.X < 4.7, "camina a la derecha al ritmo esperado")
-- apunta con el mouse al muñeco y dispara
anda(0.6)
local m = busca("muneco")[1]; for _, x in busca("muneco") do if math.abs(x._p.CFrame.X - 8) < 0.5 then m = x end end
local q = cam._p.CFrame:PointToObjectSpace(m._p.CFrame.Position); local h = math.tan(math.rad(cam._p.FieldOfView / 2)) * -q.Z
U.InputChanged:lanza({ UserInputType = Enumera.UserInputType.MouseMovement, KeyCode = {}, Position = rbx.Vector3.new((q.X / (h * 1280 / 720) + 1) * 640, (1 - q.Y / h) * 360 - 36, 0) })
U.InputBegan:lanza(clic, false); anda(0.75); assert(#busca("numero") > 0, "las balas llegan al muñeco"); foto("dispara"); U.InputEnded:lanza(clic); anda(1.2)
assert(#busca("numero") == 0 and #busca("chispa") == 0 and #busca("polvo") >= 0, "los números y chispas se van")
boton("0 balas"); boton("100 balas"); boton("200 balas"); anda(0.5); assert(#busca("bala") >= 400); foto("balas400"); boton("400 balas"); anda(0.1)
boton("Hora real"); boton("Día"); anda(2); foto("tarde"); boton("Tarde"); anda(2); foto("noche")
teclas.W = true; anda(1.2); teclas.W = nil; teclas.A = true; anda(1.5); teclas.A = nil; teclas.W = true; anda(2); teclas.W = nil; foto("nocheFuente")
end
-- camina hasta un lugar buscando el camino, tecla a tecla
local function modulo(n) for m, r in fuente do if r == "src/shared/" .. n .. ".luau" then return modulos[m] end end return nil end
local Plano, Medidas = modulo("Plano"), modulo("Medidas")
local function aqui() local p = pie().Position + rbx.Vector3.new(0, 0, 0); local x, y = Medidas.dibujo(p.X, p.Z - p.Y / 0.8 * -0.6); return x, y end
local VECINOS = { { 4, 0 }, { -4, 0 }, { 0, 4 }, { 0, -4 } }
local function r(v) return math.round(v / 4) * 4 end
local function mapa(tx, ty) -- desde la meta hacia afuera: cada casilla sabe cuál sigue
	local cola, de, i = { { r(tx), r(ty) } }, {}, 1
	while cola[i] do local c = cola[i]; i += 1; for _, d in VECINOS do
		local a, b = c[1] + d[1], c[2] + d[2]; local k = a * 1000 + b
		if not de[k] and Plano.libre(a, b) and Plano.libre(a - 3, b) and Plano.libre(a + 3, b) then de[k] = c; table.insert(cola, { a, b }) end end end
	return de
end
local function ruta(x, y, tx, ty)
	local de, l, c = mapa(tx, ty), {}, { r(x), r(y) }
	while c[1] ~= r(tx) or c[2] ~= r(ty) do c = assert(de[c[1] * 1000 + c[2]], "la otra persona no tiene camino"); table.insert(l, c); assert(#l < 2000) end
	return l
end
local function ve(tx, ty)
	local x, y = aqui(); local de = mapa(tx, ty)
	local ux, uy
	for _ = 1, 3000 do x, y = aqui(); if math.abs(x - tx) < 4 and math.abs(y - ty) < 4 then break end
		local c = de[r(x) * 1000 + r(y)]; if not c then for k = 1, 3 do for _, d in VECINOS do if not c and de[(r(x) + d[1] * k) * 1000 + r(y) + d[2] * k] then c = { r(x) + d[1] * k, r(y) + d[2] * k } end end end end
		assert(c, `sin camino en {x},{y}`)
		local h = if ux == x and uy == y then 0.02 else 1; ux, uy = x, y -- si se pegó en una orilla, corrige hasta el último pixel
		teclas.D, teclas.A, teclas.S, teclas.W = c[1] - x > h, x - c[1] > h, c[2] - y > h, y - c[2] > h; anda(1 / 60) end
	teclas.D, teclas.A, teclas.S, teclas.W = nil, nil, nil, nil
end
if va(1) then ve(400, 260); anda(1); foto("arbolLejos"); ve(362, 190); anda(1); foto("arbolCerca") end

-- la segunda persona, que manda lo suyo al servidor
local R = carpetaRed; local function manda(ev, ...) metodos.FindFirstChild(R, ev).OnServerEvent:lanza(otra, ...) end
local oy = 452; local function lleva(x, y) -- a la otra persona, a su ritmo, por el mismo camino libre
	manda("Paso", x, y, 2, true, 0, 0, 0) end
local function visible(n) for _, o in busca(n) do if (o._p.Visible ~= false) then return o end end return nil end
local function usar(texto) anda(0.05); local b = assert(visible("usar"), "no aparece el botón: " .. texto); assert(string.find(b._p.Text, texto, 1, true), `dice {b._p.Text} y no {texto}`); b.Activated:lanza(); anda(0.1) end
local function opcion(n) local l = {}; for _, h in busca("opciones")[1]._h do if h._c == "TextButton" then table.insert(l, h) end end; assert(l[n], "sin opción " .. n); l[n].Activated:lanza(); anda(0.1) end
local function dice(s) local c = assert(visible("tarjeta"), "sin tarjeta"); for _, h in c._h do if h._p.Text and string.find(h._p.Text, s, 1, true) then return end end error("la tarjeta no dice " .. s) end
if va(2) then ve(362, 190); usar("Escuchar"); dice("El árbol"); assert(#busca("persona") >= 2, "se ve a la otra persona")
if PARTE == nil then boton("Noche"); boton("Hora real") end; anda(2)
ve(188, 180); anda(0.4); usar("Pedir un arma"); foto("bruni"); opcion(2); dice("Mango largo")
-- barrido: rompe dos tinajas de una vez y el paso queda libre
ve(252, 176); teclas.W = true; anda(0.05); teclas.W = nil; U.InputChanged:lanza({ UserInputType = Enumera.UserInputType.MouseMovement, KeyCode = {}, Position = rbx.Vector3.new(640, 0, 0) })
assert(not Plano.libre(260, 161)); U.InputBegan:lanza(clic, false); anda(0.08); foto("barrido"); anda(1.4); U.InputEnded:lanza(clic); anda(0.2)
assert(Plano.libre(260, 161), "los tinajas se rompen y dejan pasar"); foto("roto")
anda(30); assert(Plano.libre(260, 161), "no vuelven encima de alguien"); ve(188, 180); anda(1); assert(not Plano.libre(260, 161), "los tinajas vuelven")
-- atajos
ve(24, 182); usar("Bajar"); anda(0.15); foto("resbalin"); anda(1); local _, y1 = aqui(); assert(y1 > 255, "bajó por el resbalín " .. y1)
ve(276, 474); usar("Sentarse"); anda(0.5); foto("banca"); usar("Pararse") end
if va(3) then
-- patio: arco, prueba de 20 segundos y récords
ve(262, 540); usar("Cambiar arma"); opcion(3); ve(78, 532); usar("Prueba de 20 s"); ve(196, 562)
local function apunta(x, y) local wx, wz = Medidas.mundo(x, y); local c = cam._p.CFrame:PointToObjectSpace(rbx.Vector3.new(wx, 0.9, wz)); local hh = math.tan(math.rad(cam._p.FieldOfView / 2)) * -c.Z
	U.InputChanged:lanza({ UserInputType = Enumera.UserInputType.MouseMovement, KeyCode = {}, Position = rbx.Vector3.new((c.X / (hh * 1280 / 720) + 1) * 640, (1 - c.Y / hh) * 360 - 36, 0) }) end
anda(0.6); for i = 1, 20 do apunta(196, 540); U.InputBegan:lanza(clic, false); anda(0.7); if i == 2 then foto("arco") end; U.InputEnded:lanza(clic); anda(0.15) end
anda(3); dice("Se acabó el tiempo"); print("prueba del patio: " .. (function() for _, h in visible("tarjeta")._h do if h._p.Text and string.find(h._p.Text, "Hiciste") then return h._p.Text end end return "" end)()); foto("jueces")
ve(46, 530); usar("Récords"); dice("1. Yo")
if PARTE then boton("Hora real") end; boton("Día"); boton("Tarde"); boton("Noche"); anda(2.5)
ve(668, 536); usar("Hacer barra"); foto("quiosco"); opcion(2); anda(3); foto("espera"); anda(12); foto("carrera"); anda(10); assert(#busca("gallina") == 4)
end
if va(4) then
-- faroles: cuatro personas; aquí dos (la mía y la otra), que se paran en las raíces
boton("Hora real"); boton("Día"); boton("Tarde"); anda(2.5); ve(696, 270); usar("Saltar"); anda(0.25); foto("hongo"); anda(1); ve(352, 182)
for _, q in ruta(360, 452, 376, 184) do lleva(q[1], q[2]); anda(1 / 15) end
manda("Accion", "gesto", 4); anda(1); foto("faroles")
S("TextChatService").MessageReceived:lanza({ Text = "hola, se prendieron dos", TextSource = { UserId = 8 } }); anda(0.1); assert(#busca("dicho") == 1)
-- basura de una persona tramposa: nada se cae ni cambia
for _, v in { 0 / 0, "x", -3, 1e9, {}, true } do for _, q in { "arma", "sienta", "atajo", "gesto", "reto", "carrera", "rueda", "paz", "pega", "especial", "deseo", "lluvia", "llena", "frasco", "usa", "lanza", "suelta", "mejora", "escondite", "nada" } do manda("Accion", q, v) end; manda("Golpe", v, v); manda("Cabeza", v); manda("Paso", v, v, v, v, v, v, v) end; manda("Accion"); manda("Golpe"); anda(0.5)
-- celular: palanca izquierda
rawget(cam, "_p").ViewportSize = rbx.Vector2.new(844, 390); ultima = "Touch"
local dedo = { UserInputType = Enumera.UserInputType.Touch, KeyCode = {}, Position = rbx.Vector3.new(120, 250, 0) }
local function hacia(x, y, seg) dedo.Position = rbx.Vector3.new(120, 250, 0); U.InputBegan:lanza(dedo, false); dedo.Position = rbx.Vector3.new(120 + x, 250 + y, 0); U.InputChanged:lanza(dedo); anda(seg); U.InputEnded:lanza(dedo) end
local function donde() local c = pie(); return c.X * 10 + 360 end
local antesDe = donde(); hacia(54, 0, 0.5); assert(donde() - antesDe > 30, "la palanca del celular mueve"); hacia(0, 54, 0.6); anda(1); foto("celularNoche")
end
if PARTE == 5 then -- monedas, fuente, pelea, objetos, especiales y lluvia
local PASO = false; local mio = function() return nube.p7.perfil end
local function guardado() S("Players").PlayerRemoving:lanza(jugador); assert(nube.p7.candado == nil, "al salir suelta el candado"); S("Players").PlayerAdded:lanza(jugador); anda(0.3); return mio() end
local function letrero(s) for _, o in todos do if o._c == "TextLabel" and not o._p.muerta and o._p.Text == s then return true end end return false end
local function celdas() return #busca("celda") end
local function tecla(k) U.InputBegan:lanza({ UserInputType = Enumera.UserInputType.Keyboard, KeyCode = Enumera.KeyCode[k], Position = rbx.Vector3.new() }, false); anda(0.05) end
local function mira(x, y) local wx, wz = Medidas.mundo(x, y); local c = cam._p.CFrame:PointToObjectSpace(rbx.Vector3.new(wx, 0.9, wz)); local hh = math.tan(math.rad(cam._p.FieldOfView / 2)) * -c.Z
	U.InputChanged:lanza({ UserInputType = Enumera.UserInputType.MouseMovement, KeyCode = {}, Position = rbx.Vector3.new((c.X / (hh * 1280 / 720) + 1) * 640, (1 - c.Y / hh) * 360 - 36, 0) }); anda(0.05) end
assert(letrero("2000") and letrero("Nivel 1"), "llega lo guardado"); assert(mio().inv.basura == 4)
ve(360, 410); usar("Fuente"); dice("legendario 0.6 %"); foto("fuente"); opcion(2); anda(0.4); assert(celdas() == 10, "salen diez"); foto("diez"); assert(not letrero("2000"))
busca("cerrar")[1].Activated:lanza(); boton("Personajes"); assert(celdas() == 37); foto("personajes"); boton("Personajes"); assert(celdas() == 0)
-- la otra persona se acerca y pega
for _, q in ruta(360, 452, 384, 430) do lleva(q[1], q[2]); anda(1 / 15) end; ve(360, 430); anda(0.3)
for _ = 1, 2 do manda("Accion", "pega", { id = 7, tensa = 0 }); anda(0.6) end; assert(#busca("corazones") == 1, "me faltan corazones"); foto("pelea"); tecla("R"); anda(0.3); assert(#busca("corazones") == 0, "el frasco cura")
mira(384, 424); U.InputBegan:lanza(clic, false); anda(1.2); U.InputEnded:lanza(clic); assert(#busca("corazones") == 1, "mis balas le llegan"); anda(1)
for _ = 1, 7 do manda("Accion", "pega", { id = 7, tensa = 0 }); anda(0.5); if pie().Position.Y < 0.75 and not PASO then PASO = true; foto("suelo") end end; local x0, y0; anda(2.2); x0, y0 = aqui(); assert(math.abs(x0 - 360) + math.abs(y0 - 452) < 3, `vuelve al inicio {x0} {y0}`)
boton("Pelea"); anda(6); for _ = 1, 3 do manda("Accion", "pega", { id = 7, tensa = 0 }); anda(0.6) end; assert(#busca("i_paz") == 1 and #busca("corazones") <= 1, "en paz no me pegan")
-- rodar llega más lejos que caminar
ve(360, 470); mira(460, 470); local rx = aqui(); tecla("Space"); anda(0.35); local rx2 = aqui(); assert(rx2 - rx > 38 and rx2 - rx < 60, `rodó {rx2 - rx}`)
-- mochila: hongo, estrella, huevo; y una bomba contra las tinajas
local function saca(n, que) boton("Mochila"); anda(0.05); opcion(n); if que then opcion(que) end; anda(0.2) end
saca(3, 1); assert(busca("persona")[1]._p.Size.X > 4, "el hongo agranda"); saca(2, 1); foto("gigante"); anda(12.5); assert(busca("persona")[1]._p.Size.X < 3, "se pasa")
boton("Mochila"); anda(0.05); do local l = {}; for _, h in busca("opciones")[1]._h do if h._c == "TextButton" then table.insert(l, h) end end; assert(#l == 5, "quedan cinco clases de cosas: " .. #l) end; boton("Mochila")
saca(3, 1); assert(#busca("gallinaSuelta") == 1, "nació"); saca(3, 1); ve(252, 180); local antesM = miPerfil.monedas; mira(262, 166); tecla("F"); anda(0.3); foto("lanza"); anda(0.35); foto("boom"); anda(0.6); assert(Plano.libre(260, 161), "la bomba rompe");  ve(262, 172); anda(1); assert(miPerfil.monedas > antesM, "se recogen al pasar"); saca(#({ 1, 2, 3, 4 }), 1)
-- especiales: se cargan pegando
ve(204, 178); usar("Pedir un arma"); opcion(4); anda(0.05); foto("refuerza"); opcion(1); dice("Gatillo +1"); assert(miPerfil.mejoras[1] == 1)
for i = 1, 3 do
	ve(204, 178); usar("Pedir un arma"); opcion(i); ve(440, 460); mira(440, 424); for _ = 1, 16 do U.InputBegan:lanza(clic, false); anda(0.3); U.InputEnded:lanza(clic); anda(0.22) end
	anda(1); assert(#busca("numero") == 0); tecla("Q"); anda(if i == 2 then 0.05 else 0.35); foto("especial" .. i); anda(if i == 3 then 1.2 else 0.3); assert(#busca("numero") > 0, "la especial pega " .. i); anda(2)
end
-- secretos
local d0 = miPerfil.inv.diamante or 0; ve(34, 430); usar("Buscar"); anda(0.1); assert((miPerfil.inv.diamante or 0) == d0 + 1); usar("Buscar"); anda(0.1); assert(miPerfil.inv.diamante == d0 + 1, "uno al día")
S("TextChatService").MessageReceived:lanza({ Text = "Chicken love you", TextSource = { UserId = 7 } }); anda(4); assert(#busca("gallinaSuelta") >= 16); foto("estampida"); anda(14)
-- lluvia de bombas hasta el final
ve(360, 410); usar("Fuente"); opcion(4); anda(6.4); foto("lluvia"); print("cerca", aqui()); anda(20); foto("lluvia2"); anda(75); assert(#busca("bomba") == 0, "escampó")
local fin = guardado(); assert(fin.xp > 14 and #fin.propios > 4 and fin.cara and fin.inv.basura == nil, "todo queda guardado")
nubeCaida = true; S("Players").PlayerRemoving:lanza(jugador); S("Players").PlayerAdded:lanza(jugador); anda(0.2); nubeCaida = false; local m0 = mio().monedas; S("Players").PlayerRemoving:lanza(jugador); assert(mio().monedas == m0, "si no se pudo leer, no se guarda encima")
end
assert(PARTE or red.subida / red.bajada < 1.4)
local n = 0; for i in usadas do n += 1; local e = fotos[i]; local b = buffer.create(8 + buffer.len(e.b)); buffer.writeu32(b, 0, e.w); buffer.writeu32(b, 4, e.h); buffer.copy(b, 8, e.b); fs.writeFile(`{SALE}/{i}.rgba`, b) end
print(`todo corrió sin errores; {#fotos} imágenes creadas, {n} en las fotos`)
