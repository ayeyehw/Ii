// La Tienda del día (sale del panel de la demo): una tarjeta crema con la cinta "Tienda", las monedas de la jornada en una
// lengüeta dorada, pestañas Muebles, Paredes y Pisos, la rejilla con lo de hoy y la ficha del elegido con Comprar.
// El servidor decide todo: 'tienda' trae la lista del día (tiendaDelDia), 'comprar' cobra y responde 'comprado' + 'me',
// o 'aviso' (falta / agotado) o 'full'. Las monedas son las mismas de la plaza: lo que gastas aquí se descuenta allá.
import {TEMPLATES} from '../plaza-catalog.mjs';
import {iconosListos, pintarRanura, medida} from './mochila.js?v=2';

// precio, si alcanza con tus monedas y cuántos tienes ya (puestos o guardados)
export function fichaTienda(tpl, monedas, libro = []) {
  const precio = TEMPLATES[tpl]?.costo ?? 0;
  return {precio, alcanza: monedas >= precio, tienes: libro.filter((it) => it.tpl === tpl).length};
}

const PESTANAS = [['muebles', 'Muebles'], ['paredes', 'Paredes'], ['suelos', 'Pisos']];

// montarTienda(caja, {pedir, comprar, alComprar}) → {abrir(si), abierta(), alTienda(m), alMe(m), alComprado(it), alNo(k)}
export function montarTienda(caja, {pedir, comprar, alComprar = () => {}, alCerrar = () => {}}) {
  const PX = window.PX, $q = (s) => caja.querySelector(s);
  const cinta = $q('.cinta'), bolsa = $q('.bolsa'), verMonedas = $q('.monedas'), tipos = $q('.tipos'), rejilla = $q('.rejilla'), pie = $q('.pie');
  const ficha = $q('.ficha'), grande = ficha.querySelector('.grande'), fNombre = ficha.querySelector('.nombre'), fPrecio = ficha.querySelector('.precio b'), fTienes = ficha.querySelector('.tienes'), bComprar = ficha.querySelector('.comprar');
  PX.fondo(caja, {r: 9, relleno: PX.C.crema, patron: PX.C.crema2, borde: PX.C.tinta, luz: PX.C.luz, labio: PX.C.labio, alzado: 2});
  PX.fondo(cinta, {r: 5, relleno: PX.C.oro[1], rellenoL: PX.C.oro[0], labio: PX.C.oro[2], labioAlto: 1, borde: PX.C.tinta, alzado: 1, corte: 0.5});
  PX.fondo(bolsa, {r: 5, relleno: PX.C.crema, rellenoL: '#fffdf3', labio: PX.C.labio, labioAlto: 1, borde: PX.C.tinta, alzado: 1, corte: 0.5});
  PX.fondo(tipos, {r: 5, relleno: PX.C.hueco, hueco: true, borde: PX.C.huecoB, alzado: 0});
  PX.fondo(ficha, {r: 7, relleno: PX.C.crema2, borde: PX.C.huecoB, alzado: 0});
  for (const m of caja.querySelectorAll('canvas.moneda')) { const f = PX.ICONOS.moneda; m.width = f[0].length; m.height = f.length; PX.icono(m.getContext('2d'), 'moneda', 0, 0); }
  let alcanza = true;
  PX.fondo(bComprar, () => (alcanza
    ? {r: 5, relleno: PX.C.menta[1], rellenoL: PX.C.menta[0], labio: PX.C.menta[2], labioAlto: 1, borde: PX.C.tinta, alzado: 2, corte: 0.5}
    : {r: 5, relleno: PX.C.crema2, rellenoL: PX.C.crema, labio: PX.C.labio, labioAlto: 1, borde: '#9a7a5c', alzado: 1, corte: 0.5}));
  const NADA = {r: 4, relleno: 'rgba(0,0,0,0)', borde: 'rgba(0,0,0,0)', alzado: 0};
  const ALZADO = {r: 4, relleno: PX.C.crema, rellenoL: '#fffdf3', labio: PX.C.labio, labioAlto: 1, borde: PX.C.tinta, alzado: 1, corte: 0.5};
  let tipo = 'muebles', hoy = null, elegido = null, monedas = 0, mostradas = 0, libro = [], aviso = '', tAviso = 0;
  const botones = PESTANAS.map(([id, nombre]) => {
    const b = document.createElement('button'), s = document.createElement('span');
    b.type = 'button'; b.className = 'col'; b.setAttribute('role', 'tab'); b.dataset.col = id; s.textContent = nombre; b.append(s); tipos.append(b);
    PX.fondo(b, (el) => (el.getAttribute('aria-selected') === 'true' ? ALZADO : NADA));
    b.addEventListener('click', () => { if (id !== tipo) { tipo = id; elegido = null; window.SONIDO?.pagina?.(); dibujar(); } });
    return b;
  });
  const pintarMonedas = () => { verMonedas.textContent = Math.round(mostradas); bolsa.__pintar?.(); };
  const salta = (el, clase = 'salta') => { el.classList.remove(clase); void el.offsetWidth; el.classList.add(clase); };
  const enPantallaBaja = () => matchMedia('(max-height:520px)').matches;
  function dibujarFicha() {
    const tpl = elegido; ficha.hidden = !tpl; if (!tpl) return;
    const f = fichaTienda(tpl, monedas, libro);
    pintarRanura(grande, tpl, {w: 44, h: enPantallaBaja() ? 30 : 40});
    fNombre.textContent = TEMPLATES[tpl]?.name || tpl; fPrecio.textContent = f.precio;
    fTienes.textContent = aviso && performance.now() < tAviso ? aviso : f.tienes ? `Tienes ${f.tienes}` : '';
    if (alcanza !== f.alcanza) { alcanza = f.alcanza; bComprar.__pintar?.(); }
    bComprar.classList.toggle('no', !f.alcanza);
  }
  function dibujar() {
    for (const b of botones) { b.setAttribute('aria-selected', String(b.dataset.col === tipo)); b.__pintar?.(); }
    tipos.__pintar?.(); rejilla.textContent = ''; pie.innerHTML = '&nbsp;';
    const lista = hoy?.[tipo] || [];
    if (!lista.includes(elegido)) elegido = lista[0] || null;
    for (const tpl of lista) {
      const b = document.createElement('button'), cv = document.createElement('canvas'), nombre = TEMPLATES[tpl]?.name || tpl;
      b.type = 'button'; b.className = 'pieza'; b.setAttribute('aria-label', nombre); b.dataset.tpl = tpl; b.append(cv); rejilla.append(b);
      pintarRanura(cv, tpl, {elegido: tpl === elegido});
      b.addEventListener('pointerenter', (e) => { pie.textContent = ''; const n = document.createElement('b'); n.textContent = nombre; const m = medida(tpl); pie.append(n, m ? ' · ' + m : ''); if (e.pointerType === 'mouse') window.SONIDO?.mover?.(); });
      b.addEventListener('pointerleave', () => { pie.innerHTML = '&nbsp;'; });
      b.addEventListener('click', () => {
        if (elegido === tpl) return;
        elegido = tpl; window.SONIDO?.elegir?.();
        for (const o of rejilla.querySelectorAll('.pieza')) pintarRanura(o.querySelector('canvas'), o.dataset.tpl, {elegido: o.dataset.tpl === elegido});
        dibujarFicha();
      });
    }
    dibujarFicha();
  }
  bComprar.addEventListener('click', () => {
    if (!elegido) return;
    if (!fichaTienda(elegido, monedas, libro).alcanza) { salta(bComprar, 'tiembla'); window.SONIDO?.no?.(); return; }
    comprar(elegido);
  });
  function abrir(si) {
    if (si === !caja.hidden) return;
    caja.hidden = !si; document.body.classList.toggle('comprando', si);
    if (si) { pedir(); iconosListos().then(dibujar); dibujar(); salta(caja, 'abre'); for (const el of [caja, cinta, bolsa, tipos, ficha, bComprar]) el.__pintar?.(); window.SONIDO?.abre?.(); }
    else { window.SONIDO?.cierra?.(); alCerrar(); }
  }
  return {
    abrir, abierta: () => !caja.hidden,
    alTienda(m) { hoy = {muebles: m.muebles || [], paredes: m.paredes || [], suelos: m.suelos || []}; if (!caja.hidden) dibujar(); },
    alMe(m) {
      libro = m.bag || libro;
      if (typeof m.coins === 'number' && m.coins !== monedas) {
        const desde = mostradas, hasta = m.coins, t0 = performance.now(), contar = monedas > m.coins && !caja.hidden;
        monedas = m.coins;
        if (!contar) { mostradas = hasta; pintarMonedas(); }
        else { const paso = (t) => { const k = Math.min(1, (t - t0) / 420); mostradas = desde + (hasta - desde) * (1 - (1 - k) * (1 - k)); pintarMonedas(); if (k < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); }
      }
      if (!caja.hidden) dibujarFicha();
    },
    alComprado(it) { window.SONIDO?.compra?.(); salta(bolsa); alComprar(it); },
    alNo(k) {                                                   // no alcanzó, se acabó o la mochila está llena
      aviso = k === 'full' ? 'Mochila llena' : k === 'agotado' ? 'Ya no queda' : ''; tAviso = performance.now() + 2200;
      salta(bComprar, 'tiembla'); window.SONIDO?.no?.();
      if (k === 'agotado') pedir();
      dibujarFicha(); setTimeout(() => { if (!caja.hidden) dibujarFicha(); }, 2300);
    },
  };
}
