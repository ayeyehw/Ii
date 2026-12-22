// Las menas de las Tierras y lo que sueltan (Blender, fuentes en art/menas).
// menas.png: cuadros de 64 con el pie en (32, 52); una fila por mineral. Columnas: 3 estados (entera, rajada, a punto de ceder),
// 9 cuadros al perder el primer pedazo, 9 al perder el segundo, 12 al reventar, los restos, 9 al volver a crecer y 3 máscaras de la mena.
// minerales.png: cuadros de 32 con el pie en (16, 28); 12 cuadros de giro; dos filas por mineral (normal y rara).
const FILA = {recRoca: 0, recCobre: 1, recPlata: 2, recObsidiana: 3, recLunar: 4, recCalamina: 5, recSanguina: 6, recVidrio: 7};
const SUELTO = {mineral: 0, cobre: 1, plata: 2, obsidiana: 3, piedra_lunar: 4, calamina: 5, sanguina: 6, vidrio_grieta: 7};
const COLOR = ['#ffcf9a', '#ffb070', '#f4f7ff', '#c79aff', '#bfe9ff', '#b6ff8a', '#ff7a86', '#7affee'];
const F = {r0: 3, r1: 12, r2: 21, resto: 33, crece: 34, luz: 43}, PASO = 48;
const img = (src) => { let i = null; return () => (i ||= Object.assign(new Image(), {src})).complete && i.naturalWidth > 0 ? i : null; };
const menas = img('./plaza/menas.png?v=1'), sueltos = img('./plaza/minerales.png?v=1');
export const esMena = (k) => FILA[k] !== undefined;
export const menasListas = () => !!menas() && !!sueltos();
export const esMineral = (k) => SUELTO[k] !== undefined;
export const colorMena = (k) => COLOR[FILA[k]] || '#ffffff';
const tmp = document.createElement('canvas'); tmp.width = tmp.height = 64; const tx = tmp.getContext('2d');
const etapa = (c) => { const v = c.hp / (c.max || 1); return v <= 1 / 3 ? 2 : v <= 2 / 3 ? 1 : 0; };
const pinta = (ctx, A, col, fila, x, y) => ctx.drawImage(A, col * 64, fila * 64, 64, 64, x - 32, y - 52, 64, 64);
// luz: 0..1 por dónde va la luz de la grieta (null: apagada)
export function dibujarMena(ctx, c, t, luz) {
  const A = menas(); if (!A) return false;
  const fila = FILA[c.k], y = Math.round(c.y), ds = t - (c.sacudeT || -1e9), x = Math.round(c.x) + (ds >= 0 && ds < 170 ? Math.round(Math.sin(ds / 13) * 2.4 * (1 - ds / 170)) : 0), e = etapa(c);
  if (c.et === undefined) c.et = e;
  if (e > c.et) { c.rom = {f: e === 2 ? F.r1 : F.r0, t}; c.et = e; } else if (e < c.et) c.et = e;
  ctx.fillStyle = 'rgba(12,6,24,.3)'; ctx.beginPath(); ctx.ellipse(x, y - 1, 24, 6, 0, 0, 7); ctx.fill();
  const nace = Math.floor((t - c.nace) / 70);
  if (nace >= 0 && nace < 9) { pinta(ctx, A, F.crece + nace, fila, x, y); return true; } // vuelve a crecer del suelo
  let col = e, quieta = true;
  if (c.rom) { const f = Math.floor((t - c.rom.t) / PASO); if (f < 9) { col = c.rom.f + f; quieta = false; } else c.rom = null; }
  pinta(ctx, A, col, fila, x, y);
  if (quieta && (luz !== null || t < (c.justoT || 0))) { // la luz recorre la mena: en el medio se pone blanca, y ahí el golpe es justo
    const l = luz ?? 0.5, justo = (l > 0.36 && l < 0.64) || t < (c.justoT || 0), q = 10 + l * 44;
    tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, 64, 64); tx.drawImage(A, (F.luz + e) * 64, fila * 64, 64, 64, 0, 0, 64, 64);
    tx.globalCompositeOperation = 'source-in'; const an = justo ? 9 : 6;
    const g = tx.createLinearGradient(q - an - 3, 0, q + an + 3, 8); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.3, COLOR[fila]); g.addColorStop(0.5, justo ? '#ffffff' : COLOR[fila]); g.addColorStop(0.7, COLOR[fila]); g.addColorStop(1, 'rgba(255,255,255,0)');
    tx.globalAlpha = 1; tx.fillStyle = g; tx.fillRect(0, 0, 64, 64);
    const al = ctx.globalAlpha; ctx.globalAlpha = al * (justo ? 0.75 : 0.42); ctx.drawImage(tmp, x - 32, y - 52); ctx.globalAlpha = al;
  }
  if (c.triz) { const n = c.triz; ctx.fillStyle = 'rgba(20,12,30,.75)'; for (const [dx, dy, w, h] of [[-9, -14, 3, 1], [-6, -13, 1, 3], [-5, -10, 4, 1], [7, -17, 1, 4], [8, -13, 3, 1], [2, -8, 1, 4], [3, -5, 3, 1]].slice(0, 1 + n * 2)) ctx.fillRect(x + dx, y + dy, w, h); } // las trizaduras de los golpes a destiempo
  if (t < c.blanco) { const al = ctx.globalAlpha; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al * 0.5; pinta(ctx, A, col, fila, x, y); ctx.globalAlpha = al; ctx.globalCompositeOperation = 'source-over'; }
  const b = Math.floor(t / 90 + c.x * 13) % 34; // un destello de vez en cuando
  if (b < 4) { const sx = x - 8 + (Math.floor(c.x) * 7) % 18, sy = y - 22 + (Math.floor(c.y) * 5) % 12; ctx.fillStyle = '#ffffff'; ctx.fillRect(sx, sy, 1, 1); if (b === 1 || b === 2) { ctx.fillRect(sx - 1, sy, 3, 1); ctx.fillRect(sx, sy - 1, 1, 3); } }
  return true;
}
// Se acabó: revienta y deja los restos, que se borran de a poco. ms desde que cayó; devuelve cuánto dura.
export const DURA_REVIENTA = 12 * PASO + 2200;
export function dibujarRevienta(ctx, k, x, y, ms) {
  const A = menas(); if (!A) return; const f = Math.floor(ms / PASO), al = ctx.globalAlpha;
  if (f >= 12) ctx.globalAlpha = al * Math.max(0, 1 - Math.max(0, ms - 12 * PASO - 1200) / 1000);
  pinta(ctx, A, f < 12 ? F.r2 + f : F.resto, FILA[k], Math.round(x), Math.round(y)); ctx.globalAlpha = al;
}
// Cómo se porta cada mineral a los d segundos de tocar el suelo: [dx, alto, ancho, estira, cuadro, alfa]
function porte(i, d, sem) {
  const s = Math.sin, g = (v) => ((Math.floor(v) % 12) + 12) % 12;
  if (i === 0) return [0, 0, d < 0.12 ? 1.18 : 1, d < 0.12 ? 0.8 : 1, 0, 1]; // el hierro cae como plomo y ahí se queda
  if (i === 1) { const k = 1 - Math.exp(-d * 2); return [(sem - 0.5) * 14 * k, Math.abs(s(d * 9)) * 2 * Math.exp(-d * 3), 1, 1, g(k * 16), 1]; } // el cobre rueda
  if (i === 2) return [0, 1 + s(d * 3), 1, 1, g(d * 12), 1]; // la plata gira para que la miren
  if (i === 3) return [0, -3, 1, 1, g(sem * 12), 1]; // la obsidiana se clava
  if (i === 4) return [0, 9 + s(d * 2.6) * 2.5, 1, 1, g(d * 5), 1]; // la lunar flota
  if (i === 5) { const q = s(d * 13) * Math.exp(-(d % 1.5) * 3) * 0.24; return [0, 0, 1 + q, 1 - q, g(sem * 12), 1]; } // la calamina tiembla como gelatina
  if (i === 6) { const f = (d * 1.25) % 1, k = f < 0.12 ? 1.16 : f < 0.24 ? 1 : f < 0.36 ? 1.1 : 1; return [0, 1, k, k, 0, 1]; } // la sanguina late
  const f = (d * 1.4 + sem) % 1, b = f < 0.09; return [b ? (f < 0.045 ? 6 : -6) : 0, 5 + s(d * 3) * 2, 1, 1, g(d * 8), b ? 0.45 : 1]; // el vidrio parpadea de lugar
}
// x, y: el piso; alto: a cuánto va por el aire; ms: desde que lo soltaron (los que ya estaban, con un número grande)
export function dibujarMineral(ctx, k, x, y, alto, ms, sem) {
  const A = sueltos(); if (!A) return false;
  const i = SUELTO[k], enAire = ms < 640, p = enAire ? [0, 0, 1, 1, Math.floor(ms / 55) % 12, 1] : porte(i, (ms - 640) / 1000, sem), al = ctx.globalAlpha, w = Math.round(32 * p[2]), h = Math.round(32 * p[3]);
  const alt = alto + p[1], r = Math.max(4, 9 - alt * 0.12); ctx.fillStyle = 'rgba(12,6,24,.32)'; ctx.beginPath(); ctx.ellipse(Math.round(x + p[0]), Math.round(y), r, r * 0.32, 0, 0, 7); ctx.fill();
  ctx.globalAlpha = al * p[5]; ctx.drawImage(A, p[4] * 32, i * 64, 32, 32, Math.round(x + p[0] - w / 2), Math.round(y - alt - 28 * p[3]), w, h); ctx.globalAlpha = al;
  return true;
}
