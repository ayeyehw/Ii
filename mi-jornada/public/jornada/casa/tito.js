// El Maestro Tito: te recibe la primera vez que entras a tu casa. Explica por qué te la dieron y qué puedes hacer ahí,
// sin instrucciones de botones; *palabra* sale destacada y una pregunta deja saltarse la explicación. Al terminar se va
// por la puerta. El servidor recuerda que ya lo viste (hello.casa.bienvenida), así que no vuelve en otro navegador.
// tito.png: 11 cuadros de 24 px en fila (0-3 quieto, 4-7 camina, 8 martillo arriba, 9 golpe, 10 festejo), mirando a la
// derecha. Pasa por el mismo filtro pastel que toda persona en la pieza y mide lo mismo que tu personaje.
import * as THREE from 'three';
import * as TX from './texturas.js';
import {pastel} from './personas.js?v=8';
import {conTiras} from './tiras.js?v=1';
import {isFree} from '../casa-core.mjs';
import {grillaDe} from './toques.js?v=2';

export const VOZ_TITO = {tono: 205, brillo: 1.1, vol: 0.5};

export function guionBienvenida(nombre = '') {
  return [
    {d: nombre ? `¡${nombre}! Llegaste, te estaba esperando.` : '¡Llegaste! Te estaba esperando.', gesto: 'festejo'},
    {d: 'Soy el *Maestro Tito*, el constructor de La Plaza. Esta casa la levanté yo, ¡tabla por tabla!', gesto: 'martillo'},
    {d: '¿Que por qué es tuya? En La Plaza, cada compañero tiene su propia casa.'},
    {d: 'Después de cada jornada, uno se merece un rincón para descansar. Y este rincón... ¡es el tuyo!'},
    {d: 'Por ahora está vacía, pero te dejé una *cama de campamento* para que descanses. Lo demás lo eliges tú.'},
    {d: '¿Te cuento qué puedes hacer aquí?', opciones: [['¡Sí, cuéntame!', 'si'], ['Ya sé, gracias', 'no']]},
    {etiqueta: 'si'},
    {d: 'Aquí mandas tú. En la *tienda* hay muebles nuevos cada día, y en tu *mochila* guardas lo tuyo para ponerlo donde quieras.'},
    {d: 'La *pared* y el *piso* también se cambian. Prueba hasta que se sienta como tu casa.'},
    {d: 'Los muebles se pagan con las *monedas* que ganas en la plaza, jugando con tus compañeros.'},
    {d: 'Y si dejas la puerta abierta, ellos pueden venir a verte... ¡y dejarte *corazones*!'},
    {d: 'Más adelante, cuando la casa te quede chica, la *ampliamos*. Eso sí, ¡no va a ser gratis! Je, je.', gesto: 'martillo'},
    {ir: 'fin'},
    {etiqueta: 'no'},
    {d: '¡Así me gusta! Se nota que vienes con ganas.'},
    {etiqueta: 'fin'},
    {d: 'Bueno, no te quito más tiempo. ¡Que la disfrutes!', gesto: 'festejo'},
  ];
}

// Dónde espera Tito: a tu derecha si esa casilla está libre, si no a tu izquierda, si no la casilla libre más cercana.
// casa = {w, h, door, muebles} (lo que manda el servidor), entrada = [i, j] donde quedas tú.
export function lugarTito(casa, [i, j]) {
  const g = grillaDe(casa), libre = (a, b) => isFree(g, a, b) && !(a === i && b === j);
  if (libre(i + 1, j)) return [i + 1, j];
  if (libre(i - 1, j)) return [i - 1, j];
  const visto = new Set([`${i},${j}`]), cola = [[i, j]];
  while (cola.length) {
    const [a, b] = cola.shift();
    for (const [da, db] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) {
      const c = [a + da, b + db], k = c.join(',');
      if (visto.has(k) || c[0] < 0 || c[1] < 0 || c[0] >= casa.w || c[1] >= casa.h) continue;
      visto.add(k); if (libre(...c)) return c; cola.push(c);
    }
  }
  return null;
}

// Tito en la pieza 3D: un plano con su hoja, una sombra y su andar. celda = [i, j] donde espera.
const cargar = () => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = new URL('./tito.png', import.meta.url).href; });
export async function crearTito(scene, {aMundo, talla = 0.88, estira = () => 1, celda}) {
  const img = await cargar();
  const hoja = document.createElement('canvas'); hoja.width = img.width; hoja.height = img.height;
  const gh = hoja.getContext('2d'); gh.drawImage(img, 0, 0); pastel(gh);
  const cv = document.createElement('canvas'); cv.width = cv.height = 24; const g2 = cv.getContext('2d');
  const t = new THREE.CanvasTexture(cv); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace;
  let ult = '';
  const dibujar = (col, voltea) => { const k = col + ',' + voltea; if (k === ult) return; ult = k; g2.clearRect(0, 0, 24, 24); g2.save(); if (voltea) { g2.translate(24, 0); g2.scale(-1, 1); } g2.drawImage(hoja, col * 24, 0, 24, 24, 0, 0, 24, 24); g2.restore(); t.needsUpdate = true; };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), conTiras(new THREE.MeshStandardMaterial({map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9})));
  m.castShadow = true; m.userData.sinAO = true; m.userData.sinPixel = true;
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({map: TX.sombraSuave(), transparent: true, depthWrite: false, opacity: 0.8}));
  sombra.rotation.x = -Math.PI / 2; sombra.scale.set(talla, 0.55 * talla, 1); sombra.userData.sinAO = true;
  scene.add(m, sombra);
  const w0 = aMundo(...celda), pos = new THREE.Vector3(w0.x, 0, w0.z);
  let voltea = false, gesto = null, tg = 0, camino = [], alSalir = null, salto = 0;
  const VEL = 1.5;
  return {
    pos, celda,
    mirar(izq) { voltea = !!izq; },
    gesto(g) { gesto = g; tg = 0; },
    saltito() { salto = 0.001; },
    // se va: camina por los puntos (casillas [i, j], o fracciones fuera de la pieza) y desaparece al final
    salir(celdas) { camino = celdas.map(([a, b]) => { const w = aMundo(a, b); return new THREE.Vector3(w.x, 0, w.z); }); gesto = null; return new Promise((ok) => { alSalir = ok; }); },
    cabeza: () => new THREE.Vector3(pos.x, m.position.y + m.scale.y / 2, pos.z),
    cuadro(dt, ahora, {habla = false} = {}) {
      tg += dt; let col, alto = 0;
      if (camino.length) {
        const h = camino[0], ex = h.x - pos.x, ez = h.z - pos.z, d = Math.hypot(ex, ez), s = VEL * dt;
        if (d <= s) { pos.x = h.x; pos.z = h.z; camino.shift(); } else { pos.x += ex / d * s; pos.z += ez / d * s; }
        if (Math.abs(ex) > 0.02) voltea = ex < 0;
        col = 4 + Math.floor(ahora / 110) % 4;
        if (!camino.length) { scene.remove(m, sombra); t.dispose(); const f = alSalir; alSalir = null; f?.(); return; }
      } else if (gesto === 'festejo' && tg < 0.6) { col = 10; alto = Math.sin(Math.min(1, tg / 0.42) * Math.PI) * 0.07; }
      else if (gesto === 'martillo' && tg < 0.8) col = tg < 0.32 ? 8 : tg < 0.6 ? 9 : 0;
      else col = Math.floor(ahora / (habla ? 90 : 150)) % 4;
      if (salto) { salto += dt; alto += salto < 0.28 ? Math.sin(salto / 0.28 * Math.PI) * 0.05 : 0; if (salto >= 0.28) salto = 0; }
      dibujar(col, voltea);
      const e = estira();
      m.scale.set(talla, e, 1); m.position.set(pos.x, e / 2 + alto, pos.z);
      sombra.position.set(pos.x, 0.014, pos.z);
    },
  };
}
