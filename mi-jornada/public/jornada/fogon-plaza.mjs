// El fogón en el Bosque: Huesitos detrás de la olla, el humo cuando alguien cocina y el lugar para tocarlo. La cocina en sí
// (la pantalla) está en fogon-cocina.mjs y las reglas en plaza-fogon.mjs.
import {FOGON} from './plaza-fogon.mjs';
import {crearFogon, LOOK_HUESITOS} from './fogon-cocina.mjs';
const GORRO = ['..oo.oo.oo..', '.owwowwowwo.', 'owwwwwwwwbo.', 'owwbwwbwwbo.', '.owwbwwbbo..', '..obwwbgo...', '..orrrrro...', '..oRRRRRo...'], TINTA = {o: '#2a2440', b: '#d9d4ea', w: '#ffffff', g: '#a49cc4', r: '#c8475a', R: '#8a2c44'};
const ALTO = [5, 6, 6, 6, 6, 5, 5, 5]; // dónde empieza la cabeza en cada cuadro de reposo
let gorroC = null; function gorro(c, x, y, col, mira) {
  if (!gorroC) { gorroC = document.createElement('canvas'); gorroC.width = 12; gorroC.height = 8; const g = gorroC.getContext('2d'); GORRO.forEach((f, j) => [...f].forEach((q, i) => { if (q !== '.') { g.fillStyle = TINTA[q]; g.fillRect(i, j, 1, 1); } })); }
  c.drawImage(gorroC, Math.round(x - 5 + (mira ? 1 : -1)), Math.round(y - 24 + ALTO[col] - 6));
}
const X = FOGON.x, Y = FOGON.y, BORDE = Y - 25; // de la olla para abajo no se ve su cuerpo
export const lugarFogon = () => ({kind: 'fogon', x: X, y: Y + 14, label: 'Cocinar', icon: 'item_pl_pan', rect: [X - 26, Y - 62, 52, 66]});

lugarFogon.sitio = {x: X, y: Y};
export function crearFogonPlaza(d) {
  const G = crearFogon(d); let humo = null, salta = -1e9;
  return {...G, lugar: lugarFogon,
    msg(m, t) { if (m.a === 'humo') { humo = {t, raro: m.raro}; salta = t; d.sonar('cloc', {vol: 0.35}); } else { if (m.a === 'sale') humo = {t, raro: m.raro}; G.msg(m); } },
    // va en la lista de profundidad, un poco detrás de la olla
    dibujar(c, t) {
      const me = d.meP(), cerca = me && Math.hypot(me.x - X, me.y - Y) < 90, mira = cerca ? me.x < X : Math.floor(t / 5200) % 2 === 0;
      const brinco = t - salta < 700 ? Math.round(Math.abs(Math.sin((t - salta) / 110)) * 3) : 0, y = Y - 25 - brinco, x = X + (mira ? 1 : -1), col = Math.floor(t / 180) % 8;
      c.save(); c.beginPath(); c.rect(X - 24, Y - 74, 48, 74 - (Y - BORDE)); c.clip();
      d.drawChar(c, LOOK_HUESITOS, 0, col, x, y, mira); c.restore();
      gorro(c, x, y, col, mira);
    },
    encima(c, t) { // el humo del plato recién servido: verde si salió raro
      if (!humo || t - humo.t > 2200) return; const k = (t - humo.t) / 2200, tono = humo.raro ? ['#5f7a3a', '#9ab84a'] : ['#8a7aa8', '#d8cbe8'];
      for (let i = 0; i < 9; i++) { const f = k * 1.3 - i * 0.05; if (f < 0 || f > 1) continue; const r = Math.round(2 + f * 5), px = Math.round(X + Math.sin(i * 2.4 + f * 4) * (4 + f * 12)), py = Math.round(Y - 26 - f * 40 - (i % 3) * 3);
        c.globalAlpha = (1 - f) * 0.55; c.fillStyle = tono[i % 2]; c.fillRect(px - r + 1, py - r, r * 2 - 2, r * 2); c.fillRect(px - r, py - r + 1, r * 2, r * 2 - 2); }
      c.globalAlpha = 1;
    }};
}
