// El plato del fogón dentro del calabozo: lo que hace mientras dura la bajada, y los ingredientes que sueltan los monstruos.
// Los números están en plaza-fogon.mjs (`ef` de cada plato y CAE); aquí solo se aplican. calabozo.js pasa sus manos en `J`.
import {platoFogon, esRaro, suelta, ING, INGREDIENTES, TOPE_PISO, DE_MUERTE} from './plaza-fogon.mjs';
const RUTA = './plaza/fogon/', V = '?v=1';
let arte = null; const traer = () => { // la misma hoja de dibujos de la cocina
  if (arte) return arte; arte = {im: null, m: null}; const im = new Image(); im.onload = () => { arte.im = im; }; im.onerror = () => {}; im.src = RUTA + 'cosas.png' + V;
  fetch(RUTA + 'cosas.json' + V).then((r) => r.json()).then((m) => { arte.m = m; }).catch(() => {}); return arte;
};
const suma = (o) => Object.values(o || {}).reduce((a, n) => a + n, 0);

export const pideCorazon = (pl) => Math.max(0, -(platoFogon(pl?.k)?.ef.max || 0)); // los corazones que se lleva el plato

export function crearPlato(J) {
  let pl = null, E = {}, revivio = false, matados = 0, hipoT = 0, sequia = 0, junta = {}, nubes = [], mechas = [], caen = [], suben = [], conocidos = null, avisa = 0, llego = 0;
  const A = traer(), yo = () => J.yo(), vive = () => J.vivo();
  const icono = (c, n, x, y, e, centro = true) => { const q = A.im && A.m?.[n]; if (!q) return false; const [sx, sy, w, h, ox, oy] = q; c.drawImage(A.im, sx, sy, w, h, Math.round(x - (centro ? ox * e : 0)), Math.round(y - (centro ? oy * e : 0)), w * e, h * e); return true; };
  // empuja o marea a un monstruo; en grupo, el invitado se lo pide al anfitrión
  function toca(e, a, emp, marea) {
    if (e.jefe || e.muerto) return;
    if (J.host()) { if (emp) { e.kx = Math.cos(a) * emp * 12; e.ky = Math.sin(a) * emp * 12; } if (marea) e.mareoT = J.clock() + 1500; }
    else if (e.id != null) J.evento({k: 'dn', id: e.id, d: 0, a: Math.round(a * 100) / 100, emp, ex: marea ? {z: 1} : undefined});
    if (marea) { e.mareoT = J.clock() + 1500; J.vfx('mareo', e.x, e.y - 22 * (e.esc || 1), 0.5, {sigue: e, loop: true, hasta: () => J.clock() < e.mareoT && !e.muerto}); }
  }
  const POLVORA = {quien: 't:plato'}; // si te mata tu propia cena, que se sepa
  const mia = (e) => J.clock() - (e.mioT ?? -1e9) < 1200; // la baja es tuya si tu golpe fue de los últimos

  const P = {
    get ef() { return E; }, k: () => pl?.k || null,
    dano: () => E.dano || 1, crit: () => E.crit || 0, monedas: () => E.monedas || 1, tienda: () => E.tienda || 1, espera: () => E.rodarEspera || 1, lejos: () => E.rodarLejos || 1, carga: () => E.espCarga || 1,
    golpe: () => E.golpe || 0, balas: () => E.balas || 1, mapa: () => !!E.mapa, ciego: () => !!E.ciego,
    contra: (e) => (e.jefe ? E.jefe || 1 : E.resto || 1),
    cura: (k) => (k === 'huevo' ? 1 : E.cura ?? 1), ayuna: (k) => !!E.ayuno && (k === 'corazon' || k === 'medio'),

    // la partida llegó. nueva: recién se baja (no es una retomada), y ahí van las cosas de una sola vez
    empieza(m, otra, nueva) {
      pl = m.pl && platoFogon(m.pl.k) ? m.pl : null; E = pl ? platoFogon(pl.k).ef : {}; if (otra) { revivio = false; matados = 0; }
      junta = {}; for (const [p, l] of Object.entries(m.jun || {})) junta[p] = {...l}; nubes = []; mechas = []; caen = []; suben = []; hipoT = 0; avisa = pl ? (nueva ? 2 : 1) : 0; if (!pl || !nueva) return;
      if (E.empieza) yo().hp = E.empieza;
      if (pl.g) yo().cristal = Math.min(2, (yo().cristal || 0) + DE_MUERTE.cristal);
    },
    entra() { // ya se abrió la primera sala: el nombre del plato y, si es Lo de siempre, a elegir
      if (llego) { llego = 0; J.despues(700, () => { J.flotar('+1', yo().x, yo().y - 24, '#bfe3ff'); J.son('g-curar', 0.5, 1.3); }); }
      if (!avisa) return; const Q = platoFogon(pl.k), primera = avisa === 2; avisa = 0;
      J.despues(1900, () => { if (vive()) { J.flotar(Q.nom, yo().x, yo().y - 34, esRaro(pl.k) ? '#a9c46a' : '#ffb27a', true); J.son('g-curar', 0.35, 0.8); } });
      if (primera && E.bendicion) J.despues(2900, () => J.elegir(991, E.bendicion, Q.nom));
    },
    piso() { if (E.cristalPiso) { const y = yo(); if ((y.cristal || 0) < 2) { y.cristal = (y.cristal || 0) + E.cristalPiso; llego = 1; } } },

    // ── tus golpes ──
    marca(e) { e.mioT = J.clock(); },
    veneno: () => !!E.veneno && Math.random() < E.veneno,
    especial() { // la Paila cobra al usarla, pero nunca el último
      if (!E.espCuesta) return; const y = yo(); if (y.hp - E.espCuesta < 0.5) return;
      y.hp -= E.espCuesta; J.flotar('−½', y.x, y.y - 24, '#ff8a5a'); J.brillo('brasa', y.x, y.y - 4, 0.5, {ms: 26});
    },
    rodo() { if (E.gas) nubes.push({x: yo().x, y: yo().y - 3, t0: J.clock(), ya: new Set(), s: Math.random() * 9}); },

    // ── te pegan ──
    herido() {
      const y = yo();
      if (E.bota) { const n = Math.min(J.oro(), E.bota); if (n > 0) { J.paga(n); J.flotar(`−${n}`, y.x + 10, y.y - 20, '#6fc3ff'); J.audio('moneda', {vol: 0.5, rate: 0.7}); for (let i = 0; i < 5; i++) J.brillo('estrellaOro', y.x + Math.cos(i * 1.3) * 11, y.y - 10 + Math.sin(i * 1.3) * 7, 0.4, {ms: 20, tras: i * 30}); } }
      if (E.eructo && y.hp > 0) { J.fx('onda', {x: y.x, y: y.y - 2, dur: 340, R: 52}); J.son('ogru', 0.8, 0.7); J.flotar('burp', y.x, y.y - 26, '#b9d56a'); for (const e of J.objetivos()) if (Math.hypot(e.x - y.x, e.y - y.y) < 58) toca(e, Math.atan2(e.y - y.y, e.x - y.x), 15, false); }
    },
    levanta() { // Caldo de nadie: una vez por bajada
      if (!E.revive || revivio) return false; const y = yo(), t = J.clock(); revivio = true; y.hp = Math.min(y.max, E.revive); y.inv = t + 2200;
      J.lento(0.25, 900); J.tiembla(8); J.son('fanfarria', 0.7); J.flotar('Nadie se levantó', y.x, y.y - 34, '#e9e0c8', true); J.brillo('ondaOro', y.x, y.y - 8, 1, {crece: 2.2, ms: 16}); for (let i = 0; i < 7; i++) J.brillo('humo', y.x + Math.cos(i * 0.9) * 18, y.y - 8 + Math.sin(i * 0.9) * 11, 0.6, {ms: 32, tras: i * 40});
      for (const e of J.objetivos()) if (Math.hypot(e.x - y.x, e.y - y.y) < 60) toca(e, Math.atan2(e.y - y.y, e.x - y.x), 12, false);
      return true;
    },

    // ── las bajas ── corre en la pantalla de cada uno: cada quien junta lo suyo
    baja(e) {
      if (e.prac || J.practica()) return;
      const t = J.clock(), y = yo();
      if (e.jefe && !e.semi) P.suelta('sal', e.x, e.y - 10); else if (!e.jefe) { const i = suelta(e.k, sequia); if (i && suma(junta[J.piso()]) < TOPE_PISO) { sequia = 0; P.suelta(i, e.x, e.y - 6); } else sequia++; }
      if (e.jefe || !mia(e) || !vive()) return;
      if (E.revienta) mechas.push({x: e.x, y: e.y, t0: t, en: t + 380});
      if (E.hambre && ++matados % E.hambre === 0 && y.hp < y.max) { y.hp = Math.min(y.max, y.hp + 0.5); J.flotar('+½', y.x, y.y - 24, '#ff8a9a', true); J.son('g-curar', 0.5, 0.9); }
    },
    suelta(k, x, y) { // se cuenta altiro (si se corta la luz, ya es tuyo); el dibujo salta y después vuela hacia ti
      const p = J.piso(), l = junta[p] ||= {}; if (k === 'sal' && l.sal) return; l[k] = (l[k] || 0) + 1;
      J.enviar('junta' + p, {t: 'calabozoJunta', id: J.run(), piso: p, l: {...l}});
      const a = Math.random() * 7; caen.push({k, x, y, z: 6, vx: Math.cos(a) * 34, vy: Math.sin(a) * 20, vz: 120, t0: J.clock(), va: 60});
    },
    recibido(m, pend) { const q = pend['junta' + m.piso]; if (q && (m.n ?? 0) >= suma(q.m.l)) delete pend['junta' + m.piso]; },

    paso(dt) {
      const t = J.clock(), y = yo();
      for (const o of caen) {
        if (t - o.t0 < 620 || !vive()) { o.x += o.vx * dt; o.y += o.vy * dt; o.vz -= 380 * dt; o.z = Math.max(0, o.z + o.vz * dt); if (o.z === 0) { o.vz = o.vz < -40 ? -o.vz * 0.42 : 0; o.vx *= 0.8; o.vy *= 0.8; } [o.x, o.y] = J.dentro(o.x, o.y); continue; }
        o.va += 620 * dt; const dx = y.x - o.x, dy = y.y - 6 - o.y, d = Math.hypot(dx, dy) || 1, v = Math.min(d, o.va * dt); o.x += dx / d * v; o.y += dy / d * v; o.z *= 0.9;
        if (d < 8) { o.fin = 1; suben.push({k: o.k, t0: t, dx: [0, 11, -11, 22, -22][suben.length % 5]}); J.audio('recoger', {vol: 0.5, rate: 0.9 + INGREDIENTES[o.k].q * 0.08}); if (nuevo(o.k)) J.flotar(INGREDIENTES[o.k].nom, y.x, y.y - 44, '#ffe3b8'); }
      }
      caen = caen.filter((o) => !o.fin); suben = suben.filter((o) => t - o.t0 < 900);
      for (const n of nubes) for (const e of J.objetivos()) if (!e.jefe && !n.ya.has(e) && Math.hypot(e.x - n.x, e.y - n.y) < 30 + (e.r || 0)) { n.ya.add(e); toca(e, 0, 0, true); }
      nubes = nubes.filter((n) => t - n.t0 < 1500);
      for (const b of mechas) if (t >= b.en) { b.fin = 1; J.pieza('explosion', 'fuego', b.x, b.y - 8, 26, 430); J.pieza('onda', 'fuego', b.x, b.y, 32, 320); J.son('g-explosion', 0.4, 1.35); J.tiembla(3);
        for (const e of J.objetivos()) if (Math.hypot(e.x - b.x, e.y - b.y) < 30 + (e.r || 0)) { P.marca(e); J.danar(e, J.fuerza() * E.revienta, Math.atan2(e.y - b.y, e.x - b.x), 7); }
        if (vive() && Math.hypot(y.x - b.x, y.y - b.y) < 24) J.herirme(0.5, {...POLVORA, x: b.x, y: b.y}); }
      if (mechas.length) mechas = mechas.filter((b) => !b.fin);
      if (E.hipo && vive() && J.peleando()) { hipoT ||= t + E.hipo * 0.6; if (t > hipoT) { hipoT = t + E.hipo * (0.75 + Math.random() * 0.5); const a = Math.random() * 7; y.kx = Math.cos(a) * 175; y.ky = Math.sin(a) * 130; J.flotar('¡hic!', y.x, y.y - 28, '#c9c4d6'); J.audio('cloc', {vol: 0.6, rate: 1.7}); J.brillo('humo', y.x, y.y, 0.4, {ms: 24}); } }
    },

    // ── dibujo ──
    enCola(cosas, c) {
      for (const o of caen) cosas.push({y: o.y, d: () => { if (o.z < 5) J.sombra(o.x, o.y, 4); icono(c, 'i_' + o.k, o.x, o.y - o.z - 5, 0.5); }});
      for (const n of nubes) cosas.push({y: n.y + 6, d: () => nube(c, n)});
      for (const b of mechas) cosas.push({y: b.y + 1, d: () => mecha(c, b)});
    },
    encima(c) { const y = yo(), t = J.clock(); suben.forEach((o) => { const k = (t - o.t0) / 900; if (k < 0) return; c.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; icono(c, 'i_' + o.k, y.x + o.dx, y.y - 30 - Math.min(1, k * 2.2) * 9, 0.5); c.globalAlpha = 1; }); },
    icono(c, x, y, k) { return !!pl && icono(c, 'p_' + pl.k, x, y, k / 2, false); }, // en la fila de las bendiciones, siempre primero
    ficha() { // para la pantalla de muerte: qué habías comido
      const q = pl && A.im && A.m?.['p_' + pl.k]; if (!q) return null; const Q = platoFogon(pl.k), c = document.createElement('canvas'); c.width = q[2]; c.height = q[3]; c.getContext('2d').drawImage(A.im, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]);
      return {k: 'plato', nom: Q.nom, txt: `${Q.bien(E)} ${Q.mal(E)}`, nivel: 0, ic: c, col: esRaro(pl.k) ? '#a9c46a' : '#ffb27a'};
    },
    prueba: {caen: () => caen, junta: () => junta, pon(k, g = 0) { pl = {k, g}; E = platoFogon(k)?.ef || {}; }, mechas: () => mechas, nubes: () => nubes, revivio: () => revivio},
  };
  function nuevo(k) { // el nombre sale solo la primera vez en la vida
    try { conocidos ||= new Set(JSON.parse(localStorage.getItem('pz-ingredientes') || '[]')); } catch { conocidos ||= new Set(ING); }
    if (conocidos.has(k)) return false; conocidos.add(k); try { localStorage.setItem('pz-ingredientes', JSON.stringify([...conocidos])); } catch { /* sin memoria del navegador */ } return true;
  }
  const VERDES = ['#3f5a34', '#6d8a3e', '#a5bd5c'];
  function nube(c, n) {
    const k = (J.clock() - n.t0) / 1500, abre = Math.min(1, k * 5), va = k > 0.65 ? (1 - k) / 0.35 : 1;
    for (let v = 0; v < 3; v++) { c.globalAlpha = va * [0.4, 0.5, 0.55][v]; c.fillStyle = VERDES[v]; for (let i = 0; i < 7; i++) { const a = i * 0.9 + n.s + k * 1.4, d = abre * (12 + (i % 3) * 7), r = Math.round((8 - v * 2.4) * (0.7 + 0.3 * Math.sin(i * 2.1 + k * 9))), x = Math.round(n.x + Math.cos(a) * d - v), y = Math.round(n.y - 4 + Math.sin(a) * d * 0.55 - v * 2 - k * 5); if (r < 1) continue; c.fillRect(x - r, y - r + 2, r * 2, r * 2 - 4); c.fillRect(x - r + 2, y - r, r * 2 - 4, r * 2); } }
    c.globalAlpha = 1;
  }
  function mecha(c, b) { // la chispa que baja por la mecha: avisa sola que hay que correrse
    const k = Math.min(1, (J.clock() - b.t0) / (b.en - b.t0)), x = Math.round(b.x), y = Math.round(b.y - 4), f = Math.round((1 - k) * 8);
    c.fillStyle = '#2a1d22'; c.fillRect(x - 3, y - 3, 7, 6); c.fillRect(x - 2, y - 4, 5, 8); c.fillStyle = '#5a3a3a'; c.fillRect(x - 2, y - 3, 2, 2); c.fillStyle = '#c9a06a'; c.fillRect(x + 1, y - 4 - f, 1, f + 1);
    c.fillStyle = Math.floor(J.clock() / 50) % 2 ? '#fff3a0' : '#ff7a2a'; c.fillRect(x, y - 6 - f, 3, 3); c.fillRect(x + 1, y - 7 - f, 1, 5);
  }
  return P;
}
