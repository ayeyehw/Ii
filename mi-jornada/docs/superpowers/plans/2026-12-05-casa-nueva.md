# La casa nueva Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Que `casa.html` sea la casa nueva de la demo aprobada (pieza 3D pixel, interfaz tipo Nintendo, Mochila y Tienda, Tito), conectada al servidor de la fase 1, con la casa vacía, una cama de campamento de regalo y los básicos en la mochila.

**Architecture:** El servidor sigue siendo la sala `PlazaRoom`. Las reglas puras crecen en `lib/casa-core.mjs`: puerta al frente, cosas encima de mesas (`sobre`), cosas en la pared (`muro`) y el tipo de mochila. Las reglas de las casas crecen en `lib/plaza-casas.mjs`: casa vacía, básicos, bienvenida y arreglos únicos de las casas viejas. El mensaje nuevo se despacha en `lib/plaza-core.mjs`. El cliente se rehace en limpio a partir de la demo (`scratchpad/demo-b`, desechable): `casa.html` más módulos chicos en `public/jornada/casa/`. three.js r170 va copiado dentro de la app. `casa-red.js` y el modo `?demo` siguen.

**Tech Stack:** Cloudflare Workers + Durable Object con SQLite, ES modules, three.js r170 (copiado, MIT), Web Audio, Blender (bpy) para los modelos, `node --test`, Playwright para las capturas.

**Spec:** `docs/superpowers/specs/2026-12-05-casa-nueva-design.md` (y, para lo que no cambia, `2026-12-03-hogar-design.md`)

## Global Constraints

- Pieza de 10 × 10 casillas de 0,64 m; coordenadas del servidor de 16 unidades por casilla (`x = i·16`); en 3D, +i es +x y +j es +z (hacia la cámara).
- Puerta al frente, al medio: casillas (4, 9) y (5, 9). Ahí no va ningún mueble; las alfombras sí.
- Personaje de 24 px que mide 0,88 m (ancho 59 cm, cadera 15 cm). Cada mueble se revisa contra él apenas se hace, y una prueba lo vigila en las cuatro vistas.
- Casa nueva: vacía, con la `cama_campamento` en (4, 4), vista 1. Colección "Regalo", sin precio y fuera de la tienda.
- Básicos, uno de cada uno en la mochila de cada casa: `mesa`, `silla`, `repisa`, `baul`, `lampara_mesa`, `tazon`, `planta_chica`, `alfombra_basica`, `cuadro`. Son de la colección "Básicos", sin precio y fuera de la tienda.
- Tipos de la mochila: Grandes, Pequeños, Alfombras y Cuadros. Las lámparas de pie y el helecho cuentan como grandes.
- Tienda del día: 6 muebles, 2 paredes y 2 suelos, con los `costo` del catálogo. Paredes y suelos: `pared_hojas`, `pared_neon`, `piso_baldosa` y `piso_neon` (30 monedas). Se retiran `pared_gato`, `pared_cuadros`, `pared_tablas`, `piso_pasto`, `piso_paja` y `piso_ajedrez`, y a quien ya tenga uno se le devuelven 30 monedas, una sola vez.
- El navegador nunca recibe un owner, un correo ni un id de dueño; solo nombres de pila. El chat no se guarda.
- Noche según la hora de Chile, de 20:00 a 7:00. No hay botón Día/Noche ni botón de ayuda, y no hay textos que expliquen qué botón tocar.
- Letra: Pixelify Sans desde `public/jornada/plaza/pixelify.woff2`, sin Google Fonts. three.js sin CDN.
- Efectos con Web Audio, apagados con `pz-sfx`. La música (`.ogg` con respaldo `.mp3`) se apaga con `pz-music`; los efectos y la música van a 0,4.
- Commits en español, sin identificadores de modelo; rama `claude/elegant-rubin-end63x`. Publicar (`npm run deploy`) solo cuando Alejandro lo pida.

## Review Focus

1. **Mesa con cosas encima que se guarda con la mochila casi llena:** o vuelve todo a la mochila o nada (el mueble sigue en la pieza con `{t:'full'}`); nunca se pierde lo de encima. Prueba en la Task 2.
2. **Casa vieja con un mueble sobre la puerta nueva:** al cargar se corre a la casilla libre más cercana con la misma vista, o vuelve a la mochila; nunca queda tapando la puerta. Prueba en la Task 3.
3. **Mensajes falsos de cosas encima o en la pared:** poner un tazón `sobre` una mesa ajena, en un hoyo ocupado o sobre algo que no tiene superficie, o un cuadro en la ventana o fuera del muro: nada cambia. Prueba en la Task 2.
4. **Bienvenida pedida por una visita o fuera de la casa:** no marca nada, y `hello` solo le manda la marca a la dueña o el dueño. Prueba en la Task 3.
5. **El arreglo de paredes retiradas corre dos veces** (la sala hiberna y despierta): las monedas se devuelven una sola vez. Prueba en la Task 3.

---

### Task 1: Básicos, cama y paredes nuevas en el catálogo

**Files:**
- Modify: `lib/plaza-catalog.mjs`, `lib/casa-core.mjs` (`MUEBLES`, `tiendaDelDia`, `tipoDe`)
- Test: `tests/casa-core.test.mjs`

**Interfaces:**
- Produces: plantillas `cat: 'hogar'` nuevas: `cama_campamento` (fp [1,2], `sentar`, col `regalo`, `costo: 0`) y los nueve básicos (col `basicos`, `costo: 0`). Sus banderas de `casa`:
  - `mesa`: fp [2,1], `superficie: 2`
  - `repisa`: fp [1,1], `superficie: 1`
  - `baul`: fp [1,1], `superficie: 1`
  - `silla`: fp [1,1], `sentar`
  - `lampara_mesa`: fp [1,1], `chico`, `luz`
  - `tazon`: fp [1,1], `chico`, `vapor`
  - `planta_chica`: fp [1,1], `chico`
  - `alfombra_basica`: fp [2,1], `alfombra`
  - `cuadro`: `muro: true`, sin fp en el piso
  - En las mesas del catálogo: `superficie: 1` en `mesita_gato` y `mesa_tronco`, `superficie: 2` en `mesa_granero`.
- Paredes y suelos nuevos: `pared_neon` y `piso_neon` (`costo: 30`). Los seis viejos llevan `retirado: true`.
- `tiendaDelDia(day)` deja fuera `costo: 0` y `retirado`.
- `tipoDe(tpl) → 'grandes' | 'chicos' | 'alfombras' | 'cuadros'`.

- [ ] **Step 1: Write the failing tests:**
  - `básicos: diez plantillas sin precio, fuera de la tienda`: `tiendaDelDia` de 30 días seguidos nunca trae `costo: 0` ni `retirado`.
  - `tienda: paredes y suelos son siempre hojas+neón y baldosa+neón`.
  - `tipoDe`: `lampara_gato → 'grandes'`, `tazon → 'chicos'`, `alfombra_basica → 'alfombras'`, `cuadro → 'cuadros'`, `helecho → 'grandes'`.
  - Las pruebas de la fase 1 siguen pasando.
- [ ] **Step 2: Run** `node --test tests/casa-core.test.mjs` → Expected: FAIL (`tipoDe` no existe; la tienda trae paredes retiradas).
- [ ] **Step 3: Implement** las plantillas y las funciones (nombres de la demo: "Cama de campamento", "Alfombra trenzada", "Baúl", etc.).
- [ ] **Step 4: Run** `node --test tests/*.test.mjs` → Expected: todo pasa.
- [ ] **Step 5: Commit** `Casa: básicos, cama de campamento y paredes neón en el catálogo`.

### Task 2: Reglas del cuarto: puerta al frente, cosas encima y en la pared

**Files:**
- Modify: `lib/casa-core.mjs`
- Test: `tests/casa-core.test.mjs`

**Interfaces:**
- Consumes: banderas de la Task 1.
- Produces:
  - `createCasa({w, h, door})` con `door` como lista de casillas, aquí `[[4,9],[5,9]]`.
  - Un objeto de la cuadrícula es uno de:
    - en el piso: `{uid, tpl, i, j, dir}`;
    - encima de una mesa: `{uid, tpl, sobre: {uid, k}, dir}`, donde `k` es el hoyo, 0..superficie−1;
    - en la pared: `{uid, tpl, muro: 'i'|'f'|'d', k}`. Los muros son izquierdo, fondo y derecho; `k` es la casilla a lo largo del muro, contada de adelante hacia atrás en los laterales y de izquierda a derecha en el fondo.
  - `canPlace(casa, m, ignoreUid, blocked)`:
    - lo `chico` en el piso choca solo con su casilla;
    - `sobre` exige una mesa colocada con ese hoyo libre;
    - `muro` exige `k` dentro del muro y fuera de `VENTANA` (constante con las casillas de la ventana del fondo).
  - `move` de una mesa conserva lo de encima.
  - `pickUp(casa, uid) → [m, ...encima]`.
  - `cellsOf` de lo que va `sobre` o en `muro` es `[]`.

- [ ] **Step 1: Write the failing tests:**
  - `puerta: (4,9) y (5,9) no aceptan muebles; una alfombra sí`.
  - `encima: tazón sobre la mesa en el hoyo 1; el hoyo 1 ocupado lo rechaza; sobre una silla, se rechaza; mover la mesa deja el tazón en su hoyo`.
  - `guardar la mesa devuelve la mesa y lo de encima`.
  - `pared: cuadro en ('f', 2) cabe; en la ventana, fuera del muro o encima de otro cuadro, no`.
  - `findPath` no se bloquea por un cuadro ni por un tazón encima de una mesa.
- [ ] **Step 2: Run** `node --test tests/casa-core.test.mjs` → Expected: FAIL.
- [ ] **Step 3: Implement** con el mismo orden de muros (`VUELTA`) de la demo (`deco.js`), para que el cliente reuse estas reglas.
- [ ] **Step 4: Run** `node --test tests/*.test.mjs` → Expected: todo pasa (`plaza-casas` y `plaza-room` incluidos).
- [ ] **Step 5: Commit** `Casa: puerta al frente, cosas encima de las mesas y cuadros en la pared`.

### Task 3: Casas en el servidor: vacía, básicos, bienvenida y arreglos únicos

**Files:**
- Modify: `lib/plaza-casas.mjs`, `lib/plaza-core.mjs` (mensajes `poner`/`mover` con `sobre`/`muro`, `quitar` con lo de encima, `bienvenida`, `hello`), `lib/plaza-room.mjs` (guardar `bienvenida` y `arreglos`), `scripts/sync-domain.mjs` (si hace falta)
- Test: `tests/plaza-casas.test.mjs`, `tests/plaza-room.test.mjs`

**Interfaces:**
- Consumes: Tasks 1 y 2.
- Produces:
  - `PUERTA = [[4,9],[5,9]]`.
  - `KIT` desaparece. `casaDe` crea la casa con `cama_campamento` en `[4,4,1]` (`hist: ['regalo de bienvenida']`) y los nueve básicos en la mochila.
  - `cleanCasa` conserva `bienvenida: bool` y `arreglos: string[]`.
  - `arreglar(room, casa, f)` corre cada arreglo una sola vez (el nombre queda en `casa.arreglos`):
    - `'cama'`: la cama a la mochila si no la tiene;
    - `'basicos'`: los básicos que falten;
    - `'paredes'`: devuelve 30 monedas por cada pared o suelo retirado y lo saca del libro; si estaba aplicado, la casa vuelve a Clásica o Madera;
    - `'puerta'`: corre lo que tape la puerta a la casilla libre más cercana con la misma vista, o lo manda a la mochila.
  - `pubMueble` agrega `sobre` y `muro` cuando los hay.
  - El mensaje `{t:'bienvenida'}` vale solo de la dueña o el dueño, dentro de su casa.
  - `hello.casa.bienvenida` va solo a la dueña o el dueño.
  - `quitar` de una mesa devuelve `{t:'quitado', uids:[...]}`, o `{t:'full'}` si no cabe todo.

- [ ] **Step 1: Write the failing tests:**
  - `casa nueva: solo la cama colocada; nueve básicos en la mochila`.
  - `casa vieja con el sofá en (4,8) dir 0 (pisa la puerta): al entrar se corre con su vista`.
  - `paredes retiradas: +30 monedas una vez; despertar la sala y volver a entrar no paga de nuevo`.
  - `bienvenida: de una visita no marca; de la dueña sí, y queda tras guardar y cargar la sala`.
  - `quitar la mesa con la mochila a un espacio de llena: {t:'full'} y la mesa y el tazón siguen en la casa`.
  - `tazón sobre una mesa de otra casa: se rechaza`.
- [ ] **Step 2: Run** `node --test tests/plaza-casas.test.mjs tests/plaza-room.test.mjs` → Expected: FAIL.
- [ ] **Step 3: Implement**. `arreglar` corre al entrar a la casa, desde `join`, con la casa y el registro de monedas de la dueña o el dueño.
- [ ] **Step 4: Run** `npm test` → Expected: todo pasa.
- [ ] **Step 5: Commit** `Casa: nace vacía con la cama de regalo y los básicos; bienvenida y arreglos de las casas viejas`.

### Task 4: three.js en la app, modelos de Blender y la regla de muebles en Node

**Files:**
- Create:
  - `public/jornada/vendor/three/` (r170: `three.module.js`, los complementos que usa la demo y `LICENSE`)
  - `arte/blender/` (los scripts `basicos.py`, `basicos2.py` y el de la cama, sacados de la demo, más `empacar.py`)
  - `public/jornada/casa/modelos/*.glb` (cama y nueve básicos)
  - `public/jornada/casa/muebles3d.js` (los muebles del catálogo hechos en código, sacados de `catalogo.js`)
  - `tests/casa-muebles.test.mjs`
- Modify: `RESPALDOS.md` o `README.md` (cómo rehacer un modelo)

**Interfaces:**
- Produces:
  - `crearMueble(tpl, {texturas}) → {grupo, alto, medidas, asientos, luz?, prender?, animar?}`, con la misma forma que la demo. La geometría se arma sin `document`: las texturas se piden aparte, así la prueba corre en Node.
  - `MEDIDAS` (json que escribe cada script de Blender: caja, asiento y respaldo) para los modelos GLB.

- [ ] **Step 1: Write the failing test** `tests/casa-muebles.test.mjs`. Por cada plantilla con fp, en las vistas 0..3:
  - el modelo cabe en su huella;
  - si tiene `sentar`, el asiento queda entre 10 y 30 cm y el respaldo detrás de la cabeza;
  - si es una cama, mide 1,10 m o más de largo;
  - lo `chico` cabe en un hoyo.
  - Valores de la demo: silla con asiento 23 cm; mesa de 40 cm de alto.
- [ ] **Step 2: Run** `node --test tests/casa-muebles.test.mjs` → Expected: FAIL (no existe `crearMueble`).
- [ ] **Step 3: Implement**:
  - copiar three r170 desde `node_modules` o la descarga, solo los archivos que se usan;
  - pasar los scripts de Blender y los GLB;
  - separar la geometría de las texturas en `muebles3d.js`.
- [ ] **Step 4: Run** `node --test tests/*.test.mjs` → Expected: todo pasa; el test imprime la tabla de medidas (como `__regla`).
- [ ] **Step 5: Commit** `Casa: three.js dentro de la app, modelos de Blender y la regla de muebles en las pruebas`.

### Task 5: La pieza 3D conectada

**Files:**
- Create:
  - `public/jornada/casa/escena.js` (pieza, muros, ventana, luz día y noche, cámara que sigue al personaje y se corre hacia el costado, pixelado HD-2D, calidad automática)
  - `public/jornada/casa/paredes.js` (Clásica, Hojas, Neón y Madera, Baldosa, Neón, desde la demo)
  - `public/jornada/casa/personas.js` (personajes del atlas con filtro pastel, sombra, sentarse, gestos, globo con nombre de pila)
- Modify: `public/jornada/casa.html` (rehecho), `public/jornada/casa.js` (rehecho: une red y escena), `public/jornada/casa.css`
- Delete: el dibujo isométrico de `casa.js`, `casa/muebles.png`, `casa/muebles.json`, `casa-estilos.js`
- Test: `tests/casa-escena.test.mjs` (lo puro: de casilla a mundo, la noche según la hora de Chile, el reparto de las 4 luces entre las lámparas más cercanas)

**Interfaces:**
- Consumes: `conectar()` de `casa-red.js`, `pubCasa` (Task 3) y `crearMueble` (Task 4).
- Produces: `montarEscena(lienzo, casa) → {poner(m), quitar(uid), estilo({pared, piso}), personas, cuadro(dt)}`, `aMundo(i, j)` y `esNoche(fecha)`.

- [ ] **Step 1: Write the failing tests:** `aMundo(0,0)` es el centro de la esquina del fondo a la izquierda; `esNoche` da true a las 20:00 y a las 6:59 de Chile y false a las 7:00; con 6 lámparas prendidas, las 4 luces van a las más cercanas a la cámara.
- [ ] **Step 2: Run** → Expected: FAIL.
- [ ] **Step 3: Implement** a partir de `demo.js`, en limpio y por módulos. Si no hay WebGL, se muestra el aviso pixel con el botón a la plaza.
- [ ] **Step 4: Run** `npm test` y las capturas con Playwright en PC (1280 × 720) y teléfono (915 × 412), de día y de noche, contra `npm start`. → Expected: se ve igual que la demo v13 con los muebles que manda el servidor. Mirar cada captura.
- [ ] **Step 5: Commit** `Casa: la pieza 3D de la demo conectada al servidor`.

### Task 6: Caminar, sentarse, lámparas y cosas vivas

**Files:**
- Create: `public/jornada/casa/vivas.js` (vapor, corazones del ronroneo, motas)
- Modify: `public/jornada/casa.js`, `public/jornada/casa/personas.js`, `public/jornada/casa/ui.js` (joystick, botón de acción)
- Test: capturas con Playwright y `tests/casa-escena.test.mjs` (qué hace un toque)

**Interfaces:**
- Consumes: mensajes de la fase 1 (`move`, `sentar`, `prender`, `say`, `emote`).
- Produces: `queHace(toque, casa, yo) → {t:'caminar'|'sentar'|'prender'|'ronronear', ...}`, en una función pura.

- [ ] **Step 1: Write the failing test:**
  - tocar una lámpara manda `prender` desde cualquier parte;
  - tocar un asiento camina y se sienta;
  - tocar el sofá gato sin sentarse ronronea en tu pantalla y no manda nada al servidor;
  - tocar el piso camina.
- [ ] **Step 2: Run** → Expected: FAIL.
- [ ] **Step 3: Implement**:
  - joystick y teclas;
  - botón de acción: Sentarse, Pararse, Luz y Salir por la puerta;
  - vapor del tazón y ronroneo con corazones al estar sentado en el sofá gato;
  - globos de chat y gestos.
- [ ] **Step 4: Run** pruebas y capturas → Expected: el tazón humea, la lámpara cambia al tocarla y las visitas la ven cambiar.
- [ ] **Step 5: Commit** `Casa: caminar, sentarse, prender lámparas, vapor y ronroneo`.

### Task 7: Decorar con la Mochila

**Files:**
- Create: `public/jornada/casa/decorar.js` (desde `deco.js`: tomar, llevar, girar, Listo, Guardar, Cancelar, encima, pared, polvo y rebote, papel que baja, baldosas en anillos), `public/jornada/casa/mochila.js` (panel por tipo, ×n, brillo de nuevo), `public/jornada/casa/iconos.png` y `iconos.json`
- Modify: `public/jornada/casa.js`, `public/jornada/casa.html`
- Test: `tests/casa-escena.test.mjs` (lo que queda en la mochila) y capturas

**Interfaces:**
- Consumes: `canPlace`, `tipoDe` y `pickUp` (Tasks 1 y 2); `poner`/`mover`/`quitar`/`pintar` del servidor.
- Produces: `enMochila(libro, enMano) → {tipo: [{tpl, uids, n, nuevo}]}`. "Nuevo" sale de los uid comprados que se recuerdan en el navegador (`mj-casa-nuevo`) hasta que se toman.

- [ ] **Step 1: Write the failing test:**
  - con 2 pufs (uno puesto y uno en la mano), la mochila muestra 0;
  - con 2 pufs guardados, muestra ×2;
  - una mesa guardada con su tazón devuelve ambos a sus tipos.
- [ ] **Step 2: Run** → Expected: FAIL.
- [ ] **Step 3: Implement**:
  - la pieza se muestra al tiro y el servidor confirma; si el servidor rechaza, el mueble vuelve con la sacudida "no";
  - las visitas ven el cambio en vivo;
  - los íconos salen del proceso de la demo (`fotos-iconos.cjs`, `pixelar.cjs`, `atlas.cjs`), copiado en `arte/iconos/`.
- [ ] **Step 4: Run** pruebas y capturas en PC y teléfono (panel abajo, fila que se desliza) → Expected: poner, girar, mover una mesa con cosas encima, colgar un cuadro, guardar y recargar: todo queda igual.
- [ ] **Step 5: Commit** `Casa: decorar con la mochila por tipo, cosas encima y cuadros`.

### Task 8: Tienda, lista de casas y corazones

**Files:**
- Create: `public/jornada/casa/tienda.js` (panel de la demo con `tiendaDelDia`), `public/jornada/casa/casas.js` (lista de casas, abrir o cerrar la casa, corazón, pedir que salga)
- Delete: `public/jornada/casa-tienda.js`
- Test: capturas; las reglas ya están probadas en la fase 1

**Interfaces:**
- Consumes: `tienda`, `comprar`/`comprado`/`falta`, `casas`, `abrir`, `corazon`, `echar` de la fase 1.

- [ ] **Step 1: Write the failing test** en `tests/casa-escena.test.mjs`: `fichaTienda(tpl, monedas, libro) → {precio, alcanza, tienes}` da `alcanza: false` con 29 monedas para una pared de 30.
- [ ] **Step 2: Run** → Expected: FAIL.
- [ ] **Step 3: Implement**:
  - la tienda con las monedas de la jornada, la ficha y Comprar;
  - al comprar: sonido de monedas, el número baja contando y saltan la bolsa y la Mochila;
  - lo comprado queda marcado como nuevo;
  - la lista de casas en tarjeta crema con la cinta;
  - el corazón y "Pedir que salga" con el estilo pixel.
- [ ] **Step 4: Run** pruebas y capturas → Expected: comprar con monedas reales descuenta en la plaza también.
- [ ] **Step 5: Commit** `Casa: tienda en panel, lista de casas y corazones con la interfaz nueva`.

### Task 9: Bienvenida de Tito, sonido y música

**Files:**
- Create: `public/jornada/casa/charla.js`, `public/jornada/casa/tito.js`, `public/jornada/casa/sonido.js`, `public/jornada/casa/tito.png`, `public/jornada/casa/musica.ogg` y `musica.mp3` (desde la demo)
- Modify: `public/jornada/casa.js`
- Test: `tests/casa-escena.test.mjs` (dónde se para Tito y el guion con los dos ajustes)

**Interfaces:**
- Consumes: `hello.casa.bienvenida` y `{t:'bienvenida'}` (Task 3).

- [ ] **Step 1: Write the failing test:**
  - `lugarTito(casa, entrada)`: a la derecha si está libre, si no a la izquierda, si no la casilla libre más cercana;
  - el guion trae la frase de la cama y la de la ampliación de más adelante.
- [ ] **Step 2: Run** → Expected: FAIL.
- [ ] **Step 3: Implement** como la demo aprobada:
  - el "!" que espera el primer toque;
  - el globo con balbuceo y la pregunta para saltarse la explicación;
  - Tito se va por la puerta;
  - recién al final se manda `bienvenida`.
- [ ] **Step 4: Run** pruebas y capturas → Expected: la primera vez sale Tito; después, y en otro navegador con la misma cuenta, no.
- [ ] **Step 5: Commit** `Casa: bienvenida del Maestro Tito, sonidos y música`.

### Task 10: Modo demo, revisión y entrega

**Files:**
- Modify: `public/jornada/casa-red.js` (bots en la casa nueva: visitan, se sientan, prenden lámparas, dan corazones), `public/jornada/sw.js` (archivos nuevos en caché, versión nueva), `docs/superpowers/specs/2026-12-05-casa-nueva-design.md` (estado)

- [ ] **Step 1:** `casa.html?demo` corre sin servidor, con la casa vacía y la cama. Capturas en PC y teléfono → Expected: bots en la casa nueva, sin errores en la consola.
- [ ] **Step 2:** `npm test`, `npm run lint` y `npm run build` → Expected: todo pasa.
- [ ] **Step 3:** revisión de toda la rama (Review Focus de arriba), con los arreglos de una pasada.
- [ ] **Step 4: Commit** `Casa: modo demo en la casa nueva y caché al día`.
- [ ] **Step 5:** preguntarle a Alejandro si publica (`npm run deploy`); no publicar sin su respuesta.
