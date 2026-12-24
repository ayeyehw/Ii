// La pijamada en pantalla: los gorros, quienes duermen con su burbuja, el ruido que se expande y los despierta, y el premio por no despertar a
// nadie. Las reglas están en calabozo-pijamada.mjs. Quien despierta a quién lo decide una sola pantalla (J.manda); a las demás les llega en `sueno`.
import {GORROS, PIJAMA, camas, oyen, pisa, ruidoDe} from './calabozo-pijamada.mjs';
import {FILAS} from './calabozo-enemigos.mjs?v=4';
import {BICHOS} from './calabozo-bichos.mjs';
const W = 56, H = 44, PX = 28, PY = 35, SOPLO = 1500, POMPA = [1, 1, 2, 3, 3, 4, 4, 4, 3, 2]; // SOPLO: ms de cada respiración; POMPA: cuánto crece la burbuja
const Z = ['####', '..#.', '.#..', '####'];
const AY = ['.###.', '#yyy#', '#yyy#', '#yyy#', '#yYy#', '.#y#.', '.###.', '.#y#.', '.###.'], TINTA = {'#': '#2a1c44', y: '#ffe08a', Y: '#ffc04a'}; // el ¡ay! de quien se despierta

export function crearSueno(J) { // J: lo del calabozo que hace falta, leído en vivo
  const c = () => J.clock(), hojas = {}, pompas = []; let ecos = [], ecoT = 0, n = 0, mal = 0, ronca = 0;
  const duermen = () => J.ene().filter((m) => m.sueno && !m.muerto);
  function hoja(k) { // el pedazo de la hoja que es de ese enemigo, con sus filas en el mismo orden que en la suya
    if (hojas[k]) return hojas[k]; const img = J.img(), G = GORROS[k]; if (!img || !G) return null; const F = Object.values(FILAS[k] || BICHOS[k].filas).map((q) => q[0]);
    const cv = Object.assign(document.createElement('canvas'), {width: W * 6, height: H * (G.duerme - G.f0 + 1)}); cv.getContext('2d').drawImage(img, 0, -G.f0 * H); return (hojas[k] = {c: cv, f0: Math.min(...F), duerme: G.duerme - G.f0});
  }
  function pompa(r) { // burbuja de r píxeles de radio: vidrio celeste, borde y un brillo
    if (pompas[r]) return pompas[r]; const d = r * 2 + 1, cv = Object.assign(document.createElement('canvas'), {width: d, height: d}), g = cv.getContext('2d');
    for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) { const q = Math.hypot(x - r, y - r); if (q > r + 0.35) continue; g.fillStyle = q > r - 0.65 ? '#a9cdf2' : 'rgba(206,232,255,.42)'; g.fillRect(x, y, 1, 1); }
    if (r > 1) { g.fillStyle = '#ffffff'; g.fillRect(r - 1, r - (r > 2 ? 2 : 1), r > 3 ? 2 : 1, 1); g.fillRect(r - (r > 2 ? 2 : 1), r - 1, 1, 1); } return (pompas[r] = cv);
  }
  function nariz(m) { const [x, y] = GORROS[m.k].nariz; return [Math.round(m.x) + (m.izq ? -x : x), Math.round(m.y) + y]; }
  function ruido(x, y, r) { // lo oyen quienes duermen cerca; en las otras pantallas solo se ve la onda
    const l = duermen(); if (!l.length) return; const now = c(), q = oyen(l, x, y, r);
    if (J.manda()) for (const {m, ms} of q.despiertan) m._desp ||= now + ms;
    for (const m of q.casi) m._casi = now; if (now - ecoT > 90) { ecoT = now; ecos.push({x, y, r, t0: now}); }
  }
  function sobresalto(m) { // revienta la burbuja y pega un salto
    const [x, y] = nariz(m); m._salto = m._ay = c(); J.son('e-burbuja', 0.55, 0.9 + Math.random() * 0.3); J.fx({x, y});
  }
  return {
    entra() { ecos = []; n = mal = 0; ronca = c() + 700; },
    acuesta(sa, caidos) { // la primera oleada ya está en la sala, durmiendo en su lugar
      const now = c(), pon = (i, extra) => { const l = sa.lugares[i]; return !caidos(i) && Math.hypot(l.x - J.yo().x, l.y - J.yo().y) > PIJAMA.lejos ? J.nace(sa.monstruos[i], l.x, l.y, {oi: i, naciendo: 0, ...extra}) : null; };
      for (const i of camas(sa)) if (pon(i, {sueno: 1, izq: Math.sin(i * 7.3 + sa.lugares[i].x) < 0})) n++;
      if (n && sa.vela != null) { const m = pon(sa.vela, {izq: J.yo().x < sa.lugares[sa.vela].x, aturde: now + PIJAMA.espera, tiro: now + PIJAMA.espera * 2}); if (m) m._ay = now + 350; } // quien hace guardia te ve entrar
    },
    hoja, ruido, duermen: () => duermen().length, calma: () => { let hay = false; for (const m of J.ene()) if (!m.muerto) { if (!m.sueno) return false; hay = true; } return hay; }, // todos duermen: la música baja
    suena(e, fam, cae) { ruido(e.x, e.y, ruidoDe(fam, cae && e.sueno)); },
    paso() {
      const now = c(), l = J.ene();
      if (J.manda()) for (const m of l) {
        if (m.muerto) continue;
        if (m.k === 'M' && m.campT && m._camp !== m.campT) { m._camp = m.campT; ruido(m.x, m.y, 999); } // la campana del monaguillo
        if (!m.sueno) continue; if (m.hp < m.max - 0.01) m._desp = Math.min(m._desp || now, now); else if (!m._desp && J.gente().some((q) => pisa(m, q))) m._desp = now;
        if (m._desp && now >= m._desp) { m.sueno = m._desp = 0; mal++; m.st = 'anda'; m.t = now; m.aturde = now + PIJAMA.salto; m.tiro = now + PIJAMA.salto + PIJAMA.espera + Math.random() * 500; }
      }
      for (const m of l) { if (m._sue && !m.sueno && !m.muerto) sobresalto(m); m._sue = m.sueno; const k = (now - (m._salto ?? -1e9)) / PIJAMA.salto; m._alto = k < 1 && !m.muerto ? Math.round(Math.abs(Math.sin(k * Math.PI * 1.5)) * (1 - k) * 12) : 0; }
      if (now > ronca) { const d = duermen(); if (d.length) { const m = d[Math.floor(Math.random() * d.length)]; J.son('e-ronca', 0.4, m.k === 'c' || m.k === 'j' ? 1.35 : 0.85 + Math.random() * 0.25); } ronca = now + 1500 + Math.random() * 1600; }
      ecos = ecos.filter((o) => now - o.t0 < 420); if (n >= PIJAMA.minimo && !mal && J.manda() && !l.some((m) => m.sueno && !m.muerto)) { n = 0; J.premio(); }
    },
    encima() { // sobre la luz: la onda del ruido, que se abre hasta donde se oye, y el ¡ay! de quienes despiertan
      const ctx = J.ctx(), now = c();
      for (const o of ecos) for (const [k0, q] of [[0, 1], [0.16, 0.5]]) { const k = (now - o.t0) / 420 - k0; if (k <= 0) continue; const r = Math.min(o.r, 200) * (1 - (1 - k) ** 2), m = Math.max(12, Math.round(r / 5) * 6); ctx.fillStyle = `rgba(230,214,255,${(q * Math.min(1, (1 - k) * 1.3)).toFixed(2)})`;
        for (let i = 0; i < m; i++) if (i % 6 < 4) { const a = i / m * Math.PI * 2 + o.t0; ctx.fillRect(Math.round(o.x + Math.cos(a) * r), Math.round(o.y - 4 + Math.sin(a) * r * 0.8), 2, 1); } }
      for (const m of J.ene()) { const e = now - (m._ay ?? 1e12); if (e < 0 || e > 620 || m.muerto) continue; const x = Math.round(m.x) - 2, y = Math.round(m.y) - 38 - (m._alto || 0) - (e < 60 ? -4 : e < 130 ? 2 : 0); ctx.globalAlpha = e > 480 ? 0.6 : 1; AY.forEach((f, j) => [...f].forEach((q, i) => { if (TINTA[q]) { ctx.fillStyle = TINTA[q]; ctx.fillRect(x + i, y + j, 1, 1); } })); ctx.globalAlpha = 1; } },
    dibuja(m) { // dormido; de quien está despierto se encarga el dibujo de siempre, con esta hoja
      const q = hoja(m.k); if (!q) return false; const ctx = J.ctx(), t = c() + (m.fase || 0) * 3, k = t % SOPLO / SOPLO, s = m.esc && m.k !== 'G' ? m.esc : 1, x = Math.round(m.x), y = Math.round(m.y);
      ctx.save(); ctx.translate(x, y); if (m.izq || s !== 1) ctx.scale(m.izq ? -s : s, s); ctx.drawImage(q.c, Math.floor(k * 6) * W, q.duerme * H, W, H, -PX, -PY, W, H); ctx.restore();
      const now = c(), casi = now - (m._casi ?? -1e9) < 700, r = casi ? 2 : POMPA[Math.floor(k * POMPA.length)], [nx, ny] = nariz(m), b = pompa(r); // casi: se remueve y la burbuja tiembla
      ctx.drawImage(b, nx + (m.izq ? -b.width : 0) + (casi ? Math.round(Math.sin(now / 24)) : 0), ny - r - 1);
      const z = t % (SOPLO * 2) / (SOPLO * 2); if (!casi && z > 0.45) { const u = (z - 0.45) / 0.55, zx = nx + (m.izq ? -1 : 1) * Math.round(5 + u * 5 + Math.sin(u * 7) * 1.5), zy = ny - 9 - Math.round(u * 13); ctx.globalAlpha = Math.min(1, (1 - u) * 1.8); for (const [dx, col] of [[1, '#2a1c44'], [0, '#e6d4ff']]) { ctx.fillStyle = col; Z.forEach((f, j) => [...f].forEach((q2, i) => q2 === '#' && ctx.fillRect(zx + i, zy + j + dx, 1, 1))); } ctx.globalAlpha = 1; }
      return true;
    },
  };
}
