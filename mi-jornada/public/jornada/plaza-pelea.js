// La pelea de La Plaza y de todo lo de afuera, en el navegador: lo que haces, lo que se ve y lo que se siente, igual que en el
// calabozo. Las reglas están en plaza-pelea.mjs (las usa también el servidor) y las maniobras son las mismas del calabozo
// (calabozo-maniobra.mjs); aquí solo se les prestan las manos: quién está a tiro, cómo avisarle al servidor y cómo se dibuja.
// El servidor decide los golpes, las balas y las especiales. Una maniobra la calcula quien la hace y el servidor la revisa ('mh').
import * as PEL from './plaza-pelea.mjs?v=2';
import {FAM, cargaLlena} from './plaza-armas.mjs';
import {TEMPLATES} from './plaza-catalog.mjs';
import {geoGolpe, tocaGolpe, pesoGolpe, vigente, ESQUIVE, SALIDA, haySalida, pausaGolpe, CULATA, pegado, danoCulata, RELEVO, cierraCombo, hayRelevo} from './calabozo-combate.mjs?v=4';
import {crearManiobras, poseManiobra, armaManiobra, poseArma, GLIFOS} from './calabozo-maniobra.mjs?v=2';
import {HACHA, lanzarHacha, llamarHacha, clavarHacha, pasoHacha, imanHacha, blancoHacha, caeHacha, presaHacha, saltarHacha} from './calabozo-hacha.mjs?v=2';
import {crearBrazo, poseHacha} from './calabozo-brazo.mjs?v=1';
import {dibujarGolpe, dibujarEstallido, dibujarOnda} from './calabozo-golpe.mjs?v=6';
import {dibujarEfecto as dibujarPieza, sumarPieza, piezasDe, dibujarHaz, css as cssFx, GAMAS} from './calabozo-efectos.mjs?v=1';
import {dibujarHelado, dibujarQuema, dibujarVeneno} from './calabozo-estados.mjs?v=1';
import {crearSonidoArmas, sonidoSale, sonidoDuro} from './armas-sonido.mjs?v=1'; // las grabaciones del calabozo, por tipo de arma
import * as SK from './plaza-sk.js?v=4';

const ESTRELLA = ['....o....', '...oyo...', 'ooooyoooo', 'oyyyyyyyo', '.oyyyyyo.', '..oyyyo..', '.oyyoyyo.', 'oyo...oyo', 'oo.....oo'];
const LANZA = ['.oooo....', 'oyyyyoo..', 'oyyyymmo.', 'oyyyommmo', '.oyoommo.', '..oommo..', '..ommo...', '.ommo....', '.ooo.....'];
const VUELVE = ['...o.....', '..oyo....', '.oyyoooo.', 'oyyyyyyyo', '.oyyoooyo', '..oyo.oyo', '...o..oyo', '..ooooyyo', '..oyyyoo.'];
const LEJANAS = new Set(['hl', 'hc', 'hv', 'hp', 'ha']);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100, sal = (k) => 1 - (1 - clamp(k, 0, 1)) ** 3;

// D: lo que presta plaza.js (estado, dibujo, sonido, avisos y red). Ver dónde se crea.
export function crearPelea(D) {
  const {S, G, meP, send, SOMBRAS, COSAS} = D, brazo = crearBrazo({G}), now0 = () => performance.now();
  let fxs = [], difs = [], nubes = [], t = now0(), dtF = 0, turno = 0, guarda = null, ticHasta = 0, ticT = 0;
  const despues = (ms, f) => difs.push({t: now0() + ms, f});

  // ---------- efectos: los del calabozo ----------
  const ponPieza = (p) => sumarPieza(fxs, {k: 'pieza', t0: now0(), s: Math.floor(Math.random() * 4), ...p});
  const elDe = (w) => TEMPLATES[w?.k]?.el || null;
  const gamaDe = (el) => (GAMAS[el] ? el : 'acero'), gamaEl = () => gamaDe(elDe(S.weapon));
  const fxAdd = (k, o) => {
    if (k === 'trozos') return ponPieza({pieza: 'trozos', gama: 'polvo', R: 16, dur: 420, x: o.x, y: o.y});
    if (k === 'impacto') return ponPieza({pieza: 'chispa', gama: gamaEl(), R: 9, dur: 240, x: o.x, y: o.y});
    fxs.push({k, t0: now0(), ...o});
  };
  const brillo = (n, x, y, esc = 1, o = {}) => { for (const p of piezasDe('b', n, esc, o.crece)) ponPieza({...p, gama: n === 'lunaAzul' ? gamaEl() : p.gama, dur: p.dur || Math.max(400, (o.ms || 80) * 5), x, y, t0: now0() + (o.tras || 0), sigue: o.sigue, dx: o.sigue ? x - o.sigue.x : 0, dy: o.sigue ? y - o.sigue.y : 0}); };
  const vfx = (n, x, y, esc = 1, o = {}) => { for (const p of piezasDe('v', n, esc)) ponPieza({...p, x, y, sigue: o.sigue, dx: o.sigue ? x - o.sigue.x : 0, dy: o.sigue ? y - o.sigue.y : 0, loop: !!o.loop, hasta: o.hasta}); };
  const ultimo = {}; let voces = 0, foco = 1; // foco: qué tan cerca está lo que suena
  const SONA = crearSonidoArmas(D.Audio), oye = (o = {}) => ({...o, vol: (o.vol ?? 1) * foco}), calla = () => S.cal || foco < 0.03;
  const suena = {sale: (fam, es, o) => { if (!calla()) SONA.sale(fam, es, oye(o)); }, pega: (fam, es, o) => { if (!calla()) SONA.pega(fam, es, oye(o)); }, toca: (n, o) => { if (!calla()) SONA.toca(n, oye(o)); }, muro: (fam) => { if (!calla()) SONA.muro(fam, foco); }, tensa: () => { if (!calla()) SONA.tensa(); }};
  // los nombres viejos que usan las especiales y las maniobras caen en la grabación que toca
  const DE_ARMA = {corte: (vol, rate) => suena.toca(PEL.esDeLejos(famY()) ? 'espada' : sonidoSale(famY(), PEL.estiloDe(arma())), {vol: vol * 1.3, rate, antes: 22}), corte_fuerte: (vol, rate) => suena.toca(famY() === 'hacha' ? 'hacha' : 'pesada', {vol: vol * 1.2, rate, antes: 30}), aflecha: (vol, rate) => suena.toca('arco', {vol, rate}), cuerda: () => suena.tensa(), 'g-desvio': (vol, rate) => suena.toca('choque', {vol, rate}), 'g-explosion': (vol, rate) => suena.toca('revienta', {vol, rate})};
  function son(n, vol = 1, rate = 1) {
    if (S.cal) return; if (DE_ARMA[n]) { DE_ARMA[n](vol, rate); return; } const A = D.Audio, b = A.files?.['cal:' + n], c = A.ctx, ahora = now0(); vol *= foco;
    if (!A.sfxOn || !b || c?.state !== 'running' || vol < 0.02 || ahora - (ultimo[n] ?? -1e9) < 70 || voces >= 10) return; ultimo[n] = ahora; voces++;
    const src = c.createBufferSource(), g = c.createGain(); src.buffer = b; src.playbackRate.value = rate; g.gain.value = Math.min(1, vol); src.connect(g).connect(c.destination); src.onended = () => { voces--; }; src.start();
  }
  const conFoco = (x, y, f) => { const antes = foco; foco = D.cerca(x, y); try { f(); } finally { foco = antes; } };
  const pausa = (ms) => { const a = now0(); if (S.stopUntil < a) S.stopT = a; S.stopUntil = Math.max(S.stopUntil, a + ms); };
  const tiembla = (n) => D.shake(Math.min(6, n * 0.6), 90 + n * 22);

  // ---------- quién eres y qué llevas ----------
  const arma = () => S.weapon || null, fuera = () => !!hacha && hacha.st !== 'alza'; // el hacha anda volando: peleas a puños
  const famA = () => PEL.famArma(arma()), famY = () => (fuera() ? 'puño' : famA());
  const wY = () => (fuera() ? {...arma(), fam: 'puño', manos: 1} : arma());
  const ESPERA = () => PEL.esperaPelea(wY(), S.stats || {}), rodarMs = () => D.rodarEspera(S.stats || {});
  const vivo = () => { const me = meP(); return !!me && S.mode === 'game' && !S.cal && !(me.ko && now0() >= me.ko.start) && !D.quieto(); };
  const lleno = () => !!S.esp && S.esp.n >= S.esp.max;
  // el jugador, como lo esperan las maniobras: moverse choca con las paredes de la plaza
  const Y = {serie: 0, golpeT: -1e9, salidaT: 0, rodarT: -1e9, esquivoT: -1e9, filoHasta: -1e9, inv: -1e9, quieto: 0, lanzado: null, carga: null, lado: 1, amHasta: 0,
    get x() { return meP()?.x ?? 0; }, set x(v) { const me = meP(); if (me && D.walkable(S.map, v, me.y)) me.x = v; },
    get y() { return meP()?.y ?? 0; }, set y(v) { const me = meP(); if (me && D.walkable(S.map, me.x, v)) me.y = v; },
    get a() { return S.mira; }, set a(v) { S.mira = v; const me = meP(); if (me) me.swingA = v; }, get flip() { return !!meP()?.flip; }, set flip(v) { const me = meP(); if (me) me.flip = v; },
    get hp() { return vivo() ? 1 : 0; }, get energia() { return D.energiaAhora(now0()); }, set energia(v) { const e = Math.max(0, v); gasto += Math.max(0, this.energia - e); S.energia = {...(S.energia || {max: S.combat?.energia || 100}), e, at: now0()}; },
    get amparo() { return this.amHasta; }, set amparo(v) { if (v > this.amHasta) { this.amHasta = v; amAviso = v; } },
    get rodar() { const me = meP(); return me?.rodar && now0() - me.rodar.t0 < 260 ? me.rodar : null; }};
  let gasto = 0, amAviso = 0;

  // ---------- a quién le puede llegar ----------
  const JO = {jefe: 1, id: 'jefe', esc: 1, r: D.JEFE.radio, get x() { return S.jefe?.x ?? -999; }, get y() { return (S.jefe?.y ?? -999) - 6; }, get muerto() { return !S.jefe || !!S.jefe.muerto || S.map !== D.JEFE.map; }};
  const gente = new Map(), muñecos = Object.entries(D.MUNECOS).map(([k, [x, y]]) => ({prac: 1, id: 'm-' + k, k, x, y, r: 7, esc: 1, hp: 1}));
  let conocidos = new Set();
  function preparar(o) { if (o.r === undefined) { o.esc = (SOMBRAS[o.k]?.escala || 1) * (o.el ? 1.4 : 1); o.r = PEL.RADIO.monstruo(o.esc); } return o; }
  function objetivos(personas = true) {
    const l = []; for (const o of S.sombras.values()) l.push(preparar(o)); if (!JO.muerto) l.push(JO); if (S.map === 'plaza') l.push(...muñecos);
    const me = meP(); if (personas && me && !me.tranquilo) for (const p of S.players.values()) { if (p.id === S.me || p.tranquilo || p.ko) continue; let g = gente.get(p.id); if (!g || g.p !== p) gente.set(p.id, g = {p, persona: 1, id: p.id, r: 6, esc: 1, get x() { return p.x; }, set x(v) {}, get y() { return p.y; }, set y(v) {}, get muerto() { return !S.players.has(p.id) || !!p.ko; }}); l.push(g); }
    return l;
  }
  const alto = (e) => e.y - 8 * (e.esc || 1);
  const levanta = (e) => !e.jefe && !e.persona && !e.prac && !e.muerto && !e.el && !!SOMBRAS[e.k] && !SOMBRAS[e.k].cri && !PEL.pesado(SOMBRAS[e.k].hp);
  const choca = (x, y) => !D.walkable(S.map, x, y + 8);
  const enLinea = (x0, y0, a, largo, ancho, fn) => { for (const e of objetivos()) { const dx = e.x - x0, dy = alto(e) - y0, lo = dx * Math.cos(a) + dy * Math.sin(a); if (lo > -6 && lo < largo && Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)) < ancho + e.r) fn(e, lo); } };

  // ---------- lo que se le cuenta al servidor ----------
  let lote = [], loteT = 0, evs = [], evT = 0, presos = new Set(), mlT = 0;
  function enviar() {
    const a = now0(); let mov = false; const flush = () => { if (!mov) { mov = true; D.flushMove(a, true); } };
    if ((lote.length || gasto >= 4) && a - loteT >= 30) { flush(); loteT = a; const h = lote.splice(0, 14); send({t: 'mh', h: h.map((q) => [q.id, r2(q.d), r2(q.a), Math.round(q.emp), Math.round(q.au), (q.ch ? 1 : 0) | (q.fu ? 2 : 0) | (q.hi ? 4 : 0)]), ...(gasto >= 1 ? {en: Math.round(gasto)} : {})}); gasto = 0; }
    if ((evs.length || amAviso > a) && a - evT >= 32) { evT = a; const am = Math.round(amAviso - a); amAviso = 0; send({t: 'mv', e: evs.splice(0, 4), ...(am > 0 ? {am} : {})}); }
    if (a - mlT >= 60) { // los que llevas en andas o a rastras
      const van = [...S.sombras.values()].filter((o) => o.enMano), l = van.map((o) => [o.id, Math.round(o.x), Math.round(o.y)]); for (const o of presos) if (!o.enMano && !o.muerto) { l.push([o.id, Math.round(o.x), Math.round(o.y), 1]); o.tx = o.x; o.ty = o.y; o.sueltoT = a; }
      presos = new Set(van); if (l.length) { mlT = a; flush(); send({t: 'ml', l: l.slice(0, 4)}); }
    }
  }
  let fuerteYa = false;
  function danar(e, d, a, emp = 0, chico = false) {
    if (!e || e.muerto || !(d > 0)) return; if (e.prac) { golpeMuneco(e, d, a, !chico && d >= 1.5); return; }
    lote.push({id: e.id, d, a: a || 0, emp, au: 0, ch: chico, fu: fuerteYa}); 
  }
  function aturde(e, ms) { if (!e || e.muerto || e.jefe) return; const q = lote.findLast((x) => x.id === e.id); if (q) q.au = Math.max(q.au, ms); }
  const evento = (o) => { if (evs.length < 24) evs.push(o); };
  function rompeEn(x, y, r) { for (const c of S.cosas.values()) if (!COSAS[c.k]?.recurso && Math.hypot(c.x - x, c.y - 6 - y) < r + 6 && now0() - (c.romT || 0) > 250) { c.romT = now0(); lote.push({id: c.id, d: 1, a: 0, emp: 0, au: 0, ch: true}); } }
  // los muñecos del patio: no se rompen, pero acusan el golpe y dicen cuánto pegaste
  function golpeMuneco(m, mult, a, fuerte = false, culata = false) {
    const CB = PEL.combate(arma(), S.stats || {}), crit = Math.random() < CB.critProb, d = r1(PEL.danoPelea(wY()) * mult * CB.dano * (crit ? CB.critDano : 1)), y = m.y - 9;
    D.mecer(m.k); D.numDano(d, m.x + (Math.random() - 0.5) * 6, m.y - 26, crit, m); fxAdd('estallido', {x: m.x - Math.cos(a) * 3, y, dur: crit || fuerte ? 230 : 160, a, q: arma()?.q ?? 0, el: elDe(arma()), fuerte: crit || fuerte, s: 1, sem: Math.random() * 6});
    ponPieza({pieza: 'trozos', gama: 'polvo', R: 9, dur: 360, x: m.x, y: m.y - 14}); suena.pega(culata ? 'culata' : famY(), PEL.estiloDe(arma()), {fuerte, crit}); pausa(pausaGolpe(pesoGolpe(famY(), PEL.estiloDe(arma())), crit, now0() - (m.golpeT || 0))); m.golpeT = now0();
  }

  // ---------- las maniobras: las mismas del calabozo ----------
  const balasMias = () => { const l = [], a = now0(); for (const [id, b] of S.balas) { if (b.por !== S.me || b.luna) continue; const [x, y, fin] = D.posBala(b, a); if (fin) continue; const v = b.vista ||= {mia: true, a: b.a, get fin() { return this._f; }, set fin(q) { this._f = q; if (q) S.balas.delete(id); }}; v.x = x; v.y = y - 9; v.vx = Math.cos(b.a) * b.v; v.vy = Math.sin(b.a) * b.v; v.t0 = b.t0; l.push(v); } return l; };
  let flechas = []; // las flechas con cuerda del arco: las vuela el navegador
  const mover = (a, d, ms, altura = 0, p = meP()) => { if (p) p.mov = {t0: now0(), dur: ms, dx: Math.cos(a) * d, dy: Math.sin(a) * d * 0.8, e: 0, alto: altura}; };
  function aterrizar(a, pesado, x, y, p = meP(), remoto = false) {
    if (!p) return; x ??= p.x + Math.cos(a) * 9; y ??= p.y + Math.sin(a) * 5; if (!pesado) fxAdd('onda', {x, y, dur: 260, R: 15}); else if (remoto) fxAdd('onda', {x, y, dur: 340, R: 34});
    p.cae = now0(); son('jpisa', pesado ? 0.55 : 0.35, pesado ? 0.9 : 1.2); if (!remoto) { tiembla(pesado ? 4 : 3); if (pesado) pausa(45); }
  }
  const miraMan = () => { if (D.apunta() != null) return D.apunta(); const o = masCerca(190); return o ? Math.atan2(alto(o) - Y.y + 9, o.x - Y.x) : S.mira; };
  function masCerca(max) { let o = null, md = max; for (const e of objetivos(false)) { if (e.enMano) continue; const d = Math.hypot(e.x - Y.x, e.y - Y.y) - (e.jefe ? 12 : 0) + (e.prac ? 40 : 0); if (d < md) { md = d; o = e; } } return o; }
  const man = crearManiobras({yo: () => Y, clock: () => t, fam: () => famA(), F: () => ({dano: 1}), mult: () => 1, gama: () => (GAMAS[elDe(arma())] ? elDe(arma()) : famA() === 'baston' ? 'arcano' : 'acero'), gamaHielo: () => (['fuego', 'veneno', 'rayo', 'sombra', 'luz'].includes(elDe(arma())) ? elDe(arma()) : 'hielo'),
    arma: () => arma()?.k || '', dt: () => dtF, ritmo: () => Math.min(1.2, ESPERA() / PEL.esperaPelea(wY(), {})), puede: () => vivo() && !hacha, llena: lleno, primero: () => true, mira: miraMan, objetivos: () => objetivos(), balas: balasMias, amigos: () => S.players.values(), choca,
    X0: () => 0, X1: () => D.mapW(S.map), Y0: () => 0, Y1: () => D.mapH(S.map), danar, fuerte: (f) => { fuerteYa = true; try { f(); } finally { fuerteYa = false; } }, aturde, levanta, rompeEn, enLinea,
    hiela: (e, ms) => { if (e.jefe || e.muerto) return; aturde(e, ms); const q = lote.findLast((x) => x.id === e.id); if (q) q.hi = true; if (e.prac) brillo('bloqueHielo', e.x, e.y + 2, 0.75 * (e.esc || 1), {ms: 90, sigue: e}); },
    flecha: (a, d, alDar) => { const f = {x: Y.x + Math.cos(a) * 8, y: Y.y + Math.sin(a) * 8, a, v: 285, t0: now0(), vida: 900, d, alDar}; flechas.push(f); evento({k: 'tiro', x: r1(f.x), y: r1(f.y), a: r2(a)}); },
    fogonazo: (a) => { const F = FAM[famA()]; SK.fogonazo(Y.x, Y.y - 9, a, famA(), arma()?.q ?? 0, now0(), F.vel * 1.25, F.alcance * 1.4); const me = meP(); if (me) { me.swingAt = now0(); me.swingA = a; } },
    corte: (a, geo) => fxAdd('corte', {x: Y.x, y: Y.y - 9, a, combo: 3, dur: 300, es: null, geo, fam: 'espada', q: arma()?.q ?? 0, el: elDe(arma())}), cae: (a, x, y) => aterrizar(a, false, x, y),
    pieza: (n, g, x, y, R, dur) => ponPieza({pieza: n, gama: g, x, y, R, dur}), fx: fxAdd, vfx, brillo, son, sombra: (x, y, r) => { const c = D.ctx(); c.fillStyle = 'rgba(10,6,20,.32)'; c.beginPath(); c.ellipse(x, y, r, r * 0.4, 0, 0, Math.PI * 2); c.fill(); },
    impulso: (a, d, ms, altura = 0) => mover(a, d, ms, altura), despues: (ms, f) => despues(ms, () => { if (vivo()) f(); }), lento: (k, ms) => pausa(Math.min(80, ms * 0.35)), tiembla, pausa, evento});

  // ---------- el hacha que se lanza y vuelve ----------
  let hacha = null, hachaT = -1e9, hachaPide = -1e9, hachaDir = null, regresoT = -1e9, tirar = null;
  const manoYo = (p = meP()) => ({x: (p?.x ?? 0) + (p?.flip ? -5 : 5), y: (p?.y ?? 0) - 10});
  const blancosHacha = () => objetivos(false).map((e) => ({x: e.x, y: alto(e), r: e.r}));
  const guardarHacha = () => { hacha = null; };
  function miraHacha() {
    const m = manoYo(); if (tirar?.a != null) return imanHacha(tirar.a, m.x, m.y, blancosHacha()); if (D.apunta() != null) return D.apunta();
    const mov = D.rumbo(), o = blancoHacha(m.x, m.y, blancosHacha(), mov, choca); return o ? Math.atan2(o.y - m.y, o.x - m.x) : mov ?? S.mira;
  }
  function botonHacha(dir = null) {
    if (!vivo() || t < (Y.quieto || 0)) return;
    if (hacha) { const desde = hacha.st; if (!llamarHacha(hacha, t)) return; hacha.brava = 0; Y.a = Math.atan2(hacha.y - Y.y + 9, hacha.x - Y.x); Y.flip = Math.cos(Y.a) < 0; evento({k: 'hv'}); son('rodar', 0.5, 0.7); if (desde === 'clavada') son('g-crack', 0.35, 1.7); return; }
    if (t < hachaT + HACHA.espera || t - Y.golpeT < 200) { hachaPide = t; hachaDir = dir; return; }
    const a = dir ?? miraHacha(), m = manoYo(); hachaDir = null; Y.a = a; Y.flip = Math.cos(a) < 0; hachaPide = -1e9; hachaT = t; hacha = lanzarHacha(m.x, m.y, a, t);
    if (lleno()) { hacha.brava = 1; D.flushMove(t, true); send({t: 'especial', lz: 1, a: r2(a)}); S.esp = {...S.esp, n: 0}; brillo('ondaOro', Y.x, Y.y - 6, 0.35, {crece: 1.2, ms: 16}); D.ocultarPista(); }
    evento({k: 'hl', a: r2(a)});
  }
  function golpeHacha(e, m, a, emp, chico) { danar(e, m * PEL.MULT_LANZA, a, emp, chico); if (!chico) aturde(e, HACHA.clava); return false; }
  function clavadaEn(tipo) {
    const h = hacha; evento({k: 'hc', x: r1(h.x), y: r1(h.y), s: h.suelo ? 1 : 0, b: h.brava ? 1 : 0}); tiembla(tipo === 'carne' ? 4 : 3); pausa(tipo === 'carne' ? 60 : 35);
    if (tipo === 'carne') { son('dcorte', 0.7, 0.8); son('jpisa', 0.4, 1.1); } else { son('jpisa', 0.5, 1.4); son('g-crack', 0.45, 1.2); fxAdd('trozos', {x: h.x, y: h.y + (h.suelo ? 9 : 3)}); vfx('aterriza', h.x, h.y + 9, 0.4); }
    if (h.brava) { h.sig = t; h.fin = t + (h.quedan ?? HACHA.torbellino); son('corte_fuerte', 0.8); }
  }
  function apuntaBrava(h) { const l = objetivos(false).filter((e) => !e.prac); if (!l.includes(h.presa)) { const o = presaHacha(h.x, h.y, h.salto ? null : h.a, l.filter((e) => Math.hypot(e.x - h.x, e.y - h.y) < 230).map((e) => ({x: e.x, y: alto(e), e}))); h.presa = o?.e || null; h.hit.delete(h.presa); } h.meta = h.presa && {x: h.presa.x, y: alto(h.presa)}; }
  function vuelveSola(h) { if (!h.toco) send({t: 'especial', dev: 1, a: 0}); h.brava = 0; h.meta = null; llamarHacha(h, t); evento({k: 'hv'}); }
  function tickHacha(dt) {
    if (!hacha) { if (famA() === 'hacha' && t - hachaPide < 700 && t >= hachaT + HACHA.espera) botonHacha(hachaDir); return; }
    if (!vivo() || famA() !== 'hacha') { guardarHacha(); evento({k: 'ha'}); return; }
    const h = hacha; if (h.brava && (h.st === 'alza' || h.st === 'va')) apuntaBrava(h); else h.meta = null;
    if (Math.hypot(h.x - Y.x, h.y - Y.y) > 330 && h.st === 'clavada') { h.brava = 0; llamarHacha(h, t); evento({k: 'hv'}); }
    const st0 = h.st, r = pasoHacha(h, dt, t, manoYo(), choca);
    if (h.brava && (h.salto || h.st === 'clavada') && t > (h.av2 || 0)) { h.av2 = t + 200; evento({k: 'hp', x: r1(h.x), y: r1(h.y)}); }
    if (r === 'sale') { Y.serie = 0; Y.golpeT = t; mover(h.a, 5, 110); tiembla(2); son('corte_fuerte', 0.7, 0.75); son('rodar', 0.5, 1.2); if (h.pide) botonHacha(); }
    if ((h.st === 'va' || h.st === 'vuelve') && t > (h.zum || 0)) { h.zum = t + 110; son('corte', 0.3, h.st === 'va' ? 0.75 : 0.8 + h.u * 0.7); }
    if (st0 === 'va' || st0 === 'vuelve') {
      const ida = st0 === 'va', a = ida ? h.a : h.av ?? 0;
      for (const e of objetivos()) {
        if (h.hit.has(e) || Math.hypot(h.x - e.x, h.y - alto(e)) > e.r + HACHA.radio + 2) continue;
        h.hit.add(e); h.toco = 1; golpeHacha(e, ida ? HACHA.dano : HACHA.vuelta, a, ida ? 7 : 11, !!h.brava); vfx('crit', e.x, e.y - 8, 0.5); pausa(ida ? 45 : 30);
        const cae = !e.jefe && !e.persona && !e.prac && e.hp <= PEL.danoPelea(arma()) * PEL.MULT_LANZA * (ida ? HACHA.dano : HACHA.vuelta) * 0.95; // al que mata lo atraviesa y sigue
        if (ida && h.st === 'va' && !cae && (!h.brava || e === h.presa)) { clavarHacha(h, t, e); h.ex = clamp(h.x - e.x, -5, 5); h.ey = clamp(h.y - e.y, -14, -5); clavadaEn('carne'); break; }
      }
      rompeEn(h.x, h.y, 5);
    }
    if (r === 'muro' || r === 'suelo') { if (h.brava) vuelveSola(h); else clavadaEn(r); }
    if (h.st === 'clavada') {
      if (h.en) { const e = h.en; if (e.muerto) { h.en = null; if (h.brava) { h.quedan = h.fin - t; const hay = objetivos(false).some((o) => !o.prac && Math.hypot(o.x - h.x, o.y - h.y) < 230); if (h.quedan > 120 && hay) { saltarHacha(h, t); h.hit = new Set(); son('corte_fuerte', 0.6, 1.2); } else { h.toco = 1; vuelveSola(h); } } else { h.suelo = true; h.t = t; } } else { h.x = e.x + h.ex; h.y = e.y + h.ey; } }
      if (h.brava && h.st === 'clavada') { h.giro += dt * 26; if (t > h.fin) h.brava = 0; else if (t >= h.sig) { h.sig = t + 180; vfx('giro', h.x, h.y + 4, 0.8); son('corte', 0.45, 0.9); for (const e of objetivos()) { const dx = e.x - h.x, dy = e.y - h.y - 6; if (Math.hypot(dx, dy) < 42 + e.r) golpeHacha(e, 0.45, Math.atan2(dy, dx), 2, true); } } }
    }
    if (r === 'llega') {
      const a = h.av ?? 0; guardarHacha(); regresoT = t; Y.golpeT = Math.min(Y.golpeT, t - ESPERA()); Y.a = a + Math.PI; Y.flip = Math.cos(Y.a) < 0; mover(a, 4, 90); evento({k: 'ha'}); tiembla(4); pausa(45);
      const m = manoYo(); brillo('estrellaOro', m.x, m.y, 0.55, {ms: 16}); fxAdd('onda', {x: Y.x, y: Y.y, dur: 260, R: 18}); vfx('rodar', Y.x, Y.y, 0.5); son('g-desvio', 0.55, 0.75); son('jpisa', 0.55, 1.1);
    }
  }

  // ---------- atacar ----------
  let apretado = false, culataT = -1e9;
  const rodando = () => t < S.rodarUntil;
  function aCulata(a) {
    if (!PEL.esDeLejos(famY()) || !vivo() || rodando() || t < (Y.quieto || 0) || man.cargando() || man.ocupa() || (famA() === 'escopeta' && !man.recargando())) return null; return pegado(Y.x, Y.y, a, objetivos(false));
  }
  // Cambiar de arma: si lo haces justo al cerrar un combo, la que entra pega al tiro y más fuerte (relevo). El arma nueva llega con el aviso
  // del servidor; hasta entonces el botón de atacar espera guardado.
  let cierreT = -1e9, relevoHasta = -1e9, libreT = -1e9, serieP = 0, cambio = null;
  const usaRelevo = (a) => { const si = t < relevoHasta; relevoHasta = -1e9; if (si) { fxAdd('estallido', {x: Y.x + Math.cos(a) * 12, y: Y.y - 9 + Math.sin(a) * 12, dur: 220, a, q: arma()?.q ?? 0, el: elDe(arma()), fuerte: true, s: 1.1, sem: 2}); son('corte_fuerte', 0.7, 0.9); tiembla(3.5); } return si; };
  const cambiando = () => { if (cambio && (arma() !== cambio.w || t > cambio.t + 450)) cambio = null; return !!cambio; };
  function cambia() { // devuelve si se puede cambiar ahora
    if (!vivo() || cambiando() || man.cargando() || man.ocupa()) return false; const listo = hayRelevo(t, cierreT), falta = Math.max(Y.golpeT + ESPERA(), libreT); S.carga = null; Y.serie = 0; serieP = 0; cambio = {w: arma(), t};
    if (listo) { cierreT = -1e9; relevoHasta = t + RELEVO.dura; libreT = -1e9; Y.golpeT = -1e9; Y.quieto = 0; guarda = null; son('corte_fuerte', 0.35, 1.6); } else libreT = falta; return true;
  }
  function culatazo(e) {
    if (t - culataT < CULATA.espera || t - Y.golpeT < CULATA.tras) return; const me = meP(), a = Math.atan2(e.y - Y.y, e.x - Y.x), w = arma();
    const relevo = usaRelevo(a); culataT = Y.golpeT = t; guarda = null; turno++; S.carga = null; Y.lado *= -1; Y.a = a; Y.flip = Math.cos(a) < 0; me.swingAt = t; mover(a, 5, 100);
    D.flushMove(t, true); send({t: 'hit', cu: 1, a: r2(a)}); dibujaCulata(me, a, Y.lado, w); suena.toca('puno', {vol: 1.2, rate: 0.85, antes: 22});
    if (e.prac) golpeMuneco(e, danoCulata(PEL.danoPelea(w), PEL.esperaPelea(w, {}), FAM[famA()].perdigones || 1) / PEL.danoPelea(w) * (relevo ? RELEVO.fuerza : 1), a, relevo, true);
  }
  function dibujaCulata(p, a, lado, w) { fxAdd('corte', {x: p.x, y: p.y - 9, a, combo: lado > 0 ? 1 : 2, dur: 210, es: null, geo: {t: 'cono', alcance: CULATA.alcance, arco: CULATA.arco, grosor: 6}, fam: 'martillo', q: w?.q ?? 0, el: elDe(w)}); p.tajo = {t0: now0(), a, lado, mitad: CULATA.arco * Math.PI / 360, linea: false}; p.alza = null; }
  function atacar(a, carga = 0) {
    if (!vivo() || hacha?.st === 'alza') return; if (cambiando()) { guarda = {que: 'ataque', t, a, carga: 0}; return; } const me = meP(); { const e = aCulata(a); if (e && !carga) { culatazo(e); return; } }
    if (man.cargando() || man.ocupa() || man.recargando()) return; a = man.apuntaMoneda(a);
    const fam = famY(), w = wY(), es = fuera() ? null : PEL.estiloDe(w), F = FAM[fam], cuerpo = !PEL.esDeLejos(fam), salida = cuerpo && !hacha && haySalida(t, Y.rodarT) && Y.salidaT !== Y.rodarT, esp = ESPERA(), regreso = famA() === 'hacha' && !hacha && t - regresoT < HACHA.regreso;
    if ((t - Y.golpeT < esp && !salida) || t < libreT || t < (Y.quieto || 0) || (cuerpo && rodando() && !salida)) { guarda = {que: 'ataque', t: guarda?.que === 'ataque' && guarda.a === a ? guarda.t : t, a, carga}; return; }
    guarda = null;
    if (!cuerpo) {
      let bala = 1; if (man.conTambor()) { bala = man.dispara(); if (!bala) return; } else if (fam === 'baston' && Y.energia < D.gastoBaston) { D.sinEnergia(); Y.golpeT = t; return; }
      serieP = t - Y.golpeT < esp + 350 ? serieP + 1 : 1; Y.relevo = usaRelevo(a); if (cierraCombo({lejos: fam !== 'arco', seguidos: serieP, lleno: fam === 'arco' && carga >= cargaLlena(S.stats || {})})) cierreT = t;
      turno++; Y.golpeT = t; Y.a = a; Y.flip = Math.cos(a) < 0; me.swingAt = t; me.sit = false; D.flushMove(t, true); send({t: 'hit', a: r2(a) === a ? a : Math.round(a * 1000) / 1000, ...(carga ? {carga: Math.round(carga)} : {}), ...(bala > 1 ? {r: 1} : {})}); return;
    }
    turno++; if (salida) { Y.salidaT = Y.rodarT; S.rodarUntil = Math.min(S.rodarUntil, t); me.rodar = null; }
    regresoT = -1e9; Y.serie = t - Y.golpeT < esp + 350 ? (Y.serie + 1) % PEL.serieDe(fam) : 0; Y.golpeT = t; Y.a = a; Y.flip = Math.cos(a) < 0; me.swingAt = t; me.sit = false;
    const gracia = Y.serie === PEL.serieDe(fam) - 1 && !salida; Y.lado = gracia ? 1 : Y.serie % 2 ? -1 : 1; const relevo = usaRelevo(a); if (cierraCombo({gracia})) cierreT = t;
    D.flushMove(t, true); send({t: 'hit', a: Math.round(a * 1000) / 1000, ...(salida ? {sa: 1} : {}), ...(fuera() ? {pu: 1} : {}), ...(regreso ? {rg: 1} : {})});
    coreografia(me, fam, es, a, {gracia, salida, regreso, relevo, w, mio: turno, filo: t < Y.filoHasta}); if (t < Y.filoHasta) Y.filoHasta = -1e9;
  }
  // El cuerpo y los cortes de un ataque, con sus tiempos. Lo que duele lo decide el servidor con la misma lista (planGolpe).
  function coreografia(p, fam, es, a, {gracia = false, salida = false, regreso = false, relevo = false, w = null, mio = null, filo = false, lado = Y.lado}) {
    const plan = PEL.planGolpe(fam, es, {gracia, salida}), geo = geoGolpe(fam, es, {gracia, salida}), mv = PEL.movimiento(fam, es), sigue = () => (mio === null ? S.players.has(p.id) : mio === turno && vivo()), cu = {w, fam, es, a, geo, gracia, lado, mio, relevo, salida};
    const sec = (ms, f) => { if (ms) despues(ms, () => { if (sigue()) f(); }); else f(); }, alza = (ms) => { cu.sono = true; const f = () => suena.sale(fam, es, {fuerte: gracia, en: ms}); if (mio === null) conFoco(p.x, p.y, f); else f(); p.alza = {t0: now0(), ms, lado, a, linea: geo.t === 'linea'}; p.tajo = null; };
    const salto = !salida && gracia && PEL.saltoDe(fam, es), primero = plan[0].en;
    if (salida) { mover(a, SALIDA.paso, 110, 0, p); son('rodar', 0.5, 1.4); }
    else if (salto) { const [px, ms, al, pes] = salto; sec(Math.max(0, primero - ms), () => { alza(ms); mover(a, px, ms, al, p); son('rodar', 0.45, 0.8); }); sec(primero, () => aterrizar(a, !!pes, undefined, undefined, p, mio === null)); }
    else if (mv === 'sable') p.giro = {t0: now0(), ms: gracia ? 330 : 160}; else if (mv === 'hacha' && gracia) p.giro = {t0: now0(), ms: 400};
    else if (mv === 'estoque' && gracia) { mover(a, 8, 150, 0, p); son('rodar', 0.5, 1.3); } else if (primero && mv !== 'hoja') alza(primero);
    if (mv === 'tridente' && gracia) sec(primero, () => mover(a, 6, 120, 0, p));
    plan.forEach((paso, n) => sec(paso.en, () => { corta(p, cu, paso, cu); cu.sono = false; if (paso.en && mio !== null) despues(12, () => tic()); }));
    if (filo && mio !== null) son('corte_fuerte', 0.6, 1.3); if (regreso) tiembla(4);
  }
  function corta(p, {w, fam, es, a, geo, gracia, lado, mio, relevo, sono, salida}, paso, cu = null) {
    const cx = p.x, cy = p.y - 9;
    if (!paso.sin) { fxAdd('corte', {x: cx, y: cy, a, combo: gracia ? 3 : lado > 0 ? 1 : 2, dur: geo.t === 'ruedo' ? 300 : gracia ? 270 : 220, es, geo, fam, q: w?.q ?? 0, el: elDe(w)}); p.tajo = {t0: now0(), a, lado, mitad: geo.t === 'cono' ? geo.arco * Math.PI / 360 : geo.t === 'ruedo' ? 1.9 : 0, linea: geo.t === 'linea'}; p.alza = null; if (geo.t === 'linea' && gracia && mio !== null) mover(a, 8, 90, 0, p); }
    const son2 = () => { if (!sono) suena.sale(fam, es, {fuerte: gracia || !!salida, vol: paso.sin ? 0.6 : 1}); }; if (mio === null) conFoco(p.x, p.y, son2); else son2();
    if (mio === null) return; man.golpe(geo, cx, cy, a); if (fam === 'martillo') tiembla(3);
    if (S.map === 'plaza') for (const m of muñecos) if (tocaGolpe(geo, cx, cy, a, m.x, m.y - 9, m.r)) golpeMuneco(m, paso.mult * (gracia ? PEL.FUERZA_GRACIA : 1) * (relevo ? RELEVO.fuerza : 1), a, gracia || relevo);
  }
  const tic = () => { const a = now0(); if (a - ticT < 25) return; ticT = a; send({t: 'tic'}); };
  function rodar() {
    const me = meP(); if (!vivo() || me.sit) return; if (t - Y.rodarT < rodarMs() || t < (Y.quieto || 0)) { guarda = {que: 'rodar', t: guarda?.que === 'rodar' ? guarda.t : t}; return; }
    guarda = null; turno++; Object.assign(me, {alza: null, tajo: null, giro: null, mov: null}); const a = D.rumbo() ?? S.mira;
    S.mira = a; S.rodarUntil = t + 250; S.rodarA = a; Y.rodarT = t; me.rodar = {a, t0: t}; me.flip = Math.cos(a) < 0; S.path = null; S.goal = null;
    send({t: 'rodar', a: Math.round(a * 1000) / 1000}); brillo('viento', me.x - Math.cos(a) * 6, me.y - 2, 0.7, {ms: 30}); vfx('rodar', me.x, me.y, 0.6); son('rodar', 0.6);
  }
  // ---------- la especial y su botón ----------
  function especialYa() {
    if (!vivo()) return; if (famA() === 'hacha' && !D.glaciar(arma())) { botonHacha(); return; }
    if (man.segunda() || !lleno()) { man.usar(); return; }
    if (t - Y.golpeT < 120 || t < (Y.quieto || 0)) { guarda = {que: 'especial', t: guarda?.que === 'especial' ? guarda.t : t}; return; }
    guarda = null; const a = D.apunta() ?? miraMan(), me = meP(); Y.golpeT = t; Y.a = a; Y.flip = Math.cos(a) < 0; me.swingAt = t; ticHasta = t + 3400; D.flushMove(t, true); send({t: 'especial', a: Math.round(a * 1000) / 1000}); D.ocultarPista(); pausa(70);
  }
  const aprieta = () => { if (!vivo()) return; D.sacaArma(); if (hacha) especialYa(); else man.apreta(especialYa); }, suelta = () => man.suelta();
  // en el teléfono el hacha se arrastra para apuntar; si vuelves al centro, no se lanza
  const toque = {
    baja(x, y) { D.sacaArma(); if (famA() !== 'hacha' || D.glaciar(arma())) { aprieta(); return; } if (hacha) { if (hacha.st === 'alza') hacha.pide = 1; else botonHacha(); return; } if (!vivo()) return; tirar = {x0: x, y0: y, a: null, movio: 0}; man.apreta(() => {}); },
    mueve(x, y) { if (!tirar) return; const dx = x - tirar.x0, dy = y - tirar.y0, d = Math.hypot(dx, dy); if (d > 16) { man.corta(); tirar.a = Math.atan2(dy, dx); if (d > 26) tirar.movio = 1; } else if (tirar.movio) tirar.a = null; },
    sube(vale = true) { if (!tirar) { suelta(); return; } const q = tirar, cargo = man.nivel() > 0; man.suelta(); if (!cargo && vale && !(q.movio && q.a == null)) botonHacha(miraHacha()); tirar = null; },
  };
  function boton() { // qué dibujito va en el botón, cuánto le falta y si la especial está lista
    const f = famA(), h = f === 'hacha' && !D.glaciar(arma()), ll = lleno(), seg = !h && man.segunda();
    return {g: h ? (hacha ? VUELVE : LANZA) : ll && !seg ? ESTRELLA : GLIFOS[f] || ESTRELLA, id: h ? (hacha ? 'v' : 'l') : ll && !seg ? '*' : f, oro: ll || seg || hacha?.st === 'clavada', rec: hacha || seg || ll ? 1 : h ? Math.min(clamp((t - hachaT) / HACHA.espera, 0, 1), man.recarga()) : man.recarga()};
  }

  // ---------- cada cuadro ----------
  function paso(dt, ahora) {
    t = ahora; dtF = dt; const me = meP(); if (!me) return;
    const vivos = new Set(S.sombras.values()); for (const o of conocidos) if (!vivos.has(o)) o.muerto = true; conocidos = vivos;
    for (const d of difs) if (t >= d.t) { d.fin = 1; d.f(); } difs = difs.filter((d) => !d.fin);
    const iba = !!Y.lanzado || !!me.mov; man.tick(dt); tickHacha(dt);
    for (const p of S.players.values()) if (p.hacha) pasoHachaAmigo(p, dt);
    pasoFlechas(dt); balasEnMunecos();
    if (guarda && vivo()) { const g = guarda; if (!vigente(g, t, g.que)) guarda = null; else if (g.que === 'rodar') { if (t - Y.rodarT >= rodarMs()) rodar(); } else if (g.que === 'especial') { if (t - Y.golpeT >= 120) especialYa(); } else if (t >= libreT && (t - Y.golpeT >= ESPERA() || haySalida(t, Y.rodarT))) { const t0 = g.t; atacar(famA() === 'arco' ? g.a : D.mira(), g.carga); if (guarda) guarda.t = t0; } }
    if (apretado && vivo() && !rodando() && famY() !== 'arco' && !D.herramienta() && t >= libreT && (t - Y.golpeT >= ESPERA() || (PEL.esDeLejos(famY()) && t - culataT >= CULATA.espera && aCulata(D.mira())))) atacar(D.mira());
    if (me.mov) { const m = me.mov, k = Math.min(1, (t - m.t0) / m.dur), e = 1 - (1 - k) ** 2; if (!D.camina() && !rodando()) { Y.x += m.dx * (e - m.e); Y.y += m.dy * (e - m.e); } m.e = e; if (k >= 1) me.mov = null; }
    if (iba && !Y.lanzado && !me.mov) D.flushMove(t, true); // terminó el salto: que el servidor sepa dónde caíste
    if (t < ticHasta && t - ticT > 60) tic();
    enviar();
  }
  // lo que te deja mover el ataque: 0 quieto, 1 normal
  const freno = () => (t < (Y.quieto || 0) || Y.lanzado ? 0 : man.lento());
  function pasoFlechas(dt) {
    for (const f of flechas) { const ax = f.x, ay = f.y; f.x += Math.cos(f.a) * f.v * dt; f.y += Math.sin(f.a) * f.v * dt; if (t - f.t0 > f.vida || choca(f.x, f.y - 8)) { f.fin = 1; continue; } if (!f.alDar) continue;
      for (const e of objetivos()) { const dx = f.x - ax, dy = f.y - ay, L = dx * dx + dy * dy || 1, k = clamp(((e.x - ax) * dx + (alto(e) + 9 - ay) * dy) / L, 0, 1); if (Math.hypot(ax + dx * k - e.x, ay + dy * k - alto(e) - 9) < e.r + 5) { f.fin = 1; danar(e, f.d, f.a, 5); if (!e.muerto) f.alDar(e); vfx('flecha', e.x, e.y - 9, 0.5); son('aflecha', 0.4); break; } } }
    flechas = flechas.filter((f) => !f.fin);
  }

  function balasEnMunecos() { // tus tiros también les dan a los muñecos del patio (son del navegador: el servidor no los conoce)
    if (S.map !== 'plaza') return; for (const [id, b] of S.balas) { if (b.por !== S.me || b.t0 === t) continue; const [x, y, fin] = D.posBala(b, t); if (fin) continue;
      for (const m of muñecos) if (!(b.mun ||= new Set()).has(m) && Math.hypot(x - m.x, y - m.y) < m.r + 7) { b.mun.add(m); golpeMuneco(m, b.luna ? 3 : b.esp ? 1.6 : b.justo ? 1.35 : b.relevo ? RELEVO.fuerza : 1, b.a, !!(b.luna || b.esp)); if (!b.pasa) { S.balas.delete(id); break; } } }
  }

  // ---------- lo que avisa el servidor ----------
  const pesoDe = (m) => pesoGolpe(m.fam, m.es, {gracia: !!m.g, salida: !!m.sa});
  function chispas(hits, a, w, fuerte, por, fam = PEL.famArma(w)) { // un solo efecto por golpe, del color del arma y hacia donde va
    for (const h of hits) { const o = h.jefe ? S.jefe && {x: S.jefe.x, y: S.jefe.y - 6, esc: 1.4} : S.sombras.get(h.id) || S.cosas.get(h.id) || S.players.get(h.id), aa = h.a ?? a; if (!o || h.mal || h.dura) continue; const e = o.esc || 1, f = fuerte || !!h.crit;
      fxAdd('estallido', {x: o.x - Math.cos(aa) * 3, y: o.y - 9 * e, dur: f ? 230 : 160, a: aa, q: w?.q ?? 0, el: elDe(w), fuerte: f, s: 1, sem: Math.random() * 6});
      if (h.crit && S.sombras.has(h.id)) vfx('sangre', o.x, o.y - 8, 0.45); conFoco(o.x, o.y, () => { const v = por === S.me ? 1 : 0.5, es = fam === 'culata' ? null : PEL.estiloDe(w); if (h.jefe) son('jgolpe', 0.6 * v); if (S.cosas.has(h.id)) suena.toca(sonidoDuro(fam, es), {vol: 0.85 * v}); else suena.pega(fam, es, {fuerte, crit: !!h.crit, duro: !!h.jefe, vol: v}); }); }
  }
  function marcas(hits, a, por) { // el quiebre, el aturdido y a dónde lo mandaste
    const ahora = now0(); for (const h of hits) { const o = S.sombras.get(h.id); if (!o) continue; preparar(o); o.ultA = h.a ?? a;
      if (h.at) { o.aturdeT = ahora + h.at; if (h.at >= 380) o.prepAt = 0; if (h.at >= 900 && !(o.helaH > ahora)) vfx('mareo', o.x, o.y - 22 * o.esc, 0.6, {sigue: o, loop: true, hasta: () => now0() < o.aturdeT && !o.muerto}); }
      if (h.qb) { o.prepAt = 0; fxAdd('quiebre', {x: o.x, y: o.y - 22 * o.esc, dur: 420, sigue: o}); conFoco(o.x, o.y, () => son('g-crack', 0.35, 1.5)); } }
  }
  function frena(hits, por, peso) { // la pausa al pegar, según cuánto pesa el golpe
    if (por !== S.me || !hits.length) return; let ms = 0, n = 0; for (const h of hits) { const o = S.sombras.get(h.id) || (h.jefe ? S.jefe : S.cosas.get(h.id)); if (!o) { ms = Math.max(ms, 30); continue; } ms = Math.max(ms, pausaGolpe(peso, h.crit, now0() - (o.golpeT ?? -1e9))); o.golpeT = now0(); n++; } pausa(ms); tiembla(1.5 + (hits.some((h) => h.crit) ? 2.5 : 0) + Math.min(2, n * 0.4));
  }
  // quemar, envenenar y congelar: el servidor dice quién tiene qué; aquí se ve igual que en el calabozo
  function est(m) {
    const ahora = now0(), de = (id) => (id === 'jefe' ? S.jefe : S.sombras.get(id));
    for (const [id, qu, ve, he, le] of m.l || []) { const o = de(id); if (!o) continue; if (he > 0 && !(o.helaH > ahora)) { o.helaT = ahora; conFoco(o.x, o.y, () => son('g-crack', 0.4, 1.6)); } if (he > 0) { o.prepAt = 0; if (id !== 'jefe') o.aturdeT = ahora + he; } else if (o.helaH > ahora && id !== 'jefe') o.aturdeT = Math.min(o.aturdeT || 0, ahora + 250); o.quemaH = ahora + qu; o.veneH = ahora + ve; o.helaH = ahora + he; o.lentoH = ahora + le; }
    if (!m.fx) return; const [k, x, y] = m.fx, oye = (n, v, r) => conFoco(x, y, () => son(n, v, r));
    if (k === 'estalla') { ponPieza({pieza: 'explosion', gama: 'veneno', R: 22, dur: 460, x, y: y - 8}); ponPieza({pieza: 'onda', gama: 'fuego', R: 30, dur: 320, x, y}); oye('g-explosion', 0.4, 1.3); }
    else if (k === 'vapor') { for (let i = 0; i < 5; i++) brillo('humo', x + Math.cos(i * 1.26) * 13, y - 8 + Math.sin(i * 1.26) * 8, 0.7, {ms: 44, tras: i * 35}); ponPieza({pieza: 'onda', gama: 'hielo', R: 36, dur: 340, x, y}); oye('g-hechizo', 0.45, 1.7); }
    else { ponPieza({pieza: 'trozos', gama: 'hielo', R: 24, dur: 460, x, y: y - 8}); D.trozos(x, y - 8, ['#5fb8e8', '#bfe9ff', '#ffffff'], 12, 1.3); oye('g-crack', 0.8, 1.2); oye('corte_fuerte', 0.4, 1.7); }
    if (m.id === S.me) tiembla(3);
  }
  function capaEstados(ctx, ahora, SX, SY, sc) {
    for (const o of S.jefe && !S.jefe.muerto ? [...S.sombras.values(), S.jefe] : S.sombras.values()) {
      const q = o.quemaH > ahora, v = o.veneH > ahora, h = o.helaH > ahora, l = o.lentoH > ahora; if (o.muerto || !(q || v || h || l)) continue; const jf = o === S.jefe, e = jf ? 1.7 : o.esc || 1, fa = ((o.x | 0) % 7 + 7) % 7;
      ctx.save(); ctx.translate(SX(o.x), SY(o.y)); ctx.scale(sc, sc);
      if (l) { ctx.fillStyle = '#e8e4f0'; for (let i = 0; i < 3; i++) ctx.fillRect(-5 + i * 4, -3 - (i % 2) * 2, 3, 1); }
      if (v) dibujarVeneno(ctx, 0, 0, e, ahora, fa); if (q) dibujarQuema(ctx, 0, 0, e, ahora, fa); if (h) dibujarHelado(ctx, 0, 2, jf ? 1.1 : e, ahora, o.helaT || ahora - 200, o.helaH);
      ctx.restore();
    }
  }
  function hit(m, p) {
    const w = p.weapon, es = m.fam === 'puño' ? null : PEL.estiloDe(w), mio = m.id === S.me;
    if (!mio) { p.swingAt = now0(); p.swingA = m.a; p.flip = Math.cos(m.a) < 0; p.sit = false; p.prepara = null;
      if (m.cu) dibujaCulata(p, m.a, m.combo ? 1 : -1, w);
      else if (!m.n || !p.coreo || now0() - p.coreo > 1200) { p.ladoG = -(p.ladoG || 1); const geo = geoGolpe(m.fam, es, {gracia: !!m.g, salida: !!m.sa}); if (m.sa) mover(m.a, SALIDA.paso, 110, 0, p); if (m.g && PEL.movimiento(m.fam, es) === 'hacha') p.giro = {t0: now0(), ms: 400}; else if (PEL.movimiento(m.fam, es) === 'sable') p.giro = {t0: now0(), ms: m.g ? 330 : 160}; corta(p, {w, fam: m.fam, es, a: m.a, geo, gracia: !!m.g, lado: p.ladoG, mio: null}, {sin: m.sin}); if (m.g && PEL.saltoDe(m.fam, es)) aterrizar(m.a, !!PEL.saltoDe(m.fam, es)[3], undefined, undefined, p, true); } }
    if (m.fi && mio) brillo('estrellaOro', p.x + Math.cos(m.a) * 14, p.y - 9 + Math.sin(m.a) * 12, 0.4, {ms: 14});
    chispas(m.hits, m.a, w, !!(m.g || m.sa || m.fi) && !m.sin, m.id, m.cu ? 'culata' : m.fam); marcas(m.hits, m.a, m.id); frena(m.hits, m.id, m.cu ? CULATA.peso : pesoDe({...m, es}) * (m.sin ? 0.3 : 1));
  }
  function prepara(m, p) { // otro levanta el arma: si es el de gracia, salta
    if (m.id === S.me) return; const es = PEL.estiloDe(p.weapon), s = m.g && PEL.saltoDe(m.fam, es); p.swingA = m.a; p.flip = Math.cos(m.a) < 0; p.alza = {t0: now0(), ms: m.ms, lado: p.ladoG || 1, a: m.a, linea: geoGolpe(m.fam, es, {}).t === 'linea'}; if (s) mover(m.a, 0, Math.min(m.ms, s[1]), s[2], p);
  }
  function mh(m) { const p = S.players.get(m.id); chispas(m.hits, 0, p?.weapon, true, m.id); marcas(m.hits, 0, m.id); if (m.id === S.me) tiembla(1.5); }
  function mv(m) {
    const p = S.players.get(m.id); if (!p || m.id === S.me) return; const me = meP(), lejos = !me || Math.hypot(p.x - me.x, p.y - me.y) > 300;
    for (const e of Array.isArray(m.e) ? m.e.slice(0, 4) : [m.e]) { if (!e || typeof e !== 'object') continue; if (lejos && e.k !== 'mn') continue;
      if (LEJANAS.has(e.k)) { hachaAmigo(p, e); continue; }
      if (e.k === 'tiro') { flechas.push({x: +e.x || p.x, y: +e.y || p.y, a: +e.a || 0, v: 285, t0: now0(), vida: 900, d: 0}); continue; }
      if (e.k === 'mn') { p.swingA = +e.a || 0; p.flip = Math.cos(p.swingA) < 0; p.sit = false; if (e.m === 'vuela') mover(p.swingA, 0, 330, 26, p); else if (e.m === 'salta' || e.m === 'retro') mover(p.swingA, 0, 260, 11, p); }
      conFoco(p.x, p.y, () => man.red(p, e)); }
  }
  function hachaAmigo(p, e) {
    if (e.k === 'hl') p.hacha = lanzarHacha(p.x, p.y - 10, +e.a || 0, t); else if (!p.hacha) return;
    else if (e.k === 'hc') { clavarHacha(p.hacha, t, null, !!e.s); p.hacha.x = +e.x || 0; p.hacha.y = +e.y || 0; if (e.b) p.hacha.brava = t + HACHA.torbellino; }
    else if (e.k === 'hp') { p.hacha.px = +e.x || 0; p.hacha.py = +e.y || 0; if (p.hacha.st === 'clavada') p.hacha.brava = Math.max(p.hacha.brava || 0, t + 400); }
    else if (e.k === 'hv') { p.hacha.brava = 0; llamarHacha(p.hacha, t); } else if (e.k === 'ha' && p.hacha.st !== 'vuelve') p.hacha = null;
  }
  function pasoHachaAmigo(p, dt) { const h = p.hacha; if (p.ko || t - h.t > 20000) { p.hacha = null; return; } if (h.brava) { if (h.px != null) { const f = Math.min(1, dt * 10); h.x += (h.px - h.x) * f; h.y += (h.py - h.y) * f; } h.giro += dt * 26; if (t > h.brava) h.brava = 0; else if (t > (h.sig || 0)) { h.sig = t + 180; vfx('giro', h.x, h.y + 4, 0.8); } } if (pasoHacha(h, dt, t, manoYo(p), choca) === 'llega') { p.hacha = null; p.regT = t; brillo('estrellaOro', p.x, p.y - 10, 0.4, {ms: 16}); } }
  function esquive(m) { // esquive perfecto: el que sigue pega más
    const p = S.players.get(m.id); if (!p) return; fxAdd('esquive', {x: p.x, y: p.y - 9, dur: 300}); if (m.id !== S.me) return; Y.esquivoT = now0(); Y.filoHasta = now0() + (m.ms || ESQUIVE.filo); son('estrella', 0.55, 1.5); pausa(110);
  }
  function para(m) { // la espada en guardia lo paró: contestas
    if (man.para({x: m.x, y: m.y})) return; brillo('estrellaOro', Y.x, Y.y - 10, 0.7, {ms: 18}); son('g-desvio', 0.8, 1.2);
  }
  function especial(m, p) { // lo que se ve; lo que pega llega aparte (espPega y balas)
    const {fam, a, x, y, cx, cy, el} = m, ca = Math.cos(a), sa = Math.sin(a), Y9 = y - 9, mio = m.id === S.me, tb = (n) => { if (mio) tiembla(n); };
    if (!mio && p) { p.swingAt = now0(); p.swingA = a; p.flip = ca < 0; } D.floatText('¡' + PEL.nombreEsp(fam, el) + '!', x, y - 34, '#fff3a0', true);
    conFoco(x, y, () => {
      if (m.lz) { son('corte_fuerte'); return; }
      if (fam === 'espada') { brillo(el === 'fuego' ? 'lunaFuego' : el === 'rosa' || el === 'sombra' ? 'lunaRosa' : 'lunaAzul', x + ca * 16, Y9 + sa * 16, 1.3); son('corte_fuerte'); son('p-impacto', 0.5); tb(5); }
      else if (fam === 'lanza') { fxAdd('haz', {x: x + ca * 10, y: Y9 + sa * 10, a, largo: 250, dur: 420, gama: gamaDe(el)}); son('p-impacto'); son('corte_fuerte', 0.6); tb(7); }
      else if (fam === 'martillo') { vfx('aterriza', cx, cy, 1.4); brillo('ondaOro', cx, cy - 4, 1.1, {crece: 2.2, ms: 16}); brillo('ondaPolvo', cx, cy, 1.4, {crece: 2.6, ms: 18, tras: 120}); for (let i = 0; i < 3; i++) fxAdd('trozos', {x: cx + Math.cos(i * 2.1) * 20, y: cy + Math.sin(i * 2.1) * 12}); son('g-explosion'); son('jpisa', 0.8); tb(11); }
      else if (fam === 'hacha') { for (let i = 0; i < 8; i++) despues(i * 180, () => { const q = S.players.get(m.id); if (!q) return; vfx('giro', q.x, q.y - 4, 0.9); conFoco(q.x, q.y, () => son('corte', 0.5)); }); if (p) p.giro = {t0: now0(), ms: 1400}; son('corte_fuerte'); tb(4); }
      else if (fam === 'arco') { fxAdd('diana', {x: cx, y: cy, r: 46, dur: 1300}); son('g-hechizo', 0.4, 1.4); (m.pts || []).forEach(([px, py], i) => despues(380 + i * 55, () => { fxAdd('flechaCae', {x: px, y: py, dur: 260}); despues(150, () => { vfx('flecha', px, py, 0.5); if (i % 4 === 0) conFoco(px, py, () => son('aflecha', 0.5)); }); })); }
      else if (fam === 'puño') { brillo('ondaPolvo', x + ca * 14, Y9 + sa * 10 + 6, 1, {crece: 2, ms: 14}); vfx('golpe', x + ca * 14, Y9 + sa * 10, 1.2); fxAdd('cono', {x, y: Y9, a, dur: 300}); son('corte_fuerte'); son('g-explosion', 0.5); tb(8); }
      else if (fam === 'baston') {
        if (el === 'fuego') { fxAdd('meteoro', {x: cx, y: cy, dur: 520}); son('g-hechizo'); despues(480, () => { vfx('aterriza', cx, cy, 1.2); brillo('nubeR', cx, cy - 10, 1.6, {ms: 30}); brillo('ondaFuego', cx, cy, 1.2, {crece: 2, ms: 16}); conFoco(cx, cy, () => son('g-explosion')); tb(9); }); }
        else if (['sombra', 'veneno', 'hojas'].includes(el)) { nubes.push({x: cx, y: cy, r: 46, t0: now0(), hasta: now0() + 3200, sig: now0()}); son('g-hechizo'); }
        else { fxAdd('pilar', {x: cx, y: cy, dur: 900}); son('p-carga', 0.6); despues(300, () => { brillo('pilar', cx, cy + 4, 1.2, {ms: 40}); brillo('estrellaOro', cx, cy - 20, 1.2, {ms: 22}); conFoco(cx, cy, () => son('p-impacto')); tb(7); }); }
      } else if (SK.esTiro(fam)) { SK.ulti(x, y, a, fam, p?.weapon?.q ?? 1, now0(), 320); if (fam === 'fusil') son('g-explosion', 0.5, 1.5); tb(5); }
    });
  }
  function espPega(m) { const w = S.players.get(m.id)?.weapon; chispas(m.hits, m.a, w, true, m.id); marcas(m.hits, m.a, m.id); if (m.fam === 'lanza' || m.fam === 'arco') for (const h of m.hits) { const o = S.sombras.get(h.id); if (o) vfx('crit', o.x, o.y - 8, 0.5); } frena(m.hits, m.id, 3); }
  function bala(m) { if (Y.relevo && m.por === S.me) { const b = S.balas.get(m.id); if (b) b.relevo = 1; } if (!m.justo) return; const k = m.por + '|' + Math.round(now0() / 60); if (bala.ult === k) return; bala.ult = k; const a = m.a0 ?? m.a; fxAdd('estallido', {x: m.x + Math.cos(a) * 16, y: m.y - 9 + Math.sin(a) * 16, dur: 200, a, q: m.q, el: null, fuerte: true, s: 1, sem: 1}); brillo('estrellaOro', m.x + Math.cos(a) * 12, m.y - 9 + Math.sin(a) * 12, 0.6, {ms: 16}); if (m.por === S.me) { son('estrella', 0.6, 1.5); tiembla(3); } }
  function pum(m, b) { const w = S.players.get(b?.por)?.weapon; chispas(m.hits, b?.a ?? 0, w, !!b?.esp, b?.por, b?.fam); if (!m.hits.length && b && !b.radio && !m.pasa) conFoco(m.x, m.y, () => suena.muro(b.fam)); marcas(m.hits, b?.a ?? 0, b?.por); if (b) frena(m.hits, b.por, pesoGolpe(b.fam, null, {})); }

  // ---------- cómo se ve el cuerpo ----------
  function giroArma(p) {
    const ahora = now0(), tj = p.tajo && ahora - p.tajo.t0 < 330 ? p.tajo : null, al = !tj && p.alza && ahora - p.alza.t0 < p.alza.ms + 40 ? p.alza : null; if (!tj && !al) return null; const tt = tj ? ahora - tj.t0 : 0; let sw = 0, est = 0;
    if (tj) { if (tj.linea) est = tt < 70 ? sal(tt / 70) * 9 : 9 * (1 - clamp((tt - 120) / 180, 0, 1)); else { sw = tj.lado * tj.mitad * (sal(tt / 100) * 2 - 1); if (tt > 190) sw *= 1 - clamp((tt - 190) / 140, 0, 1); est = 3 * (1 - clamp((tt - 120) / 200, 0, 1)); } }
    else { const k = sal((ahora - al.t0) / al.ms); if (al.linea) est = -5 * k; else sw = -al.lado * 2 * k; }
    return {a: (tj || al).a, sw, est: est + 3};
  }
  function postura(p, ahora) { // lo que plaza.js necesita para dibujar a alguien peleando; null si no hace nada especial
    const mio = p.id === S.me, h = mio ? hacha : p.hacha, mv = p.mov, km = mv?.alto ? clamp((ahora - mv.t0) / mv.dur, 0, 1) : 1, altura = km < 1 ? Math.sin(km * Math.PI) * mv.alto : 0; if (!mio && mv && ahora - mv.t0 > mv.dur) p.mov = null;
    const g = giroArma(p), ma = mio ? man.arma() : armaManiobra(p.man, ahora), gi = p.giro && ahora - p.giro.t0 < p.giro.ms, cae = p.cae ? (ahora - p.cae) / 160 : 1, oculta = !!h && h.st !== 'alza';
    let b = mio ? man.pose() : poseManiobra(p.man, ahora); if (!b && g && !oculta) b = poseArma({a: g.a + g.sw, activo: !!p.weapon}); if (!b && (h || ahora - (mio ? regresoT : p.regT ?? -1e9) < 200) && !(oculta && ahora - (p.swingAt || 0) < 200)) b = poseHacha(h, ahora, p.x, p.y, mio ? regresoT : p.regT);
    if (h?.st === 'alza') { const l = Math.cos(h.a) < 0 ? -1 : 1; return {alto: altura, brazo: b, arma: {a: h.a, sw: -l * 2.1 * Math.min(1, (ahora - h.t) / 90), est: 3}}; }
    if (!altura && !g && !ma && !gi && cae >= 1 && !b && !oculta && !(mio && ahora < Y.filoHasta)) return null;
    return {alto: altura, baja: !altura && cae < 1 ? Math.round(1.5 * (1 - cae)) : 0, golpe: altura > 0, gira: gi && Math.floor((ahora - p.giro.t0) / 55) % 2 === 1, brazo: b, arma: ma ? {a: ma.a, sw: 0, est: ma.est} : g, oculta, filo: mio && ahora < Y.filoHasta};
  }
  // ---------- dibujo ----------
  function capa(ctx, ahora, SX, SY, sc) { // en pixeles de pantalla, después de la luz: los efectos se leen igual de noche
    const P = (x, y) => [SX(x), SY(y)]; capaEstados(ctx, ahora, SX, SY, sc);
    for (const f of fxs) {
      const e = ahora - f.t0; if ((e > f.dur && !f.loop) || (f.hasta && !f.hasta())) { f.fin = 1; continue; } if (e < 0) continue; let [x, y] = P(f.x, f.y); const k = e / f.dur;
      if (f.k === 'pieza') { if (f.sigue) [x, y] = P(f.sigue.x + f.dx, f.sigue.y + f.dy); dibujarPieza(ctx, {pieza: f.pieza, gama: f.gama, x, y, k: (e % f.dur) / f.dur, R: f.R, s: f.s, sc}); }
      else if (f.k === 'corte') dibujarGolpe(ctx, {x, y, a: f.a, k, es: f.es, fam: f.fam, FF: FAM[f.fam], geo: f.geo, combo: f.combo, q: f.q, el: f.el, sc});
      else if (f.k === 'onda') dibujarOnda(ctx, {x, y, k, R: f.R, sc});
      else if (f.k === 'estallido') dibujarEstallido(ctx, {x, y, k, s: f.s, sc, sem: f.sem, a: f.a, q: f.q, el: f.el, fuerte: f.fuerte});
      else if (f.k === 'esquive') { const r = 9 + 12 * (1 - (1 - k) ** 3), n = Math.ceil(r * 5); for (let i = 0; i < n; i++) { const aa = i / n * Math.PI * 2 + k * 2; if (Math.abs(Math.sin(aa)) < k) continue; ctx.fillStyle = i % 5 ? '#aad6ff' : '#ffffff'; ctx.fillRect(Math.round(x / sc + Math.cos(aa) * r) * sc, Math.round(y / sc + Math.sin(aa) * r) * sc, sc, sc); } }
      else if (f.k === 'quiebre') { if (f.sigue) [x, y] = P(f.sigue.x, f.sigue.y - 22 * (f.sigue.esc || 1)); for (let i = 0; i < 4; i++) { const aa = -Math.PI * (0.15 + i * 0.233), d = 3 + 8 * (1 - (1 - k) ** 2), l = Math.max(1, Math.round(4 * (1 - k))); for (let u = 0; u < l; u++) { ctx.fillStyle = u === l - 1 ? '#ffffff' : '#ffd968'; ctx.fillRect(Math.round(x + Math.cos(aa) * (d + u) * sc), Math.round(y + Math.sin(aa) * (d + u) * sc), sc, sc); } } }
      else if (f.k === 'haz') { dibujarHaz(ctx, {x, y, a: f.a, largo: f.largo, k, gama: f.gama || gamaEl(), sc, ancho: f.ancho || 13}); dibujarPieza(ctx, {pieza: 'chispa', gama: f.gama || gamaEl(), x, y, k, R: f.ancho ? 7 : 14, s: 1, sc}); }
      else if (f.k === 'diana') { const r = f.r * (1 - 0.15 * Math.min(1, k * 3)) * sc, n2 = Math.ceil(f.r * 2.4); ctx.fillStyle = '#ffdc6c'; for (let i = 0; i < n2; i++) { if (i % 6 > 3) continue; const aa = i / n2 * Math.PI * 2 + e / 900; ctx.fillRect(Math.round(x + Math.cos(aa) * r), Math.round(y + Math.sin(aa) * r * 0.7), sc * 2, sc * 2); } ctx.fillStyle = '#fff3a0'; ctx.fillRect(Math.round(x - 5 * sc), Math.round(y), 10 * sc, sc); ctx.fillRect(Math.round(x), Math.round(y - 3 * sc), sc, 7 * sc); }
      else if (f.k === 'flechaCae') { const q = Math.min(1, e / 150), yy = y - (1 - q) * 70 * sc; ctx.fillStyle = '#5a3a22'; if (q < 1) { ctx.fillRect(Math.round(x), Math.round(yy - 12 * sc), sc, 12 * sc); ctx.fillStyle = '#e8e2d0'; ctx.fillRect(Math.round(x - sc), Math.round(yy), sc * 3, sc * 2); ctx.fillStyle = '#c0392b'; ctx.fillRect(Math.round(x - sc), Math.round(yy - 13 * sc), sc * 3, sc * 2); } else { ctx.fillRect(Math.round(x), Math.round(y - 7 * sc), sc, 7 * sc); ctx.fillStyle = '#c0392b'; ctx.fillRect(Math.round(x - sc), Math.round(y - 8 * sc), sc * 3, sc * 2); } }
      else if (f.k === 'meteoro') { ctx.fillStyle = '#2a0f0a'; ctx.fillRect(Math.round(x - 9 * sc * k), Math.round(y - 2 * sc), Math.round(18 * sc * k), 4 * sc); for (let i = 5; i >= 0; i--) { const kk = Math.max(0, k - i * 0.06); dibujarPieza(ctx, {pieza: 'bala', gama: 'fuego', g2: 'fuego', x: x - (1 - kk) * 60 * sc, y: y - (1 - kk) * 120 * sc, k: (e / 300) % 1, R: i ? 8 - i : 11, sc}); } }
      else if (f.k === 'pilar') { const top = y - 170 * sc, an = k < 0.33 ? k / 0.33 * 3 : 14 * (1 - (k - 0.33) / 0.67); for (const [c, m2] of [[1, 1], [2, 0.62], [3, 0.28]]) { const w2 = Math.max(1, Math.round(an * m2)); ctx.fillStyle = cssFx('luz', c); ctx.fillRect(Math.round(x - w2 * sc), Math.round(top), w2 * 2 * sc, Math.round(y - top)); } }
      else if (f.k === 'cono') { const r = (14 + 50 * k) * sc; ctx.fillStyle = '#e8dcbc'; for (let i = -8; i <= 8; i++) { if (((i + 8) * 7 % 17) / 17 < k * 1.6 - 0.6) continue; const aa = f.a + i / 8 * 1.2; ctx.fillRect(Math.round(x + Math.cos(aa) * r), Math.round(y + Math.sin(aa) * r * 0.75), sc * 3, sc * 2); } }
    }
    fxs = fxs.filter((f) => !f.fin);
    nubes = nubes.filter((n) => { if (ahora > n.hasta) return false; const v = Math.min(1, (ahora - n.t0) / 250, (n.hasta - ahora) / 400), n2 = Math.ceil(n.r * 2.2); if (ahora >= n.sig) { n.sig = ahora + 400; for (let i = 0; i < 2; i++) brillo('humoVerde', n.x + (Math.random() - 0.5) * n.r * 1.4, n.y + (Math.random() - 0.5) * n.r * 0.8, 0.8 + Math.random() * 0.4, {ms: 45, tras: i * 150}); } if (v < 0.1) return true; ctx.fillStyle = '#5c9a2c'; for (let i = 0; i < n2; i++) { if (i % 4 > 1) continue; const aa = i / n2 * Math.PI * 2 - ahora / 1600, [x, y] = P(n.x + Math.cos(aa) * n.r, n.y + Math.sin(aa) * n.r * 0.6); ctx.fillRect(Math.round(x), Math.round(y), sc * 2, sc); } return true; });
    if (S.mode === 'game' && meP()) man.capa(ctx, P, sc);
    for (const b of S.balas.values()) if (b.luna) { const [bx, by] = D.posBala(b, ahora), [x, y] = P(bx, by - 9), gm = gamaDe(b.el); ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(b.a); ctx.scale(1.9, 1.9); for (const [col, rr, gr] of [[cssFx(gm, 1), 13, 4], [cssFx(gm, 2), 12, 2], ['#ffffff', 11, 1]]) { ctx.fillStyle = col; for (let i = -9; i <= 9; i++) { const aa = i / 9 * 1.25, g2 = Math.max(1, Math.round(gr * (1 - Math.abs(i) / 11))); ctx.fillRect(Math.round(Math.cos(aa) * rr * sc - 10 * sc), Math.round(Math.sin(aa) * rr * sc), g2 * sc, sc * 2); } } ctx.restore(); }
    for (const f of flechas) D.dibujarBala(ctx, {x: SX(f.x), y: SY(f.y - 9), a: f.a, fam: 'arco', estilo: D.estiloFlecha(), t: ahora - f.t0, zoom: sc});
    if (hacha) dibujarHacha(ctx, P, sc, hacha, arma()); for (const p of S.players.values()) if (p.hacha && p.id !== S.me) dibujarHacha(ctx, P, sc, p.hacha, p.weapon);
    if (tirar?.a != null) { const m = manoYo(), objs = blancosHacha(), c = caeHacha(m.x, m.y, imanHacha(tirar.a, m.x, m.y, objs), objs, choca), a = Math.atan2(c.y - m.y, c.x - m.x); for (let d = 12 + (ahora / 45) % 7; d < c.d; d += 7) { const [x, y] = P(m.x + Math.cos(a) * d, m.y + Math.sin(a) * d); ctx.fillStyle = '#1a1c2c'; ctx.fillRect(Math.round(x - sc), Math.round(y), 3 * sc, sc); ctx.fillRect(Math.round(x), Math.round(y - sc), sc, 3 * sc); ctx.fillStyle = c.o ? '#ffd45c' : '#fff8e6'; ctx.fillRect(Math.round(x), Math.round(y), sc, sc); } }
  }
  function dibujarHacha(ctx, P, sc, h, w) {
    const im = D.imgArma(w?.k); if (!im || h.st === 'alza') return; const [fx0, fy0, fw, fh] = im.fr, esc = sc * (im.mano ? 1 : 0.75) * Math.min(1, 22 / Math.max(fw, fh)), e = now0() - h.t, vuela = h.st === 'va' || h.st === 'vuelve' || h.brava, izq = Math.cos(h.a) < 0 ? -1 : 1, giro0 = im.mano ? 0 : Math.PI / 4;
    const dib = (x, y, rot, alfa) => { const [px, py] = P(x, y); ctx.globalAlpha = alfa; ctx.save(); ctx.translate(Math.round(px), Math.round(py)); ctx.rotate(rot); ctx.scale(1, izq); ctx.drawImage(im.img, fx0, fy0, fw, fh, -fw * esc / 2, -fh * esc / 2, fw * esc, fh * esc); ctx.restore(); };
    ctx.save(); ctx.imageSmoothingEnabled = false; { const [px, py] = P(h.x, h.y + (vuela ? 9 : h.suelo ? 2 : 8)); ctx.globalAlpha = 0.28; ctx.fillStyle = '#0a0812'; ctx.fillRect(Math.round(px - 5 * sc), Math.round(py), 10 * sc, 2 * sc); }
    if (vuela) { ctx.globalCompositeOperation = 'lighter'; h.huella.forEach(([x, y, g], i) => dib(x, y, g * izq, 0.1 + 0.22 * (i + 1) / h.huella.length)); ctx.globalCompositeOperation = 'source-over'; dib(h.x, h.y, h.giro * izq, 1); }
    else { const tir = h.st === 'tira' ? Math.sin(e / 9) * 0.22 : Math.sin(e / 16) * 0.34 * Math.exp(-e / 130), base = h.suelo ? Math.PI / 2 - izq * 0.6 : h.a; dib(h.x + (h.st === 'tira' ? Math.sin(e / 7) : 0), h.y + (h.suelo ? 5 : 0), base + izq * giro0 + tir, 1); }
    ctx.restore();
  }
  function glifo(g, filas, col) { filas.forEach((f, y) => [...f].forEach((q, x) => { if (col[q]) { g.fillStyle = col[q]; g.fillRect(x, y, 1, 1); } })); }

  return {tensa: () => suena.tensa(), revienta: (x, y, r) => conFoco(x, y, () => suena.toca('revienta', {rate: r})), tiro: (m) => conFoco(m.x, m.y, () => suena.sale(m.fam, null, {fuerte: !!m.justo})), atacar, est, cambia, rodar, aprieta, suelta, toque, paso, freno, postura, brazo, capa, hit, prepara, mh, mv, esquive, para, especial, espPega, bala, pum, boton, glifo, objetivos, man, Y,
    mantiene: (on) => { apretado = on; }, ritmo: () => man.ritmo(), culata: () => { const e = aCulata(D.mira()); if (e) culatazo(e); return !!e; }, deSuelo: () => man.deSuelo(), fuera, esperaMia: ESPERA, rodarMs,
    corta() { man.corta(); tirar = null; apretado = false; }, limpiar() { man.limpiar(); hacha = null; tirar = null; guarda = null; fxs = []; difs = []; flechas = []; nubes = []; lote = []; evs = []; presos.clear(); gente.clear(); Y.lanzado = null; Y.quieto = 0; turno++; }, _hacha: () => hacha, _fxs: () => fxs};
}
