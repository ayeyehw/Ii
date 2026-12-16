// Mascotas de regalo: cada jugador elige una, una sola vez, y lo sigue por la plaza y las Tierras.
// El arte es de prototipo (CrossCode, la hoja de mascotas del grupo); se cambia después.
// Este archivo nace en el servidor y se copia al navegador (scripts/sync-domain.mjs): la lista, quién puede tener qué
// y cómo camina la mascota detrás de su dueño son las mismas reglas para los dos lados.

// El orden es el de la ventana de regalo. `n` es cuántos cuadros trae cada fila de la hoja (plaza/mascotas.png):
// con 8, los cuatro primeros son de quieto y los cuatro siguientes de caminar; con menos, todos son de caminar.
// `caracter` y `dato` son lo que dice la ventana de adopción (plaza-adopcion.js).
export const MASCOTAS = [
  {id: 'zorro', nombre: 'Zorro', frase: 'Te mira como si supiera algo de ti.', n: 8,
    caracter: 'Curioso. Roba calcetines. Solo los izquierdos.',
    dato: 'Dicen que lo vieron en dos lugares a la vez. Él no lo niega.'},
  {id: 'zorroOscuro', nombre: 'Zorro oscuro', frase: 'El mismo zorro, pero con malas ideas.', n: 8,
    caracter: 'Callado. Rencoroso con las palomas.',
    dato: 'Llegó un día de lluvia y nunca dijo de dónde.'},
  {id: 'shiba', nombre: 'Shiba', frase: 'Mueve la cola aunque pierdas.', n: 8,
    caracter: 'Leal. Ruidoso. Optimista sin ningún motivo.',
    dato: 'Le ladró a un fantasma una vez. El fantasma se mudó.'},
  {id: 'lobo', nombre: 'Lobo', frase: 'Le aúlla a la luna roja. Ella contesta.', n: 8,
    caracter: 'Dormilón profesional. Aúlla en sueños.',
    dato: 'Si lo despiertas antes de las 12, te mira como si le debieras plata.'},
  {id: 'pinguino', nombre: 'Pingüino', frase: 'No sabe por qué está aquí. Tú tampoco.', n: 8,
    caracter: 'Serio. Formal. Perdido.',
    dato: 'Lleva el traje puesto desde que nació, por si acaso.'},
  {id: 'pajaroRojo', nombre: 'Pájaro rojo', frase: 'Canta desafinado, con orgullo.', n: 6,
    caracter: 'Cantante sin oído. Valiente sin razón.',
    dato: 'Se pelea con su reflejo. Va ganando.'},
  {id: 'lagartija', nombre: 'Lagartija', frase: 'Come piedras. Las tuyas también.', n: 8,
    caracter: 'Paciente. Calentita. Juzga en silencio.',
    dato: 'Lleva tres días mirando la misma piedra. Dice que se movió.'},
  {id: 'orbe', nombre: 'Orbe', frase: 'Hace bip. Nadie sabe qué significa.', n: 7,
    caracter: 'Hace bip. A veces bip-bip.',
    dato: 'Nadie sabe quién lo construyó. Él tampoco, y le preocupa.'},
  {id: 'robotcito', nombre: 'Robotcito', frase: 'Avanza a saltitos. Le dicen Tostadora.', n: 3,
    caracter: 'Avanza a saltitos. Optimista de fábrica.',
    dato: 'Le dicen Tostadora. Nunca ha tostado nada.'},
  {id: 'paraguas', nombre: 'Paraguas', frase: 'Siempre lleva su propia sombra.', n: 8,
    caracter: 'Tímido. Siempre a la sombra, la suya propia.',
    dato: 'Nunca ha llovido donde está. Coincidencia, dice.'},
  {id: 'parca', nombre: 'Parca', frase: 'Es chiquita. Por ahora.', n: 8,
    caracter: 'Chiquita. Puntual. Muy puntual.',
    dato: 'Te tiene anotado en una libreta. Dice que es para tu cumpleaños.'},
];
export const MASCOTA = Object.fromEntries(MASCOTAS.map((m, i) => [m.id, {...m, i}]));
export const esMascota = (id) => typeof id === 'string' && Object.hasOwn(MASCOTA, id);
// Lo que guarda el perfil: el id si es válido, si no nada (null = todavía no eligió y le toca la ventana).
export const mascotaValida = (id) => (esMascota(id) ? id : null);
// La mascota adoptada tal como va en el perfil: {id, nombre}. El nombre lo pone el dueño al sellar el pacto
// (hasta 12 letras); si viene vacío o raro, se queda con el de la especie. Cualquier otra cosa = todavía no adopta.
export const NOMBRE_MAX = 12;
export function limpiarMasc(x) {
  const id = mascotaValida(x && typeof x === 'object' ? x.id : null); if (!id) return null;
  const t = String(x.nombre ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029<>]/g, ' ').replace(/\s+/g, ' ').trim();
  return {id, nombre: [...t].slice(0, NOMBRE_MAX).join('').trim() || MASCOTA[id].nombre};
}

// Cómo sigue a su dueño. Se queda a unos pasos detrás; si se aleja, corre más; si queda muy lejos (un portal, otro
// mapa, un salto), aparece de nuevo al lado. face: 0 abajo, 1 derecha, 2 arriba, 3 izquierda (como los jugadores).
export const CERCA = 22, LEJOS = 260;
export function nuevaMascota(id, x, y) { return {id, x: x - 14, y: y + 4, face: 0, moving: false, desde: 0}; }
export function seguir(m, x, y, dt) {
  const dx = x - m.x, dy = y + 4 - m.y, d = Math.hypot(dx, dy);
  if (d > LEJOS) { m.x = x - 14; m.y = y + 4; m.moving = false; return m; }
  if (d <= CERCA) { m.moving = false; return m; }
  const v = Math.min(240, 60 + (d - CERCA) * 3.2), paso = Math.min(d - CERCA, v * dt);
  m.x += (dx / d) * paso; m.y += (dy / d) * paso; m.moving = true;
  m.face = Math.abs(dx) > Math.abs(dy) * 1.2 ? (dx > 0 ? 1 : 3) : dy > 0 ? 0 : 2;
  return m;
}

// Qué cuadro de la hoja toca: [fila, columna, espejo]. Cada mascota ocupa tres filas: de espaldas, de lado
// (mirando a la derecha) y de frente.
export function cuadroMascota(m, t) {
  const M = MASCOTA[m.id]; if (!M) return null;
  const fila = M.i * 3 + (m.face === 2 ? 0 : m.face === 0 ? 2 : 1), largo = M.n >= 8;
  const col = m.moving ? (largo ? 4 + (Math.floor(t / 110) % 4) : Math.floor(t / 110) % M.n) : largo ? Math.floor(t / 220) % 4 : 0;
  return [fila, col, m.face === 3];
}
