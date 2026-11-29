// Utilidades de animación deterministas (dependen solo del tiempo t en segundos).
// Se comparten entre la versión JavaScript y la versión Remotion.

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;

export const ease = {
  linear: (k) => k,
  outCubic: (k) => 1 - Math.pow(1 - k, 3),
  outQuart: (k) => 1 - Math.pow(1 - k, 4),
  outExpo: (k) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k)),
  inCubic: (k) => k * k * k,
  inOutCubic: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  inOutQuart: (k) => (k < 0.5 ? 8 * k ** 4 : 1 - Math.pow(-2 * k + 2, 4) / 2),
  outBack: (k) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); },
};

// Progreso 0..1 entre dos instantes, con curva.
export const prog = (t, start, dur, curve = ease.outCubic) => curve(clamp((t - start) / dur));

// Interpola un valor entre puntos clave: keys = [[t0,v0],[t1,v1],...]
export function keys(t, points, curve = ease.inOutCubic) {
  if (t <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [t1, v1] = points[i], [t0, v0] = points[i - 1];
    if (t <= t1) return lerp(v0, v1, curve(clamp((t - t0) / (t1 - t0))));
  }
  return points[points.length - 1][1];
}

// Resorte amortiguado analítico: 0 -> 1 con rebote.
export function spring(t, start = 0, { freq = 2.2, damping = 0.42 } = {}) {
  const x = t - start;
  if (x <= 0) return 0;
  const w = 2 * Math.PI * freq, zeta = damping, wd = w * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * w * x) * (Math.cos(wd * x) + ((zeta * w) / wd) * Math.sin(wd * x));
}

// Pseudoaleatorio estable a partir de una semilla.
export const rand = (seed) => { const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };

export const fmtCLP = (n) => '$' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const fmtHM = (min) => { const h = Math.floor(min / 60), m = Math.round(min % 60); return `${h} h${m ? ' ' + String(m).padStart(2, '0') + ' min' : ''}`; };
