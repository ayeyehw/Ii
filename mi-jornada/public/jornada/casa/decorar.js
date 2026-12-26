// Decorar la casa (sale de deco.js de la demo, pero aquí el servidor manda): tomas algo de la Mochila o levantas lo puesto,
// lo llevas (flechas, tocando o arrastrando), lo giras y lo dejas con Listo. La pieza lo muestra al tiro y el servidor
// confirma con 'mueble'; si no lo acepta, vuelve a donde estaba con la sacudida "no". Guardar lo devuelve a la Mochila con
// lo que tenga encima. Lo chico va encima de las mesas (un hoyo por casilla de la cubierta); los cuadros, en los muros.
// Al dejarlo: cae, se aplasta, se estira y se asienta, y suelta un soplo de polvo.
import * as THREE from 'three';
import {canPlace, cellsOf, encimaDe, fpOf, MUEBLES, vueltaDe} from '../casa-core.mjs';
import {grillaDe} from './toques.js?v=2';
import {aMundo, huecoMundo, yMuro, pisoEn, NI, NJ, C} from './escena.js?v=13';

const ESPERA = 1600;                                            // ms sin respuesta del servidor = no lo aceptó

export function montarDecorar({esc, casa, gente, enviar, alCambiar = () => {}}) {
  const {scene} = esc;
  let mano = null, anims = [], reloj = 0;
  const pendientes = new Map();                                // uid -> {orig, nuevo, t, quitar}
  const anima = (f) => anims.push(f);
  const esChico = (tpl) => !!MUEBLES[tpl]?.chico, esMuro = (tpl) => !!MUEBLES[tpl]?.muro, esAlf = (tpl) => !!MUEBLES[tpl]?.alfombra;
  const grilla = () => grillaDe(casa());
  const pisadas = () => gente().map(([x, y]) => [Math.floor(x / 16), Math.floor(y / 16)]);

  // ---- reglas de lugar (las mismas del servidor)
  function cabe(m) {
    const g = grilla();
    if ((m.sobre || m.muro) && encimaDe(g, m.uid).length) return false;     // una mesa con cosas no va encima de otra ni al muro
    return canPlace(g, m, m.uid, esAlf(m.tpl) ? [] : pisadas());
  }
  // un hoyo libre de una cubierta en la casilla (i, j): {uid, k} o null
  function hoyoEn(i, j, uid) {
    const g = grilla();
    for (const h of g.items.values()) {
      const sup = MUEBLES[h.tpl]?.superficie; if (!sup || h.uid === uid || h.sobre || h.muro) continue;
      const k = cellsOf(h).findIndex(([a, b]) => a === i && b === j);
      if (k >= 0 && k < sup) return {uid: h.uid, k};
    }
    return null;
  }
  const limitar = (m) => { const [ni, nj] = fpOf(m.tpl, m.dir); return {...m, i: Math.max(0, Math.min(NI - ni, m.i)), j: Math.max(0, Math.min(NJ - nj, m.j))}; };
  // el lugar si lo llevas a la casilla (i, j): encima de una mesa si es chico y ahí hay cubierta; si no, en el piso
  function destino(i, j) {
    const {uid, tpl} = mano.m, dir = mano.m.dir | 0;
    if (esChico(tpl)) { const s = hoyoEn(i, j, uid); if (s) return {uid, tpl, sobre: s, dir}; }
    return limitar({uid, tpl, i, j, dir});
  }
  const casillaActual = (m) => (m.sobre ? cellsOf(grilla().items.get(m.sobre.uid) || {tpl: 'silla', i: 4, j: 4, dir: 0})[m.sobre.k] : [m.i, m.j]);
  // el primer lugar libre para algo recién sacado de la mochila: cerca del medio (o el primer hueco libre del muro)
  function lugarCerca(uid, tpl) {
    if (esMuro(tpl)) {
      const vuelta = vueltaDe(grilla()), medio = vuelta.length / 2, orden = [...vuelta.keys()].sort((a, b) => Math.abs(a - medio) - Math.abs(b - medio));
      for (const n of orden) { const [muro, k] = vuelta[n], m = {uid, tpl, muro, k}; if (cabe(m)) return m; }
      return {uid, tpl, muro: 'f', k: 0};
    }
    const celdas = [];
    for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) celdas.push([Math.hypot(i - (NI - 1) / 2, j - (NJ - 1) / 2), i, j]);
    celdas.sort((a, b) => a[0] - b[0]);
    for (const dir of [0, 1]) for (const [, i, j] of celdas) { const m = limitar({uid, tpl, i, j, dir}); if (cabe(m)) return m; }
    return limitar({uid, tpl, i: 4, j: 4, dir: 0});
  }

  // a qué altura descansa algo: su piso (el de abajo o el del altillo), la cubierta de su mesa o su lugar en el muro
  function alturaDe(m) {
    if (m.muro) return yMuro(m.muro, m.k);
    if (m.sobre) { const h = esc.muebles.get(m.sobre.uid); return h ? alturaDe(h.m) + h.o.alto : 0; }
    return Math.max(...cellsOf(m).map(([a, b]) => pisoEn(a, b)));
  }

  // ---- la huella pintada: verde si cabe, roja si no (en el piso, sobre la cubierta o parada en el muro)
  const huellaG = new THREE.Group(); scene.add(huellaG);
  const marcos = new Map(), T_CASILLA = 16;
  function marco(ni, nj, mal, w = ni * T_CASILLA, h = nj * T_CASILLA) {
    const key = `${ni},${nj},${mal},${w},${h}`; if (marcos.has(key)) return marcos.get(key);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d'), [claro, medio, osc] = mal ? ['#ffd2c8', '#ff6b5e', '#b8322f'] : ['#eaffd2', '#8fdc5e', '#3f8f3a'];
    g.globalAlpha = 0.34; g.fillStyle = medio; g.fillRect(1, 1, w - 2, h - 2);
    g.globalAlpha = 0.55; g.fillStyle = claro;
    for (let a = 1; a < ni; a++) for (let y = 3; y < h - 3; y += 3) g.fillRect(a * T_CASILLA, y, 1, 1);
    for (let b = 1; b < nj; b++) for (let x = 3; x < w - 3; x += 3) g.fillRect(x, b * T_CASILLA, 1, 1);
    g.globalAlpha = 1; g.fillStyle = claro; g.fillRect(0, 0, w, 1); g.fillRect(0, h - 1, w, 1); g.fillRect(0, 0, 1, h); g.fillRect(w - 1, 0, 1, h);
    g.fillStyle = osc; for (const [x, y] of [[0, 0], [w - 4, 0], [0, h - 1], [w - 4, h - 1]]) g.fillRect(x, y, 4, 1);
    for (const [x, y] of [[0, 0], [w - 1, 0], [0, h - 4], [w - 1, h - 4]]) g.fillRect(x, y, 1, 4);
    const t = new THREE.CanvasTexture(cv); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, toneMapped: false});
    marcos.set(key, mat); return mat;
  }
  let huella = null;
  function pintarHuella() {
    huellaG.clear(); huella = null; if (!mano) return;
    const m = mano.m, mal = mano.mal;
    if (m.muro) {
      const w = huecoMundo(m.muro, m.k), alto = 0.52;
      huella = new THREE.Mesh(new THREE.PlaneGeometry(C - 0.04, alto), marco(1, 1, mal, 16, 14));
      huella.position.set(w.x + w.nx * 0.012, yMuro(m.muro, m.k) + 0.17, w.z + w.nz * 0.012); huella.rotation.y = w.rot;
    } else if (m.sobre) {
      const h = esc.muebles.get(m.sobre.uid), c = h && cellsOf(h.m)[m.sobre.k]; if (!c) return;
      const w = aMundo(c[0], c[1]), lado = C * 0.75;
      huella = new THREE.Mesh(new THREE.PlaneGeometry(lado, lado).rotateX(-Math.PI / 2), marco(1, 1, mal, 12, 12));
      huella.position.set(w.x, pisoEn(c[0], c[1]) + h.o.alto + 0.012, w.z);
    } else {
      const [ni, nj] = fpOf(m.tpl, m.dir), w = aMundo(m.i + (ni - 1) / 2, m.j + (nj - 1) / 2);
      huella = new THREE.Mesh(new THREE.PlaneGeometry(ni * C - 0.02, nj * C - 0.02).rotateX(-Math.PI / 2), marco(ni, nj, mal));
      huella.position.set(w.x, alturaDe(m) + 0.014, w.z);
    }
    huella.userData.sinAO = true; huella.renderOrder = 3; huellaG.add(huella);
  }

  // ---- polvo y chispas (cuadraditos de un pixel del mundo)
  const N = 240, pp = new Float32Array(N * 3), pc = new Float32Array(N * 4), parts = [];
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('color', new THREE.BufferAttribute(pc, 4));
  const puntos = new THREE.Points(pg, new THREE.PointsMaterial({size: Math.max(2, Math.round(innerHeight / 240)), sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false}));
  puntos.frustumCulled = false; puntos.userData.sinAO = true; puntos.renderOrder = 4; scene.add(puntos);
  const col = (h) => { const k = new THREE.Color(h); return [k.r, k.g, k.b]; };
  const POLVO = col('#f3e3c3'), POLVO2 = col('#d9c29b'), CHISPA = col('#fff4c2'), CHISPA2 = col('#ffd36b');
  const soltar = (p) => { if (parts.length < N) parts.push({g: 1, roce: 0.9, ...p, max: p.vida}); };
  function moverParts(dt) {
    for (let k = parts.length - 1; k >= 0; k--) {
      const p = parts[k]; p.vida -= dt; if (p.vida <= 0) { parts.splice(k, 1); continue; }
      p.vy -= 1.6 * p.g * dt; p.x += p.vx * dt; p.y = Math.max((p.y0 || 0) + 0.012, p.y + p.vy * dt); p.z += p.vz * dt;
      const r = Math.pow(p.roce, dt * 60); p.vx *= r; p.vz *= r;
    }
    for (let k = 0; k < N; k++) {
      const p = parts[k];
      if (!p) { pc[k * 4 + 3] = 0; continue; }
      pp[k * 3] = p.x; pp[k * 3 + 1] = p.y; pp[k * 3 + 2] = p.z;
      pc[k * 4] = p.col[0]; pc[k * 4 + 1] = p.col[1]; pc[k * 4 + 2] = p.col[2]; pc[k * 4 + 3] = p.vida / p.max > 0.35 ? 1 : 0.55;   // se apaga en dos escalones
    }
    pg.attributes.position.needsUpdate = true; pg.attributes.color.needsUpdate = true;
  }
  function polvoEn(m) {
    const [ni, nj] = fpOf(m.tpl, m.dir), a = aMundo(m.i - 0.5, m.j - 0.5), x0 = a.x, z0 = a.z, w = ni * C, d = nj * C;
    const n = 12 + 4 * (ni + nj), y0 = alturaDe(m), cx = x0 + w / 2, cz = z0 + d / 2;
    for (let k = 0; k < n; k++) {
      const lado = k % 4, u = Math.random();
      const x = lado === 0 ? x0 + u * w : lado === 1 ? x0 + w : lado === 2 ? x0 + u * w : x0, z = lado === 0 ? z0 : lado === 1 ? z0 + u * d : lado === 2 ? z0 + d : z0 + u * d;
      const dx = x - cx, dz = z - cz, l = Math.hypot(dx, dz) || 1, v = 0.6 + Math.random() * 0.7;
      soltar({x, y: y0 + 0.03, y0, z, vx: dx / l * v, vy: 0.35 + Math.random() * 0.4, vz: dz / l * v, vida: 0.35 + Math.random() * 0.25, col: Math.random() < 0.7 ? POLVO : POLVO2, g: 0.5, roce: 0.86});
    }
  }
  function destellos(x, y, z, n = 14, r = 0.3) {
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2, v = 0.4 + Math.random() * 0.8;
      soltar({x: x + Math.cos(a) * r * 0.3, y: y + Math.random() * 0.2, z: z + Math.sin(a) * r * 0.3, vx: Math.cos(a) * v, vy: 0.6 + Math.random() * 0.9, vz: Math.sin(a) * v, vida: 0.4 + Math.random() * 0.3, col: Math.random() < 0.5 ? CHISPA : CHISPA2, g: 0.35});
    }
  }

  // ---- animaciones de los muebles
  function caer(r, alto = 0.1) {
    const g = r.g, m = r.m, alf = esAlf(m.tpl); let t = 0, golpe = false;
    const base = () => alturaDe(m);
    anima((dt) => {
      t += dt; const tc = 0.1, b = base();
      if (t < tc) { const k = t / tc; g.position.y = b + alto * (1 - k * k); g.scale.set(alf ? 1 : 0.94, alf ? 1 : 1.1, alf ? 1 : 0.94); return true; }
      if (!golpe) {
        golpe = true;
        if (m.muro) { const w = huecoMundo(m.muro, m.k); destellos(w.x + w.nx * 0.08, alturaDe(m) + 0.1, w.z + w.nz * 0.08, 8, 0.15); }
        else if (m.sobre) destellos(g.position.x, b, g.position.z, 6, 0.12);
        else polvoEn(m);
        window.SONIDO?.pon?.(alf);
      }
      const s = t - tc, e = Math.exp(-s * 7.5) * Math.cos(s * 24);
      g.position.y = b;
      if (alf) { const k = 1 + 0.1 * e; g.scale.set(k, 1, k); } else { const sy = 1 - 0.26 * e, sxz = 1 / Math.sqrt(sy); g.scale.set(sxz, sy, sxz); }
      if (s > 0.75) { g.scale.set(1, 1, 1); return false; }
      return true;
    });
  }
  function aparecer(g) { let t = 0; anima((dt) => { t += dt; const s = Math.max(0, 1 - Math.exp(-9 * t) * Math.cos(16 * t)); g.scale.setScalar(s); if (t > 0.6) { g.scale.setScalar(1); return false; } return true; }); }
  function desaparecer(g, fin) { let t = 0; anima((dt) => { t += dt; const s = t < 0.07 ? 1 + t / 0.07 * 0.12 : Math.max(0, 1.12 * (1 - (t - 0.07) / 0.17)); g.scale.setScalar(s); if (t >= 0.24) { fin(); return false; } return true; }); }
  function sacudir(g) { let t = 0; const x0 = g.position.x; anima((dt) => { t += dt; g.position.x = x0 + 0.045 * Math.sin(t * 55) * Math.exp(-t * 7); if (t > 0.4) { g.position.x = x0; return false; } return true; }); }
  function pulso(g, k = 0.09) { let t = 0; anima((dt) => { t += dt; const s = 1 + k * Math.exp(-t * 10) * Math.sin(t * 30); g.scale.set(s, 2 - s, s); if (t > 0.45) { g.scale.set(1, 1, 1); return false; } return true; }); }

  // ---- tomar, llevar, girar, dejar, guardar
  function mostrar() { const r = esc.poner(mano.m); mano.r = r; mano.baseY = r.g.position.y; mano.mal = !cabe(mano.m); pintarHuella(); alCambiar(); return r; }
  function tomar(tpl, uid) {
    if (mano) cancelar();
    mano = {nuevo: true, orig: null, m: lugarCerca(uid, tpl)};
    aparecer(mostrar().g); window.SONIDO?.elegir?.();
    return true;
  }
  function levantar(uid) {
    const r = esc.muebles.get(uid); if (!r || pendientes.has(uid)) return false;
    if (mano) cancelar();
    mano = {nuevo: false, orig: {...r.m}, m: {...r.m}};
    pulso(mostrar().g, 0.12); window.SONIDO?.levanta?.();
    return true;
  }
  function llevarA(m) { if (!mano) return; mano.m = m; mostrar(); window.SONIDO?.mover?.(); }
  function mover(di, dj) {
    if (!mano) return;
    const m = mano.m;
    if (m.muro) {
      const vuelta = vueltaDe(grilla()), n = vuelta.findIndex(([a, b]) => a === m.muro && b === m.k), paso = di || -dj;
      const [muro, kk] = vuelta[(n + paso + vuelta.length) % vuelta.length]; llevarA({...m, muro, k: kk}); return;
    }
    const [i, j] = casillaActual(m); llevarA(destino(i + di, j + dj));
  }
  function girar() {
    if (!mano || mano.m.muro) return;
    const m = {...mano.m, dir: ((mano.m.dir | 0) + 1) % 4};
    mano.m = m.sobre ? m : limitar(m); mostrar(); pulso(mano.r.g, 0.06); window.SONIDO?.gira?.();
  }
  // tocar la pieza con algo en la mano: lo lleva a ese lugar (o al hueco del muro)
  function llevarAPunto(cx, cy) {
    if (!mano) return false;
    if (esMuro(mano.m.tpl)) { const h = esc.huecoEn(cx, cy); if (h) llevarA({...mano.m, muro: h.muro, k: h.k}); return !!h; }
    let c = esc.casillaEn(cx, cy);
    if (esChico(mano.m.tpl)) {                                 // lo chico va a la cubierta que tocas, no al piso detrás de ella
      const t = esc.toqueEn(cx, cy, mano.m.uid);
      if (t && MUEBLES[grilla().items.get(t.uid)?.tpl]?.superficie && hoyoEn(t.i, t.j, mano.m.uid)) c = [t.i, t.j];
    }
    if (!c) return false;
    const d = destino(c[0], c[1]);
    if (JSON.stringify(d) !== JSON.stringify(mano.m)) llevarA(d);
    return true;
  }
  function listo() {
    if (!mano) return false;
    if (mano.mal) { sacudir(mano.r.g); window.SONIDO?.no?.(); return false; }
    const {m, nuevo, orig, r} = mano, lugar = m.muro ? {muro: m.muro, k: m.k} : m.sobre ? {sobre: m.sobre, dir: m.dir | 0} : {i: m.i, j: m.j, dir: m.dir | 0};
    enviar({t: nuevo ? 'poner' : 'mover', uid: m.uid, ...lugar});
    pendientes.set(m.uid, {orig, nuevo, t: performance.now()});
    mano = null; pintarHuella(); caer(r); alCambiar();
    return true;
  }
  function cancelar() {
    if (!mano) return;
    const {nuevo, orig, r, m} = mano; mano = null; pintarHuella();
    if (nuevo) desaparecer(r.g, () => esc.quitar(m.uid));
    else { const rr = esc.poner(orig); caer(rr, 0.06); }
    alCambiar();
  }
  function guardar() {                                         // a la mochila, con lo que tenga encima
    if (!mano) return;
    if (mano.nuevo) { cancelar(); return; }
    const {m, orig, r} = mano; mano = null; pintarHuella();
    enviar({t: 'quitar', uid: m.uid});
    pendientes.set(m.uid, {orig, nuevo: false, quitar: true, t: performance.now()});
    esc.poner(orig);
    const ir = [r, ...[...esc.muebles.values()].filter((x) => x.m.sobre?.uid === m.uid)];
    for (const x of ir) desaparecer(x.g, () => { x.g.visible = false; });
    window.SONIDO?.guarda?.(); alCambiar();
  }
  // lo que dice el servidor
  function alMueble(m) {
    const p = pendientes.get(m.uid); if (p) pendientes.delete(m.uid);
    if (mano?.m.uid === m.uid) return true;                    // lo tienes en la mano: no te lo mueve
    return false;
  }
  function alQuitado(uids) { for (const u of uids) pendientes.delete(u); }
  function rechazos(ahora) {
    for (const [uid, p] of pendientes) {
      if (ahora - p.t < ESPERA) continue;
      pendientes.delete(uid);
      if (p.nuevo) { const r = esc.muebles.get(uid); if (r) { sacudir(r.g); setTimeout(() => desaparecer(r.g, () => esc.quitar(uid)), 420); } }
      else if (p.orig) {
        const r = esc.poner(p.orig); for (const x of [r, ...[...esc.muebles.values()].filter((y) => y.m.sobre?.uid === uid)]) { x.g.visible = true; x.g.scale.setScalar(1); }
        sacudir(r.g);
      }
      window.SONIDO?.no?.(); alCambiar();
    }
  }

  function cuadro(dt) {
    reloj += dt;
    if (mano?.r) {                                             // flota sobre su huella (o sobre la cubierta)
      const sube = (esAlf(mano.m.tpl) ? 0.03 : 0.08) + 0.018 * Math.sin(reloj * 5);
      mano.r.g.position.y = mano.baseY + sube;
      for (const x of esc.muebles.values()) if (x.m.sobre?.uid === mano.m.uid) x.g.position.y = mano.baseY + mano.r.o.alto + sube;   // lo de encima flota con su mesa
      if (huella) huella.material.opacity = Math.sin(reloj * 6) > -0.2 ? 1 : 0.7;
    }
    anims = anims.filter((f) => f(dt));
    moverParts(dt);
    rechazos(performance.now());
  }
  return {
    tomar, levantar, mover, girar, listo, cancelar, guardar, llevarAPunto, alMueble, alQuitado, cuadro, destellos,
    activo: () => !!mano, enMano: () => mano && {uid: mano.m.uid, tpl: mano.m.tpl, nuevo: mano.nuevo, mal: mano.mal, m: {...mano.m}},
    ocupado: (uid) => mano?.m.uid === uid || pendientes.has(uid),
  };
}
