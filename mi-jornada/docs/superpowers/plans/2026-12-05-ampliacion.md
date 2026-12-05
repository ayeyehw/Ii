# Ampliación de la casa — plan de trabajo

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** La casa crece hasta tres piezas en fila hacia la derecha, unidas por vanos, compradas a Tito (600 y 1.200 monedas) con una obra que queda lista al cambiar el día.

**Architecture:** La forma de la casa sale de un número (`nivel` 0, 1 o 2) en `casa-core.mjs`: piezas, columnas de muro con su vano y ventanas. El servidor (`plaza-casas.mjs`) guarda `nivel` y `obra` en el registro de la casa (JSON en SQL, sin migración), cobra la ampliación y la termina al entrar con el día cumplido. El navegador arma una pieza 3D por pieza, decora pieza por pieza y muestra la obra y su estreno.

**Tech Stack:** JavaScript ES modules, Node `node:test`, three.js r170 (vendorizado), Cloudflare Worker + Durable Object con SQL.

**Spec:** `docs/superpowers/specs/2026-12-05-ampliacion-design.md`

## Global Constraints

- Las reglas se editan en `lib/` (`casa-core.mjs`, `plaza-casas.mjs`, `plaza-core.mjs`); `node scripts/sync-domain.mjs` las copia a `public/jornada/` (también corre solo antes del build). Después de cada cambio en `lib/`, correr el sync antes de probar en el navegador.
- Precios: `PRECIOS_AMPLIAR = [600, 1200]`, en un solo lugar (`plaza-casas.mjs`).
- La obra queda lista cuando `today(now)` (de `plaza-core.mjs`, el día que cambia a las 4 a. m. UTC) es mayor que el día en que se pagó.
- Piezas (casillas): sala `i0 = 0, w = 10`; pieza 2 `i0 = 11, w = 8`; pieza 3 `i0 = 20, w = 8`; alto `h = 10` en todas. Columnas de muro: `i = 10` y `i = 19`. Vano: `j = 6` y `j = 7`. Ventanas del fondo: sala `[4, 5]`, pieza 2 `[14, 15]`, pieza 3 `[23, 24]`.
- Ancho total por nivel: 10, 19, 28.
- Lo que ya está puesto no se mueve, salvo un cuadro colgado en el vano del muro que se vuelve interior: vuelve a la mochila.
- Nunca sale el owner ni el correo al navegador; `obra` y `estreno` solo se mandan a la dueña o el dueño.
- Sin texto de instrucciones en pantalla; toda interfaz con el kit `window.PX` de `casa/ui.js`.
- Al cambiar un módulo del navegador, subir su `?v=N` y el de todos los que lo importan.
- Commits en `claude/elegant-rubin-end63x`, terminando con las dos líneas `Co-Authored-By` / `Claude-Session` de siempre. Publicar solo cuando Alejandro lo pida.

## Review Focus

1. Pagar dos veces (doble toque, dos pestañas) mientras hay obra: el segundo pedido no cobra.
2. Una casa vieja sin `nivel` en su JSON: se lee como nivel 0 y nada se mueve.
3. Caminar contra la columna de muro fuera del vano, en el servidor y en el navegador: no se pasa.
4. Un cuadro en el muro derecho de la sala, en j = 6 o 7, al terminar la obra: vuelve a la mochila y no queda flotando en el vano.
5. En el celular con la casa de tres piezas: la cámara sigue al personaje hasta la pieza 3 sin salirse de la casa, y la vista de decorar encuadra solo una pieza.

---

### Task 1: La forma de la casa en `casa-core.mjs`

**Files:**
- Modify: `lib/casa-core.mjs`
- Test: `tests/casa-core.test.mjs`

**Interfaces:**
- Produces:
  - `PIEZAS: [{i0, w}]` (las tres), `VANO = [6, 7]`, `MUROS_I = [10, 19]`, `VENTANAS = [[4, 5], [14, 15], [23, 24]]`.
  - `formaDe(nivel: number) -> {nivel, w, h: 10, piezas: [{i0, w}], muros: number[], ventanas: number[][]}`, con nivel limitado a 0..2.
  - `piezaDe(forma, i: number) -> number | -1` (-1 en una columna de muro o fuera).
  - `createCasa({w, h, door, muros = [], ventanas = [[4, 5]], piezas = [{i0: 0, w}]})`, que guarda `muros`, `ventanas` y `piezas` en la casa.
  - `vueltaDe(casa)` ahora recibe la casa (o la forma) y devuelve `[muro, k, p]`: por cada pieza, su costado izquierdo de adelante hacia atrás, su fondo de izquierda a derecha (k global) y su costado derecho de atrás hacia adelante, sin ventanas ni vanos. `VUELTA` queda como `vueltaDe(formaDe(0))`.
  - Un cuadro se guarda `{muro: 'i' | 'f' | 'd', k, p}`: en el fondo `k` es la i global; en los costados `k` es j y `p` la pieza (sin `p` = pieza 0).

- [ ] **Step 1: Tests que fallan**

```js
test('formaDe: tres niveles, anchos 10, 19 y 28, con sus muros y ventanas', () => {
  assert.deepEqual([0, 1, 2].map((n) => formaDe(n).w), [10, 19, 28]);
  assert.deepEqual(formaDe(1).muros, [10]); assert.deepEqual(formaDe(2).muros, [10, 19]);
  assert.deepEqual(formaDe(2).ventanas, [[4, 5], [14, 15], [23, 24]]);
  assert.equal(formaDe(9).nivel, 2); assert.equal(formaDe(-1).nivel, 0);
  assert.deepEqual([0, 9, 10, 11, 18, 19, 20, 27].map((i) => piezaDe(formaDe(2), i)), [0, 0, -1, 1, 1, -1, 2, 2]);
});
test('columna de muro: solo se pisa por el vano; ahí no va nada, ni alfombra', () => {
  const f = formaDe(1), g = createCasa({...f, door: [[4, 9], [5, 9]]});
  assert.equal(isFree(g, 10, 5), false); assert.equal(isFree(g, 10, 6), true); assert.equal(isFree(g, 10, 7), true);
  assert.equal(canPlace(g, {uid: 'a', tpl: 'alfombra_basica', i: 10, j: 6, dir: 0}), false);
  assert.equal(canPlace(g, {uid: 'b', tpl: 'mesa', i: 9, j: 0, dir: 0}), false, 'la mesa (2 x 1) no se mete en la columna');
  assert.equal(canPlace(g, {uid: 'b', tpl: 'mesa', i: 11, j: 0, dir: 0}), true, 'en la pieza 2 sí');
  assert.ok(findPath(g, [2, 2], [15, 2]).some(([i, j]) => i === 10 && (j === 6 || j === 7)), 'el camino pasa por el vano');
});
test('cuadros: en el costado de cada pieza, nunca en el vano ni en una ventana', () => {
  const g = createCasa({...formaDe(2), door: [[4, 9], [5, 9]]});
  assert.equal(canPlace(g, {uid: 'c', tpl: 'cuadro', muro: 'd', k: 6, p: 0}), false, 'vano');
  assert.equal(canPlace(g, {uid: 'c', tpl: 'cuadro', muro: 'd', k: 3, p: 0}), true);
  assert.equal(canPlace(g, {uid: 'c', tpl: 'cuadro', muro: 'i', k: 7, p: 1}), false, 'vano, del otro lado');
  assert.equal(canPlace(g, {uid: 'c', tpl: 'cuadro', muro: 'f', k: 14}), false, 'ventana de la pieza 2');
  assert.equal(canPlace(g, {uid: 'c', tpl: 'cuadro', muro: 'f', k: 10}), false, 'sobre la columna');
  assert.equal(canPlace(g, {uid: 'c', tpl: 'cuadro', muro: 'd', k: 6, p: 2}), true, 'el muro de afuera no tiene vano');
  const v = vueltaDe(g);
  assert.ok(!v.some(([m, k, p]) => m !== 'f' && VANO.includes(k) && !((m === 'i' && p === 0) || (m === 'd' && p === 2))));
});
test('casa de nivel 0: todo como antes', () => {
  const g = createCasa({w: 10, h: 10, door: [[4, 9], [5, 9]]});
  assert.equal(canPlace(g, {uid: 'c', tpl: 'cuadro', muro: 'd', k: 6}), true);
  assert.equal(VUELTA.length, vueltaDe(formaDe(0)).length);
});
```

- [ ] **Step 2: Correr y ver que fallan**

Run: `node --test tests/casa-core.test.mjs`
Expected: FAIL (`formaDe is not a function`).

- [ ] **Step 3: Implementar en `lib/casa-core.mjs`**

`isFree` y `canPlace` (piso) tratan una casilla de `muros` como bloqueada salvo `j` en `VANO`, y una casilla de vano como la puerta (no va nada, tampoco alfombra). `canPlace` de muro valida con `p` (por defecto 0): costado en rango `0..h-1`, sin `VANO` si el costado es interior (izquierdo de `p > 0`, derecho de `p < piezas.length - 1`); fondo con `k` en una pieza y fuera de `ventanas`. La unicidad compara `muro`, `k` y `p`. `findPath` no cambia (usa `isFree`). Correr `node scripts/sync-domain.mjs`.

- [ ] **Step 4: Ver que pasan, y la suite**

Run: `npm test`
Expected: todo PASS (183 + los nuevos).

- [ ] **Step 5: Commit** — `git commit -m "Casa: la forma de la casa por nivel (piezas, muros con vano, ventanas)"`

---

### Task 2: Ampliar en el servidor

**Files:**
- Modify: `lib/plaza-casas.mjs`, `lib/plaza-core.mjs`, `lib/plaza-room.mjs` (sets `EN_CASA` y `SOLO_CASA`)
- Test: `tests/plaza-casas.test.mjs`

**Interfaces:**
- Consumes: `formaDe`, `VANO` (Task 1).
- Produces:
  - `PRECIOS_AMPLIAR = [600, 1200]`.
  - `cleanCasa` lee `nivel` (entero 0..2, por defecto 0), `obra` (`{nivel, dia}` o `null`) y `estreno` (bool), y pone `w`, `muros`, `ventanas`, `piezas` desde `formaDe(nivel)`.
  - `ampliar(room, casa, f, dia: string) -> null | 'max' | 'obra' | 'falta'`: cobra `PRECIOS_AMPLIAR[casa.nivel]` de `f.coins` y anota `casa.obra = {nivel: casa.nivel + 1, dia}`.
  - `terminarObra(room, casa, dia: string) -> boolean`: si `obra` y `dia > obra.dia`, sube el nivel, pone `estreno = true`, manda a la mochila lo colgado en el costado derecho de la última pieza con `k` en `VANO`, y marca la casa sucia.
  - `pubCasa` agrega `nivel`, `muros`, `ventanas`, `piezas`, `estilos: [{pared, piso}]` (uno por pieza) y `obra: !!casa.obra`. `hello.casa` de la dueña agrega `estreno` y `precio` (el de la próxima ampliación, o `null`).
  - Mensajes: `{t: 'ampliar'}` → `{t: 'obra'}` a la sala de la casa (con el `pubCasa`) y `me` a la dueña, o `{t: 'aviso', k: 'falta' | 'max' | 'obra'}`. `{t: 'estreno'}` de la dueña → `casa.estreno = false`.
  - `pintar(room, casa, uid, p = 0)` y `despintar(room, casa, k, p = 0)`: el objeto aplicado guarda `it.pieza`; sin `pieza` cuenta como 0. Los mensajes `pintar` y `despintar` llevan `p`.
  - `poner` y `mover` aceptan `p` en un cuadro (`it.muro = {lado, k, p}`).
  - `terminarObra` se llama en `arreglar` (con cualquiera que entre).

- [ ] **Step 1: Tests que fallan**

```js
test('ampliar: cobra 600, anota la obra, y un segundo pedido no cobra', () => {
  const r = createRoom(), id = anaEnCasa(r); r.profiles.get('ana@x').coins = 700;
  const out = handle(r, 'a', {t: 'ampliar'}, NOW);
  assert.equal(r.profiles.get('ana@x').coins, 100); assert.ok(all(out, 'obra').length);
  assert.deepEqual(r.casas.get(id).obra, {nivel: 1, dia: today(NOW)});
  assert.equal(self(handle(r, 'a', {t: 'ampliar'}, NOW + 1), 'aviso').k, 'obra');
  assert.equal(r.profiles.get('ana@x').coins, 100);
});
test('ampliar: sin monedas avisa; una visita no puede; en nivel 2 no hay más', () => {
  const r = createRoom(), id = anaEnCasa(r); r.profiles.get('ana@x').coins = 599;
  assert.equal(self(handle(r, 'a', {t: 'ampliar'}, NOW), 'aviso').k, 'falta');
  join(r, 'b', who('beto@x', 'Beto Ruiz', id), NOW); r.profiles.get('beto@x').coins = 9999;
  handle(r, 'b', {t: 'ampliar'}, NOW); assert.equal(r.casas.get(id).obra, null);
  r.casas.get(id).nivel = 2; r.profiles.get('ana@x').coins = 9999;
  assert.equal(self(handle(r, 'a', {t: 'ampliar'}, NOW), 'aviso').k, 'max');
});
test('la obra queda lista al cambiar el día: sube el nivel, ancho 19, estreno solo a la dueña', () => {
  const r = createRoom(), id = anaEnCasa(r); r.profiles.get('ana@x').coins = 700;
  handle(r, 'a', {t: 'ampliar'}, NOW);
  const mismoDia = self(join(r, 'a2', who('ana@x', 'Ana Pérez', 'mia'), NOW + 1000).out, 'hello');
  assert.equal(mismoDia.casa.nivel, 0); assert.equal(mismoDia.casa.obra, true);
  const h = self(join(r, 'a3', who('ana@x', 'Ana Pérez', 'mia'), NOW + 86400000).out, 'hello');
  assert.equal(h.casa.nivel, 1); assert.equal(h.casa.w, 19); assert.equal(h.casa.estreno, true); assert.equal(h.casa.precio, 1200);
  const hb = self(join(r, 'b', who('beto@x', 'Beto Ruiz', id), NOW + 86400000).out, 'hello');
  assert.equal('estreno' in hb.casa, false); assert.equal('precio' in hb.casa, false);
  handle(r, 'a3', {t: 'estreno'}, NOW + 86400001); assert.equal(r.casas.get(id).estreno, false);
});
test('al ampliar, el cuadro en el vano vuelve a la mochila; el de j = 3 se queda', () => {
  const r = createRoom(), id = anaEnCasa(r), c1 = give(r, 'ana@x', 'cuadro'), c2 = give(r, 'ana@x', 'cuadro');
  Object.assign(c1, {lugar: 'casa', muro: {lado: 'd', k: 6}, pos: [0, 0, 0]}); Object.assign(c2, {lugar: 'casa', muro: {lado: 'd', k: 3}, pos: [0, 0, 0]});
  r.casas.get(id).obra = {nivel: 1, dia: '2000-01-01'};
  join(r, 'a2', who('ana@x', 'Ana Pérez', 'mia'), NOW);
  assert.equal(c1.lugar, 'mochila'); assert.equal(c2.lugar, 'casa');
});
test('casa vieja sin nivel en su registro: nivel 0, ancho 10', () => {
  const c = registrar(createRoom(), {id: 'c0ffee01', owner: 'x@x', nombre: 'X', creada: 0});
  assert.equal(c.nivel, 0); assert.equal(c.w, 10); assert.equal(c.obra, null);
});
test('papel por pieza: pintar en la pieza 1 no cambia la sala', () => {
  const r = createRoom(), id = anaEnCasa(r); r.casas.get(id).nivel = 1; registrar(r, r.casas.get(id));
  const p1 = give(r, 'ana@x', 'pared_hojas');
  handle(r, 'a', {t: 'pintar', uid: p1.uid, p: 1}, NOW);
  const h = self(join(r, 'a2', who('ana@x', 'Ana Pérez', 'mia'), NOW + 1).out, 'hello');
  assert.equal(h.casa.estilos[0].pared, null); assert.equal(h.casa.estilos[1].pared, 'pared_hojas');
});
test('servidor: no se camina a través de la columna de muro', () => {
  const r = createRoom(), id = anaEnCasa(r); r.casas.get(id).nivel = 1; registrar(r, r.casas.get(id));
  const p = P(r, 'a'); p.x = 9 * CASA_U + 8; p.y = 2 * CASA_U + 8;
  handle(r, 'a', {t: 'move', x: 10 * CASA_U + 4, y: p.y}, NOW);
  assert.ok(P(r, 'a').x < 10 * CASA_U);
});
```

(Arriba del bloque: `const NOW = Date.UTC(2026, 11, 3, 15);` — `today` ya se importa en ese archivo.)

- [ ] **Step 2: Correr y ver que fallan**

Run: `node --test tests/plaza-casas.test.mjs`
Expected: FAIL en los tests nuevos.

- [ ] **Step 3: Implementar** según Interfaces. `gridDe` pasa `muros`, `ventanas` y `piezas` a `createCasa`. `registrar` vuelve a calcular la forma si cambia el nivel. En `plaza-core.mjs`, `case 'ampliar'` llama `ampliar(room, casa, prof(room, p.owner), today(now))` solo si `casa.owner === p.owner`; `case 'estreno'` igual que `bienvenida`. Agregar `'ampliar'` y `'estreno'` a `EN_CASA` y `SOLO_CASA` de `plaza-room.mjs`. Correr `node scripts/sync-domain.mjs`.

- [ ] **Step 4: Ver que pasan, y la suite** — Run: `npm test` — Expected: todo PASS.

- [ ] **Step 5: Commit** — `git commit -m "Casa: ampliar con Tito en el servidor (precio, obra al día siguiente, papel por pieza)"`

---

### Task 3: La casa de varias piezas en 3D

**Files:**
- Modify: `public/jornada/casa/escena.js`, `public/jornada/casa/toques.js`, `public/jornada/casa.js` (solo el `hello` y `grillaDe`)
- Test: `tests/casa-escena.test.mjs`

**Interfaces:**
- Consumes: `formaDe`, `piezaDe` (Task 1); `hello.casa.{nivel, muros, ventanas, piezas, estilos, obra}` (Task 2).
- Produces:
  - `aMundo(i, j)` igual que hoy (la sala no se mueve; las piezas nuevas quedan hacia +x).
  - `huecoMundo(muro, k, p = 0, forma = formaDe(0))`: centro del hueco en el costado de la pieza `p` o en el fondo.
  - `montarEscena(lienzo, casa, opts)` arma una pieza por cada `casa.piezas` con su `estilos[p]`, cada columna de muro como un muro grueso con el papel de cada pieza a su lado y un vano abierto de alto de puerta con dintel, y una ventana por pieza en `ventanas`.
  - `esc.estilo(casa)` rearma solo las piezas cuyo estilo cambió, con la animación de revelar de hoy centrada en esa pieza.
  - `esc.forma(casa)` reemplaza la forma entera (al terminar la obra, sin recargar).
  - `esc.vista(si, izq = 0, p = 0)`: la vista de decorar encuadra la pieza `p`.
  - La cámara que sigue al personaje se detiene en los bordes de la casa entera.
  - `esc.huecoEn(cx, cy) -> {muro, k, p} | null` y `esc.casillaEn` con el ancho total.
  - `grillaDe(casa)` en `toques.js` pasa `muros`, `ventanas` y `piezas` a `createCasa`.

- [ ] **Step 1: Tests que fallan**

```js
test('huecoMundo: el costado derecho de la sala y el izquierdo de la pieza 2 están a un muro de distancia', () => {
  const f = formaDe(1), a = huecoMundo('d', 3, 0, f), b = huecoMundo('i', 3, 1, f);
  assert.ok(Math.abs((b.x - a.x) - CASILLA) < 1e-9); assert.equal(a.nx, -1); assert.equal(b.nx, 1);
  assert.deepEqual(huecoMundo('d', 3, 0, formaDe(0)), huecoMundo('d', 3));
});
```

- [ ] **Step 2: Correr y ver que falla** — Run: `node --test tests/casa-escena.test.mjs` — Expected: FAIL.

- [ ] **Step 3: Implementar.** `armarCuarto` pasa a `armarPieza(p)`, con el piso y el papel de su `i0` y su `w`. La geometría de los muros de hoy se reusa por pieza, y el `caja(...)` con UV en metros mantiene continuo el papel. Las columnas son cajas de ancho `C` con el `papel` de la pieza de cada lado, una `tapa` arriba y el vano abierto en `j = 6..7`, con un dintel a la altura de la puerta (`VEN.y0` sirve como referencia). En `casa.js`, `hello` arma `casa` con `nivel`, `muros`, `ventanas` y `piezas`.

- [ ] **Step 4: Ver en el navegador.** Abrir la demo en el nivel 2 (`casa.html?demo&tito=0&modo=dia&nivel=2`: en la demo, `nivel` de la URL se le pone a la casa recién creada) en PC 1280×720 y en el iPhone 13 horizontal. Caminar de la sala a la pieza 3 y volver. Revisar que:
  - no se atraviesa ningún muro fuera del vano;
  - el personaje mide lo mismo en cada pieza;
  - la cámara no muestra fuera de la casa;
  - no hay errores en consola;
  - de noche, las lámparas de la pieza 3 alumbran.

  Tomar capturas con `deviceScaleFactor: 2`.

- [ ] **Step 5: Suite y commit** — `npm test`; subir `?v` de `escena.js`, `toques.js` y sus importadores (`casa.js`, `decorar.js`, `tito.js` si importa toques); `git commit -m "Casa: la casa de varias piezas en 3D, con muros gruesos y vanos"`.

---

### Task 4: Decorar pieza por pieza

**Files:**
- Modify: `public/jornada/casa/decorar.js`, `public/jornada/casa.js`, `public/jornada/casa/mochila.js`, `public/jornada/casa.html`, `public/jornada/casa.css`

**Interfaces:**
- Consumes: `esc.vista(si, izq, p)`, `vueltaDe(casa)`, `huecoEn → {muro, k, p}` (Tasks 1 y 3).
- Produces:
  - En decorar, `piezaVista` empieza en `piezaDe(forma, casilla del personaje)`.
  - Dos botones `#piezaIzq` y `#piezaDer` (iconos flecha del kit PX, tono cielo, solo con más de una pieza) cambian `piezaVista` y la cámara.
  - Lo que está en la mano se lleva al primer lugar libre de la pieza nueva.
  - Las flechas del teclado que salen de una pieza por el vano no cambian la vista: el cambio es con los botones o con `[` y `]`.
  - `pintar` y `despintar` mandan `p: piezaVista`; la bandeja de pared y piso muestra `estilos[piezaVista]`.
  - Las flechas mueven un cuadro por `vueltaDe(casa)`, con `p`.

- [ ] **Step 1:** En la demo de nivel 2, comprobar en el navegador (Playwright, iPhone 13 horizontal y PC) que:
  - abrir Decorar en la pieza 2 encuadra la pieza 2;
  - ◀ lleva a la sala con la mesa en la mano y la deja en un lugar libre;
  - pintar el papel en la sala no cambia la pieza 2;
  - un cuadro recorre los costados de las tres piezas y salta los vanos y las ventanas;
  - no hay errores en consola.

  Guardar las capturas en el scratchpad.
- [ ] **Step 2:** Implementar según Interfaces.
- [ ] **Step 3:** Repetir el Step 1 hasta que todo se cumpla; `npm test`.
- [ ] **Step 4: Commit** — `git commit -m "Casa: decorar pieza por pieza, con flechas para cambiar de pieza"`.

---

### Task 5: Ampliar con Tito, la obra y el estreno

**Files:**
- Modify: `public/jornada/casa/casas.js`, `public/jornada/casa.js`, `public/jornada/casa/escena.js`, `public/jornada/casa/tito.js`, `public/jornada/casa/sonido.js`
- Test: `tests/casa-escena.test.mjs` (guion)

**Interfaces:**
- Consumes: `hello.casa.{precio, obra, estreno}`, los mensajes `obra` y `aviso`, `{t: 'ampliar'}` y `{t: 'estreno'}` (Task 2); `esc.forma` (Task 3); `crearTito`, `crearCharla` (ya existen).
- Produces:
  - `guionAmpliar(precio: number) -> paso[]` en `tito.js`, con opciones `[['¡Hagámoslo!', 'si'], ['Más rato', 'no']]`; con `si` el navegador manda `{t: 'ampliar'}`.
  - `guionEstreno() -> paso[]`: una o dos frases cortas.
  - En `casas.js`, en tu casa, un botón «Ampliar» (kit PX, tono oro, con moneda y precio) que abre la charla. Sin precio (nivel 2) no aparece; con obra, se ve deshabilitado con un ícono de reloj.
  - `esc.obra(si)`: tablas cruzadas y un cartel de obra en el costado derecho de la última pieza, en `j = 6..7`.
  - `esc.estreno()`: las tablas caen con polvo (los destellos de decorar sirven de base) y `SONIDO.tablas()`.
  - Al llegar `hello` con `estreno`: Tito aparece junto al vano, dice `guionEstreno()`, las tablas caen, se manda `{t: 'estreno'}` y Tito se va por la puerta (como en `bienvenida`, con la misma protección contra un segundo `hello`).

- [ ] **Step 1: Test que falla**

```js
test('guionAmpliar: dice el precio y deja decir que no', () => {
  const g = guionAmpliar(600);
  assert.ok(g.some((p) => p.d?.includes('600')));
  assert.deepEqual(g.find((p) => p.opciones).opciones.map(([, v]) => v), ['si', 'no']);
});
```

- [ ] **Step 2: Ver que falla** — `node --test tests/casa-escena.test.mjs`.
- [ ] **Step 3:** Implementar según Interfaces. La demo necesita poder terminar la obra para probarla: `?obra=lista` crea la casa con `obra` de ayer.
- [ ] **Step 4:** Recorrer en el navegador (PC y teléfono), con capturas:
  - Ampliar con 700 monedas en la demo;
  - se ven las tablas;
  - recargar con `?obra=lista`: Tito, las tablas caen, pieza nueva;
  - un segundo «Ampliar» muestra 1.200;
  - sin errores en consola.
- [ ] **Step 5:** `npm test`; subir los `?v`; `git commit -m "Casa: ampliar con Tito, la obra y el estreno"`.

---

### Task 6: Revisar, mostrar y publicar

- [ ] Revisión de toda la rama desde el commit del diseño, con la sección Review Focus en la mano.
- [ ] `npm test`, `npm run lint` (sin errores nuevos), `npm run build`.
- [ ] Mostrarle a Alejandro las capturas en PC y teléfono (nivel 0, 1 y 2; obra; estreno; decorar) y preguntar si le parecen.
- [ ] Publicar solo cuando lo pida y revisar en vivo que `casa.html` sirva los `?v` nuevos.
