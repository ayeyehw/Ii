// La Guarida larga: piezas hechas a mano, de distinto tamaño, unidas por puertas como las salas de siempre.
// Reglas puras, compartidas por el servidor y el navegador: con la misma semilla los dos arman el mismo tramo.
// El tramo 1 es el piso 21 (el primero de la etapa guarida): vestíbulo con fogata, Pasillo de los faroles,
// Sala de pelea y la Flor, con una sala escondida que cuelga del pasillo (al norte o al sur).
import {azar, geoSala} from './plaza-salas.mjs';

// Un grupo dormido: sus miembros se paran alrededor del centro, en el orden de pack.k.
const OFS = [[0, 0], [-22, 12], [22, 12], [0, 26]];
export const miembrosDe = (pack) => [...pack.k].map((k, i) => ({k, x: pack.x + OFS[i][0], y: pack.y + OFS[i][1]}));

// Grupos dormidos del pasillo: esperan quietos. Un grupo despierta cuando alguien entra en su vista (VISTA px de
// cualquiera de sus miembros), cuando le pegan o cuando despierta un grupo vecino (centros a VECINO px o menos, en cadena).
export const VISTA = 150, VECINO = 200;
export const enVista = (miembros, jugadores, r = VISTA) => miembros.some((m) => jugadores.some((j) => Math.hypot(m.x - j.x, m.y - j.y) <= r));
// Los despiertos de antes, los tocados ahora y todos los que se alcanzan desde un tocado saltando de vecino en vecino.
export function despiertan(centros, despiertos, toques) {
  const out = new Set(despiertos), visto = new Set(), cola = [];
  for (const i of toques) if (!visto.has(i)) { visto.add(i); cola.push(i); }
  while (cola.length) {
    const i = cola.shift(); out.add(i);
    centros.forEach((c, j) => { if (!visto.has(j) && Math.hypot(c.x - centros[i].x, c.y - centros[i].y) <= VECINO) { visto.add(j); cola.push(j); } });
  }
  return out;
}

// «las celdas de 3×2 desde [x, y]»: el formato de 16×16 de las grietas de siempre, fila por fila
const celdas = (x, y, nx, ny) => { const out = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) out.push([x + 16 * i, y + 16 * j]); return out; };

// Pasillo de los faroles: dos versiones. Cada una tiene una sola pareja de grupos que se despiertan entre sí
// (A: 1 y 2; B: 2 y 3). `puerta` es la x de la puerta que lleva a la escondida (arriba o abajo).
const PASILLOS = [
  {w: 1152, h: 256, puerta: 640, packs: [{x: 330, y: 150, k: 'LLqh'}, {x: 560, y: 116, k: 'hqEL'}, {x: 700, y: 180, k: 'LEqh'}, {x: 1000, y: 140, k: 'hLLE'}],
    hielo: [[420, 90, 96, 60], [820, 170, 112, 44]], grietas: celdas(560, 200, 2, 2), pilares: [[220, 100], [470, 196], [900, 96]]},
  {w: 1344, h: 224, puerta: 760, packs: [{x: 300, y: 110, k: 'qqL'}, {x: 500, y: 170, k: 'LhLq'}, {x: 740, y: 120, k: 'EqLh'}, {x: 900, y: 160, k: 'hEq'}, {x: 1180, y: 126, k: 'LLEq'}],
    hielo: [[580, 76, 120, 52], [1010, 150, 96, 46]], grietas: celdas(600, 160, 3, 2), pilares: [[400, 100], [650, 140], [1090, 100]]},
];
const PELEAS = [
  {w: 384, h: 224, monstruos: [...'qqhLLEE'], hielo: [[160, 150, 64, 40]]},
  {w: 448, h: 288, monstruos: [...'qhhLLqE'], grietas: celdas(208, 150, 2, 2), pilares: [[120, 110], [328, 110]]},
];

// El espejo da vuelta la pieza de arriba abajo, alrededor de la línea del medio del suelo. Siempre se entra por el
// oeste: un espejo izquierda↔derecha dejaría los grupos del fondo justo en la entrada.
function espejo(p) {
  const g = geoSala(p), Y = g.Y0 + g.Y1, o = {...p};
  if (p.packs) o.packs = p.packs.map((q) => ({...q, y: Y - q.y}));
  if (p.hielo) o.hielo = p.hielo.map(([x, y, w, h]) => [x, Y - y - h, w, h]);
  if (p.grietas) o.grietas = p.grietas.map(([x, y]) => [x, Y - y - 16]);
  if (p.pilares) o.pilares = p.pilares.map(([x, y]) => [x, Y - y]);
  if (p.pinchos) o.pinchos = p.pinchos.map(([x, y, gr]) => [x, Y - y - 16, gr]);
  if (p.bolas) o.bolas = p.bolas.map((b) => ({...b, y0: Y - b.y0, y1: Y - b.y1}));
  for (const k of ['interruptor', 'tele']) if (p[k]) o[k] = [p[k][0], Y - p[k][1]];
  for (const k of ['lava', 'puentes', 'rocas']) if (p[k]) o[k] = p[k].map(([x, y, w, h]) => [x, Y - y - h, w, h]);
  if (p.cae) { const [x, y, w, h] = p.cae; o.cae = [x, Y - y - h, w, h]; }
  if (p.geiseres) o.geiseres = p.geiseres.map((q) => ({...q, y: Y - q.y}));
  return o;
}

const sala = (id, gx, gy, dist, tipo, extra) => ({id, gx, gy, dist, tipo, w: 384, h: 224, tema: 'piedra', pilares: [], jarrones: [], monstruos: [], ...extra});

// ---------- tramo 2: el Taller (laboratorio) ----------
// Bolas de energía que ruedan: cada carril (x) suelta una bola en y0 cada `cada` ms (corrida `fase`), que rueda a
// `vel` px/s hasta y1 y revienta. Radio BOLA_R. Las púas suben a ritmo por grupo g (0..3); las troneras disparan del muro.
export const BOLA_R = 6;
const banda = (x, y0, y1, gr, paso = 16) => { const out = []; for (let y = y0; y + 16 <= y1; y += paso) out.push([x, y, gr], [x + 16, y, gr]); return out; };
const fila = (x0, x1, y, gr0) => { const out = []; for (let x = x0, i = 0; x + 16 <= x1; x += 32, i++) out.push([x, y, (gr0 + i) % 4]); return out; };
const carril = (x, Y0, Y1, cada, vel, fase) => ({x, y0: Y0 - 8, y1: Y1 + 2, cada, vel, fase});
// Pasillo de las púas: bandas de púas que cruzan el pasillo (suben juntas, la de al lado a destiempo) y troneras.
const PUAS = [
  {w: 1152, h: 224, tele: [520, 196], packs: [{x: 300, y: 100, k: 'KEEF'}, {x: 580, y: 140, k: 'EKFE'}, {x: 760, y: 96, k: 'FEKE'}, {x: 1000, y: 130, k: 'KKEF'}, {x: 1080, y: 170, k: 'EFKE'}],
    pinchos: [...banda(440, 60, 204, 0), ...banda(880, 60, 204, 2)], troneras: [360, 640, 940], pilares: [[220, 100], [700, 190]]},
  {w: 1344, h: 224, tele: [760, 76], packs: [{x: 320, y: 150, k: 'EKEF'}, {x: 560, y: 100, k: 'KFEE'}, {x: 820, y: 150, k: 'EEKF'}, {x: 1060, y: 110, k: 'FKEE'}, {x: 1220, y: 140, k: 'KFEK'}],
    pinchos: [...banda(450, 60, 204, 1), ...banda(690, 60, 204, 3), ...banda(950, 60, 204, 0)], troneras: [400, 700, 1000, 1160], pilares: [[230, 110], [1150, 190]]},
];
// Pasillo del interruptor: grupos, después carriles de bolas y al fondo el interruptor que abre la reja.
const INTERRUPTOR = [
  {w: 1216, h: 256, tele: [420, 80], packs: [{x: 280, y: 120, k: 'KEFE'}, {x: 430, y: 180, k: 'EEKF'}, {x: 580, y: 100, k: 'FKEE'}, {x: 720, y: 170, k: 'EKFK'}, {x: 380, y: 100, k: 'KEFE'}],
    bolas: [carril(820, 60, 236, 1800, 110, 0), carril(890, 60, 236, 1600, 110, 600), carril(960, 60, 236, 2000, 110, 1200)], interruptor: [1100, 148], pilares: [[200, 200], [1100, 90]]},
  {w: 1344, h: 224, tele: [440, 196], packs: [{x: 320, y: 100, k: 'EKEF'}, {x: 560, y: 150, k: 'KFFE'}, {x: 780, y: 110, k: 'EKFE'}, {x: 980, y: 150, k: 'KEEF'}, {x: 880, y: 90, k: 'FKEE'}],
    bolas: [carril(1080, 60, 204, 1500, 120, 0), carril(1150, 60, 204, 1700, 120, 800)], interruptor: [1260, 132], pilares: [[230, 180], [660, 190]]},
];
// Sala de pruebas: pelea con todas las trampas del tramo a la vez.
const PRUEBAS = [
  {w: 448, h: 288, monstruos: [...'KKEEFFEKEFEKFE'], pinchos: [...banda(120, 76, 252, 0, 32), ...banda(304, 76, 252, 2, 32)], troneras: [100, 220, 340],
    bolas: [carril(212, 60, 268, 2200, 100, 0)], pilares: []},
  {w: 448, h: 288, monstruos: [...'KEFKEFEKEFEFKE'], pinchos: fila(64, 400, 200, 0), troneras: [160, 280],
    bolas: [carril(140, 60, 268, 2000, 100, 0), carril(300, 60, 268, 2000, 100, 1000)], pilares: [[90, 96], [358, 96]]},
];
function tramoTaller(semilla) {
  const r = azar(semilla), pv = r() < 0.5 ? 0 : 1, iv = r() < 0.5 ? 0 : 1, ev = r() < 0.5 ? 0 : 1, mp = r() < 0.5, mi = r() < 0.5, me = r() < 0.5, enPuas = r() < 0.5;
  let pu = structuredClone(PUAS[pv]), it = structuredClone(INTERRUPTOR[iv]), pr = structuredClone(PRUEBAS[ev]);
  if (mp) pu = espejo(pu);
  if (mi) it = espejo(it);
  if (me) pr = espejo(pr);
  if (enPuas) delete it.tele; else delete pu.tele; // un solo teletransporte: la semilla elige de qué pasillo
  return {seed: semilla, maz: 'guarida', mundo: 'taller', larga: true, inicio: 0, jefe: 3, salas: [
    sala(0, 0, 1, 0, 'entrada', {fogata: [192, 104], pilares: [[112, 112], [272, 112]]}),
    sala(1, 1, 1, 1, 'pasillo', pu),
    sala(2, 2, 1, 2, 'pasillo', it),
    sala(3, 3, 1, 3, 'pruebas', pr),
    sala(4, 1, 3, 2, 'secreta', {cofre: true, vuelta: [192, 170]}), // sin puertas: se llega y se vuelve por teletransporte
  ]};
}

// ---------- tramo 3: las Fraguas ----------
// lava: rectángulos que no se pisan (te queman y te devuelven al último suelo firme); puentes: suelo firme encima de
// la lava; rocas: zonas donde caen rocas con aviso; geiseres: avisan y escupen fuego cada `cada` ms (corrida `fase`);
// cae: el puente angosto a la escondida, que se cae detrás de ti. `puerta` es la x de la puerta de la escondida.
const LAVA = [
  {w: 1280, h: 256, puerta: 1096, packs: [{x: 300, y: 110, k: 'FKEC'}, {x: 600, y: 100, k: 'EKFE'}, {x: 640, y: 180, k: 'CEKF'}, {x: 940, y: 130, k: 'KFEC'}, {x: 1180, y: 164, k: 'EFKE'}],
    lava: [[400, 60, 96, 66], [400, 172, 96, 64], [760, 60, 80, 176], [1040, 60, 112, 64]], puentes: [[760, 130, 80, 36]], cae: [1080, 60, 32, 64],
    rocas: [[520, 70, 200, 156], [880, 70, 140, 156]], pilares: [[240, 190], [1220, 96]]},
  {w: 1408, h: 224, puerta: 1228, packs: [{x: 300, y: 100, k: 'FECK'}, {x: 660, y: 140, k: 'EKFE'}, {x: 840, y: 100, k: 'KCEF'}, {x: 1100, y: 140, k: 'EFKE'}, {x: 1320, y: 120, k: 'CKEF'}],
    lava: [[480, 60, 80, 144], [920, 60, 80, 144], [700, 60, 80, 50], [1180, 60, 96, 60]], puentes: [[480, 116, 80, 32], [920, 84, 80, 32]], cae: [1212, 60, 32, 60],
    rocas: [[600, 70, 300, 124], [1020, 70, 140, 124]], pilares: [[230, 170], [1060, 80]]},
];
// Sala de puentes: pelea alrededor (y encima) de un lago de lava, con géiseres.
const PUENTES = [
  {w: 448, h: 288, monstruos: [...'FKECEKFEC'], lava: [[150, 110, 148, 108]], puentes: [[150, 148, 148, 32], [208, 110, 32, 108]],
    geiseres: [{x: 96, y: 96, cada: 3200, fase: 0}, {x: 352, y: 232, cada: 3200, fase: 1600}, {x: 352, y: 96, cada: 4000, fase: 800}], pilares: []},
  {w: 448, h: 288, monstruos: [...'KEFCKEFCE'], lava: [[120, 90, 208, 50], [120, 188, 208, 50], [120, 140, 56, 48], [272, 140, 56, 48]], puentes: [[120, 148, 56, 32], [272, 148, 56, 32]],
    geiseres: [{x: 224, y: 164, cada: 3000, fase: 0}, {x: 70, y: 100, cada: 3600, fase: 1200}, {x: 380, y: 230, cada: 3600, fase: 2400}], pilares: []},
];
// La sala del Gólem: lava solo en los bordes (la embestida se para antes).
const GOLEM = [
  {w: 448, h: 288, lava: [[26, 60, 396, 24], [26, 244, 396, 24]]},
  {w: 448, h: 288, lava: [[26, 60, 80, 60], [342, 60, 80, 60], [26, 208, 80, 60], [342, 208, 80, 60]]},
];
function tramoFraguas(semilla) {
  const r = azar(semilla), lv = r() < 0.5 ? 0 : 1, pv = r() < 0.5 ? 0 : 1, gv = r() < 0.5 ? 0 : 1, ml = r() < 0.5, mp = r() < 0.5;
  let {puerta, ...pas} = structuredClone(LAVA[lv]), pu = structuredClone(PUENTES[pv]);
  if (ml) pas = espejo(pas);
  if (mp) pu = espejo(pu);
  const norte = !ml; // el puente que cae cuelga del muro de arriba; en espejo, del de abajo
  return {seed: semilla, maz: 'guarida', mundo: 'fraguas', larga: true, inicio: 0, jefe: 3, salas: [
    sala(0, 0, 1, 0, 'entrada', {fogata: [192, 104], pilares: [[112, 112], [272, 112]]}),
    sala(1, 1, 1, 1, 'pasillo', {...pas, [norte ? 'pn' : 'ps']: puerta}),
    sala(2, 2, 1, 2, 'puentes', pu),
    sala(3, 3, 1, 3, 'semijefe', {...structuredClone(GOLEM[gv]), semi: 'golem'}),
    sala(4, 1, norte ? 0 : 2, 2, 'secreta', {cofre: true}),
  ]};
}

// El tramo n de la Guarida (tramos 1, 2 y 3). La semilla elige la versión del pasillo y de la pelea,
// si van en espejo y de qué lado del pasillo cuelga la escondida; el orden del tramo no cambia.
export function tramoGuarida(semilla, n = 1) {
  if (n === 2) return tramoTaller(semilla);
  if (n === 3) return tramoFraguas(semilla);
  if (n === 4) return {seed: semilla, maz: 'guarida', mundo: 'fraguas', larga: true, inicio: 0, jefe: 1, salas: [ // el piso del Coloso: la última fogata y su arena
    sala(0, 0, 1, 0, 'entrada', {fogata: [192, 104], pilares: [[112, 112], [272, 112]]}),
    sala(1, 1, 1, 1, 'jefe', {w: 576, h: 448, coloso: true}),
  ]};
  if (n !== 1) throw new Error('tramo ' + n);
  const r = azar(semilla), pv = r() < 0.5 ? 0 : 1, ev = r() < 0.5 ? 0 : 1, mp = r() < 0.5, me = r() < 0.5, norte = r() < 0.5;
  let {puerta, ...pas} = structuredClone(PASILLOS[pv]), pel = structuredClone(PELEAS[ev]); // copias: el juego no toca las tablas
  if (mp) pas = espejo(pas);
  if (me) pel = espejo(pel);
  return {seed: semilla, maz: 'guarida', mundo: 'guarida', larga: true, inicio: 0, jefe: 3, salas: [
    sala(0, 0, 1, 0, 'entrada', {fogata: [192, 104], pilares: [[112, 112], [272, 112]]}),
    sala(1, 1, 1, 1, 'pasillo', {...pas, [norte ? 'pn' : 'ps']: puerta}),
    sala(2, 2, 1, 2, 'pelea', pel),
    sala(3, 3, 1, 3, 'semijefe', {w: 448, h: 288, semi: 'flor', pilares: [[90, 96], [358, 96]]}),
    sala(4, 1, norte ? 0 : 2, 2, 'secreta', {cofre: true}),
  ]};
}

// Caídas: se perdonan tres; a la cuarta se acaba la vuelta.
export const CAIDAS_MAX = 3;
export const trasCaida = (caidas) => ({caidas: caidas + 1, fin: caidas + 1 > CAIDAS_MAX});

// ---------- premios de la Guarida larga (paso 5) ----------
// La nota sale de las caídas (las cuenta el teléfono) y del tiempo jugado que mide el servidor.
export const NOTAS = {S: {caidas: 0, ms: 12 * 60000, tiradas: 4, cristales: 5}, A: {caidas: 1, ms: 16 * 60000, tiradas: 3, cristales: 4}, B: {caidas: 2, ms: 25 * 60000, tiradas: 2, cristales: 3}, C: {caidas: 99, ms: Infinity, tiradas: 1, cristales: 2}};
export const ORDEN_NOTA = ['S', 'A', 'B', 'C'];
export const notaGuarida = (ms, caidas) => ORDEN_NOTA.find((k) => caidas <= NOTAS[k].caidas && ms < NOTAS[k].ms) || 'C';
export const PIEZAS_COLOSO = ['martillo', 'anillo', 'capa'];
export const PROB_PIEZA = 0.12, SEGURO_PIEZA = 10, PROB_MASCOTA = 0.01;
// rareza de la pieza según la nota: [azul (q3), morado (q4), naranja (q5)] en %
export const RAREZA_NOTA = {S: [30, 50, 20], A: [50, 42, 8], B: [75, 25, 0], C: [100, 0, 0]};
const rareza = (nota, x) => { const [a, m] = RAREZA_NOTA[nota]; return x * 100 < a ? 3 : x * 100 < a + m ? 4 : 5; };
// El cofre grande (una vez al día): tantas tiradas como la nota; cada una trae una pieza del set (12 %, primero las que
// faltan) o un premio menor. Tras 10 cofres sin pieza, la primera tirada la trae sí o sí. Siempre los cristales seguros.
export function cofreGrande(nota, tiene = {}, sinPieza = 0, rnd = Math.random) {
  const n = NOTAS[nota] || NOTAS.C, tiradas = [];
  let salio = false;
  for (let i = 0; i < n.tiradas; i++) {
    const forzada = i === 0 && sinPieza >= SEGURO_PIEZA, r = rnd();
    if (forzada || r < PROB_PIEZA) {
      const q = rareza(nota in RAREZA_NOTA ? nota : 'C', rnd()), faltan = PIEZAS_COLOSO.filter((k) => !tiene[k]), de = faltan.length ? faltan : PIEZAS_COLOSO;
      const pieza = de[Math.min(de.length - 1, Math.floor(rnd() * de.length))];
      tiradas.push({k: 'pieza', pieza, q}); tiene = {...tiene, [pieza]: Math.max(tiene[pieza] || 0, q)}; salio = true;
    } else {
      const x = rnd();
      tiradas.push(x < 1 / 6 ? {k: 'material', mat: 'petalo', n: 2} : x < 1 / 3 ? {k: 'material', mat: 'nucleo', n: 2} : x < 2 / 3 ? {k: 'cristales', n: 2} : {k: 'monedas', n: 30});
    }
  }
  return {nota, tiradas, cristales: n.cristales, sinPieza: salio ? 0 : sinPieza + 1};
}
// Cada vuelta ganada: los materiales de los semijefes, el trofeo y el título la primera vez, y el 1 % de la mascota rara.
export const premioVuelta = (g, rnd = Math.random) => ({petalo: 1, nucleo: 1, trofeo: !g.vencedor, titulo: !g.vencedor, mascota: !g.mascota && rnd() < PROB_MASCOTA});
// Lo que la Guarida guarda en el perfil: piezas del set (calidad), materiales, el seguro, el día del cofre grande y las marcas.
const entero = (v, max) => (Number.isInteger(v) && v > 0 ? Math.min(v, max) : 0);
export function limpiarGuPerfil(g) {
  g = g && typeof g === 'object' ? g : {};
  const set = {}; for (const k of PIEZAS_COLOSO) { const q = g.set?.[k]; if (Number.isInteger(q) && q >= 3 && q <= 5) set[k] = q; }
  return {set, mat: {petalo: entero(g.mat?.petalo, 9999), nucleo: entero(g.mat?.nucleo, 9999)}, sinPieza: entero(g.sinPieza, 99), cofreDia: typeof g.cofreDia === 'string' ? g.cofreDia.slice(0, 10) : '', vencedor: !!g.vencedor, mascota: !!g.mascota};
}
