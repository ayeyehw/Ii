// Elegir el plano de la casa: la lámina aprobada hecha pantalla. Una tarjeta por plano con la foto de la pieza, y la de la
// caja de la mudanza con el Maestro Tito. Tocas una (se pone dorada) y arriba a la derecha la confirmas. Sale sola la
// primera vez que entras a tu casa y, después, desde Casas > Mudarme. El servidor decide: responde con la casa ya armada.
import {PLANOS} from '../casa-core.mjs';
import {mudar} from '../plaza-casas.mjs';

const CAJA = {nombre: 'La caja de la mudanza', txt: 'Si te cambias de plano, lo que no quepa queda en la caja, sin ocupar mochila. No se pierde nada. Ni siquiera eso que te regalaron y no te gusta.'};
const ESPERA = 6000;                                            // ms sin respuesta = se cortó: se puede volver a tocar

// Cuántas cosas se irían a la caja al cambiar a ese plano: la misma mudanza del servidor, sobre una copia.
export function irianALaCaja(casa, plano) {
  const it = (m) => ({uid: m.uid, tpl: m.tpl, lugar: 'casa', pos: [m.i | 0, m.j | 0, m.dir | 0], ...(m.sobre ? {sobre: {...m.sobre}} : {}), ...(m.muro ? {muro: {lado: m.muro, k: m.k}} : {})});
  const room = {ledger: new Map([['yo', new Map((casa.muebles || []).map((m) => [m.uid, it(m)]))]]), casasSucias: new Set(), dirty: new Set(), gone: new Set()};
  const r = mudar(room, {id: 'x', owner: 'yo', plano: casa.plano || 'cuadrada', nivel: 0}, plano);
  return r.caja || 0;
}

// montarPlanos(caja, {mudar}) → {abrir({casa, primera}), cerrar(), abierto(), esperando()}
export function montarPlanos(caja, {mudar: pedir}) {
  const PX = window.PX, C = PX.C, $q = (s) => caja.querySelector(s), lista = $q('.planos'), ok = $q('.vivir'), cerrarB = $q('.cerrarPlanos'), cuenta = $q('.aLaCaja');
  const crema = {r: 6, relleno: '#fdf3da', patron: '#f7e9c8', borde: C.tinta, luz: '#fffaf0', labio: '#e9d3a2', alzado: 2}, oro = {...crema, borde: C.oro[2], relleno: '#fff7e2'};
  const boton = (t) => ({r: 5, relleno: t[1], rellenoL: t[0], labio: t[2], labioAlto: 1, borde: C.tinta, alzado: 2, corte: 0.5});
  let elegido = null, casa = null, primera = false, espera = 0, tarjetas = null;
  const actual = () => (primera ? null : casa?.plano || 'cuadrada');
  function armar() {                                            // las tarjetas se arman la primera vez que se abre (con sus fotos)
    tarjetas = Object.entries(PLANOS).map(([id, p]) => {
      const b = document.createElement('button'), im = document.createElement('img'), h = document.createElement('b'), n = document.createElement('small'), t = document.createElement('p');
      b.type = 'button'; b.className = 'plano'; b.dataset.plano = id; b.setAttribute('role', 'radio');
      im.src = new URL(`./planos/${id}.webp?v=1`, import.meta.url).href; im.alt = ''; im.width = 464; im.height = 300; im.draggable = false;
      h.textContent = p.nombre; t.textContent = p.txt; b.append(im, h, n, t); lista.append(b);
      PX.fondo(b, () => (id === elegido ? oro : crema));
      b.addEventListener('click', () => { if (espera) return; if (id !== elegido) window.SONIDO?.elegir?.(); elegido = id; pintar(); });
      return b;
    });
    const d = document.createElement('div'), cv = document.createElement('canvas'), h = document.createElement('b'), t = document.createElement('p'), im = new Image();
    d.className = 'plano mudanza'; cv.width = cv.height = 24; h.textContent = CAJA.nombre; t.textContent = CAJA.txt; d.append(cv, h, t); lista.append(d); PX.fondo(d, crema);
    im.onload = () => cv.getContext('2d').drawImage(im, 0, 0, 24, 24, 0, 0, 24, 24); im.src = new URL('./tito.png', import.meta.url).href;
    PX.fondo(ok, (el) => (el.classList.contains('no') ? {...boton(C.oro), relleno: C.hueco, rellenoL: C.crema2, labio: C.huecoD} : boton(C.oro)));
  }
  function pintar() {
    for (const b of tarjetas) {
      const id = b.dataset.plano, aqui = id === actual();
      b.setAttribute('aria-checked', String(id === elegido)); b.classList.toggle('elegido', id === elegido);
      b.querySelector('small').textContent = aqui ? 'aquí vives' : PLANOS[id].nota; b.__pintar?.();
    }
    const cambia = !!elegido && elegido !== actual(), n = cambia && !primera ? irianALaCaja(casa, elegido) : 0;
    cuenta.textContent = !cambia || primera ? '' : n ? `${n} a la caja` : 'Cabe todo';
    ok.classList.toggle('no', !cambia || !!espera); ok.querySelector('span').textContent = primera ? 'Vivir aquí' : 'Mudarme'; ok.__pintar?.();
  }
  function fin() { clearTimeout(espera); espera = 0; }
  ok.addEventListener('click', () => {
    if (espera) return;
    if (!elegido || elegido === actual()) { ok.classList.remove('tiembla'); void ok.offsetWidth; ok.classList.add('tiembla'); window.SONIDO?.no?.(); return; }
    espera = setTimeout(() => { fin(); pintar(); window.SONIDO?.no?.(); }, ESPERA);
    window.SONIDO?.toque?.(); pintar(); pedir(elegido);
  });
  function cerrar() { if (caja.hidden) return; fin(); caja.hidden = true; document.body.classList.remove('eligiendo'); }
  cerrarB.addEventListener('click', () => { if (!primera && !espera) { cerrar(); window.SONIDO?.cierra?.(); } });
  addEventListener('keydown', (e) => { if (!caja.hidden && e.key === 'Escape' && !primera && !espera) cerrar(); });
  return {
    abrir(o) {
      casa = o.casa; primera = !!o.primera; fin();
      if (!tarjetas) armar();
      if (caja.hidden) { elegido = primera ? Object.keys(PLANOS)[0] : actual(); caja.hidden = false; document.body.classList.add('eligiendo'); lista.scrollTop = 0; tarjetas.find((b) => b.dataset.plano === elegido)?.scrollIntoView({block: 'nearest'}); window.SONIDO?.abre?.(); }
      cerrarB.hidden = primera; $q('h1 small').hidden = !primera; pintar();
    },
    cerrar, abierto: () => !caja.hidden, esperando: () => !!espera, elegido: () => elegido,
  };
}
