// La casa: la pieza 3D (casa/escena.js) conectada a la plaza. El servidor decide todo (plaza-core.mjs): qué muebles hay
// y dónde, la pared y el piso, quién está adentro y dónde. Aquí se dibuja lo que llega y se mueve tu personaje:
// caminas tú (joystick, teclas o tocando el piso) y el servidor recibe tus pasos; sentarse y prender lámparas se le piden.
// En ?demo la misma lógica del servidor corre aquí mismo, con compañeros simulados (casa-red.js).
import {conectar} from './casa-red.js?v=8';
import {montarEscena, hayWebGL, aMundo} from './casa/escena.js?v=13';
import {queHace, grillaDe, casillaDe, caminoHasta, cabePie, SENTAR_R, U} from './casa/toques.js?v=2';
import {montarPlanos} from './casa/planos.js?v=1';
import {crearVivas} from './casa/vivas.js?v=1';
import {montarDecorar} from './casa/decorar.js?v=11';
import {montarMochila} from './casa/mochila.js?v=5';
import {montarTienda} from './casa/tienda.js?v=4';
import {montarCasas} from './casa/casas.js?v=2';
import {SONIDO, montarMusica} from './casa/sonido.js?v=1';
import {crearCharla} from './casa/charla.js?v=1';
import {crearTito, lugarTito, guionBienvenida, VOZ_TITO} from './casa/tito.js?v=6';
import {paredDe, pisoDe} from './casa/paredes.js?v=2';
import {TEMPLATES} from './plaza-catalog.mjs';
import {iconCanvas} from './plaza-gfx.js';
import {cellsOf, isFree, MUEBLES, mismoNivel, planoDe} from './casa-core.mjs';

// el celular en vertical: se tapa todo con un celular que gira (mismo dibujo que la plaza)
{ const g = document.getElementById('girarIcono')?.getContext('2d'); if (g) { g.fillStyle = '#fff8e6'; g.fillRect(30, 10, 36, 76); g.fillStyle = '#2a1c28'; g.fillRect(34, 16, 28, 60); g.fillStyle = '#63ab3f'; g.fillRect(36, 18, 24, 56); g.fillStyle = '#fff8e6'; g.fillRect(44, 79, 8, 3); } }

const q = new URLSearchParams(location.search), DEMO = q.has('demo');
const $ = (id) => document.getElementById(id);
const noche = q.get('modo') === 'noche' ? true : q.get('modo') === 'dia' ? false : undefined;
const look = (() => { let n = parseInt(q.get('pj'), 10); if (!Number.isFinite(n)) try { n = parseInt(localStorage.getItem('pz-look'), 10); } catch {} return Number.isFinite(n) && n >= 0 ? n : 22; })();
const GESTOS = ['saludo', 'baile', 'risa', 'amor', 'enojo'];
window.PX.armar();
montarMusica($('musica'), 0.4);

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

// ── la pieza y lo que hay en ella ──
let esc = null, vivas = null, armando = null, yo = null, casaId = null;
let casa = null, grilla = null;                                  // {w, h, door, muebles}: copia de lo que dice el servidor
const cola = [];                                                 // lo que llega mientras se arma la pieza
const rehacer = () => { grilla = grillaDe(casa); };
const mueble = (uid) => casa?.muebles.find((m) => m.uid === uid);
const asientoBajo = (x, y) => {                                  // el asiento (en el piso) que ocupa la casilla de un punto
  const [i, j] = casillaDe(x, y);
  return casa?.muebles.find((m) => MUEBLES[m.tpl]?.sentar && !m.sobre && !m.muro && cellsOf(m).some(([a, b]) => a === i && b === j)) || null;
};
const altoAsiento = (x, y) => { const m = asientoBajo(x, y); return m ? esc.muebles.get(m.uid)?.o.medidas?.asiento ?? 0 : 0; };
const P = () => esc.personas;

// ── tu personaje: tú caminas aquí y el servidor recibe los pasos (a lo más 9 por segundo) ──
const pj = {x: 0, y: 0, sentado: null, volver: null, camino: [], alFin: null, enviado: '', tEnvio: 0};
const VEL = 2.1 / 0.64 * U, PIE_X = 5, PIE_Y = 3;              // 2,1 m/s en unidades de la casa; la huella del pie
const pisable = (x, y) => cabePie(grilla, x, y, PIE_X, PIE_Y);
// En los peldaños del altillo, si por muy poco no pasas (un pie todavía en el escalón), el personaje se acomoda solo.
function acomodarse(sx, sy) {
  if (!planoDe(casa.plano).alto) return;
  const s = Math.abs(sx || sy);
  for (let k = 1; k <= 7; k++) for (const d of [-1, 1]) {
    if (!pisable(pj.x + sx + (sy ? d * k : 0), pj.y + sy + (sx ? d * k : 0))) continue;
    const m = d * Math.min(k, s), x = pj.x + (sy ? m : 0), y = pj.y + (sx ? m : 0);
    if (pisable(x, y)) { pj.x = x; pj.y = y; } return;
  }
}
const centroDe = ([i, j]) => [(i + 0.5) * U, (j + 0.5) * U];
function verme(opc = {}) { P().mover(yo, pj.x, pj.y, {ya: true, sentado: !!pj.sentado, base: pj.sentado ? altoAsiento(pj.x, pj.y) : 0, ...opc}); }
function enviar(ahora, ya = false) {
  const x = Math.round(pj.x), y = Math.round(pj.y), k = x + ',' + y;
  if (pj.sentado || k === pj.enviado || (!ya && ahora - pj.tEnvio < 110)) return;
  pj.enviado = k; pj.tEnvio = ahora; net.send({t: 'move', x, y});
}
function pararse() {
  if (!pj.sentado) return;
  pj.sentado = null;
  let destino = pj.volver && pisable(...pj.volver) ? pj.volver : null;
  if (!destino) { const c = caminoHasta(grilla, casillaDe(pj.x, pj.y), (a, b) => isFree(grilla, a, b)); destino = c ? centroDe(c.at(-1)) : [pj.x, pj.y]; }
  [pj.x, pj.y] = destino; verme(); enviar(performance.now(), true);
}
function irPor(camino, alFin = null) { pj.camino = camino.slice(1).map(centroDe); pj.alFin = alFin; if (!pj.camino.length) { pj.alFin = null; alFin?.(); } }

// ── teclas y joystick (donde pones el dedo, como en la plaza) ──
const teclas = new Set(), MOV = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'];
const escribiendo = () => document.activeElement === $('charlaTxt');
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (conTito || planos.abierto()) return;
  if (escribiendo()) { if (k === 'escape') charla(false); return; }
  if (decorando) { teclaDecorar(e, k); return; }
  if (MOV.includes(k)) { teclas.add(k); e.preventDefault(); return; }
  if (k === 'enter' || k === 't') { e.preventDefault(); charla(true); return; }
  if (['e', 'f', ' '].includes(k) && !e.repeat) { e.preventDefault(); accion(); }
});
addEventListener('keyup', (e) => teclas.delete(e.key.toLowerCase()));
addEventListener('blur', () => teclas.clear());
const capa = $('capa'), cg = capa.getContext('2d'), JOY_R = 46, JOY_DEAD = 0.18;
let joy = null;
const ajustarCapa = () => { capa.width = Math.round(innerWidth * devicePixelRatio); capa.height = Math.round(innerHeight * devicePixelRatio); };
ajustarCapa(); addEventListener('resize', ajustarCapa);
const lienzo = $('pieza');
lienzo.addEventListener('pointerdown', (e) => {
  if (decorando) { decoAbajo(e); return; }
  if (joy || !esc || conTito) return;
  if (!$('charla').hidden) charla(false);
  joy = {id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY, activo: false, t0: performance.now()};
  try { lienzo.setPointerCapture(e.pointerId); } catch {}
});
lienzo.addEventListener('pointermove', (e) => {
  if (arrastre && e.pointerId === arrastre.id) { decoMueve(e); return; }
  if (!joy || e.pointerId !== joy.id) return;
  joy.x = e.clientX; joy.y = e.clientY;
  const d = Math.hypot(joy.x - joy.ox, joy.y - joy.oy);
  if (!joy.activo && d > 10) joy.activo = true;
  if (d > JOY_R * 1.6) { joy.ox = joy.x - (joy.x - joy.ox) / d * JOY_R * 1.6; joy.oy = joy.y - (joy.y - joy.oy) / d * JOY_R * 1.6; } // la base sigue al dedo
});
lienzo.addEventListener('pointerup', (e) => {
  if (arrastre && e.pointerId === arrastre.id) arrastre = null;
  if (joy && e.pointerId === joy.id && !joy.activo && performance.now() - joy.t0 < 400) tocar(e.clientX, e.clientY);   // un toque, no un arrastre
  if (joy && e.pointerId === joy.id) joy = null;
});
lienzo.addEventListener('pointercancel', (e) => { if (arrastre && e.pointerId === arrastre.id) arrastre = null; if (joy && e.pointerId === joy.id) joy = null; });
function joyVec() {
  if (!joy || !joy.activo) return [0, 0, 0];
  const dx = joy.x - joy.ox, dy = joy.y - joy.oy, d = Math.hypot(dx, dy); if (d < 1) return [0, 0, 0];
  const m = Math.min(1, d / JOY_R); if (m < JOY_DEAD) return [0, 0, 0];
  return [dx / d, dy / d, Math.min(1, (m - JOY_DEAD) / (1 - JOY_DEAD) * 1.15)];
}
function disco(cx, cy, r, u, relleno, linea) {
  const n = Math.ceil(r / u);
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
    const d = Math.hypot(i + 0.5, j + 0.5) * u; if (d > r) continue;
    cg.fillStyle = d > r - u * 1.2 ? linea : relleno; cg.fillRect(Math.round(cx + i * u), Math.round(cy + j * u), u, u);
  }
}
let joyVisto = false;
function dibujarJoy() {
  if (!joy?.activo) { if (joyVisto) { cg.clearRect(0, 0, capa.width, capa.height); joyVisto = false; } return; }
  cg.clearRect(0, 0, capa.width, capa.height); joyVisto = true;
  const k = devicePixelRatio, u = Math.max(2, Math.round(2 * k)), R = JOY_R * k, ox = joy.ox * k, oy = joy.oy * k, [dx, dy, m] = joyVec();
  const raw = Math.min(1, Math.hypot(joy.x - joy.ox, joy.y - joy.oy) / JOY_R);
  cg.globalAlpha = 0.55; disco(ox, oy, R, u, 'rgba(42,28,40,.45)', '#fff8e6'); cg.globalAlpha = 1;
  if (m > 0) for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const on = ax * dx + ay * dy > 0.6; cg.fillStyle = on ? '#f7c548' : 'rgba(255,248,230,.5)';
    const bx = ox + ax * R * 0.72, by = oy + ay * R * 0.72;
    for (let s = 0; s < 3; s++) { const w = (3 - s) * 2 - 1; for (let q2 = 0; q2 < w; q2++) cg.fillRect(Math.round(bx + (ax ? ax * s * u : (q2 - (w - 1) / 2) * u) - u / 2), Math.round(by + (ay ? ay * s * u : (q2 - (w - 1) / 2) * u) - u / 2), u, u); }
  }
  const kx = ox + dx * raw * R * 0.6, ky = oy + dy * raw * R * 0.6;
  disco(kx, ky + u, R * 0.42, u, 'rgba(0,0,0,.35)', 'rgba(0,0,0,.35)');
  disco(kx, ky, R * 0.42, u, m > 0 ? '#f7c548' : '#e8d6b0', '#2a1c28');
  cg.fillStyle = '#fff8e6'; cg.fillRect(Math.round(kx - R * 0.2), Math.round(ky - R * 0.2), u * 2, u);
}

// ── tocar la pieza: una lámpara se prende o se apaga, un asiento te sienta, el sofá gato ronronea, el piso te lleva ──
function ronronear(uid) {
  const m = mueble(uid), r = m && esc.muebles.get(uid); if (!r) return;
  vivas.corazon(r.g.position.x, r.g.position.z, r.g.position.y + (r.o.medidas?.asiento ?? 0.3) + 0.3);
}
function sentarEn(uid, i, j) { net.send({t: 'sentar', uid, i, j}); }
function tocar(cx, cy) {
  if (!casa) return;
  const uid = esc.muebleEn(cx, cy), c = esc.casillaEn(cx, cy) || [-1, -1];
  if (!uid && c[0] < 0) return;
  let r = queHace({uid, i: c[0], j: c[1]}, casa, pj);
  if (r && (r.t === 'caminar' || r.t === 'sentar') && pj.sentado) {
    if (r.t === 'sentar' && pj.sentado.uid === r.uid) return;
    pararse(); r = queHace({uid, i: c[0], j: c[1]}, casa, pj);
  }
  if (!r) return;
  if (r.t === 'prender') net.send({t: 'prender', uid: r.uid});
  else if (r.t === 'ronronear') ronronear(r.uid);
  else if (r.t === 'sentar') { const antes = [pj.x, pj.y]; irPor(r.camino.length ? r.camino : [casillaDe(pj.x, pj.y)], () => { pj.volver = r.camino.length ? [pj.x, pj.y] : antes; sentarEn(r.uid, r.i, r.j); }); }
  else if (r.t === 'caminar') irPor(r.camino);
}

// ── el botón de acción (teléfono) y la tecla E: pararse, salir por la puerta, sentarse o la luz más cercana ──
function asientoCerca() {
  let mejor = null, dm = SENTAR_R;
  const ocupado = (x, y) => P().todas().some((o) => o.id !== yo && o.sentado && Math.abs(o.ux - x) < 1 && Math.abs(o.uy - y) < 1);
  for (const m of casa.muebles) {
    if (!MUEBLES[m.tpl]?.sentar || m.sobre || m.muro) continue;
    for (const c of cellsOf(m)) { const [x, y] = centroDe(c), d = Math.hypot(x - pj.x, y - pj.y); if (d <= dm && !ocupado(x, y) && mismoNivel(grilla, casillaDe(pj.x, pj.y), c)) { dm = d; mejor = {uid: m.uid, i: c[0], j: c[1]}; } }
  }
  return mejor;
}
function lamparaCerca() {
  let mejor = null, dm = 28;
  for (const m of casa.muebles) {
    if (!MUEBLES[m.tpl]?.luz) continue;
    const base = m.sobre ? mueble(m.sobre.uid) : m, c = base && cellsOf(base)[m.sobre?.k ?? 0]; if (!c) continue;
    const [x, y] = centroDe(c), d = Math.hypot(x - pj.x, y - pj.y); if (d < dm) { dm = d; mejor = m.uid; }
  }
  return mejor;
}
const enPuerta = () => { const [i, j] = casillaDe(pj.x, pj.y); return casa.door.some(([a, b]) => a === i && b === j); };
function modoAccion() {
  if (!casa || !esc || pj.camino.length) return '';
  return pj.sentado ? 'pararse' : enPuerta() ? 'salir' : asientoCerca() ? 'sentarse' : lamparaCerca() ? 'luz' : '';
}
let saliendo = false;
function accion() {
  const modo = modoAccion();
  if (modo === 'pararse') pararse();
  else if (modo === 'salir' && !saliendo) { saliendo = true; $('carga').classList.remove('listo'); location.href = './plaza.html?entrar'; }
  else if (modo === 'sentarse') { const a = asientoCerca(); pj.volver = [pj.x, pj.y]; sentarEn(a.uid, a.i, a.j); }
  else if (modo === 'luz') net.send({t: 'prender', uid: lamparaCerca()});
}
// íconos pixel del botón (cada letra es un color, el punto es transparente)
const PAL = {k: '#4a3226', w: '#fff8e6', r: '#e0464f', R: '#9c2a3a', o: '#e07b39', O: '#b5562a', g: '#7cc45a', G: '#3b7d4f', a: '#ffe48f', A: '#f2b33d', s: '#fffbe6', d: '#8a6a4f'};
const ICONOS = {
  sentarse: ['....kkkkkkkk....', '...krrrrrrrrk...', '...krrrrrrrrk...', '...krrrrrrrrk...', '...kRRRRRRRRk...', '.kkkkkkkkkkkkkk.', 'krrkrrrrrrrrkrrk', 'krrkrrrrrrrrkrrk', 'kRRkRRRRRRRRkRRk', 'kkkkkkkkkkkkkkkk', '.kOk........kOk.', '.kkk........kkk.'],
  salir: ['..kkkkkkkkkk....', '..kOOOOOOOOk....', '..kOooooooOk....', '..kOoOOOOoOk.k..', '..kOoOooOoOk.kk.', '..kOoOooOoOkkgk.', '..kOooooooOkggk', '..kOoOOOOoOkkgk.', '..kOoOooOoOk.kk.', '..kOoOooOoOk.k..', '..kOooooowOk....', '..kOOOOOOOOk....', '.kkkkkkkkkkkk...'],
  luz: ['....kkkk....', '...kaaaak...', '..kasaaaAk..', '..kasaaaAk..', '..kaaaaaAk..', '...kaaaAk...', '....kAAk....', '....kkkk....', '....kddk....', '....kkkk....'],
  pararse: ['.......kk.......', '......kggk......', '.....kggggk.....', '....kggggggk....', '...kggggggggk...', '..kkkkggggkkkk..', '.....kggggk.....', '.....kggggk.....', '.....kGGGGk.....', '.....kkkkkk.....'],
};
let ultBoton = null;
function actualizarBoton() {
  const modo = modoAccion(); if (modo === ultBoton) return; ultBoton = modo;
  $('accion').disabled = !modo; $('accionTexto').textContent = {pararse: 'Pararse', sentarse: 'Sentarse', salir: 'Salir', luz: 'Luz'}[modo] || 'Acción';
  window.PX.accion($('accionIcono'), ICONOS[modo || 'sentarse'], PAL, !modo);
}
$('accion').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); accion(); });

// ── charla: lo que dices sale en un globo sobre tu cabeza; los gestos, igual ──
function charla(abrir) {
  const f = $('charla'); f.hidden = !abrir; $('charlaBtn').setAttribute('aria-expanded', String(abrir)); document.body.classList.toggle('charlando', abrir);
  if (abrir) { window.PX.fondo(f, {r: 7, relleno: window.PX.C.crema, borde: window.PX.C.tinta, luz: window.PX.C.luz, labio: window.PX.C.labio, alzado: 3}); $('charlaTxt').focus(); }
  else { $('charlaTxt').value = ''; $('charlaTxt').blur(); }
}
for (const e of GESTOS) {
  const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', e);
  const cv = iconCanvas(e, 1), c2 = document.createElement('canvas'); c2.width = c2.height = 12; c2.getContext('2d').drawImage(cv, Math.floor((12 - cv.width) / 2), Math.floor((12 - cv.height) / 2));
  b.append(c2); b.addEventListener('click', () => { net.send({t: 'emote', e}); charla(false); }); $('gestos').append(b);
}
$('charlaBtn').addEventListener('click', () => charla($('charla').hidden));
$('charla').addEventListener('submit', (e) => { e.preventDefault(); const t = $('charlaTxt').value.trim(); if (t) net.send({t: 'say', text: t}); charla(false); });

// ── decorar (solo en tu casa): la Mochila por tipo, tomar y llevar, girar, Listo, Guardar ──
// Lo comprado se recuerda como "nuevo" en este navegador (brilla en la Mochila) hasta que lo tomas.
let libro = [], decorar = null, mochila = null, decorando = false, arrastre = null, estiloCasa = {pared: null, piso: null};
const NUEVO = 'mj-casa-nuevo';
const nuevos = new Set((() => { try { const a = JSON.parse(localStorage.getItem(NUEVO) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } })());
const guardarNuevos = () => { try { localStorage.setItem(NUEVO, JSON.stringify([...nuevos])); } catch {} };
const visto = (uid) => { if (nuevos.delete(uid)) guardarNuevos(); };
function pintarMochila() {
  if (!mochila || !decorando) return;
  mochila.pintar(libro.filter((it) => !decorar.ocupado(it.uid)), decorar.enMano()?.uid ?? null, nuevos, estiloCasa);
}
const PX = window.PX;
function abrirCon(el, clase = 'abre') { el.classList.remove(clase); void el.offsetWidth; el.classList.add(clase); }
function tiembla(b) { abrirCon(b, 'tiembla'); window.SONIDO?.no?.(); }
let colAbierta = false;
let cajaAntes = null, cajaNueva = false;                          // cajaNueva: la mudanza dejó cosas en la caja, Decorar se abre ahí
const enCaja = () => libro.filter((it) => it.lugar === 'caja').length;
function barraColocar() {
  const em = decorar?.enMano(), c = $('colocar');
  document.body.classList.toggle('colocando', !!em);
  if (em) {
    $('colNombre').querySelector('span').textContent = TEMPLATES[em.tpl]?.name || em.tpl;
    $('colListo').classList.toggle('no', em.mal); $('colGirar').classList.toggle('no', !!em.m.muro);
    if (!colAbierta) { c.hidden = false; abrirCon(c); PX.fondo($('colNombre'), {r: 6, relleno: PX.C.crema, borde: PX.C.tinta, luz: PX.C.luz, labio: PX.C.labio, alzado: 2}); }
  } else c.hidden = true;
  colAbierta = !!em;
  pintarMochila();
}
function montarDeco() {
  if (decorar) return;
  decorar = montarDecorar({
    esc, casa: () => casa, enviar: (m) => net.send(m), alCambiar: barraColocar,
    gente: () => P().todas().filter((o) => !o.sentado).map((o) => [o.ux, o.uy]),
  });
  mochila = montarMochila($('mochila'), {
    disenoDe: (tpl, k) => (k === 'pared' ? paredDe(tpl) : pisoDe(tpl)),
    alTomar: (tpl, uid) => { visto(uid); decorar.tomar(tpl, uid); },
    alPintar: (uid) => { visto(uid); net.send({t: 'pintar', uid}); },
    alDespintar: (k) => net.send({t: 'despintar', k}),
  });
}
function modoDecorar(si) {
  if (si === decorando || !esc || !casa) return;
  montarDeco();
  if (!si && decorar.activo()) decorar.cancelar();
  decorando = si; arrastre = null; joy = null; teclas.clear(); pj.camino = []; pj.alFin = null;
  if (si) charla(false);
  document.body.classList.toggle('decorando', si);
  const b = $('decorarBtn'); PX.rotular(b, si ? 'Volver' : 'Decorar', si ? 'cerrar' : 'mochila', si ? 'cielo' : 'oro'); b.setAttribute('aria-expanded', String(si));
  $('mochila').hidden = !si; if (si) abrirCon($('mochila'));
  if (si && cajaNueva) { cajaNueva = false; mochila.verCaja(); }
  esc.vista(si); P().ocultar(si); barraColocar();
  window.SONIDO?.[si ? 'abre' : 'cierra']?.();
}
// Al girar el celular la escena se rehace a la medida nueva (Safari avisa antes de tener el tamaño, por eso se repite).
const reajustar = () => { esc?.redimensionar(); if (decorando) esc.vista(true); };
for (const ev of ['resize', 'orientationchange']) addEventListener(ev, () => { reajustar(); for (const ms of [150, 400, 900]) setTimeout(reajustar, ms); });
function listoBoton() { if (decorar?.activo() && !decorar.listo()) tiembla($('colListo')); }
function decoAbajo(e) {
  if (arrastre || !decorar) return;
  if (decorar.activo()) decorar.llevarAPunto(e.clientX, e.clientY);
  else { const uid = esc.muebleEn(e.clientX, e.clientY); if (!uid || !decorar.levantar(uid)) return; }
  arrastre = {id: e.pointerId};
  try { lienzo.setPointerCapture(e.pointerId); } catch {}
}
function decoMueve(e) { if (decorar.activo()) decorar.llevarAPunto(e.clientX, e.clientY); }
const FLECHAS = {arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0], arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1]};
function teclaDecorar(e, k) {
  if (!decorar?.activo()) { if (k === 'escape') modoDecorar(false); return; }
  if (FLECHAS[k]) { e.preventDefault(); decorar.mover(...FLECHAS[k]); }
  else if (k === 'r' && !e.repeat) decorar.girar();
  else if ((k === 'enter' || k === ' ') && !e.repeat) { e.preventDefault(); listoBoton(); }
  else if (k === 'escape') decorar.cancelar();
  else if (k === 'backspace' || k === 'delete') { e.preventDefault(); decorar.guardar(); }
}
$('decorarBtn').addEventListener('click', () => modoDecorar(!decorando));
$('colGirar').addEventListener('click', () => { if (decorar?.enMano()?.m.muro) tiembla($('colGirar')); else decorar?.girar(); });
$('colListo').addEventListener('click', listoBoton);
$('colGuardar').addEventListener('click', () => decorar?.guardar());
$('colCancelar').addEventListener('click', () => decorar?.cancelar());
function alMe(m) {
  tienda.alMe(m);
  libro = m.bag || [];
  if (cajaAntes !== null && enCaja() > cajaAntes) { cajaNueva = true; salta($('decorarBtn')); }
  if (!planos.esperando()) cajaAntes = null;
  const hay = new Set(libro.map((it) => it.uid));
  let cambio = false; for (const u of [...nuevos]) if (!hay.has(u)) { nuevos.delete(u); cambio = true; }
  if (cambio) guardarNuevos();
  pintarMochila();
}

// ── la tienda del día, la lista de casas, los corazones y los letreros ──
let gente = new Map(), mia = false, abiertaCasa = true;               // id -> nombre de los que están en la pieza
const salta = (el, clase = 'salta') => { el.classList.remove(clase); void el.offsetWidth; el.classList.add(clase); };
const tienda = montarTienda($('tienda'), {
  pedir: () => net.send({t: 'tienda'}), comprar: (tpl) => net.send({t: 'comprar', tpl}),
  alComprar: (it) => { nuevos.add(it.uid); guardarNuevos(); salta($('decorarBtn')); pintarMochila(); },
  alCerrar: () => { $('tiendaBtn').setAttribute('aria-expanded', 'false'); $('tiendaBtn').__dibujar?.(); },
});
const casasP = montarCasas($('casas'), {
  pedir: () => net.send({t: 'casas'}), ir: (id) => net.send({t: 'casa', id}),
  abrir: (si) => net.send({t: 'abrir', abierta: si}), echar: (id) => net.send({t: 'echar', id}),
  mudar: () => { if (decorando) modoDecorar(false); planos.abrir({casa}); },
  alCerrar: () => $('casasBtn').setAttribute('aria-expanded', 'false'),
});
const planos = montarPlanos($('planos'), {mudar: (plano) => { cajaAntes = enCaja(); net.send({t: 'mudar', plano}); }});
const visitas = () => [...gente].filter(([id]) => id !== yo).map(([id, name]) => ({id, name}));
const refrescarCasas = () => casasP.estado({id: casaId, mia, abierta: abiertaCasa, visitas: visitas()});
function panel(cual, si) {                                            // la tienda y las casas no se abren juntas
  if (si) { charla(false); if (cual === tienda) casasP.abrir(false); else tienda.abrir(false); }
  cual.abrir(si);
  $(cual === tienda ? 'tiendaBtn' : 'casasBtn').setAttribute('aria-expanded', String(cual.abierta()));
}
$('tiendaBtn').addEventListener('click', () => panel(tienda, !tienda.abierta()));
$('casasBtn').addEventListener('click', () => { refrescarCasas(); panel(casasP, !casasP.abierta()); });
addEventListener('pointerdown', (e) => {                                // tocar fuera cierra la tienda o las casas
  for (const [c, b] of [[tienda, 'tiendaBtn'], [casasP, 'casasBtn']]) if (c.abierta() && !$(c === tienda ? 'tienda' : 'casas').contains(e.target) && !$(b).contains(e.target)) panel(c, false);
}, true);
// un corazón por casa al día (el servidor lleva la cuenta; aquí solo se recuerda para apagar el botón)
const HOY = new Date().toDateString(), CORAZON = 'mj-casa-corazones';
const dados = (() => { try { const d = JSON.parse(localStorage.getItem(CORAZON) || '{}'); return new Set(d.dia === HOY ? d.ids : []); } catch { return new Set(); } })();
const pintarCorazon = () => { const b = $('corazonBtn'), ya = dados.has(casaId); b.classList.toggle('no', ya); b.setAttribute('aria-disabled', String(ya)); };
$('corazonBtn').addEventListener('click', () => {
  if (dados.has(casaId)) { salta($('corazonBtn'), 'tiembla'); window.SONIDO?.no?.(); return; }
  net.send({t: 'corazon'}); dados.add(casaId); try { localStorage.setItem(CORAZON, JSON.stringify({dia: HOY, ids: [...dados]})); } catch {}
  pintarCorazon(); salta($('corazonBtn'));
});
function corazonesDe(id) {                                            // corazones que suben desde quien los dio
  const o = P().de(id); if (!o) return;
  const w = aMundo(o.ux / 16 - 0.5, o.uy / 16 - 0.5);
  for (let k = 0; k < 3; k++) setTimeout(() => vivas.corazon(w.x + (k - 1) * 0.12, w.z, o.piso + 1.25 + k * 0.05), k * 140);
}
let tLetrero = 0;
function letrero(txt) {
  const l = $('letrero'); l.textContent = txt; l.hidden = false; l.style.animation = 'none'; void l.offsetWidth; l.style.animation = '';
  PX.fondo(l, {r: 6, relleno: PX.C.crema, borde: PX.C.tinta, luz: PX.C.luz, labio: PX.C.labio, alzado: 2});
  clearTimeout(tLetrero); tLetrero = setTimeout(() => { l.hidden = true; }, 3200);
}
const AL_TIRO = new Set(['me', 'tienda', 'comprado', 'casas', 'full', 'aviso']);   // no esperan a que se arme la pieza
function alTiro(m) {
  if (m.t === 'me') alMe(m);
  else if (m.t === 'tienda') tienda.alTienda(m);
  else if (m.t === 'comprado') tienda.alComprado(m.it);
  else if (m.t === 'casas') casasP.alCasas(m.list);
  else if (m.t === 'full') { if (tienda.abierta()) tienda.alNo('full'); else window.SONIDO?.no?.(); }
  else if (m.t === 'aviso') { if (m.k === 'falta' || m.k === 'agotado') tienda.alNo(m.k); else if (m.txt) letrero(m.txt); }
}

// ── cada cuadro: moverte, mandar los pasos, las cosas vivas, el botón ──
let tRonroneo = 0.6;
function alCuadro(dt, ahora) {
  if (!casa || yo === null || !P().de(yo)) return;
  let dx = 0, dy = 0, mag = 1;
  if (!escribiendo() && !decorando && !conTito) {
    if (teclas.has('arrowleft') || teclas.has('a')) dx -= 1; if (teclas.has('arrowright') || teclas.has('d')) dx += 1;
    if (teclas.has('arrowup') || teclas.has('w')) dy -= 1; if (teclas.has('arrowdown') || teclas.has('s')) dy += 1;
    if (!dx && !dy) { const [jx, jy, m] = joyVec(); if (m > 0) { dx = jx; dy = jy; mag = m; } }
  }
  if (dx || dy) {
    pararse(); pj.camino = []; pj.alFin = null;
    const l = Math.hypot(dx, dy), sx = dx / l * VEL * mag * dt, sy = dy / l * VEL * mag * dt;
    if (pisable(pj.x + sx, pj.y)) pj.x += sx; else if (sx) acomodarse(sx, 0);
    if (pisable(pj.x, pj.y + sy)) pj.y += sy; else if (sy) acomodarse(0, sy);
    verme();
  } else if (pj.camino.length) {
    const [hx, hy] = pj.camino[0], ex = hx - pj.x, ey = hy - pj.y, d = Math.hypot(ex, ey), s = VEL * dt;
    if (d <= s) { pj.x = hx; pj.y = hy; pj.camino.shift(); if (!pj.camino.length) { const f = pj.alFin; pj.alFin = null; enviar(ahora, true); f?.(); } }
    else { pj.x += ex / d * s; pj.y += ey / d * s; }
    verme();
  }
  enviar(ahora);
  vivas.cuadro(dt, esc.muebles);
  decorar?.cuadro(dt);
  if (pj.sentado && mueble(pj.sentado.uid)?.tpl === 'sofa_gato') { tRonroneo -= dt; if (tRonroneo <= 0) { tRonroneo = 2.1; ronronear(pj.sentado.uid); } }   // ronronea mientras estés encima
  else tRonroneo = 0.6;
  actualizarBoton(); dibujarJoy();
  if (tito) { tito.cuadro(dt, ahora, {habla: dialogo.escribiendo()}); dialogo.cuadro(dt); avisoTito(dt); }
}

// ── la bienvenida del Maestro Tito (solo la primera vez en tu casa: el servidor lo recuerda) ──
// Entras un paso, Tito espera a tu lado con un "!" hasta que tocas la pantalla (antes el navegador no deja sonar),
// conversa en el globo, se va por la puerta y recién entonces se le avisa al servidor.
const dialogo = crearCharla();
let tito = null, conTito = false, fase = null, tFase = 0, tocado = false;
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => { tocado = true; }, {capture: true, passive: true});
const lienzoAviso = $('titoAviso'), ga = lienzoAviso.getContext('2d');
const EXCLAMA = (() => { const c = document.createElement('canvas'); c.width = 10; c.height = 12; PX.icono(c.getContext('2d'), 'exclama', 0, 0); return c; })();
function avisoTito(dt) {
  const k = devicePixelRatio, W = Math.round(innerWidth * k), H = Math.round(innerHeight * k);
  if (lienzoAviso.width !== W || lienzoAviso.height !== H) { lienzoAviso.width = W; lienzoAviso.height = H; }
  ga.clearRect(0, 0, W, H);
  if (fase !== 'mira' || !tito) return;
  tFase += dt;
  if (tFase > 0.5 && tocado) { empezarCharla(); return; }
  const p0 = esc.aPantalla(tito.cabeza()), p1 = esc.aPantalla(tito.cabeza().setX(tito.pos.x + 0.88));
  const u = Math.max(1, Math.round((p1.x - p0.x) / 24)) * k, t = tFase;
  const s = t < 0.1 ? t / 0.1 * 1.3 : t < 0.18 ? 1.3 - (t - 0.1) / 0.08 * 0.3 : 1, bota = t > 1 ? (Math.floor(t / 0.35) % 2) * u : 0;
  const w = Math.round(10 * u * s), h = Math.round(12 * u * s);
  ga.imageSmoothingEnabled = false; ga.drawImage(EXCLAMA, Math.round(p0.x * k - w / 2), Math.round(p0.y * k - h - u - bota), w, h);
}
async function bienvenida(nombre) {
  if (conTito) return;                                             // un segundo hello mientras carga Tito no la repite
  conTito = true; document.body.classList.add('conTito');
  if (decorando) modoDecorar(false); charla(false); panel(tienda, false); panel(casasP, false);
  const [i, j] = casillaDe(pj.x, pj.y), adentro = isFree(grilla, i, j - 1) ? [i, j - 1] : [i, j];
  const celda = lugarTito(casa, adentro) || [Math.min(casa.w - 1, i + 1), adentro[1]];
  tito = await crearTito(esc.scene, {aMundo, estira: () => P().estira(), celda});
  tito.mirar(celda[0] > adentro[0]);
  irPor([[i, j], adentro], () => {
    const o = P().de(yo); if (o) o.voltea = celda[0] < adentro[0];
    fase = 'mira'; tFase = 0; tito.saltito(); SONIDO.asoma();
  });
  async function despedida() {
    fase = 'sale'; esc.alzar(0);
    const [di, dj] = casa.door.reduce((a, d) => (Math.abs(d[0] - celda[0]) < Math.abs(a[0] - celda[0]) ? d : a));
    await tito.salir([[di, celda[1]], [di, dj], [di, casa.h + 0.7]]);
    tito = null; fase = null; conTito = false; document.body.classList.remove('conTito'); avisoTito(0);
    net.send({t: 'bienvenida'});
  }
  empezarCharla = () => {
    fase = 'charla'; esc.alzar(0.42);
    dialogo.hablar(guionBienvenida(nombre), {
      quien: 'Maestro Tito', tono: PX.C.oro, voz: VOZ_TITO,
      gesto: (g) => tito?.gesto(g),
      apuntar: () => esc.aPantalla(tito.cabeza()).x,
    }).then(despedida);
  };
}
let empezarCharla = () => {};

// ── lo que llega del servidor ──
async function hello(m) {
  yo = m.you;
  const eligio = planos.esperando();
  if (m.mia && m.casa.elegir) { planos.abrir({casa: m.casa, primera: true}); if (!esc) return; }   // casa nueva: primero se elige el plano
  if (eligio && !esc) planos.cerrar();
  const cambia = esc && esc.plano() !== (m.casa.plano || 'cuadrada');
  if (cambia) { $('carga').classList.remove('listo'); await new Promise((r) => setTimeout(r, 380)); }   // otra forma: se tapa mientras se arma
  casa = {plano: m.casa.plano, w: m.casa.w, h: m.casa.h, door: m.casa.door, muebles: [...m.casa.muebles]}; rehacer();
  if (decorando && (!m.mia || decorar?.activo())) modoDecorar(false);
  mia = !!m.mia; abiertaCasa = m.casa.abierta !== false; $('corazonBtn').hidden = mia;
  gente = new Map(m.players.map((p) => [p.id, p.name]));
  $('decorarBtn').hidden = !m.mia; estiloCasa = {pared: m.casa.pared || null, piso: m.casa.piso || null};
  if (!esc) {
    barra(0.3);
    esc = await montarEscena(lienzo, m.casa, {noche, alCuadro, icono: (e) => (GESTOS.includes(e) || e === 'sentarse' ? iconCanvas(e, 1) : null)});
    vivas = crearVivas(esc.scene);
    barra(0.8);
  } else {
    for (const uid of [...esc.muebles.keys()]) esc.quitar(uid);
    esc.forma(m.casa.plano, m.casa);
    for (const x of m.casa.muebles) if (!x.sobre) esc.poner(x);
    for (const x of m.casa.muebles) if (x.sobre) esc.poner(x);
  }
  for (const p of P().todas()) P().quitar(p.id);
  await Promise.all(m.players.map((p) => P().agregar(p)));
  for (const p of m.players) P().mover(p.id, p.x, p.y, {ya: true, sentado: p.sit, base: p.sit ? altoAsiento(p.x, p.y) : 0});
  const mio = m.players.find((p) => p.id === yo);
  Object.assign(pj, {x: mio?.x ?? 0, y: mio?.y ?? 0, sentado: mio?.sit ? asientoBajo(mio.x, mio.y) : null, volver: null, camino: [], alFin: null});
  pj.enviado = Math.round(pj.x) + ',' + Math.round(pj.y);
  esc.seguir(yo);
  if (casaId === null) { await esc.arrancar(); barra(1); $('carga').classList.add('listo'); }
  casaId = m.casa.id; pintarCorazon(); refrescarCasas();
  if (cambia) $('carga').classList.add('listo');
  if (eligio && cajaNueva) salta($('decorarBtn'));
  if (!m.casa.elegir) { if (!m.mia || eligio) planos.cerrar(); else if (planos.abierto()) planos.abrir({casa}); }
  const forzar = q.get('tito');
  if (m.mia && !m.casa.elegir && !tito && forzar !== '0' && (forzar === '1' || m.casa.bienvenida === false)) {
    const n = (mio?.name || '').trim().split(/\s+/)[0];
    bienvenida(n && n !== 'Tú' ? n : '');
  }
}
function aplicar(m) {
  switch (m.t) {
    case 'join': gente.set(m.p.id, m.p.name); refrescarCasas(); P().agregar(m.p).then(() => P().mover(m.p.id, m.p.x, m.p.y, {ya: true, sentado: m.p.sit, base: m.p.sit ? altoAsiento(m.p.x, m.p.y) : 0})); break;
    case 'leave': gente.delete(m.id); refrescarCasas(); P().quitar(m.id); break;
    case 'abierta': abiertaCasa = !!m.abierta; refrescarCasas(); break;
    case 'corazones': corazonesDe(m.de); window.SONIDO?.corazon?.(); break;
    case 'move':
      if (m.id !== yo) P().mover(m.id, m.x, m.y);
      else if (Math.hypot(m.x - pj.x, m.y - pj.y) > 40) { pj.x = m.x; pj.y = m.y; pj.camino = []; verme(); }   // el servidor te puso en otro lado
      break;
    case 'sit':
      if (m.id === yo) { pj.x = m.x; pj.y = m.y; pj.sentado = asientoBajo(m.x, m.y); pj.camino = []; pj.enviado = m.x + ',' + m.y; verme(); }
      else P().mover(m.id, m.x, m.y, {sentado: true, base: altoAsiento(m.x, m.y)});
      break;
    case 'say': P().decir(m.id, m.text); break;
    case 'emote': P().gesto(m.id, m.e); break;
    case 'mueble': casa.muebles = [...casa.muebles.filter((x) => x.uid !== m.m.uid), m.m]; rehacer(); if (!decorar?.alMueble(m.m)) esc.poner(m.m); pintarMochila(); break;
    case 'quitado': decorar?.alQuitado(m.uids || []); casa.muebles = casa.muebles.filter((x) => !(m.uids || []).includes(x.uid)); rehacer(); for (const uid of m.uids || []) esc.quitar(uid); break;
    case 'cuarto': estiloCasa = {pared: m.pared || null, piso: m.piso || null}; esc.estilo(m, {animar: true}); pintarMochila(); break;
    case 'luz': { const x = mueble(m.uid); if (x) x.on = m.on; esc.prender(m.uid, m.on); break; }
  }
}
let ocupado = 0;                                                    // armando una casa: lo que llegue espera su turno
async function onMsg(m) {
  if (AL_TIRO.has(m.t)) { alTiro(m); return; }
  if (m.t === 'hello') {
    if (!m.casa) { location.href = './plaza.html?entrar'; return; }   // la plaza no se dibuja aquí
    armando = (armando || Promise.resolve()).then(() => hello(m)).catch((e) => { console.error(e); estado('No se pudo armar la pieza.'); });
    ocupado++; try { await armando; } finally { ocupado--; }
    while (!ocupado && esc && casaId && cola.length) aplicar(cola.shift());
    return;
  }
  if (!esc || !casaId || ocupado) { cola.push(m); return; }
  aplicar(m);
}
const ESTADOS = {mal: 'Se cortó la conexión. Volviendo a entrar…', otra: 'Abriste la casa en otro lugar.', fuera: 'Quedaste fuera de la plaza por ahora.'};
const net = conectar({demo: DEMO, casa: q.get('casa') || 'mia', nombre: 'Tú', look, onMsg, onEstado: (e) => estado(ESTADOS[e] || '')});
window.__casa = {tito: () => ({fase, tito: !!tito, dialogo: dialogo.estado()}), net, esc: () => esc, pj, vivas: () => vivas, tocar, accion, planos, modo: modoAccion, decorar: () => decorar, modoDecorar, libro: () => libro, nuevos, casa: () => casa};
