--!strict
-- Cómo viaja cada persona por la red: 18 bytes. En un envío rápido (menos de 1000 bytes) caben 50.
local Paquete = {}
Paquete.POR_ENVIO = 50
local B = 18
export type Fila = { id: number, x: number, y: number, vista: number, camina: boolean, angulo: number, cabeza: number, arma: number, tiros: number, tensa: number, sentado: number }
function Paquete.arma(l: { Fila }): buffer
	local b = buffer.create(#l * B)
	for i, p in l do
		local o = (i - 1) * B
		buffer.writef64(b, o, p.id)
		buffer.writeu16(b, o + 8, math.round(math.clamp(p.x, 0, 1000) * 10))
		buffer.writeu16(b, o + 10, math.round(math.clamp(p.y, 0, 1000) * 10))
		buffer.writeu8(b, o + 12, p.vista + (if p.camina then 8 else 0) + p.arma * 16)
		buffer.writeu8(b, o + 13, math.round(p.angulo % (2 * math.pi) / (2 * math.pi) * 256) % 256)
		buffer.writeu8(b, o + 14, p.cabeza)
		buffer.writeu8(b, o + 15, p.tiros)
		buffer.writeu8(b, o + 16, math.round(p.tensa * 255))
		buffer.writeu8(b, o + 17, p.sentado)
	end
	return b
end
function Paquete.lee(b: buffer): { Fila }
	local l = {}
	for o = 0, buffer.len(b) - B, B do
		local v = buffer.readu8(b, o + 12)
		table.insert(l, { id = buffer.readf64(b, o), x = buffer.readu16(b, o + 8) / 10, y = buffer.readu16(b, o + 10) / 10, vista = v % 8, camina = v // 8 % 2 == 1, arma = v // 16,
			angulo = buffer.readu8(b, o + 13) / 256 * 2 * math.pi, cabeza = buffer.readu8(b, o + 14), tiros = buffer.readu8(b, o + 15), tensa = buffer.readu8(b, o + 16) / 255, sentado = buffer.readu8(b, o + 17) })
	end
	return l
end
return Paquete
