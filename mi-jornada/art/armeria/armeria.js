// Armería: elige cualquier arma de la plaza y prueba contra los bots.
import {TEMPLATES} from './plaza-catalog.mjs';
const $ = (id) => document.getElementById(id);
const FAMS = [['espada', 'Espadas'], ['lanza', 'Lanzas'], ['hacha', 'Hachas'], ['martillo', 'Martillos'], ['arco', 'Arcos'], ['tirador', 'Tirador'], ['baston', 'Bastones']];
const QCOL = ['#a3a7c2', '#fff8e6', '#9be7a0', '#5fb0e6', '#c07ef0', '#f7c548'];
const QNOM = ['Común', 'Normal', 'Buena', 'Rara', 'Épica', 'Legendaria'];
const listo = () => new Promise((ok) => { const t = setInterval(() => { if (window.__pz?.S?.joined) { clearInterval(t); ok(window.__pz); } }, 200); });
const [img, map] = await Promise.all([new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = './plaza/objetos.png?v=4'; }), fetch('./plaza/objetos.json?v=4').then((r) => r.json())]);
const pz = await listo();
const armas = Object.values(TEMPLATES).filter((t) => t.fam && t.id !== 'espada_piedra');
function icono(t) {
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), f = map[t.icon]; g.imageSmoothingEnabled = false;
  if (f) { const k = f[2] > 20 || f[3] > 20 ? 1 : 2; g.drawImage(img, f[0], f[1], f[2], f[3], Math.floor((32 - f[2] * k) / 2), Math.floor((32 - f[3] * k) / 2), f[2] * k, f[3] * k); }
  return c;
}
function pintar() {
  const lista = $('armLista'); lista.replaceChildren();
  for (const [fam, nombre] of FAMS) {
    const de = armas.filter((t) => t.fam === fam).sort((a, b) => a.q - b.q); if (!de.length) continue;
    const h = document.createElement('div'); h.className = 'arm-fam'; h.textContent = nombre; lista.append(h);
    const grid = document.createElement('div'); grid.className = 'arm-grid';
    for (const t of de) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'px-btn arm-it' + (pz.S.weapon?.k === t.id ? ' on' : '');
      b.style.borderColor = QCOL[t.q]; const txt = document.createElement('span'); txt.textContent = t.name;
      const sub = document.createElement('i'); sub.textContent = QNOM[t.q] + (t.set ? ' · set ' + t.set : '') + (t.el ? ' · ' + t.el : ''); txt.append(sub);
      b.append(icono(t), txt);
      b.onclick = () => { pz.darArma(t.id); $('armas').hidden = true; };
      grid.append(b);
    }
    lista.append(grid);
  }
}
$('armBtn').onclick = () => { pintar(); $('armas').hidden = false; };
$('peleaBtn').onclick = () => {
  const on = $('peleaBtn').getAttribute('aria-pressed') !== 'true';
  pz.botsPelean(on); $('peleaBtn').setAttribute('aria-pressed', String(on)); $('peleaBtn').textContent = on ? 'Bots pelean' : 'Bots tranquilos';
};
pz.darArma('espada_hierro');
// nivel para probar las mazmorras: 1 Cripta, 15 Fortaleza, 30 Infierno
const NIVELES = [1, 15, 30, 50]; let nv = 1;
const ponerNivel = () => { pz.nivel(NIVELES[nv]); $('nivelBtn').textContent = 'Nv ' + NIVELES[nv]; };
$('nivelBtn').onclick = () => { nv = (nv + 1) % NIVELES.length; ponerNivel(); };
ponerNivel();
$('plataBtn').onclick = () => pz.plata(9999, 99);
$('calBtn').onclick = () => { ponerNivel(); pz.calabozo(); };
