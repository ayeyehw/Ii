// El piso, los muros, las ventanas y el altillo de cualquier plano de la casa, armados por tramos a partir de sus casillas.
// Los muros que dan al borde de la pieza son altos; los de adentro (el pasillo del estudio, el rincón de la ele) llegan al
// friso para que no tapen. La cuadrada sale igual a la pieza de siempre.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {celdasDe, planoDe} from '../casa-core.mjs';

// medidas: {C, K, H, T, FR, VEN0, SX, SZ, id}; malla y caja son las de la escena; D: los materiales de la pared; padre: el grupo.
export function armarPisoPlano({medidas: {C, SX, SZ, id}, malla, piso, canto, padre}) {
  const P = planoDe(id), xDe = (i) => -SX + i * C, zDe = (j) => -SZ + j * C;
  // una caja por zona, con la textura corrida en toda la pieza; lo de arriba del altillo es una caja más alta
  const losa = (i, j, w, h, y) => {
    const g = new THREE.BoxGeometry(w * C, 0.1 + y, h * C).translate(xDe(i) + w * C / 2, (y - 0.1) / 2, zDe(j) + h * C / 2), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
    for (let k = 0; k < p.count; k++) if (n.getY(k) > 0.5) uv.setXY(k, (p.getX(k) + SX) / (2 * SX), 1 - (p.getZ(k) + SZ) / (2 * SZ));
    malla(g, [canto, canto, piso, canto, canto, canto], {padre});
  };
  for (const [i, j, w, h] of P.zonas) {
    const f = P.alto?.filas || 0;
    if (f) losa(i, j, w, f, P.alto.y);
    losa(i, j + f, w, h - f, 0);
  }
}

export function armarMurosPlano({medidas: {C, K, H, T, FR, VEN0, SX, SZ, id}, malla, caja, D, noche, padre}) {
  const P = planoDe(id), celdas = celdasDe(id), hay = (i, j) => celdas.has(i + ',' + j), xDe = (i) => -SX + i * C, zDe = (j) => -SZ + j * C;
  const {papel, corte, fuera, tapa, moldura: mo, friso: fr} = D, y0v = VEN0.y0 * K, y1v = VEN0.y1 * K, HB = FR + 0.03;
  // ---- el muro del fondo, con sus ventanas
  const zb = -SZ - T / 2, XA = -SX - T, XB = SX + T, yv = (y0v + y1v) / 2, hv = y1v - y0v;
  caja(XB - XA, y0v, T, [0, y0v / 2, zb], [fuera, fuera, corte, fuera, papel, fuera], 'z', padre);
  caja(XB - XA, H - y1v, T, [0, (H + y1v) / 2, zb], [fuera, fuera, tapa, corte, papel, fuera], 'z', padre);
  let x = XA;
  for (const v of P.ventanas) { const a = xDe(v[1]) - VEN0.w * K / 2; caja(a - x, hv, T, [(x + a) / 2, yv, zb], [corte, x === XA ? fuera : corte, corte, corte, papel, fuera], 'z', padre); x = a + VEN0.w * K; }
  caja(XB - x, hv, T, [(x + XB) / 2, yv, zb], [fuera, corte, corte, corte, papel, fuera], 'z', padre);
  caja(2 * SX, FR, 0.02, [0, FR / 2, -SZ + 0.01], [mo, mo, mo, mo, fr, mo], 'z', padre);
  malla(new RoundedBoxGeometry(2 * SX, 0.05 * K, 0.045, 2, 0.01), mo, {pos: [0, FR, -SZ + 0.022], padre});
  malla(new RoundedBoxGeometry(2 * SX, 0.12 * K, 0.035, 2, 0.008), mo, {pos: [0, 0.06 * K, -SZ + 0.035], padre});
  // ---- los costados: sg = 1 mira a la derecha (muro izquierdo), -1 a la izquierda
  for (const sg of [1, -1]) for (let i = 0; i < P.w; i++) {
    const borde = (j) => hay(i, j) && !hay(i - sg, j);
    for (let j = 0; j < P.h; j++) {
      if (!borde(j) || (j && borde(j - 1))) continue;
      let k = j; while (borde(k + 1)) k++;
      const xm = sg > 0 ? xDe(i) : xDe(i + 1), za = zDe(j), z1 = zDe(k + 1), largo = z1 - za, zc = (za + z1) / 2, bajo = i !== (sg > 0 ? 0 : P.w - 1), h = bajo ? HB : H, t = bajo ? mo : tapa, af = bajo ? fr : fuera;
      caja(T, h, largo, [xm - sg * T / 2, h / 2, zc], sg > 0 ? [papel, af, t, fuera, t, fuera] : [af, papel, t, fuera, t, fuera], sg > 0 ? 'x' : 'xd', padre);
      caja(0.02, FR, largo - 0.02, [xm + sg * 0.01, FR / 2, zc + 0.01], sg > 0 ? [fr, mo, mo, mo, mo, mo] : [mo, fr, mo, mo, mo, mo], sg > 0 ? 'x' : 'xd', padre);
      malla(new RoundedBoxGeometry(0.045, 0.05 * K, largo, 2, 0.01), mo, {pos: [xm + sg * 0.022, FR, zc], padre});
      malla(new RoundedBoxGeometry(0.035, 0.12 * K, largo, 2, 0.008), mo, {pos: [xm + sg * 0.035, 0.06 * K, zc], padre});
    }
  }
  if (P.alto) altillo({C, SX, SZ, P, malla, padre, noche, neon: D.nombre === 'Neón'});
}

// Los muros altos ({a, b, n}): el fondo y los dos costados hasta donde llegan. Los usan las luces del papel neón.
export function murosAltos({C, SX, SZ, id}) {
  const V = (x, z) => new THREE.Vector3(x, 0, z), {colgar} = planoDe(id), zi = -SZ + colgar.i * C, zd = -SZ + colgar.d * C;
  return [{a: V(-SX, -SZ), b: V(SX, -SZ), n: V(0, 1)}, {a: V(-SX, zi), b: V(-SX, -SZ), n: V(1, 0)}, {a: V(SX, -SZ), b: V(SX, zd), n: V(-1, 0)}];
}

// El frente del altillo: tablas, viga, tres peldaños y la baranda. Todo en dos piezas (una por tono de madera).
function altillo({C, SX, SZ, P, malla, padre, noche, neon}) {
  const {y: ALT, filas, peldanos: [pi]} = P.alto, X = (i) => -SX + i * C, z0 = -SZ + filas * C, claros = [], oscuros = [];
  const caja = (w, h, d, x, y, z, osc) => (osc ? oscuros : claros).push(new RoundedBoxGeometry(w, h, d, 2, 0.008).translate(x, y + h / 2, z));
  const n = pi * 3;                                             // tres tablas por casilla, de la pared a los peldaños
  for (let k = 0; k < n; k++) caja(C / 3 - 0.012, ALT - 0.05, 0.016, X(0) + (k + 0.5) * C / 3, 0, z0 + 0.008, k % 4 === 1);
  caja(pi * C, 0.05, 0.05, X(pi / 2), ALT - 0.045, z0 + 0.012, true);
  for (let k = 0; k < 3; k++) caja(C - 0.06, ALT * (3 - k) / 4, 0.19, X(pi + 0.5), 0, z0 + 0.1 + k * 0.19, k % 2 === 0);
  for (let k = 0; k <= 10; k++) caja(0.03, 0.2, 0.03, X(0) + 0.03 + k * (pi * C - 0.06) / 10, ALT, z0 - 0.03, false);
  caja(pi * C, 0.035, 0.05, X(pi / 2), ALT + 0.2, z0 - 0.03, true);
  const mat = (color, roughness) => new THREE.MeshStandardMaterial({color, roughness, ...(neon ? {metalness: 0.55} : {})});
  malla(mergeGeometries(claros), mat(neon ? '#3b3269' : '#a8714a', neon ? 0.4 : 0.7), {padre}); malla(mergeGeometries(oscuros), mat(neon ? '#1c1730' : '#7a4b33', neon ? 0.4 : 0.8), {padre});
  if (neon) {                                                   // una tira cian en el canto de arriba y en cada peldaño, para que la subida se vea a oscuras
    const luz = [[pi * C, X(pi / 2), ALT - 0.012, z0 + 0.04], ...[0, 1, 2].map((k) => [C - 0.1, X(pi + 0.5), ALT * (3 - k) / 4 - 0.012, z0 + 0.197 + k * 0.19])].map(([w, x, y, z]) => new THREE.BoxGeometry(w, 0.012, 0.012).translate(x, y, z));
    malla(mergeGeometries(luz), new THREE.MeshStandardMaterial({color: '#000000', emissive: '#3ee8ff', emissiveIntensity: noche ? 2.6 : 1.8, roughness: 0.3}), {padre, sombra: false}).userData.sinAO = true;
    for (const g of luz) g.dispose();
  }
  for (const g of [...claros, ...oscuros]) g.dispose();
}
