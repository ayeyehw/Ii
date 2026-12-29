-- lune run pruebas/reglas : las reglas puras, sin Roblox.
local fs, luau = require("@lune/fs"), require("@lune/luau")
local cache, carpeta = {}, setmetatable({}, { __index = function(_, k) return k end })
local function modulo(n)
	if cache[n] == nil then
		cache[n] = luau.load(fs.readFile("src/shared/" .. n .. ".luau"), { debugName = n, environment = { script = { Parent = carpeta }, require = modulo } })()
	end
	return cache[n]
end
local M, P, H, R, C = modulo("Medidas"), modulo("Plano"), modulo("Hora"), modulo("Reglas"), modulo("Cosas")
local bien, mal = 0, 0
local function prueba(nombre, f) local ok, e = pcall(f); if ok then bien += 1 else mal += 1; print("FALLA  " .. nombre .. "\n       " .. tostring(e)) end end
prueba("del dibujo al mundo y de vuelta", function()
	for _, p in { { 0, 0 }, { 360, 356 }, { 700, 570 } } do local x, y = M.dibujo(M.mundo(p[1], p[2])); assert(math.abs(x - p[1]) + math.abs(y - p[2]) < 1e-6) end
end)
prueba("la cámara nunca muestra más allá del dibujo por los lados ni por abajo", function()
	for _, a in { 4 / 3, 16 / 9, 19.5 / 9 } do for x = 0, 720, 40 do for y = 150, 590, 20 do
		local cx, cy = M.centro(x, y, a); local w = 120 * a
		assert(cx - w >= -0.01 and cx + w <= 720.01 and cy + 120 <= 592.01, `{a} {x} {y}`)
	end end end
end)
prueba("calza con el plano de la web", function()
	-- puntos calculados con lib/plaza-plano.mjs (pruebas/plano-web.mjs)
	local l = string.split(fs.readFile("pruebas/plano-web.txt"), "\n"); local n = 0
	for fila, s in l do for col = 1, #s do n += 1
		local x, y = (col - 1) * 6 + 3, (fila - 1) * 6 + 3
		if not (y <= 160 and x > 325 and x < 365) then assert(P.terreno(x, y) == (string.sub(s, col, col) == "1"), `{x},{y}`) end
	end end
	assert(n > 10000)
end)
prueba("se llega caminando a los tres muñecos, la calle y la salida", function()
	local visto, cola = {}, { { 360, 452 } }; local i = 1
	while cola[i] do local c = cola[i]; i += 1; for _, d in { { 3, 0 }, { -3, 0 }, { 0, 3 }, { 0, -3 } } do
		local x, y = c[1] + d[1], c[2] + d[2]; local k = x * 1000 + y
		if not visto[k] and P.libre(x, y) then visto[k] = true; table.insert(cola, { x, y }) end end end
	local function llega(x, y, r) for _, c in cola do if math.abs(c[1] - x) < r and math.abs(c[2] - y) < r then return true end end return false end
	for _, m in R.MUNECOS do assert(llega(m.x, m.y, 20), m.k) end
	assert(llega(360, 175, 4) and llega(360, 588, 4) and llega(24, 270, 6) and llega(696, 270, 6) and llega(12, 175, 4) and llega(708, 175, 4))
end)
prueba("nada se atraviesa ni con un paso enorme", function()
	local x, y = P.camina(360, 452, 0, -400); assert(y > 385, y) -- la fuente
	x, y = P.camina(440, 460, 0, -60); assert(y > 436, y) -- el muñeco
end)
prueba("la hora va sin saltos", function()
	local a = H.momento(0); for h = 0, 48, 0.02 do local b = H.momento(h); for _, k in { "r", "g", "b", "luces" } do assert(math.abs(a[k] - b[k]) < 0.05, `{h} {k}`) end; a = b end
	assert(H.momento(12).noche == 0 and H.momento(23).noche == 1 and H.momento(23).luces == 1 and H.momento(12).luces == 0)
end)
prueba("el servidor acepta caminar y rechaza saltos, basura y paredes", function()
	local p = R.nueva(0); local x = 360
	for i = 1, 60 do x += R.VELOCIDAD / 15; if x > 420 then x = 360; p = R.nueva(i / 15) end; assert(R.paso(p, i / 15, x, 452, 1, true, 0), tostring(i)) end
	assert(not R.paso(p, 4.1, 100, 300, 1, true, 0)); assert(not R.paso(p, 4.2, 0 / 0, 452, 1, true, 0)); assert(not R.paso(p, 4.2, "a", 452, 1, true, 0)); assert(not R.paso(p, 4.2, x, 452, 1, nil, 0))
	p = R.nueva(0); p.y = 392; assert(not R.paso(p, 1, 360, 386, 1, true, 0))
end)
prueba("los golpes respetan ritmo, distancia y muñeco", function()
	local p = R.nueva(0); assert(R.golpe(p, 1, 1)); assert(not R.golpe(p, 1.05, 1)); assert(R.golpe(p, 1.2, 1)); p.x = 420; assert(not R.golpe(p, 2, 2)); assert(not R.golpe(p, 3, 9)); assert(not R.golpe(p, 3, "1")); assert(not R.golpe(p, 3, 1.5))
end)
prueba("cada cosa puesta tiene su dibujo", function()
	local im = {}; for _, i in C.imagenes do im[i[1]] = i; assert(i[2] <= 1024 and i[3] <= 1024) end
	for _, q in C.puestas do local s = assert(C.sprites[q.k], q.k); for f = 0, s.n - 1 do assert(im[q.k .. f], q.k .. f); if s.luz then assert(im[q.k .. f .. "n"] and im[q.k .. f .. "m"], q.k) end end; assert(q.f < s.n, q.k) end
	for _, m in R.MUNECOS do local ok = false; for _, q in C.puestas do ok = ok or q.k == m.k and q.x == m.x and q.y == m.y end; assert(ok, m.k) end
	for i = 1, R.CABEZAS do for _, v in { "frente", "lado", "espalda" } do for n = 0, 6 do assert(im[`p{i}{v}{n}`]) end end end
end)
print(`{bien} pasan, {mal} fallan`)
if mal > 0 then error("hay fallas") end
