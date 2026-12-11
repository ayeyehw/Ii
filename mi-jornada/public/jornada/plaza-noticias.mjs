// El tablón de novedades de La Plaza, como las notas de versión de un juego: la más nueva primero.
// tipo: 'nuevo' | 'mejora' | 'arreglo'. Sale al entrar a la plaza cuando hay una versión que no has visto.
export const NOTICIAS = [
  {
    v: '1.14', fecha: '11 de diciembre', titulo: 'Golpes que pesan',
    resumen: 'El calabozo se siente más: golpes, cofres y un visitante dorado.',
    notas: [
      ['mejora', 'Cada golpe frena el mundo un instante y las bajas *salen volando* y dejan su mancha en el piso.'],
      ['nuevo', 'Los cofres *tiemblan antes de abrirse* y sueltan un rayo del color de su rareza. Si es legendario, el arma gira en el aire.'],
      ['nuevo', 'A veces aparece el *duende del tesoro*: huye soltando monedas y, si lo atrapas, deja un cofre.'],
    ],
  },
  {
    v: '1.13', fecha: '11 de diciembre', titulo: 'Frente al portal',
    resumen: 'Ahora el grupo se arma en el bosque, frente al portal.',
    notas: [
      ['nuevo', 'El portal se abre en pantalla completa: cada uno *se para en una piedra* frente a él.'],
      ['nuevo', 'Los grupos abiertos esperan como *estandartes*: tócalo para unirte.'],
      ['mejora', 'Para bajar, *mantén presionado el portal*. Bajan todos juntos.'],
    ],
  },
  {
    v: '1.12', fecha: '11 de diciembre', titulo: 'Entran los jefes',
    resumen: 'Cada jefe ahora se presenta como corresponde antes de pelear.',
    notas: [
      ['nuevo', 'La sala se apaga, el jefe cae y su *nombre se escribe letra por letra* con su apodo.'],
      ['mejora', 'Barra de vida del jefe nueva: se llena al empezar y deja ver *cuánto le acabas de quitar*.'],
      ['arreglo', 'En grupo, los *jarrones, cajas y barriles* rotos se ven rotos para todos.'],
    ],
  },
  {
    v: '1.11', fecha: '11 de diciembre', titulo: 'Al calabozo en grupo',
    resumen: 'Baja con hasta 3 compañeros: mismo calabozo, mismos monstruos, cada uno con su botín.',
    notas: [
      ['nuevo', '*Grupos de hasta 4*: arma uno en el portal del bosque y el anfitrión los baja a todos.'],
      ['nuevo', 'Si caes, un compañero a tu lado te *levanta con 2 corazones*. Si caen todos, se acaba la partida.'],
      ['nuevo', 'Cofres, altares, monedas y armas son *de cada uno*: nadie te quita lo tuyo.'],
      ['mejora', 'Las salas se cierran con todos adentro y los monstruos aguantan más mientras más sean.'],
      ['mejora', 'Si el anfitrión se va, otro del grupo sigue la partida sin cortarse.'],
    ],
  },
  {
    v: '1.10', fecha: '11 de diciembre', titulo: 'Cada arma pega distinto',
    resumen: 'Monstruos nuevos que disparan y envenenan, y cada arma tiene su propia especial.',
    notas: [
      ['nuevo', '*Especial de arma*: carga la estrella pegando y suéltala con R o clic derecho. Lanza, martillo, arco, bastón y puño tienen la suya.'],
      ['nuevo', 'Monstruos nuevos: el *cráneo* dispara almas en espiral y el *limo* deja charcos de veneno.'],
      ['nuevo', 'Estados: *veneno*, *quemadura* y *lentitud*. El dash te salva de los charcos.'],
      ['mejora', 'El cambio de arma ahora está en la *bandeja de abajo*, con la que tienes en la mano marcada.'],
      ['mejora', 'Íconos nuevos para las bendiciones, y los brillos ya no son todos azules.'],
    ],
  },
  {
    v: '1.9', fecha: '11 de diciembre', titulo: 'Empezar desde abajo',
    resumen: 'En el calabozo todos entran igual: la fuerza la vas juntando en la partida.',
    notas: [
      ['mejora', 'Tu nivel y tus stats de la plaza ya *no cuentan adentro*: los monstruos aguantan más golpes al principio.'],
      ['mejora', 'Lo que encuentras te hace *más fuerte de verdad*: las bendiciones ya no les suben la vida a los monstruos.'],
      ['mejora', 'En la cripta cada golpe quita *medio corazón*; el infierno pega fuerte.'],
      ['arreglo', 'El rastro de fuego del dash ya no se queda en la sala anterior, y la música del jefe no se mezcla.'],
    ],
  },
  {
    v: '1.8', fecha: '11 de diciembre', titulo: 'El descenso',
    resumen: 'El calabozo es ahora una sola mazmorra larga: baja todo lo que puedas.',
    notas: [
      ['nuevo', '*4 etapas y 16 pisos*: cripta, catedral, fortaleza e infierno. Cruza el portal de cada piso.'],
      ['nuevo', 'Las armas se encuentran *adentro*: cofres, élites y salas secretas. Lleva dos y cambia con Q.'],
      ['nuevo', 'Tras cada jefe eliges: *seguir bajando* o volver a la plaza con *una de tus armas*.'],
      ['mejora', 'Récords nuevos: *el más hondo* y *el más rápido* en ganar el descenso.'],
    ],
  },
  {
    v: '1.7', fecha: '10 de diciembre', titulo: 'Legendarias de verdad',
    resumen: 'Las armas legendarias ya no son solo bonitas: su poder también vale en la plaza.',
    notas: [
      ['nuevo', 'Cada legendaria suelta *su poder* en la plaza: tajo, grieta, tormenta, invierno o almas.'],
      ['nuevo', 'El *Cetro de la Media Luna* lanza el arcoíris cada cinco disparos, y las *Libera* su rayo de luz.'],
      ['nuevo', 'El Pollo de Hule se mudó a su *nido*, al fondo del bosque.'],
    ],
  },
  {
    v: '1.6', fecha: '10 de diciembre', titulo: 'Bendiciones y récords',
    resumen: 'Cada partida del calabozo es distinta, y ahora hay tiempos que batir.',
    notas: [
      ['nuevo', 'En los altares eliges *1 de 3 bendiciones*. Las élites también regalan una.'],
      ['nuevo', 'Junta dos bendiciones que combinan y se abre una *combinación*.'],
      ['nuevo', '*Récords de la semana*: el cartel junto al portal muestra los más rápidos.'],
    ],
  },
  {
    v: '1.5', fecha: '10 de diciembre', titulo: '¡Cuidado con el Pollo de Hule!',
    resumen: 'Un pollo gigante anida en el bosque cada semana. Péguenle entre todos.',
    notas: [
      ['nuevo', 'El *Pollo de Hule*, jefe de la semana en el bosque. Premios según cuánto ayudaste.'],
      ['nuevo', 'Cada arma tiene un *especial*: pega para cargar la estrella y suéltalo.'],
      ['nuevo', 'La *obra del Mercadillo*: den monedas entre todos y el Mercadillo mejora.'],
    ],
  },
  {
    v: '1.4', fecha: '9 de diciembre', titulo: '¡Abre el Mercadillo!',
    resumen: 'Baja por el camino de la plaza: hay vecinos, un comerciante y animalitos.',
    notas: [
      ['nuevo', 'El *Mercadillo*, al sur de la plaza.'],
      ['nuevo', '*Encargos* de los vecinos y ofertas de *Panchito*.'],
      ['nuevo', '*Sombras*, cofres y cosas para romper en el bosque y el huerto.'],
      ['nuevo', 'Ganas *experiencia* y subes de nivel.'],
    ],
  },
  {
    v: '1.3', fecha: '5 de diciembre', titulo: '¡Ya tienes casa!',
    resumen: 'Tu propio rincón en La Plaza. Decóralo a tu gusto e invita a tus compañeros.',
    notas: [
      ['nuevo', 'Tu *casa*, lista para estrenar.'],
      ['nuevo', 'Una *tienda* con muebles nuevos cada día.'],
      ['nuevo', 'Visitas y *corazones* entre compañeros.'],
      ['mejora', 'Los nombres ya no se enciman.'],
    ],
  },
  {
    v: '1.2', fecha: '3 de diciembre', titulo: 'Juegos en la plaza',
    resumen: 'Más para hacer entre tarea y tarea.',
    notas: [
      ['nuevo', '*Carrera de gallinas* y *Atrapa los huevos*.'],
      ['nuevo', '*Lluvia de bombas*: el último en pie gana la corona.'],
      ['nuevo', 'Día, noche y lluvia.'],
    ],
  },
  {
    v: '1.1', fecha: '3 de diciembre', titulo: '¡Abre La Plaza!',
    resumen: 'El lugar para juntarse con tus compañeros.',
    notas: [
      ['nuevo', 'Explora, pelea y pide deseos en la *fuente*.'],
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
