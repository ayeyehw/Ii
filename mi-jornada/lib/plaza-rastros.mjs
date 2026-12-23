// Las criaturas del Bosque: dejan huellas que llevan a su escondite. Cada tanto se asoman a mirar; si te ven moverte, o si
// corres cerca, se arrancan. Con calma se atrapan a mano; si las espantas con una red detrás, caen solas.
import {findPath} from './plaza-maps.mjs';
// noche: 0 de día, 1 de noche. r: rareza (peso al sortear). cm: tamaño normal. cebo: cuánta carnada deja para pescar.
export const CRIATURAS = {
  conejo: {nom: 'Conejo hoja', noche: 0, peso: 10, cm: 24, paga: 4, cebo: 1, txt: 'Sale de día. Cree que las orejas lo camuflan.'},
  erizo: {nom: 'Erizo de moras', noche: 0, peso: 8, cm: 16, paga: 5, cebo: 3, txt: 'Sale de día. Rueda sobre su almuerzo y lo lleva puesto.'},
  rana: {nom: 'Rana con corona', noche: 0, peso: 2.5, cm: 12, paga: 12, cebo: 2, txt: 'De día, casi nunca. Nadie le ha preguntado de qué reino.'},
  honguito: {nom: 'Hongo caminante', noche: 1, peso: 10, cm: 14, paga: 5, cebo: 1, txt: 'Sale de noche. Si lo miras fijo, es un hongo.'},
  polilla: {nom: 'Polilla de luna', noche: 1, peso: 8, cm: 9, paga: 6, cebo: 2, txt: 'Sale de noche. No deja huellas: deja polvo.'},
  mapache: {nom: 'Mapache honesto', noche: 1, peso: 2.5, cm: 41, paga: 14, cebo: 1, txt: 'De noche, casi nunca. Te devuelve una moneda. Era tuya.'},
};
export const IDS_CRIATURA = Object.keys(CRIATURAS), esCriatura = (k) => typeof k === 'string' && Object.hasOwn(CRIATURAS, k);
export const PARA_MASCOTA = 5, mascotaDe = (k) => 'b_' + k; // con cinco de la misma especie, una se queda contigo
// dónde se esconden: matas, troncos huecos, pasto alto, madrigueras (x, y al pie de lo que las tapa)
export const ESCONDITES = [[232, 224], [288, 236], [420, 244], [516, 244], [598, 244], [36, 330], [346, 326], [414, 314], [560, 314], [658, 308], [100, 422], [140, 484], [206, 482], [446, 348], [420, 428], [280, 478], [370, 494], [392, 464], [500, 484], [630, 484]];
export const TRAMPAS = [{k: 'red', x: 262, y: 404}, {k: 'jaula', x: 152, y: 446}, {k: 'jaula', x: 382, y: 402}];
export const LIBRETA = {x: 562, y: 224, r: 44};
export const VIVAS = 3, OYE = 74, TOMA = 24, HUIDAS = 3, VIDA = 12 * 60000, REPONE = 25000, PAGAS_DIA = 10, REGALO_CINTA = 6, DORADA = 0.05, CEBO_MAX = 30;
// el ciclo de cada una: tranquila, levanta las orejas (aviso) y mira
export const CICLO = 3600, AVISA = 2300, MIRA = 2650, GRACIA = 300;
export const fase = (c, now) => (((now - c.f0) % CICLO) + CICLO) % CICLO;
const mira = (c, now) => fase(c, now) >= MIRA + GRACIA; // la gracia cubre lo que demora la conexión
const CALMA = 0.45, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export const nuevoBosque = () => ({l: [], cintas: [], deuda: {}, sig: 1, repone: 0});
const LARGO = 18;
// huellas cada 18 px por donde de verdad se puede caminar: [x, y, hacia dónde]
export function huellas(a, b) {
  const r = findPath('bosque', a[0], a[1], b[0], b[1]); if (!r?.length) return null;
  const out = []; let p = a, falta = LARGO;
  for (const q of r) { let d = dist(p, q); const an = Math.atan2(q[1] - p[1], q[0] - p[0]); while (d >= falta) { p = [p[0] + Math.cos(an) * falta, p[1] + Math.sin(an) * falta]; d -= falta; falta = LARGO; out.push([Math.round(p[0]), Math.round(p[1]), +an.toFixed(2)]); } falta -= d; p = q; }
  return out;
}
const sorteo = (l, peso, rnd) => { let s = rnd() * l.reduce((a, x) => a + peso(x), 0); for (const x of l) if ((s -= peso(x)) <= 0) return x; return l.at(-1); };
function nace(b, now, noche, rnd) {
  const libres = ESCONDITES.map((_, i) => i).filter((i) => !b.l.some((c) => c.h === i)), h = libres[Math.floor(rnd() * libres.length)], fin = ESCONDITES[h];
  const lejos = ESCONDITES.filter((e) => dist(e, fin) > 170 && dist(e, fin) < 420), ini = lejos[Math.floor(rnd() * lejos.length)], pts = ini && huellas(ini, fin); if (!pts || pts.length < 5) return null;
  const listas = b.cintas.filter((c) => now - c.t > 20 * 3600000 && CRIATURAS[c.k].noche === noche), cinta = listas.length && rnd() < 0.5 ? listas[Math.floor(rnd() * listas.length)] : null; // la que alguien soltó ayer
  if (cinta) b.cintas.splice(b.cintas.indexOf(cinta), 1);
  const k = cinta?.k || sorteo(IDS_CRIATURA.filter((q) => CRIATURAS[q].noche === noche), (q) => CRIATURAS[q].peso, rnd);
  const c = {id: b.sig++, k, v: cinta ? cinta.v : rnd() < DORADA ? 1 : 0, cm: cinta ? cinta.cm : Math.max(1, Math.round(CRIATURAS[k].cm * (0.7 + (rnd() + rnd() + rnd()) * 0.27))), cinta: cinta ? {o: cinta.o, name: cinta.name} : null, h, x: fin[0], y: fin[1], pts, est: 'oculta', f0: now - Math.floor(rnd() * CICLO), al: 0, u: now, t: now, hu: 0};
  b.l.push(c); return c;
}
export const pubCriatura = (c, now) => ({id: c.id, k: c.k, v: c.v, x: c.x, y: c.y, pts: c.pts, est: c.est, f: fase(c, now), ...(c.est === 'huye' ? {va: Math.max(0, now - c.sale), dur: c.dur, tr: c.tr} : {}), ...(c.est === 'red' ? {tr: c.tr} : {}), cinta: c.cinta ? 1 : undefined});
export const pubBosque = (b, now) => ({l: b.l.map((c) => pubCriatura(c, now))});

// Una persona se movió cerca: devuelve la criatura que se asustó, si alguna, y cuánto desconfía la más cercana. El ruido es
// lo que te pasas del paso lento (36 px por segundo), sumado: así da lo mismo si la conexión entrega varios pasos juntos.
const LENTO = 36, RUIDO = 18;
export function acecho(b, p, x, y, now) {
  const d = Math.hypot(x - p.x, y - p.y); let cerca = null, sospecha = null;
  for (const c of b.l) if (c.est === 'oculta' && Math.hypot(x - c.x, y - c.y) <= OYE) { cerca = c; break; }
  if (!cerca) { p.ruido = 0; p.ruidoT = now; return {}; }
  p.ruido = Math.max(0, (p.ruido || 0) - (now - (p.ruidoT || now)) / 1000 * LENTO) + d; p.ruidoT = now;
  for (const c of b.l) {
    if (c.est !== 'oculta' || Math.hypot(x - c.x, y - c.y) > OYE) continue;
    c.al = Math.max(0, c.al - (now - c.u) / 1000 * CALMA); c.u = now; if (mira(c, now)) c.al += d / 6; // te vio moverte
    const n = Math.max(c.al, p.ruido / RUIDO); if (n >= 1) { p.ruido = 0; return {huye: c}; } if (!sospecha || n > sospecha.n) sospecha = {id: c.id, n: +n.toFixed(2)};
  }
  return {sospecha};
}
const ocupada = (b, i) => b.l.some((c) => c.tr === i);
// Se arranca hacia el otro lado de quien la asustó. Si en esa dirección hay una trampa libre, cae.
export function espantar(b, c, p, now, rnd = Math.random) {
  const ax = c.x - p.x, ay = c.y - p.y, al = Math.hypot(ax, ay) || 1, cos = (q) => ((q[0] - c.x) * ax + (q[1] - c.y) * ay) / al / (dist(q, [c.x, c.y]) || 1);
  let tr = -1, mejor = 0.82; TRAMPAS.forEach((t, i) => { const q = [t.x, t.y], d = dist(q, [c.x, c.y]); if (!ocupada(b, i) && d > 20 && d < 200 && cos(q) > mejor) { mejor = cos(q); tr = i; } });
  c.hu++; let fin, h = -1;
  if (tr >= 0) fin = [TRAMPAS[tr].x, TRAMPAS[tr].y + 6];
  else { const l = ESCONDITES.map((e, i) => ({e, i, d: dist(e, [c.x, c.y])})).filter((q) => q.d > 80 && q.d < 280 && !b.l.some((o) => o.h === q.i)).sort((a, z) => cos(z.e) - cos(a.e)).slice(0, 2), q = l[Math.floor(rnd() * l.length)]; if (q) { fin = q.e; h = q.i; } }
  const pts = fin && huellas([c.x, c.y], fin);
  if (!pts?.length || (tr < 0 && c.hu >= HUIDAS)) { b.l.splice(b.l.indexOf(c), 1); b.repone = now + REPONE; return null; } // se aburrió de ti
  Object.assign(c, {est: 'huye', pts, h, tr: tr >= 0 ? tr : undefined, x: fin[0], y: fin[1], sale: now, dur: Math.round(pts.length * LARGO / 165 * 1000), por: p.id, al: 0}); return c;
}
// Lo que pasa solo: llegan a donde iban, se cansan de esperar y nacen otras. ev: qué contar; {cae} trae la que cayó en una trampa.
export function pasoBosque(b, now, noche, rnd = Math.random) {
  let cambio = false; const cae = [];
  for (const c of [...b.l]) {
    if (c.est === 'huye' && now >= c.sale + c.dur) { cambio = true; if (c.tr >= 0) { c.est = 'red'; c.t = now; cae.push(c); } else Object.assign(c, {est: 'oculta', f0: now, u: now, al: 0}); }
    else if (c.est === 'red' ? now - c.t > 5000 : c.est === 'oculta' && now - c.t > VIDA) { b.l.splice(b.l.indexOf(c), 1); b.repone = Math.max(b.repone, now + REPONE); cambio = true; }
  }
  if (b.l.length < VIVAS && now >= b.repone && nace(b, now, noche ? 1 : 0, rnd)) { cambio = true; if (b.l.length >= VIVAS) b.repone = 0; }
  return {cambio, cae};
}
export const alAlcance = (c, p) => c.est === 'oculta' && Math.hypot(p.x - c.x, p.y - c.y) <= TOMA;

export function limpiarCria(x) {
  const l = {}, n = (v, m) => (Number.isInteger(v) && v > 0 ? Math.min(v, m) : 0);
  for (const k of IDS_CRIATURA) { const q = x?.l?.[k]; if (q && n(q.n, 99999)) l[k] = {n: n(q.n, 99999), cm: n(q.cm, 999), v: q.v ? 1 : 0}; }
  return {l, dia: typeof x?.dia?.d === 'string' && Number.isInteger(x.dia.n) ? {d: x.dia.d, n: Math.max(0, x.dia.n)} : null};
}
// Queda anotada en la libreta y se va libre, con una cinta tuya. Las primeras del día pagan.
export function anotar(b, cria, c, p, dia, now) {
  const a = cria.l[c.k], z = CRIATURAS[c.k], nueva = !a, record = !!a && c.cm > a.cm; cria.l[c.k] = {n: (a?.n || 0) + 1, cm: Math.max(a?.cm || 0, c.cm), v: a?.v || c.v ? 1 : 0};
  if (cria.dia?.d !== dia) cria.dia = {d: dia, n: 0}; const paga = cria.dia.n++ < PAGAS_DIA ? z.paga * (c.v ? 4 : 1) : 0;
  const ajena = c.cinta && c.cinta.o !== p.owner ? c.cinta : null; if (ajena) { const q = Object.hasOwn(b.deuda, ajena.o) ? b.deuda[ajena.o] : {n: 0, name: '', k: ''}; b.deuda[ajena.o] = {n: Math.min(60, q.n + REGALO_CINTA), name: p.name || '', k: c.k}; }
  b.cintas.push({o: p.owner, name: p.name || '', k: c.k, v: c.v, cm: c.cm, t: now}); if (b.cintas.length > 24) b.cintas.shift();
  return {k: c.k, v: c.v, cm: c.cm, nueva, record, n: cria.l[c.k].n, paga: paga + (ajena ? REGALO_CINTA : 0), cebo: z.cebo, de: ajena?.name, masc: cria.l[c.k].n === PARA_MASCOTA};
}
export const cobrarDeuda = (b, owner) => { if (!Object.hasOwn(b.deuda, owner)) return null; const q = b.deuda[owner]; delete b.deuda[owner]; return q; };
export const exportBosque = (b) => ({cintas: b.cintas, deuda: b.deuda});
export function importBosque(w) {
  const b = nuevoBosque(), txt = (v) => (typeof v === 'string' ? v.slice(0, 40) : '');
  for (const c of Array.isArray(w?.cintas) ? w.cintas.slice(-24) : []) if (c && esCriatura(c.k) && typeof c.o === 'string' && Number.isFinite(c.t)) b.cintas.push({o: c.o, name: txt(c.name), k: c.k, v: c.v ? 1 : 0, cm: Number.isInteger(c.cm) ? c.cm : 1, t: c.t});
  for (const [o, q] of Object.entries(w?.deuda || {})) if (Number.isInteger(q?.n) && q.n > 0 && esCriatura(q.k)) b.deuda[o] = {n: Math.min(60, q.n), name: txt(q.name), k: q.k};
  return b;
}
