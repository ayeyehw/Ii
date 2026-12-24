// El dibujo del Libro de visitas: la torre (la plaza arriba y las cuatro etapas debajo, con cada persona en el piso más hondo
// que alcanzó) y la lista (cuánto jugó cada una). Todo va en puntos de pixel; quien llama pone la escala. Sin red ni DOM.
import {CR, pinta, ventana, fila} from './plaza-cristal.mjs';

export const ORO = '#c98a2b', AZUL = '#4f8fdc';
const MIN = 60000, INI = ['D', 'L', 'M', 'M', 'J', 'V', 'S'], SEM = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'], MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const wd = (dia) => new Date(dia + 'T12:00:00Z').getUTCDay();
export const hm = (ms) => { const m = Math.round(ms / MIN); return m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m / 60} h`; };
export const RANGOS = [['hoy', 'Hoy'], ['semana', '7 días'], ['todo', 'Todo']];
export const IMAGENES = {atlas: 'plaza/atlas.png?v=3', nave: 'calabozo/catedral/sala-nave.png', patio: 'calabozo/fortaleza/patio-cabo.png', inf: 'calabozo/infierno.png', cripta: 'calabozo/cripta/cripta.png', pasto: 'plaza/suelo-plaza.png'};
const ET = [{n: 'Cripta', a: '#a9b0a0', l: '#6f776c', m: '#3f4842', s: '#262d2a'}, {n: 'Catedral', a: '#c9c4ee', l: '#8b88c4', m: '#454680', s: '#2a2b56'}, {n: 'Fortaleza', a: '#b9c2e0', l: '#747da6', m: '#3d4368', s: '#262a47'}, {n: 'Infierno', a: '#e8a077', l: '#8a4a3a', m: '#432624', s: '#271518'}];

// [plaza, calabozo] de alguien en el rango elegido, y la lista ordenada de más a menos.
export const rato = (d, rango) => (rango === 'hoy' ? d.b[6] : rango === 'todo' ? d.siempre : d.b.reduce((a, x) => [a[0] + x[0], a[1] + x[1]], [0, 0]));
export const ordenar = (gente, rango) => [...gente].sort((a, b) => { const s = (d) => { const [p, k] = rato(d, rango); return p + k; }; return s(b) - s(a) || !!b.dentro - !!a.dentro || b.ult - a.ult || a.n.localeCompare(b.n); });
export const desdeTexto = (dia) => (dia ? `Se cuenta desde el ${+dia.slice(8)} de ${MES[+dia.slice(5, 7) - 1]}` : 'Todavía no se ha anotado a nadie');

// Un lápiz para un lienzo g con las imágenes I y los cuadros del atlas F.
export function lapiz(g, I, F) {
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const ancho = (s, t = 11) => { g.font = `${t}px Adoquin, ui-monospace, monospace`; return Math.round(g.measureText(s).width); };
  const T = (s, x, y, c = CR.txt, t = 11, al = 'left', sombra = true) => {
    const w = ancho(s, t), X = Math.round(al === 'right' ? x - w : al === 'center' ? x - w / 2 : x), d = t > 11 ? 2 : 1;
    g.textBaseline = 'alphabetic'; g.textAlign = 'left'; if (sombra) { g.fillStyle = 'rgba(4,4,12,.85)'; g.fillText(s, X + d, y + d); } g.fillStyle = c; g.fillText(s, X, y); return w;
  };
  const cabe = (s, w) => { if (ancho(s) <= w) return s; let l = [...s]; while (l.length && ancho(l.join('') + '…') > w) l.pop(); return l.join('').trimEnd() + '…'; };
  const pj = (c, row, x, y, k = 1, a = 1) => { g.globalAlpha = a; g.drawImage(I.atlas, (c % 6) * 216, Math.floor(c / 6) * 120 + row * 24, 24, 24, Math.round(x - 12 * k), Math.round(y - 24 * k), 24 * k, 24 * k); g.globalAlpha = 1; };
  return {g, I, F, R, T, ancho, cabe, pj, P: (l, x, y) => pinta(g, l, x, y, 1)};
}
const corta = (g, x, y, w, h, f) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); f(); g.restore(); };
export function fondo({R}, w, h) { R(0, 0, w, h, '#0b0c16'); for (let y = 0; y < h; y += 2) R(0, y, w, 1, 'rgba(120,132,190,.018)'); }

// ---------- la torre ----------
function muro({g, I, R}, i, x, y, w, h) { // el muro de cada etapa, con el arte del calabozo
  corta(g, x, y, w, h, () => {
    R(x, y, w, h, ET[i].s);
    if (i === 0) { R(x, y, w, h, '#4a4f4c'); for (let f = 0; f < 7; f++) for (let a = x - (f % 2) * 12; a < x + w; a += 24) { R(a, y + f * 8, 23, 7, (a * 7 + f * 13) % 5 ? '#59605b' : '#666d63'); R(a, y + f * 8, 23, 1, '#767d70'); } for (const a of [66, 178]) g.drawImage(I.cripta, 230, 122, 70, 76, x + a - 35, y - 14, 70, 76); }
    if (i === 1) for (let a = x; a < x + w; a += 352) g.drawImage(I.nave, 16, 0, 352, 48, a, y, 352, 48);
    if (i === 2) for (let a = x; a < x + w; a += 336) g.drawImage(I.patio, 24, 0, 336, 48, a, y, 336, 48);
    if (i === 3) { for (let a = x; a < x + w; a += 48) g.drawImage(I.inf, 31, 49, 48, 52, a, y - 2, 48, 52); for (const a of [46, 126, 206]) g.drawImage(I.inf, 65, 222, 22, 30, x + a, y + 18, 22, 30); }
    const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, 'rgba(8,8,18,.42)'); q.addColorStop(0.45, 'rgba(8,8,18,.62)'); q.addColorStop(1, 'rgba(8,8,18,.9)'); g.fillStyle = q; g.fillRect(x, y, w, h);
  });
}
// Varias personas en el mismo sitio se reparten a lo ancho. Devuelve sus letreros, que se ponen al final y juntos.
function grupo(L, l, x, w, y) {
  const paso = Math.min(l.length > 2 ? 40 : 54, l.length > 1 ? (w - 26) / (l.length - 1) : 0), x0 = x + w / 2 - paso * (l.length - 1) / 2;
  return l.map((d, i) => { const X = Math.round(x0 + i * paso); if (d.dentro) { const G = L.g.createRadialGradient(X, y - 10, 2, X, y - 10, 24); G.addColorStop(0, 'rgba(255,220,140,.35)'); G.addColorStop(1, 'rgba(255,220,140,0)'); L.g.fillStyle = G; L.g.fillRect(X - 24, y - 34, 48, 40); } L.R(X - 7, y - 2, 14, 2, 'rgba(0,0,0,.35)'); L.pj(d.c, d.dentro ? 0 : 4, X, y, 1, d.dentro ? 1 : 0.72); return {d, X, y}; });
}
// Los nombres de una franja, sin taparse: cada uno sobre su cabeza; si ahí ya hay otro, un renglón más arriba o un poco al lado.
function letreros(L, l, x, w, renglones) {
  const fin = [];
  for (const {d, X, y} of l) {
    const n = L.cabe(d.n, 60), a = L.ancho(n), quiere = Math.max(x + 6, Math.min(x + w - a - 6, Math.round(X - a / 2))); let k = 0; while (k < renglones && (fin[k] ?? -99) > quiere - 7) k++;
    if (k === renglones) k = fin.indexOf(Math.min(...fin)); const izq = Math.max(quiere, (fin[k] ?? -99) + 7), Y = y - 24 - k * 11; fin[k] = izq + a;
    L.R(izq - 3, Y - 9, a + 5, 11, 'rgba(9,10,20,.78)'); L.T(n, izq, Y, d.dentro ? CR.bien : CR.txt2, 11, 'left', false);
  }
}
export function dibujarTorre(L, gente, {x, y, w, hs, he}) {
  const {g, I, F, R, T} = L, suelo = y + hs - 10, ar = F.arbolAncho, pw = Math.floor(w / 4);
  corta(g, x, y, w, hs, () => {
    const q = g.createLinearGradient(0, y, 0, y + hs); q.addColorStop(0, '#141a3a'); q.addColorStop(1, '#3a4a78'); g.fillStyle = q; g.fillRect(x, y, w, hs);
    for (let i = 0; i < 22; i++) R(x + (i * 53 + 17) % w, y + (i * 29 + 5) % (hs - 30), 1, 1, i % 4 ? 'rgba(220,226,255,.5)' : '#fff6d8');
    g.drawImage(I.atlas, ar[0], ar[1], ar[2], ar[3], x + w - ar[2] - 6, suelo + 4 - ar[3], ar[2], ar[3]);
    for (let a = x; a < x + w; a += 130) g.drawImage(I.pasto, 0, 20, 130, 10, a, suelo, 130, 10); R(x, suelo, w, 1, '#a6dc6a'); R(x, y + hs - 1, w, 1, '#2b1c1c');
  });
  T('La plaza', x + 8, y + 14, CR.chispa);
  corta(g, x, y, w, hs, () => letreros(L, grupo(L, gente.filter((d) => !d.piso), x + 14, w - 66, suelo + 3), x, w - 52, 2));
  for (let i = 0; i < 4; i++) {
    const Y = y + hs + i * he, E = ET[i]; muro(L, i, x, Y, w, he);
    for (let n = 0; n < 4; n++) {
      const X = x + n * pw, W = n === 3 ? w - 3 * pw : pw, sy = Y + he - 20 + n * 4;
      R(X, sy, W, Y + he - sy, E.m); R(X, sy, W, 1, E.a); R(X, sy + 1, W, 2, E.l); R(X, sy + 3, 1, Y + he - sy - 3, E.s); for (let a = X + 9; a < X + W - 4; a += 17) R(a, sy + 6 + (a % 3), 8, 1, E.s);
      T(String(i * 4 + n + 1), X + W - (n === 3 ? 11 : 7), Y + he - 3, n === 3 ? CR.oro : CR.txt2, 11, 'right');
    }
    R(x, Y, w, 1, '#05060c'); T(E.n, x + 8, Y + 13, CR.claro);
    corta(g, x, Y, w, he, () => letreros(L, [0, 1, 2, 3].flatMap((n) => grupo(L, gente.filter((d) => d.piso === i * 4 + n + 1), x + n * pw, pw - 8, Y + he - 19 + n * 4)), x, w, 2));
  }
  L.P(ventana(w + 4, hs + he * 4 + 8), x - 2, y - 2);
}

// ---------- la lista ----------
const corona = ({R}, x, y) => { for (const [a, b, w, h] of [[0, 0, 1, 5], [3, 0, 1, 5], [6, 0, 1, 5], [1, 2, 5, 3]]) R(x + a, y + b, w, h, '#f7c548'); R(x, y + 4, 7, 1, '#a8691f'); return 7; };
function barras({R, T}, d, dias, x, y, alto, max, sel) {
  d.b.forEach(([p, k], i) => { const X = x + i * 11, hp = p >= MIN / 2 ? Math.max(1, Math.round(p / max * alto)) : 0, hk = k >= MIN / 2 ? Math.max(1, Math.round(k / max * alto)) : 0;
    if (sel === i) R(X - 1, y - 2, 10, alto + 15, 'rgba(211,188,142,.17)'); R(X, y + alto, 8, 1, 'rgba(180,154,108,.5)'); if (hk) R(X, y + alto - hk, 8, hk, AZUL); if (hp) R(X, y + alto - hk - (hk ? 1 : 0) - hp, 8, hp, ORO);
    T(INI[wd(dias[i])], X + 4, y + alto + 11, i === 6 || sel === i ? CR.claro : CR.txt3, 11, 'center', false); });
}
const chip = ({R, T}, c, s, x, y) => { R(x, y - 7, 6, 6, c); return 10 + T(s, x + 10, y, CR.txt); };
// Qué dice la segunda línea: la frase; al tocar el retrato, sus visitas y después sus jefes; al tocar una barra, ese día.
export const linea = (d, dias, sel) => (sel === 'yo' ? `${d.entradas === 1 ? '1 visita' : `${d.entradas} visitas`} y ${d.bajadas === 1 ? '1 bajada' : `${d.bajadas} bajadas`} desde que se cuenta.` : sel === 'jefes' ? d.vencio : Number.isInteger(sel) ? `${SEM[wd(dias[sel])]}: plaza ${hm(d.b[sel][0])}, calabozo ${hm(d.b[sel][1])}` : d.frase);
// Si no cabe entera, se queda con las oraciones que sí caben antes de cortar una por la mitad.
const entra = (L, s, w) => { let t = s; while (L.ancho(t) > w && /\. /.test(t)) t = t.slice(0, t.lastIndexOf('. ') + 1); return L.cabe(t, w); };
function renglones({ancho}, s, w) { const o = []; for (const p of s.split(' ')) { const t = o.length ? `${o.at(-1)} ${p}` : p; if (o.length && ancho(t) <= w) o[o.length - 1] = t; else o.push(p); } return o; }

/** Dibuja la lista (o solo la mide si pinta es false). Devuelve el alto y las zonas que se pueden tocar. */
export function dibujarLista(L, inf, {w, pc = false, rango = 'semana', sel = {}, pinta: si = true}) {
  const M = pc ? 0 : 8, W = w - M * 2, zonas = [], {R, T, ancho, P, pj, g} = L, D = ordenar(inf.gente, rango), adentro = D.filter((d) => d.dentro).length;
  const total = D.reduce((a, d) => { const [p, k] = rato(d, rango); return a + p + k; }, 0), max = Math.max(30 * MIN, ...D.flatMap((d) => d.b.map(([p, k]) => p + k)));
  const ahora = adentro ? `${adentro} adentro ahora` : 'Nadie adentro ahora', entre = `Entre todos, ${hm(total)}`, yT = pc ? 32 : 46;
  if (si) {
    T('Libro de visitas', M + (pc ? 0 : 2), 22, CR.claro, 22);
    if (pc) { T('Solo lo ves tú', W, 10, CR.txt3, 11, 'right'); T(ahora, W, 24, adentro ? CR.bien : CR.txt3, 11, 'right'); T(entre, W, 45, CR.txt, 11, 'right'); }
    else { T(ahora, 10, 38, adentro ? CR.bien : CR.txt3); T(entre, w - 10, 38, CR.txt, 11, 'right'); }
  }
  let x = M; for (const [id, s] of RANGOS) { const a = ancho(s) + 14; if (si) { P(fila(a, 18, id === rango ? 'viva' : 'tenue'), x, yT); T(s, x + 7, yT + 13, id === rango ? CR.chispa : CR.txt2); } zonas.push({id: 'r:' + id, x, y: yT, w: a, h: 18, di: s, activa: id === rango}); x += a + 4; }
  let y = pc ? 56 : 70;
  const alto = pc ? 54 : 79, bx = M + W - 84;
  for (const d of D) {
    const [p, k] = rato(d, rango), X = M + 52, s = sel.id === d.id ? sel.que : null, tx = linea(d, inf.dias, s);
    zonas.push({id: `yo:${d.id}`, x: M + 4, y: y + 4, w: 44, h: 44, di: `Más de ${d.n}`, activa: s === 'yo' || s === 'jefes'});
    d.b.forEach((_, i) => zonas.push({id: `dia:${d.id}:${i}`, x: bx + i * 11 - 1, y: y + 2, w: 11, h: pc ? 48 : 46, dia: true}));
    if (si) {
      P(fila(W, alto, 'normal'), M, y); const ry = y + (pc ? 8 : 7); P(fila(38, 38, d.dentro ? 'lista' : 'normal'), M + 7, ry); corta(g, M + 9, ry + 2, 34, 34, () => pj(d.c, 0, M + 26, ry + 41, 2));
      let q = X + T(d.n, X, y + (pc ? 15 : 16), CR.chispa) + 6; q += T(`nv ${d.nivel}`, q, y + (pc ? 15 : 16), CR.txt3) + 6; if (d.jefes) { q += corona(L, q, y + (pc ? 9 : 10)) + 3; q += T(String(d.jefes), q, y + (pc ? 15 : 16), CR.oro) + 6; }
      const cd = d.dentro ? CR.bien : CR.txt3;
      if (pc) {
        T(d.donde, q + 2, y + 15, cd); T(hm(p + k), bx - 12, y + 17, CR.txt, 11, 'right'); T(entra(L, tx, bx - 8 - X), X, y + 30, s === null ? CR.txt2 : CR.claro);
        let c = X; if (p || !k) c += chip(L, ORO, hm(p), c, y + 45) + 10; if (k) c += chip(L, AZUL, hm(k), c, y + 45) + 10; T(d.hasta, c, y + 45, d.piso ? CR.oro : CR.txt3); barras(L, d, inf.dias, bx, y + 6, 32, max, s);
      } else {
        T(hm(p + k), X, y + 30, CR.txt); T(d.donde, X, y + 44, cd); T(entra(L, tx, W - 16), M + 8, y + 59, s === null ? CR.txt2 : CR.claro);
        let c = M + 8; if (p || !k) c += chip(L, ORO, hm(p), c, y + 72) + 8; if (k) chip(L, AZUL, hm(k), c, y + 72); T(d.hasta, M + W - 8, y + 72, d.piso ? CR.oro : CR.txt3, 11, 'right'); barras(L, d, inf.dias, bx, y + 8, 28, max, s);
      }
    }
    y += alto + 3;
  }
  if (!D.length) { if (si) T('Página en blanco. Falta que alguien entre a la plaza.', M + 2, y + 16, CR.txt2); y += 26; }
  y += 12; if (si) { let q = M + 2; q += chip(L, ORO, 'Plaza', q, y) + 14; chip(L, AZUL, 'Calabozo', q, y); }
  const notas = [desdeTexto(inf.desde) + '.']; if (inf.nunca?.length) { const l = inf.nunca.slice(0, 6), mas = inf.nunca.length - l.length; notas.push(`Con cuenta, pero nunca han entrado: ${mas ? `${l.join(', ')} y ${mas} más` : l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l.at(-1)}` : l[0]}.`); }
  for (const s of notas) for (const r of renglones(L, s, W - 4)) { y += 14; if (si) T(r, M + 2, y, CR.txt3); }
  return {alto: y + 8, zonas, orden: D};
}
/** Los dos botones de abajo del celular. */
export function dibujarPie(L, w, vista) {
  const b = (w - 20) / 2; fondo(L, w, 38); L.R(0, 0, w, 1, 'rgba(180,154,108,.42)');
  return [['lista', 'Quién y cuánto'], ['torre', 'Hasta dónde']].map(([id, s], i) => { const x = 8 + i * (b + 4), on = vista === id; L.P(fila(Math.floor(b), 28, on ? 'viva' : 'tenue'), Math.round(x), 5); L.T(s, x + b / 2, 23, on ? CR.chispa : CR.txt2, 11, 'center'); return {id: 'v:' + id, x, y: 5, w: b, h: 28, di: s, activa: on}; });
}
