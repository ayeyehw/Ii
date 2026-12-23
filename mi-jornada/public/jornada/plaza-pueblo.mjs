// El pueblo que se mejora entre todos: cada quien dona monedas en el letrero de obra del Mercadillo y, al juntar
// la meta, el Mercadillo sube de nivel para toda la oficina. Reglas puras; plaza-core las conecta con la sala.
import {OBRA_MUELLE} from './plaza-mercadillo.mjs';
export const OBRA = {map: 'mercadillo', ...OBRA_MUELLE};
export const MEJORAS = [
  {meta: 1500, nombre: 'El casco', txt: 'El barco del muelle deja de ser puras costillas.'},
  {meta: 4000, nombre: 'Mástil y cubierta', txt: 'El barco crece y los encargos de los vecinos pagan la mitad más.'},
  {meta: 8000, nombre: 'Barco listo', txt: 'Queda con su vela puesta, y Panchito se queda 30 minutos cada hora en vez de 15.'},
];
export const DONES = [10, 50, 200];

export const nuevoPueblo = () => ({fondo: 0, donantes: {}, nombres: {}});
export const nivelPueblo = (fondo) => MEJORAS.filter((m) => fondo >= m.meta).length;
// Lo que pagan los encargos según el nivel del pueblo.
export const premioEncargo = (base, nivel) => (nivel >= 2 ? {monedas: Math.round(base.monedas * 1.5), xp: base.xp} : base);
// Minutos de cada hora que Panchito se queda en el Mercadillo.
export const minutosMercader = (nivel) => (nivel >= 3 ? 30 : 15);

// Dona n monedas (n de los montos permitidos, nunca más de lo que tienes). Devuelve lo donado y si el pueblo subió.
export function donar(pb, owner, name, n, tiene) {
  if (!DONES.includes(n) || !(tiene >= n) || nivelPueblo(pb.fondo) >= MEJORAS.length) return {dado: 0, subio: 0};
  const antes = nivelPueblo(pb.fondo);
  pb.fondo += n; pb.donantes[owner] = (pb.donantes[owner] || 0) + n; if (name) pb.nombres[owner] = name;
  const ahora = nivelPueblo(pb.fondo);
  return {dado: n, subio: ahora > antes ? ahora : 0};
}
export function pubPueblo(pb) {
  const nivel = nivelPueblo(pb.fondo), sig = MEJORAS[nivel] || null;
  const top = Object.entries(pb.donantes).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([o, n]) => ({name: pb.nombres[o] || '', n}));
  return {fondo: pb.fondo, nivel, meta: sig ? sig.meta : null, desde: nivel ? MEJORAS[nivel - 1].meta : 0, top};
}
export function importPueblo(w) {
  if (!w || typeof w !== 'object' || !Number.isFinite(w.fondo) || w.fondo < 0) return nuevoPueblo();
  const pb = nuevoPueblo(); pb.fondo = Math.floor(w.fondo);
  for (const [o, n] of Object.entries(w.donantes && typeof w.donantes === 'object' ? w.donantes : {})) if (Number.isFinite(n) && n > 0) pb.donantes[o] = n;
  for (const [o, s] of Object.entries(w.nombres && typeof w.nombres === 'object' ? w.nombres : {})) if (typeof s === 'string') pb.nombres[o] = s.slice(0, 24);
  return pb;
}
