// La intro de las Tierras Calladas: la primera vez que alguien sale al mundo abierto, un video corto
// (el conejo cruza el arco, sube la loma y ve el valle entero). Sale una sola vez por teléfono.
// Arranca en negro (como cualquier viaje) y al terminar se aclara sobre el valle. Se salta tocando la pantalla o con cualquier tecla. Si el video no carga, no pasa nada: se sigue jugando.
const CLAVE = 'pz-intro-tierras';
const SRC = './plaza/intro-tierras.mp4?v=1';
let andando = false;

const vista = () => { try { return localStorage.getItem(CLAVE) === '1'; } catch { return true; } };
const marcar = () => { try { localStorage.setItem(CLAVE, '1'); } catch {} };

export function primeraVez() {
  if (andando || vista() || typeof document === 'undefined') return false;
  andando = true; marcar();
  const capa = document.createElement('div');
  capa.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000;display:flex;align-items:center;justify-content:center;opacity:1;touch-action:none;cursor:pointer';
  const v = document.createElement('video');
  v.src = SRC; v.playsInline = true; v.preload = 'auto'; v.volume = 0.85;
  v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
  v.style.cssText = 'width:100%;height:100%;object-fit:contain;pointer-events:none;background:#000';
  capa.appendChild(v); document.body.appendChild(capa);
  const t0 = performance.now();
  let fin = false, espera = 0;
  const teclas = (e) => { e.stopPropagation(); e.preventDefault(); if (performance.now() - t0 > 700) cerrar(); };
  const cerrar = () => {
    if (fin) return; fin = true; clearTimeout(espera);
    window.removeEventListener('keydown', teclas, true);
    capa.style.transition = 'opacity .6s ease'; capa.style.opacity = '0';
    // la música se apaga con la imagen, no de golpe
    const v0 = v.volume, b0 = performance.now();
    const baja = () => { const k = Math.min(1, (performance.now() - b0) / 600); v.volume = v0 * (1 - k); if (k < 1) requestAnimationFrame(baja); };
    requestAnimationFrame(baja);
    setTimeout(() => { v.pause(); v.removeAttribute('src'); v.load(); capa.remove(); andando = false; }, 650);
  };
  window.addEventListener('keydown', teclas, true); // las flechas no mueven al personaje detrás del video
  capa.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); if (performance.now() - t0 > 700) cerrar(); });
  v.addEventListener('ended', cerrar);
  v.addEventListener('error', cerrar);
  const arranca = () => {
    const p = v.play();
    if (p && p.catch) p.catch(() => { v.muted = true; v.play().catch(cerrar); }); // si el teléfono no deja sonar, se ve igual en silencio
  };
  if (v.readyState >= 3) arranca(); else v.addEventListener('canplay', arranca, {once: true});
  espera = setTimeout(() => { if (!fin && v.paused && v.currentTime === 0) cerrar(); }, 6000); // red lenta: mejor seguir jugando
  return true;
}

export const _p = {CLAVE, SRC};
