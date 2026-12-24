// El Nido en pantalla: los huevos que se rompen por capas, el Pollo que ronca, el huevo de oro en brazos y la incubadora.
// Las reglas están en plaza-robo.mjs.
import {HUEVOS, CAPAS, ORO, INCUBADORA, BOTIN, CAJA, OROS_MAX, faseSueno} from './plaza-robo.mjs';
import {JEFE} from './plaza-jefe.mjs';
import {MASCOTA} from './plaza-mascotas.mjs';

export const NIDO_MUESTRA = [...new Set(HUEVOS.map((h) => h.k)), 'huevoOro', 'polloDuerme', 'polloCabeza', 'alaAbraza'];
const ADORNO = [['huevoChico1', 300, 214], ['huevoChico2', 414, 216]]; // estos dos no se rompen: ya eran del trono
export function lugaresNido(S, noche) {
  const m = S.nido?.mio, j = S.jefe, out = [];
  if (noche && j?.duerme && !S.nido?.oro && m && !m.no && m.oro < OROS_MAX) out.push({kind: 'nido', a: 'oro', x: ORO.x, y: ORO.y, label: 'Robar', icon: 'item_huevo', rect: [ORO.x - 14, ORO.y - 60, 28, 40]});
  if (m && !m.bot) out.push({kind: 'nido', a: 'monton', x: BOTIN.x, y: BOTIN.y, label: 'Registrar', icon: 'gesto', rect: [BOTIN.x - 60, BOTIN.y - 60, 120, 54]});
  if (m && (m.inc !== null || m.oro)) out.push({kind: 'nido', a: 'incuba', x: INCUBADORA.x, y: INCUBADORA.y, label: m.inc !== null ? 'Mirar' : 'Incubar', icon: 'item_huevo', rect: [INCUBADORA.x - 34, INCUBADORA.y - 60, 68, 52]});
  if (j?.duerme) out.push({kind: 'nido', a: 'cuerda', x: CAJA.x, y: CAJA.y, label: 'Dar cuerda', icon: 'gesto', rect: [CAJA.x - 34, CAJA.y - 64, 60, 58]});
  return out;
}

const ZETA = ['11111', '00010', '00100', '01000', '11111'];
// Letra del ronquido hecha a mano (la fuente la dibuja como un 2). e: pixeles de pantalla por cuadrito.
function zeta(ctx, x, y, e) {
  for (const [c, m] of [['#2a1838', 1], ['#fff3c8', 0]]) { ctx.fillStyle = c; ZETA.forEach((f, j) => [...f].forEach((v, i) => { if (v === '1') ctx.fillRect(Math.round(x + (i - m) * e), Math.round(y + (j - m) * e), e * (1 + 2 * m), e * (1 + 2 * m)); })); }
}
export function crearNido(d) {
  const {S, send, toast, sonar, trozos, floatText, shake, meP, rehacer, pixelText, nombreDe} = d;
  const golpe = HUEVOS.map(() => -1e9), cerca = (x, y) => { const p = meP(); return p ? Math.max(0, 1 - Math.hypot(p.x - x, p.y - y) / 260) : 0; };
  let firma = '', nota = -1e9, latas = -1e9, montonT = -1e9, ronco = false, ru = 0, ruT = 0;
  const repasa = () => { const j = S.jefe, m = S.nido?.mio, f = [j?.duerme, j?.muerto, S.nido?.oro, m && Object.values(m).map((v) => (v === null ? '-' : +!!v)), d.noche()].join(); if (f !== firma) { firma = f; rehacer(); } };
  function poner(m, t) {
    const antes = S.nido, mio = m.mio || antes?.mio; S.nido = {c: m.c, oro: m.oro, mio}; if (m.mio) S.nido.mioT = t; else if (antes) S.nido.mioT = antes.mioT;
    if (m.nota) { nota = t; sonar('silbido', {vol: 0.5}); } if (antes?.oro && !m.oro && !m.nota) sonar('cloc', {vol: 0.5}); repasa();
  }
  function huevo(m, t) {
    const h = HUEVOS[m.i]; if (!S.nido || !h) return; const vol = 0.3 + cerca(h.x, h.y) * 0.7; S.nido.c[m.i] = m.c; golpe[m.i] = t;
    trozos(h.x, h.y - h.r, ['#f4ead8', '#fff8ea', '#8a6ad8'], m.capa ? 16 : 4, m.capa ? 1.2 : 0.6); sonar(m.c >= CAPAS ? 'eclosion' : m.capa ? 'crack' : 'cloc', {vol, rate: m.capa ? 1 : 1.3}); if (m.capa) shake(m.c >= CAPAS ? 5 : 3, 160);
  }
  const ruidoVe = (m, t) => { ru = m.n; ruT = t; };
  function cruje(m, t) { if (m.k === 2) { latas = t; sonar('alarma', {vol: 0.35 * cerca(m.x, m.y) + 0.1}); } else if (m.k === 3) sonar('cuerda', {vol: 0.8}); else { trozos(m.x, m.y - 1, ['#f4ead8', '#d8c8f0'], 5, 0.5); sonar('crack', {vol: 0.5 * cerca(m.x, m.y) + 0.1, rate: 1.5}); } }
  const horas = (ms) => (ms > 3600000 ? `${Math.ceil(ms / 3600000)} horas` : `${Math.max(1, Math.ceil(ms / 60000))} min`);
  const falta = (t) => (S.nido?.mio?.inc == null ? null : Math.max(0, S.nido.mio.inc - (t - (S.nido.mioT || t))));
  function mio(m, t) {
    S.nido ||= {c: HUEVOS.map(() => 0), oro: 0}; if (m.mio) { S.nido.mio = m.mio; S.nido.mioT = t; }
    const p = meP(), suma = (n) => n && p && floatText(`+${n}`, p.x, p.y - 44, '#ffe08a', true);
    if (m.a === 'huevo') {
      if (m.ya) toast('Ese ya lo revisaste hoy. Sigue vacío.'); else { suma(m.mon); const l = [m.obj && nombreDe(m.obj), m.fl && `${m.fl} flechas con pluma (llevas ${S.nido.mio.fl})`, m.cria && 'un huevo tibio, para incubar'].filter(Boolean); if (l.length) toast(`Adentro había: ${l.join(', ')}.`, true); if (m.cria) sonar('secreto'); }
    } else if (m.a === 'tomo') { sonar('recoger'); toast('Pesa. Está tibio. El Pollo todavía no ha contado los huevos.', true); }
    else if (m.a === 'cayo') toast('El huevo volvió solo al trono.');
    else if (m.a === 'robo') { suma(m.mon); sonar('victoria', {vol: 0.7}); toast('Te llevaste el huevo. Los jueces: 7, 10 y 3.', true); setTimeout(() => toast(m.limpio ? 'El Pollo todavía no se entera.' : 'El Pollo ya sabe tu nombre.'), 1800); }
    else if (m.a === 'monton') { montonT = t; suma(m.mon); sonar('recoger'); trozos(BOTIN.x, BOTIN.y - 26, ['#9a6a48', '#fcc02e', '#8a6ad8'], 10, 0.9); toast(`Entre las cosas robadas: ${[m.obj && nombreDe(m.obj), `${m.fl} flechas con pluma (llevas ${S.nido.mio.fl})`].filter(Boolean).join(' y ')}.`, true); }
    else if (m.a === 'mete') { sonar('sentarse'); toast(`Queda abrigado. Nace en ${horas(falta(t))}.`, true); }
    else if (m.a === 'nace') { sonar('eclosion'); setTimeout(() => sonar('secreto'), 350); trozos(INCUBADORA.x, INCUBADORA.y - 20, ['#ffe08a', '#fff8ea', '#f7c548'], 24, 1.3); if (m.masc) toast(`Nació: ${MASCOTA[m.masc]?.nombre}. Se va contigo.`, true); else { suma(m.mon); toast('Nació, te miró y se fue. Dejó monedas.', true); } }
    else if (m.a === 'no') toast(m.k === 'falta' ? `Le falta. Unas ${horas(falta(t))}.` : m.k === 'monton' ? 'Ya te llevaste lo bueno. Vuelve mañana.' : m.k === 'lleno' ? 'No te caben más huevos. Incuba uno.' : m.k === 'sin' ? 'La incubadora está vacía. Tú también.' : 'Uno por noche. Hasta el robo tiene modales.');
    repasa();
  }
  // ---- la escena ----
  const cuadro = (t) => ({botin: S.nido?.mio?.bot && t - montonT > 120 ? 1 : 0, ...(t - nota < 5000 ? {jueces: 3} : {}), latas: t - latas < 1500 ? 1 + (Math.floor(t / 90) % 2) : 0});
  function extra(t) {
    const out = ADORNO.map(([k, x, y]) => [k, x, y, {}]), n = S.nido, j = S.jefe;
    HUEVOS.forEach((h, i) => { const e = t - golpe[i]; out.push([h.k, h.x + (e < 180 ? Math.round(Math.sin(e / 14) * 2 * (1 - e / 180)) : 0), h.y, {f: n?.c[i] || 0}]); });
    if (j?.duerme) for (const [k, x, y, z] of [['polloDuerme', 352, 206, 204.4], ['polloCabeza', 352, 206, 206.2], ['alaAbraza', 370, 170, 204.8]]) out.push([k, x, y, {s: 1, z, f: d.escena()?.cuadroDe(k, x, y, t) || 0}]);
    if (d.noche() && j && !j.muerto && !n?.oro) out.push(['huevoOro', 372, 165, {s: 1, z: 204.6}]);
    const q = n?.oro && S.players.get(n.oro); if (q) out.push(['huevoOro', Math.round(q.x), Math.round(q.y) + 1, {dy: -17 - (q.moving ? Math.floor(t / 130) % 2 : 0)}]);
    if (falta(t) !== null) { const l = falta(t) === 0; out.push(['huevoOro', 254 + (l ? Math.round(Math.sin(t / 60)) * (Math.floor(t / 700) % 2) : 0), 225, {z: 225}]); }
    return out;
  }
  function encima(ctx, t, SX, SY, zoom, dpr) {
    repasa(); const j = S.jefe; if (S.mode !== 'game' || !j?.duerme) { ronco = false; return; }
    const s = faseSueno({zT: j.zT, falta: j.falta}, t), fs = Math.max(13 * dpr, zoom * 9), px = Math.max(1, zoom / 2.5), X = 326, Y = 128;
    if (s.ronca && !ronco) sonar('tambor', {vol: 0.25 + 0.4 * cerca(352, 206), rate: 0.5}); ronco = s.ronca;
    if (s.ronca) for (let i = 0; i < 3; i++) { const u = ((s.f / 1500 + i / 3) % 1), a = Math.min(1, u * 5) * (1 - u) * Math.min(1, (s.r - s.f) / 500); if (a > 0.05) { ctx.globalAlpha = Math.min(1, a * 1.6); zeta(ctx, SX(X - 14 - u * 26 + Math.sin(u * 7 + i) * 3), SY(Y - 8 - u * 40), Math.max(1, Math.round(zoom * (u > 0.45 ? 1.5 : 1)))); } }
    else { // se calló: ahora sí oye. Tres puntos que aparecen uno a uno
      const e = Math.max(2, Math.round(zoom * 2.5)), n = Math.min(3, 1 + Math.floor((s.f - s.r) / 160)); for (let i = 0; i < n; i++) { const a = SX(X - 8 + i * 6), b = SY(Y - 16); ctx.fillStyle = '#2a1838'; ctx.fillRect(a - zoom, b - zoom, e + 2 * zoom, e + 2 * zoom); ctx.fillStyle = '#ff8f7a'; ctx.fillRect(a, b, e, e); }
    }
    ctx.globalAlpha = 1; const n = ru - (t - ruT) / 1000 * 0.16; if (n > 0.2) pixelText(ctx, '?', SX(X + 14), SY(Y - 14 - n * 6), fs * (0.9 + n * 0.8), {fill: n > 0.65 ? '#ff8f7a' : '#ffc36b', px});
  }
  const tocar = (it) => send({t: 'nido', a: it.a});
  return {poner, huevo, ruidoVe, cruje, mio, cuadro, extra, encima, tocar, trono: JEFE};
}
