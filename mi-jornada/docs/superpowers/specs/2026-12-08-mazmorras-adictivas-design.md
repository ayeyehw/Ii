# Mazmorras adictivas: salas al azar, bendiciones y récords

## Por qué
Hoy cada partida de mazmorra es igual: la misma pieza, 5 oleadas y el jefe. Queremos que cada partida sea una mazmorra
distinta para recorrer, que cada una arme un personaje distinto, y ganas de "una más". Tres piezas: mazmorra de salas
generadas al azar, bendiciones en altares, y un cartel de récords en la plaza. Además, el daño de los monstruos tiene que ir
subiendo parejo, sin saltos.

## Metas
- Cada partida es un mapa nuevo de salas conectadas (nunca el mismo recorrido).
- Cada partida arma un personaje distinto (bendiciones).
- Competencia sana: quién limpia cada mazmorra más rápido esta semana.
- Dificultad que sube pareja: ni saltos de golpe ni salas imposibles.

No metas: multijugador; mazmorras nuevas (siguen siendo cripta, fortaleza e infierno); cambiar armas o sets existentes.
Anti-metas: que las bendiciones vuelvan trivial la partida; que una sala mate de un golpe; récords inventables; texto de
instrucciones en pantalla (las cartas muestran nombre, ícono y una línea corta del efecto); usar arte copiado de otros juegos.

## Enfoques considerados
- **A. Salas conectadas por puertas (elegido por el usuario).** Mapa de 8 a 12 salas en grilla; cada sala es una arena
  como la de hoy; al entrar se cierran las puertas, al limpiarla se abren. Aprovecha todo el código de pelea actual.
- B. Un mapa grande continuo con pasillos (estilo Enter the Gungeon): más exploración, pero hay que rehacer cámara y
  movimiento de monstruos. Descartado por costo y riesgo.
- C. La misma arena con pilares y monstruos al azar: barato, pero sigue sintiéndose la misma pieza. Descartado.

La partida sigue corriendo en el teléfono; el servidor abre, paga validando tiempos y guarda récords. Mover la simulación
al servidor sería reescribir el calabozo.

## 0. La mazmorra de salas
- **Generación:** al abrir la partida, el servidor manda una semilla; el teléfono arma el mapa con ella (mismo mapa si se
  repite la semilla; sirve para pruebas y para validar el pago). Grilla de hasta 6×6; 8 a 12 salas según la mazmorra
  (cripta 8, fortaleza 10, infierno 12). Camino principal de la entrada al jefe y ramas laterales.
- **Tipos de sala:** entrada (vacía), pelea (la mayoría), élite (más difícil, mejor premio), altar (bendición), tesoro
  (cofre con monedas o corazones), secreta (detrás de una pared agrietada que se rompe a golpes; premio especial) y jefe
  (al fondo del camino principal; su puerta se ve distinta). Por mapa: 2 altares, 1 tesoro, 1 a 2 élites, 0 a 1 secreta.
- **Cada sala sale de un sorteo:** tamaño (chica, normal, larga), pilares, charcos (infierno), jarrones, pinchos que suben y
  bajan, y qué monstruos y cuántos (de la lista de esa mazmorra). Puertas en las paredes que tienen sala vecina.
- **Al entrar:** las puertas se cierran, los monstruos aparecen; al limpiar se abren. Salas ya limpias quedan abiertas.
- **Minimapa** arriba a la derecha: salas visitadas, vecinas vistas como contorno, íconos de altar/tesoro/jefe al verlas.
- **Transición** entre salas: la cámara se desliza a la sala nueva (como Zelda/Isaac), el jugador aparece en la puerta.
- **Cada mazmorra mantiene su estilo** de piso, muros y monstruos.

## 1. Bendiciones

- En cada sala de altar hay 3 cartas al azar y se elige una. Además, limpiar una sala élite regala una elección.
- Con teclado: flechas y Enter. En el teléfono: tocar la carta.
- Mientras se elige, el juego está quieto.
- Duran solo esa partida.
- Si sale repetida, sube de nivel, hasta el 3. Cada nivel es más fuerte.
- **12 bendiciones de inicio** (valores en nivel 1; el builder fija los niveles 2 y 3 siguiendo la misma línea):

| Bendición | Efecto en nivel 1 |
|---|---|
| Brasas | Al rodar dejas un rastro de fuego que daña 0,5 por segundo. |
| Tormenta | Cada 10 golpes cae un rayo sobre el enemigo más cercano (daño ×3). |
| Sed | Cada élite que matas te cura ½ corazón. |
| Rebote | Las flechas y las balas rebotan una vez. |
| Cristal | +1 corazón de cristal ahora (el máximo sigue siendo 2). |
| Filo | +15 % de daño. |
| Pies ligeros | Rodar recarga un 20 % más rápido. |
| Espinas | Quien te golpea recibe 1 de daño. |
| Imán | Los corazones y las monedas del suelo vienen solos hacia ti. |
| Golpe de suerte | +8 % de probabilidad de crítico. |
| Escudo de hueso | Cada oleada empieza con un bloqueo, como el set especial. |
| Eco | El 3.er golpe de cada combo se repite a la mitad de daño. |

- **3 combinaciones** que se desbloquean al tener las dos bendiciones de cada par:
  - Brasas + Tormenta = **Tempestad de fuego**: el rayo deja fuego.
  - Rebote + Eco = **Lluvia de filos**: el eco también rebota.
  - Sed + Espinas = **Sangre fría**: las espinas curan ¼ de corazón.
  - Al juntarse sale un aviso grande y brillante.
- Arte: un ícono por bendición en el estilo de la plaza y un marco de carta por rareza visual (las combinaciones en dorado).

## 2. Pago y premios
- Monedas: las de hoy repartidas por salas limpias (pelea y élite) más el jefe; el multiplicador de cada mazmorra se mantiene.
  El total de una mazmorra completa queda igual que hoy (cripta 39, fortaleza 74, infierno 95), más el cofre del tesoro.
- Objeto del jefe: igual que hoy, sí o sí. La sala secreta da un segundo objeto.
- Sigue contando como una de las 5 partidas cobradas del día. Morir paga las salas limpias más las 4 de intento.
- Servidor: `calabozoFin` recibe `salas` (cuántas limpias), `jefe` y `secreta`. Tiempo mínimo: 3 s por sala de pelea,
  6 s el jefe. La semilla y el número de salas que dio el servidor acotan lo que se puede cobrar.

## 3. Balance del daño (que suba parejo)

Hoy los monstruos pegan +1 entero al nivel 25 y +2 al 40. Con 1 de daño base, eso es el doble o el triple de golpe. Se cambia a **pasos de un cuarto de corazón**, que ya existen:
- **Por nivel del jugador**, dentro del rango de la mazmorra: +¼ cada 8 niveles por encima del mínimo del rango.
  - Cripta: hasta +¼.
  - Fortaleza: hasta +½.
  - Infierno: hasta +½.
- **Por avance en la mazmorra**: la vida de los monstruos sube 4 % por cada sala limpiada antes (tope +40 %), y las salas
  del fondo pueden traer élites. El jefe no cambia respecto de hoy.
- **Tope de daño por golpe:** 3 corazones, para que nunca te maten de un golpe con vida llena.
- Las pruebas fijan la tabla de daño por nivel 1 a 50 en las tres mazmorras, para ver que suba sin saltos.

## 4. Cartel de récords

- Récord semanal por mazmorra: el menor tiempo en limpiarla venciendo al jefe. Se reinicia el lunes a las 00:00, hora de Chile.
- Guardado por el servidor en el almacenamiento de la sala, solo con lo validado al pagar: nombre que se muestra, personaje, y tiempo.
- No guarda ni manda dueños ni correos al teléfono; solo el nombre que ya se ve en la plaza.
- **En la plaza:** un cartel nuevo cerca de la entrada del calabozo. Al tocarlo se abre una hoja con el top 5 de cada mazmorra.
- **En la pantalla de elegir mazmorra:** debajo de cada una, el mejor de la semana.
- Al batir el récord: anuncio a toda la plaza ("¡Ana limpió el Infierno en 3:42!").

## Arte
El usuario va a pasar hojas de sprites. Se usa solo arte con permiso: propio, encargado o de packs con licencia que lo
permita. No se usa arte sacado de otros juegos (por ejemplo The Binding of Isaac); para eso se hace arte propio inspirado.
Hace falta: piso, muros y puertas por mazmorra, pinchos, pared agrietada, cofre, altar, cartas e íconos de bendiciones,
íconos del minimapa y el cartel de récords.

## Lo que queda para el builder
- Valores de nivel 2 y 3 de cada bendición; reglas exactas del generador dentro de lo escrito.
- Dibujo de íconos, cómo se ven las cartas, sonidos de elegir carta y de abrir puertas.

## Decisiones mías, para revisar
1. 8 / 10 / 12 salas por mazmorra.
2. 2 altares por mapa, más una elección extra al limpiar una élite.
3. La semilla la da el servidor (mismo mapa para validar y probar).
4. Toda la partida cuenta como una de las 5 cobradas del día.
5. Tope de 3 corazones de daño por golpe.
6. El récord es por tiempo y se reinicia los lunes, hora de Chile.
