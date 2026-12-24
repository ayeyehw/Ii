// La luz de la Catedral: los haces que caen de los vitrales, los candelabros que se apagan y se prenden, el órgano que toca solo y los muebles.
// Las reglas (dónde hay luz y qué hace) están en plaza-salas-catedral.mjs; aquí se pinta y se lleva la cuenta de cada sala.
import {LUZ, HOJA_CAT, haces, luzEn} from './plaza-salas-catedral.mjs';
export {LUZ, HOJA_CAT};
const TINTE = [[255, 154, 106], [138, 160, 255], [122, 224, 168], [208, 138, 255]], CERA = [255, 196, 106]; // el color que manda en cada vitral, y el de las velas
export const tinteDe = (q) => (q === 'vela' ? CERA : TINTE[q % 4]);

// J: lo del calabozo que hace falta (ctx, clock, sala, deco, son, sombra, orbe, vfx...), leído en vivo
export function crearLuz(J) {
  let t0 = 0, limpia = 0, nota = 0, toca = -1e9, rosas = [];
  const velas = () => J.deco().filter((q) => q.tipo === 'velon' && q.on).map((q) => [q.sx + 10, q.sy + 34]);
  const t = () => J.clock() - t0;
  return {
    entra(ya) { t0 = J.clock(); limpia = ya ? 1 : 0; nota = J.clock() + 3200; toca = -1e9; rosas = []; for (const q of J.deco()) if (q.tipo === 'velon') q.on = true; },
    limpia() { limpia = J.clock(); for (const q of J.deco()) if (q.tipo === 'velon') q.on = true; }, // ganaste: entra la luz por todas partes
    en(x, y) { const s = J.sala(); if (J.maz() !== 'catedral' || !s || s.tipo === 'jefe') return null; return luzEn(s, x, y, t(), velas()); },
    vela(q, on, avisa = true) { if (!q || q.tipo !== 'velon' || q.on === on || (!on && limpia)) return; q.on = on; q.t = J.clock(); J.son(on ? 'g-hechizo' : 'jpisa', on ? 0.35 : 0.25, on ? 1.7 : 2.2); if (!on) J.vfx('polvoC', q.sx + 10, q.sy + 10, 0.3); else J.brillo('chispaR', q.sx + 10, q.sy + 4, 0.5); if (avisa) J.evento({k: 'vl', x: q.sx, y: q.sy, on: on ? 1 : 0}); },
    velaEn: (x, y) => J.deco().find((q) => q.tipo === 'velon' && q.sx === x && q.sy === y),
    // el órgano: los tubos tiemblan medio segundo y sale un abanico de notas
    paso(peleando) {
      const q = J.sala()?.hecha === 'coro' && J.deco().find((o) => o.tipo === 'organo'); if (!q || !peleando) return; const c = J.clock();
      if (c > nota) { nota = c + LUZ.notas; toca = c; J.son('c-campana', 0.3, 0.6); rosas = [1]; }
      if (rosas.length && c > toca + 620) { rosas = []; const x = q.sx + 33, y = q.sy + 54, a = Math.atan2(J.yo().y - y, J.yo().x - x); for (let i = -2; i <= 2; i++) J.orbe(x + i * 5, y, a + i * 0.24, 92, {orbe: 'alma', vida: 3600}); }
    },
    // ---------- dibujo ----------
    suelo() { // los haces sueltos, sobre el piso que no trae la luz pintada
      const s = J.sala(), A = J.A(), ctx = J.ctx(); if (s?.tema === 'vigilia' && A.haces) {
        const l = limpia ? [1, 2, 3, 4, 5, 6, 7].map((i) => [i, Math.min(1, Math.max(0, (J.clock() - limpia - i * 90) / 700)) * 0.75]) : haces(s, t()); ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (const [i, k] of l) if (k > 0) { ctx.globalAlpha = k * (0.94 + 0.06 * Math.sin(J.clock() / 420 + i)); ctx.drawImage(A.haces, (i - 1) * 76, 0, 76, 100, i * 48 - 18, 48, 76, 100); } ctx.restore(); }
      if (!s || s.tipo === 'jefe') return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; // polvo que flota dentro de cada haz
      for (const [i, k] of haces(s, t())) for (let n = 0; n < 5; n++) { const v = (J.clock() / 9000 + n * 0.21 + i * 0.37) % 1, y = 56 + v * 84, x = i * 48 + (y - 48) * LUZ.cae + Math.sin(J.clock() / 900 + n * 2.1 + i) * 11; if (x < 20 || x > 364) continue; const [r, g, b] = tinteDe(i); ctx.globalAlpha = k * 0.8 * Math.sin(v * Math.PI) * (0.55 + 0.45 * Math.sin(J.clock() / 260 + n * 1.7)); if (ctx.globalAlpha <= 0) continue; ctx.fillStyle = `rgb(${r},${g},${b})`; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); }
      ctx.restore();
    },
    // a la capa de luces: las velas, y el color encima de quien está parado en la luz
    halos(L, quienes) {
      const c = J.clock(); for (const q of J.deco()) if (q.tipo === 'velon') { const k = q.on ? Math.min(1, (c - (q.t || 0)) / 260) : Math.max(0, 1 - (c - (q.t || 0)) / 200); if (k <= 0) continue; const f = 1 + Math.sin(c / 83 + q.f * 2) * 0.05, x = q.sx + 10, y = q.sy + 28, r = 58 * f, g = L.createRadialGradient(x, y, 3, x, y, r); g.addColorStop(0, `rgba(255,190,96,${0.5 * k})`); g.addColorStop(0.6, `rgba(255,160,80,${0.2 * k})`); g.addColorStop(1, 'rgba(255,140,60,0)'); L.fillStyle = g; L.fillRect(x - r, y - r, r * 2, r * 2); }
      for (const o of quienes) { const q = this.en(o.x, o.y); if (q == null) continue; const [r, g, b] = tinteDe(q), G = L.createRadialGradient(o.x, o.y - 9, 1, o.x, o.y - 9, 17); G.addColorStop(0, `rgba(${r},${g},${b},.42)`); G.addColorStop(0.55, `rgba(${r},${g},${b},.2)`); G.addColorStop(1, `rgba(${r},${g},${b},0)`); L.fillStyle = G; L.fillRect(o.x - 18, o.y - 27, 36, 36); }
    },
    mueble(q) {
      const im = J.A().muebles, ctx = J.ctx(), c = J.clock(); if (!im) return; let k = q.tipo, dx = 0;
      if (k === 'velon') k = q.on ? ['velon', 'velon1', 'velon2'][Math.floor(c / 120 + q.f) % 3] : 'velonx';
      if (k === 'confe') { const sale = J.ene().some((m) => m.naciendo && c - m.naciendo < 900 && Math.abs(m.x - q.sx - 22) < 12 && m.y > q.sy + 50 && m.y < q.sy + 84); if (sale && !(q.abre > c - 1500)) { q.abre = c; J.son('jroca', 0.3, 1.5); } const e = c - (q.abre || -1e9); k = e < 90 || (e > 1300 && e < 1400) ? 'confe1' : e < 1300 ? 'confe2' : 'confe'; }
      if (k === 'organo' && c - toca < 620) dx = Math.round(Math.sin(c / 14));
      const [x, y, w, h] = HOJA_CAT[k]; J.sombra(q.sx + w / 2, q.y - 3, w / 2 - 3); const yo = J.yo(), tapa = h > 40 && yo.x > q.sx - 4 && yo.x < q.sx + w + 4 && yo.y < q.y - 6 && yo.y > q.sy + 4; if (tapa) ctx.globalAlpha = 0.62; ctx.drawImage(im, x, y, w, h, q.sx + dx, q.sy, w, h); ctx.globalAlpha = 1;
      if (q.tipo === 'campanon' && c - J.campana() < 1200) { const e = (c - J.campana()) / 1200; ctx.save(); ctx.globalAlpha = 0.5 * (1 - e); ctx.strokeStyle = '#fbe7a0'; for (const r of [24 + e * 60, 14 + e * 60]) { ctx.beginPath(); ctx.ellipse(q.sx + 29, q.sy + 34, r, r * 0.55, 0, 0, Math.PI * 2); ctx.stroke(); } ctx.restore(); }
    },
  };
}
