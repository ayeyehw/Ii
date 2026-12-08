// Forja del herrero: sube un arma de +0 a +10. Cada nivel cuesta más monedas y, desde +3, cristales de forja.
// Datos puros, compartidos por el servidor y el navegador.
export const MAX_FORJA = 10;

const nivel = (f) => Math.max(0, Math.min(MAX_FORJA, Number(f) | 0));

// Lo que cuesta pasar de +f a +f+1 un arma de calidad q; null si ya está en +10.
export function costoForja(q, f) {
  const k = nivel(f), c = Math.max(0, Math.min(5, Number(q) | 0));
  if (k >= MAX_FORJA) return null;
  return {monedas: (10 + 6 * c) * (k + 1) + 6 * k * k, cristales: k < 3 ? 0 : k < 6 ? 1 : k < 9 ? 2 : 3};
}

// Daño ×(1 + 8 % por nivel): +10 pega 1,8 veces.
export const multForja = (f) => Math.round((1 + nivel(f) * 0.08) * 100) / 100;

// Cómo se ve: 0 normal, 1 con brillo (+5), 2 forja maestra (+10).
export const brilloForja = (f) => (nivel(f) >= 10 ? 2 : nivel(f) >= 5 ? 1 : 0);
