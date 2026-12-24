// El taller de Remache en las Tierras (oeste de Las Afueras): el piso, sus cosas, el cable, la guirnalda de luces,
// el robot y su impresora animados, las hojas del plano tiradas por el mapa y la conversación con él.
// La conversación va en una ventana de cristal abajo, letra por letra y con un pitido por letra, con su cara a la
// izquierda y las respuestas con un corazón que marca la elegida. Arte: art/armero/ (empacar.py).
import {PISO, REMACHE, IMPRESORA, CABLE, GUIRNALDA, HOJAS, ENTREGA, RECETAS_REMACHE, DICE, falta} from './plaza-remache.mjs';
import {TEMPLATES} from './plaza-catalog.mjs';
import {CR, pinta, ventana, fila, boton, borde, separador, romboLleno, luzQ, letra} from './plaza-cristal.mjs';

let dep = null; // {S, send, sonar, toast, alCambiar, drawFrame}
const A = {img: null, fr: null};
export const est = {e: null, h: [], tiene: {}, coins: 0, imprimeHasta: 0, pedido: false};
const cargar = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
export function init(d) {
  dep = d;
  cargar('./plaza/remache.png?v=1').then((i) => { A.img = i; });
  fetch('./plaza/remache.json?v=1').then((r) => r.json()).then((j) => { A.fr = j.frames; }).catch(() => {});
}
// el estado del trato se pide una vez al llegar a las Tierras (para saber qué hojas dibujar)
export function pedirEstado() { if (!est.pedido && dep?.S.logged) { est.pedido = true; dep.send({t: 'remache', a: 'estado'}); } }

function sp(ctx, n, x, y, flip = false) {
  const f = A.fr?.[n]; if (!A.img || !f) return false;
  if (flip) { ctx.save(); ctx.translate(Math.round(x) + f[2], Math.round(y)); ctx.scale(-1, 1); ctx.drawImage(A.img, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); ctx.restore(); }
  else ctx.drawImage(A.img, f[0], f[1], f[2], f[3], Math.round(x), Math.round(y), f[2], f[3]);
  return true;
}
const pie = (ctx, n, x, y, flip) => { const f = A.fr?.[n]; if (f) sp(ctx, n, x - f[2] / 2, y - f[3], flip); };

// ---------- en el suelo: el piso, el cable y las hojas ----------
export function suelo(ctx, t, taller = true) {
  if (!A.img) return;
  if (taller) sp(ctx, 'piso', PISO.x, PISO.y);
  // el cable de Remache, del poste a su espalda; un brillo corre por él cuando la impresora trabaja
  const corre = t < est.imprimeHasta ? (t / 40) % 60 : -1;
  let n = 0;
  if (taller) for (let i = 0; i < CABLE.length - 1; i++) {
    const [ax, ay] = CABLE[i], [bx, by] = CABLE[i + 1], m = Math.ceil(Math.hypot(bx - ax, by - ay));
    for (let s = 0; s <= m; s++, n++) {
      const x = Math.round(ax + (bx - ax) * s / m), y = Math.round(ay + (by - ay) * s / m);
      ctx.fillStyle = '#12141c'; ctx.fillRect(x, y, 1, 2); ctx.fillStyle = Math.abs(n - corre) < 2 ? '#7af2ea' : '#3c4460'; ctx.fillRect(x, y, 1, 1);
    }
  }
  if (est.e === 'trato') for (const h of HOJAS) if (!est.h.includes(h.id)) { // las hojas que faltan: aletean con el viento
    const k = Math.floor(t / 260 + h.x) % 4, f = k === 3 ? 1 : k;
    ctx.fillStyle = 'rgba(255,255,255,.18)'; const r = 6 + Math.sin(t / 300) * 1.5; ctx.fillRect(Math.round(h.x - r), Math.round(h.y - 1), Math.round(r * 2), 2);
    sp(ctx, 'hoja_' + f, h.x - 7, h.y - 12 - (f ? 1 : 0));
  }
}

// ---------- los adornos del taller (se dibujan con su profundidad, desde drawObject0) ----------
export function dibujar(ctx, o, t) {
  if (!o.k.startsWith('rm')) return false;
  if (!A.img) return true;
  const imprime = t < est.imprimeHasta;
  switch (o.k) {
    case 'rmMesa': pie(ctx, 'mesa', o.x, o.y); break;
    case 'rmImpresora': { // trabaja siempre despacio; imprimiendo va rápido y la luz del láser se ve en el suelo
      const f = imprime ? Math.floor(t / 90) % 4 : Math.floor(t / 420) % 4;
      pie(ctx, 'impresora_' + f, o.x, o.y);
      if (imprime) { ctx.fillStyle = `rgba(122,242,234,${0.18 + 0.1 * Math.sin(t / 60)})`; ctx.fillRect(o.x - 14, o.y - 1, 28, 3); }
      break;
    }
    case 'rmRobot': { // quieto mira al camino; imprimiendo, mira la impresora y trabaja
      const col = imprime ? 2 + Math.floor(t / 160) % 2 : Math.floor(t / 520) % 2;
      const mira = imprime || Math.floor(t / 5200) % 3 === 2; // de vez en cuando mira su impresora
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(o.x - 6, o.y - 1, 12, 2);
      pie(ctx, 'robot_' + col, o.x, o.y, mira);
      if (habla.abierto && Math.floor(t / 300) % 2) { ctx.fillStyle = '#ffe08a'; ctx.fillRect(o.x - 1, o.y - 27, 2, 2); } // la antena prende mientras habla
      break;
    }
    case 'rmPoste': pie(ctx, Math.floor(t / (imprime ? 120 : 600)) % 2 ? 'poste-carga' : 'poste-carga-b', o.x, o.y); break;
    case 'rmFarolito': pie(ctx, 'farolito', o.x, o.y); break;
    case 'rmCajas': pie(ctx, 'cajas', o.x, o.y); break;
    case 'rmCajaMin': pie(ctx, 'caja-minerales', o.x, o.y); break;
    case 'rmBarril': pie(ctx, 'barril', o.x, o.y); break;
    case 'rmChatarra': pie(ctx, 'chatarra', o.x, o.y); break;
    case 'rmTanques': pie(ctx, 'tanques', o.x, o.y); break;
    case 'rmPiedra': dep.drawFrame?.(ctx, 'rocaChica', o.x - 11.5, o.y - 23); break; // la piedra del atlas; la marca amarilla va en luces()
  }
  return true;
}
// encima de todo: la guirnalda de un farol al otro y la marca amarilla en la piedra donde llega su cable
export function luces(ctx, t) {
  ctx.fillStyle = '#ecb440'; ctx.fillRect(1453, 2292, 5, 1);
  const [a, b] = GUIRNALDA, n = b[0] - a[0];
  for (let s = 0; s <= n; s++) {
    const x = a[0] + s, y = a[1] + Math.round(s / n * (b[1] - a[1]) + Math.sin(s / n * Math.PI) * 10);
    ctx.fillStyle = '#2a1e18'; ctx.fillRect(x, y, 1, 1);
    if (s % 12 === 6) {
      const on = (Math.floor(t / 400) + s) % 3 !== 0;
      ctx.fillStyle = on ? '#ffe08a' : '#b8942c'; ctx.fillRect(x - 1, y + 1, 2, 2);
      if (on) { ctx.fillStyle = 'rgba(255,220,140,.22)'; ctx.fillRect(x - 2, y, 4, 4); }
    }
  }
}
// lo que se puede tocar: Remache y las hojas que faltan
export function lugares() {
  const l = [{kind: 'remache', x: REMACHE.x, y: REMACHE.y + 12, label: 'Hablar', icon: 'chat', rect: [REMACHE.x - 12, REMACHE.y - 26, 24, 28]}];
  if (est.e === 'trato') for (const h of HOJAS) if (!est.h.includes(h.id)) l.push({kind: 'hojaRm', id: h.id, x: h.x, y: h.y + 2, label: 'Recoger', icon: 'letrero', rect: [h.x - 9, h.y - 14, 18, 16]});
  return l;
}

// ---------- la conversación ----------
// pasos: [{txt, cara: true|false}] y al final, opcional, respuestas [{txt, fn}] o el menú de impresión
const habla = {abierto: false, pasos: [], i: 0, letras: 0, t0: 0, ops: null, sel: 0, menu: null};
let cv = null, g = null, U = 3, raf = 0; // U: píxeles de pantalla por punto de la interfaz
const rot = {conocer: 0, buscando: 0, despues: 0};
const siguiente = (k) => { const l = DICE[k], s = l[rot[k] % l.length]; rot[k]++; return s; };
const NOMBRE = {calamina: 'calamina', cobre: 'cobre', cristal: 'cristal callado', sanguina: 'sanguina', vidrio_grieta: 'vidrio de grieta', mineral: 'hierro', plata: 'plata'};
const listaMat = (pide) => Object.entries(pide).map(([k, n]) => `${n} ${NOMBRE[k] || k}`).join(', ');
// Lo que llevas AHORA (la mochila y los cristales que llegan con cada 'me'): así el pedido se entera de lo que picaste recién.
function vivo() { const S = dep?.S || {}, n = {...est.tiene}; if (S.bag) { for (const k of Object.keys(n)) n[k] = 0; for (const it of S.bag) if (it.lugar === 'mochila') n[it.tpl] = (n[it.tpl] || 0) + (it.n || 1); } n.cristal = S.cristales ?? n.cristal ?? 0; return n; }
function material() { const f = falta(ENTREGA, vivo()); return f ? 'faltan ' + f : 'completo'; }

export function hablar() { dep.send({t: 'remache', a: 'hablar'}); }
export function recoger(id) { dep.send({t: 'remache', a: 'hoja', id}); }
export const abierto = () => habla.abierto;

function conversar(pasos, ops = null, menu = null) {
  Object.assign(habla, {pasos, i: 0, letras: 0, t0: performance.now(), ops, sel: 0, menu, abierto: true});
  abrirLienzo();
}
// lo que dice al hablarle, según en qué va el trato
function charla() {
  const yo = (txt) => ({txt, cara: true});
  if (est.e === 'nada') {
    conversar(DICE.conocer.map(yo), [
      {txt: 'Trato hecho', fn: () => dep.send({t: 'remache', a: 'aceptar'})},
      {txt: 'Ahora no', fn: () => conversar([yo('Entendido. Voy a estar aquí. El cable no me deja otra opción.')])},
    ]);
  } else if (est.e === 'trato') {
    const listo = est.h.length >= HOJAS.length && !falta(ENTREGA, vivo());
    const l = siguiente('buscando').replace('{h}', est.h.length).replace('{m}', material());
    conversar([yo(l)], listo ? [{txt: 'Entregar todo', fn: () => dep.send({t: 'remache', a: 'entregar'})}, {txt: 'Todavía no', fn: null}] : null);
  } else {
    conversar([yo(siguiente('despues'))], [{txt: 'Imprimir un arma', fn: () => menuImprimir()}, {txt: 'Nada, gracias', fn: null}]);
  }
}
function menuImprimir() {
  conversar([{txt: '¿Cuál? Elige rápido. O lento. Yo no tengo apuro.', cara: true}], null, RECETAS_REMACHE.map((r) => ({r, nombre: TEMPLATES[r.tpl]?.name || r.tpl, falta: falta(r.pide, vivo()) || (est.coins < r.monedas ? `${r.monedas - est.coins} monedas` : '')})));
}

export function mensaje(m) {
  Object.assign(est, {e: m.e, h: m.h || [], tiene: m.tiene || {}, coins: m.coins ?? est.coins, pedido: true});
  dep.alCambiar?.();
  const yo = (txt) => ({txt, cara: true}), ahora = performance.now();
  if (m.a === 'hablar') charla();
  else if (m.a === 'aceptado') conversar([yo('Bien. El viento sopla hacia el norte. Las hojas, no siempre.'), yo('Cuando las tengas, vuelve. Yo voy a estar exactamente aquí.')]);
  else if (m.a === 'hoja') {
    const h = HOJAS.find((o) => o.id === m.id); dep.sonar('secreto', {vol: 0.25, rate: 1.4});
    conversar([{txt: h ? h.txt : DICE.hoja, cara: false}, ...(m.h.length >= HOJAS.length ? [{txt: 'Ya están las tres. Remache va a fingir que no estaba preocupado.', cara: false}] : [])]);
  } else if (m.a === 'falta') conversar([yo((m.tpl ? DICE.sinMaterial : DICE.falta).replace('{f}', m.f))]);
  else if (m.a === 'entregado') { est.imprimeHasta = ahora + 5200; dep.sonar('brillo', {vol: 0.35, rate: 0.8}); conversar(DICE.entrega.map(yo)); dep.toast?.(`Recibiste: ${TEMPLATES[m.it?.tpl]?.name || 'Prototipo R-1'}`, true); }
  else if (m.a === 'impreso') { est.imprimeHasta = ahora + 4200; const n = TEMPLATES[m.it?.tpl]?.name || 'el arma'; conversar([yo(DICE.imprime.replace('{n}', n))]); dep.toast?.(`Recibiste: ${n}`, true); }
}

// ---------- el lienzo de la conversación ----------
function abrirLienzo() {
  if (!cv) {
    cv = document.createElement('canvas'); cv.className = 'remache-ui';
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:61;touch-action:none;-webkit-user-select:none;user-select:none';
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); tocar(e.clientX, e.clientY); });
    addEventListener('keydown', (e) => {
      if (!habla.abierto) return; const k = e.key; e.stopPropagation();
      if (k === 'ArrowUp' || k === 'ArrowLeft') { e.preventDefault(); mover(-1); } else if (k === 'ArrowDown' || k === 'ArrowRight') { e.preventDefault(); mover(1); }
      else if (k === ' ' || k === 'Enter' || k === 'z' || k === 'Z') { e.preventDefault(); if (!e.repeat) avanzar(); } else if (k === 'Escape' || k === 'x' || k === 'X') { e.preventDefault(); cerrar(); }
    }, true);
    addEventListener('resize', () => { if (habla.abierto) medir(); });
    g = cv.getContext('2d');
  }
  if (!cv.isConnected) document.body.append(cv);
  medir(); cancelAnimationFrame(raf); raf = requestAnimationFrame(cuadro);
}
function medir() {
  const d = Math.min(3, window.devicePixelRatio || 1); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d);
  U = Math.max(2, Math.round(Math.min(cv.height / 245, cv.width / 430)));
}
export function cerrar() { habla.abierto = false; cancelAnimationFrame(raf); cv?.remove(); }
const paso = () => habla.pasos[habla.i];
const completo = () => habla.letras >= (paso()?.txt.length || 0);
const ultimo = () => habla.i >= habla.pasos.length - 1;
const opciones = () => (ultimo() && completo() ? habla.menu ? [...habla.menu.map((o) => ({txt: o.nombre, sub: o.falta ? 'Te falta: ' + o.falta : listaMat(o.r.pide) + ` y ${o.r.monedas} monedas`, mal: !!o.falta, fn: () => dep.send({t: 'remache', a: 'imprimir', tpl: o.r.tpl})})), {txt: 'Volver', fn: null}] : habla.ops : null);
function mover(d) { const o = opciones(); if (!o) return; habla.sel = (habla.sel + d + o.length) % o.length; dep.sonar('click', {vol: 0.15, rate: 1.8}); }
function elegir(i) { const o = opciones()?.[i]; if (!o) return; dep.sonar('click', {vol: 0.25, rate: 1.3}); cerrar(); o.fn?.(); }
function avanzar() {
  if (!completo()) { habla.letras = paso().txt.length; return; }
  const o = opciones(); if (o) { elegir(habla.sel); return; }
  if (ultimo()) { cerrar(); return; }
  habla.i++; habla.letras = 0; habla.t0 = performance.now();
}
let zonas = []; // rectángulos de las respuestas, para tocarlas
function tocar(x, y) {
  const d = Math.min(3, window.devicePixelRatio || 1), X = x * d, Y = y * d;
  const z = zonas.find((r) => X >= r[0] && X <= r[0] + r[2] && Y >= r[1] && Y <= r[1] + r[3]);
  if (z && completo()) { if (habla.sel === z[4]) elegir(z[4]); else { habla.sel = z[4]; dep.sonar('click', {vol: 0.15, rate: 1.8}); } return; }
  avanzar();
}
// corta el texto en líneas que caben en `ancho` (px de pantalla)
function lineas(txt, ancho) {
  const out = []; let l = '';
  for (const w of txt.split(' ')) { const p = l ? l + ' ' + w : w; if (g.measureText(p).width > ancho && l) { out.push(l); l = w; } else l = p; }
  if (l) out.push(l); return out;
}
// el corazón de Undertale, de 7x6 en bloques de U
const CORAZON = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
function corazon(x, y) { g.fillStyle = '#ff2a3a'; CORAZON.forEach((f, j) => { for (let i = 0; i < 7; i++) if (f[i] === '#') g.fillRect(x + i * U, y + j * U, U, U); }); }
// una ventana de cristal en el lienzo (x, y en píxeles; w, h en puntos), con la luz que entra por arriba
function caja(x, y, w, h) {
  pinta(g, ventana(w, h, {fondo: 'rgba(15,17,33,.92)'}), x, y, U);
  pinta(g, [[6, 4, w - 12, 6, 'rgba(122,132,186,.14)'], [6, 10, w - 12, 7, 'rgba(122,132,186,.07)']], x, y, U);
}
let ultimoPip = 0;
function cuadro(now) {
  if (!habla.abierto) return;
  raf = requestAnimationFrame(cuadro);
  const W = cv.width, H = cv.height, p = paso(); if (!p) return;
  // letras: 28 por segundo; un pitido cada dos letras (la voz de Remache: pitidos que suben y bajan)
  if (!completo()) {
    const antes = habla.letras; habla.letras = Math.min(p.txt.length, Math.floor((now - habla.t0) / 36));
    if (habla.letras > antes && habla.letras % 2 === 0 && p.txt[habla.letras - 1] !== ' ' && now - ultimoPip > 50) { ultimoPip = now; dep.sonar('click', {vol: p.cara ? 0.12 : 0.07, rate: p.cara ? 2.4 + ((habla.letras * 7) % 5) * 0.12 : 1.5}); }
  }
  g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = false; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; zonas = [];
  const F = `${11 * U}px Adoquin, monospace`, chica = Math.min(11 * U, letra(11 * Math.max(1, Math.round(W / innerWidth)))), F2 = `${chica}px Adoquin, monospace`, cara = p.cara && !!A.img;
  // la ventana crece hacia arriba si el texto y las respuestas no caben
  const an = Math.min(Math.floor(W / U) - 12, 400), bx = Math.round((W - an * U) / 2), tx = bx + (cara ? 70 : 18) * U, der = bx + (an - 16) * U;
  g.font = F;
  const ls = lineas(p.txt, der - tx), o = opciones(), enFila = o && !habla.menu, y0 = cara ? 41 : 21;
  const al = Math.max(cara ? 70 : 40, y0 + (ls.length - 1) * 14 + (enFila ? 38 : 15)), by = H - (al + 6) * U;
  caja(bx, by, an, al);
  if (cara) { // su cara en una baldosa, y la antena que prende mientras habla; al lado, su nombre
    pinta(g, [...luzQ(46, 50, 3), ...borde(46, 50)], bx + 13 * U, by + 10 * U, U);
    const f = A.fr['robot_' + (completo() ? 0 : Math.floor(now / 120) % 2)], e = Math.max(U, Math.floor(Math.min(42 * U / f[2], 44 * U / f[3])));
    g.save(); g.beginPath(); g.rect(bx + 14 * U, by + 11 * U, 44 * U, 48 * U); g.clip(); g.drawImage(A.img, f[0], f[1], f[2], f[3], Math.round(bx + 36 * U - f[2] * e / 2), Math.round(by + 58 * U - f[3] * e), f[2] * e, f[3] * e); g.restore();
    g.fillStyle = CR.claro; g.fillText('Remache', tx, by + 20 * U); pinta(g, separador(Math.round((der - tx) / U), 'inicio'), tx, by + 24 * U, U);
  }
  g.fillStyle = CR.txt; let resta = habla.letras;
  ls.forEach((l, i) => { if (resta <= 0) return; g.fillText(l.slice(0, resta), tx, by + (y0 + i * 14) * U); resta -= l.length + 1; });
  if (enFila) { // las respuestas, una al lado de la otra
    let x = tx; const oy = by + (al - 31) * U;
    o.forEach((op, i) => {
      const w = Math.ceil(g.measureText(op.txt).width / U) + 30, sel = i === habla.sel; zonas.push([x, oy - 3 * U, w * U, 28 * U, i]);
      pinta(g, boton(w, 22, sel ? 'claro' : 'oscuro'), x, oy, U); if (sel) corazon(x + 9 * U, oy + 8 * U);
      g.fillStyle = sel ? CR.tinta : CR.txt; g.fillText(op.txt, x + 21 * U, oy + 15 * U); x += (w + 5) * U;
    });
  } else if (o) { // el menú de impresión: un renglón por arma, con lo que pide
    const fh = 24, mh = o.length * fh + 18, my = by - (mh + 3) * U; caja(bx, my, an, mh);
    o.forEach((op, i) => {
      const oy = my + (9 + i * fh) * U, sel = i === habla.sel; zonas.push([bx, oy, an * U, fh * U, i]);
      pinta(g, fila(an - 22, fh - 2, sel ? 'viva' : 'normal'), bx + 11 * U, oy, U); if (sel) corazon(bx + 19 * U, oy + 8 * U);
      g.font = F; g.fillStyle = sel ? CR.chispa : CR.txt; g.fillText(op.txt, bx + 32 * U, oy + 15 * U);
      if (op.sub) { g.font = F2; g.textAlign = 'right'; g.fillStyle = op.mal ? CR.mal : CR.txt2; g.fillText(op.sub, bx + (an - 18) * U, oy + 15 * U); g.textAlign = 'left'; }
    });
  } else if (completo()) pinta(g, romboLleno(2, 2, 2, CR.claro), bx + (an - 18) * U, by + (al - 15 + (Math.floor(now / 400) % 2)) * U, U); // sigue
}
export {avanzar as _avanzar, elegir as _elegir}; // para las capturas de prueba (art/armero)
