# Empaca un .glb para la casa: un módulo JS que se importa sin cargador de archivos ni imágenes de blob/data.
# Saca las imágenes del glb (sus pixeles van aparte, en RGBA crudo, y la demo arma la textura en código con filtro
# NEAREST) y escribe un módulo JS: export default {glb: '<base64>', tex: {<material>: {w, h, d: '<base64 rgba>'}}}.
# Uso: python3 empacar.py entrada.glb salida.glb.js
import base64, io, json, struct, sys
from PIL import Image

ent, sal = sys.argv[1], sys.argv[2]
raw = open(ent, 'rb').read()
assert raw[:4] == b'glTF'
n_json = struct.unpack_from('<I', raw, 12)[0]
js = json.loads(raw[20:20 + n_json])
off = 20 + n_json
n_bin = struct.unpack_from('<I', raw, off)[0]
binario = raw[off + 8:off + 8 + n_bin]

tex = {}
imgs = js.get('images', [])
for m in js.get('materials', []):
    pbr = m.get('pbrMetallicRoughness', {})
    ref = pbr.pop('baseColorTexture', None)
    if ref is None:
        continue
    im = imgs[js['textures'][ref['index']]['source']]
    bv = js['bufferViews'][im['bufferView']]
    png = binario[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
    img = Image.open(io.BytesIO(png)).convert('RGBA')
    tex[m['name']] = {'w': img.width, 'h': img.height, 'd': base64.b64encode(img.tobytes()).decode()}
    pbr['baseColorFactor'] = [1, 1, 1, 1]
for k in ('images', 'textures', 'samplers'):
    js.pop(k, None)

j = json.dumps(js, separators=(',', ':')).encode()
j += b' ' * (-len(j) % 4)
b = binario + b'\0' * (-len(binario) % 4)
glb = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(j) + 8 + len(b)) + struct.pack('<I', len(j)) + b'JSON' + j + struct.pack('<I', len(b)) + b'BIN\0' + b
cuerpo = json.dumps({'glb': base64.b64encode(glb).decode(), 'tex': tex}, separators=(',', ':'))
open(sal, 'w').write('// generado por blender/empacar.py desde ' + ent.split('/')[-1] + '\nexport default ' + cuerpo + ';\n')
print(sal, len(cuerpo), 'bytes |', 'texturas:', ', '.join(f"{k} {v['w']}x{v['h']}" for k, v in tex.items()) or 'ninguna')
