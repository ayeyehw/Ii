// La parcela propia del Huerto en pantalla: los ocho cajones con lo que sembró cada quien, el riego, la cosecha, el
// espantapájaros con tu arma y los cuervos cuando nadie cuida. Las reglas están en plaza-parcela.mjs.
import {CULTIVOS, IDS_CULTIVO, CAJONES, POR_HOJA, ESPANTA, LETRERO_PARCELAS, BASE} from './plaza-parcela.mjs';

// lo que el dibujo del Huerto trae de muestra y aquí se cambia por lo de verdad
export const DE_MUESTRA = ['bancal0', 'bancal1', 'brote', ...[0, 1, 2, 3].flatMap((k) => [`planta${k}0`, `planta${k}1`]), ...CAJONES.map((_, i) => 'estaca' + i)];
const estado = (c, t) => { const f = Math.max(0, c.fin - t); return {f, u: 1 - f / c.tot, ya: f === 0}; };
const hojaDe = (h) => Math.min(h.pag || 0, h.hojas - 1);

// Lo que se puede tocar ahora mismo; se vuelve a armar cada vez que algo cambia.
export function lugaresParcela(h, t) {
  if (!h) return [];
  const out = [], mia = h.l.find((q) => q.mio), hj = hojaDe(h);
  CAJONES.forEach(([x, y], n) => {
    const i = hj * POR_HOJA + n, q = h.l.find((o) => o.i === i), c = q?.c, e = c && estado(c, t), pon = (a, label, icon) => out.push({kind: 'parcela', a, i, x, y: y + 9, label, icon, rect: [x - 33, y - 42, 66, 46]});
    if (!q) { if (!mia) pon('siembra', 'Sembrar', 'hoja'); } else if (!c) { if (q.mio) pon('siembra', 'Sembrar', 'hoja'); } else if (e.ya) { if (q.mio) pon('cosecha', 'Cosechar', 'item_' + c.k); } else pon(c.riega ? 'riega' : 'mira', c.riega ? 'Regar' : 'Mirar', c.riega ? 'gota' : 'item_' + c.k);
  });
  if (mia?.c && !mia.c.esp) out.push({kind: 'parcela', a: 'espanta', x: ESPANTA.x, y: ESPANTA.y + 8, label: 'Prestar arma', icon: 'item_espada', rect: [ESPANTA.x - 28, ESPANTA.y - 66, 56, 70]});
  if (h.hojas > 1) out.push({kind: 'parcela', a: 'hoja', x: LETRERO_PARCELAS.x, y: LETRERO_PARCELAS.y + 8, label: 'Otras parcelas', icon: 'letrero', rect: [LETRERO_PARCELAS.x - 12, LETRERO_PARCELAS.y - 24, 24, 28]});
  return out;
}

const enTiempo = (ms) => { const m = Math.max(1, Math.ceil(ms / 60000)), h = Math.floor(m / 60); return h ? `${h} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`; };
const REGAR = 1150, BROTA = 90;

export function crearParcela(d) {
  const {S, send, toast, sonar, trozos, floatText, addFx, meP, ahora, rehacer, dibujoDe, armaImg, pixelText, pixelBox, drawIcon} = d;
  const anim = new Map(); let firma = '', avisado = null, pedido = 0, elegido = 0;

  function poner(m, t = ahora()) {
    const antes = S.hu, h = {hojas: m.hojas, pag: antes?.pag, l: m.l.map((q) => ({...q, c: q.c && {...q.c, fin: t + q.c.f}}))};
    if (h.pag === undefined) { const q = h.l.find((o) => o.mio); h.pag = q ? Math.floor(q.i / POR_HOJA) : h.hojas - 1; }
    S.hu = h; if (m.ev) evento(m.ev, t); revisar(t, true);
  }
  function revisar(t, forzar) {
    const h = S.hu; if (!h) return;
    const f = hojaDe(h) + h.l.map((q) => q.i + (q.c ? q.c.k + (q.c.fin <= t) : '')).join();
    if (forzar || f !== firma) { const pasa = !forzar && f !== firma; firma = f; rehacer(); if (pasa && t - pedido > 2000) { pedido = t; send({t: 'huerto', k: 'mira'}); } } // recién listo: que el servidor diga si salió gigante
  }
  const caja = (i) => CAJONES[i % POR_HOJA];
  function evento(ev, t) {
    if (ev.i !== undefined && Math.floor(ev.i / POR_HOJA) !== hojaDe(S.hu)) { if (ev.id !== S.me) return; S.hu.pag = Math.floor(ev.i / POR_HOJA); }
    const mio = ev.id === S.me, vol = mio ? 1 : 0.35;
    if (ev.k === 'espanta') { if (mio) { sonar('espada', {vol: 0.6}); trozos(ESPANTA.x, ESPANTA.y - 40, ['#ffd98a', '#c98a4a', '#fff3c8'], 14, 0.9); toast('El espantapájaros la mira. Asiente. Esta noche no entra nadie.'); } return; }
    const [x, y] = caja(ev.i);
    if (ev.k === 'siembra') { anim.set(ev.i, {k: 'siembra', t}); sonar('sentarse', {vol: 0.7 * vol, rate: 0.8}); for (let n = 0; n < 4; n++) setTimeout(() => { trozos(x - 20 + n * 13, y - 16, ['#80485a', '#5c2e4c', '#a86c66'], 5, 0.6); sonar('paso2', {vol: 0.5 * vol, rate: 1 + n * 0.12}); }, n * BROTA); }
    if (ev.k === 'riega') {
      anim.set(ev.i, {k: 'riega', t}); for (let n = 0; n < 4; n++) setTimeout(() => sonar('cloc', {vol: 0.4 * vol, rate: 1.1 + n * 0.1}), 120 + n * 220);
      if (mio && ev.ajena) setTimeout(() => floatText('+1 para cada quien', x, y - 62, '#9fe0ff', true), REGAR - 200);
    }
    if (ev.k === 'cosecha') {
      trozos(x, y - 18, ['#9cd070', '#4a9a5c', '#a86c66', '#ffe08a'], ev.gig ? 34 : 18, ev.gig ? 1.5 : 1.1); sonar('recoger', {vol}); if (ev.gig) { addFx('estallido', x, y - 18, 900); sonar('legendario', {vol: 0.8 * vol}); }
      for (let n = 0; n < Math.min(8, ev.n); n++) setTimeout(() => { addFx('agarra', x - 24 + n % 4 * 16, y - 8 - Math.floor(n / 4) * 14, 620, {k: ev.c, id: ev.id}); sonar('recoger', {vol: 0.5 * vol, rate: 1 + n * 0.08}); }, n * 80);
    }
  }
  const nomTu = (k) => (k === 'zanahoria' ? 'Tu zanahoria está lista' : `Tu ${CULTIVOS[k].nom.toLowerCase()} está listo`);
  function cult(c, t = ahora()) { S.cult = c ? {k: c.k, fin: t + c.f} : null; if (c?.f) avisado = null; }
  function cosecha(m) {
    const p = [`+${m.n} de ${CULTIVOS[m.c].nom.toLowerCase()}`];
    if (m.gig) p.push(`y un zapallo gigante que nadie sembró (+${m.coins} monedas)`);
    if (m.ay.length) p.push(`· te regó ${m.ay.length > 1 ? m.ay.slice(0, -1).join(', ') + ' y ' + m.ay.at(-1) : m.ay[0]}`.replace('regó', m.ay.length > 1 ? 'regaron' : 'regó'));
    if (m.rob) p.push(`· de noche se llevaron ${m.rob}`);
    toast(p.join(' '), true);
  }
  function paso(t) {
    if (S.mode !== 'game') return;
    if (S.map === 'huerto') revisar(t);
    const c = S.cult; if (c && t >= c.fin && avisado !== c.k + c.fin && !S.cal && S.enT && t - S.enT > 1800) { avisado = c.k + c.fin; if (S.map !== 'huerto') { toast(`${nomTu(c.k)} en el Huerto`, true); sonar('brillo', {vol: 0.6}); } }
  }

  // ---- la escena ----
  function extra(t, noche) {
    const h = S.hu, out = []; if (!h) return out;
    const hj = hojaDe(h);
    CAJONES.forEach(([X, Y], n) => {
      const i = hj * POR_HOJA + n, q = h.l.find((o) => o.i === i), c = q?.c, a = anim.get(i), dt = a ? t - a.t : 1e9;
      if (dt > 4000) anim.delete(i);
      const moja = c && c.rg > 0 && !(a?.k === 'riega' && c.rg === 1 && dt < REGAR * 0.6);
      out.push([moja ? 'bancal1' : 'bancal0', X, Y, {}]);
      if (q) out.push(['estaca' + (i % 8), X + (X > 200 || X < 100 ? -34 : 34), Y + 5, {}]);
      if (!c) return;
      const e = estado(c, t), pl = CULTIVOS[c.k].pl, salta = (b) => (a?.k === 'riega' && dt < REGAR + 400 ? -Math.round(Math.abs(Math.sin((dt - b * 60) / 120)) * (dt > 250 ? 2 : 0)) : 0);
      if (e.ya && c.gig) { out.push(['zapallon', X, Y - 8, {z: Y + 0.45, s: 1, dy: 6, f: Math.floor(t / 900) % 2}]); return; }
      const chico = e.u < 0.34 && !e.ya, denso = chico || pl === 2, maduro = e.ya ? 1 : 0;
      const xs = denso ? [-20, -7, 7, 20] : [-19, 0, 19], ys = denso ? [9, 19, 29] : [10, 24];
      ys.forEach((b, j) => xs.forEach((x, k) => {
        if (a?.k === 'siembra' && dt < (k + j) * BROTA + 160) return;
        const tr = pl < 0, nom = chico ? 'brote' : tr ? 'trigo' + (e.ya ? (k + j) % 2 : 2 + (k + j) % 2) : `planta${pl}${maduro}`;
        const brinca = e.ya ? -Math.round(Math.max(0, Math.sin(t / 260 - (k + j * 0.7)) - 0.75) * 8) : 0;
        out.push([nom, X + x - (tr && !chico ? (nom === 'trigo1' || nom === 'trigo3' ? -4 : 4) : 0), Y - b, {z: Y + 0.5 - b * 0.01, s: 1, dy: salta(k) + brinca, f: tr && !chico ? Math.floor(t / 200 + x * 0.2) % 8 : 0}]);
      }));
      if (a?.k === 'riega' && dt < REGAR) { // la regadera pasa por encima y vuelve a su lugar
        const u = dt / REGAR, rx = Math.round(X - 30 + u * 46), ry = Y - 44 - Math.round(Math.sin(u * Math.PI) * 4); out.push(['regadera', rx, ry, {z: Y + 2, s: 1}]);
        if (Math.floor(dt / 40) !== a.g) { a.g = Math.floor(dt / 40); S.trozos.push({x: rx + 12, y: ry - 12, vx: 14 + Math.random() * 14, vy: 10, col: a.g % 3 ? '#7fd0ff' : '#e8f8ff', t0: t, s: 1 + a.g % 2, suelo: Y - 8 - Math.random() * 24}); }
      }
      if (q.mio && noche && !c.esp && !e.ya) out.push(['cuervo', X + 24, Y, {z: Y + 1.2, s: 1, dy: -8, f: Math.floor(t / 700) % 3}]); // alguien ya le echó el ojo
    });
    if (h.hojas > 1) out.push(['estaca2', LETRERO_PARCELAS.x, LETRERO_PARCELAS.y, {}]);
    return out;
  }
  // tu arma en la mano del espantapájaros, solo mientras cuida lo tuyo
  function armaEspanta(ctx, t) {
    const k = S.hu?.l.find((q) => q.mio)?.c?.esp, a = k && armaImg(k); if (!a) return;
    const [, , w, h] = a.fr; ctx.save(); ctx.translate(ESPANTA.x + 26, ESPANTA.y - 32);
    if (a.mano) { ctx.rotate(-1.3); ctx.drawImage(a.img, ...a.fr, -8, -Math.round(h / 2), w, h); } else ctx.drawImage(a.img, ...a.fr, -4, 4 - h, w, h);
    ctx.restore();
  }
  // de quién es cada cajón y qué le falta: el nombre aparece al acercarse, la gota y el brillo se ven de lejos
  function encima(ctx, t, SX, SY, zoom, dpr) {
    const h = S.hu, me = meP(); if (!h || !me || S.mode !== 'game' || S.eg) return;
    const hj = hojaDe(h), fs = Math.max(11 * dpr, zoom * 6), u = Math.max(1, Math.round(zoom * 0.8));
    CAJONES.forEach(([X, Y], n) => {
      const q = h.l.find((o) => o.i === hj * POR_HOJA + n); if (!q) return;
      const c = q.c, e = c && estado(c, t), cerca = Math.hypot(me.x - X, me.y - Y) < 52, b = Math.round(Math.abs(Math.sin(t / 260 + n)) * 2) * u, arr = e?.ya && c.gig ? 56 : 48;
      if (c && !e.ya && c.riega) { const w = 11 * u, x = SX(X + 23) - w / 2, y = SY(Y - 39) - 6 * u - b; pixelBox(ctx, x, y, w, 13 * u, u); drawIcon(ctx, 'gota', x + 2 * u, y + 2 * u, u); }
      if (cerca) pixelText(ctx, q.mio ? 'Tu parcela' : q.name, SX(X), SY(Y - arr), fs, {fill: q.mio ? '#ffe08a' : '#bfe3ff', px: Math.max(1, zoom / 2.5)});
    });
  }

  // ---- lo que hace el botón ----
  function tocar(it) {
    const h = S.hu, q = h?.l.find((o) => o.i === it.i);
    if (it.a === 'siembra') { elegido = it.i; d.abrirHoja(); }
    else if (it.a === 'hoja') { h.pag = (hojaDe(h) + 1) % h.hojas; sonar('abrir'); revisar(ahora(), true); for (const [x, y] of CAJONES) trozos(x, y - 16, ['#a86c66', '#9cd070'], 4, 0.6); }
    else if (it.a === 'mira') { const e = estado(q.c, ahora()), [x, y] = caja(it.i); floatText(`Faltan ${enTiempo(e.f)}`, x, y - 44, '#fff3c8', true); sonar('click'); }
    else send({t: 'huerto', k: it.a, i: it.i});
  }
  function hoja(lista) {
    lista.replaceChildren();
    for (const k of IDS_CULTIVO) {
      const c = CULTIVOS[k], li = document.createElement('li'), v = document.createElement('div'), n = document.createElement('b'), s = document.createElement('small'), b = document.createElement('button');
      li.className = 'arma-fila'; n.textContent = c.nom; s.textContent = `Listo en ${enTiempo(c.ms)}. Salen ${BASE} o más.`; if (k === 'zanahoria') s.textContent = s.textContent.replace('Listo', 'Lista'); v.append(n, s);
      b.type = 'button'; b.className = 'px-btn primary'; b.textContent = `${c.precio} ${c.precio === 1 ? 'moneda' : 'monedas'}`; b.disabled = (S.coins || 0) < c.precio;
      b.onclick = () => { d.cerrarHoja(); send({t: 'huerto', k: 'siembra', i: elegido, c: k}); };
      li.append(dibujoDe(k), v, b); lista.append(li);
    }
  }
  const regaron = (m) => { toast(`${m.name} regó tu ${CULTIVOS[m.c].nom.toLowerCase()}`, true); sonar('brillo', {vol: 0.5}); };
  return {poner, cult, cosecha, regaron, paso, extra, armaEspanta, encima, tocar, hoja};
}
