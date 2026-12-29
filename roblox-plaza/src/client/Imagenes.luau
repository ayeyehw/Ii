--!strict
-- El arte viene dentro del juego (Plaza/Arte) y aquí se vuelve imágenes. En Studio funciona tal cual; para publicar, ver LEEME.md.
local AssetService = game:GetService("AssetService")
local EncodingService = game:GetService("EncodingService")
local Plaza = game:GetService("ReplicatedStorage").Plaza
local Cosas = require(Plaza.Cosas)
local Imagenes = {}
local paquete: buffer
local donde: { [string]: { any } } = {}
local hechas: { [string]: Content } = {}
local guardadas: { any } = {} -- sin esta lista Roblox podría botar las imágenes

function Imagenes.carga()
	local t = {}
	for i = 1, Cosas.trozos do t[i] = (require :: any)(Plaza.Arte:WaitForChild("Trozo" .. i)) end
	paquete = EncodingService:DecompressBuffer(EncodingService:Base64Decode(buffer.fromstring(table.concat(t))), Enum.CompressionAlgorithm.Zstd)
	for _, q in Cosas.imagenes do donde[q[1]] = q end
end
-- espejo: la misma imagen mirando al otro lado
function Imagenes.de(nombre: string, espejo: boolean?): Content
	local clave = if espejo then nombre .. "|" else nombre
	local lista = hechas[clave]
	if lista then return lista end
	local q = donde[nombre]
	assert(q, "falta el dibujo " .. nombre)
	local w: number, h: number, p: number = q[2], q[3], q[4]
	local n = buffer.readu8(paquete, p)
	local colores, pix = p + 1, p + 1 + n * 4
	local sale = buffer.create(w * h * 4)
	for y = 0, h - 1 do
		for x = 0, w - 1 do
			local c = buffer.readu8(paquete, pix + y * w + (if espejo then w - 1 - x else x))
			buffer.writeu32(sale, (y * w + x) * 4, buffer.readu32(paquete, colores + c * 4))
		end
	end
	local im = AssetService:CreateEditableImage({ Size = Vector2.new(w, h) })
	assert(im, "no queda memoria para las imágenes")
	im:WritePixelsBuffer(Vector2.zero, Vector2.new(w, h), sale)
	table.insert(guardadas, im)
	local c = Content.fromObject(im)
	hechas[clave] = c
	return c
end
function Imagenes.tamano(nombre: string): Vector2
	return Vector2.new(donde[nombre][2], donde[nombre][3])
end
return Imagenes
