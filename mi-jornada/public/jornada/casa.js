// La casa: la pieza 3D (casa/escena.js) conectada a la plaza. El servidor decide todo (plaza-core.mjs): qué muebles hay
// y dónde, la pared y el piso, quién está adentro y dónde. Aquí solo se dibuja lo que llega.
// En ?demo la misma lógica del servidor corre aquí mismo, con compañeros simulados (casa-red.js).
import {conectar} from './casa-red.js?v=2';
import {montarEscena, hayWebGL} from './casa/escena.js?v=1';
import {cellsOf} from './casa-core.mjs';

const q = new URLSearchParams(location.search), DEMO = q.has('demo');
const $ = (id) => document.getElementById(id);
const noche = q.get('modo') === 'noche' ? true : q.get('modo') === 'dia' ? false : undefined;
const look = (() => { let n = parseInt(q.get('pj'), 10); if (!Number.isFinite(n)) try { n = parseInt(localStorage.getItem('pz-look'), 10); } catch {} return Number.isFinite(n) && n >= 0 ? n : 22; })();
window.PX.armar();

// ── avisos de estado y carga ──
function estado(txt) {
  const e = $('estado'); e.hidden = !txt; $('estadoTxt').textContent = txt || '';
  if (txt) window.PX.fondo(e, {r: 8, relleno: window.PX.C.crema, borde: window.PX.C.tinta, luz: window.PX.C.luz, labio: window.PX.C.labio, alzado: 3});
}
function barra(p) {
  const cv = $('cargaBarra'), g = cv.getContext('2d'), C = window.PX.C;
  g.clearRect(0, 0, 64, 8); g.fillStyle = C.tinta; g.fillRect(1, 0, 62, 8); g.fillRect(0, 1, 64, 6);
  g.fillStyle = C.hueco; g.fillRect(1, 1, 62, 6); g.fillStyle = C.oro[1]; g.fillRect(1, 1, Math.round(62 * p), 6);
  g.fillStyle = C.oro[0]; g.fillRect(1, 1, Math.round(62 * p), 2);
}
barra(0.1);
if (!hayWebGL()) { $('carga').classList.add('listo'); estado('Este aparato no puede dibujar la casa en 3D.'); throw new Error('sin WebGL'); }

// ── la pieza ──
let esc = null, armando = null, yo = null, casaId = null;
const cola = [];                                                 // lo que llega mientras se arma la pieza
const asientoEn = (x, y) => {                                    // alto del asiento bajo un punto (unidades de la casa)
  const i = Math.floor(x / 16), j = Math.floor(y / 16);
  for (const r of esc.muebles.values()) if (r.o.medidas?.asiento != null && !r.m.sobre && !r.m.muro && cellsOf(r.m).some(([a, b]) => a === i && b === j)) return r.o.medidas.asiento;
  return 0;
};
async function hello(m) {
  yo = m.you;
  $('titulo').textContent = m.mia ? 'Tu casa' : `Casa de ${m.casa.nombre}`;
  if (!esc) {
    barra(0.3);
    esc = await montarEscena($('pieza'), m.casa, {noche});
    barra(0.8);
  } else {
    for (const uid of [...esc.muebles.keys()]) esc.quitar(uid);
    esc.estilo(m.casa);
    for (const x of m.casa.muebles) if (!x.sobre) esc.poner(x);
    for (const x of m.casa.muebles) if (x.sobre) esc.poner(x);
  }
  for (const p of esc.personas.todas()) esc.personas.quitar(p.id);
  await Promise.all(m.players.map((p) => esc.personas.agregar(p)));
  for (const p of m.players) esc.personas.mover(p.id, p.x, p.y, {ya: true, sentado: p.sit, base: p.sit ? asientoEn(p.x, p.y) : 0});
  esc.seguir(yo);
  if (casaId === null) { await esc.arrancar(); barra(1); $('carga').classList.add('listo'); }
  casaId = m.casa.id;
}
function aplicar(m) {
  const P = esc.personas;
  switch (m.t) {
    case 'join': P.agregar(m.p).then(() => P.mover(m.p.id, m.p.x, m.p.y, {ya: true, sentado: m.p.sit, base: m.p.sit ? asientoEn(m.p.x, m.p.y) : 0})); break;
    case 'leave': P.quitar(m.id); break;
    case 'move': P.mover(m.id, m.x, m.y); break;
    case 'sit': P.mover(m.id, m.x, m.y, {sentado: true, base: asientoEn(m.x, m.y)}); break;
    case 'mueble': esc.poner(m.m); break;
    case 'quitado': for (const uid of m.uids || []) esc.quitar(uid); break;
    case 'cuarto': esc.estilo(m); break;
    case 'luz': esc.prender(m.uid, m.on); break;
  }
}
async function onMsg(m) {
  if (m.t === 'hello') {
    if (!m.casa) { location.href = './plaza.html?entrar'; return; }   // la plaza no se dibuja aquí
    armando = (armando || Promise.resolve()).then(() => hello(m)).catch((e) => { console.error(e); estado('No se pudo armar la pieza.'); });
    await armando;
    while (cola.length) aplicar(cola.shift());
    return;
  }
  if (!esc || !casaId) { cola.push(m); return; }
  aplicar(m);
}
const ESTADOS = {mal: 'Se cortó la conexión. Volviendo a entrar…', otra: 'Abriste la casa en otro lugar.', fuera: 'Quedaste fuera de la plaza por ahora.'};
const net = conectar({demo: DEMO, casa: q.get('casa') || 'mia', nombre: 'Tú', look, onMsg, onEstado: (e) => estado(ESTADOS[e] || '')});
window.__casa = {net, esc: () => esc};
