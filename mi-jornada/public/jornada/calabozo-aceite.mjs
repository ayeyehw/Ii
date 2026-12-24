// La cocina del Infierno: las canaletas de aceite, el fuego que las camina, el horno que sopla y los muebles.
// Las reglas (casillas, tiempos y cuánto quema) están en plaza-salas-infierno.mjs; aquí se pinta y se lleva la cuenta de cada sala.
import {ACEITE, HOJA_INF, crearAceite, formaDe} from './plaza-salas-infierno.mjs';
export {ACEITE, HOJA_INF};
export function crearCocina(J) { // J: lo del calabozo que hace falta, leído en vivo
  let A = null, forma = [], sopla = 0, soplo = -1e9, rebalsa = -1e9, crepita = 0, avisa = new Map();
  const cen = (q) => [q.caja[0] + q.caja[2] / 2, q.caja[1] + q.caja[3] / 2], c = () => J.clock();
  const encender = (l, red = true) => { let n = 0; for (const i of l) if (A.prende(i, c())) n++; if (n) { J.son('g-hechizo', 0.5, 0.75); if (red) J.evento({k: 'ac', l: l.slice(0, 8)}); } return n; };
  return {
    entra() { const s = J.sala(); A = s?.aceite ? crearAceite(s.aceite) : null; forma = A ? formaDe(A.cel) : []; sopla = c() + 4200; soplo = rebalsa = -1e9; avisa = new Map(); },
    red(l) { if (A && Array.isArray(l)) encender(l.filter((i) => Number.isInteger(i)).slice(0, 8), false); }, // lo prendió un compañero
    // algo ardiendo en (x, y): si hay canaleta al lado, prende
    chispa(x, y, r = 12) { if (A) encender(A.cercaDe(x, y, r).slice(0, 2)); },
    golpe(q) { if (!A) return; if (q.tipo === 'lumbre') { q.t = c(); if (encender(A.cercaDe(...cen(q)).slice(0, 2))) { J.vfx('fuego', q.sx + 10, q.sy + 10, 0.5); J.temblor(2); } } else if (q.tipo === 'caldero' && c() - rebalsa > 1200) { if (encender(A.cercaDe(...cen(q), 48))) { rebalsa = c(); J.temblor(5); J.son('g-explosion', 0.4, 0.7); } } },
    paso(peleando) { // solo quien manda la sala apura al horno; el fuego lo camina cada uno en su pantalla
      if (!A) return; const now = c(), s = J.sala();
      if (s.horno && J.manda() && peleando) { if (now > sopla) { sopla = now + ACEITE.horno; soplo = now; J.son('jrugido', 0.25, 1.6); } const q = J.deco().find((o) => o.tipo === 'horno'); if (q && soplo > 0 && now - soplo > ACEITE.sopla) { soplo = -now; encender(A.cercaDe(...cen(q), 48)); J.temblor(3); } }
      const n = A.camina(now); if (n && now > crepita) { crepita = now + 170; J.son('chispa', 0.16, 0.8 + Math.random() * 0.3); }
      if (!A.cel.some((q, i) => A.edad(i, now) < ACEITE.arde)) { if (J.manda()) for (const m of J.ene()) if (!m.muerto && !m.naciendo && m.quema) this.chispa(m.x, m.y, 10); return; }
      const yo = J.yo(); if (!J.ceniza() && A.quema(yo.x, yo.y, now) && J.herirme(ACEITE.dano, null, 700, true, 't:aceite')) J.vfx('fuego', yo.x + 6, yo.y - 6, 0.4);
      if (!J.manda()) return;
      for (const m of J.ene()) if (!m.muerto && !m.naciendo && !m.bajo && m.st !== 'oculto') { if (m.quema) this.chispa(m.x, m.y, 10); if (A.quema(m.x, m.y, now) && now > (avisa.get(m) || 0)) { avisa.set(m, now + 900); J.quemar(m, Math.max(3, m.max * ACEITE.quema)); } }
      for (const j of J.jarrones()) if (j.hp > 0 && j.tipo === 'barril' && A.cel.some(([x, y], i) => A.edad(i, now) > ACEITE.muerde && A.edad(i, now) < 600 && Math.hypot(x + 8 - j.x, y + 8 - j.y) < 22)) J.romper(j);
    },
    // ---------- dibujo ----------
    libre: (x, y, w, h) => !A || !A.cel.some(([a, b]) => x + w > a && x < a + 16 && y + h > b && y < b + 16), // ¿cabe ahí un montón de huesos?
    suelo() {
      const im = J.img(), ctx = J.ctx(); if (!A || !im) return; const now = c(), [cx, cy] = HOJA_INF.canal;
      A.cel.forEach(([x, y], i) => { ctx.drawImage(im, cx + forma[i] * 16, cy, 16, 16, x, y, 16, 16); const n = A.nivel(i, now); if (n < 1) { const m = forma[i]; ctx.globalAlpha = 0.75 * (1 - n); ctx.fillStyle = A.edad(i, now) < ACEITE.arde ? '#c23a10' : '#4a3a38'; ctx.fillRect(x + 4, y + 4, 8, 8); if (m & 1) ctx.fillRect(x + 4, y, 8, 4); if (m & 2) ctx.fillRect(x + 12, y + 4, 4, 8); if (m & 4) ctx.fillRect(x + 4, y + 12, 8, 4); if (m & 8) ctx.fillRect(x, y + 4, 4, 8); ctx.globalAlpha = 1; }
        const g = (i * 2654435761) >>> 0; if (n >= 1 && g % 5 < 2) { const v = (now / (2600 + g % 1700) + (g % 97) / 97) % 1, a = Math.sin(v * Math.PI); ctx.globalAlpha = a * 0.75; ctx.fillStyle = '#b5755c'; const px = x + 5 + Math.floor(v * 5), py = y + 5 + g % 6; ctx.fillRect(px, py, 2, 1); ctx.fillStyle = '#ffd08a'; if (a > 0.8) ctx.fillRect(px + 1, py, 1, 1); ctx.globalAlpha = 1; } }); // reflejos que se mueven, uno que otro
    },
    enCola(cosas) { // las llamas, ordenadas con lo demás
      const inf = J.inf(), ctx = J.ctx(); if (!A || !inf) return; const now = c();
      A.cel.forEach(([x, y], i) => { const e = A.edad(i, now); if (e < 0 || e > ACEITE.arde) return; const k = Math.min(1, e / 110) * Math.min(1, (ACEITE.arde - e) / 320), f = (Math.floor(now / 90) + i * 3) % 5; for (const [dx, dy, s] of [[4 + (i % 2) * 3, 8, 0.8], [11 - (i % 3), 14, 1]]) cosas.push({y: y + dy, d: () => { const h = Math.round(16 * k * s), w = Math.round(17 * (0.6 + 0.4 * k) * s); if (h > 1) ctx.drawImage(inf, J.llama[f] + 2, 224, 17, 15, Math.round(x + dx - w / 2), y + dy - h, w, h); }}); });
    },
    halos(L) {
      const now = c(), luz = (x, y, r, a) => { const g = L.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(255,150,60,${a})`); g.addColorStop(1, 'rgba(255,90,30,0)'); L.fillStyle = g; L.fillRect(x - r, y - r, r * 2, r * 2); };
      for (const q of J.deco()) if (q.tipo === 'lumbre') luz(q.sx + 10, q.sy + 14, 40, 0.36); else if (q.tipo === 'horno') luz(q.sx + 32, q.sy + 46, now - Math.abs(soplo) < 1500 ? 74 : 50, 0.28); else if (q.tipo === 'caldero') luz(q.sx + 33, q.sy + 40, 60, 0.36); else if (q.tipo === 'comedor') luz(q.sx + 56, q.sy + 14, 62, 0.24); else if (q.tipo === 'parrilla') luz(q.sx + 23, q.sy + 12, 32, 0.15);
      if (A) A.cel.forEach(([x, y], i) => { const e = A.edad(i, now); if (i % 2 === 0 && e >= 0 && e < ACEITE.arde) luz(x + 8, y + 4, 30, 0.26 * Math.min(1, (ACEITE.arde - e) / 400)); });
    },
    mueble(q) {
      const ctx = J.ctx(), now = c(); let k = q.tipo;
      if (k === 'lumbre') { const inf = J.inf(); if (!inf) return; const g = now - (q.t || -1e9), dx = g < 220 ? Math.round(Math.sin(g / 18) * 2) : 0; J.sombra(q.sx + 10, q.y - 2, 8); ctx.drawImage(inf, J.llama[(Math.floor(now / 110) + q.f) % 5], 225, 21, 27, q.sx + dx, q.sy, 21, 27); return; }
      const im = J.img(); if (!im) return; let dx = 0;
      if (k === 'horno') { const e = now - Math.abs(soplo); if (e < ACEITE.sopla + 700) k = 'horno1'; if (e < ACEITE.sopla) dx = Math.round(Math.sin(now / 16)); }
      if (k === 'caldero') { const e = now - rebalsa; if (e < 900) k = 'caldero1'; if (e < 260) dx = Math.round(Math.sin(now / 14)); }
      const [x, y, w, h] = HOJA_INF[k]; J.sombra(q.sx + w / 2, q.y - 3, w / 2 - 3); const yo = J.yo(), tapa = h > 40 && yo.x > q.sx - 4 && yo.x < q.sx + w + 4 && yo.y < q.y - 6 && yo.y > q.sy + 4; if (tapa) ctx.globalAlpha = 0.62; ctx.drawImage(im, x, y, w, h, q.sx + dx, q.sy, w, h); ctx.globalAlpha = 1;
      if (k === 'caldero' || k === 'caldero1') for (let n = 0; n < 3; n++) { const v = (now / 1700 + n * 0.33) % 1; ctx.globalAlpha = 0.35 * (1 - v); ctx.fillStyle = '#d9b8a0'; const r = 2 + v * 3; ctx.fillRect(Math.round(q.sx + 20 + n * 12 + Math.sin(now / 400 + n * 2) * 3 - r / 2), Math.round(q.sy + 6 - v * 20), Math.round(r), Math.round(r)); ctx.globalAlpha = 1; }
    },
  };
}
