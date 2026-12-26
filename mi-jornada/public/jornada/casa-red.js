// Conexión de la casa con la plaza: el servidor de verdad (WebSocket) o la demo (?demo), que corre
// la misma lógica del servidor aquí mismo, con compañeros simulados que vienen de visita.
import {createRoom, join, leave, handle} from './plaza-core.mjs?v=29';
import {rollItem, addItem, bagOf} from './plaza-items.mjs';
import {gridDe, casaDe, mudar} from './plaza-casas.mjs';
import {MUEBLES, findPath, cellsOf, isFree} from './casa-core.mjs';

// onMsg(msg) recibe cada mensaje del servidor; onEstado('ok' | 'mal' | 'otra' | 'fuera') el estado de la conexión.
export function conectar({demo, casa = 'mia', nombre = 'Tú', look = 22, onMsg, onEstado}) {
  return demo ? demoNet({nombre, look, onMsg, onEstado, plano: new URLSearchParams(location.search).get('plano')}) : wsNet({casa, onMsg, onEstado});
}

function wsNet({casa, onMsg, onEstado}) {
  let ws = null, tries = 0, stop = false, timer = 0, actual = casa;
  const open = () => {
    clearTimeout(timer);
    ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/plaza/ws?casa=${encodeURIComponent(actual)}`);
    const mine = ws;
    ws.onopen = () => { tries = 0; onEstado('ok'); };
    ws.onmessage = (e) => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.t === 'hello' && m.casa) actual = m.casa.id;                // si se corta, vuelve a la misma casa
      try { onMsg(m); } catch (err) { console.error(err); }
    };
    ws.onclose = (e) => {
      if (mine !== ws || stop) return;
      if (e.code === 4000) { stop = true; onEstado('otra'); return; }
      if (e.code === 4001) { stop = true; onEstado('fuera'); return; }
      onEstado('mal'); timer = setTimeout(open, Math.min(15000, 1000 * 2 ** tries++));
    };
  };
  open();
  return {send: (m) => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); }};
}

// ── Demo ──
const NOMBRES = ['Valeria', 'Diego', 'Sofía', 'Mateo'];
const FRASES = ['¡Qué linda tu casa!', 'Me encanta el sofá gato', '¿Dónde compraste esa lámpara?', 'Aquí se está calentito', 'Vengo por el cafecito',
  '¿Me prestas el puf?', 'Qué buen piso', 'jajaja', '¿Hoy quién cierra?', 'Mañana te visito otra vez', 'Ese helecho necesita agua'];
const MUESTRA = ['sofa_gato', 'puff_gato', 'lampara_hongo', 'mesa_tronco', 'helecho', 'sillon_huevo', 'lampara_gallina', 'alfombra_musgo', 'mesita_gato',
  'pared_hojas', 'pared_neon', 'piso_neon', 'piso_baldosa', 'repisa', 'planta_chica', 'baul', 'cuadro', 'silla'];
const U = 16;                                                          // unidades por casilla dentro de una casa

// ?demo&plano=altillo abre en ese plano; ?demo&plano=elegir muestra la elección, como a quien entra por primera vez.
function demoNet({nombre, look, onMsg, plano = null}) {
  const room = createRoom(), ME = 'me', bots = [];
  const deliver = (from, out) => {
    const mine = room.players.get(ME);
    for (const {to, map, conn, msg} of out) {
      if (to === 'self' && from !== ME) continue;
      if (to === 'conn' && conn !== ME) continue;
      if ((to === 'map' || to === 'mapOthers') && (mine?.map !== map || (to === 'mapOthers' && from === ME))) continue;
      queueMicrotask(() => onMsg(msg));
    }
  };
  const t0 = Date.now();
  const entrar = () => join(room, ME, {owner: 'yo', name: nombre, look: null, admin: false, casa: 'mia'}, t0, {coins: 260, own: [look], look: {c: look}}).out;
  if (plano !== 'elegir') mudar(room, casaDe(room, 'yo', nombre, t0), 'cuadrada');
  entrar();
  for (const tpl of MUESTRA) { const it = rollItem(tpl, {now: t0, por: 'Tienda', serials: room.serials}); if (it) addItem(room, 'yo', it); }
  // en la demo la pieza viene amueblada, para ver cómo se llena; en otro plano, con las mismas cosas ya mudadas
  { const bag = bagOf(room, 'yo');
    for (const [tpl, i, j] of [['sofa_gato', 1, 0], ['repisa', 4, 0], ['helecho', 5, 0], ['lampara_hongo', 0, 0], ['alfombra_musgo', 2, 2], ['mesa_tronco', 2, 2], ['puff_gato', 3, 2], ['sillon_huevo', 5, 2], ['mesita_gato', 5, 3], ['lampara_gallina', 5, 4], ['planta_chica', 0, 4]]) {
      const uid = [...bag.values()].find((x) => x.tpl === tpl && x.lugar === 'mochila')?.uid;
      if (uid) handle(room, ME, {t: 'poner', uid, i, j, dir: 0}, t0);
    }
    if (plano && plano !== 'elegir') mudar(room, casaDe(room, 'yo', nombre, t0), plano); }
  leave(room, ME);
  deliver(ME, entrar());
  deliver(ME, handle(room, ME, {t: 'look', c: look}, t0));          // manda la mochila con lo nuevo
  const miCasa = room.casaDe.get('yo');
  NOMBRES.forEach((n, k) => {
    const id = 'bot' + k, c = (k * 13 + 5) % 60;
    join(room, id, {owner: 'b' + k, name: n, casa: 'mia'}, t0, {own: [c], look: {c}});
    bots.push({id, path: [], next: t0 + 2500 + k * 3500, sentar: null, dioCorazon: false});
  });
  const quien = (b) => room.players.get(b.id);
  // Camino de casilla en casilla hasta (ti, tj), en pasitos de 5 unidades.
  const caminar = (b, casa, ti, tj) => {
    const p = quien(b), g = gridDe(room, casa), c = findPath(g, [Math.floor(p.x / U), Math.floor(p.y / U)], [ti, tj]);
    if (!c) return false;
    let x = p.x, y = p.y; b.path = [];
    for (const [i, j] of c.slice(1)) {
      const gx = i * U + U / 2, gy = j * U + U / 2, n = Math.max(1, Math.ceil(Math.hypot(gx - x, gy - y) / 5));
      for (let s = 1; s <= n; s++) b.path.push([Math.round(x + (gx - x) * s / n), Math.round(y + (gy - y) * s / n)]);
      x = gx; y = gy;
    }
    return true;
  };
  const hacer = (b, msg, now) => deliver(b.id, handle(room, b.id, msg, now));
  setInterval(() => {
    // Los compañeros van a la casa donde estás tú (la tuya o la que visitas).
    const now = Date.now(), aqui = room.players.get(ME)?.map || '', casaId = aqui.startsWith('casa:') ? aqui.slice(5) : miCasa, casa = room.casas.get(casaId);
    for (const b of bots) {
      const p = quien(b); if (!p || !casa) continue;
      if (b.path.length) {
        const [x, y] = b.path.shift(); hacer(b, {t: 'move', x, y}, now);
        if (!b.path.length && b.sentar) { hacer(b, {t: 'sentar', ...b.sentar}, now); b.sentar = null; }
        continue;
      }
      if (now < b.next) continue;
      b.next = now + 2200 + Math.random() * 4500;
      if (p.map !== 'casa:' + casaId) { if (Math.random() < 0.6) hacer(b, {t: 'casa', id: casaId}, now); continue; }
      const g = gridDe(room, casa), r = Math.random();
      if (r < 0.32) {                                                  // pasear
        for (let n = 0; n < 12; n++) { const i = Math.floor(Math.random() * casa.w), j = Math.floor(Math.random() * casa.h); if (isFree(g, i, j) && caminar(b, casa, i, j)) break; }
      } else if (r < 0.52) {                                           // sentarse en un asiento libre
        const ocupado = new Set([...room.players.values()].filter((q) => q.map === p.map && q.sit).map((q) => Math.floor(q.x / U) + ',' + Math.floor(q.y / U)));
        const asientos = [...g.items.values()].filter((m) => MUEBLES[m.tpl]?.sentar).flatMap((m) => cellsOf(m).map(([i, j]) => ({uid: m.uid, i, j}))).filter((s) => !ocupado.has(s.i + ',' + s.j));
        const s = asientos[Math.floor(Math.random() * asientos.length)];
        if (s) for (const [a, c] of [[s.i + 1, s.j], [s.i - 1, s.j], [s.i, s.j + 1], [s.i, s.j - 1]]) if (isFree(g, a, c) && caminar(b, casa, a, c)) { b.sentar = s; break; }
      } else if (r < 0.68) hacer(b, {t: 'say', text: FRASES[Math.floor(Math.random() * FRASES.length)]}, now);
      else if (r < 0.8) hacer(b, {t: 'emote', e: ['saludo', 'baile', 'risa', 'amor'][Math.floor(Math.random() * 4)]}, now);
      else if (r < 0.88) { const l = [...g.items.values()].filter((m) => MUEBLES[m.tpl]?.luz); if (l.length) hacer(b, {t: 'prender', uid: l[Math.floor(Math.random() * l.length)].uid}, now); }
      else if (r < 0.94 && !b.dioCorazon) { b.dioCorazon = true; hacer(b, {t: 'corazon'}, now); }
      else if (r >= 0.97) { hacer(b, {t: 'casa'}, now); b.next = now + 9000 + Math.random() * 9000; }   // se va a su casa y vuelve después
    }
  }, 150);
  return {send: (m) => deliver(ME, handle(room, ME, m, Date.now())), room};
}
