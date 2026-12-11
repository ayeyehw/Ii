# Mazmorra roguelike: un descenso por etapas y pisos

## Por qué
El usuario quiere que la mazmorra sea un roguelike de verdad, al estilo Isaac / Soul Knight. Hoy eliges una de 4 mazmorras
bloqueadas por nivel, juegas un mapa de salas y llegas al jefe. El cambio: **una sola mazmorra larga** a la que entras y
vas bajando de piso en piso por portales hasta el jefe, y después a la etapa siguiente, hasta el Infierno. Las armas se
encuentran **dentro** de la partida (cofres y eventos), y si ganas te llevas un arma a la plaza. Lo que se busca es la
sensación de "una partida más": cada bajada arma un personaje distinto, y llegar más hondo es el logro.

## Lo que decidió el usuario
- Mazmorra larga dividida en **etapas**; cada etapa tiene **pisos 1, 2, 3 y 4**; al final de la etapa hay un jefe.
- Se pasa de piso en piso por **portales**.
- Los monstruos **pertenecen a su etapa**.
- La última etapa es el **Infierno** y es la más difícil.
- Las **armas se consiguen en cofres entre pisos o en eventos especiales**, dentro de la partida.
- **Roguelike en todo sentido.** Si ganas, **conservas un arma en la plaza**.
- **Se quitan los niveles de las mazmorras** (los "Nv15 / Nv30" y que la vida de los monstruos dependa de tu nivel).
  **Tu nivel y tu XP de la plaza se mantienen** tal cual.
- Enfoque **A**: reconvertir el calabozo actual (ver Enfoques).

## Metas
- Una partida es una bajada continua por 4 etapas y 16 pisos, con mapa nuevo en cada piso.
- Cada partida arma un personaje distinto: armas encontradas y bendiciones.
- Dificultad que sube pareja piso a piso; el Infierno es claramente lo más duro.
- Riesgo y premio: morir hace perder lo encontrado y ganar deja un arma para la plaza.
- Se puede jugar en la colación: la partida se guarda al terminar cada etapa.

## No metas
- (Ya no es no-meta: el usuario pidió multijugador; ver sección 9.)
- Mover la pelea al servidor.
- Cambiar la plaza: el nivel, la XP, la armería, la forja y el jefe semanal siguen igual.
- Arte nuevo de monstruos o salas: se usa el de las 4 mazmorras que ya existen.

## Anti-metas (fracaso aunque funcione)
- Que el arma que llevas en la plaza vuelva trivial la partida (rompe el roguelike).
- Que se puedan sacar armas de la mazmorra sin jugarlas (trampas con mensajes inventados).
- Que una partida completa sea imposible de terminar en una semana normal de oficina.
- Texto de instrucciones en pantalla, emoji o look "hecho por IA". Se mantiene el estilo pixel chibi y los paneles crema.
- Arte copiado de otros juegos. Solo se permite el arte temporal de prototipo que ya se aceptó.

## Enfoques considerados
- **A. Reconvertir el calabozo actual (elegido por el usuario).** La pelea, las salas, los monstruos, los jefes, las
  bendiciones y el generador de mapas se reutilizan. Cambia lo que los rodea: etapas y pisos con portales, cofres de
  armas, arma inicial, quedarse con un arma y guardar por etapa. El servidor sigue igual que ahora (da la semilla, revisa
  tiempos y paga). Costo medio, poco riesgo. Contra: `calabozo.js` (unas 1.900 líneas) crece, así que lo nuevo va en
  archivos aparte.
- B. Reescribir el calabozo desde cero con una estructura pensada para roguelike. Código más limpio, pero el resultado
  para el jugador es casi el mismo, cuesta mucho más y vuelven errores ya arreglados. Descartado.
- C. Mover la partida al servidor (como el jefe de la plaza). Permitiría cooperativo y antitrampas real, pero exige
  rehacer el combate y en celular se notaría el retraso. Descartado; solo tiene sentido si después se quiere cooperativo.

## 1. Estructura de la partida
| Etapa | Arte y monstruos | Pisos | Jefe al final del piso 4 |
|---|---|---|---|
| 1 | Cripta | 1-4 | el jefe de la Cripta |
| 2 | Catedral | 5-8 | Kiki (jefe de la Catedral) |
| 3 | Fortaleza | 9-12 | el jefe de la Fortaleza |
| 4 | Infierno | 13-16 | el jefe del Infierno |

*Propuesta mía:* las etapas son las 4 mazmorras que ya existen, en ese orden, para reutilizar su arte, sus monstruos
(`BANDO`), sus temas de sala y sus jefes.

- **Cada piso es un mapa chico** hecho con `generarMazmorra`, de **5 a 6 salas** (hoy son 8 a 12). *Propuesta mía,*
  porque 16 pisos de 10 salas serían más de una hora.
- **Pisos 1 a 3 de cada etapa:** en la sala más lejana de la entrada aparece un **portal** cuando la limpias. Usa el arte
  de portal de la plaza, o en su defecto un círculo de brillo hecho con los brillos que ya existen.
- **Piso 4 de cada etapa:** la sala más lejana es la del **jefe**. Al derrotarlo aparece el portal a la etapa siguiente.
- **Salas por piso:** 1 entrada, peleas, 0-1 élite, 0-1 altar, y la sala final (portal o jefe). La sala secreta sigue
  siendo posible. El tesoro de hoy se reemplaza por el cofre de armas (punto 3).
- **Al cruzar un portal** la pantalla se funde a negro, sale el cartel "Etapa X - Piso Y" y entras a la entrada del piso
  nuevo. La vida que tenías se mantiene.
- **Minimapa:** el de hoy, por piso. En la esquina se ve "X-Y".

## 2. Dificultad
- **Se elimina** `escalaMonstruo(maz, nivel)` (que dependía de tu nivel) y el requisito de nivel para entrar
  (`MAZMORRAS.req`, el mensaje `calabozoNo`).
- **La dificultad depende solo del piso global (1-16).** *Propuesta mía:*
  - Vida de los monstruos: ×(1 + 0,06 × (piso − 1)), o sea ×1 en el piso 1 y ×1,9 en el piso 16.
  - Daño extra: +¼ de corazón cada 5 pisos (pisos 6, 11 y 16).
  - Cantidad de monstruos por sala: crece suave dentro de la etapa y vuelve a bajar un poco al empezar la siguiente
    (que se sienta el respiro).
  - Jefes: la vida de hoy (`jefeHp`), con el mismo multiplicador del piso.
  - El Infierno queda claramente como lo más difícil: monstruos más duros por ser de su etapa y por estar en los pisos
    13-16.
- Se mantiene la regla actual de que las bendiciones de ataque suben un poco la vida de los monstruos, para no
  fulminarlos.
- El builder ajusta los números jugando con el jugador automático que ya existe. La meta es que el piso 1 sea fácil
  con el arma básica y que el Infierno se pase en menos de la mitad de los intentos con un buen armado.

## 3. Armas dentro de la partida
- **Empiezas siempre con un arma básica:** una espada común de calidad 1 del catálogo actual (`TEMPLATES`). Tu arma de la
  plaza **no entra** a la mazmorra, ni tampoco su forja (+N) ni los sets. *Propuesta mía.*
- **Llevas 2 armas a la vez** (como Soul Knight) y cambias entre ellas con un botón. Si recoges una tercera, sueltas la
  que tienes en la mano. *Propuesta mía,* para que cada arma encontrada sea una decisión.
- **Cofre entre pisos:** al cruzar el portal de los pisos 1, 2 y 3 de cada etapa apareces en una **sala de cofre** antes
  del piso siguiente. Al abrirla eliges **1 de 3**: dos armas y una bendición (o tres armas si no quedan bendiciones). Las
  cartas son las mismas de las bendiciones, con nombre, ícono y una línea.
- **Eventos especiales que dan armas:**
  - la élite suelta un arma en el suelo, además de su bendición de hoy;
  - la sala secreta trae un cofre dorado con un arma de una calidad más alta;
  - el jefe de cada etapa suelta un arma de la calidad más alta de esa etapa (su arma de jefe de hoy).
- **La rareza sube con la profundidad.** Cada etapa usa el rango de calidades de su mazmorra (`armasDe(maz)` /
  `armaCofre`). Las legendarias aparecen desde la Fortaleza y las míticas solo en el Infierno. Los poderes legendarios
  funcionan dentro de la mazmorra igual que hoy.
- **Monedas en la partida:** las monedas que sueltan los monstruos se siguen juntando y se pagan al final, igual que hoy.

## 4. Ganar, morir y retirarse
- **Morir:** pierdes las armas y bendiciones de la partida. Recibes las monedas y la XP de los pisos que limpiaste, con
  el tope diario de hoy.
- **Ganar (derrotar al jefe del Infierno):** en el resumen final eliges **1 de las armas que llevas** y pasa a tu mochila
  de la plaza. Recibes además monedas, XP y cristales, y quedas en el cartel de récords.
- **Retirarse al terminar una etapa** *(decidido por el usuario: sí)*: después de derrotar al jefe de
  una etapa sale la pregunta "Seguir bajando / Volver a la plaza". Si vuelves, te llevas **1 arma de calidad como máximo
  la de esa etapa** (las de etapas anteriores sí, las mejores no). Así hay una decisión de riesgo y no hace falta llegar
  al Infierno para ganar algo.
- **Guardar:** al derrotar a un jefe de etapa la partida queda guardada en el servidor (etapa, armas, bendiciones, vida
  y monedas acumuladas). Solo hay una partida guardada por jugador. Empezar una nueva borra la anterior, con un aviso de
  confirmación.
- **Salir a mitad de etapa (decidido por el usuario):** si cierras la app, se corta la conexión o sales del calabozo a
  mitad de una etapa, al volver retomas **al inicio de esa misma etapa**, con las armas, bendiciones y vida que tenías al
  empezarla. Se pierde solo el avance de los pisos a medias. Cerrar la app antes de morir no salva nada: te devuelve al
  comienzo de la etapa.

## 5. Servidor
- `calabozo` (abrir): ya no recibe `maz` ni revisa el nivel. Crea o retoma `f.calRun = {id, t0, seedBase, etapa, piso,
  armas, bend, ...}`. La semilla de cada piso se deriva de `seedBase` y del número de piso, así el servidor puede rehacer
  el mismo mapa y el mismo contenido de los cofres.
- **Cofres verificables:** el contenido de cada cofre, élite, sala secreta y jefe sale de la semilla del piso. Cuando el
  cliente dice qué arma se llevó, el servidor revisa que esa arma esté entre las que esa partida pudo ofrecer hasta el piso
  alcanzado. Si no está, no la da.
- **Avance:** un mensaje nuevo `calabozoPiso {id, piso}` al cruzar cada portal. El servidor revisa un tiempo mínimo por
  piso, como `MIN_OLA` hoy (sugerencia: ~8 s por sala de pelea del mapa). Guarda el avance solo al terminar cada etapa.
- `calabozoFin {id, piso, gano, arma}` paga:
  - monedas y XP por piso limpiado, reemplazando las olas (`CAL_OLAS`);
  - cristales por jefe de etapa;
  - el arma elegida, validada como se explicó.
  Se mantiene el tope de 5 pagos al día, `CAL_POR_DIA`. *Propuesta mía.*
- **Cuándo se paga** *(propuesta mía)*: al vencer a cada jefe de etapa se pagan monedas, XP y cristales de esa etapa, y
  eso ya no se pierde aunque mueras después. Al morir se pagan los pisos limpiados de la etapa en curso. Cada uno de
  esos pagos cuenta como 1 de los 5 del día; pasado el tope se sigue pagando XP, igual que hoy. El arma se entrega solo al
  retirarse o al ganar.
- **Récords semanales:** el cartel muestra el **piso más hondo** y, entre quienes ganaron, **el tiempo más corto**.
  Reemplaza el récord por mazmorra. *Propuesta mía:* el tiempo es la suma del tiempo jugado en cada tramo, medido por el
  servidor (desde que abre hasta que cierra cada tramo), no los días que pasaron entre etapas. La partida cuenta para la
  semana en que se termina.
- Se eliminan `MAZMORRAS.req`, `escalaMonstruo` y la pantalla "elegir mazmorra". `xpCalabozo` y `pagoCalabozo` se
  reescriben por piso.

## 6. Cliente (`calabozo.js` y archivos nuevos)
- **Se quita la pantalla de elegir mazmorra.** Al entrar: si hay una partida guardada, panel "Seguir (Etapa X) / Empezar
  de nuevo"; si no, se empieza directo en la Etapa 1, Piso 1.
- **Código nuevo en archivos aparte**, sin agrandar `calabozo.js`:
  - `lib/plaza-descenso.mjs` (compartido con el servidor): etapas, pisos, semillas por piso, escala por piso, contenido
    de cofres, validación del arma y pago.
  - `public/jornada/calabozo-armas.js`: las 2 armas, el cambio de arma, recoger y soltar armas del suelo.
- `calabozo.js` cambia la variable `maz` según la etapa (arte, música, monstruos y jefe), y pasa de una mazmorra fija a
  una secuencia de pisos.
- **HUD:** "X-Y" junto al minimapa y los íconos de las 2 armas con el botón de cambiar. El botón va en celular; en PC es
  la tecla Q.
- **Resumen final:** el panel actual con la elección del arma que te llevas.

## 7. Qué no cambia
- Combate, monstruos, IA, jefes y efectos. Trampas, temas y decorado de salas. Bendiciones y sus combinaciones. Poderes
  legendarios. Música por etapa. La plaza entera, incluido tu nivel.

## 8. Segunda pieza: 40 armas de mazmorra que se sienten distintas
El usuario pidió: "no me importa que haya 40, pero que las 40 se sientan distintas, como en Soul Knight o Isaac". Hoy
hay 381 armas, pero solo 8 formas de pelear (familias); dentro de una familia solo cambian nombre, daño, elemento e ícono.

- **Orden:** ver "Orden de entrega" al final. Esta pieza reemplaza el contenido de los cofres por las 40 armas nuevas.
- **En la mazmorra** cada arma tiene su comportamiento propio. **En la plaza (decidido por el usuario)** se comporta como
  su familia (`FAM`): la escopeta pega como un `tirador`, el látigo como una `lanza`. El servidor no programa
  comportamientos nuevos.
- **Las 381 armas actuales siguen existiendo en la plaza** (armería, forja, mochila). Solo dejan de salir en la mazmorra.
- **Rareza:** cada arma de mazmorra tiene calidad 1 a 5. Las de etapas más hondas son las más raras. Las dos míticas
  actuales (Cetro de la Media Luna y Libera) entran como armas 39 y 40.
- **Energía** (como Soul Knight): las armas de magia y algunas de disparo gastan la energía que ya existe
  (`ENERGIA_BASE`/`ENERGIA_REGEN`); las de cuerpo a cuerpo no.
- **Arte:** se reutilizan los íconos existentes cuando el arma calza con una familia (espadas, hachas, lanzas, martillos,
  bastones, arcos). Las que no tienen ícono (escopeta, honda, bumerán, shuriken, látigo, escudo, puños, libro, burbujas,
  fuelle, etc.) necesitan ícono y proyectil nuevos en pixel. Son arte propio hecho con referencia aprobada por el usuario;
  si hace falta, arte temporal de prototipo, aceptado por el usuario y marcado como tal.

Lista propuesta (*propuesta mía*; la familia de la plaza va entre paréntesis):

Cuerpo a cuerpo
1. Espada corta (espada): combo de 3. Es el arma inicial.
2. Mandoble (espada): lento, barrido muy ancho, desvía balas.
3. Dagas gemelas (espada): golpes muy rápidos y cortos; crítico seguro por la espalda.
4. Katana (espada): mantener para cargar; al soltar, tajo-dash que te lleva atravesando enemigos.
5. Espada de sangre (espada): cada golpe cura un poco; cada 5 tajos te cuesta medio corazón.
6. Hoja voladora (espada): la lanzas, vuela y vuelve a tu mano; pega en la ida y la vuelta.
7. Látigo de cadenas (lanza): golpe largo en línea que atrae al enemigo hacia ti.
8. Guadaña (hacha): al soltar la carga hace un barrido de 360°; cada baja suelta un alma que cura.
9. Lanza (lanza): estocada larga con mucho empuje.
10. Tridente (lanza): tres puntas en abanico corto.
11. Martillo sísmico (martillo): golpe al suelo que lanza una onda en anillo.
12. Hacha arrojadiza (hacha): se lanza en arco y se clava; vuelve sola a los 2 s.
13. Mangual (martillo): gira mientras mantienes apretado; te mueves más lento.
14. Puños de hierro (puño): combo sin fin; cada 5.º golpe explota.
15. Escudo de torre (martillo): bloquea balas de frente; el golpe empuja muy lejos.

Disparo
16. Arco (arco): cargar para más daño y velocidad.
17. Ballesta (arco): flecha lenta de recargar que atraviesa a todos.
18. Arco triple (arco): tres flechas en abanico.
19. Honda (tirador): piedra que rebota en las paredes hasta 3 veces.
20. Escopeta (tirador): 5 balas en abanico, retroceso que te empuja.
21. Pistola (tirador): tiro rápido y preciso.
22. Repetidora (tirador): ráfaga continua que se calienta; si se sobrecalienta, se traba 1 s.
23. Rifle de cazador (tirador): carga larga con línea de mira; atraviesa todo.
24. Lanzabombas (tirador): bomba en arco que explota en área.
25. Burbujera (tirador): burbujas lentas que atrapan y elevan al enemigo 1 s.
26. Bumerán (tirador): va en curva y vuelve.
27. Shuriken (tirador): tres estrellas que saltan de un enemigo a otro.
28. Fuelle de fuego (tirador): cono corto continuo que quema.

Magia (gastan energía)
29. Bastón de fuego (bastón): bola que explota al tocar.
30. Bastón de rayo (bastón): rayo continuo mientras mantienes.
31. Bastón de escarcha (bastón): bala lenta que se parte en 4 al chocar y congela.
32. Orbes guardianes (bastón): tres orbes giran a tu alrededor y pegan solos.
33. Libro de espíritus (bastón): invoca 2 fantasmas que persiguen enemigos.
34. Varita de semillas (bastón): planta una flor-torreta que dispara 6 s.
35. Bastón de tormenta (bastón): nube sobre el punto de mira que suelta rayos.
36. Cetro del vacío (bastón): esfera lenta que atrae a los enemigos a su centro.
37. Varita buscadora (bastón): misiles que persiguen al enemigo más cercano.
38. Bastón de veneno (bastón): deja charcos que dañan con el tiempo.

Míticas (ya existen)
39. Cetro de la Media Luna (bastón): rayos y el arcoíris cada 5 disparos.
40. Libera, Hoja del Guardián / Arco del Alba (espada/arco): rayo de luz cada 4 ataques.

- **Bendiciones:** deben combinar con todas (Rebote, Eco, Tormenta, etc.). Donde una no tenga sentido con un arma (Rebote
  en el látigo), se aplica a su golpe más cercano o no sale en las cartas mientras se use esa arma; queda al builder.
- **Balance:** queda al builder con el jugador automático. Meta: ninguna arma es siempre la mejor; cada una gana en algún
  tipo de sala.

## 9. Tercera pieza: multijugador como Soul Knight / Isaac
Pedido del usuario: "hazlo igual que el Soul y el Isaac el multijugador", y que no se sienta lag. Todo lo de esta sección
es *propuesta mía* siguiendo ese pedido.

- **Grupo de 1 a 4.** Al entrar por el portal del bosque eliges "Solo" o "Grupo". En "Grupo" se abre una sala de espera
  con tu personaje; los jugadores que estén en la plaza ven el grupo abierto en el portal y entran tocándolo. Quien lo
  creó (el anfitrión) aprieta "Bajar" cuando quiere. Sin códigos ni invitaciones aparte.
- **Una partida compartida:** todos bajan juntos el mismo mapa (la semilla es del anfitrión). Cada uno lleva sus 2 armas,
  sus bendiciones y su vida. Los cofres y altares son **por jugador**: cada uno elige sus propias cartas (nadie le quita
  el arma a otro). Las monedas que caen son para quien las recoge.
- **Caer y revivir (como Soul Knight):** si te quedas sin vida caes al suelo; un compañero te revive quedándose 2 s a tu
  lado y vuelves con 2 corazones. Si caen todos, la partida termina para el grupo. Al pasar de piso los caídos reviven.
- **Puertas y portal:** la sala se cierra con todos adentro (quien quedó afuera es llevado a la puerta, como en Isaac). El
  portal se usa cuando todos los vivos están encima. La pregunta "Seguir / Volver" la responde cada uno: quien vuelve se
  lleva su arma y sale; el resto sigue.
- **Dificultad:** más vida de los monstruos con más jugadores: ×(1 + 0,6 por jugador extra). El builder lo ajusta.
- **Cómo se evita el lag:**
  - El teléfono del anfitrión calcula monstruos, jefe y balas enemigas, con el código actual del calabozo.
  - Cada teléfono mueve a su propio personaje **al instante** (predicción): moverse, rodar y atacar nunca esperan a la red.
  - Lo que manda cada uno: posición, ángulo y ataques, ~15 veces por segundo. Lo que manda el anfitrión: estado de
    monstruos y balas, ~15 veces por segundo, solo lo que cambió.
  - Los demás jugadores y los monstruos se dibujan **interpolados ~100 ms atrás**, así se mueven suaves aunque la red
    tenga saltos.
  - Al pegarle a un monstruo, el número, el destello y el sonido salen **al instante** en tu pantalla; el anfitrión
    descuenta la vida y lo confirma.
  - Los golpes que te dan los decide **tu** teléfono con lo que ve (como Soul Knight): si esquivaste en tu pantalla, no te
    pegó.
  - El servidor de la plaza solo reenvía los mensajes del grupo (no calcula la pelea).
  - Si el anfitrión se desconecta, otro jugador del grupo pasa a ser anfitrión con el último estado.
- **Servidor:** sigue abriendo, validando y pagando cada partida **por jugador** como en la pieza 1 (cada uno tiene su
  `calRun`). Para un grupo, el servidor guarda el grupo (miembros, anfitrión, semilla) y reenvía.
- **Guardar:** en grupo, cada jugador guarda su avance por etapa igual que solo. Si alguien se desconecta y vuelve
  mientras el grupo sigue, vuelve a entrar al grupo; si el grupo ya no existe, retoma solo desde su etapa guardada.
- **Récords:** el piso más hondo cuenta para cada miembro; el tiempo más rápido se anota en una tabla aparte de grupos
  (con los nombres del grupo).

## Orden de entrega (pedido del usuario: terminar uno, publicar, terminar otro, publicar)
1. **Pieza 1 — Descenso para un jugador** (secciones 1-7). Se publica al terminarla.
2. **Pieza 2 — Multijugador** (sección 9). Va antes que las armas para que cada arma nueva nazca sabiendo sincronizarse.
   Se publica al terminarla.
3. **Pieza 3 — Las 40 armas** (sección 8). Se publica al terminarla.

## Lo que queda al builder
- Los números exactos de vida, daño y cantidad por piso, y los tiempos mínimos del servidor, ajustados con el jugador
  automático.
- Cómo se dibuja el portal y la sala de cofre, con el arte existente.
- Cómo partir el cambio en tareas y la migración de los récords y de una partida abierta (`calRun`) con el formato viejo.

## Balance medido (11 de diciembre)

Jugador automático, nivel 10, 3 corazones, sin bendiciones; vida ×(1 + 0,06·(piso−1)), daño extra ⌊(piso−1)/5⌋·¼, monstruos por sala 5 + 2·(piso−1) + distancia (+2 élite), con tope.

| Piso | Arma inicial (común) | Arma épica (q4) |
|---|---|---|
| 1 | 2 de 2 sin perder corazones | 2 de 2 sin perder corazones |
| 8 | 2 de 2 muertos en la primera sala | 2 de 2 limpian (pierden ¼ y 1½) |
| 16 | 4 de 4 muertos | 3 de 4 muertos |

Cumple la meta (piso 1 sin perder más de 2 corazones con el arma inicial; piso 16 con una épica y sin bendiciones se pierde al menos la mitad de las veces), así que los números quedan como están. El piso 8 con el arma inicial es duro a propósito: para entonces ya tienes armas de los cofres.
