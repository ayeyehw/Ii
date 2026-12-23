// Los puestos propios del Mercadillo en pantalla: el mostrador con lo que cada quien puso de verdad, la hoja para vender y
// comprar, y la barcaza de noche. Las reglas están en plaza-feria.mjs.
import {PUESTOS, POR_FILA, EJ, CARTEL_FERIA, BARCAZA, PRECIO_MAX, abreNoche, sugerido, vendible} from './plaza-feria.mjs';

export const PUESTOS_MUESTRA = PUESTOS.map((_, i) => 'puesto' + i);
const hojaDe = (h) => Math.min(h.pag || 0, h.hojas - 1), vacio = (q) => !q.caja && !q.ej.some(Boolean);
const LUGAR = [[-21, -12], [-7, -12], [7, -12], [21, -12], [-13, -20], [13, -20]]; // dónde va cada cosa sobre el mostrador
// Los íconos grandes (casi todas las armas miden 32) a la mitad, juntando de a cuatro píxeles, para que quepan en el mostrador.
const MINI = new Map();
function mini({img, fr: [sx, sy, w, h]}, k) {
  if (MINI.has(k)) return MINI.get(k);
  const c = document.createElement('canvas'), W = c.width = Math.ceil(w / 2), H = c.height = Math.ceil(h / 2), g = document.createElement('canvas'), x = g.getContext('2d'); g.width = W * 2; g.height = H * 2;
  x.drawImage(img, sx, sy, w, h, 0, 0, w, h); const de = x.getImageData(0, 0, W * 2, H * 2).data, y = c.getContext('2d'), a = y.createImageData(W, H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    let n = 0; const v = [0, 0, 0]; for (const [u, q] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const o = ((j * 2 + q) * W * 2 + i * 2 + u) * 4; if (de[o + 3] > 127) { n++; for (let e = 0; e < 3; e++) v[e] += de[o + e]; } }
    if (n > 1) { const o = (j * W + i) * 4; for (let e = 0; e < 3; e++) a.data[o + e] = v[e] / n; a.data[o + 3] = 255; }
  }
  y.putImageData(a, 0, 0); MINI.set(k, c); return c;
}

export function lugaresFeria(h, noche) {
  if (!h) return [];
  const out = [], mio = h.l.find((q) => q.mio), hj = hojaDe(h);
  PUESTOS.forEach(([x, y], n) => {
    const i = hj * POR_FILA + n, q = h.l.find((o) => o.i === i); if (!q && mio && !vacio(mio)) return;
    const label = !q ? 'Vender' : q.mio ? (q.caja ? 'Cobrar' : 'Vender') : 'Mirar', icon = q?.mio && q.caja ? 'item_moneda' : q ? 'casita' : 'letrero';
    for (const dx of [0, -25, 25]) out.push({kind: 'feria', a: 'puesto', i, x: x + dx, y: y + 8, label, icon, rect: dx ? [0, 0, 0, 0] : [x - 42, y - 70, 84, 74]});
  });
  if (h.hojas > 1) out.push({kind: 'feria', a: 'hoja', x: CARTEL_FERIA.x, y: CARTEL_FERIA.y + 6, label: 'Otros', icon: 'letrero', rect: [174, 337, 28, 32]});
  if (noche) for (const dx of [0, -24, 24]) out.push({kind: 'feria', a: 'noche', x: BARCAZA.x + dx, y: BARCAZA.y + 6, label: 'Mirar', icon: 'chat', rect: dx ? [0, 0, 0, 0] : [BARCAZA.x - 34, BARCAZA.y - 60, 68, 56]});
  return out;
}

export function crearFeria(d) {
  const {S, $, T, color, STNOM, send, toast, sonar, trozos, floatText, addFx, meP, ahora, rehacer, dibujoDe, iconoDe, drawFrame, charCanvas, pixelText, pixelBox, drawIcon, noche, luz} = d;
  let ver = null, eraNoche = null; // ver: qué muestra la hoja {i, modo, uid, n, p}
  const abierta = () => !$('feria').hidden, enHoja = (i) => S.fe && Math.floor(i / POR_FILA) === hojaDe(S.fe), nom = (it, n = it.n || 1) => T[it.tpl].name + (it.fo ? ` +${it.fo}` : '') + (n > 1 ? ` ×${n}` : '');

  function poner(m) {
    const h = {hojas: m.hojas, l: m.l, pag: S.fe?.pag}, mio = m.l.find((q) => q.mio);
    if (h.pag === undefined) h.pag = Math.floor((mio?.i ?? m.l[0]?.i ?? 0) / POR_FILA);
    S.fe = h; if (m.ev) evento(m.ev); armar(); if (abierta() && ver?.modo !== 'noche') pintar();
  }
  function armar() { PUESTOS.forEach((_, n) => luz(n, !!S.fe?.l.some((q) => q.i === hojaDe(S.fe) * POR_FILA + n))); rehacer(); }
  function evento(ev) {
    if (!enHoja(ev.i)) return;
    const [x, y] = PUESTOS[ev.i % POR_FILA], yo = ev.id === S.me;
    if (ev.k === 'pon') { trozos(x, y - 18, ['#ffe08a', '#fff3c8', '#c98a4a'], 10, 0.7); sonar('abrir', {vol: yo ? 0.8 : 0.3}); if (yo && ver) ver.modo = 'ver'; }
    if (ev.k === 'saca' || ev.k === 'compra') { addFx('agarra', x, y - 8, 620, {k: ev.tpl, id: ev.id}); sonar('recoger', {vol: yo ? 1 : 0.35}); }
    if (ev.k === 'compra') { sonar('moneda', {vol: yo ? 0.8 : 0.3}); trozos(x, y - 20, ['#f7c548', '#fff3a0'], 8, 0.8); }
    if (ev.k === 'cobra') { for (let n = 0; n < Math.min(10, ev.n); n++) setTimeout(() => { addFx('agarra', x - 16 + n % 5 * 8, y - 14, 620, {k: 'moneda', id: ev.id}); if (yo) sonar('moneda', {vol: 0.5, rate: 1 + n * 0.06}); }, n * 60); }
  }
  const vendido = (m) => { const q = T[m.tpl].name + (m.n > 1 ? ` ×${m.n}` : ''), v = `+${m.n * m.p} en tu caja`; toast(m.de === null ? `Alguien de la barcaza se llevó ${q}. ${v}` : `${m.de} te compró ${q}. ${v}`, true); sonar('moneda'); };
  const comprado = (m) => toast(`${T[m.tpl].name}${m.n > 1 ? ` ×${m.n}` : ''} a la mochila`);
  const cobrado = (m) => { floatText(`+${m.n}`, meP()?.x ?? 0, (meP()?.y ?? 0) - 40, '#ffe08a', true); };
  const saludo = (n) => { if (n > 0 && S.map !== 'mercadillo') toast(`Tu puesto del Mercadillo vendió. Hay ${n} ${n === 1 ? 'moneda' : 'monedas'} en la caja.`, true); };
  function paso() { if (S.map !== 'mercadillo' || !S.fe) return; const n = noche(); if (n !== eraNoche) { eraNoche = n; rehacer(); } }

  // ---- la escena ----
  const extra = () => { const hj = S.fe ? hojaDe(S.fe) : 0; return PUESTOS.map(([x, y], n) => ['puesto' + n, x, y, {f: S.fe?.l.some((q) => q.i === hj * POR_FILA + n) ? 1 : 0}]); };
  function gente(ctx) { // lo que hay sobre cada mostrador, como entradas de la lista de dibujo
    if (!S.fe) return []; const hj = hojaDe(S.fe);
    return S.fe.l.filter((q) => Math.floor(q.i / POR_FILA) === hj).map((q) => { const [x, y] = PUESTOS[q.i % POR_FILA]; return {x, y: y + 0.4, fn: () => mostrador(ctx(), q, x, y), tapa: (c) => mostrador(c, q, x, y)}; });
  }
  function mostrador(ctx, q, x, y) {
    for (const s of [4, 5, 0, 1, 2, 3]) {
      const e = q.ej[s]; if (!e) continue;
      const [dx, dy] = LUGAR[s], o = iconoDe(e.it.tpl);
      if (o && o.fr[2] > 20) { const m = mini(o, e.it.tpl); ctx.drawImage(m, x + dx - (m.width >> 1), y + dy - m.height); } else drawFrame(ctx, 'item_' + e.it.tpl, x + dx - 8, y + dy - 16);
    }
  }
  function encima(ctx, t, SX, SY, zoom, dpr) {
    const h = S.fe, me = meP(); if (!h || !me || S.mode !== 'game') return;
    const fs = Math.max(11 * dpr, zoom * 6), u = Math.max(1, Math.round(zoom * 0.8));
    PUESTOS.forEach(([x, y], n) => {
      const q = h.l.find((o) => o.i === hojaDe(h) * POR_FILA + n); if (!q) return;
      if (q.mio && q.caja) { const b = Math.round(Math.abs(Math.sin(t / 260)) * 2) * u, w = 13 * u, X = SX(x) - w / 2, Y = SY(y - 74) - 15 * u - b; pixelBox(ctx, X, Y, w, 13 * u, u); drawIcon(ctx, 'moneda', X + 2 * u, Y + 2 * u, u); }
      if (Math.hypot(me.x - x, me.y - y) < 58) pixelText(ctx, q.mio ? 'Tu puesto' : q.name, SX(x), SY(y - 74), fs, {fill: q.mio ? '#ffe08a' : '#bfe3ff', px: Math.max(1, zoom / 2.5)});
    });
  }

  // ---- la hoja ----
  const el = (k, cls, txt) => { const e = document.createElement(k); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  const boton = (txt, fn, off, cls = 'primary') => { const b = el('button', 'px-btn ' + cls, txt); b.type = 'button'; b.disabled = !!off; b.onclick = fn; return b; };
  const pideAlgo = (m) => { sonar('click'); send(m); };
  const monedas = (n) => `${n} ${n === 1 ? 'moneda' : 'monedas'}`;
  const detalle = (it) => Object.entries(it.st || {}).map(([k, v]) => `+${v} ${STNOM[k]}`).join(', ') || T[it.tpl].txt || '';
  function fila(it, titulo, txt, ...btn) {
    const li = el('li', 'arma-fila' + ((T[it.tpl]?.q ?? 1) >= 5 ? ' leg' : '')), v = el('div'), b = el('b', '', titulo), acc = el('span', 'fe-acc'); if (it.tpl && (T[it.tpl].q ?? 1) >= 2) b.style.color = color(T[it.tpl].q);
    v.append(b, el('small', '', txt)); acc.append(...btn); li.append(it.tpl ? dibujoDe(it.tpl) : dibujoDe('cofre_viejo'), v, acc); return li;
  }
  const paso1 = (nombre, val, min, max, saltos, pon) => { const r = el('div', 'fe-paso'), c = el('b', '', String(val)); r.append(el('span', '', nombre));
    const mas = (s) => boton((s > 0 ? '+' : '−') + Math.abs(s), () => { sonar('click'); pon(Math.max(min, Math.min(max, val + s))); }, s > 0 ? val >= max : val <= min, ''); r.append(...saltos.filter((s) => s < 0).map(mas), c, ...saltos.filter((s) => s > 0).map(mas)); return r; };
  function pintar() {
    const tit = $('feNom'), cara = $('feCara'), dice = $('feDice'), lista = $('feLista'), pie = $('fePie'); if (!ver) return;
    cara.replaceChildren(); pie.replaceChildren(); const arriba = lista.scrollTop; lista.replaceChildren(); $('feBolsa').textContent = `Tienes ${monedas(S.coins ?? 0)}`;
    if (ver.modo === 'noche') return pintarNoche(tit, dice, lista);
    const q = S.fe?.l.find((o) => o.i === ver.i), mio = !q || q.mio, bag = (S.bag || []).filter((x) => vendible({...x, liga_a: x.ligado}));
    if (q && !q.mio) {
      tit.textContent = `Puesto de ${q.name}`; if (Number.isInteger(q.look)) cara.append(charCanvas(q.look, {size: 48}));
      dice.textContent = q.ej.some(Boolean) ? 'Dejas las monedas en la caja y listo.' : 'Se vendió todo.';
      q.ej.forEach((e, s) => { if (!e) return; const n = e.it.n || 1, m = {t: 'feria', k: 'compra', i: ver.i, s, uid: e.it.uid, p: e.p}, pobre = (S.coins ?? 0) < e.p;
        const b = boton(String(e.p), () => pideAlgo({...m, n: 1}), pobre); b.setAttribute('aria-label', `Comprar ${T[e.it.tpl].name} por ${monedas(e.p)}`);
        lista.append(fila(e.it, nom(e.it), detalle(e.it), ...(n > 1 ? [boton(`Todo ${n * e.p}`, () => pideAlgo({...m, n}), (S.coins ?? 0) < n * e.p, '')] : []), b)); });
      return;
    }
    if (ver.modo === 'precio') {
      const it = bag.find((x) => x.uid === ver.uid); if (!it) { ver.modo = 'elegir'; return pintar(); }
      ver.n = Math.min(ver.n, it.n || 1); tit.textContent = nom(it, 1); dice.textContent = `Desmontarlo da ${monedas(T[it.tpl].precio || 0)}.`; cara.append(dibujoDe(it.tpl));
      if ((it.n || 1) > 1) lista.append(paso1('Cuántos', ver.n, 1, it.n, [-10, -1, 1, 10], (v) => { ver.n = v; pintar(); }));
      lista.append(paso1(ver.n > 1 ? 'Cada uno' : 'Precio', ver.p, 1, PRECIO_MAX, [-10, -1, 1, 10], (v) => { ver.p = v; pintar(); }));
      pie.append(boton('Volver', () => { sonar('click'); ver.modo = 'elegir'; pintar(); }, false, ''), boton(ver.n > 1 ? `Vender por ${ver.n * ver.p}` : 'Poner a la venta', () => pideAlgo({t: 'feria', k: 'pon', i: ver.i, uid: it.uid, n: ver.n, p: ver.p}))); return;
    }
    if (ver.modo === 'elegir') {
      tit.textContent = 'Poner a la venta'; dice.textContent = bag.length ? 'Lo que llevas puesto no aparece.' : 'No llevas nada que se pueda vender.';
      for (const it of [...bag].sort((a, b) => (T[b.tpl].q ?? 1) - (T[a.tpl].q ?? 1))) lista.append(fila(it, nom(it), detalle(it), boton('Elegir', () => { sonar('click'); Object.assign(ver, {modo: 'precio', uid: it.uid, n: it.n || 1, p: sugerido(it.tpl)}); pintar(); })));
      pie.append(boton('Volver', () => { sonar('click'); ver.modo = 'ver'; pintar(); }, false, '')); return;
    }
    tit.textContent = mio && q ? 'Tu puesto' : 'Puesto libre'; if (q && Number.isInteger(q.look)) cara.append(charCanvas(q.look, {size: 48}));
    const hay = q?.ej.filter(Boolean).length || 0; dice.textContent = !q ? 'Pon algo y queda a tu nombre. Vende aunque no estés.' : hay ? `${hay} de ${EJ} lugares. De noche la barcaza compra lo que está barato.` : 'El mostrador está vacío.';
    q?.ej.forEach((e, s) => e && lista.append(fila(e.it, nom(e.it), (e.it.n || 1) > 1 ? `${monedas(e.p)} cada uno` : monedas(e.p), boton('Quitar', () => pideAlgo({t: 'feria', k: 'saca', i: ver.i, s, uid: e.it.uid, p: e.p, n: e.it.n || 1}), false, ''))));
    if (q?.ven.length) { lista.append(el('li', 'fe-tit', 'Lo último que vendiste')); for (const v of q.ven) lista.append(el('li', 'fe-ven', `${v.de === null ? 'La barcaza' : v.de}: ${T[v.tpl].name}${v.n > 1 ? ` ×${v.n}` : ''}, ${v.n * v.p}`)); }
    if (q?.caja) pie.append(boton(`Cobrar ${q.caja}`, () => pideAlgo({t: 'feria', k: 'cobra', i: ver.i})));
    pie.append(boton('Poner algo', () => { sonar('click'); ver.modo = 'elegir'; pintar(); lista.scrollTop = 0; }, hay >= EJ, q?.caja ? '' : 'primary')); lista.scrollTop = arriba;
  }
  function pintarNoche(tit, dice, lista) {
    const m = S.barcaza; tit.textContent = 'La barcaza'; if (!m) { dice.textContent = '…'; return; }
    if (m.cerrado) { dice.textContent = 'La boca está cerrada. Por dentro se oye que ordenan.'; return; }
    dice.textContent = `Alguien cuenta monedas ahí adentro y no levanta la vista. Cierra en ${Math.max(1, Math.ceil(m.f / 3600000))} h.`;
    m.l.forEach((o, i) => { const it = {tpl: o.tpl}, txt = o.k === 'paquete' ? 'Suena a arma. Puede ser cualquiera.' : o.ya ? 'Ya compraste el de hoy.' : detalle(it) || 'De día no se consigue aquí.';
      lista.append(fila(it, o.k === 'paquete' ? 'Paquete mojado' : T[o.tpl].name + (o.n > 1 ? ` ×${o.n}` : ''), txt, boton(o.ya ? 'Listo' : String(o.precio), () => pideAlgo({t: 'barcaza', i}), o.ya || (S.coins ?? 0) < o.precio))); });
  }
  const barcaza = (m) => { S.barcaza = m; if (abierta() && ver?.modo === 'noche') pintar(); };
  function tocar(it) {
    if (it.a === 'hoja') { S.fe.pag = (hojaDe(S.fe) + 1) % S.fe.hojas; sonar('abrir'); armar(); for (const [x, y] of PUESTOS) trozos(x, y - 18, ['#c98a4a', '#ffe08a'], 5, 0.6); return; }
    if (it.a === 'noche') { ver = {modo: 'noche'}; S.barcaza = null; send({t: 'barcaza'}); d.abrirHoja(); return; }
    const q = S.fe.l.find((o) => o.i === it.i); if (q?.mio && q.caja) pideAlgo({t: 'feria', k: 'cobra', i: it.i});
    ver = {i: it.i, modo: 'ver'}; d.abrirHoja();
  }
  const refresca = () => { if (abierta()) pintar(); };
  return {poner, vendido, comprado, cobrado, saludo, paso, extra, gente, encima, tocar, pintar, barcaza, refresca};
}
