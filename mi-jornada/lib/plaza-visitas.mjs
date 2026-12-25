// El libro de visitas: cuánto juega cada persona, solo para quien administra. La sala (plaza-room.mjs) avisa quién entra, qué
// hace y cuándo se va; aquí se suman los minutos por día y se arma el informe. No toca las reglas del juego ni manda nada
// a los teléfonos. Lo de antes de este libro no se puede contar: nadie lo anotó.
import {nivelDe} from './plaza-nivel.mjs';
import {ETAPAS, PISOS_ETAPA} from './plaza-descenso.mjs';
import {limpiarVencidos} from './calabozo-vueltas.mjs';

const MIN = 60000, DIA = 86400000, ZONA = 'America/Santiago';
// Un silencio más largo que esto es alguien que dejó el teléfono en la mesa: se cuenta hasta aquí y nada más. En el calabozo
// el teléfono solo avisa de piso en piso, así que se espera más.
export const SILENCIO = {plaza: 2 * MIN, cal: 10 * MIN};
export const REENTRA = 10 * MIN;   // volver antes de esto es la misma visita (se cortó la señal)
export const GUARDA = 20000;       // cada cuánto se escribe lo que se va sumando
const SOLO = new Set(['tic', 'ev']); // latidos que el teléfono manda solo, sin nadie tocándolo
const TORRE = 4 * PISOS_ETAPA;     // los pisos del descenso; la Grieta y la Guarida van aparte

const fmt = new Intl.DateTimeFormat('en-CA', {timeZone: ZONA, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'});
export function enChile(t) { const o = Object.fromEntries(fmt.formatToParts(t).map((x) => [x.type, x.value])); return {dia: `${o.year}-${o.month}-${o.day}`, h: +o.hour, hora: `${+o.hour}:${o.minute}`}; }
export const masDias = (dia, n) => new Date(Date.parse(dia + 'T12:00:00Z') + n * DIA).toISOString().slice(0, 10);
export const semanaHasta = (dia) => Array.from({length: 7}, (_, i) => masDias(dia, i - 6));
const lista = (s) => { try { const l = JSON.parse(s); return Array.isArray(l) ? l : []; } catch { return []; } };

export class Visitas {
  constructor(sql) {
    this.sql = sql || null; this.abiertas = new Map(); // conexión → {owner, t, m, plaza, cal}: lo que aún no se escribe
    if (!this.sql) return;
    this.sql.exec('CREATE TABLE IF NOT EXISTS visitas_dia (owner TEXT, dia TEXT, plaza INTEGER, cal INTEGER, entradas INTEGER, bajadas INTEGER, ult INTEGER, PRIMARY KEY (owner, dia))');
    this.sql.exec('CREATE TABLE IF NOT EXISTS visitas_gente (owner TEXT PRIMARY KEY, nuevo INTEGER, piso INTEGER, grieta INTEGER, guarida INTEGER, muertes TEXT, horas TEXT)');
  }
  filas(q, ...v) { return this.sql.exec(q, ...v).toArray(); }
  sumar(owner, now, {plaza = 0, cal = 0, entradas = 0, bajadas = 0}) {
    this.sql.exec(`INSERT INTO visitas_dia (owner, dia, plaza, cal, entradas, bajadas, ult) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(owner, dia) DO UPDATE SET plaza = plaza + excluded.plaza, cal = cal + excluded.cal, entradas = entradas + excluded.entradas, bajadas = bajadas + excluded.bajadas, ult = MAX(ult, excluded.ult)`,
    owner, enChile(now).dia, Math.round(plaza), Math.round(cal), entradas, bajadas, now);
  }
  persona(owner) {
    const r = this.filas('SELECT * FROM visitas_gente WHERE owner = ?', owner)[0];
    return {owner, nuevo: r?.nuevo || 0, piso: r?.piso || 0, grieta: r?.grieta || 0, guarida: r?.guarida || 0, muertes: lista(r?.muertes), horas: lista(r?.horas)};
  }
  guardarPersona(p) { this.sql.exec('INSERT OR REPLACE INTO visitas_gente (owner, nuevo, piso, grieta, guarida, muertes, horas) VALUES (?, ?, ?, ?, ?, ?, ?)', p.owner, p.nuevo, p.piso, p.grieta, p.guarida, JSON.stringify(p.muertes), JSON.stringify(p.horas)); }

  // La sala se durmió con gente adentro: lo pendiente viajó en el adjunto de su conexión.
  retomar(conn, owner, v) { if (this.sql && v && Number.isFinite(v.t)) this.abiertas.set(conn, {owner, t: v.t, m: v.m === 'cal' ? 'cal' : 'plaza', plaza: v.plaza || 0, cal: v.cal || 0, g: v.g || v.t}); }
  adjunto(conn) { const v = this.abiertas.get(conn); return v ? {t: v.t, m: v.m, plaza: v.plaza, cal: v.cal, g: v.g} : undefined; }

  entra(conn, owner, now, {nuevo = false, abajo = false} = {}) {
    if (!this.sql) return;
    const ult = this.filas('SELECT MAX(ult) u FROM visitas_dia WHERE owner = ?', owner)[0]?.u || 0;
    if (now - ult > REENTRA) {
      const p = this.persona(owner); if (!ult) p.nuevo = nuevo ? 1 : 0;
      p.horas = [...p.horas, enChile(now).h].slice(-8); this.guardarPersona(p); this.sumar(owner, now, {entradas: 1});
    }
    this.abiertas.set(conn, {owner, t: now, m: abajo ? 'cal' : 'plaza', plaza: 0, cal: 0, g: now});
  }
  contar(v, now) { const dt = Math.max(0, now - v.t); v[v.m] += Math.min(dt, SILENCIO[v.m]); v.t = Math.max(v.t, now); }
  // Pasó algo en esta conexión. El rato que corrió va a donde estaba antes; desde aquí, a donde quedó.
  toca(conn, tipo, abajo, now) {
    const v = this.abiertas.get(conn); if (!v) return;
    const m = abajo ? 'cal' : 'plaza'; if (SOLO.has(tipo) && m === v.m) return;
    this.contar(v, now); v.m = m; if (now - v.g < GUARDA) return false; this.escribir(v, now); return true;
  }
  escribir(v, now) { v.g = now; if (v.plaza + v.cal < 1) return; this.sumar(v.owner, now, {plaza: v.plaza, cal: v.cal}); v.plaza = v.cal = 0; }
  cierra(conn, now) { const v = this.abiertas.get(conn); if (!v) return; this.contar(v, now); this.escribir(v, now); this.abiertas.delete(conn); }

  // Lo que la sala le contestó a alguien sobre su partida: si abrió una nueva, en qué piso va y si murió.
  partida(owner, msg, now, seguida = false) {
    if (!this.sql) return;
    if (msg.t === 'calabozo') { this.piso(owner, msg.piso); if (!seguida) this.sumar(owner, now, {bajadas: 1}); }
    else if (msg.t === 'calabozoPiso') this.piso(owner, msg.piso);
  }
  piso(owner, piso) {
    if (!Number.isInteger(piso) || piso < 1) return;
    const e = ETAPAS[Math.floor((piso - 1) / PISOS_ETAPA)], k = e === 'grieta' || e === 'guarida' ? e : 'piso', v = k === 'piso' ? Math.min(piso, TORRE) : (piso - 1) % PISOS_ETAPA + 1;
    const p = this.persona(owner); if (v > p[k]) { p[k] = v; this.guardarPersona(p); }
  }
  muere(owner, piso) { if (!this.sql || !Number.isInteger(piso)) return; const p = this.persona(owner); p.muertes = [...p.muertes, piso].slice(-12); this.guardarPersona(p); this.piso(owner, piso); }
  olvidar(owner) { if (!this.sql) return; for (const [c, v] of this.abiertas) if (v.owner === owner) this.abiertas.delete(c); for (const t of ['visitas_dia', 'visitas_gente']) this.sql.exec(`DELETE FROM ${t} WHERE owner = ?`, owner); }

  // perfiles: Map owner → perfil guardado. dentro: Map owner → {abajo, casa}.
  informe(now, perfiles, dentro) {
    const hoy = enChile(now).dia, dias = semanaHasta(hoy);
    if (this.sql) for (const v of this.abiertas.values()) { this.contar(v, now); this.escribir(v, now); }
    const tot = new Map((this.sql ? this.filas('SELECT owner, SUM(plaza) plaza, SUM(cal) cal, SUM(entradas) entradas, SUM(bajadas) bajadas, MAX(ult) ult FROM visitas_dia GROUP BY owner') : []).map((r) => [r.owner, r]));
    const sem = new Map(); if (this.sql) for (const r of this.filas('SELECT owner, dia, plaza, cal FROM visitas_dia WHERE dia >= ?', dias[0])) (sem.get(r.owner) || sem.set(r.owner, new Map()).get(r.owner)).set(r.dia, [r.plaza, r.cal]);
    const gente = [...new Set([...perfiles.keys(), ...tot.keys()])].map((owner) => ficha({owner, f: perfiles.get(owner) || {}, p: this.sql ? this.persona(owner) : {owner, muertes: [], horas: []}, t: tot.get(owner), b: dias.map((d) => sem.get(owner)?.get(d) || [0, 0]), d: dentro.get(owner), now, hoy, dias}));
    return {ahora: now, hoy, dias, desde: this.sql ? this.filas('SELECT MIN(dia) d FROM visitas_dia')[0]?.d || null : null, gente};
  }
}

// ---------- cada persona, como sale en el libro ----------
const JEFES = {cripta: 'Huesardo', catedral: 'Kiki', fortaleza: 'Torreón', infierno: 'Tizón', grieta: 'la Fuente', guarida: 'el Coloso'};
const OTRO_JEFE = {cripta: 'Don Largo', catedral: 'Vitriel', fortaleza: 'Salva', infierno: 'El Hambre'}; // el segundo jefe de cada zona
const cayeron = (e, [a, b, c]) => [...(a || b ? [JEFES[e]] : []), ...(c ? [OTRO_JEFE[e] || JEFES[e]] : [])];
const SEMANA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const NUM = ['cero', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'];
const may = (s) => s[0].toUpperCase() + s.slice(1), num = (n) => NUM[n] || String(n);
export const diaNombre = (dia) => SEMANA[new Date(dia + 'T12:00:00Z').getUTCDay()];
export const diaCorto = (dia) => `${+dia.slice(8)} ${MESES[+dia.slice(5, 7) - 1]}`;
const junta = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`);
const hace = (dia, hoy) => Math.round((Date.parse(hoy) - Date.parse(dia)) / DIA);

function donde({d, t, f, hoy}) {
  if (d) return d.abajo ? 'En el calabozo' : d.casa ? 'En una casa' : 'En la plaza';
  if (!t?.ult) return f.day ? `El ${diaCorto(f.day)}` : 'Sin fecha'; // de antes del libro solo se sabe el último día
  const u = enChile(t.ult), n = hace(u.dia, hoy);
  return n <= 0 ? `Hoy, ${u.hora}` : n === 1 ? `Ayer, ${u.hora}` : n < 7 ? `${may(diaNombre(u.dia))}, ${u.hora}` : `El ${diaCorto(u.dia)}`;
}
function ficha({owner, f, p, t, b, d, now, hoy, dias}) {
  const venc = limpiarVencidos(f.jef), jefes = ETAPAS.filter((e) => venc[e]), corre = Number.isInteger(f.calRun?.piso) ? f.calRun.piso : 0;
  // lo más hondo: lo anotado, el jefe más lejano que cayó y el piso donde dejó una partida abierta
  const piso = Math.max(p.piso || 0, corre <= TORRE ? corre : 0, ...jefes.map((e) => { const i = ETAPAS.indexOf(e); return i < 4 ? (i + 1) * PISOS_ETAPA : 0; }));
  const bajo = piso || p.grieta || p.guarida || f.calDia || t?.bajadas; // calDia: cobró alguna bajada, aunque fuera antes del libro
  const hasta = piso ? `Hasta el piso ${piso}` : p.grieta ? `Grieta, piso ${p.grieta}` : p.guarida ? `Guarida, piso ${p.guarida}` : bajo ? 'Ya ha bajado' : p.nuevo ? 'Nunca ha bajado' : 'Sin bajadas anotadas'; // de quien venía de antes no se sabe
  const o = {owner, c: Number.isInteger(f.look?.c) ? f.look.c : 22, dentro: d ? (d.abajo ? 'cal' : 'plaza') : '', donde: donde({d, t, f, hoy}), nivel: nivelDe(f.xp).nivel, jefes: jefes.length, vencio: jefes.length ? `Venció a ${junta(jefes.flatMap((e) => cayeron(e, venc[e])))}.`.replace(/^Venció a el /, 'Venció al ') : '',
    piso, hasta, bajo: !!bajo, b, siempre: [t?.plaza || 0, t?.cal || 0], entradas: t?.entradas || 0, bajadas: t?.bajadas || 0, ult: t?.ult || 0};
  o.frase = frase({...o, p, hoy, dias, now}); return o;
}
// Una línea por persona. Todo lo que dice sale de lo anotado: si no alcanza para decirlo, no se dice.
export function frase({p, b, dentro, entradas, bajadas, siempre, ult, bajo, dias, now, hoy}) {
  if (!ult) return 'Venía antes de que existiera este libro.';
  const vino = b.map(([x, y]) => x + y >= MIN), n = vino.filter(Boolean).length, u = p.muertes.at(-1), min = Math.round((siempre[0] + siempre[1]) / MIN), dUlt = hace(enChile(ult).dia, hoy);
  let seg = 0; for (let i = p.muertes.length - 1; i >= 0 && p.muertes[i] === u; i--) seg++;
  let racha = 0; for (let i = vino[6] ? 6 : 5; i >= 0 && vino[i]; i--) racha++;
  if (seg >= 3) return `${may(num(seg))} muertes seguidas en el piso ${u}.${dentro === 'cal' ? ' Ahí sigue.' : ''}`;
  if (p.nuevo && entradas === 1 && !dentro && min < 10) return `Entró una vez. ${min < 1 ? 'Ni un minuto.' : min === 1 ? 'Un minuto.' : `${may(num(min))} minutos.`}`;
  if (racha >= 3 && !b.some(([, y]) => y >= MIN)) return `${may(num(racha))} días seguidos arriba. ${bajo || !p.nuevo ? 'Esta semana no baja.' : 'Al calabozo no baja.'}`;
  if (p.horas.length >= 4 && p.horas.every((h) => h >= 23 || h < 5)) return 'Entra siempre después de las once de la noche.';
  if (racha >= 3) return `Lleva ${num(racha)} días seguidos.`;
  if (dUlt >= 7) return `No viene hace ${dUlt} días.`;
  if (dUlt >= 3 && !dentro) { const c = b.filter(([, y]) => y >= MIN).length; return c ? `${c === 1 ? 'Bajó un día' : `Bajó ${num(c)} días`}. No ha vuelto.` : `No viene desde el ${diaNombre(enChile(ult).dia)}.`; }
  if (n >= 2) { const i = b.reduce((m, x, j) => (x[0] + x[1] > b[m][0] + b[m][1] ? j : m), 0); return `Su día más largo fue el ${diaNombre(dias[i])}.`; }
  if (bajadas) return bajadas === 1 ? 'Bajó una vez.' : `Ya van ${bajadas} bajadas.`;
  return bajo || !p.nuevo ? 'Vino, pero no bajó.' : 'Todavía no conoce el calabozo.';
}
