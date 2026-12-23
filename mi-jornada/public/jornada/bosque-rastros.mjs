// Las criaturas del Bosque en pantalla: huellas que se descubren al seguirlas, la mata que se mueve, la carrera, las redes
// y la libreta del guardabosques. Las reglas están en plaza-rastros.mjs.
import {CRIATURAS, IDS_CRIATURA, TRAMPAS, LIBRETA, PARA_MASCOTA, CICLO, AVISA, MIRA} from './plaza-rastros.mjs';

export const RASTROS_MUESTRA = ['huella_conejo', 'huella_erizo', 'conejo', 'erizo', 'honguito', 'polilla', 'red', 'jaula'];
export function lugaresBosque(b) {
  const out = [{kind: 'rastro', a: 'libro', x: LIBRETA.x, y: LIBRETA.y + 6, label: 'Libreta', icon: 'letrero', rect: [LIBRETA.x - 30, LIBRETA.y - 60, 60, 58]}];
  for (const c of b?.l || []) if (c.est === 'oculta') out.push({kind: 'rastro', a: 'toma', id: c.id, x: c.x, y: c.y, label: 'Atrapar', icon: 'gesto', rect: [c.x - 10, c.y - 16, 20, 18]});
  return out;
}

export function crearRastros(d) {
  const {S, $, send, toast, sonar, trozos, floatText, meP, rehacer, pixelText, escena} = d;
  const fx = []; let libro = null; const VE = 66, DURA = 26000;
  const spr = (c) => c.k + (c.v ? 'R' : '');
  function poner(m, t) {
    const antes = new Map((S.bos?.l || []).map((c) => [c.id, c]));
    S.bos = {l: m.l.map((c) => { const a = antes.get(c.id), mismo = a && a.pts.length === c.pts.length && a.pts[0][0] === c.pts[0][0] && a.pts[0][1] === c.pts[0][1];
      const o = {...c, base: t - c.f, sale: c.est === 'huye' ? t - c.va : 0, vista: mismo ? a.vista : new Map(), sos: 0, sosT: 0};
      if (c.est === 'huye' && a?.est === 'oculta') { o.susto = t; trozos(a.x, a.y - 6, ['#7fbf6a', '#4c8a5a', '#d8f0a0'], 9, 0.9); sonar('rodar', {vol: 0.6}); }
      if (c.est === 'red' && a?.est === 'huye') { trozos(c.x, c.y - 10, ['#fff3c8', '#e8d8b0'], 12, 1); sonar('abrir', {vol: 0.7}); }
      if (c.est === 'oculta' && a?.est === 'huye') trozos(c.x, c.y - 4, ['#7fbf6a', '#4c8a5a'], 6, 0.6);
      return o; })};
    rehacer();
  }
  const desconfia = (m, t) => { const c = S.bos?.l.find((q) => q.id === m.id); if (c) { c.sos = m.n; c.sosT = t; } };
  const atrapo = (m, t) => { fx.push({...m, t0: t}); trozos(m.x, m.y - 8, m.v ? ['#ffe08a', '#fff3c8', '#f7c548'] : ['#bff2d8', '#fff3c8', '#7fe6ff'], 14, 1); sonar(m.v ? 'legendario' : 'recoger', {vol: m.id === S.me ? 1 : 0.35}); };
  function cria(m) {
    const nom = m.k && CRIATURAS[m.k].nom;
    if (m.a === 'libro') { libro = m; pintar(); return; }
    if (m.a === 'cinta' || m.a === undefined) { toast(`${m.name || 'Alguien'} encontró a tu ${nom.toLowerCase()}. +${m.n}`, true); sonar('moneda'); return; }
    const cm = `${nom}${m.v ? ' de otro color' : ''}, ${m.cm} cm`; toast(m.nueva ? `${cm}. Queda en la libreta.` : m.record ? `${cm}. El más grande hasta ahora.` : cm, true);
    if (m.paga) floatText(`+${m.paga}`, meP()?.x ?? 0, (meP()?.y ?? 0) - 44, '#ffe08a', true); if (m.nueva || m.masc) sonar('secreto', {vol: 0.8});
    if (m.de) toast(`Traía una cinta de ${m.de}. Monedas para cada quien.`, true);
    if (m.masc) setTimeout(() => toast(`${nom}: ya van ${PARA_MASCOTA}. Decidió quedarse contigo.`, true), 1500);
  }
  // ---- la escena ----
  function extra(t) {
    const me = meP(), out = TRAMPAS.map((q, i) => { const c = S.bos?.l.find((o) => o.tr === i && o.est === 'red'); return [q.k, q.x, q.y, {f: c && q.k === 'jaula' ? 1 : 0, dy: c && q.k === 'jaula' ? -(Math.floor(t / 120) % 2) : 0}]; });
    for (const c of S.bos?.l || []) {
      if (me && c.est !== 'red') c.pts.forEach(([x, y], i) => { if (Math.hypot(me.x - x, me.y - y) < VE && (c.est !== 'huye' || t > c.sale + c.dur * i / c.pts.length)) { const v = c.vista.get(i); c.vista.set(i, {de: v && t - v.u < DURA ? v.de : t, u: t}); } });
      for (const [i, v] of c.vista) { if (t - v.u >= DURA) { c.vista.delete(i); continue; } const a = Math.max(0.02, Math.min(1, (t - v.de) / 350) * Math.min(1, (DURA - (t - v.u)) / 4000)); const p = c.pts[i]; if (p) out.push(['huella_' + c.k, p[0], p[1], {z: 0, s: 1, a: +a.toFixed(2), m: i % 2}]); }
      if (c.est === 'red' && TRAMPAS[c.tr]?.k === 'red') out.push([spr(c), c.x, c.y, {z: c.y + 2, f: Math.floor(t / 160) % 2, dy: -13, m: Math.floor(t / 640) % 2}]);
      if (c.est === 'huye') {
        const k = Math.min(1, Math.max(0, (t - c.sale) / c.dur)) * (c.pts.length - 1), i = Math.floor(k), a = c.pts[i], b = c.pts[i + 1] || a, u = k - i, x = Math.round(a[0] + (b[0] - a[0]) * u), y = Math.round(a[1] + (b[1] - a[1]) * u);
        out.push([spr(c), x, y, {f: Math.floor(t / 70) % 3, m: b[0] < a[0] ? 1 : 0, dy: c.k === 'polilla' ? -10 : -Math.round(Math.abs(Math.sin(t / 65)) * 5)}]);
      } else if (c.est === 'oculta') {
        const f = (((t - c.base) % CICLO) + CICLO) % CICLO, asoma = f >= MIRA ? 1 : f >= AVISA ? (f - AVISA) / (MIRA - AVISA) : f < 160 ? 1 - f / 160 : 0;
        if (asoma) out.push([spr(c), c.x, c.y - 1, {z: c.y + 13, f: f >= MIRA ? 0 : 1, dy: -Math.round(asoma * 9)}]);
        const mueve = !asoma && f % 900 < 240 ? (Math.floor(f / 60) % 2 ? 1 : -1) : 0; out.push(['helecho1', c.x + mueve, c.y + 2, {z: c.y + 14}]); // por delante del pasto alto: ahí se asoma
      }
    }
    for (let i = fx.length; i--;) { // en alto, con su cinta, y se va
      const q = fx[i], e = t - q.t0, p = S.players.get(q.id); if (e > 1500 || !p) { fx.splice(i, 1); continue; }
      const x = e < 200 ? q.x + (p.x - q.x) * e / 200 : p.x, y = e < 200 ? q.y + (p.y - q.y) * e / 200 : p.y; out.push([spr(q), Math.round(x), Math.round(y) + 1, {f: e > 900 ? 2 : 0, dy: -Math.round(20 + (e > 900 ? (e - 900) / 24 : 0)), a: e > 1100 ? Math.max(0.05, 1 - (e - 1100) / 400) : 1}]);
    }
    return out;
  }
  function encima(ctx, t, SX, SY, zoom, dpr) {
    if (S.mode !== 'game') return; const fs = Math.max(13 * dpr, zoom * 8), px = Math.max(1, zoom / 2.5);
    for (const c of S.bos?.l || []) {
      if (c.susto && t - c.susto < 700) { pixelText(ctx, '!', SX(c.pts[0][0]), SY(c.pts[0][1] - 24), fs * 1.2, {fill: '#ff8f7a', px}); continue; }
      const n = c.est === 'oculta' ? c.sos - (t - c.sosT) / 1000 * 0.45 : 0; if (n > 0.3) pixelText(ctx, '?', SX(c.x), SY(c.y - 24 - n * 3), fs * (0.8 + n * 0.4), {fill: n > 0.7 ? '#ffc36b' : '#fff3c8', px});
    }
  }
  // ---- la libreta ----
  const el = (k, cls, txt) => { const e = document.createElement(k); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  function retrato(k, v, sombra) {
    const c = el('canvas', 'ra-foto'), e = escena(), s = e?.spr[k + (v ? 'R' : '')]; c.width = 16; c.height = 16; if (!s) return c;
    const x = c.getContext('2d'), [sx, sy] = s.f[0]; x.drawImage(e.cosas, sx, sy, s.w, s.h, Math.floor((16 - s.w) / 2), Math.floor((16 - s.h) / 2), s.w, s.h);
    if (sombra) { x.globalCompositeOperation = 'source-in'; x.fillStyle = '#6a648c'; x.fillRect(0, 0, 16, 16); } return c;
  }
  function pintar() {
    const l = $('raLista'); l.replaceChildren(); $('raCebo').textContent = libro?.cebo ? `Carnada para pescar: ${libro.cebo}` : ''; if (!libro) return;
    for (const k of IDS_CRIATURA) {
      const a = libro.l[k], z = CRIATURAS[k], li = el('li', 'arma-fila'), v = el('div');
      v.append(el('b', '', a ? z.nom : 'Sin nombre todavía'), el('small', '', z.txt)); if (a) v.append(el('small', 'ra-dato', `${a.n} ${a.n === 1 ? 'vez' : 'veces'}, hasta ${a.cm} cm${a.v ? ', una de otro color' : ''}`));
      const m = el('span', 'ra-marcas'); m.setAttribute('aria-label', `${Math.min(PARA_MASCOTA, a?.n || 0)} de ${PARA_MASCOTA}`); for (let i = 0; i < PARA_MASCOTA; i++) m.append(el('i', i < (a?.n || 0) ? 'si' : ''));
      li.append(retrato(k, a?.v, !a), v, m); l.append(li);
    }
  }
  function tocar(it) { if (it.a === 'toma') { send({t: 'rastro', a: 'toma', id: it.id}); return; } libro = null; send({t: 'rastro', a: 'libro'}); d.abrirHoja(); }
  return {poner, desconfia, atrapo, cria, extra, encima, tocar, pintar};
}
