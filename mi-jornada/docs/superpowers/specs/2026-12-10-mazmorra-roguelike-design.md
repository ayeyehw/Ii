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
- Multijugador o cooperativo dentro de la mazmorra.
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

## Lo que queda al builder
- Los números exactos de vida, daño y cantidad por piso, y los tiempos mínimos del servidor, ajustados con el jugador
  automático.
- Cómo se dibuja el portal y la sala de cofre, con el arte existente.
- Cómo partir el cambio en tareas y la migración de los récords y de una partida abierta (`calRun`) con el formato viejo.
