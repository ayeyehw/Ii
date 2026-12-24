// El Libro de visitas: página aparte, solo para la cuenta que administra. Aquí no hay datos ni claves: los pide a
// /api/admin/visitas, y es el servidor quien decide si esta sesión puede verlos.
import {IMAGENES, lapiz, fondo, dibujarTorre, dibujarLista, dibujarPie, hm, rato} from './visitas-dibujo.mjs?v=1';

const $ = (s) => document.querySelector(s), CADA = 60000, CERCA = 900; // CERCA: desde este ancho entran las dos hojas
const S = {inf: null, rango: 'semana', vista: 'lista', sel: {}, arte: null, pide: false};
const imagen = (src) => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = './' + src; });
async function arte() {
  const k = Object.keys(IMAGENES), [A, ...l] = await Promise.all([fetch('./plaza/atlas.json?v=2').then((r) => r.json()), ...k.map((x) => imagen(IMAGENES[x])), document.fonts.load('11px Adoquin').catch(() => {})]);
  return {I: Object.fromEntries(k.map((x, i) => [x, l[i]])), F: A.frames};
}
function cartel(titulo, texto = '', enlace = null) {
  S.inf = null; $('#libro').hidden = $('#pie').hidden = true; $('#tabla').textContent = ''; const c = $('#cartel'); c.hidden = false; c.textContent = '';
  const b = document.createElement('b'); b.textContent = titulo; c.append(b, texto); if (enlace) { const a = document.createElement('a'); a.href = enlace[0]; a.textContent = enlace[1]; c.append(document.createElement('br'), a); }
}
async function pedir() {
  if (S.pide) return; S.pide = true;
  try {
    const r = await fetch('/api/admin/visitas', {cache: 'no-store'});
    if (r.status === 401) return cartel('El libro está cerrado.', 'Se abre con tu cuenta.', ['./', 'Iniciar sesión']);
    if (r.status === 403) return cartel('Este libro no es tuyo.', 'Vuelve a la plaza, que allá sí te esperan.', ['./plaza.html', 'Ir a La Plaza']);
    if (!r.ok) throw Error(r.status);
    S.inf = await r.json(); S.arte ||= await arte(); pintar();
  } catch { if (!S.inf) cartel('No se pudo abrir el libro.', 'Se vuelve a intentar en un minuto.'); } // con datos en pantalla, se quedan los últimos
  finally { S.pide = false; }
}
// Un lienzo de w × h puntos, con k píxeles de pantalla por punto.
function hoja(id, w, h, k) {
  const caja = $(id), c = caja.querySelector('canvas'), dpr = devicePixelRatio || 1; c.width = Math.round(w * k); c.height = Math.round(h * k); c.style.width = `${c.width / dpr}px`; c.style.height = `${c.height / dpr}px`;
  const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = false; return lapiz(g, S.arte.I, S.arte.F);
}
// Botones de verdad, transparentes, encima de lo dibujado: sirven con teclado y con lector de pantalla.
function botones(id, zonas, k) {
  const caja = $(id), u = k / (devicePixelRatio || 1), foco = document.activeElement?.dataset?.z; caja.querySelectorAll('button').forEach((b) => b.remove());
  for (const z of zonas) { const b = document.createElement('button'); b.type = 'button'; b.dataset.z = z.id; Object.assign(b.style, {left: `${z.x * u}px`, top: `${z.y * u}px`, width: `${z.w * u}px`, height: `${z.h * u}px`}); if (z.dia) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); } else { b.setAttribute('aria-label', z.di); b.setAttribute('aria-pressed', String(!!z.activa)); } caja.append(b); }
  if (foco) caja.querySelector(`button[data-z="${foco}"]`)?.focus({preventScroll: true});
}
function pintar() {
  if (!S.inf || !S.arte) return;
  const dpr = devicePixelRatio || 1, ancho = innerWidth >= CERCA, px = document.documentElement.clientWidth * dpr; document.body.classList.toggle('ancho', ancho);
  $('#cartel').hidden = true; $('#libro').hidden = false; $('#pie').hidden = ancho;
  if (ancho) {
    const k = Math.max(1, Math.min(Math.floor(px / 640), Math.max(Math.ceil(2 * dpr - 0.5), Math.floor(innerHeight * dpr / 400)))), wT = 248, wL = 392;
    $('#torre').hidden = $('#lista').hidden = false;
    const t = hoja('#torre', wT, 392, k); fondo(t, wT, 392); dibujarTorre(t, S.inf.gente, {x: 8, y: 12, w: 232, hs: 76, he: 72}); botones('#torre', [], k);
    const m = dibujarLista(t, S.inf, {w: wL - 12, pc: true, rango: S.rango, sel: S.sel, pinta: false}), h = Math.max(392, m.alto + 12), l = hoja('#lista', wL, h, k); fondo(l, wL, h); l.g.translate(4, 10);
    botones('#lista', dibujarLista(l, S.inf, {w: wL - 12, pc: true, rango: S.rango, sel: S.sel}).zonas.map((z) => ({...z, x: z.x + 4, y: z.y + 10})), k); $('#libro').style.paddingBottom = '0';
  } else {
    const k = Math.max(1, Math.floor(px / 260)), w = Math.floor(px / k), torre = S.vista === 'torre'; $('#torre').hidden = !torre; $('#lista').hidden = torre;
    if (torre) { const hs = 84, he = Math.max(72, Math.min(108, Math.floor((innerHeight * dpr / k - 38 - 60 - hs) / 4))), h = hs + he * 4 + 44, l = hoja('#torre', w, h, k); fondo(l, w, h); l.T('Libro de visitas', 10, 24, '#f0dfae', 22); l.T('De pie, los que están adentro ahora.', 10, 38, '#b7b2ac'); dibujarTorre(l, S.inf.gente, {x: Math.floor((w - 240) / 2), y: 48, w: 240, hs, he}); botones('#torre', [], k); }
    else { const p = hoja('#pie', w, 38, k), m = dibujarLista(p, S.inf, {w, rango: S.rango, sel: S.sel, pinta: false}), h = m.alto + 6, l = hoja('#lista', w, h, k); fondo(l, w, h); l.g.translate(0, 4); botones('#lista', dibujarLista(l, S.inf, {w, rango: S.rango, sel: S.sel}).zonas.map((z) => ({...z, y: z.y + 4})), k); }
    const p = hoja('#pie', w, 38, k); botones('#pie', dibujarPie(p, w, S.vista), k); $('#libro').style.paddingBottom = `calc(${38 * k / dpr}px + env(safe-area-inset-bottom))`;
  }
  tabla();
}
// Lo mismo, en palabras, para quien usa lector de pantalla.
function tabla() {
  const t = document.createElement('table'), fila = (l, th) => { const tr = document.createElement('tr'); for (const s of l) { const c = document.createElement(th ? 'th' : 'td'); c.textContent = s; tr.append(c); } t.append(tr); };
  fila(['Persona', 'Cuándo', 'Plaza', 'Calabozo', 'Piso', 'Nivel', 'Nota'], true); for (const d of S.inf.gente) { const [p, k] = rato(d, S.rango); fila([d.n, d.donde, hm(p), hm(k), d.hasta, d.nivel, `${d.frase} ${d.vencio}`]); } $('#tabla').replaceChildren(t);
}
document.addEventListener('click', (e) => {
  const z = e.target.closest?.('button[data-z]')?.dataset.z; if (!z) return; const [k, a, b] = z.split(':');
  if (k === 'r') S.rango = a; else if (k === 'v') { S.vista = a; scrollTo(0, 0); } else { const que = k !== 'yo' ? +b : S.sel.id === +a && S.sel.que === 'yo' && S.inf.gente.find((d) => d.id === +a)?.jefes ? 'jefes' : S.sel.id === +a && S.sel.que === 'jefes' ? 'jefes' : 'yo'; S.sel = S.sel.id === +a && S.sel.que === que && !S.sel.pasa ? {} : {id: +a, que}; }
  pintar();
});
// Con ratón basta pasar por encima de un día para leerlo.
document.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse') return; const z = e.target.closest?.('button[data-z^="dia:"]')?.dataset.z, [, a, b] = z ? z.split(':') : []; if (z ? S.sel.id !== +a || S.sel.que !== +b : S.sel.pasa) { S.sel = z ? {id: +a, que: +b, pasa: true} : {}; pintar(); } });
let espera = 0; addEventListener('resize', () => { cancelAnimationFrame(espera); espera = requestAnimationFrame(pintar); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) pedir(); });
setInterval(() => { if (!document.hidden) pedir(); }, CADA);
pedir();
