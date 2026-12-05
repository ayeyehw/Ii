// El tablón de novedades de La Plaza, como las notas de versión de un juego: la más nueva primero.
// tipo: 'nuevo' | 'mejora' | 'arreglo'. Sale al entrar a la plaza cuando hay una versión que no has visto.
export const NOTICIAS = [
  {
    v: '1.3', fecha: '5 de diciembre', titulo: '¡Tu casa!',
    resumen: 'Cada compañero tiene ahora su propia casa en 3D, para descansar después de la jornada y armarla a su gusto.',
    notas: [
      ['nuevo', 'El *Maestro Tito* te recibe la primera vez y te deja una *cama de campamento* de regalo.'],
      ['nuevo', '*Tienda del día*: muebles, paredes y pisos que cambian cada día. Se pagan con tus monedas de la plaza.'],
      ['nuevo', '*Decorar*: tu mochila ordenada por tipo, cosas encima de las mesas y cuadros en la pared.'],
      ['nuevo', '*Visitas*: abre o cierra tu casa, recibe *corazones* y entra a las casas de tus compañeros.'],
      ['nuevo', 'Siéntate, prende las lámparas… y el sofá gato ronronea.'],
      ['nuevo', 'Música y sonidos propios de la casa.'],
      ['mejora', 'Los nombres sobre los personajes ya no se enciman.'],
      ['arreglo', 'Tu personaje y tus cosas vuelven bien cuando la plaza despierta.'],
    ],
  },
  {
    v: '1.2', fecha: '3 de diciembre', titulo: 'Juegos en la plaza',
    resumen: 'Más cosas que hacer con tus compañeros entre tarea y tarea.',
    notas: [
      ['nuevo', '*Carrera de gallinas* con apuestas.'],
      ['nuevo', '*Atrapa los huevos*.'],
      ['nuevo', '*Lluvia de bombas*: el mago llega con 10 monedas en la fuente y el último en pie gana premio y corona.'],
      ['nuevo', 'Día y noche, con lluvia de verdad.'],
      ['nuevo', 'Inventario nuevo, como un cuaderno.'],
      ['mejora', 'En el celular, las bombas y el fuego se apuntan arrastrando.'],
      ['arreglo', 'Sentarse en las bancas ya no te deja en otro lado.'],
    ],
  },
  {
    v: '1.1', fecha: '3 de diciembre', titulo: 'Abre La Plaza',
    resumen: 'El lugar para juntarse con tus compañeros.',
    notas: [
      ['nuevo', 'Mapas conectados para recorrer.'],
      ['nuevo', 'Objetos que se usan, peleas amistosas y la espada en la piedra.'],
      ['nuevo', 'La *fuente de los deseos* y tu *colección*.'],
      ['nuevo', 'Joystick en el celular, sonidos y algunos secretos.'],
    ],
  },
];

export const ULTIMA = NOTICIAS[0].v;
const num = (v) => v.split('.').map(Number);
const mayor = (a, b) => { const x = num(a), y = num(b); for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };

// lo que falta por ver: las versiones más nuevas que la última vista (la primera vez, solo la última)
export function pendientes(visto) {
  if (!visto) return [NOTICIAS[0]];
  return NOTICIAS.filter((n) => mayor(n.v, visto));
}
