// Cosas vivas de la pieza: el tazón humea solo y el sofá gato suelta corazones cuando ronronea.
// Motas: sprites pixel que suben, se mecen y se desvanecen. Nada de esto pasa por el servidor.
import * as THREE from 'three';

function texturaPx(filas, pal) {
  const cv = document.createElement('canvas'); cv.width = filas[0].length; cv.height = filas.length; const g = cv.getContext('2d');
  filas.forEach((f, y) => [...f].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }));
  const t = new THREE.CanvasTexture(cv); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return t;
}
const VAPOR = ['..ww..', '.wwww.', 'wwwwgw', 'wwwggw', '.wggg.', '..gg..'], CORAZON = ['.kk.kk.', 'krrkrrk', 'krwrrrk', 'krrrrrk', '.krrrk.', '..krk..', '...k...'];

// vivas(scene) → {cuadro(dt, muebles), corazon(x, z), cuantas()}
export function crearVivas(scene) {
  const T_VAPOR = texturaPx(VAPOR, {w: '#ffffff', g: '#e6e0ee'}), T_CORAZON = texturaPx(CORAZON, {k: '#7a3348', r: '#ff8aa6', w: '#ffe1ea'});
  const motas = [], caja = new THREE.Box3();
  let tVapor = 0;
  function mota(tex, x, y, z, {vida = 1.7, sube = 0.3, tam = 0.05, crece = 0.7, deriva = 0.03, alfa = 0.5} = {}) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({map: tex, transparent: true, depthWrite: false, opacity: 0, fog: false}));
    s.position.set(x, y, z); s.renderOrder = 3; s.userData.sinAO = true; scene.add(s);
    motas.push({s, t: 0, vida, x, y, z, sube, tam, crece, deriva, alfa, fase: Math.random() * 6});
  }
  function cuadro(dt, muebles) {
    for (let n = motas.length - 1; n >= 0; n--) {
      const m = motas[n]; m.t += dt; const k = m.t / m.vida;
      if (k >= 1) { scene.remove(m.s); m.s.material.dispose(); motas.splice(n, 1); continue; }
      m.s.position.set(m.x + Math.sin(m.fase + m.t * 2.4) * m.deriva * k, m.y + m.sube * (1 - (1 - k) * (1 - k)), m.z);
      m.s.material.opacity = m.alfa * (k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8);
      const e = m.tam * (1 + m.crece * k); m.s.scale.set(e, e, 1);
    }
    tVapor += dt;
    if (tVapor < 0.55) return;                                 // una voluta cada medio segundo por tazón
    tVapor = 0;
    for (const r of muebles.values()) {
      if (!r.o.vapor || !r.g.visible) continue;
      r.g.updateWorldMatrix(true, true); caja.setFromObject(r.o.grupo);
      mota(T_VAPOR, (caja.min.x + caja.max.x) / 2 + (Math.random() - 0.5) * 0.04, caja.max.y + 0.005, (caja.min.z + caja.max.z) / 2, {alfa: 0.42});
    }
  }
  const corazon = (x, z, y = 0.62) => mota(T_CORAZON, x + (Math.random() - 0.5) * 0.2, y, z + 0.05, {vida: 1.4, sube: 0.32, tam: 0.07, crece: 0, deriva: 0.05, alfa: 0.95});
  return {cuadro, corazon, cuantas: () => motas.length};
}
