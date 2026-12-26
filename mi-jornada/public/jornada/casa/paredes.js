// Diseños de pared para la pieza. Cada diseño entrega los materiales del muro (papel arriba,
// friso abajo, molduras, corte de arriba, cara de afuera y barra de la cortina) y, si quiere, cosas montadas en el muro
// (tubos de neón, luces que tiñen el piso).
// Las caras del muro tienen UV en metros: u a lo largo del muro (x en el del fondo, -z en el izquierdo) y v = altura.
import * as THREE from 'three';
import * as TX from './texturas.js';
import {tiraDe} from './tiras.js?v=1';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lienzo = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
// La textura cubre ancho x alto metros del muro; su borde izquierdo cae en u0 y el de abajo en y0.
function enMuro(t, ancho, alto, u0 = 0, y0 = 0) { t.repeat.set(1 / ancho, 1 / alto); t.offset.set(-u0 / ancho, -y0 / alto); t.needsUpdate = true; return t; }
const nitida = (t) => { t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; };

// ------------------------------------------------------------------ clásica (la del cuarto aprobado)
// escalaPapel: metros que cubre un cuadro del papel (con la cámara lejos, las flores tienen que ser más grandes para verse)
export function clasica({K = 1, escalaPapel = null} = {}) {
  const papel = TX.papel(3), fr = TX.friso(), ep = escalaPapel || 0.6 * K;
  papel.repeat.set(1 / ep, 1 / ep); for (const t of [fr.map, fr.normal]) t.repeat.set(1 / (0.4 * K), 1 / (0.4 * K));
  return {
    nombre: 'Clásica',
    papel: new THREE.MeshStandardMaterial({map: papel, roughness: 0.92}),
    friso: new THREE.MeshStandardMaterial({map: fr.map, normalMap: fr.normal, roughness: 0.55}),
    moldura: new THREE.MeshStandardMaterial({color: '#f7f0e4', roughness: 0.45}),
    corte: new THREE.MeshStandardMaterial({color: '#f1e5d1', roughness: 0.9}),
    fuera: new THREE.MeshStandardMaterial({color: '#cdb89b', roughness: 0.9}),
    barra: new THREE.MeshStandardMaterial({color: '#a8714a', roughness: 0.45}),
    extras() {},
  };
}

// ------------------------------------------------------------------ neón (cyberpunk)
// Paneles de metal oscuro (uno por casilla, con juntura, bisel y remaches), abajo módulos tipo rack con rejilla y lucecitas,
// un tubo de neón rosado bajo el riel y una tira de luz cian arriba. Lo que esas luces iluminan del muro va horneado en
// su brillo propio: el panel se ilumina y la juntura no, así que se sigue viendo el metal.
// Opcional: P (ancho del panel = casilla), u0 (dónde parte la juntura en el muro) y muros [{a, b, n}] para los tubos.
export function neon({NOCHE, S, H, FR, K = 1, P: Pd, u0 = -S, muros = null}) {
  const PX = 200, P = Pd || 2 * S / 10, ANCHO = 2 * P, CAB = H - 0.16 * K;     // 200 px de textura por metro; panel de 0,38 m
  const yTubo = FR - 0.045 * K, yTira = H - 0.07 * K, MED = FR + (CAB - FR) * 0.56, rosa = '#ff3fb4', cian = '#3ee8ff';
  const r = TX.rng(31);
  // cuánto ilumina cada luz a la altura y (0..1): la tira de arriba baña hacia abajo; el tubo, arriba y abajo de él
  const ROSA = TX.hex(rosa), CIAN = TX.hex(cian);
  const lavado = (y) => {
    const fc = y >= yTira ? 1 : Math.pow(Math.max(0, 1 - (yTira - y) / (0.75 * K)), 2.6);
    const d = Math.abs(y - yTubo), fr = d < 0.025 * K ? 1 : Math.pow(Math.max(0, 1 - (d - 0.025 * K) / ((y > yTubo ? 0.4 : 0.32) * K)), 2.8);
    return [0, 1, 2].map((i) => Math.min(255, CIAN[i] * fc * 0.8 + ROSA[i] * fr));
  };
  // brillo propio = luz que llega x qué tan claro es ese pixel del muro (juntura oscura, bisel claro)
  const hornear = (cv, yArriba, base, sumar = null) => {
    const g = cv.getContext('2d'), w = cv.width, h = cv.height, src = g.getImageData(0, 0, w, h).data;
    const [ce, ge] = lienzo(w, h), out = ge.createImageData(w, h), d = out.data, lb = (base[0] + base[1] + base[2]) / 3;
    for (let y = 0; y < h; y++) {
      const L = lavado(yArriba - (y + 0.5) / PX);
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4, k = Math.min(1.5, (src[i] + src[i + 1] + src[i + 2]) / 3 / lb);
        d[i] = L[0] * k; d[i + 1] = L[1] * k; d[i + 2] = L[2] * k; d[i + 3] = 255;
      }
    }
    ge.putImageData(out, 0, 0); if (sumar) sumar(ge); return ce;
  };
  const BASE = TX.hex('#261e42');
  // -------- arriba: paneles
  const alto = H - FR, [c, g] = lienzo(Math.round(ANCHO * PX), Math.round(alto * PX));
  const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const Y = (m) => (H - m) * PX;                                           // altura en metros -> fila del lienzo
  px(0, 0, c.width, c.height, '#0d0a18');                                  // lo que se ve entre paneles (juntura)
  for (let k = 0; k < 2; k++) for (const [y0, y1] of [[FR, MED], [MED, CAB]]) {
    const j = 4, x = k * P * PX + j / 2, top = Y(y1) + j / 2, w = P * PX - j, h = (y1 - y0) * PX - j;
    px(x, top, w, h, ['#261e42', '#231c3d', '#282045'][Math.floor(r() * 3)]);
    px(x, top, w, 2, '#3b3269'); px(x, top, 2, h, '#3b3269');                // bisel con luz (arriba e izquierda)
    px(x, top + h - 2, w, 2, '#160f27'); px(x + w - 2, top, 2, h, '#160f27'); // bisel en sombra
    for (const [rx, ry] of [[x + 6, top + 6], [x + w - 11, top + 6], [x + 6, top + h - 11], [x + w - 11, top + h - 11]]) {
      px(rx, ry, 5, 5, '#120d22'); px(rx + 1, ry + 1, 3, 3, '#30285a'); px(rx + 1, ry + 1, 2, 2, '#6257a8');
    }
  }
  // una rejilla chica en un panel de arriba, para que no sean todos iguales
  { const x0 = P * PX + 16, y0 = Y(CAB - 0.1 * K); px(x0 - 3, y0 - 3, 50, 30, '#120d22'); for (let y = 0; y < 24; y += 6) { px(x0, y0 + y, 44, 3, '#0a0813'); px(x0, y0 + y + 3, 44, 1, '#3b3269'); } }
  px(0, 0, c.width, Y(CAB), '#1a1430');                                    // cabecera donde va la tira de luz
  const papel = enMuro(nitida(TX.textura(c)), ANCHO, alto, u0, FR), brilloPapel = enMuro(nitida(TX.textura(hornear(c, H, BASE))), ANCHO, alto, u0, FR);
  // -------- abajo: módulos tipo rack con rejilla y lucecitas
  const [c2, g2] = lienzo(Math.round(ANCHO * PX), Math.round(FR * PX));
  const q = (x, y, w, h, col) => { g2.fillStyle = col; g2.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const Yl = (m) => (FR - m) * PX, LEDS = [];
  q(0, 0, c2.width, c2.height, '#0d0a18');
  for (let k = 0; k < 2; k++) {
    const j = 4, x = k * P * PX + j / 2, w = P * PX - j, top = j / 2, h = c2.height - j;
    q(x, top, w, h, '#211a3b'); q(x, top, w, 2, '#3b3269'); q(x, top, 2, h, '#3b3269'); q(x, top + h - 2, w, 2, '#120d22'); q(x + w - 2, top, 2, h, '#120d22');
    // rejilla de ventilación: ranuras cada 4 cm
    for (let y = 0.2 * K; y < 0.66 * K; y += 0.04) { q(x + 12, Yl(y), w - 24, 3, '#0a0813'); q(x + 12, Yl(y) + 3, w - 24, 1, '#3b3269'); }
    // lucecitas de estado (ámbar, verde, rojo) y una ranura de "tarjeta"
    (k ? ['#ffb43a', '#4dff8a', '#4dff8a'] : ['#4dff8a', '#ffb43a', '#ff4d6d']).forEach((col, i) => {
      const lx = x + w - 22 - i * 10, ly = Yl(0.76 * K); q(lx - 2, ly - 2, 9, 9, '#0a0813'); q(lx, ly, 5, 5, col); LEDS.push([lx, ly, col]);
    });
    q(x + 12, Yl(0.775 * K), 30, 5, '#0a0813'); q(x + 12, Yl(0.775 * K) + 5, 30, 1, '#3b3269');
  }
  const brilloLeds = (ge) => { for (const [lx, ly, col] of LEDS) { ge.fillStyle = col; ge.fillRect(Math.round(lx), Math.round(ly), 5, 5); } };
  const friso = enMuro(nitida(TX.textura(c2)), ANCHO, FR, u0, 0), brilloFriso = enMuro(nitida(TX.textura(hornear(c2, FR, TX.hex('#211a3b'), brilloLeds))), ANCHO, FR, u0, 0);
  const metal = (color, rough = 0.38) => new THREE.MeshStandardMaterial({color, roughness: rough, metalness: 0.55});
  const k = NOCHE ? 1 : 0.28;                                               // de día la luz propia casi no se nota
  return {
    nombre: 'Neón',
    papel: new THREE.MeshStandardMaterial({map: papel, emissiveMap: brilloPapel, emissive: '#ffffff', emissiveIntensity: 1.25 * k, roughness: 0.6, metalness: 0.25}),
    friso: new THREE.MeshStandardMaterial({map: friso, emissiveMap: brilloFriso, emissive: '#ffffff', emissiveIntensity: 1.5 * k + (NOCHE ? 0 : 0.5), roughness: 0.55, metalness: 0.3}),
    moldura: metal('#2c2645'),
    corte: new THREE.MeshStandardMaterial({color: '#1a1529', roughness: 0.8}),
    fuera: new THREE.MeshStandardMaterial({color: '#141021', roughness: 0.9}),
    barra: metal('#2c2645', 0.3),
    extras({scene, tiras = []}) {
      const tubo = (col, i) => new THREE.MeshStandardMaterial({color: '#000000', emissive: col, emissiveIntensity: i, roughness: 0.3});
      const MUROS = muros || [
        {a: V(-S, 0, -S), b: V(S, 0, -S), n: V(0, 0, 1)},     // fondo
        {a: V(-S, 0, S), b: V(-S, 0, -S), n: V(1, 0, 0)},     // izquierdo
      ];
      for (const m of MUROS) {
        const largo = m.a.distanceTo(m.b), mid = m.a.clone().add(m.b).multiplyScalar(0.5), eje = m.b.clone().sub(m.a).normalize();
        // tubo de neón rosado bajo el riel, con soportes cada dos paneles
        const t = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, largo - 0.06, 10), tubo(rosa, NOCHE ? 6 : 3.5));
        t.position.copy(mid).addScaledVector(m.n, 0.036); t.position.y = yTubo; t.quaternion.setFromUnitVectors(V(0, 1, 0), eje); t.userData.sinAO = true; scene.add(t);
        for (let i = 2; i * P < largo - 0.05; i += 2) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.024, 0.042), metal('#2c2645', 0.4)); s.position.copy(m.a).addScaledVector(eje, i * P).addScaledVector(m.n, 0.021); s.position.y = yTubo; s.lookAt(s.position.clone().add(m.n)); scene.add(s); }
        // tira de luz cian arriba, bajo una cornisa oscura
        const cornisa = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03 * K, largo), metal('#1c1730'));
        cornisa.position.copy(mid).addScaledVector(m.n, 0.025); cornisa.position.y = yTira + 0.03 * K; cornisa.lookAt(cornisa.position.clone().add(eje)); scene.add(cornisa);
        const tira = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.01, largo - 0.02), tubo(cian, NOCHE ? 5 : 3));
        tira.position.copy(mid).addScaledVector(m.n, 0.025); tira.position.y = yTira + 0.01 * K; tira.lookAt(tira.position.clone().add(eje)); tira.userData.sinAO = true; scene.add(tira);
        // luz que tiñe un poco el piso y los muebles cerca del muro (va por casa/tiras.js: una luz más en la escena recompila todo)
        const l = new THREE.RectAreaLight(rosa, NOCHE ? 2.6 : 0.6, largo, 0.08 * K);
        l.position.copy(mid).addScaledVector(m.n, 0.06); l.position.y = yTubo; l.lookAt(l.position.clone().addScaledVector(m.n, 1).add(V(0, -0.55, 0))); tiras.push(tiraDe(l));
        const l2 = new THREE.RectAreaLight(cian, NOCHE ? 1.6 : 0.3, largo, 0.05 * K);
        l2.position.copy(mid).addScaledVector(m.n, 0.06); l2.position.y = yTira; l2.lookAt(l2.position.clone().addScaledVector(m.n, 1).add(V(0, -0.9, 0))); tiras.push(tiraDe(l2));
      }
    },
  };
}

// ------------------------------------------------------------------ hojas (prueba: papel botánico, friso verde salvia)
export function hojas({K = 1, escalaPapel = null} = {}) {
  const papel = TX.papelHojas(5), fr = TX.friso({base: '#a9bfa0'}), ep = escalaPapel || 0.6 * K;
  papel.repeat.set(1 / ep, 1 / ep); for (const t of [fr.map, fr.normal]) t.repeat.set(1 / (0.4 * K), 1 / (0.4 * K));
  return {
    nombre: 'Hojas',
    papel: new THREE.MeshStandardMaterial({map: papel, roughness: 0.9}),
    friso: new THREE.MeshStandardMaterial({map: fr.map, normalMap: fr.normal, roughness: 0.55}),
    moldura: new THREE.MeshStandardMaterial({color: '#f4efe2', roughness: 0.45}),
    corte: new THREE.MeshStandardMaterial({color: '#ece3cc', roughness: 0.9}),
    fuera: new THREE.MeshStandardMaterial({color: '#b9c4a6', roughness: 0.9}),
    barra: new THREE.MeshStandardMaterial({color: '#8a6a45', roughness: 0.45}),
    extras() {},
  };
}

export const DISENOS = {clasica, neon, hojas};

// ---------------------------------------------------------------- pisos (Madera, Neón y Baldosa)

// ------------------------------------------------------------------ madera (la del cuarto aprobado)
function pisoMadera({S, SZ = S}) {
  const t = TX.tablas(7); t.repeat.set(2 * S / 2.56, 2 * SZ / 0.64); t.needsUpdate = true;
  return {
    nombre: 'Madera',
    piso: new THREE.MeshPhysicalMaterial({map: t, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.25}),
    canto: null,
    extras() {},
  };
}

// ------------------------------------------------------------------ neón (cyberpunk)
// Planchas de metal oscuro, una por casilla (así el piso muestra las casillas, como en el juego, y las junturas siguen a
// los paneles del muro): bisel, pernos y acabado pulido para que el neón se refleje. Dos rejillas con luz por debajo, dos
// trampillas y lucecitas donde se cruzan las junturas (cada dos casillas).
// ?rejillas=0 ?nodos=0 apagan cada detalle para comparar; ?borde=1 prende una línea de luz en el canto.
// Opcional: ni x nj planchas (pieza no cuadrada: S es la mitad del ancho) y dónde van rejillas y trampillas.
function pisoNeon({NOCHE, S, Q, ni = 10, nj = ni, rejillas = null, trampas = null}) {
  const PX = 200, N = ni, L = Math.round(2 * S * PX), pp = L / N, LZ = Math.round(pp * nj);   // 760 px; plancha de 0,38 m = 76 px
  const rosa = '#ff3fb4', cian = '#3ee8ff', r = TX.rng(47);
  const si = (k) => Q.get(k) !== '0';
  // cada trazo va a los tres lienzos: color, rugosidad (0..1) y brillo propio (null = apagado)
  const trazos = [];
  const t = (x, y, w, h, color, rug, luz = null) => trazos.push([Math.round(x), Math.round(y), Math.round(w), Math.round(h), color, rug, luz]);
  t(0, 0, L, LZ, '#120e1c', 0.85);                                          // juntura entre planchas
  // dónde van (i, j): una rejilla cian de dos casillas adelante, una rosada junto al muro bajo la ventana, y trampillas
  // al lado de la cama y adelante a la izquierda
  const REJILLAS = si('rejillas') ? (rejillas ? Object.fromEntries(Object.entries(rejillas).map(([k, v]) => [k, v === 'rosa' ? rosa : cian])) : {'6,8': cian, '7,8': cian, '0,2': rosa, '0,3': rosa}) : {}, TRAMPAS = new Set(trampas || ['8,1', '2,8']);
  const TONOS = [['#3e3855', '#3b3551'], ['#332e47', '#312c44']], tonoDe = [];   // ajedrez suave de dos tonos
  for (let i = 0; i < N; i++) for (let j = 0; j < nj; j++) {
    // plancha (i, j): i hacia +x, j hacia +z (fila del lienzo)
    const jt = 2, x = i * pp + jt, y = j * pp + jt, w = pp - 2 * jt, h = pp - 2 * jt;
    const tono = TONOS[(i + j) % 2][Math.floor(r() * 2)], rug = 0.26 + r() * 0.1;
    tonoDe.push([x, y, w, h, (i + j) % 2]);
    t(x, y, w, h, tono, rug);
    // bisel: con luz en los cantos que miran a los muros (-x a la izquierda, -z arriba), en sombra los de adelante
    t(x, y + h - 4, w, 4, '#231d36', rug); t(x + w - 4, y, 4, h, '#231d36', rug);
    t(x, y, w, 4, '#5e5786', rug); t(x, y, 4, h, '#5e5786', rug);
    for (const [px, py] of [[x + 7, y + 7], [x + w - 13, y + h - 13]]) {
      t(px, py, 6, 6, '#17131f', 0.6); t(px + 1, py + 1, 4, 4, '#514a70', 0.3); t(px + 1, py + 1, 2, 2, '#8c85b8', 0.3);
    }
    const luz = REJILLAS[`${i},${j}`];
    if (luz) {
      // rejilla: barras de 6 px con ranuras de 6 px; por las ranuras sale luz, más fuerte al centro
      const m = 10, gx = x + m, gy = y + m, gw = w - 2 * m, gh = h - 2 * m, C = TX.hex(luz);
      t(gx - 3, gy - 3, gw + 6, gh + 6, '#100c19', 0.8);
      for (let bx = 0; bx < gw; bx += 12) {
        t(gx + bx, gy, 6, gh, '#4a4467', 0.45); t(gx + bx, gy, 2, gh, '#7069a0', 0.45);
        for (let sy = 0; sy < gh; sy += 3) {
          const dx = (bx + 9 - gw / 2) / (gw / 2), dy = (sy + 1.5 - gh / 2) / (gh / 2), f = Math.pow(Math.max(0, 1 - 0.6 * (dx * dx + dy * dy)), 1.2);
          const col = C.map((v) => Math.round(v * (0.3 + 0.7 * f)));
          t(gx + bx + 6, gy + sy, Math.min(6, gw - bx - 6), 3, `rgb(${col.map((v) => Math.round(v * 0.55 + 12))})`, 0.9, `rgb(${col})`);
        }
      }
    } else if (TRAMPAS.has(`${i},${j}`)) {
      // trampilla de servicio: ranura alrededor, tapa un poco más clara y una manilla hundida
      const m = 13, hx = x + m, hy = y + m, hw = w - 2 * m, hh = h - 2 * m;
      t(hx - 3, hy - 3, hw + 6, hh + 6, '#120e1c', 0.8);
      t(hx, hy, hw, hh, '#433d5c', rug); t(hx, hy, hw, 3, '#5e5786', rug); t(hx, hy, 3, hh, '#5e5786', rug);
      t(hx + hw / 2 - 11, hy + hh - 13, 22, 6, '#100c19', 0.8);
    }
  }
  // lucecitas donde se cruzan cuatro planchas, cada dos casillas
  if (si('nodos')) for (let a = 2; a < N; a += 2) for (let b = 2; b < nj; b += 2) {
    const nx = a * pp, ny = b * pp;
    t(nx - 10, ny - 10, 20, 20, '#14101f', 0.8); t(nx - 7, ny - 7, 14, 14, '#2b2642', 0.4); t(nx - 4, ny - 4, 8, 8, '#c4fbff', 0.3, cian);
  }
  // pintar los tres lienzos
  const [ca, ga] = lienzo(L, LZ), [cr, gr] = lienzo(L, LZ), [ce, ge] = lienzo(L, LZ);
  for (const [x, y, w, h, color, rug, luz] of trazos) {
    ga.fillStyle = color; ga.fillRect(x, y, w, h);
    const v = Math.round(rug * 255); gr.fillStyle = `rgb(${v},${v},${v})`; gr.fillRect(x, y, w, h);
    ge.fillStyle = luz || '#000'; ge.fillRect(x, y, w, h);
  }
  // metal cepillado: vetas finas, una plancha en un sentido y la vecina en el otro
  {
    const img = ga.getImageData(0, 0, L, LZ), d = img.data, veta = TX.fbm(3, 90, 2, TX.rng(5));
    for (const [x0, y0, w, h, cruzada] of tonoDe) for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const u = (x - x0) / w, v = (y - y0) / h, k = 0.93 + 0.12 * (cruzada ? veta(v, u) : veta(u, v)), i = (y * L + x) * 4;
      d[i] *= k; d[i + 1] *= k; d[i + 2] *= k;
    }
    ga.putImageData(img, 0, 0);
  }
  const sinRep = {repetir: false};
  const map = TX.textura(ca, sinRep), rugMap = TX.textura(cr, {...sinRep, srgb: false}), luzMap = TX.textura(ce, sinRep);
  const metal = (color, rough = 0.4) => new THREE.MeshStandardMaterial({color, roughness: rough, metalness: 0.5});
  return {
    nombre: 'Neón',
    piso: new THREE.MeshPhysicalMaterial({
      map, roughnessMap: rugMap, roughness: 1, metalness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.18,
      emissiveMap: luzMap, emissive: '#ffffff', emissiveIntensity: NOCHE ? 2.2 : 1.1,
    }),
    canto: metal('#1d1829', 0.5),
    extras({scene}) {
      if (Q.get('borde') !== '1') return;
      // línea de luz cian en el canto del piso, en los dos lados que se ven
      const m = new THREE.MeshStandardMaterial({color: '#000000', emissive: cian, emissiveIntensity: NOCHE ? 4 : 2.4});
      for (const [w, d, x, z] of [[0.01, 2 * S, S + 0.004, 0], [2 * S, 0.01, 0, S + 0.004]]) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.012, d), m); b.position.set(x, -0.03, z); b.userData.sinAO = true; scene.add(b);
      }
    },
  };
}

// ------------------------------------------------------------------ baldosa (prueba: greda cocida, una baldosa por celda)
function pisoBaldosa({ni = 10, nj = 8}) {
  const t = TX.baldosa(9, {N: 4});
  for (const m of [t.map, t.normal]) { m.repeat.set(ni / 2, nj / 2); m.needsUpdate = true; }   // 2 x 2 baldosas por celda
  return {
    nombre: 'Baldosa',
    piso: new THREE.MeshPhysicalMaterial({map: t.map, normalMap: t.normal, roughness: 0.7, clearcoat: 0.15, clearcoatRoughness: 0.4}),
    canto: null,
    extras() {},
  };
}

export const PISOS = {madera: pisoMadera, neon: pisoNeon, baldosa: pisoBaldosa};

// ---------------------------------------------------------------- de la plantilla del catálogo al diseño
// Sin papel ni piso aplicado la pieza es Clásica con piso de Madera. Las de antes (retiradas) vuelven a esas.
const PARED = {pared_hojas: 'hojas', pared_neon: 'neon'}, PISO = {piso_baldosa: 'baldosa', piso_neon: 'neon'};
export const paredDe = (tpl) => PARED[tpl] || 'clasica';
export const pisoDe = (tpl) => PISO[tpl] || 'madera';
