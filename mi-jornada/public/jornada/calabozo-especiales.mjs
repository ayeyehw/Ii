// Las salas que no son pelea, en pantalla: el dibujo de cada mueble y lo que hace cuando te acercas, el piso, la luz, Cordial y lo que se puede leer.
// Qué hay en cada sala y dónde va lo dice plaza-salas-especiales.mjs; los dibujos salen de art/calabozo/especiales.py.
import {HOJA_ESP, LEE, CORDIAL} from './plaza-salas-especiales.mjs';
export {HOJA_ESP};

const RUEDO = {c: [0, 0], k: [216, 0], f: [0, 124], i: [216, 124]}; // en especiales-suelos.png, de 216 x 124
const GONG = {gonC: ['c-campana', 0.55], gonK: ['c-campana', 1], gonF: ['jpisa', 0.7], gonI: ['c-campana', 2.4]};
const USADO = {altC: 'altC1', altK: 'altK1', altF: 'altF1', altI: 'altI1'}; // el altar después de tomar la bendición
const CERA = '255,190,96', FUEGO = '255,140,60', LUNA = '190,205,255', VINO = '255,96,120', ORO = '255,214,140';
// la luz de cada mueble: [x, y, radio, fuerza, color, si es una llama]
const LUZ = {
  altC: [[26, 8, 88, 0.4, CERA, 1]], altK: [[33, 36, 60, 0.2, LUNA]], altF: [[24, 24, 54, 0.12, ORO]], altI: [[24, 18, 66, 0.26, ORO]],
  gonC: [[27, 28, 60, 0.26, ORO]], gonK: [[24, 26, 50, 0.12, ORO]], gonF: [[23, 20, 50, 0.07, ORO]], gonI: [[22, 10, 56, 0.26, ORO]],
  velador: [[7, 4, 50, 0.5, CERA, 1]], mapa: [[89, 5, 56, 0.5, CERA, 1], [40, 16, 48, 0.2, ORO]], plano: [[53, 7, 50, 0.5, CERA, 1]], cocinita: [[14, 30, 64, 0.55, FUEGO, 1]], cordial: [[40, 38, 46, 0.22, VINO]], retrato: [[13, 14, 34, 0.24, ORO]],
};
// donde arde cada mecha (la punta de la llama dentro del dibujo)
const LLAMA = {altC: [[7, 7], [12, 2], [18, 9], [26, 1], [33, 9], [39, 4], [45, 9]], velador: [[7, 2]], mapa: [[89, 1]], plano: [[53, 4]]};
const SUBE = {altC: ['#ffe9a8', 26, 2], altK: ['#ffffff', 33, 34], altF: ['#ff8a96', 24, 6], altI: ['#ffd98a', 24, 2]}; // las chispas que suben del altar mientras la bendición sigue ahí
const VAPOR = {cocinita: [27, 5], cordial: [3, 28]}, BRILLA = {altI: [12, 14], gonI: [15, 9], gonC: [16, 18], gonK: [18, 20]};

// J: lo del calabozo que hace falta (ctx, clock, sala, deco, yo, img, suelos, son, sombra, brillo, hablar...), leído en vivo
export function crearEspeciales(J) {
  let t0 = 0, golpe = -1e9, luego = null, prende = 0, mira = 0, dijo = null; // luego: la frase que espera a que se cierre el menú
  const quien = {nombre: CORDIAL.nombre, cara(x, y, tam) { const im = J.img(), [a, b] = HOJA_ESP[ojos()]; if (!im) return; const k = Math.max(1, Math.round(tam / 40)); J.ctx().drawImage(im, a + 6, b + 2, 40, 40, Math.round(x - 20 * k), Math.round(y - 40 * k), 40 * k, 40 * k); }};
  const lejos = (q, x = J.yo().x, y = J.yo().y) => { const [a, b, w, h] = q.caja; return Math.hypot(Math.max(a - x, 0, x - a - w), Math.max(b - y, 0, y - b - h)); }; // de quien juega al borde del mueble
  const ojos = () => { const c = J.clock(); if ((c - t0) % 3900 > 3760) return 'cordial1'; const q = J.deco().find((d) => d.tipo === 'cordial'); return q && !J.limpia() && lejos(q) < 40 ? 'cordial3' : c % 980 < 170 ? 'cordial2' : 'cordial'; };
  const latido = () => { const c = J.clock() % 980; return c < 170 ? 1 : Math.max(0, 1 - (c - 170) / 420); };
  return {
    entra() { t0 = J.clock(); golpe = -1e9; prende = 0; mira = 0; dijo = null; luego = J.sala()?.pieza === 'cordial' ? {k: J.limpia() ? 'hecho' : 'entra', t: t0 + 420} : null; },
    paso() { if (!luego || J.menu() || J.clock() < luego.t) return; const {k} = luego; luego = null; if (dijo === k) return; dijo = k; J.hablar(quien, k === 'entra' ? CORDIAL.entra[J.maz()] || CORDIAL.entra.cripta : CORDIAL[k], 3600); },
    dice(k) { if (J.sala()?.pieza === 'cordial') luego = {k, t: J.clock() + (k === 'no' ? 150 : 1300)}; },
    golpe(q) { // el gong, la campana, el tambor y el timbre suenan si les pegas; y si el desafío está esperando, es lo mismo que pedirlo
      const g = GONG[q.tipo]; if (!g) return false; if (J.clock() - golpe < 500) return true; golpe = J.clock(); J.son(g[0], 0.9, g[1]); J.brillo('ondaOro', q.sx + HOJA_ESP[q.tipo][2] / 2, q.sy + 24, 0.7, {crece: 1.7, ms: 16}); J.pide(); return true;
    },
    suena() { const q = J.deco().find((d) => GONG[d.tipo]); if (q) { golpe = -1e9; const g = GONG[q.tipo]; golpe = J.clock(); J.son(g[0], 1, g[1]); J.brillo('ondaOro', q.sx + HOJA_ESP[q.tipo][2] / 2, q.sy + 24, 1, {crece: 2, ms: 18}); } },
    lee() { // lo escrito más cerca, si estás al lado
      let m = null, d0 = 17; for (const q of J.deco()) { const t = LEE[q.tipo]; if (!t) continue; const d = q.tipo === 'retrato' ? Math.hypot(J.yo().x - q.sx - 13, J.yo().y - 62) * 0.6 : lejos(q); if (d < d0) { d0 = d; m = {x: q.sx + HOJA_ESP[q.tipo][2] / 2, y: q.sy - 2, txt: t}; } } return m;
    },
    // ---------- dibujo ----------
    suelo() {
      const s = J.sala(), im = J.img(), S = J.suelos(), ctx = J.ctx(), c = J.clock(), [cx, cy] = J.centro(); if (!s || !im || !S) return;
      if (s.sello) { const [a, b, w, h] = HOJA_ESP['sello' + s.sello], x = cx - w / 2, y = cy - h / 2, encima = Math.hypot((J.yo().x - cx) / 44, (J.yo().y - cy) / 26) < 1; prende += (((!J.limpia() && c - t0 < 2600) || encima ? 1 : 0) - prende) * 0.05; ctx.drawImage(im, a, b, w, h, x, y, w, h);
        if (prende > 0.02) { const [a1, b1] = HOJA_ESP['sello' + s.sello + '1']; ctx.globalAlpha = prende * (0.9 + 0.1 * Math.sin(c / 210)); ctx.drawImage(im, a1, b1, w, h, x, y, w, h); ctx.globalAlpha = 1; } }
      if (s.ruedo) { const [a, b] = RUEDO[s.ruedo], y = cy - 60; ctx.save(); ctx.globalAlpha = (J.limpia() ? 0.55 : 1) * (s.ruedo === 'k' ? 0.5 + 0.05 * Math.sin(c / 700) : s.ruedo === 'f' ? 0.8 : 1); if (s.ruedo === 'k') ctx.globalCompositeOperation = 'lighter'; if (s.ruedo === 'i') { ctx.drawImage(S, 150, 248, 22, 92, cx - 134, cy - 40, 22, 92); ctx.drawImage(S, 177, 248, 17, 92, cx + 113, cy - 40, 17, 92); } ctx.drawImage(S, a, b, 216, 124, cx - 108, y, 216, 124); ctx.restore(); } // el rosetón es luz que cae del vitral; los otros van pintados o puestos en el piso
      if (s.tapete && s.toca) ctx.drawImage(S, 0, 248, 150, 84, Math.round(s.toca[0] - 75), Math.round(s.toca[1] - 40), 150, 84);
    },
    mueble(q) {
      const im = J.img(), ctx = J.ctx(), c = J.clock(); if (!im) return; let k = q.tipo, dx = 0, dy = 0;
      if (USADO[k] && J.limpia()) k = USADO[k]; if (k === 'cordial') { k = ojos(); if (J.habla() === quien) dy = Math.floor(c / 150) % 2 ? 0 : -1; }
      if (k === 'espejo') { const cerca = lejos(q) < 26; if (cerca && !mira) { mira = c; J.son('g-crack', 0.16, 2.2); } else if (!cerca && lejos(q) > 34) mira = 0; if (mira) k = 'espejo1'; }
      const [a, b, w, h] = HOJA_ESP[k], g = GONG[k] ? c - golpe : 1e9; if (g < 900) dx = Math.round(Math.sin(g / 22) * 2.4 * (1 - g / 900)); if (k !== 'retrato') J.sombra(q.sx + w / 2, q.y - 2, w / 2 - 2);
      if (k === 'mecedora') { const d = Math.round(Math.sin(c / 520)); ctx.drawImage(im, a, b, w, 27, q.sx + d, q.sy, w, 27); ctx.drawImage(im, a, b + 27, w, h - 27, q.sx, q.sy + 27, w, h - 27); }
      else if (k === 'tendal' || k === 'tendal1') { ctx.drawImage(im, a, b, w, 8, q.sx, q.sy, w, 8); for (let y = 8; y < h; y += 4) { const d = Math.round(Math.sin(c / 640 + y * 0.12) * Math.min(1.4, (y - 8) / 9)), n = Math.min(4, h - y); ctx.drawImage(im, a, b + y, 8, n, q.sx, q.sy + y, 8, n); ctx.drawImage(im, a + 58, b + y, 8, n, q.sx + 58, q.sy + y, 8, n); ctx.drawImage(im, a + 8, b + y, 50, n, q.sx + 8 + d, q.sy + y, 50, n); } }
      else if (dy) { ctx.drawImage(im, a, b, w, 32, q.sx, q.sy + dy, w, 32); ctx.drawImage(im, a, b + 31, w, h - 31, q.sx, q.sy + 31, w, h - 31); } // al hablar se mueve quien habla, no la mesa
      else if (GONG[k] && dx) { ctx.drawImage(im, a, b, w, h, q.sx + dx, q.sy, w, h); }
      else ctx.drawImage(im, a, b, w, h, q.sx, q.sy, w, h);
      if (LLAMA[k]) LLAMA[k].forEach(([x, y], i) => { const f = Math.floor(c / 95 + i * 2.3) % 5; if (f === 0 || f === 3) { ctx.fillStyle = '#ffd27a'; ctx.fillRect(q.sx + x + (f ? 0 : 1), q.sy + y - 1, 1, 1); } if (f === 1) { ctx.fillStyle = '#fff6da'; ctx.fillRect(q.sx + x, q.sy + y, 1, 2); } });
      if (SUBE[k]) { const [col, x, y] = SUBE[k]; ctx.fillStyle = col; for (let i = 0; i < 6; i++) { const t = (c / 2600 + i / 6) % 1, z = t < 0.5 ? 2 : 1; ctx.globalAlpha = Math.sin(t * Math.PI) * 0.9; ctx.fillRect(Math.round(q.sx + x + Math.sin(i * 2.4 + t * 3) * (5 + t * 9)), Math.round(q.sy + y - t * 30), z, z); } ctx.globalAlpha = 1; }
      if (VAPOR[q.tipo]) { const [x, y] = VAPOR[q.tipo]; for (let i = 0; i < 3; i++) { const t = (c / 2100 + i / 3) % 1; ctx.globalAlpha = 0.5 * Math.sin(t * Math.PI); ctx.fillStyle = '#f0ecf4'; ctx.fillRect(Math.round(q.sx + x + Math.sin(t * 7 + i * 2) * 2), Math.round(q.sy + y - t * 13), t > 0.4 ? 2 : 1, 1); } ctx.globalAlpha = 1; }
      if (BRILLA[k]) { const t = (c + q.f * 700) % 3100, [x, y] = BRILLA[k]; if (t < 260) { const n = t < 80 || t > 190 ? 1 : 2; ctx.fillStyle = '#ffffff'; ctx.fillRect(q.sx + x - n, q.sy + y, n * 2 + 1, 1); ctx.fillRect(q.sx + x, q.sy + y - n, 1, n * 2 + 1); } }
    },
    luces(L) {
      const c = J.clock(), foco = (x, y, r, a, col) => { const g = L.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.55, `rgba(${col},${a * 0.36})`); g.addColorStop(1, `rgba(${col},0)`); L.fillStyle = g; L.fillRect(x - r, y - r, r * 2, r * 2); };
      const s = J.sala(); if (s?.sello && prende > 0.02) { const [cx, cy] = J.centro(); foco(cx, cy, 72, 0.34 * prende, {c: '170,230,200', k: '214,160,255', f: '150,190,255', i: '255,170,96'}[s.sello]); }
      for (const q of J.deco()) { const l = LUZ[q.tipo]; if (!l) continue; const poco = J.limpia() && USADO[q.tipo] ? 0.35 : 1; l.forEach(([x, y, r, a, col, llama], i) => { const f = llama ? 1 + Math.sin(c / 83 + q.f + i) * 0.05 + Math.sin(c / 37 + i) * 0.03 : q.tipo === 'cordial' ? 0.8 + 0.35 * latido() : 1; foco(q.sx + x, q.sy + y, Math.round(r * f), a * poco * f, col); }); }
    },
  };
}
