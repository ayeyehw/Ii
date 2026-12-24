// Salas del Infierno hechas a mano: la cocina del Chef. Su regla: aquí todo se prende. Por el piso corren canaletas de aceite; si algo prende una punta
// (una lumbre que golpeas, un horno que sopla, un barril, alguien en llamas) el fuego camina por ellas de casilla en casilla. Le quema a quien esté
// encima, a ti o a ellos, y al rato el aceite vuelve a subir. Se arman igual que las de la Cripta (ver plaza-salas-cripta.mjs).
import {ponerSala, repartirSalas} from './plaza-salas-cripta.mjs';
import {MUEBLES_ESP} from './plaza-muebles.mjs';

// de la hoja calabozo/infierno-cocina.png: [x, y, ancho, alto]; caja: lo que estorba al caminar, medido desde la esquina del dibujo
export const HOJA_INF = {horno: [0, 0, 64, 58], horno1: [64, 0, 64, 58], caldero: [128, 0, 66, 56], caldero1: [0, 58, 66, 56], comedor: [66, 58, 114, 42], meson: [180, 58, 58, 38], parrilla: [0, 114, 46, 34], especiero: [46, 114, 50, 50], colgadero: [96, 114, 44, 52], carbon: [140, 114, 24, 25], taburete: [164, 114, 18, 17], canal: [0, 166, 16, 16]};
export const MUEBLES_INF = {horno: {w: 64, h: 58, caja: [1, 44, 62, 13]}, caldero: {w: 66, h: 56, caja: [4, 32, 58, 22]}, comedor: {w: 114, h: 42, caja: [1, 16, 112, 24]}, meson: {w: 58, h: 38, caja: [1, 18, 56, 18]}, parrilla: {w: 46, h: 34, caja: [1, 20, 44, 12]},
  especiero: {w: 50, h: 50, caja: [1, 34, 48, 14]}, colgadero: {w: 44, h: 52, caja: [1, 44, 42, 7]}, carbon: {w: 24, h: 25, caja: [2, 14, 19, 9]}, taburete: {w: 18, h: 17, caja: [2, 8, 14, 7]}, lumbre: {w: 21, h: 27, caja: [4, 19, 13, 7]}};
const d = (tipo, x, y) => ({tipo, x, y, f: (x * 7 + y * 3) % 5}), barril = (x, y) => [x, y, 'barril'], caja = (x, y) => [x, y, 'caja'];
// canaleta: de esquina en esquina, en casillas de 16
export function canaleta(...p) { const o = []; for (let i = 1; i < p.length; i++) { let [x, y] = p[i - 1]; const [a, b] = p[i]; for (;;) { if (!o.some((q) => q[0] === x && q[1] === y)) o.push([x, y]); if (x === a && y === b) break; x += Math.sign(a - x) * 16; y += Math.sign(b - y) * 16; } } return o; }
const junta = (...l) => { const o = []; for (const q of l.flat()) if (!o.some((e) => e[0] === q[0] && e[1] === q[1])) o.push(q); return o; };
// charcos: esquinas de los pozos de lava (58×57); sin ellos van los dos de siempre, arriba. e: [monstruo, x, y, oleada]
export const SALAS_INFIERNO = {
  fogones: {nom: 'La línea de fuego', // dos canaletas cruzan la sala: los formas en fila y prendes la lumbre
    aceite: junta(canaleta([96, 96], [272, 96]), canaleta([48, 176], [320, 176])), deco: [d('lumbre', 74, 80), d('lumbre', 338, 158), d('parrilla', 110, 104), d('parrilla', 228, 104), d('carbon', 30, 176)],
    e: [['i', 132, 76, 1], ['i', 252, 76, 1], ['e', 192, 108, 1], ['b', 100, 156, 1], ['b', 284, 156, 1], ['g', 192, 150, 1], ['d', 192, 82, 2], ['k', 60, 150, 2], ['k', 324, 132, 2], ['f', 340, 122, 2], ['z', 150, 190, 2], ['z', 234, 190, 2]]},
  horno: {nom: 'El horno', horno: true, charcos: [[306, 52], [20, 148]], // cada tanto sopla y el fuego hace todo el recorrido: tú decides quién está encima
    aceite: canaleta([96, 64], [96, 112], [272, 112], [272, 176], [112, 176]), deco: [d('horno', 72, 4), d('carbon', 142, 46), d('meson', 158, 132)],
    e: [['i', 230, 80, 1], ['i', 320, 180, 1], ['b', 140, 90, 1], ['b', 250, 150, 1], ['e', 192, 94, 1], ['c', 60, 122, 1], ['d', 300, 132, 2], ['g', 110, 152, 2], ['k', 192, 182, 2], ['k', 330, 122, 2], ['f', 46, 122, 2]]},
  carniceria: {nom: 'La carnicería', // cuatro tajos para cubrirse y dos canaletas a los costados del pasillo
    aceite: junta(canaleta([144, 80], [144, 176]), canaleta([224, 80], [224, 176])), deco: [d('meson', 80, 82), d('meson', 246, 82), d('meson', 80, 150), d('meson', 246, 150), d('colgadero', 82, 14), d('colgadero', 258, 14), d('lumbre', 142, 52), d('lumbre', 221, 52)], jarrones: [caja(344, 192), caja(40, 192), barril(60, 176), barril(324, 176)],
    e: [['d', 192, 96, 1], ['e', 192, 118, 1], ['i', 108, 134, 1], ['i', 276, 134, 1], ['b', 110, 198, 1], ['b', 274, 198, 1], ['z', 176, 140, 2], ['z', 208, 140, 2], ['e', 66, 134, 2], ['f', 318, 132, 2], ['g', 192, 90, 2]]},
  caldero: {nom: 'El caldero', centro: true, // pégale y rebalsa: el fuego sale por las cuatro canaletas a la vez
    aceite: junta(canaleta([48, 128], [144, 128]), canaleta([224, 128], [320, 128]), canaleta([176, 64], [176, 96]), canaleta([192, 64], [192, 96]), canaleta([176, 160], [176, 192]), canaleta([192, 160], [192, 192])), deco: [d('caldero', 159, 100), d('especiero', 92, 16), d('especiero', 242, 16)],
    e: [['i', 110, 96, 1], ['i', 274, 176, 1], ['e', 130, 116, 1], ['e', 254, 150, 1], ['b', 100, 176, 1], ['b', 284, 96, 1], ['k', 62, 176, 2], ['k', 322, 176, 2], ['d', 130, 176, 2], ['c', 254, 88, 2], ['z', 62, 134, 2], ['z', 322, 134, 2]]},
  despensa: {nom: 'La despensa', // un barril en cada esquina de la canaleta: uno prende a los demás
    aceite: canaleta([112, 80], [256, 80], [256, 176], [112, 176], [112, 80]), deco: [d('especiero', 98, 12), d('especiero', 236, 12), d('lumbre', 88, 118), d('carbon', 336, 176), d('carbon', 314, 184), d('carbon', 28, 180)], jarrones: [barril(102, 100), barril(282, 100), barril(102, 186), barril(282, 186), barril(192, 98), caja(340, 122), caja(44, 122)],
    e: [['e', 150, 132, 1], ['e', 234, 132, 1], ['i', 192, 124, 1], ['b', 150, 158, 1], ['b', 234, 158, 1], ['z', 192, 150, 1], ['i', 306, 146, 2], ['g', 60, 146, 2], ['d', 192, 112, 2], ['k', 312, 132, 2], ['f', 60, 162, 2]]},
  lagos: {nom: 'Los dos lagos', charcos: [[86, 72], [240, 72], [86, 140], [240, 140]], // lava a los dos lados y un paso angosto al medio, con la canaleta por el centro
    aceite: junta(canaleta([176, 80], [176, 176]), canaleta([192, 80], [192, 176])), deco: [d('lumbre', 152, 60), d('lumbre', 211, 60)], jarrones: [caja(40, 74), caja(344, 74), caja(44, 194), caja(340, 194)],
    e: [['i', 62, 96, 1], ['i', 322, 176, 1], ['e', 192, 96, 1], ['z', 192, 120, 1], ['z', 176, 140, 1], ['b', 322, 96, 1], ['b', 62, 176, 1], ['f', 330, 80, 2], ['d', 192, 90, 2], ['k', 160, 130, 2], ['k', 226, 130, 2], ['g', 60, 116, 2]]},
  caracol: {nom: 'El caracol', charcos: [], // una sola canaleta enrollada: el fuego tarda en llegar al centro, y eso se puede calcular
    aceite: canaleta([64, 80], [304, 80], [304, 176], [96, 176], [96, 112], [272, 112], [272, 144], [128, 144]), deco: [d('lumbre', 42, 66), d('carbon', 330, 46), d('colgadero', 104, 6), d('colgadero', 236, 6)],
    e: [['e', 192, 128, 1], ['i', 224, 128, 1], ['i', 160, 128, 1], ['b', 120, 96, 1], ['b', 264, 96, 1], ['g', 330, 160, 1], ['z', 192, 162, 1], ['d', 240, 128, 2], ['k', 60, 176, 2], ['k', 330, 96, 2], ['c', 192, 96, 2], ['f', 60, 160, 2]]},
  comedor: {nom: 'El comedor', centro: true, // la mesa puesta, los invitados alrededor y la canaleta dando la vuelta
    aceite: canaleta([96, 80], [272, 80], [272, 176], [96, 176], [96, 80]), deco: [d('comedor', 135, 100), d('taburete', 150, 90), d('taburete', 183, 90), d('taburete', 216, 90), d('taburete', 150, 144), d('taburete', 183, 144), d('taburete', 216, 144), d('lumbre', 70, 160), d('lumbre', 293, 160)],
    e: [['d', 122, 132, 1], ['i', 159, 88, 1], ['i', 225, 88, 1], ['e', 262, 132, 1], ['b', 159, 168, 1], ['b', 225, 168, 1], ['z', 192, 170, 1], ['g', 60, 132, 2], ['f', 324, 132, 2], ['k', 60, 190, 2], ['k', 324, 190, 2], ['z', 192, 86, 2]]},
  punta: {nom: 'Hora punta', charcos: [], // el mesón, la campanilla y los pedidos que no paran: cuatro tandas cortas, una detrás de otra
    aceite: canaleta([64, 144], [304, 144]), deco: [d('meson', 62, 72), d('meson', 122, 72), d('meson', 264, 72), d('gonI', 208, 70), d('pizarra', 30, 52), d('lumbre', 40, 128), d('lumbre', 324, 128), d('taburete', 84, 118), d('taburete', 144, 118), d('taburete', 284, 118)], jarrones: [caja(340, 74), caja(44, 196), barril(340, 196)],
    e: [['z', 100, 164, 1], ['z', 284, 164, 1], ['i', 91, 70, 1], ['i', 293, 70, 1], ['b', 150, 176, 2], ['b', 234, 176, 2], ['e', 192, 112, 2], ['k', 60, 176, 3], ['k', 324, 176, 3], ['i', 160, 68, 3], ['d', 192, 118, 4], ['g', 110, 190, 4], ['f', 293, 70, 4]]},
  carnes: {nom: 'La cámara de carnes', charcos: [[20, 148], [306, 148]], // ocho ganchos hacen de cortina: se oye a alguien al otro lado antes de verlo
    aceite: junta(canaleta([48, 112], [336, 112])), deco: [d('colgadero', 48, 46), d('colgadero', 100, 46), d('colgadero', 240, 46), d('colgadero', 292, 46), d('colgadero', 90, 128), d('colgadero', 136, 128), d('colgadero', 204, 128), d('colgadero', 250, 128), d('lumbre', 152, 78), d('lumbre', 211, 78)], jarrones: [caja(192, 76), barril(92, 200), barril(292, 200)],
    e: [['b', 70, 86, 1], ['b', 314, 86, 1], ['d', 192, 100, 1], ['z', 112, 150, 1], ['z', 272, 150, 1], ['e', 120, 84, 1], ['i', 262, 84, 2], ['g', 130, 194, 2], ['k', 60, 134, 2], ['k', 324, 134, 2], ['c', 152, 198, 2], ['b', 250, 194, 2]]},
  banquete: {nom: 'El banquete', elite: true, charcos: [[20, 52], [306, 52], [20, 148], [306, 148]], // el plato fuerte sale con guarnición: cuatro lumbres, cuatro pozos y un anillo de aceite
    aceite: canaleta([112, 80], [256, 80], [256, 176], [112, 176], [112, 80]), deco: [d('lumbre', 88, 64), d('lumbre', 275, 64), d('lumbre', 88, 168), d('lumbre', 275, 168), d('parrilla', 126, 40), d('parrilla', 212, 40)],
    e: [['d', 192, 120, 1], ['e', 160, 130, 1], ['e', 224, 130, 1], ['z', 150, 150, 1], ['z', 234, 150, 1], ['v', 192, 98, 2], ['d', 192, 150, 2], ['i', 150, 110, 2], ['b', 234, 110, 2]]},
};
export const salasInfierno = (m, base, n) => repartirSalas(m, base, n, {tabla: SALAS_INFIERNO, muebles: {...MUEBLES_INF, ...MUEBLES_ESP}, elite: 'banquete', sal: 7411});

// ---------- el aceite ----------
// anda: ms que tarda en pasar a la casilla del lado; arde: cuánto dura encendida; vuelve: cuánto tarda en subir el aceite otra vez; horno: cada cuánto sopla
export const ACEITE = {anda: 95, muerde: 130, arde: 1500, vuelve: 4200, horno: 7200, sopla: 700, cerca: 24, dano: 0.25, quema: 0.24};
export const vecinasDe = (cel) => cel.map(([x, y]) => cel.map((q, i) => i).filter((i) => Math.abs(cel[i][0] - x) + Math.abs(cel[i][1] - y) === 16));
// por dónde sigue la canaleta en cada casilla: 1 arriba, 2 derecha, 4 abajo, 8 izquierda (elige el dibujo)
export const formaDe = (cel) => cel.map(([x, y]) => [[0, -16], [16, 0], [0, 16], [-16, 0]].reduce((m, [a, b], k) => m | (cel.some((q) => q[0] === x + a && q[1] === y + b) ? 1 << k : 0), 0));
export function crearAceite(cel = []) {
  const vec = vecinasDe(cel), t0 = cel.map(() => -1e9), paso = cel.map(() => true);
  const edad = (i, now) => now - t0[i], lista = (i, now) => edad(i, now) >= ACEITE.arde + ACEITE.vuelve;
  return {cel, edad, lista,
    prende(i, now) { if (!cel[i] || !lista(i, now)) return false; t0[i] = now; paso[i] = false; return true; },
    cercaDe(x, y, r = ACEITE.cerca) { return cel.map((q, i) => [Math.hypot(q[0] + 8 - x, q[1] + 8 - y), i]).filter((q) => q[0] < r).sort((a, b) => a[0] - b[0]).map((q) => q[1]); },
    camina(now) { let n = 0; for (let i = 0; i < cel.length; i++) if (!paso[i] && edad(i, now) >= ACEITE.anda) { paso[i] = true; for (const j of vec[i]) if (this.prende(j, t0[i] + ACEITE.anda)) n++; } return n; },
    quema: (x, y, now) => cel.some(([a, b], i) => edad(i, now) > ACEITE.muerde && edad(i, now) < ACEITE.arde - 150 && x > a - 1 && x < a + 17 && y > b && y < b + 17),
    nivel: (i, now) => { const e = edad(i, now); return e < ACEITE.arde ? 1 - e / ACEITE.arde : Math.min(1, (e - ACEITE.arde) / ACEITE.vuelve); },
  };
}
