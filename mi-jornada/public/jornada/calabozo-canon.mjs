// Los cañones de la Fortaleza. Le pegas a uno y se prende la mecha: un segundo después la bala barre su línea, y le da a quien esté ahí, a ti o a ellos.
// En La batería además disparan solos al que se quede parado en su línea. Dónde van lo dice plaza-salas-fortaleza.mjs (izq: apunta a la izquierda).
import {HOJA_ESP} from './plaza-muebles.mjs';
import {CUARTEL} from './plaza-salas-fortaleza.mjs';
export const CANON = {mecha: 950, carga: 3600, vel: 330, alto: 11, dano: 9, turno: 3400, primera: 3000};
const BOCA = [40, 9], MECHA = [3, 4]; // en el dibujo, que apunta a la derecha

export const lineaDe = (q) => q.caja[1] + 7; // a qué altura del piso corre su bala
export function crearCanones(J) { // J: lo del calabozo que hace falta, leído en vivo
  let balas = [], turno = 0; const c = () => J.clock(), W = HOJA_ESP.canon[2], mios = () => J.deco().filter((q) => q.tipo === 'canon');
  const boca = (q) => [q.izq ? q.sx + W - BOCA[0] : q.sx + BOCA[0], q.sy + BOCA[1]], lista = (q) => !q.mecha && c() > (q.lista || 0);
  function prende(q, mio = true, avisa = true) { if (!q || !lista(q)) return; q.mecha = c(); q.mio = mio; J.son('chispa', 0.5, 0.7); if (avisa) J.evento({k: 'kn', x: q.sx, y: q.sy}); }
  function dispara(q) {
    const [x, y] = boca(q), s = q.izq ? -1 : 1; q.mecha = 0; q.tiro = c(); q.lista = c() + CANON.carga; balas.push({x, y: lineaDe(q), alto: lineaDe(q) - y - 2, v: CANON.vel * s, t0: c(), mio: q.mio, ya: new Set()});
    J.son('g-explosion', 0.6, 1.25); J.temblor(5); J.vfx('fuego', x + s * 5, y + 4, 0.6); J.brillo('nubeR', x + s * 9, y + 1, 0.7, {ms: 34}); J.brillo('humo', x + s * 16, y, 0.8, {ms: 42});
  }
  function revienta(b) { b.fin = 1; J.son('jroca', 0.6, 1.1); J.vfx('polvoC', b.x, b.y, 0.7); J.brillo('humo', b.x, b.y - 6, 0.7, {ms: 34}); J.temblor(3); }
  return {
    entra() { balas = []; turno = c() + CANON.primera; for (const q of mios()) { q.mecha = 0; q.lista = 0; q.tiro = -1e9; } },
    golpe(q) { if (q.tipo !== 'canon') return false; prende(q); return true; },
    red(ev) { prende(mios().find((q) => q.sx === ev.x && q.sy === ev.y), false, false); }, // lo prendió otra persona del grupo: la bala se ve, pero el daño a los monstruos lo cuenta ella
    paso(dt, peleando) {
      const l = mios(); if (!l.length && !balas.length) return; const now = c();
      if (peleando && J.sala()?.hecha === 'bateria' && J.manda() && now > turno) { // el que esté más cerca de una línea
        const q = l.filter(lista).map((o) => [Math.min(...J.gente().map((g) => Math.abs(g.y - lineaDe(o)))), o]).sort((a, b) => a[0] - b[0])[0]; if (q && q[0] < 26) { prende(q[1]); turno = now + CANON.turno; } }
      for (const q of l) if (q.mecha && now - q.mecha > CANON.mecha) dispara(q);
      for (const b of balas) for (let n = Math.max(1, Math.ceil(Math.abs(b.v * dt) / 7)), i = 0; i < n && !b.fin; i++) { // de a pasos cortos: en un teléfono lento tampoco se salta a nadie
        b.x += b.v * dt / n; b.alto = Math.max(3, b.alto - dt * 9 / n); const da = b.v > 0 ? 0 : Math.PI, cerca = (o, r) => Math.abs(o.x - b.x) < r + 8 && Math.abs(o.y - b.y) < CANON.alto;
        if (b.mio) { for (const m of J.ene()) if (!b.ya.has(m) && cerca(m, m.r)) { b.ya.add(m); J.danar(m, CANON.dano, da, 14); J.vfx('crit', m.x, m.y - 10, 0.6); } for (const j of J.jarrones()) if (j.hp > 0 && Math.abs(j.x - b.x) < 11 && Math.abs(j.y - b.y) < 13) J.romper(j); }
        const yo = J.yo(); if (!b.ya.has(yo) && cerca(yo, 4) && J.herirme(1, {x: b.x - b.v * 0.1, y: b.y}, 750, true, 't:canon')) b.ya.add(yo);
        if (now - b.t0 > 60 && (b.x < 24 || b.x > 360 || J.tapan().some(([x, y, w, h]) => b.x > x - 3 && b.x < x + w + 3 && b.y > y && b.y < y + h + 2 && now - b.t0 > 140))) revienta(b);
      }
      if (balas.some((b) => b.fin)) balas = balas.filter((b) => !b.fin);
    },
    // ---------- dibujo ----------
    suelo() { // mientras arde la mecha, el piso de su línea avisa
      const ctx = J.ctx(), now = c(); for (const q of mios()) { if (!q.mecha) continue; const k = Math.min(1, (now - q.mecha) / CANON.mecha), y = lineaDe(q), x0 = q.izq ? 26 : q.sx + W, x1 = q.izq ? q.sx : 358, d = Math.floor(now / 40) % 12;
        ctx.fillStyle = '#ff6a4a'; ctx.globalAlpha = 0.1 + 0.12 * k; ctx.fillRect(x0, y - 7, x1 - x0, 14); ctx.globalAlpha = 0.5 + 0.4 * k; for (let x = x0; x < x1; x += 12) { const a = q.izq ? x + 12 - d : x + d; if (a >= x0 && a + 5 <= x1) { ctx.fillRect(a, y - 7, 5, 1); ctx.fillRect(a, y + 6, 5, 1); } } ctx.globalAlpha = 1; }
    },
    mueble(q) {
      const im = J.img(), ctx = J.ctx(), now = c(), [a, b, w, h] = HOJA_ESP.canon, e = now - (q.tiro ?? -1e9), s = q.izq ? -1 : 1; if (!im) return; J.sombra(q.sx + w / 2, q.y - 2, w / 2 - 2);
      const atras = e < 90 ? 5 : e < 620 ? Math.round(5 * (1 - (e - 90) / 530)) : 0, tie = q.mecha ? Math.floor(now / 45) % 2 : 0, x = q.sx - s * atras + (q.mecha && now - q.mecha > CANON.mecha * 0.6 ? tie : 0);
      if (q.izq) { ctx.save(); ctx.translate(x + w, q.sy); ctx.scale(-1, 1); ctx.drawImage(im, a, b, w, h, 0, 0, w, h); ctx.restore(); } else ctx.drawImage(im, a, b, w, h, x, q.sy, w, h);
      if (q.mecha) { const mx = q.izq ? x + w - MECHA[0] - 1 : x + MECHA[0], my = q.sy + MECHA[1]; for (let i = 0; i < 5; i++) { const t = (now / 260 + i / 5) % 1, g = i * 2.4 + Math.floor(now / 260) * 1.7; ctx.fillStyle = t < 0.35 ? '#fff6da' : t < 0.7 ? '#ffd27a' : '#ff7a3a'; ctx.fillRect(Math.round(mx + Math.cos(g) * t * 7), Math.round(my - 1 - Math.abs(Math.sin(g)) * t * 9), 1, 1); } ctx.fillStyle = '#fff6da'; ctx.fillRect(mx - tie, my - 1, 1 + tie, 2); }
    },
    enCola(cosas) { const im = J.cuartel(), ctx = J.ctx(); if (!im) return; const [a, b, w, h] = CUARTEL.balin; for (const q of balas) cosas.push({y: q.y + 2, d: () => { J.sombra(q.x, q.y + 1, 5); for (let i = 1; i < 4; i++) { ctx.globalAlpha = 0.3 - i * 0.07; ctx.fillStyle = '#d8d4e4'; const n = 7 - i * 2; ctx.fillRect(Math.round(q.x - Math.sign(q.v) * (4 + i * 7) - n / 2), Math.round(q.y - q.alto - n / 2), n, n); } ctx.globalAlpha = 1; ctx.drawImage(im, a, b, w, h, Math.round(q.x - w / 2), Math.round(q.y - q.alto - h / 2), w, h); }}); },
    luces(L) { const now = c(); for (const q of mios()) { const e = now - (q.tiro ?? -1e9), luz = (x, y, r, k) => { const g = L.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(255,176,90,${k})`); g.addColorStop(1, 'rgba(255,120,40,0)'); L.fillStyle = g; L.fillRect(x - r, y - r, r * 2, r * 2); }; if (q.mecha) luz(q.izq ? q.sx + W - 3 : q.sx + 3, q.sy + 4, 24 + Math.floor(now / 50) % 3, 0.55); if (e < 260) luz(...boca(q), 74, 0.7 * (1 - e / 260)); } },
  };
}
