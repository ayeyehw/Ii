import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';
// Un bloqueador de anuncios esconde por nombre: EasyList trae la regla «##.ad-panel» y dejó sin botones la adopción (un
// jugador nuevo quedaba atrapado mirando la fogata). Ninguna clase ni id del juego puede llamarse como un anuncio.
const RAIZ=new URL('../public/jornada/',import.meta.url).pathname;
const archivos=(d)=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?archivos(path.join(d,e.name)):/\.(m?js|css|html)$/.test(e.name)?[path.join(d,e.name)]:[]);
const DE_ANUNCIO=/^(ads?|advert\w*|adv|banner|sponsor\w*|promo|publicidad|anuncios?|popup|adsense|dfp|gpt)([-_]|$)/i;
export function nombres(txt,css){
 const out=new Set(),suma=(s)=>s.split(/[\s$`{}]+/).forEach(x=>x&&out.add(x));
 if(css)for(const m of txt.replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/[.#]([a-zA-Z][\w-]*)/g))out.add(m[1]);
 else{for(const m of txt.matchAll(/\b(?:class|id)=\\?["']([^"'>]+)/g))suma(m[1]);
  for(const m of txt.matchAll(/\b(?:className|\.id)\s*=\s*['"`]([^'"`]+)/g))suma(m[1]);
  for(const m of txt.matchAll(/classList\.\w+\(\s*['"`]([^'"`]+)/g))suma(m[1]);}
 return out;
}
test('ninguna clase ni id se llama como un anuncio (los bloqueadores la esconderían)',()=>{
 const malos=[];let n=0;for(const f of archivos(RAIZ)){for(const x of nombres(fs.readFileSync(f,'utf8'),f.endsWith('.css'))){n++;if(DE_ANUNCIO.test(x))malos.push(path.relative(RAIZ,f)+': '+x);}}
 assert.ok(n>800);assert.deepEqual(malos,[]);
});
test('la regla reconoce el nombre que falló',()=>{assert.ok(DE_ANUNCIO.test('ad-panel'));assert.ok(!DE_ANUNCIO.test('adopcion'));assert.ok(nombres('<section class="ad-panel x">').has('ad-panel'));});
