// Geometría de telas. Edredón que se dobla sobre el borde del colchón y cuelga con pliegues,
// capas encima (sábana doblada, manta), almohadas con costura y orejitas, cojín redondo y cortinas recogidas.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rng} from './texturas.js';

export const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Malla desde una grilla: f(u, v) -> {p: [x, y, z], uv: [u, v]} con u, v en [0, 1].
export function grilla(nu, nv, f) {
  const pos = new Float32Array((nu + 1) * (nv + 1) * 3), uv = new Float32Array((nu + 1) * (nv + 1) * 2), idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * (nu + 1) + i, o = f(i / nu, j / nv); pos.set(o.p, k * 3); uv.set(o.uv, k * 2); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals(); return g;
}

// La cama vista desde arriba es el rectángulo [-W/2, W/2] x [.., zPie] a la altura y. Un punto (s, t) de la tela estirada
// que pasa del borde se dobla sobre la arista (radio r) y cuelga, abriéndose un poco; los pliegues dependen de la posición
// a lo largo del contorno (lado izquierdo, esquina, pie, esquina, lado derecho), así no se cortan al cambiar de lado.
export function caida({W, zPie, y, r = 0.07, abre = 0.12, pliegues = 0.022, seed = 1}) {
  const hw = W / 2, arco = Math.PI * r / 2, R = rng(seed), f = [R() * 6.3, R() * 6.3, R() * 6.3, R() * 6.3], Rc = 0.24;
  return (s, t) => {
    const dx = Math.max(0, Math.abs(s) - hw), dz = Math.max(0, t - zPie), sx = s < 0 ? -1 : 1, e = Math.hypot(dx, dz);
    if (e < 1e-7) return {p: [s, y, t], e: 0, n: [0, 0]};
    const nx = sx * dx / e, nz = dz / e;
    let out, down;
    if (e <= arco) { const a = e / r; out = r * Math.sin(a); down = r * (1 - Math.cos(a)); }
    else { const hc = e - arco; out = r + hc * Math.sin(abre); down = r + hc * Math.cos(abre); }
    let per, esquina = 0;
    if (dz === 0) per = sx < 0 ? t : 2 * zPie + Rc * Math.PI + W - t;
    else if (dx === 0) per = zPie + Rc * Math.PI / 2 + (s + hw);
    else {
      const th = sx < 0 ? Math.atan2(dz, dx) : Math.atan2(dx, dz);
      per = sx < 0 ? zPie + th * Rc : zPie + Rc * Math.PI / 2 + W + th * Rc;
      esquina = Math.sin(th * 2);
    }
    const A = pliegues * ss(arco * 0.5, arco + 0.2, e) * (1 + 1.6 * esquina) * (0.6 + Math.min(1.4, (e - arco) * 3));
    const d = A * (0.55 * Math.sin(per * 15 + f[0]) + 0.3 * Math.sin(per * 27 + f[1]) + 0.35 * Math.sin(per * 7 + f[2]) + esquina * 0.5 * Math.sin(per * 44 + f[3]));
    const px = Math.max(-hw, Math.min(hw, s)), pz = Math.min(zPie, t);
    return {p: [px + nx * (out + d), y - down + Math.abs(d) * 0.35, pz + nz * (out + d)], e, n: [nx, nz]};
  };
}

// Distancia de (s, t) al segmento a-b.
const distSeg = (s, t, a, b) => { const vx = b[0] - a[0], vz = b[1] - a[1], l2 = vx * vx + vz * vz, k = Math.max(0, Math.min(1, ((s - a[0]) * vx + (t - a[1]) * vz) / l2)); return Math.hypot(s - a[0] - k * vx, t - a[1] - k * vz); };

// Superficie del edredón P(s, t) con arrugas, hundidos (donde hay peso encima) y bulto al centro.
export function edredon({W, zTop, zPie, y, caer = 0.3, r = 0.07, seed = 3, arrugas = [], hundidos = [], n = [120, 110]}) {
  const D = caida({W, zPie, y, r, seed}), hw = W / 2;
  const P = (s, t) => {
    const o = D(s, t), arriba = 1 - ss(0, 0.1, o.e);
    let h = 0.011 * Math.sin(s * 5.1 + 1.3) * Math.sin(t * 4.3 + 0.7) + 0.007 * Math.sin(s * 9.7 + t * 6.1 + 2) + 0.004 * Math.sin(s * 19 - t * 13);
    h += 0.018 * (1 - Math.min(1, (Math.abs(s) / hw) ** 4)) * ss(zTop, zTop + 0.35, t);
    for (const a of arrugas) h += a.h * Math.exp(-((distSeg(s, t, a.a, a.b) / a.w) ** 2));
    for (const q of hundidos) h -= q.h * Math.exp(-((s - q.s) ** 2 + (t - q.t) ** 2) / q.r ** 2);
    const p = o.p; return [p[0], p[1] + h * arriba, p[2]];
  };
  const dom = {sMin: -hw - caer, sMax: hw + caer, tMin: zTop, tMax: zPie + caer};
  const geom = grilla(n[0], n[1], (u, v) => { const s = dom.sMin + (dom.sMax - dom.sMin) * u, t = dom.tMin + (dom.tMax - dom.tMin) * v; return {p: P(s, t), uv: [s, t]}; });
  return {geom, P, N: normalDe(P), dom};
}

// Normal de una superficie P(s, t) por diferencias finitas.
export function normalDe(P, eps = 0.004) {
  return (s, t) => {
    const a = P(s + eps, t), b = P(s - eps, t), c = P(s, t + eps), d = P(s, t - eps);
    const ps = V(a[0] - b[0], a[1] - b[1], a[2] - b[2]), pt = V(c[0] - d[0], c[1] - d[1], c[2] - d[2]);
    return pt.cross(ps).normalize();
  };
}

// Capa encima de una superficie: mapa(u, v) -> {s, t, uv, d} (d = altura extra sobre la normal).
export function capa(P, N, nu, nv, mapa) {
  return grilla(nu, nv, (u, v) => {
    const m = mapa(u, v), p = P(m.s, m.t), n = N(m.s, m.t), d = m.d;
    return {p: [p[0] + n.x * d, p[1] + n.y * d, p[2] + n.z * d], uv: m.uv};
  });
}

// Tubo que sigue un borde de la superficie (dobladillo grueso).
export function dobladillo(P, N, puntos, radio, adentro = 0) {
  const pts = puntos.map(([s, t]) => { const p = P(s, t), n = N(s, t); return V(p[0] - n.x * adentro, p[1] - n.y * adentro, p[2] - n.z * adentro); });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), pts.length * 2, radio, 10, false);
}

// Almohada acostada en el plano x-z: contorno con los lados recogidos y orejitas, grosor que muere en la costura,
// hundido al centro y frunces junto a la costura. Devuelve la malla y la curva de la costura (para el ribete).
export function almohada({w, d, h, pinch = 0.1, n = 44, seed = 1, hundido = 0.22, frunce = 0.005, ladeo = 0.12}) {
  const R = rng(seed), fase = R() * 6.3, fase2 = R() * 6.3, f = (x) => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x), 2.3)), 0.55);
  const pos = [], uv = [], idx = [];
  const forma = (u, v) => [u * w / 2 * (1 - pinch * (1 - v * v)), v * d / 2 * (1 - pinch * (1 - u * u))];
  for (const lado of [1, -1]) {
    const base = pos.length / 3;
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      const u = -1 + 2 * i / n, v = -1 + 2 * j / n, [x, z] = forma(u, v), k = f(u) * f(v);
      const cu = u - ladeo * 0.5, ru = Math.max(Math.abs(u), Math.abs(v)), ang = Math.atan2(v, u);
      let y = lado * h / 2 * k * (1 + ladeo * cu * 0.4);
      if (lado > 0) y -= hundido * h / 2 * Math.exp(-(cu * cu * 1.6 + v * v * 2.4) / 0.5) * k;
      y += lado * frunce * Math.sin(ang * 11 + fase) * ss(0.6, 0.93, ru) * (1 - ss(0.96, 1, ru));
      y += lado * frunce * 0.8 * Math.sin(u * 7 + fase2) * Math.sin(v * 5) * k;
      pos.push(x, y, z); uv.push((u + 1) / 2 * w, (v + 1) / 2 * d);
    }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const a = base + j * (n + 1) + i, b = a + 1, c = a + n + 1, e = c + 1;
      if (lado > 0) idx.push(a, c, b, b, c, e); else idx.push(a, b, c, b, e, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals();
  const borde = [];
  const M = 30;
  for (let k = 0; k < M; k++) borde.push(forma(-1 + 2 * k / M, -1));
  for (let k = 0; k < M; k++) borde.push(forma(1, -1 + 2 * k / M));
  for (let k = 0; k < M; k++) borde.push(forma(1 - 2 * k / M, 1));
  for (let k = 0; k < M; k++) borde.push(forma(-1, 1 - 2 * k / M));
  const curva = new THREE.CatmullRomCurve3(borde.map(([x, z]) => V(x, 0, z)), true, 'centripetal');
  return {geom: g, ribete: new THREE.TubeGeometry(curva, 240, 0.0075, 6, true)};
}

// Cojín redondo de punto (torno): bordes redondos y botón hundido al centro.
export function cojinRedondo({R = 0.18, h = 0.1, n = 64}) {
  const pts = [];
  for (let k = 0; k <= 24; k++) {
    const a = -Math.PI / 2 + k / 24 * Math.PI, c = Math.cos(a), s = Math.sin(a);
    const rr = R * Math.pow(Math.max(0, c), 0.38), yy = h / 2 * Math.sign(s) * Math.pow(Math.abs(s), 0.8);
    pts.push(new THREE.Vector2(Math.max(0.0001, rr), yy - 0.35 * h * Math.sign(s) * Math.exp(-((rr / R) ** 2) / 0.04) * (rr < R * 0.6 ? 1 : 0)));
  }
  return new THREE.LatheGeometry(pts, n);
}

// Cortina recogida: arriba ocupa todo el ancho; en la amarra se junta hacia un lado y abajo se vuelve a abrir un poco.
// Local: x a lo largo del muro (0..ancho), y hacia abajo desde la barra, z hacia el cuarto.
export function cortina({ancho, alto, haciaFin = true, amarra = 0.52, junta = 0.3, ondas = 6, amp = 0.03, seed = 1}) {
  const fase = rng(seed)() * 6.3;
  return grilla(40, 70, (u, v) => {
    const g = v < amarra ? ss(0, amarra, v) : 1 - 0.5 * ss(amarra, 1, v);
    const lado = haciaFin ? ancho : 0, xFull = u * ancho, xJ = lado + (u - (haciaFin ? 1 : 0)) * ancho * junta;
    const x = xFull + (xJ - xFull) * g, A = amp * (0.55 + 1.3 * g);
    const z = A * (1 + 0.8 * Math.sin(u * ondas * Math.PI * 2 + fase) + 0.2 * Math.sin(u * 23 + v * 3)) + 0.01;
    return {p: [x, -v * alto, z], uv: [u * ancho, v * alto]};
  });
}

// Tubo de radio variable a lo largo de una curva: radio(t) con t en [0, 1].
export function tuboVariable(curva, radio, segs = 64, lados = 16) {
  const g = new THREE.TubeGeometry(curva, segs, 1, lados, false), p = g.attributes.position, c = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    curva.getPointAt(i / segs, c); const r = radio(i / segs);
    for (let j = 0; j <= lados; j++) { const k = i * (lados + 1) + j; q.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c); p.setXYZ(k, q.x, q.y, q.z); }
  }
  // tapas: cierra los extremos juntando el primer y el último anillo en su centro
  const tapas = [];
  for (const i of [0, segs]) { curva.getPointAt(i / segs, c); const r = radio(i / segs); tapas.push(new THREE.SphereGeometry(r, lados, 8).translate(c.x, c.y, c.z)); }
  g.computeVertexNormals();
  return mergeGeometries([g.toNonIndexed(), ...tapas.map((t) => { const u = t.toNonIndexed(); u.deleteAttribute('uv'); u.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(u.attributes.position.count * 2), 2)); return u; })]);
}
