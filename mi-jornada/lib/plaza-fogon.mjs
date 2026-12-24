// El fogón de Huesitos, al lado de la boca del calabozo: se cocina con lo que sueltan los monstruos y se come antes de bajar.
// Cada plato da algo bueno y algo malo, y dura una bajada. Las recetas no vienen dadas: se descubren mezclando; lo que no
// calza sale igual, pero raro. Reglas puras: las aplica el servidor (plaza-core) y las lee el calabozo (calabozo-plato).
// TODOS los números del balance están en `ef` (PLATOS y RAROS) y en CAE. Los textos se arman con esos números.
import {NUM} from './calabozo-b-comun.mjs';
export const FOGON = {map: 'bosque', x: 440, y: 254, r: 62};
export const HORNADA = 3, TOPE_DESPENSA = 99, TOPE_PISO = 10; // cosas por olla, cuántas se guardan de cada una y cuántas puede dar un piso

// ── Ingredientes ── de: qué monstruos los sueltan (letras de calabozo.js). La sal es solo de los jefes.
export const INGREDIENTES = {
  hueso: {nom: 'Hueso de caldo', txt: 'Todavía se acuerda de la rodilla.', de: 'cSHv', q: 1},
  carne: {nom: 'Carne inquieta', txt: 'Si la dejas sola, se va.', de: 'zrGoqnE', q: 1},
  baba: {nom: 'Baba de limo', txt: 'Sabe a verde.', de: 'mw', q: 1},
  polvora: {nom: 'Pólvora molida', txt: 'Como la pimienta, pero con opinión.', de: 'kAK', q: 1},
  vidrio: {nom: 'Vidrio de santo', txt: 'Tenía cara de bueno. Ahora cruje.', de: 'PVMh', q: 2},
  ojo: {nom: 'Ojo sin dueño', txt: 'No le ganes a mirar. No pestañea.', de: 'OfaL', q: 2},
  pluma: {nom: 'Pluma de casco', txt: 'De alguien que marchaba muy derecho.', de: 'eDNg', q: 2},
  aji: {nom: 'Ají del infierno', txt: 'Allá abajo lo dan de postre.', de: 'dibFCu', q: 3},
  sal: {nom: 'Sal de jefe', txt: 'Lloran cuando creen que ya te fuiste.', de: '', q: 4},
};
export const ING = Object.keys(INGREDIENTES);
export const ingDe = (k) => ING.find((i) => INGREDIENTES[i].de.includes(k)) || NUM[k]?.suelta || null; // los de calabozo-b-*.mjs traen el suyo en NUM
// Cuánto cae: los grandes una de cada tres veces; los demás, cada vez más probable mientras no caiga nada.
export const CAE = {grande: 0.35, base: 0.05, racha: 0.012, grandes: 'GdouPOFXp'};
export function suelta(k, sequia, rng = Math.random) {
  const i = ingDe(k); if (!i) return null;
  return rng() < (CAE.grandes.includes(k) ? CAE.grande : CAE.base + CAE.racha * sequia) ? i : null;
}

const pc = (v) => Math.round(Math.abs(v) * 100), cora = (v) => (v === 0.5 ? 'medio corazón' : v === 1 ? '1 corazón' : `${String(v).replace('.', ',')} corazones`);
// ── Los doce platos ── pide: la receta exacta. pista: lo que dice el recetario antes de descubrirlo.
export const PLATOS = {
  reclamo: {nom: 'Guiso que reclama', q: 2, pide: ['carne', 'carne', 'polvora'], txt: 'Hay que masticarlo rápido, antes de que se dé cuenta.',
    pista: 'Dos porciones de algo que se va si lo dejas solo. Una pizca de algo con opinión.',
    ef: {dano: 1.3, max: -1}, bien: (e) => `Pegas un ${pc(e.dano - 1)} % más.`, mal: (e) => `Bajas con ${cora(-e.max)} menos.`},
  nadie: {nom: 'Caldo de nadie', q: 2, pide: ['hueso', 'hueso', 'carne'], txt: 'Nadie lo pidió. Nadie lo reconoce. Está buenísimo.',
    pista: 'Dos rodillas y algo que las persiga.',
    ef: {revive: 1, cura: 0.5}, bien: (e) => `La primera vez que caes, te levantas con ${cora(e.revive)}.`, mal: () => 'Los corazones del suelo curan la mitad.'},
  jalea: {nom: 'Jalea de cripta', q: 1, pide: ['baba', 'baba', 'hueso'], txt: 'Tiembla. Hace frío abajo, o te vio la cara.',
    pista: 'Mucho verde y algo firme para que no se escape del plato.',
    ef: {veneno: 0.3, rodarEspera: 1.3}, bien: (e) => `${pc(e.veneno)} % de envenenar con cada golpe.`, mal: (e) => `Rodar tarda un ${pc(e.rodarEspera - 1)} % más en volver.`},
  mecha: {nom: 'Albóndigas de mecha', q: 2, pide: ['polvora', 'polvora', 'carne'], txt: 'Se comen de lejos.',
    pista: 'Más opinión que carne. Hazte a un lado.',
    ef: {revienta: 1}, bien: () => 'Lo que matas revienta.', mal: () => 'La explosión no sabe quién eres tú.'},
  hambre: {nom: 'Cazuela del que vuelve', q: 2, pide: ['carne', 'hueso', 'baba'], txt: 'Llena un rato. Después pide otra cosa.',
    pista: 'Un poco de cada cosa que encuentras en la Cripta sin buscar.',
    ef: {hambre: 5, ayuno: 1}, bien: (e) => `Cada ${e.hambre} monstruos que matas, recuperas medio corazón.`, mal: () => 'Los corazones del suelo ya no te sirven.'},
  vitral: {nom: 'Flan de vitral', q: 3, pide: ['vidrio', 'vidrio', 'baba'], txt: 'Se corta solo. Y a ti también.',
    pista: 'Dos santos rotos y algo que los pegue.',
    ef: {cristalPiso: 1, golpe: 0.5}, bien: () => 'Un corazón de cristal al llegar a cada piso.', mal: (e) => `Cada golpe te quita ${cora(e.golpe)} más.`},
  copa: {nom: 'Ojo a la copa', q: 3, pide: ['ojo', 'ojo', 'vidrio'], txt: 'Te mira toda la cena. Al final le tomas cariño.',
    pista: 'Dos que no pestañean, servidos en algo que cruje.',
    ef: {mapa: 1, crit: 0.15, balas: 1.25}, bien: (e) => `Ves el mapa entero y +${pc(e.crit)} % de crítico.`, mal: (e) => `Todo te mira de vuelta: sus tiros van un ${pc(e.balas - 1)} % más rápido.`},
  sencillo: {nom: 'Sopa de sencillo', q: 2, pide: ['hueso', 'ojo', 'pluma'], txt: 'Suena cuando la revuelves. Son monedas. O dientes.',
    pista: 'Una rodilla, una mirada y algo de marchar derecho. Suena a plata.',
    ef: {monedas: 2, bota: 12}, bien: () => 'El doble de monedas.', mal: (e) => `Cada golpe que recibes te bota ${e.bota}.`},
  escabeche: {nom: 'Pluma en escabeche', q: 3, pide: ['pluma', 'pluma', 'ojo'], txt: 'Sabe a desfile. Da ganas de salir corriendo del desfile.',
    pista: 'Dos de casco, y alguien que mire si vienen.',
    ef: {rodarEspera: 0.65, rodarLejos: 1.3, dano: 0.85}, bien: (e) => `Ruedas más lejos y un ${pc(1 - e.rodarEspera)} % más seguido.`, mal: (e) => `Pegas un ${pc(1 - e.dano)} % menos.`},
  paila: {nom: 'Paila de trueno', q: 3, pide: ['aji', 'aji', 'polvora'], txt: 'No es que pique. Es que avisa tarde.',
    pista: 'Dos postres de allá abajo y un fósforo cerca.',
    ef: {espCarga: 0.5, espCuesta: 0.5}, bien: () => 'Tu especial se carga con la mitad de los golpes.', mal: (e) => `Usarla te cuesta ${cora(e.espCuesta)}. Nunca el último.`},
  jefe: {nom: 'Consomé de jefe', q: 4, pide: ['sal', 'hueso', 'carne'], txt: 'Se sirve frío, como corresponde.',
    pista: 'Una lágrima importante, con lo de siempre de la Cripta.',
    ef: {jefe: 1.4, resto: 0.85}, bien: (e) => `A los jefes les pegas un ${pc(e.jefe - 1)} % más.`, mal: (e) => `A todos los demás, un ${pc(1 - e.resto)} % menos.`},
  siempre: {nom: 'Lo de siempre', q: 4, pide: ['sal', 'sal', 'aji'], txt: 'Lo piden los que bajan sin despedirse.',
    pista: 'Dos lágrimas de dos importantes distintos. Y algo que justifique el llanto.',
    ef: {bendicion: 3, empieza: 0.5}, bien: (e) => `Eliges una bendición al bajar, y llega al nivel ${e.bendicion}.`, mal: (e) => `Empiezas con ${cora(e.empieza)} de vida.`},
};
// ── Lo que sale cuando no calza ── la misma mezcla da siempre lo mismo. También tienen algo bueno, aunque no lo parezca.
export const RAROS = {
  gris: {nom: 'Algo gris', q: 0, txt: 'Hace un ruido cuando no lo miras.', ef: {hipo: 9000, dano: 1.1},
    bien: (e) => `Pegas un ${pc(e.dano - 1)} % más. No se sabe por qué.`, mal: () => 'Te da hipo. El hipo elige para dónde.'},
  pure: {nom: 'Puré que respira', q: 0, txt: 'Inhala. No exhala nunca.', ef: {gas: 1, tienda: 2},
    bien: () => 'Al rodar sueltas una nube que marea a cualquiera.', mal: () => 'El tendero te cobra el doble. Por el olor.'},
  tortilla: {nom: 'Tortilla de error', q: 0, txt: 'Estaba así cuando llegó.', ef: {eructo: 1, cura: 0.5},
    bien: () => 'Cuando te pegan, eructas. Los de cerca salen volando.', mal: () => 'Los corazones del suelo te caen pesados: curan la mitad.'},
  muda: {nom: 'Sopa muda', q: 0, txt: 'Te duerme la boca. Después lo otro.', ef: {ciego: 1, dano: 1.2},
    bien: (e) => `No sientes nada: pegas un ${pc(e.dano - 1)} % más.`, mal: () => 'No sientes nada: no sabes cuánta vida te queda.'},
};
export const platoFogon = (k) => (Object.hasOwn(PLATOS, k) ? PLATOS[k] : Object.hasOwn(RAROS, k) ? RAROS[k] : null);
export const esRaro = (k) => Object.hasOwn(RAROS, k);
export const bienDe = (k) => { const p = platoFogon(k); return p ? p.bien(p.ef) : ''; }, malDe = (k) => { const p = platoFogon(k); return p ? p.mal(p.ef) : ''; };
// Si te salió de muerte (no se arrancó ni un alma de la olla), además bajas con un corazón de cristal.
export const DE_MUERTE = {cristal: 1, txt: 'Quedó de muerte: además bajas con un corazón de cristal.'};

// ── Mezclar ── el número de una mezcla no depende del orden.
const orden = (l) => l.map((k) => ING.indexOf(k)).sort((a, b) => a - b);
export const numMezcla = (l) => { const [a, b, c] = orden(l); return a * 100 + b * 10 + c; };
const DE_NUM = new Map(Object.entries(PLATOS).map(([k, p]) => [numMezcla(p.pide), k])), LR = Object.keys(RAROS);
export const mezclaOk = (l) => Array.isArray(l) && l.length === HORNADA && l.every((k) => ING.includes(k));
export const deNum = (n) => DE_NUM.get(n) || LR[(n * 7 + Math.floor(n / 10)) % LR.length];
export const quedaEn = (l) => deNum(numMezcla(l));
// Qué tan cerca estuvo de una receta que aún no conoces: cuántas cosas calzaban (0 a 2).
export function cerca(l, sabe) {
  let m = 0;
  for (const [k, p] of Object.entries(PLATOS)) { if (sabe.includes(k)) continue; const q = [...p.pide]; let n = 0; for (const i of l) { const j = q.indexOf(i); if (j >= 0) { q.splice(j, 1); n++; } } m = Math.max(m, Math.min(2, n)); }
  return m;
}

// ── Lo guardado ── d: despensa, r: recetas, m: mezclas raras ya probadas, sv: servido en el mesón, pl: comido (para la próxima bajada), n: platos hechos.
const ent = (v, t) => (Number.isFinite(v) && v > 0 ? Math.min(Math.floor(v), t) : 0);
export const limpiarPlato = (p) => (p && typeof p.k === 'string' && platoFogon(p.k) ? {k: p.k, ...(p.g ? {g: 1} : {})} : null);
export function limpiarFogon(x) {
  const d = {}; for (const k of ING) { const n = ent(x?.d?.[k], TOPE_DESPENSA); if (n) d[k] = n; }
  return {d, r: Object.keys(PLATOS).filter((k) => Array.isArray(x?.r) && x.r.includes(k)), m: Array.isArray(x?.m) ? [...new Set(x.m.filter((n) => Number.isInteger(n) && n >= 0 && n < 1000 && !DE_NUM.has(n)))].slice(0, 200) : [],
    sv: limpiarPlato(x?.sv), pl: limpiarPlato(x?.pl), n: ent(x?.n, 1e6)};
}
// Lo que juntó en un piso llega como total (repetirlo no suma): entra solo lo nuevo, con tope por piso y la sal solo donde hay jefe.
export function limpiarJunta(x) {
  const o = {}; if (!x || typeof x !== 'object') return o;
  for (const [p, l] of Object.entries(x).slice(-5)) { const q = {}; for (const k of ING) { const n = ent(l?.[k], TOPE_PISO); if (n) q[k] = n; } if (Number.isInteger(+p) && +p > 0) o[+p] = q; }
  return o;
}
export function juntar(fog, junta, piso, l, hayJefe) {
  const ya = junta[piso] || (junta[piso] = {}), nuevo = {}; let total = Object.values(ya).reduce((a, n) => a + n, 0);
  for (const k of ING) {
    const quiere = k === 'sal' ? (hayJefe ? Math.min(1, ent(l?.[k], 1)) : 0) : ent(l?.[k], TOPE_PISO), n = Math.min(quiere - (ya[k] || 0), TOPE_PISO - total);
    if (n <= 0) continue; ya[k] = (ya[k] || 0) + n; total += n; nuevo[k] = n; fog.d[k] = Math.min(TOPE_DESPENSA, (fog.d[k] || 0) + n);
  }
  return nuevo;
}
// Cocina: gasta lo que echaste y deja el plato en el mesón. null si no se puede (falta algo, o hay un plato sin comer).
export function cocinar(fog, l, g) {
  if (!mezclaOk(l) || fog.sv) return null;
  const c = {}; for (const k of l) c[k] = (c[k] || 0) + 1; if (Object.entries(c).some(([k, n]) => (fog.d[k] || 0) < n)) return null;
  for (const [k, n] of Object.entries(c)) { fog.d[k] -= n; if (!fog.d[k]) delete fog.d[k]; }
  const k = quedaEn(l), raro = esRaro(k), num = numMezcla(l), nuevo = raro ? !fog.m.includes(num) : !fog.r.includes(k), casi = raro ? cerca(l, fog.r) : 0;
  if (nuevo) (raro ? fog.m : fog.r).push(raro ? num : k);
  fog.sv = {k, ...(g ? {g: 1} : {})}; fog.n++;
  return {k, nuevo, raro, casi};
}
export const cercaFogon = (p) => p.map === FOGON.map && Math.hypot(p.x - FOGON.x, p.y - FOGON.y) < FOGON.r;
