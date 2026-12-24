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
  // premio: no sale en la adopción, la suelta un jefe (plaza-trofeos.mjs)
  {id: 'huesito', nombre: 'Huesito', frase: 'Entierra huesos. A veces los suyos.', n: 8, premio: true,
    caracter: 'Fiel. Suena a maraca cuando corre.',
    dato: 'Era del Rey Huesardo. Se fue contigo sin mirar atrás.'},
  // del Bosque: con cinco de la misma especie en la libreta, una se queda (plaza-rastros.mjs)
  {id: 'b_conejo', nombre: 'Conejo hoja', frase: 'Dejó de esconderse. Contigo no vale la pena.', n: 3, premio: true, caracter: 'Nervioso. Saltarín.', dato: 'Lo encontraste cinco veces. A la sexta te siguió él.'},
  {id: 'b_erizo', nombre: 'Erizo de moras', frase: 'Comparte sus moras. Las aplastadas.', n: 3, premio: true, caracter: 'Goloso. Pincha sin querer.', dato: 'Siempre lleva el almuerzo encima.'},
  {id: 'b_rana', nombre: 'Rana con corona', frase: 'Espera que le abras las puertas.', n: 3, premio: true, caracter: 'Majestuosa. Pegajosa.', dato: 'Te nombró algo. No dijo qué.'},
  {id: 'b_honguito', nombre: 'Hongo caminante', frase: 'Si lo miras fijo, se hace el hongo.', n: 3, premio: true, caracter: 'Disimulado. Mal disimulado.', dato: 'Nadie le ha dicho que se le ven los pies.'},
  {id: 'b_polilla', nombre: 'Polilla de luna', frase: 'Te confundió con una lámpara.', n: 3, premio: true, caracter: 'Brillante. Distraída.', dato: 'Todavía no se da cuenta del error.'},
  {id: 'b_mapache', nombre: 'Mapache honesto', frase: 'Revisa tus bolsillos para ver si falta algo.', n: 3, premio: true, caracter: 'Honesto. Demasiado cerca de tu mochila.', dato: 'Falta algo. Fue otro, dice.'},
  // del Nido: nacen en la incubadora, de un huevo robado (plaza-robo.mjs)
  {id: 'n_pollito', nombre: 'Pollito de hule', frase: 'Cree que eres su mamá. No lo corrijas.', n: 3, premio: true, caracter: 'Chillón. Rebota.', dato: 'Si lo aprietas, suena. Mejor no.'},
  {id: 'n_cuervo', nombre: 'Cuervo en práctica', frase: 'Ya te puso nota. Un 4.', n: 3, premio: true, caracter: 'Estricto. Le falta experiencia.', dato: 'El sombrero es heredado.'},
  {id: 'n_hueso', nombre: 'Polluelo de hueso', frase: 'Salió del cascarón a medias.', n: 3, premio: true, caracter: 'Tranquilo. Suena al caminar.', dato: 'Nadie revisó cuánto llevaba ahí adentro.'},
];
export const MASCOTA = Object.fromEntries(MASCOTAS.map((m, i) => [m.id, {...m, i}]));
export const DE_REGALO = MASCOTAS.filter((m) => !m.premio); // las de la ventana de adopción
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

// Las que tienes además de la que te acompaña: una de cada especie, sin repetir la que va contigo.
export function limpiarMascs(l, masc = null) {
  const v = new Set(masc ? [masc.id] : []);
  return (Array.isArray(l) ? l : []).map(limpiarMasc).filter((m) => m && !v.has(m.id) && v.add(m.id));
}
// El botón de la mascota da la vuelta por todas y termina en casa: la que sigue, o null = guardarla.
export function siguienteMasc(masc, mascs, enCasa) {
  const l = [masc, ...(mascs || [])].filter(Boolean).sort((a, b) => MASCOTA[a.id].i - MASCOTA[b.id].i);
  if (enCasa) return l[0] || null;
  return l[l.findIndex((m) => m.id === masc?.id) + 1] || null;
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

// ---------- el olfato (Tierras) ----------
// Cerca de algo escondido (un cofre sin abrir hoy, un secreto que no has hallado, un cristal callado) tu mascota
// se adelanta un poco hacia allá, mira hacia el lugar y escarba. No hay flecha ni aviso: hay que mirarla.
// lejos: desde dónde lo huele; correa: cuánto se aparta de ti; ganas: 0 (apenas) a 1 (lo tiene encima).
export const OLFATO = {lejos: 150, correa: 46, junto: 14};
export function pistaCercana(x, y, pistas) {
  let mejor = null, md = OLFATO.lejos;
  for (const p of pistas || []) { const d = Math.hypot(p.x - x, p.y - y); if (d < md) { md = d; mejor = p; } }
  return mejor && {x: mejor.x, y: mejor.y, d: md, ganas: 1 - md / OLFATO.lejos};
}
// Hasta dónde se adelanta: por la línea que va de ti a la pista, sin pasar la correa ni pisar la pista.
export function puntoOlfato(x, y, pista) {
  const dx = pista.x - x, dy = pista.y - y, d = Math.hypot(dx, dy) || 1, a = Math.max(0, Math.min(OLFATO.correa, d - OLFATO.junto));
  return {x: x + (dx / d) * a, y: y + (dy / d) * a};
}
// Como seguir(), pero con una pista: va a su punto, se para y escarba mirando hacia ella (m.escarba = ganas).
export function olfatear(m, x, y, pista, dt) {
  if (!pista) { m.escarba = 0; return seguir(m, x, y, dt); }
  const o = puntoOlfato(x, y, pista), dx = o.x - m.x, dy = o.y - m.y, d = Math.hypot(dx, dy);
  if (Math.hypot(x - m.x, y - m.y) > LEJOS) { m.x = x - 14; m.y = y + 4; }
  if (d > 3) {
    const paso = Math.min(d, Math.min(200, 50 + d * 3) * dt);
    m.x += (dx / d) * paso; m.y += (dy / d) * paso; m.moving = true; m.escarba = 0;
    m.face = Math.abs(dx) > Math.abs(dy) * 1.2 ? (dx > 0 ? 1 : 3) : dy > 0 ? 0 : 2;
  } else {
    const px = pista.x - m.x, py = pista.y - m.y;
    m.moving = false; m.escarba = pista.ganas; m.face = Math.abs(px) > Math.abs(py) * 1.2 ? (px > 0 ? 1 : 3) : py > 0 ? 0 : 2;
  }
  return m;
}
