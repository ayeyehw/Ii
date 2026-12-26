// La mochila de la casa: lo tuyo que no está puesto, ordenado por tipo (Grandes, Pequeños, Alfombras, Cuadros, Paredes, Pisos).
// enMochila es pura (se prueba en Node); montarMochila arma el panel pixel de la demo con íconos de cada mueble.
import {MUEBLES, tipoDe} from '../casa-core.mjs';
import {TEMPLATES} from '../plaza-catalog.mjs';

export const TIPOS = ['grandes', 'chicos', 'alfombras', 'cuadros', 'paredes', 'pisos'];
export const NOMBRES_TIPO = {grandes: 'Grandes', chicos: 'Pequeños', alfombras: 'Alfombras', cuadros: 'Cuadros', paredes: 'Paredes', pisos: 'Pisos'};
const tipoCasa = (tpl) => { const c = TEMPLATES[tpl]?.casa; return MUEBLES[tpl] ? tipoDe(tpl) : c?.pared ? 'paredes' : c?.piso ? 'pisos' : null; };

// libro: la mochila del mensaje 'me' ([{uid, tpl, lugar}]); enMano: el uid que llevas (no cuenta); nuevos: uids recién comprados.
// → {tipo: [{tpl, uids, n, nuevo}]}, lo nuevo primero y después en el orden de la mochila.
export function enMochila(libro, enMano = null, nuevos = new Set()) {
  const out = Object.fromEntries(TIPOS.map((t) => [t, []])), por = new Map();
  for (const it of libro || []) {
    const t = tipoCasa(it.tpl);
    if (!t || it.lugar !== 'mochila' || it.uid === enMano) continue;
    let e = por.get(it.tpl);
    if (!e) { e = {tpl: it.tpl, uids: [], n: 0, nuevo: false}; por.set(it.tpl, e); out[t].push(e); }
    e.uids.push(it.uid); e.n++; if (nuevos.has(it.uid)) e.nuevo = true;
  }
  for (const t of TIPOS) out[t].sort((a, b) => b.nuevo - a.nuevo);
  return out;
}

// Lo que quedó en la caja de la mudanza, igual de agrupado ([{tpl, uids, n}]).
export function enCaja(libro, enMano = null) {
  const por = new Map();
  for (const it of libro || []) if (it.lugar === 'caja' && it.uid !== enMano && MUEBLES[it.tpl]) { const e = por.get(it.tpl) || {tpl: it.tpl, uids: [], n: 0}; e.uids.push(it.uid); e.n++; por.set(it.tpl, e); }
  return [...por.values()];
}

// ---------------------------------------------------------------- el panel (solo en el navegador)
// Un selector de tipos (hundido, el elegido alzado) y una rejilla de ranuras con el ícono pixel de cada mueble; ×2 si hay
// más de uno y un brillo si es nuevo. En Paredes y Pisos, la primera ranura es la que tienes puesta (con su visto).
const px = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
export const MUESTRAS = {
  pared: {
    clasica(g) { px(g, '#8ea692', 0, 0, 16, 10); for (const [x, y] of [[3, 2], [11, 6], [7, 8], [13, 1]]) { px(g, '#a7bda6', x - 1, y, 3, 1); px(g, '#a7bda6', x, y - 1, 1, 3); px(g, '#f0e4c8', x, y); } px(g, '#efe5d3', 0, 10, 16, 6); for (let x = 1; x < 16; x += 4) px(g, '#c9bca6', x, 10, 1, 6); px(g, '#f7f0e4', 0, 10, 16, 1); },
    hojas(g) { px(g, '#efe6cf', 0, 0, 16, 10); for (const [x, y] of [[4, 2], [11, 4]]) { px(g, '#5d7f58', x, y, 1, 5); px(g, '#6f9a6a', x - 2, y + 1, 2, 1); px(g, '#4f7a55', x + 1, y + 2, 2, 1); px(g, '#6f9a6a', x - 2, y + 3, 2, 1); px(g, '#6f9a6a', x, y - 1); } px(g, '#a9bfa0', 0, 10, 16, 6); for (let x = 1; x < 16; x += 4) px(g, '#879c80', x, 10, 1, 6); px(g, '#f4efe2', 0, 10, 16, 1); },
    neon(g) {
      px(g, '#2b2444', 0, 0, 16, 10); for (let x = 4; x < 16; x += 5) px(g, '#18132a', x, 2, 1, 7);
      px(g, '#1c1730', 0, 0, 16, 1); px(g, '#3ee8ff', 0, 1, 16, 1); px(g, '#2a8fa6', 0, 2, 16, 1); px(g, '#ff3fb4', 0, 9, 16, 1); px(g, '#7a2a63', 0, 8, 16, 1);
      px(g, '#1d1830', 0, 10, 16, 6); for (let x = 1; x < 16; x += 5) { px(g, '#302a4c', x, 11, 4, 4); px(g, '#3ee8ff', x + 1, 12); px(g, '#ff3fb4', x + 2, 13); }
    },
  },
  piso: {
    madera(g) { const t = ['#e2b98b', '#d9ad80', '#e6c093', '#ddb184']; for (let y = 0; y < 16; y += 4) { px(g, t[y / 4 % 4], 0, y, 16, 4); px(g, '#7d5a3f', 0, y, 16, 1); px(g, '#7d5a3f', (y * 5 + 3) % 16, y, 1, 4); } },
    baldosa(g) { px(g, '#e9d9bd', 0, 0, 16, 16); const t = ['#c99474', '#bb8466', '#cf9d7d', '#c08a6b']; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { px(g, t[(i + 3 * j) % 4], i * 4 + 1, j * 4 + 1, 3, 3); px(g, '#dbb194', i * 4 + 1, j * 4 + 1, 3, 1); } },
    neon(g) {
      px(g, '#15111f', 0, 0, 16, 16);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { px(g, '#2a2440', i * 4, j * 4, 3, 3); px(g, '#3b3459', i * 4, j * 4, 3, 1); }
      px(g, '#0f2d36', 8, 4, 3, 3); px(g, '#3ee8ff', 8, 5, 3, 1); px(g, '#3ee8ff', 9, 4, 1, 3);
      for (const [x, y] of [[3, 3], [11, 11], [7, 15]]) px(g, '#ff3fb4', x, y);
    },
  },
};

// ---------------------------------------------------------------- ranuras (las comparte la Tienda)
// El atlas de íconos pixel (salen del proceso de la demo, arte/iconos/) se carga una vez.
let atlas = null, mapa = null, cargando = null;
export function iconosListos() {
  if (!cargando) {
    atlas = new Image(); atlas.src = new URL('./iconos.png?v=3', import.meta.url).href;
    cargando = Promise.all([fetch(new URL('./iconos.json?v=3', import.meta.url)).then((r) => r.json()).then((m) => { mapa = m; }).catch(() => {}), atlas.decode().catch(() => {})]);
  }
  return cargando;
}
// pinta la ranura hundida de w x h con el ícono de `tpl` (o la muestra de su pared o piso); elegido = borde dorado y visto
export function pintarRanura(cv, tpl, {w = 34, h = 34, elegido = false, k = null, diseno = null} = {}) {
  const PX = window.PX;
  PX.pintar(cv, w, h, {r: 7, relleno: PX.C.hueco, hueco: true, borde: elegido ? PX.C.oro[2] : PX.C.huecoB, alzado: 0});
  const g = cv.getContext('2d'), c = TEMPLATES[tpl]?.casa;
  k ||= c?.pared ? 'pared' : c?.piso ? 'piso' : null;
  if (k) {                                                     // la muestra de 16 x 16 con esquinas redondas y contorno
    const m = document.createElement('canvas'); m.width = m.height = 16;
    const id = diseno || c?.[k]; (MUESTRAS[k][id] || MUESTRAS[k][k === 'pared' ? 'clasica' : 'madera'])(m.getContext('2d'));
    const md = m.getContext('2d').getImageData(0, 0, 16, 16).data, {M} = PX.forma(16, 16, 4), ox = Math.round((w - 16) / 2), oy = Math.round((h - 16) / 2) - 1;
    const en = (x, y) => x >= 0 && y >= 0 && x < 16 && y < 16 && M[y * 16 + x] === 1;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (!en(x, y)) continue;
      const borde = !en(x - 1, y) || !en(x + 1, y) || !en(x, y - 1) || !en(x, y + 1), i = (y * 16 + x) * 4;
      g.fillStyle = borde ? PX.C.tinta : `rgb(${md[i]},${md[i + 1]},${md[i + 2]})`; g.fillRect(ox + x, oy + y, 1, 1);
    }
  } else {
    const r = mapa?.[tpl];
    if (r && atlas?.naturalWidth) {
      const [x, y, iw, ih] = r, ox = Math.round((w - iw) / 2), oy = Math.round((h - ih) / 2) + 1;
      g.fillStyle = 'rgba(120,84,60,.18)'; g.beginPath(); g.ellipse(w / 2, oy + ih - 1, iw * 0.38, 2, 0, 0, Math.PI * 2); g.fill();
      g.drawImage(atlas, x, y, iw, ih, ox, oy, iw, ih);
    }
  }
  if (elegido) PX.icono(g, 'check', w - 10, 1);
}
export const medida = (tpl) => { const fp = MUEBLES[tpl]?.fp; return fp ? `${Math.max(...fp)}×${Math.min(...fp)}` : ''; };
export function brillo() {                                     // la estrellita de "nuevo"
  const PX = window.PX, s = document.createElement('canvas'), f = PX.ICONOS.brillo;
  s.className = 'brillo'; s.width = f[0].length; s.height = f.length;
  PX.icono(s.getContext('2d'), 'brillo', 0, 0, {...PX.P, o: '#d6962a', a: '#ffd84a', s: '#fffbe6'});
  return s;
}

// montarMochila(caja, {disenoDe, alTomar, alPintar, alDespintar}) → {pintar(libro, enMano, nuevos, estilo), tipo()}
// disenoDe(tpl, 'pared' | 'piso') → id de la muestra; estilo: {pared, piso} (las plantillas puestas, o null).
export function montarMochila(caja, {disenoDe, alTomar, alPintar, alDespintar}) {
  const PX = window.PX;
  const tipos = caja.querySelector('.tipos'), rejilla = caja.querySelector('.rejilla'), pie = caja.querySelector('.pie');
  PX.fondo(caja, {r: 9, relleno: PX.C.crema, patron: PX.C.crema2, borde: PX.C.tinta, luz: PX.C.luz, labio: PX.C.labio, alzado: 2});
  PX.fondo(tipos, {r: 5, relleno: PX.C.hueco, hueco: true, borde: PX.C.huecoB, alzado: 0});
  const NADA = {r: 4, relleno: 'rgba(0,0,0,0)', borde: 'rgba(0,0,0,0)', alzado: 0};
  const ALZADO = {r: 4, relleno: PX.C.crema, rellenoL: '#fffdf3', labio: PX.C.labio, labioAlto: 1, borde: PX.C.tinta, alzado: 1, corte: 0.5};
  let tipo = 'grandes'; try { tipo = localStorage.getItem('mj-casa-tipo') || tipo; } catch {}
  if (!TIPOS.includes(tipo)) tipo = 'grandes';
  const botones = TIPOS.map((id) => {
    const b = document.createElement('button'), s = document.createElement('span');
    b.type = 'button'; b.className = 'col'; b.setAttribute('role', 'tab'); b.dataset.col = id; s.textContent = NOMBRES_TIPO[id]; b.append(s); tipos.append(b);
    PX.fondo(b, (el) => (el.getAttribute('aria-selected') === 'true' ? ALZADO : NADA));
    b.addEventListener('click', () => { if (id !== tipo) { tipo = id; try { localStorage.setItem('mj-casa-tipo', id); } catch {} window.SONIDO?.pagina?.(); dibujar(); } });
    return b;
  });
  // la caja de la mudanza: una pestaña a lo ancho que solo existe mientras le quede algo adentro
  const bCaja = document.createElement('button'); bCaja.type = 'button'; bCaja.className = 'col caja'; bCaja.setAttribute('role', 'tab'); bCaja.dataset.col = 'caja'; bCaja.hidden = true; bCaja.append(document.createElement('span')); tipos.append(bCaja);
  PX.fondo(bCaja, (el) => (el.getAttribute('aria-selected') === 'true' ? ALZADO : NADA));
  bCaja.addEventListener('click', () => { if (tipo !== 'caja') { antesDeCaja = tipo; tipo = 'caja'; window.SONIDO?.pagina?.(); dibujar(); } });
  let ultimo = null, antesDeCaja = 'grandes';
  iconosListos().then(() => dibujar());
  const ponerPie = (n, t) => { pie.textContent = ''; if (!n) { pie.innerHTML = '&nbsp;'; return; } const b = document.createElement('b'); b.textContent = n; pie.append(b, t ? ' · ' + t : ''); };
  function ranura(nombre, extra, alTocar, pintarCv) {
    const b = document.createElement('button'), cv = document.createElement('canvas');
    b.type = 'button'; b.className = 'pieza'; b.setAttribute('aria-label', nombre); b.append(cv); rejilla.append(b); pintarCv(cv);
    b.addEventListener('pointerenter', (e) => { ponerPie(nombre, extra); if (e.pointerType === 'mouse') window.SONIDO?.mover?.(); });
    b.addEventListener('pointerleave', () => ponerPie(null));
    b.addEventListener('click', alTocar);
    return b;
  }
  function dibujar(datos = ultimo) {
    ultimo = datos; if (!datos) return;
    const {libro, enMano, nuevos, estilo} = datos, m = enMochila(libro, enMano, nuevos), cj = enCaja(libro, enMano), nCaja = cj.reduce((a, e) => a + e.n, 0);
    if (tipo === 'caja' && !nCaja) tipo = antesDeCaja;
    bCaja.hidden = !nCaja; bCaja.querySelector('span').textContent = `Caja de la mudanza ×${nCaja}`; bCaja.setAttribute('aria-selected', String(tipo === 'caja')); bCaja.__pintar?.();
    for (const b of botones) { b.setAttribute('aria-selected', String(b.dataset.col === tipo)); b.__pintar?.(); }
    tipos.__pintar?.(); rejilla.textContent = ''; ponerPie(null);
    if (tipo === 'paredes' || tipo === 'pisos') {
      const k = tipo === 'paredes' ? 'pared' : 'piso', puesto = estilo?.[k] || null;
      ranura(puesto ? TEMPLATES[puesto]?.name || 'Puesta' : k === 'pared' ? 'Clásica' : 'Madera', 'puesta', () => { if (puesto) alDespintar(k); }, (cv) => pintarRanura(cv, puesto, {k, diseno: disenoDe(puesto, k), elegido: true}));
      for (const e of m[tipo]) {
        const b = ranura(TEMPLATES[e.tpl]?.name || e.tpl, e.n > 1 ? '×' + e.n : '', () => alPintar(e.uids.find((u) => nuevos.has(u)) || e.uids[0]), (cv) => pintarRanura(cv, e.tpl, {k, diseno: disenoDe(e.tpl, k)}));
        if (e.nuevo) b.append(brillo());
      }
    } else {
      const cosas = tipo === 'caja' ? cj : m[tipo];
      for (const e of cosas) {
        const b = ranura(TEMPLATES[e.tpl]?.name || e.tpl, medida(e.tpl), () => alTomar(e.tpl, e.uids.find((u) => nuevos.has(u)) || e.uids[0]), (cv) => pintarRanura(cv, e.tpl));
        if (e.n > 1) { const c = document.createElement('i'); c.className = 'cuenta rotulo'; c.textContent = '×' + e.n; b.append(c); }
        if (e.nuevo) b.append(brillo());
      }
      if (!cosas.length) { const v = document.createElement('canvas'); v.className = 'vacia'; rejilla.append(v); window.PX.pintar(v, 34, 34, {r: 7, relleno: PX.C.hueco, hueco: true, borde: PX.C.huecoB, alzado: 0}); }
    }
    caja.__pintar?.();
  }
  return {pintar: (libro, enMano, nuevos, estilo) => dibujar({libro, enMano, nuevos, estilo}), tipo: () => tipo, verCaja() { if (tipo !== 'caja') antesDeCaja = tipo; tipo = 'caja'; dibujar(); }};
}
