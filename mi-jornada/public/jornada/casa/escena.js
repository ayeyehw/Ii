// La pieza 3D de la casa (sale de la demo aprobada): casillas de 0,64 m, muro al fondo y a los lados, el frente abierto
// hacia la cámara, ventanas al fondo y la puerta al frente. Su forma sale del plano de la casa (casa-core.mjs, plano3d.js). La cámara mira de frente y
// desde arriba, sigue a tu personaje y se detiene cuando el borde del muro del fondo llega arriba de la pantalla; si el
// personaje se acerca a un costado, se corre hacia él. Cada superficie se pinta en pixeles del tamaño de los del
// personaje (HD-2D). De noche (de 20:00 a 7:00 en Chile, decidido al entrar) la pieza se enfría y las lámparas alumbran.
// Las lámparas comparten 4 luces: las tienen las prendidas más cercanas a la cámara (así la pieza no se pone lenta).
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {DISENOS, PISOS, paredDe, pisoDe} from './paredes.js?v=2';
import * as TX from './texturas.js';
import {cortina} from './tela.js';
import {pixelarMundo, MAQUETA} from './hd2d.js?v=2';
import {conTiras, prenderTiras} from './tiras.js?v=1';
import {crearMueble, cargarModelos, BASICOS, giroModelo, CASILLA, cajaMallas, densidad} from './muebles3d.js?v=4';
import {fpOf, cellsOf, planoDe, createCasa, alturaEn, nivelDe, hayCasilla, PLANOS} from '../casa-core.mjs';
import {armarPisoPlano, armarMurosPlano, murosAltos} from './plano3d.js?v=1';
import {crearPersonas} from './personas.js?v=8';

// ---------------------------------------------------------------- lo puro (se prueba en Node)
export const C = CASILLA;
// Las medidas del plano que se está mostrando (casillas y medio ancho y largo en metros): cambian con medidas(id).
export let PLANO = 'cuadrada', NI = 6, NJ = 6, SX = NI * C / 2, SZ = NJ * C / 2;
let vaciaP = createCasa({plano: PLANO});
export function medidas(id) { PLANO = PLANOS[id] ? id : 'cuadrada'; const p = planoDe(PLANO); NI = p.w; NJ = p.h; SX = NI * C / 2; SZ = NJ * C / 2; vaciaP = createCasa({plano: PLANO}); }
// La altura del piso (metros) en la casilla (i, j) y en un punto (x, z) del mundo.
export const pisoEn = (i, j) => (nivelDe(vaciaP, i, j) === 2 ? planoDe(PLANO).alto.y : 0);
const pisoDeXZ = (x, z) => alturaEn(vaciaP, (x + SX) / C * 16, (z + SZ) / C * 16);
// Centro de la casilla (i, j) en metros: i hacia +x desde el muro izquierdo, j hacia +z desde el muro del fondo.
export const aMundo = (i, j) => ({x: -SX + (i + 0.5) * C, z: -SZ + (j + 0.5) * C});
// De noche según la hora de Chile: de 20:00 a 6:59.
export function esNoche(fecha = new Date()) {
  let h = fecha.getHours();
  try { h = +new Intl.DateTimeFormat('en-US', {timeZone: 'America/Santiago', hour: 'numeric', hourCycle: 'h23'}).format(fecha); } catch {}
  return h >= 20 || h < 7;
}
export const LUCES = 4;
// Las lámparas prendidas ({uid, x, z}) que se quedan con las luces: las más cercanas a la cámara, de la más cercana a la más lejana.
export const lucesCercanas = (lamparas, cam, n = LUCES) => [...lamparas]
  .map((l) => [Math.hypot(l.x - cam.x, l.z - cam.z), l.uid]).sort((a, b) => a[0] - b[0]).slice(0, n).map(([, uid]) => uid);

// ---------------------------------------------------------------- la pieza
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TALLA = 0.64, HD2D = 24 / TALLA;                          // el personaje mide una casilla (0,64 m), como en Animal Crossing
const K = 0.58, H = 2.6 * K, T = 0.14 * K, FR = 0.95 * K;       // alto de la pared, grosor, friso
const VEN0 = {w: 1.3, y0: 1.0, y1: 2.12};                       // la ventana (sin escalar); cada una va al medio de sus dos casillas
const ventanas = () => planoDe(PLANO).ventanas.map((v) => { const x = -SX + v[1] * C; return {x, x0: x - VEN0.w * K / 2, x1: x + VEN0.w * K / 2, y0: VEN0.y0 * K, y1: VEN0.y1 * K}; });
export const Y_MURO = 0.84;                                     // altura de lo colgado
// lo colgado en el altillo sube con su piso, hasta donde da el muro
export const yMuro = (muro, k) => { const a = planoDe(PLANO).alto; return Y_MURO + (a && (muro === 'f' || k < a.filas) ? 0.2 : 0); };
// Centro del lugar k en un muro, mirando hacia la pieza.
export function huecoMundo(muro, k) {
  if (muro === 'f') return {x: -SX + (k + 0.5) * C, z: -SZ, rot: 0, nx: 0, nz: 1};
  if (muro === 'i') return {x: -SX, z: -SZ + (k + 0.5) * C, rot: Math.PI / 2, nx: 1, nz: 0};
  return {x: SX, z: -SZ + (k + 0.5) * C, rot: -Math.PI / 2, nx: -1, nz: 0};
}

export function hayWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

// montarEscena(lienzo, casa) → {poner, quitar, estilo, prender, personas, seguir, cuadro, arrancar, camara, noche}
// casa: lo que manda el servidor en hello ({plano, muebles, pared, piso}).
export async function montarEscena(lienzo, casa, {noche = esNoche(), alCuadro = null, icono = null} = {}) {
  medidas(casa.plano);
  densidad(HD2D);
  await cargarModelos();
  const NOCHE = noche, MODO = NOCHE ? 'noche' : 'dia';
  // pantalla real con tope, para que el teléfono no sufra
  // (se vuelve a medir al girar el celular: ver redimensionar)
  const CAP = 1.9e6;
  const tamano = () => { const DPR = Math.min(devicePixelRatio || 1, 2); let w = Math.round(innerWidth * DPR), h = Math.round(innerHeight * DPR); const f = Math.min(1, Math.sqrt(CAP / (w * h))); return [Math.round(w * f), Math.round(h * f)]; };
  let [RW, RH] = tamano();

  const renderer = new THREE.WebGLRenderer({canvas: lienzo, antialias: false, powerPreference: 'high-performance'});
  renderer.setPixelRatio(1); renderer.setSize(RW, RH, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = NOCHE ? 1.05 : 0.92;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(NOCHE ? '#0c0a12' : '#1a1418');
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = NOCHE ? 0.08 : 0.3;

  const malla = (geom, mat, {pos, rot, sombra = true, recibe = true, padre = scene} = {}) => {
    const m = new THREE.Mesh(geom, mat); if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot);
    m.castShadow = sombra; m.receiveShadow = recibe; padre.add(m); return m;
  };
  // Caja con UV en metros según el plano del muro, para que el papel siga continuo entre piezas.
  const caja = (w, h, d, c, mats, plano, padre) => {
    const geo = new THREE.BoxGeometry(w, h, d); geo.translate(...c);
    const p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, plano === 'z' ? p.getX(i) : plano === 'xd' ? p.getZ(i) : -p.getZ(i), p.getY(i));
    return malla(geo, mats, {padre});
  };

  // ---- el cuarto: los muros (con molduras y ventana) y el piso. Cada diseño se arma una sola vez y queda guardado: volver a
  // uno que ya pusiste no pinta sus texturas ni compila nada, y cambiar la pared no rehace el piso.
  const armados = {pared: new Map(), piso: new Map()};
  let muros = null, suelo = null;                                // los puestos: {tipo, id, g, tiras, rev}
  const mapaCielo = TX.cielo(MODO);
  const tapaDe = (id) => new THREE.MeshStandardMaterial({color: id === 'neon' ? '#0f0c18' : '#3b2a26', roughness: 0.85});
  function armar(tipo, id) {
    if (!armados[tipo].has(id)) armados[tipo].set(id, tipo === 'pared' ? armarMuros(id) : armarPiso(id));
    return armados[tipo].get(id);
  }
  // Lo armado para otro plano ya no calza: se devuelve su memoria (los materiales quedan, así lo nuevo no compila de nuevo).
  function desarmar() {
    for (const tipo of ['pared', 'piso']) {
      for (const {g} of armados[tipo].values()) {
        scene.remove(g);
        g.traverse((o) => { if (!o.isMesh) return; o.geometry.dispose(); for (const m of [o.material].flat()) for (const k of ['map', 'normalMap', 'emissiveMap', 'roughnessMap']) if (m[k] !== mapaCielo) m[k]?.dispose(); });
      }
      armados[tipo].clear();
    }
    muros = suelo = null;
  }
  function armarPiso(sid) {
    const cuarto = new THREE.Group();
    const F = PISOS[sid]({NOCHE, S: SX, SZ, Q: new URLSearchParams(), ni: NI, nj: NJ, rejillas: {[`${NI - 1},${NJ > 4 ? 2 : 1}`]: 'cian', [`${NI - 1},${NJ > 4 ? 3 : 2}`]: 'cian', '0,3': 'rosa', '0,4': 'rosa'}, trampas: ['3,1', '1,4']});
    const base = new THREE.MeshStandardMaterial({color: '#6e4b3b', roughness: 0.7}), canto = F.canto || base;
    armarPisoPlano({medidas: {C, SX, SZ, id: PLANO}, malla, piso: F.piso, canto, padre: cuarto});
    const extrasPiso = new THREE.Group(); cuarto.add(extrasPiso); F.extras({scene: extrasPiso});
    pixelarMundo(cuarto, HD2D, {grano: 0.07, pasos: 5});
    return {tipo: 'piso', id: sid, g: cuarto, tiras: [], rev: null};
  }
  function armarMuros(pid) {
    const cuarto = new THREE.Group(), tiras = [];
    const D = {...DISENOS[pid]({NOCHE, S: SX, H, FR, K, P: C, u0: -SX, muros: murosAltos({C, SX, SZ, id: PLANO}), escalaPapel: 1.4}), tapa: tapaDe(pid)};
    armarMurosPlano({medidas: {C, K, H, T, FR, VEN0, SX, SZ, id: PLANO}, malla, caja, D, noche: NOCHE, padre: cuarto});
    // techo que no se ve pero da sombra: la luz de afuera entra solo por la ventana
    // (monta sobre los muros: entre el techo y el borde del muro no puede quedar rendija, o el sol pinta una raya en el piso)
    const zt0 = -SZ - T - 0.05, zt1 = SZ + 0.5;
    const techo = new THREE.Mesh(new THREE.BoxGeometry(2 * SX + 2 * T + 0.1, 0.05, zt1 - zt0), new THREE.MeshBasicMaterial({colorWrite: false, depthWrite: false}));
    techo.position.set(0, H - 0.02, (zt0 + zt1) / 2); techo.castShadow = true; techo.receiveShadow = false; techo.userData.sinAO = true; cuarto.add(techo);
    const mo = D.moldura;
    const extrasPared = new THREE.Group(); cuarto.add(extrasPared); D.extras({scene: extrasPared, VEN: ventanas()[0], tiras});
    // ventana: marco, travesaños, alféizar, vidrio, el cielo afuera, barra y cortinas
    const g = new THREE.Group(), {w, y0, y1} = VEN0, vh = y1 - y0, yc = (y0 + y1) / 2, zf = -0.07;
    const vidrio = new THREE.MeshPhysicalMaterial({color: '#dfeeff', roughness: 0.04, transparent: true, opacity: NOCHE ? 0.1 : 0.08, depthWrite: false});
    const cielo = new THREE.MeshBasicMaterial({map: mapaCielo});
    const tela = new THREE.MeshPhysicalMaterial({color: '#f3ebdd', roughness: 0.9, sheen: 0.7, sheenRoughness: 0.5, sheenColor: '#ffffff', side: THREE.DoubleSide, transparent: true, opacity: 0.93, emissive: new THREE.Color('#ffd9a0'), emissiveIntensity: NOCHE ? 0 : 0.12});
    const m = (geo, mat, pos, extra = {}) => malla(geo, mat, {pos, padre: g, ...extra});
    for (const y of [y0 + 0.03, y1 - 0.03]) m(new THREE.BoxGeometry(w, 0.06, 0.07), mo, [0, y, zf]);
    for (const x of [-w / 2 + 0.03, w / 2 - 0.03]) m(new THREE.BoxGeometry(0.06, vh, 0.07), mo, [x, yc, zf]);
    m(new THREE.BoxGeometry(0.04, vh, 0.05), mo, [0, yc, zf]);
    m(new THREE.BoxGeometry(w, 0.04, 0.05), mo, [0, yc + 0.12, zf]);
    m(new RoundedBoxGeometry(w + 0.22, 0.045, 0.2, 2, 0.012), mo, [0, y0 - 0.005, 0.03]);
    m(new THREE.PlaneGeometry(w, vh), vidrio, [0, yc, zf + 0.01], {sombra: false, recibe: false}).userData.sinAO = true;
    m(new THREE.PlaneGeometry(2.6, 1.7), cielo, [0.25, 1.35, -0.55], {sombra: false, recibe: false}).userData.sinAO = true;
    const yb = y1 + 0.13;
    m(new THREE.CylinderGeometry(0.014, 0.014, w + 0.7, 14), D.barra, [0, yb, 0.1], {rot: [0, 0, Math.PI / 2]});
    for (const x of [-(w / 2 + 0.36), w / 2 + 0.36]) m(new THREE.SphereGeometry(0.028, 16, 12), D.barra, [x, yb, 0.1]);
    for (const [x0, fin] of [[-w / 2 - 0.24, false], [w / 2 - 0.46, true]]) m(cortina({ancho: 0.7, alto: yb - (y0 - 0.16), haciaFin: fin, seed: fin ? 2 : 5}), tela, [x0, yb - 0.01, 0.06]).userData.sinAO = true;
    g.scale.setScalar(K);
    ventanas().forEach((v, n) => { const o = n ? g.clone(true) : g; o.position.set(v.x, 0, -SZ); cuarto.add(o); });
    pixelarMundo(cuarto, HD2D, {grano: 0.07, pasos: 5});
    return {tipo: 'pared', id: pid, g: cuarto, tiras, rev: null};
  }

  // ---- la entrada: al frente, en las dos casillas de la puerta: felpudo, umbral y la luz de afuera
  // `alPlano`: lo que se vuelve a ubicar cuando la casa cambia de plano (las luces son siempre las mismas: nada recompila)
  const alPlano = [];
  {
    const cv = document.createElement('canvas'); cv.width = 50; cv.height = 25;
    const g = cv.getContext('2d'), r = TX.rng(31);
    g.fillStyle = '#9c4a32'; g.fillRect(0, 0, 50, 25);
    g.fillStyle = '#d9a441'; g.fillRect(3, 3, 44, 19);
    g.fillStyle = '#c2793a'; for (let x = 5; x < 45; x += 4) for (let y = 5; y < 20; y += 4) if ((x + y) % 8 === 2) g.fillRect(x, y, 2, 2);
    g.fillStyle = '#9c4a32'; g.fillRect(9, 11, 32, 3); g.fillRect(23, 6, 4, 13);
    for (let k = 0; k < 120; k++) { g.fillStyle = r() < 0.5 ? 'rgba(255,240,200,.18)' : 'rgba(60,30,20,.14)'; g.fillRect(Math.floor(r() * 50), Math.floor(r() * 25), 1, 1); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter;
    const felpudo = malla(new RoundedBoxGeometry(1.0, 0.025, 0.5, 2, 0.01), conTiras(new THREE.MeshStandardMaterial({map: t, roughness: 0.95})), {sombra: false});
    const umbral = malla(new RoundedBoxGeometry(1.24, 0.035, 0.1, 2, 0.01), conTiras(new THREE.MeshStandardMaterial({color: '#7a4b33', roughness: 0.7})));
    const lc = document.createElement('canvas'); lc.width = 8; lc.height = 64;
    const lg = lc.getContext('2d'), gr = lg.createLinearGradient(0, 64, 0, 0);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    lg.fillStyle = gr; lg.fillRect(0, 0, 8, 64);
    const luzFuera = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.6), new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(lc), color: NOCHE ? '#3a4a80' : '#ffd9a0', transparent: true, opacity: NOCHE ? 0.35 : 0.42, blending: THREE.AdditiveBlending, depthWrite: false}));
    luzFuera.rotation.x = -Math.PI / 2; luzFuera.userData.sinAO = true; scene.add(luzFuera);
    const portal = new THREE.PointLight(NOCHE ? '#7f95ff' : '#ffd2a0', NOCHE ? 0.5 : 1.0, 2.4, 2); scene.add(portal);
    alPlano.push(() => {
      const x = -SX + planoDe(PLANO).door[1][0] * C;
      felpudo.position.set(x, 0.012, SZ - 0.34); umbral.position.set(x, 0.0175, SZ - 0.04); luzFuera.position.set(x, 0.03, SZ - 0.8); portal.position.set(x, 0.9, SZ + 0.3);
    });
  }

  // ---- luces: cielo, el sol (o la luna) por la ventana, relleno y la luz tibia de la pieza
  scene.add(new THREE.HemisphereLight(NOCHE ? '#4a5aa0' : '#e2ecff', NOCHE ? '#251c38' : '#b98d66', NOCHE ? 0.75 : 0.78));
  const dirSol = V(0.28, -0.62, 1).normalize();
  const sol = new THREE.DirectionalLight(NOCHE ? '#a6bcff' : '#ffd6a0', NOCHE ? 0.55 : 2.5);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  alPlano.push(() => {
    const centro = V(0, 0.4, -SZ + 1.1), RS = Math.max(SX, SZ) + 1.5;
    sol.position.copy(centro).addScaledVector(dirSol, -10); sol.target.position.copy(centro);
    Object.assign(sol.shadow.camera, {left: -RS, right: RS, top: RS, bottom: -RS, near: 0.5, far: 26}); sol.shadow.camera.updateProjectionMatrix();
  });
  sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.02; sol.shadow.radius = 3;
  scene.add(sol, sol.target);
  const relleno = new THREE.DirectionalLight(NOCHE ? '#6f7fc8' : '#fff1de', NOCHE ? 0.3 : 0.5);
  relleno.position.set(2.5, 7, 10); scene.add(relleno);
  if (!NOCHE) { const rebote = new THREE.PointLight('#ffc89a', 0.7, 4, 2); scene.add(rebote); alPlano.push(() => rebote.position.set(ventanas()[0].x + 0.4, 0.8, -SZ + 1.6)); }
  else {
    const tibia = new THREE.PointLight('#ffa860', 0.6, 5, 2); scene.add(tibia); alPlano.push(() => tibia.position.set(ventanas().at(-1).x + 1.08, 1.5 * K, -SZ + 1.2));
    const rincon = new THREE.PointLight('#ffb878', 0.6, 3.2, 2); scene.add(rincon); alPlano.push(() => rincon.position.set(ventanas()[0].x - 0.98, 1.8 * K, -SZ + 1.02));
  }
  // haz de luz por la ventana y polvo flotando en él
  {
    const brillo = TX.brillo(), largo = 3.0, mg = 0.04, c0 = NOCHE ? [0.014, 0.02, 0.034] : [0.1, 0.078, 0.047];
    const haz = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide}));
    haz.userData.sinAO = true; scene.add(haz);
    const polvo = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({size: 1, sizeAttenuation: false, map: brillo, color: NOCHE ? '#9fb4ff' : '#fff0d0', transparent: true, opacity: NOCHE ? 0.35 : 0.7, blending: THREE.AdditiveBlending, depthWrite: false}));
    scene.add(polvo);
    const poner3 = (o, attrs) => { o.geometry.dispose(); o.geometry = new THREE.BufferGeometry(); for (const [k, v] of Object.entries(attrs)) o.geometry.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)); };
    alPlano.push(() => {
      const pos = [], col = [], pts = [], r = TX.rng(9), vs = ventanas();
      const quad = (a, b, c, d, ca, cb, cc, cd) => { for (const [p, k] of [[a, ca], [b, cb], [c, cc], [a, ca], [c, cc], [d, cd]]) { pos.push(p.x, p.y, p.z); col.push(c0[0] * k, c0[1] * k, c0[2] * k); } };
      for (const VEN of vs) {
        const esq = [[VEN.x0 + mg, VEN.y0 + mg], [VEN.x1 - mg, VEN.y0 + mg], [VEN.x1 - mg, VEN.y1 - mg], [VEN.x0 + mg, VEN.y1 - mg]];
        // el haz termina donde toca el piso (o donde se acaba): en los planos bajos no puede asomarse por el borde del frente
        let fondo = 0; while (hayCasilla(vaciaP, Math.floor((VEN.x + SX) / C), fondo)) fondo++;
        const hasta = (p) => Math.min(largo, p.y / -dirSol.y, (fondo * C - 0.02) / dirSol.z);
        const cerca = esq.map(([x, y]) => V(x, y, -SZ + 0.02)), l = cerca.map(hasta), lejos = cerca.map((p, i) => p.clone().addScaledVector(dirSol, l[i])), luz = l.map((x) => 1 - x / largo);
        for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(cerca[i], cerca[j], lejos[j], lejos[i], 1, 1, luz[j], luz[i]); }
        for (let k = 0; k < (NOCHE ? 50 : 130) / vs.length; k++) { const u = r(), v = r(), w = r() * 0.9; const p = V(VEN.x0 + (VEN.x1 - VEN.x0) * u, VEN.y0 + (VEN.y1 - VEN.y0) * v, -SZ).addScaledVector(dirSol, w * largo); if (p.y > 0 && p.z < -SZ + fondo * C) pts.push(p.x, p.y, p.z); }
      }
      poner3(haz, {position: pos, color: col}); poner3(polvo, {position: pts});
    });
  }
  for (const f of alPlano) f();
  // las 4 luces de las lámparas (siempre las mismas cuatro: así la pieza no recompila nada al prender o apagar)
  const pozo = Array.from({length: LUCES}, () => { const l = new THREE.PointLight('#ffc98e', 0, 3.8, 1.25); scene.add(l); return l; });

  // ---- muebles: cada uno en su casilla (o encima de una mesa, o colgado), con el modelo centrado y el pie en y = 0
  const muebles = new Map();                                    // uid -> {m, o, g}
  function centrar(o) {
    const c = cajaMallas(o.grupo);
    o.grupo.position.set(-(c.min.x + c.max.x) / 2, -c.min.y, -(c.min.z + c.max.z) / 2);
    return c;
  }
  function ubicar(r) {
    const {m, g} = r;
    if (m.muro) {
      const w = huecoMundo(m.muro, m.k);
      g.position.set(w.x + w.nx * 0.004, yMuro(m.muro, m.k), w.z + w.nz * 0.004); g.rotation.y = w.rot; return;
    }
    if (m.sobre) {
      const h = muebles.get(m.sobre.uid); if (!h || h.m.sobre || h.m.muro) { g.visible = false; return; }
      const [i, j] = cellsOf(h.m)[m.sobre.k] || [h.m.i, h.m.j], w = aMundo(i, j);
      g.visible = true; g.position.set(w.x, pisoEn(i, j) + h.o.alto, w.z); g.rotation.y = giroModelo(m.tpl, m.dir) * Math.PI / 2; return;
    }
    const [ni, nj] = fpOf(m.tpl, m.dir), w = aMundo(m.i + (ni - 1) / 2, m.j + (nj - 1) / 2);
    g.position.set(w.x, Math.max(...cellsOf(m).map(([a, b]) => pisoEn(a, b))), w.z); g.rotation.y = giroModelo(m.tpl, m.dir) * Math.PI / 2;
  }
  function poner(m) {
    let r = muebles.get(m.uid);
    if (!r || r.m.tpl !== m.tpl) {
      if (r) quitar(m.uid, false);
      const o = crearMueble(m.tpl), g = new THREE.Group(), c = centrar(o);
      if (m.muro) o.grupo.position.z = -c.min.z;               // la espalda contra el muro
      if (o.luz) { o.grupo.remove(o.luz); o.luz.visible = false; } // su luz la presta el pozo
      g.add(o.grupo); g.userData.uid = m.uid; scene.add(g);
      pixelarMundo(g, HD2D, {grano: 0.07, pasos: 5});
      r = {m, o, g}; muebles.set(m.uid, r);
    }
    r.m = m; ubicar(r);
    if (r.o.prender) r.o.prender(!!m.on, true);
    for (const x of muebles.values()) if (x.m.sobre?.uid === m.uid) ubicar(x);   // lo de encima se va con su mesa
    return r;
  }
  // Lo que se arma en código trae sus propias mallas y texturas: al sacarlo se devuelven a la tarjeta de video (los básicos
  // comparten las suyas). El material se queda, así el próximo igual no compila de nuevo.
  function soltar(r) {
    if (r.m.tpl in BASICOS) return;
    r.g.traverse((o) => { if (!o.isMesh) return; o.geometry.dispose(); for (const m of [o.material].flat()) for (const k of ['map', 'normalMap', 'emissiveMap', 'roughnessMap']) m[k]?.dispose(); });
  }
  function quitar(uid, conEncima = true) {
    const r = muebles.get(uid); if (!r) return;
    scene.remove(r.g); muebles.delete(uid); soltar(r);
    if (conEncima) for (const x of [...muebles.values()]) if (x.m.sobre?.uid === uid) quitar(x.m.uid);
  }
  function prender(uid, on) { const r = muebles.get(uid); if (r?.o.prender) { r.m = {...r.m, on: !!on}; r.o.prender(!!on); } }
  // Pared o piso nuevos sin recargar: el cuarto nuevo se arma encima del viejo y se descubre en el sombreador. La pared baja
  // como papel que se desenrolla (con un borde de luz); el piso se arma en anillos de baldosas desde `centro` ([i, j]).
  let revela = null;
  function revelable(m, tipo, u) {
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
      prev?.call(m, sh, r);
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRev_;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvRev_ = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      const calc = tipo === 'pared'
        ? 'float px_ = 1.0 / uPx_;\n  float yq_ = (floor(vRev_.y * uPx_) + 0.5) * px_;\n  if (yq_ < uRev_) discard;\n  float borde_ = yq_ - uRev_ < 2.0 * px_ ? 1.0 : 0.0;'
        : 'float rq_ = max(abs(floor((vRev_.x - uCentro_.x) / uC_ + 0.5)), abs(floor((vRev_.z - uCentro_.y) / uC_ + 0.5)));\n  if (rq_ > uRev_) discard;\n  float borde_ = rq_ > uRev_ - 0.5 ? 0.45 : 0.0;';
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRev_;\nuniform float uRev_, uC_, uPx_;\nuniform vec2 uCentro_;')
        .replace('void main() {', 'void main() {\n  ' + calc)
        .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * 1.5 + vec3(0.05, 0.04, 0.025), borde_);');
    };
    const base = m.customProgramCacheKey?.bind(m);
    m.customProgramCacheKey = () => (base ? base() : '') + '|rev-' + tipo;
    m.needsUpdate = true;
  }
  // El sombreador que descubre se agrega la primera vez que ese diseño se estrena y se compila antes de mostrarlo.
  function descubrible(x) {
    if (x.rev) return;
    x.rev = {uRev_: {value: 0}, uC_: {value: C}, uPx_: {value: HD2D}, uCentro_: {value: new THREE.Vector2()}};
    for (const m of matsDe(x)) revelable(m, x.tipo, x.rev);
  }
  function matsDe(x) { const s = new Set(); x.g.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) if (m) s.add(m); }); return s; }
  const asomado = (x, si) => { for (const m of matsDe(x)) { m.polygonOffset = si; m.polygonOffsetFactor = si ? -1 : 0; m.polygonOffsetUnits = si ? -2 : 0; } };
  const entero = (x) => { if (x.rev) x.rev.uRev_.value = x.tipo === 'pared' ? -1e3 : 1e3; };
  function dejar(x) {                                            // x queda puesto, sin animación
    const v = x.tipo === 'pared' ? muros : suelo;
    if (v && v !== x) scene.remove(v.g);
    entero(x); scene.add(x.g);
    if (x.tipo === 'pared') { muros = x; prenderTiras(x.tiras); } else suelo = x;
  }
  let turno = 0;
  function estilo({pared, piso}, {animar = false, centro = [(NI - 1) / 2, (NJ - 1) / 2]} = {}) {
    const p = paredDe(pared), s = pisoDe(piso), mio = ++turno;
    if (revela) terminarRevela();
    const cambios = [['pared', p, muros], ['piso', s, suelo]].filter(([, id, v]) => v?.id !== id).map(([t, id]) => armar(t, id));
    if (!cambios.length) return;
    remirar();
    if (!animar) { cambios.forEach(dejar); return; }
    // el diseño nuevo se compila aparte y la pieza sigue andando con el viejo; cuando está listo, se descubre
    cambios.forEach(descubrible);
    Promise.all(cambios.map((x) => compilar(x.g))).then(() => {
      if (mio !== turno) return;                                 // mientras tanto pediste otro
      const [x, ...otros] = cambios, c = aMundo(centro[0], centro[1]), R = Math.ceil(Math.max(centro[0], NI - 1 - centro[0], centro[1], NJ - 1 - centro[1]));
      otros.forEach(dejar);
      x.rev.uCentro_.value.set(c.x, c.z); x.rev.uRev_.value = x.tipo === 'pared' ? 1e3 : -1;
      asomado(x, true); scene.add(x.g);
      if (x.tiras.length) prenderTiras(x.tiras);
      revela = {x, tipo: x.tipo, u: x.rev, t: 0, R};
      remirar();
    });
  }
  function terminarRevela() { const {x} = revela; revela = null; asomado(x, false); dejar(x); }
  function moverRevela(dt) {
    if (!revela) return;
    const r = revela; r.t += dt;
    if (r.tipo === 'pared') {
      const k = Math.min(1, r.t / 0.95), e = k * k * (3 - 2 * k), y = (H + 0.25) + (-0.06 - (H + 0.25)) * e;
      r.u.uRev_.value = Math.floor(y * HD2D) / HD2D;
      if (k >= 1) terminarRevela();
    } else {
      r.u.uRev_.value = Math.min(r.R, Math.floor(r.t / 0.07));
      if (r.t > (r.R + 1) * 0.07 + 0.08) terminarRevela();
    }
  }
  const vestir = (est) => { for (const x of [armar('pared', paredDe(est.pared)), armar('piso', pisoDe(est.piso))]) dejar(x); };
  vestir(casa);
  // Otra casa u otro plano sin recargar la página (los muebles se quitan antes y se ponen después).
  function forma(id, est) {
    if ((PLANOS[id] ? id : 'cuadrada') === PLANO) { estilo(est); return; }
    if (revela) terminarRevela();
    turno++; desarmar();                                         // (turno: un diseño que se esté compilando era para el otro plano)
    medidas(id); for (const f of alPlano) f();
    vestir(est); remirar();
    ajustarDist(); if (enVista) vg = vistaGeneral(...vistaArgs); primero = true;
  }
  for (const m of casa.muebles || []) if (!m.sobre) poner(m);
  for (const m of casa.muebles || []) if (m.sobre) poner(m);

  // ---- gente
  const capa = new THREE.Scene();                                // nombres y globos: encima de todo, sin el filtro pixel
  const personas = crearPersonas(scene, {hd2d: HD2D, talla: TALLA, aMundo, icono, capa, piso: pisoDeXZ});

  // ---- cámara de frente que sigue a tu personaje
  // KPX: pixeles de pantalla por pixel del personaje. Se mide con el lado corto y el largo de la pantalla, así el personaje
  // mide lo mismo con el celular en vertical o en horizontal.
  const kpxDe = (w, h) => 18 * Math.min(Math.min(w, h) / 1080, Math.max(w, h) / 2340);
  const PITCH = 30 * Math.PI / 180, FOV = 26;                   // baja: se ve el muro del fondo y su ventana
  let KPX = kpxDe(RW, RH);
  const PJY = -0.25, TECHO = 0.9, PISO = -0.97, YM = 0.5;
  const camara = new THREE.PerspectiveCamera(FOV, RW / RH, 0.5, 80);
  let dist = RH / (2 * Math.tan(FOV / 2 * Math.PI / 180) * 24 * KPX), tx = 0, tz = 0, xSuave = 0, zSuave = 0, primero = true;
  const ponerCamara = (x, z, d = dist) => { camara.position.set(x, YM + Math.sin(PITCH) * d, z + Math.cos(PITCH) * d); camara.lookAt(x, YM, z); camara.updateMatrixWorld(); };
  const ndc = (p) => p.clone().project(camara);
  const buscar = (f, meta, a, b) => { for (let k = 0; k < 48; k++) { const m = (a + b) / 2; if (f(m) < meta) a = m; else b = m; } return (a + b) / 2; };
  let sigue = null;
  const foco = () => { const q = personas.de(sigue); return q ? V(q.pos.x, q.piso, q.pos.z) : V(0, 0, aMundo((NI - 1) / 2, NJ - 2).z); };
  let alzado = 0;                                                // > 0: tu personaje sube en la pantalla (un globo abajo)
  function encuadrar() {
    const f = foco(), cpj = V(f.x, f.y + 0.5, f.z), borde = V(0, H, -SZ - T), zona = [-SZ - 2, SZ + 4];
    tx = 0;
    tz = buscar((z) => { ponerCamara(tx, z); return ndc(cpj).y; }, PJY + alzado, ...zona); ponerCamara(tx, tz);
    const frente = V(0, 0, SZ + 0.02);
    if (!alzado && ndc(frente).y > PISO) { tz = buscar((z) => { ponerCamara(tx, z); return ndc(frente).y; }, PISO, ...zona); ponerCamara(tx, tz); }
    if (ndc(borde).y < TECHO) { tz = buscar((z) => { ponerCamara(tx, z); return ndc(borde).y; }, TECHO, ...zona); ponerCamara(tx, tz); }
    const LADO = 0.62, xs = ndc(cpj).x;
    if (Math.abs(xs) > LADO) { const sg = Math.sign(xs); tx = buscar((x) => { ponerCamara(x, tz); return -ndc(cpj).x; }, -sg * LADO, sg > 0 ? 0 : -SX, sg > 0 ? SX : 0); ponerCamara(tx, tz); }
  }
  const pxPorMetro = (p) => (ndc(p.clone().add(V(0.5, 0, 0))).x - ndc(p.clone().add(V(-0.5, 0, 0))).x) / 2 * RW;
  const ajustarDist = () => { for (let it = 0; it < 8; it++) { encuadrar(); const f = foco(); dist *= pxPorMetro(V(f.x, 0.5, f.z)) / (24 * KPX); } };
  ajustarDist();
  // la vista de decorar: mirando al medio, desde lo justo para ver del borde del muro del fondo hasta el frente, a la
  // derecha de lo que tape el lado izquierdo de la pantalla (`izq`: la fracción del ancho que ocupa la Mochila)
  // (`abajo`: la fracción del alto que tapa la Mochila cuando va abajo, con el celular en vertical)
  function vistaGeneral(izq = 0, abajo = 0) {
    const borde = V(0, H, -SZ - T), frente = V(0, 0, SZ + 0.25), der = V(SX + T, 0, SZ), izqP = V(-SX - T, 0, SZ), lim = -1 + 2 * izq + 0.04, suelo = -1 + 2 * abajo + 0.04;
    for (let d = dist; d < dist * 6; d *= 1.03) {
      let x = 0;
      const z = buscar((z) => { ponerCamara(0, z, d); return ndc(borde).y; }, 0.86, -SZ - 6, SZ + 8);
      if (izq > 0) x = buscar((x) => { ponerCamara(x, z, d); return -ndc(der).x; }, -0.96, -SX * 4, SX * 4);
      ponerCamara(x, z, d);
      if (ndc(frente).y >= Math.max(-0.86, suelo) && ndc(der).x <= 0.97 && ndc(izqP).x >= lim) {
        if (abajo <= 0) return {x, z, d};
        // en vertical manda el ancho: la pieza queda centrada en el espacio libre sobre la Mochila
        const alto = ndc(borde).y - ndc(frente).y, techo = Math.min(0.86, (0.9 + suelo) / 2 + alto / 2);
        const z2 = buscar((z) => { ponerCamara(x, z, d); return ndc(borde).y; }, techo, -SZ - 6, SZ + 8);
        return {x, z: z2, d};
      }
    }
    return {x: 0, z: 0, d: dist * 2};
  }
  let vg = vistaGeneral();
  let enVista = false, mezcla = 0;
  encuadrar(); xSuave = tx; zSuave = tz;

  // ---- posproceso (el pixel fino aprobado): AO de contacto, brillo, la maqueta HD-2D
  const rt = new THREE.WebGLRenderTarget(RW, RH, {type: THREE.HalfFloatType});
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camara));
  const ao = new GTAOPass(scene, camara, RW, RH);
  ao.updateGtaoMaterial({radius: 0.32, distanceExponent: 1.3, thickness: 1.2, scale: 1.4, samples: 16});
  ao.updatePdMaterial({lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16});
  ao.blendIntensity = NOCHE ? 0.9 : 1.0;
  const ov = ao.overrideVisibility.bind(ao), rv = ao.restoreVisibility.bind(ao);
  ao.overrideVisibility = function () { ov(); this._fondo = this.scene.background; this.scene.background = null; this.scene.traverse((o) => { if (o.userData.sinAO || o.isSprite) o.visible = false; }); };
  ao.restoreVisibility = function () { rv(); this.scene.background = this._fondo; };
  composer.addPass(ao);
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(RW, RH), NOCHE ? 0.4 : 0.22, 0.35, 1.05));
  composer.addPass(new OutputPass());
  const mq = new ShaderPass(MAQUETA); mq.uniforms.res.value.set(RW, RH); mq.uniforms.radio.value = 4 * RH / 1080; mq.uniforms.banda.value = 0.24;
  if (NOCHE) mq.uniforms.vig.value = 0.32;
  composer.addPass(mq);

  // calidad automática: si el aparato no alcanza ~40 cuadros por segundo, primero sin AO y después menos resolución
  // (se mira al entrar y otra vez cada vez que cambia la pared o el piso: lo que alcanzaba con uno puede no alcanzar con otro)
  let cuadros = 0, t0m = 0, nivel = 0, mirando = true;
  function remirar() { mirando = nivel < 2; t0m = 0; }
  function medir(ahora) {
    if (!mirando) return;
    if (revela || !t0m) { t0m = ahora + 600; cuadros = 0; return; }   // los primeros cuadros tras un cambio no cuentan
    if (ahora < t0m) return;
    cuadros++;
    if (ahora - t0m < 1500) return;
    const fps = cuadros * 1000 / (ahora - t0m); t0m = ahora; cuadros = 0;
    if (fps >= 40) { mirando = false; return; }
    nivel++;
    if (nivel === 1) ao.enabled = false;
    else { escala = 0.7; aplicarTamano(); mirando = false; }
  }
  let escala = 1;
  function aplicarTamano() {
    const w = Math.round(RW * escala), h = Math.round(RH * escala);
    mq.uniforms.res.value.set(w, h); mq.uniforms.radio.value = 4 * RH / 1080; renderer.setSize(w, h, false); composer.setSize(w, h);
  }
  // Al girar el celular (o cambiar el tamaño de la ventana): la escena se vuelve a medir entera, sin estirarse.
  let vistaArgs = [0, 0];
  function redimensionar() {
    const [w, h] = tamano(); if (w === RW && h === RH) return;
    RW = w; RH = h; KPX = kpxDe(RW, RH);
    camara.aspect = RW / RH; camara.updateProjectionMatrix();
    aplicarTamano(); ajustarDist(); primero = true;
    if (enVista) vg = vistaGeneral(...vistaArgs);
  }

  // ---- cuadro a cuadro
  let antes = 0;
  function luces() {
    const prendidas = [...muebles.values()].filter((r) => r.o.luz && r.g.visible).map((r) => {
      const p = r.o.luz.position.clone(); r.o.grupo.localToWorld(p); return {uid: r.m.uid, x: p.x, z: p.z, p, luz: r.o.luz};
    }).filter((l) => l.luz.intensity > 0.001);
    const elegidas = new Set(lucesCercanas(prendidas, camara.position));
    let n = 0;
    for (const l of prendidas) if (elegidas.has(l.uid) && n < LUCES) {
      const d = pozo[n++]; d.position.copy(l.p); d.color.copy(l.luz.color); d.intensity = l.luz.intensity; d.distance = l.luz.distance; d.decay = l.luz.decay;
    }
    for (; n < LUCES; n++) pozo[n].intensity = 0;
  }
  function cuadro(dt, ahora = performance.now(), dibujar = true) {
    personas.cuadro(dt, ahora);
    for (const r of muebles.values()) r.o.animar?.(ahora / 1000, dt);
    alCuadro?.(dt, ahora);
    encuadrar();
    if (primero) { xSuave = tx; zSuave = tz; primero = false; }
    zSuave += (tz - zSuave) * Math.min(1, dt * 5); xSuave += (tx - xSuave) * Math.min(1, dt * 5);
    mezcla = Math.max(0, Math.min(1, mezcla + (enVista ? dt : -dt) / 0.55));
    const sv = mezcla * mezcla * (3 - 2 * mezcla);
    ponerCamara(xSuave + (vg.x - xSuave) * sv, zSuave + (vg.z - zSuave) * sv, dist + (vg.d - dist) * sv);
    moverRevela(dt);
    // el plano del personaje se estira hacia arriba lo que la cámara lo achata al mirarlo desde arriba: pixeles cuadrados
    const f = foco(), alto = (ndc(V(f.x, 1, f.z)).y - ndc(V(f.x, 0, f.z)).y) / 2 * RH;
    personas.estirar(24 * KPX * TALLA / alto);
    luces();
    if (dibujar) { composer.render(); renderer.autoClear = false; renderer.clearDepth(); renderer.render(capa, camara); renderer.autoClear = true; }
  }
  function paso(ahora) {
    const dt = antes ? Math.min(0.05, (ahora - antes) / 1000) : 0.016; antes = ahora;
    cuadro(dt, ahora); medir(ahora);
  }
  const rayo = (cx, cy) => { const r = lienzo.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1), camara); return ray; };
  // compila sin frenar los cuadros: toda la pieza, o solo un grupo que todavía no está en ella (con las luces de la pieza)
  function compilar(g = scene) { const previo = renderer.getRenderTarget(); renderer.setRenderTarget(composer.readBuffer); try { return renderer.compileAsync(g, camara, scene).catch(() => {}); } finally { renderer.setRenderTarget(previo); } }
  return {
    scene, camara, renderer, personas, noche: NOCHE, muebles,
    poner, quitar, prender, estilo, forma, cuadro, plano: () => PLANO,
    seguir(id) { sigue = id; primero = true; },
    alzar(n = 0) { alzado = n; },
    vista(si, izq = 0, abajo = 0) { enVista = !!si; if (si) { vistaArgs = [izq, abajo]; vg = vistaGeneral(izq, abajo); } },
    redimensionar,
    // el hueco de muro bajo un punto de la pantalla ({muro: 'f' | 'i' | 'd', k}), o null
    huecoEn(cx, cy) {
      const ray = rayo(cx, cy).ray, p = new THREE.Vector3(), hits = [];
      const probar = (plano, muro, k, n) => { if (ray.intersectPlane(plano, p) && p.y >= 0 && p.y <= H && k(p) >= 0 && k(p) < n) hits.push([ray.origin.distanceTo(p), muro, k(p)]); };
      probar(new THREE.Plane(V(0, 0, 1), SZ), 'f', (q) => Math.floor((q.x + SX) / C), NI);
      probar(new THREE.Plane(V(1, 0, 0), SX), 'i', (q) => Math.floor((q.z + SZ) / C), planoDe(PLANO).colgar.i);
      probar(new THREE.Plane(V(1, 0, 0), -SX), 'd', (q) => Math.floor((q.z + SZ) / C), planoDe(PLANO).colgar.d);
      hits.sort((a, b) => a[0] - b[0]);
      return hits.length ? {muro: hits[0][1], k: hits[0][2]} : null;
    },
    async arrancar() { await compilar(); cuadro(0.016); renderer.setAnimationLoop(paso); },
    pausa(si) { renderer.setAnimationLoop(si ? null : paso); },
    // de un punto de la pantalla (px de CSS) a la casilla del piso, o null fuera de la pieza
    casillaEn(cx, cy) {
      const {ray} = rayo(cx, cy), p = new THREE.Vector3(), a = planoDe(PLANO).alto;
      const en = (y) => { if (!ray.intersectPlane(new THREE.Plane(V(0, 1, 0), -y), p)) return null; const c = [Math.floor((p.x + SX) / C), Math.floor((p.z + SZ) / C)]; return hayCasilla(vaciaP, ...c) ? c : null; };
      if (!a) return en(0);
      const arriba = en(a.y); if (arriba && arriba[1] < a.filas) return arriba;
      const abajo = en(0); return abajo && [abajo[0], Math.max(a.filas, abajo[1])];     // si tocas las tablas del frente, la de abajo
    },
    // el mueble bajo un punto de la pantalla (el primero que toca el rayo: lo de encima de una mesa gana), o null
    muebleEn(cx, cy) {
      const hit = rayo(cx, cy).intersectObjects([...muebles.values()].map((r) => r.g), true).find((h) => h.object.visible && !h.object.userData.sinToque);
      for (let o = hit?.object; o; o = o.parent) if (o.userData.uid) return o.userData.uid;
      return null;
    },
    // el mueble bajo un punto de la pantalla y la casilla del punto que toca ({uid, i, j}), sin contar `excepto`
    toqueEn(cx, cy, excepto = null) {
      const hit = rayo(cx, cy).intersectObjects([...muebles.values()].filter((r) => r.m.uid !== excepto).map((r) => r.g), true).find((h) => h.object.visible && !h.object.userData.sinToque);
      let uid = null; for (let o = hit?.object; o && !uid; o = o.parent) uid = o.userData.uid || null;
      return uid ? {uid, i: Math.floor((hit.point.x + SX) / C), j: Math.floor((hit.point.z + SZ) / C)} : null;
    },
    // de mundo a pantalla (px de CSS), para poner cosas sobre la pieza
    aPantalla(p) { const r = lienzo.getBoundingClientRect(), n = p.clone().project(camara); return {x: r.left + (n.x + 1) / 2 * r.width, y: r.top + (1 - n.y) / 2 * r.height}; },
  };
}
