// El globo de diálogo de la casa. Un globo crema abajo al centro con el nombre de quien habla en una
// etiqueta inclinada, el texto que aparece letra a letra (cada letra con su sonido) sin saltos de línea a mitad de palabra,
// palabras destacadas en color, una flecha que bota cuando se puede seguir y, si hay pregunta, un globo chico de
// opciones arriba a la derecha. Se avanza tocando la pantalla o con E, espacio o Enter; las opciones también con flechas.
// Guía de sensación: las conversaciones de Animal Crossing y Pokopia (no su aspecto).
import {SONIDO} from './sonido.js?v=1';

const PX = window.PX;
const LETRAS_POR_SEGUNDO = 34;

export function crearCharla() {
  const raiz = document.createElement('div'); raiz.id = 'dialogo'; raiz.hidden = true;
  raiz.innerHTML = '<div class="pila"><div class="opciones" hidden><ul></ul></div><div class="globo" role="dialog"><div class="quien"><span></span></div><p class="texto"></p><canvas class="flecha" width="9" height="6" hidden></canvas></div></div>';
  document.body.append(raiz);
  const pila = raiz.querySelector('.pila'), globo = raiz.querySelector('.globo'), quien = raiz.querySelector('.quien');
  const nombre = quien.querySelector('span'), texto = raiz.querySelector('.texto'), flecha = raiz.querySelector('.flecha');
  const cajaOp = raiz.querySelector('.opciones'), lista = cajaOp.querySelector('ul');
  PX.icono(flecha.getContext('2d'), 'flecha', 0, 0);

  let tono = PX.C.oro, colaX = null;
  PX.fondo(globo, () => ({r: 11, relleno: PX.C.crema, patron: PX.C.crema2, borde: PX.C.tinta, luz: PX.C.luz, labio: PX.C.labio, alzado: 2, cola: colaX === null ? null : {x: colaX, alto: 5, ancho: 10}}));
  PX.fondo(quien, () => ({r: 5, relleno: tono[1], rellenoL: tono[0], labio: tono[2], labioAlto: 1, borde: PX.C.tinta, alzado: 1, corte: 0.5}));
  PX.fondo(cajaOp, {r: 8, relleno: PX.C.crema, borde: PX.C.tinta, luz: PX.C.luz, labio: PX.C.labio, alzado: 2});

  let guion = [], i = -1, letras = [], mostradas = 0, espera = 0, completo = true, opciones = null, elegida = 0;
  let fin = null, gesto = null, apuntar = null, voz = {}, cerrando = false;

  // la punta del globo apunta a quien habla, salvo que choque con la etiqueta del nombre o quede en la orilla.
  // Se mide sin transformaciones (offset*), porque al abrir el globo está creciendo.
  function ubicarCola() {
    const x = apuntar?.(), U = PX.U();
    colaX = null;
    if (x != null) {
      const izq = pila.offsetLeft - pila.offsetWidth / 2 + globo.offsetLeft, cx = (x - izq) / U;
      if (cx > (quien.offsetLeft + quien.offsetWidth) / U + 6 && cx < globo.offsetWidth / U - 14) colaX = Math.round(cx);
    }
    globo.__pintar?.();
  }

  function preparar(linea) {
    texto.textContent = ''; letras = [];
    let em = false;
    for (const ch of linea) {
      if (ch === '*') { em = !em; continue; }
      const s = document.createElement('span'); s.textContent = ch; s.className = em ? 'em oculta' : 'oculta';
      texto.append(s); letras.push({s, ch});
    }
    texto.setAttribute('aria-label', linea.replaceAll('*', ''));
    mostradas = 0; espera = 0.08; completo = false; flecha.hidden = true;
  }
  function terminar() {
    completo = true;
    const p = guion[i];
    if (p?.opciones) mostrarOpciones(p.opciones); else flecha.hidden = false;
  }
  function mostrarPaso(p) {
    cajaOp.hidden = true; opciones = null;
    preparar(p.d);
    if (p.gesto) gesto?.(p.gesto);
    ubicarCola();
    globo.classList.remove('salta'); void globo.offsetWidth; globo.classList.add('salta');
  }
  function siguiente(salto) {
    if (salto) i = guion.findIndex((p) => p.etiqueta === salto); else i++;
    while (i >= 0 && i < guion.length && guion[i].etiqueta) i++;
    if (i < 0 || i >= guion.length) { cerrar(); return; }
    if (guion[i].ir) { siguiente(guion[i].ir); return; }
    mostrarPaso(guion[i]);
  }

  function mostrarOpciones(ops) {
    opciones = ops; elegida = 0; lista.textContent = '';
    ops.forEach(([t], k) => {
      const li = document.createElement('li'), c = document.createElement('canvas'), s = document.createElement('span');
      c.width = c.height = 7; PX.icono(c.getContext('2d'), 'puntero', 0, 0); s.textContent = t; li.append(c, s);
      li.addEventListener('pointerenter', () => marcar(k));
      li.addEventListener('pointerdown', (e) => { e.stopPropagation(); marcar(k, true); elegir(); });
      lista.append(li);
    });
    cajaOp.hidden = false; cajaOp.classList.remove('asoma'); void cajaOp.offsetWidth; cajaOp.classList.add('asoma');
    cajaOp.__pintar?.(); marcar(0, true); SONIDO.asoma();
  }
  function marcar(k, callado) {
    if (!opciones) return;
    k = (k + opciones.length) % opciones.length;
    if (k !== elegida && !callado) SONIDO.mover();
    elegida = k; [...lista.children].forEach((li, j) => li.classList.toggle('sel', j === k));
  }
  function elegir() {
    if (!opciones) return;
    const ir = opciones[elegida][1]; SONIDO.elegir(); cajaOp.hidden = true; opciones = null; siguiente(ir);
  }

  function avanzar() {
    if (raiz.hidden || cerrando) return;
    if (!completo) { for (const {s} of letras) s.classList.remove('oculta'); mostradas = letras.length; terminar(); return; }
    if (opciones) { elegir(); return; }
    SONIDO.pagina(); siguiente();
  }

  function cerrar() {
    cerrando = true; SONIDO.cierra(); raiz.classList.remove('abre'); raiz.classList.add('cierra');
    setTimeout(() => { raiz.hidden = true; raiz.classList.remove('cierra'); cerrando = false; const f = fin; fin = null; f?.(); }, 170);
  }

  // escribir: lo mueve el cuadro a cuadro del juego (así la prueba puede adelantar el tiempo)
  function cuadro(dt) {
    if (raiz.hidden || completo) return;
    espera -= dt;
    while (espera <= 0 && mostradas < letras.length) {
      const {s, ch} = letras[mostradas++]; s.classList.remove('oculta');
      SONIDO.letra(ch, voz);
      const sig = letras[mostradas]?.ch || '';
      espera += 1 / LETRAS_POR_SEGUNDO + (/[.!?]/.test(ch) && sig === ' ' ? 0.24 : /[,;:]/.test(ch) && sig === ' ' ? 0.11 : 0);
    }
    if (mostradas >= letras.length) terminar();
  }

  raiz.addEventListener('pointerdown', (e) => { e.preventDefault(); avanzar(); });
  addEventListener('keydown', (e) => {
    if (raiz.hidden) return;
    const k = e.key.toLowerCase();
    if (['e', ' ', 'enter', 'f'].includes(k)) { if (!e.repeat) avanzar(); }
    else if (opciones && ['arrowup', 'w', 'arrowleft', 'a'].includes(k)) marcar(elegida - 1);
    else if (opciones && ['arrowdown', 's', 'arrowright', 'd'].includes(k)) marcar(elegida + 1);
    else return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);

  return {
    hablar(pasos, o = {}) {
      guion = pasos; i = -1; gesto = o.gesto; apuntar = o.apuntar; voz = o.voz || {}; tono = o.tono || PX.C.oro;
      nombre.textContent = o.quien || '';
      raiz.hidden = false; raiz.classList.remove('cierra'); raiz.classList.add('abre');
      quien.__pintar?.(); SONIDO.abre();
      return new Promise((ok) => { fin = ok; siguiente(); });
    },
    cuadro, avanzar,
    activa: () => !raiz.hidden,
    escribiendo: () => !raiz.hidden && !completo,
    estado: () => ({abierta: !raiz.hidden, paso: i, completo, opciones: opciones ? opciones.map(([t]) => t) : null, elegida, texto: texto.getAttribute('aria-label') || ''}),
  };
}
