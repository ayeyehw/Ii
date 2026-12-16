// Mascotas de regalo en el navegador: la hoja de cuadros, cómo se dibuja cada una detrás de su dueño y la ventanita
// para elegir la tuya (una sola vez). Las reglas (lista, seguir, qué cuadro toca) están en plaza-mascotas.mjs.
// La ventana usa las mismas piezas que la Colección (sheet, px-panel, col-grid), así se ve igual.
import {MASCOTAS, MASCOTA, cuadroMascota} from './plaza-mascotas.mjs?v=1';

const C = 40; // cada cuadro de plaza/mascotas.png mide 40×40, con la mascota abajo al centro
// Dónde quedan los pies dentro del cuadro (la fila de abajo con píxeles), para pararlas en el suelo.
const PIE = {zorro: 39, zorroOscuro: 38, lagartija: 39, lobo: 40, pinguino: 40, robotcito: 40, orbe: 36, paraguas: 39, pajaroRojo: 34, shiba: 39, parca: 37};
let hoja = null;
export function cargar() {
  if (hoja !== null || typeof Image === 'undefined') return;
  hoja = false; const i = new Image(); i.onload = () => { hoja = i; }; i.src = './plaza/mascotas.png?v=1';
}

export function dibujar(ctx, m, t) {
  const c = hoja && cuadroMascota(m, t); if (!c) return;
  const [fila, col, espejo] = c, x = Math.round(m.x), y = Math.round(m.y), pie = PIE[m.id] ?? C;
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x, y, 7, 2.5, 0, 0, 7); ctx.fill();
  // el robotcito no tiene pasos: salta
  const salto = m.id === 'robotcito' && m.moving ? -Math.abs(Math.sin(t / 90)) * 3 : 0;
  ctx.save(); ctx.translate(x, Math.round(y - pie + salto));
  if (espejo) ctx.scale(-1, 1);
  ctx.drawImage(hoja, col * C, fila * C, C, C, -C / 2, 0, C, C);
  ctx.restore();
}

// Retrato quieto de frente, para la ventana.
function retrato(id) {
  const c = document.createElement('canvas'); c.width = C; c.height = C; c.style.imageRendering = 'pixelated';
  const pinta = () => { const g = c.getContext('2d'); g.clearRect(0, 0, C, C); g.drawImage(hoja, 0, (MASCOTA[id].i * 3 + 2) * C, C, C, 0, 0, C, C); };
  if (hoja) pinta(); else { cargar(); const espera = setInterval(() => { if (hoja) { clearInterval(espera); pinta(); } }, 100); }
  return c;
}

// La ventana del regalo. elegir(id) la llama quien la abre (plaza.js manda la elección al servidor).
// Se cierra sola al elegir; mientras no elijas, vuelve a salir la próxima vez que entres.
export function abrirRegalo(elegir) {
  if (typeof document === 'undefined' || document.getElementById('mascotaRegalo')) return;
  let sel = 'shiba';
  const sec = document.createElement('section'); sec.className = 'sheet'; sec.id = 'mascotaRegalo'; sec.setAttribute('aria-label', 'Un regalo: elige tu mascota');
  sec.innerHTML = `<div class="px-panel sheet-box">
    <header><h2>Un regalo <small>elige uno</small></h2></header>
    <p class="muted">Alguien dejó una caja con agujeritos en la plaza. Elige a uno; los demás se van a buscar otro dueño. No hay devoluciones.</p>
    <div class="col-grid"></div>
    <div class="sep" style="margin-top:10px;padding-top:8px;display:flex;align-items:center;gap:10px">
      <div style="flex:1"><b class="mr-nombre" style="color:#f0dfae;font-size:16px"></b><br><span class="mr-frase"></span><br><small class="muted">Te sigue a todas partes. Los demás lo ven.</small></div>
      <button class="px-btn primary" type="button">Llevármelo</button>
    </div></div>`;
  const grid = sec.querySelector('.col-grid'), nombre = sec.querySelector('.mr-nombre'), frase = sec.querySelector('.mr-frase');
  const marcar = () => {
    for (const b of grid.children) b.classList.toggle('sel', b.dataset.id === sel);
    nombre.textContent = MASCOTA[sel].nombre; frase.textContent = MASCOTA[sel].frase;
  };
  for (const m of MASCOTAS) {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.id = m.id; b.setAttribute('aria-label', m.nombre);
    b.append(retrato(m.id)); b.onclick = () => { sel = m.id; marcar(); };
    grid.append(b);
  }
  sec.querySelector('.px-btn.primary').onclick = () => { sec.remove(); elegir(sel); };
  marcar(); document.body.append(sec);
}

export const _p = {PIE, C};
