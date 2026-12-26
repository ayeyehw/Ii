// La gente dentro de la pieza: el personaje de la plaza (del atlas, con filtro pastel para que calce con la luz de la casa),
// de frente a la cámara, con su sombra, su nombre de pila arriba y sus poses: quieto, caminando y sentado.
// Las posiciones llegan del servidor en unidades de la casa (16 por casilla) y aquí se pasan a metros con aMundo.
import * as THREE from 'three';
import * as TX from './texturas.js';
import {relieveSprite} from './hd2d.js?v=2';
import {conTiras} from './tiras.js?v=1';

const CELDA = 24, HOJA_W = 216, HOJA_H = 120;
let atlas = null;
const cargarAtlas = () => (atlas ||= new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = new URL('../plaza/atlas.png?v=3', import.meta.url).href; }));

// Filtro pastel: colores más claros y menos saturados, y el contorno negro pasa a un ciruela suave.
export function pastel(g) {
  const im = g.getImageData(0, 0, g.canvas.width, g.canvas.height), d = im.data, CONT = [74, 48, 66];
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    let [r, gg, b] = [d[i], d[i + 1], d[i + 2]];
    const l = r * 0.299 + gg * 0.587 + b * 0.114;
    if (l < 40) [r, gg, b] = CONT;
    else {
      r = l + (r - l) * 0.86; gg = l + (gg - l) * 0.86; b = l + (b - l) * 0.86;
      r += (255 - r) * 0.09; gg += (246 - gg) * 0.09; b += (236 - b) * 0.09;
    }
    d[i] = r; d[i + 1] = gg; d[i + 2] = b;
  }
  g.putImageData(im, 0, 0);
}

// Los nombres y los globos van en pixel nítido, como el globo del Maestro Tito: el marco se pinta con el kit pixel de la
// interfaz (un pixel del marco = una unidad) y la letra Adoquin se dibuja a R pixeles de textura por unidad, así no se
// agranda borrosa. userData.ancho y alto siguen en unidades, así miden lo mismo en la pieza.
const R = 8;
const LETRA = (px) => `500 ${px}px Adoquin, monospace`;
let medidor = null;
const anchoTexto = (t, px) => { medidor ||= document.createElement('canvas').getContext('2d'); medidor.font = LETRA(px * R); return medidor.measureText(t).width / R; };
function lienzo(w, h) {
  const cv = document.createElement('canvas'); cv.width = Math.ceil(w * R); cv.height = Math.ceil(h * R);
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.scale(R, R); return [cv, g];
}
// un marco pixel del kit (PX.pintar) a una unidad por pixel
function marco(g, w, h, o) { const c = document.createElement('canvas'); window.PX.pintar(c, w, h, o); g.drawImage(c, 0, 0); return c.height; }
function sprite(cv, datos, orden) {
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: t, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false}));
  s.userData = {sinAO: true, ...datos}; s.renderOrder = orden;
  return s;
}
// texto con contorno de un pixel de marco hacia los cuatro lados (como los rótulos de la interfaz)
function rotulo(g, texto, x, y, color, borde) {
  g.fillStyle = borde; for (const [dx, dy] of [[-0.75, 0], [0.75, 0], [0, -0.75], [0, 0.75], [0.75, 0.75], [-0.75, 0.75]]) g.fillText(texto, x + dx, y + dy);
  g.fillStyle = color; g.fillText(texto, x, y);
}

// El nombre: letra pixel crema con borde ciruela sobre una pastilla pixel translúcida, siempre mirando a la cámara.
function cartel(texto) {
  const w = Math.ceil(anchoTexto(texto, 6)) + 9, h = 12, [cv, g] = lienzo(w, h);
  marco(g, w, 11, {r: 4, relleno: 'rgba(42,28,40,.5)', borde: 'rgba(42,28,40,.75)', alzado: 0});
  g.font = LETRA(6); g.textAlign = 'center'; g.textBaseline = 'middle';
  rotulo(g, texto, w / 2, 5.6, '#fff6ea', '#4a3042');
  return sprite(cv, {ancho: w}, 10);
}

// Un globo crema pixel (el mismo de la interfaz) con colita abajo; adentro, el texto (hasta 3 líneas) o el ícono de un gesto.
function globo(dibujo, w, h) {
  const W = w + 12, cuerpo = h + 10, H = cuerpo + 5, c = Math.floor(W / 2), [cv, g] = lienzo(W, H);
  const C = window.PX.C; marco(g, W, cuerpo, {r: 5, relleno: C.crema, patron: C.crema2, borde: C.tinta, luz: C.luz, labio: C.labio, alzado: 1});
  // la colita: pixeles de una unidad que salen del borde de abajo
  const y0 = cuerpo - 1;
  g.fillStyle = C.tinta; g.fillRect(c - 3, y0, 7, 1); g.fillRect(c - 2, y0 + 1, 5, 1); g.fillRect(c - 1, y0 + 2, 3, 1); g.fillRect(c, y0 + 3, 1, 1);
  g.fillStyle = C.labio; g.fillRect(c - 2, y0, 5, 1); g.fillRect(c - 1, y0 + 1, 3, 1); g.fillRect(c, y0 + 2, 1, 1);
  g.fillStyle = C.sombra; g.fillRect(c + 1, y0 + 3, 1, 1); g.fillRect(c, y0 + 4, 1, 1);
  dibujo(g, 6, 5);
  return sprite(cv, {ancho: W, alto: H}, 11);
}
function lineas(texto, max = 22) {
  const out = [];
  for (const p of texto.split(/\s+/)) {
    const u = out.at(-1);
    if (u != null && (u + ' ' + p).length <= max) out[out.length - 1] = u + ' ' + p; else out.push(p.slice(0, max));
  }
  return out.slice(0, 3);
}
function globoTexto(texto) {
  const ls = lineas(texto), w = Math.ceil(Math.max(...ls.map((l) => anchoTexto(l, 6)))) + 1;
  return globo((g, x, y) => { g.font = LETRA(6); g.textBaseline = 'top'; g.fillStyle = window.PX.C.tinta; ls.forEach((l, k) => g.fillText(l, x, y + k * 8)); }, w, ls.length * 8 - 1);
}
// los íconos de gestos son pixel art: van nítidos dentro del globo
const globoIcono = (ic) => globo((g, x, y) => g.drawImage(ic, x, y), ic.width, ic.height);

// personas(scene, {hd2d, talla, aMundo, icono}) → {agregar, quitar, mover, decir, gesto, de, cuadro, todas}
// piso(x, z) → a qué altura está el piso ahí, en metros (el altillo y sus peldaños).
// icono(nombre) → canvas del gesto (los mismos íconos de la plaza).
// capa: la escena que se dibuja encima, a la resolución de la pantalla y sin el filtro pixel (nombres y globos nítidos).
export function crearPersonas(scene, {hd2d = 0, talla = 0.88, aMundo, icono = null, capa = scene, piso = () => 0} = {}) {
  const gente = new Map();
  let est = 1, ocultas = false;   // ocultas: mientras decoras no hay nadie en la pieza
  const sombraTex = TX.sombraSuave();
  async function agregar(p) {
    quitar(p.id);
    const [img] = await Promise.all([cargarAtlas(), document.fonts?.load('8px Adoquin').catch(() => {})]), c = Math.max(0, p.look?.c ?? 0);
    const hoja = document.createElement('canvas'); hoja.width = HOJA_W; hoja.height = HOJA_H;
    const gh = hoja.getContext('2d'); gh.drawImage(img, (c % 6) * HOJA_W, Math.floor(c / 6) * HOJA_H, HOJA_W, HOJA_H, 0, 0, HOJA_W, HOJA_H);
    pastel(gh);
    const cv = document.createElement('canvas'); cv.width = cv.height = CELDA;
    const g2 = cv.getContext('2d'), t = new THREE.CanvasTexture(cv);
    t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace;
    let ult = '';
    const dibujar = (fila, col, voltea) => {
      const k = fila + ',' + col + ',' + voltea; if (k === ult) return; ult = k;
      g2.clearRect(0, 0, CELDA, CELDA); g2.save(); if (voltea) { g2.translate(CELDA, 0); g2.scale(-1, 1); }
      g2.drawImage(hoja, col * CELDA, fila * CELDA, CELDA, CELDA, 0, 0, CELDA, CELDA); g2.restore(); t.needsUpdate = true;
    };
    const cuerpo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), conTiras(new THREE.MeshStandardMaterial({map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9,
      ...(hd2d ? {normalMap: relieveSprite(cv), normalScale: new THREE.Vector2(1.6, 1.6)} : {})})));
    cuerpo.castShadow = true; cuerpo.userData.sinAO = true; cuerpo.userData.sinPixel = true;
    const sombra = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({map: sombraTex, transparent: true, depthWrite: false, opacity: 0.8}));
    sombra.rotation.x = -Math.PI / 2; sombra.scale.set(talla, 0.55 * talla, 1); sombra.userData.sinAO = true;
    const nombre = cartel(p.name || '');
    scene.add(cuerpo, sombra); capa.add(nombre);
    const w = aMundo(p.x / 16 - 0.5, p.y / 16 - 0.5);
    const q = {id: p.id, cuerpo, sombra, nombre, dibujar, pos: new THREE.Vector3(w.x, 0, w.z), meta: new THREE.Vector3(w.x, 0, w.z),
      base: 0, piso: piso(w.x, w.z), sentado: !!p.sit, voltea: false, mueve: 0, estira: est};
    gente.set(p.id, q); dibujar(0, 0, false);
    return q;
  }
  function quitar(id) {
    const q = gente.get(id); if (!q) return;
    scene.remove(q.cuerpo, q.sombra); capa.remove(q.nombre); q.cuerpo.material.map.dispose(); q.nombre.material.map.dispose(); gente.delete(id);
    soltar(q, 'dice'); soltar(q, 'hace');
  }
  function soltar(q, k) { if (q[k]) { capa.remove(q[k].s); q[k].s.material.map.dispose(); q[k] = null; } }
  // Lo que alguien dice queda sobre su cabeza unos segundos (más si es largo); un gesto, un par de segundos.
  function decir(id, texto, ahora = performance.now()) {
    const q = gente.get(id); if (!q || !texto) return;
    soltar(q, 'dice'); q.dice = {s: globoTexto(String(texto)), hasta: ahora + 4500 + texto.length * 70, desde: ahora}; capa.add(q.dice.s);
  }
  function gesto(id, e, ahora = performance.now()) {
    const q = gente.get(id), ic = icono?.(e); if (!q || !ic) return;
    soltar(q, 'hace'); q.hace = {s: globoIcono(ic), hasta: ahora + 2400, desde: ahora}; capa.add(q.hace.s);
  }
  // Mover: va hacia la nueva casilla (el servidor manda pasitos; aquí se suaviza). ya: sin caminar (al entrar).
  function mover(id, x, y, {ya = false, sentado = false, base = 0} = {}) {
    const q = gente.get(id); if (!q) return;
    const w = aMundo(x / 16 - 0.5, y / 16 - 0.5);
    if (Math.abs(w.x - q.meta.x) > 0.001) q.voltea = w.x < q.meta.x;
    q.meta.set(w.x, 0, w.z); q.sentado = sentado; q.base = sentado ? base : 0;
    q.ux = x; q.uy = y;
    if (ya && q.pos.distanceTo(q.meta) > 1.5) q.piso = piso(w.x, w.z);   // apareció en otro lado: sin subir ni bajar de a poco
    if (ya) { if (q.pos.distanceTo(q.meta) > 0.001) q.mueve = 0.15; q.pos.copy(q.meta); }
  }
  const VEL = 2.1;
  function cuadro(dt, ahora) {
    for (const q of gente.values()) {
      const d = q.pos.distanceTo(q.meta), s = VEL * dt * (d > 1.2 ? 3 : 1);
      if (d > 0.002) { if (d <= s) q.pos.copy(q.meta); else q.pos.lerp(q.meta, s / d); q.mueve = 0.15; }
      else q.mueve = Math.max(0, q.mueve - dt);
      if (q.sentado) q.dibujar(4, Math.floor(ahora / 700) % 2, q.voltea);
      else if (q.mueve > 0) q.dibujar(1, Math.floor(ahora / 100) % 4, q.voltea);
      else q.dibujar(0, Math.floor(ahora / 125) % 8, q.voltea);
      q.piso += (piso(q.pos.x, q.pos.z) - q.piso) * Math.min(1, dt * 16);
      const b = q.base + q.piso;
      q.cuerpo.visible = q.sombra.visible = q.nombre.visible = !ocultas;
      for (const key of ['dice', 'hace']) if (q[key]) q[key].s.visible = !ocultas;
      q.cuerpo.scale.set(talla, q.estira, 1);
      q.cuerpo.position.set(q.pos.x, b + q.estira / 2, q.pos.z);
      q.sombra.position.set(q.pos.x, b + (q.base ? 0.067 : 0.014), q.pos.z);
      // un pixel del nombre mide un tercio de pixel del personaje (talla / 72 m), estirado igual que él
      const k = talla / 72;
      q.nombre.scale.set(q.nombre.userData.ancho * k, 12 * k * q.estira, 1);
      q.nombre.position.set(q.pos.x, b + q.estira * 0.97 + 6 * k * q.estira, q.pos.z);
      // globos encima del nombre: primero lo que dice, más arriba el gesto; aparecen con un saltito
      let y = b + q.estira * 0.97 + 13 * k * q.estira;
      for (const key of ['dice', 'hace']) {
        const o = q[key]; if (!o) continue;
        if (ahora > o.hasta) { soltar(q, key); continue; }
        const t = (ahora - o.desde) / 160, pop = t >= 1 ? 1 : t < 0.7 ? t / 0.7 * 1.15 : 1.15 - (t - 0.7) / 0.3 * 0.15;
        const u = k, w = o.s.userData.ancho * u, h = o.s.userData.alto * u * q.estira;
        o.s.scale.set(w * pop, h * pop, 1); o.s.position.set(q.pos.x, y + h / 2, q.pos.z); y += h + k * q.estira;
      }
    }
  }
  const estirar = (e) => { est = e; for (const q of gente.values()) q.estira = e; };
  const ocultar = (si) => { ocultas = !!si; };
  return {agregar, quitar, mover, decir, gesto, cuadro, estirar, ocultar, estira: () => est, de: (id) => gente.get(id), todas: () => [...gente.values()]};
}
