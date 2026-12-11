// Red del calabozo en grupo (sin nada del navegador, para poder probarla).
// El anfitrión manda cada ~80 ms los monstruos tal cual (limpios) y los demás los dibujan RETRASO ms atrás,
// interpolando entre dos instantáneas: así se mueven suaves aunque la red tenga saltos.
export const RETRASO = 120;
export const CADA_MS = 80; // instantáneas del anfitrión
export const YO_MS = 66; // posición propia (~15 por segundo)

const r2 = (v) => Math.round(v * 100) / 100;
// Copia para mandar: números con 2 decimales, sin funciones, Sets, Maps, undefined ni claves que empiecen con _.
export function limpio(o, prof = 0) {
  if (typeof o === 'number') return Number.isFinite(o) ? r2(o) : undefined;
  if (o === null || typeof o === 'string' || typeof o === 'boolean') return o;
  if (Array.isArray(o)) return prof > 2 ? undefined : o.map((v) => limpio(v, prof + 1)).filter((v) => v !== undefined);
  if (typeof o !== 'object' || o instanceof Set || o instanceof Map || prof > 2) return undefined;
  const out = {};
  for (const [k, v] of Object.entries(o)) { if (k[0] === '_') continue; const c = limpio(v, prof + 1); if (c !== undefined) out[k] = c; }
  return out;
}

// Búfer de posiciones [t, x, y] ordenado por tiempo (las que llegan tarde y viejas se botan).
export function bufPush(b, t, x, y) {
  if (b.length && t <= b[b.length - 1][0]) return;
  b.push([t, x, y]); if (b.length > 8) b.shift();
}
export function bufEn(b, t) {
  if (!b.length) return null;
  if (t <= b[0][0]) return [b[0][1], b[0][2]];
  for (let i = 1; i < b.length; i++) if (t <= b[i][0]) {
    const [t0, x0, y0] = b[i - 1], [t1, x1, y1] = b[i], k = (t - t0) / (t1 - t0 || 1);
    return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
  }
  const u = b[b.length - 1]; return [u[1], u[2]];
}
// El reloj del invitado sigue al del anfitrión: salta si está muy lejos; si no, se acerca de a poco (sin tirones).
export function ajustarReloj(local, remoto) {
  const err = remoto - local;
  return Math.abs(err) > 800 ? remoto : local + err * 0.1;
}
