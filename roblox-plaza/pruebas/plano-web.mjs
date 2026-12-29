// node pruebas/plano-web.mjs : saca de la Plaza web por dónde se camina, para comparar con Plano.luau
import {MAPA_PLAZA} from '../../mi-jornada/lib/plaza-plano.mjs'; import {writeFileSync} from 'node:fs';
const l = []; for (let y = 3; y < 592; y += 6) { let s = ''; for (let x = 3; x < 720; x += 6) s += MAPA_PLAZA.terreno(x, y) ? 1 : 0; l.push(s); }
writeFileSync(new URL('./plano-web.txt', import.meta.url), l.join('\n'));
