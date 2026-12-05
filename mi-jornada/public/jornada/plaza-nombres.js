// Carteles de la plaza (nombre, corona, vida, gesto): que no se encimen.
// Cada cartel es una caja en la pantalla {id, x, y, w, h}; "antes" es cuánto subió en el cuadro anterior.

// Sube la caja c justo encima de cada caja ya puesta que le estorbe, hasta quedar libre. Solo sube.
export function subirHastaLibre(c, puestas, gap = 0) {
  let y = c.y;
  // cada vuelta que mueve deja atrás al menos una caja para siempre: con puestas.length + 1 vueltas basta
  for (let movido = true, n = 0; movido && n <= puestas.length; n++) {
    movido = false;
    for (const r of puestas) if (c.x < r.x + r.w + gap && c.x + c.w + gap > r.x && y < r.y + r.h + gap && y + c.h + gap > r.y) { y = r.y - c.h - gap; movido = true; }
  }
  return y;
}

// La caja "fijo" (tu nombre) nunca se mueve. De las demás, las de más abajo en la pantalla (las que están
// adelante) se quedan sobre su cabeza y el resto sube encima de la que le tapa. Para que dos casi a la misma
// altura no se turnen el puesto, la que no estaba subida tiene "pega" píxeles de ventaja.
// Devuelve id → cuánto sube cada una (0 o negativo).
export function apilarNombres(cajas, {gap = 0, pega = 0} = {}) {
  const fondo = (c) => c.y + c.h + (Math.abs(c.antes || 0) < 0.5 ? pega : 0);
  const puestas = [], dy = new Map();
  for (const c of [...cajas].sort((a, b) => !!b.fijo - !!a.fijo || fondo(b) - fondo(a))) {
    const y = subirHastaLibre(c, puestas, gap);
    puestas.push({x: c.x, y, w: c.w, h: c.h}); dy.set(c.id, y - c.y);
  }
  return dy;
}

// Acerca un valor a su meta con una curva suave (tau en ms); el que recién llega aparece en su lugar.
export function suavizar(actual, meta, dt, tau = 90) {
  if (!Number.isFinite(actual)) return meta;
  const v = actual + (meta - actual) * (1 - Math.exp(-Math.max(0, dt) / tau));
  return Math.abs(meta - v) < 0.5 ? meta : v;
}
