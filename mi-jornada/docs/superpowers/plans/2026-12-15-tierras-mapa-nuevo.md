# Tierras Calladas, parte 1: mapa nuevo. Plan de trabajo

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rehacer las Tierras Calladas como el mundo de 3200×2400 del boceto aprobado. Debe tener:
- biomas que se funden;
- límites naturales;
- caminos con puentes;
- agua, roca y lava que no se pisan;
- todo lo de hoy funcionando en su nuevo lugar.

**Architecture:**
- `lib/tierras-geo.mjs` guarda la geografía como datos y la convierte en dos grillas al cargar:
  - terreno, de 8 px;
  - zonas, de 16 px.
- `lib/plaza-tierras.mjs` pone lugares y objetos encima y mantiene su API.
- `walkable` consulta el terreno y una búsqueda en anchura dice qué se alcanza a pie.
- El suelo se pinta fuera del juego con los mismos datos.
- El cliente solo recibe ajustes chicos.

**Tech Stack:** Node 22 (ESM), `node:test`, sharp (solo scripts), Canvas 2D, Playwright para las fotos.

**Spec:** `docs/superpowers/specs/2026-12-15-tierras-mapa-nuevo-design.md` (léelo entero antes de la tarea 1; las
tablas del final son los datos).

## Global Constraints
- **Medidas y entrada:**
  - mundo 3200×2400;
  - `PORTON = {x: 1582, y: 2338, w: 36, h: 16}`;
  - llegada (1600, 2300) y `spawn` (1600, 2250);
  - Afueras: elipse (1600, 2205), rx 250, ry 165;
  - `zonaSegura` = la misma elipse al 90 %.
- **Matemática exacta** en `lib/tierras-geo.mjs` y `lib/plaza-tierras.mjs`:
  - nada de `Math.sin/cos/tan/atan/atan2/hypot/exp/log*/pow`, ni `**`;
  - distancias con `Math.sqrt(dx * dx + dy * dy)`.
- **Tiempos y tamaños:**
  - `import('lib/plaza-tierras.mjs')` en 200 ms o menos (hoy 128 ms);
  - 200 000 `walkable('tierras', …)` en 100 ms o menos;
  - `scripts/tierras-suelo.mjs` en menos de 2 min;
  - `suelo-tierras.png` de 3,5 MB o menos.
- **API de `plaza-tierras.mjs`:**
  - se mantiene: `TW, TH, ZONAS, zonaDe, zonaSegura, DUNGEONS, OBELISCOS, SANTUARIOS, CAMINOS, enCamino, BRUMA, RUINAS,
    RECURSOS, RECURSOS_TIERRAS, FRAGMENTOS, FRAGMENTOS_TIERRAS, ARBOLES_ZONA, BESTIAS_ZONA, BESTIAS_TIERRAS,
    ESCALA_TIER, BENDICIONES_MUNDO, SANTUARIO_ESPERA, NIEBLA_MS, nieblaEn, LUNA_CADA, LUNA_DURA, lunaRoja, lunaFalta,
    esNoche, MAPA_TIERRAS, PORTON, enPoza`;
  - se agregan `LUGARES` y `SITIOS`;
  - se quitan `lejania, R_AFUERAS, R_PRADERA, R_HONDO, CX, CY`.
- **Orden de `DUNGEONS`:** bruma, quemada, ruinas, cementerio. `CAMINOS[i]` va del portón a `DUNGEONS[i]`.
- **Estilo:**
  - pixel nítido, con las paletas que ya existen;
  - sin texto de instrucciones en pantalla, sin emoji;
  - comentarios en español, como el resto del código.
- **Commits:**
  - antes, `git fetch origin claude/elegant-rubin-end63x` y merge;
  - al final, las dos líneas `Co-Authored-By` / `Claude-Session` de la sesión;
  - nunca el id de un modelo.
- **Módulos del navegador:** cada `.mjs` del navegador entra al importmap de `public/jornada/plaza.html` con su
  `?v=`. Al cambiar un módulo se sube su versión. `plaza-gfx.js` **no se toca**: se importa con `?v=19` en varios
  archivos y cambiarlo duplicaría el módulo.

## Review Focus
1. **Viajar a cualquier obelisco te deja en tierra firme desde la que se vuelve a pie.** El viaje te pone en
   `(o.x, o.y + 26)`. Prueba en la tarea 3.
2. **Llegar desde La Plaza no te deja encima ni al lado de una salida.** Un rebote infinito entre mapas sería grave. El
   portón debe alcanzarse a pie desde la llegada. Prueba en la tarea 3.
3. **El servidor y el iPhone arman el mismo mundo.** Prueba que revisa el código fuente buscando matemática no exacta,
   en las tareas 1 y 4.
4. **Cada puente se cruza tocando la otra orilla**, con `findPath` y los objetos ya puestos. Prueba en la tarea 4.
5. **Caminar con el dedo dentro de las Afueras funciona**, con la cerca y los objetos alrededor. Prueba en la tarea 4.

---

### Task 1: Geografía y terreno

**Files:**
- Create: `lib/tierras-geo.mjs`
- Create: `tests/tierras-geo.test.mjs`
- Modify: `scripts/sync-domain.mjs` (copiar `lib/tierras-geo.mjs` a `public/jornada/`)
- Modify: `public/jornada/plaza.html` (importmap: `"./tierras-geo.mjs":"./tierras-geo.mjs?v=1"`)

**Interfaces:**
- **Consumes:** nada.
- **Produces:**
  - Medidas y entrada:
    - `TW = 3200`, `TH = 2400`;
    - `PORTON`, `LLEGADA = [1600, 2300]`, `SPAWN = [1600, 2250]`, `AFUERAS = {x: 1600, y: 2205, rx: 250, ry: 165}`.
  - Funciones de base:
    - `enElipse(E, x, y, f = 1) -> boolean`;
    - `ruido(x, y, celda, semilla) -> number` en [0, 1): ruido de valor con smoothstep y hash entero (`Math.imul`).
    - `suavizar(puntos, paso = 4) -> [x, y][]`: curva Catmull-Rom que pasa por cada punto, muestreada cada ~`paso` px.
  - Datos de las tablas del spec:
    - `RIO, LAGO, MAR, ISLA, CALZADA, LAVA_RIO, LAVA_MAR, MONTES`;
    - `LAVA_POZA = {x: 2340, y: 930, r: 40}`;
    - `CRESTAS = {grisOeste, grisEste, oeste}`;
    - `CAMINOS_REALES = {real, faroles, bruma, lago, humo}`;
    - `SENDAS = {fosa, perdido, claro, fuerte, forja, arbol, faro, altar}`;
    - `PUNTOS = {catedral, infierno, fortaleza, cripta}`;
    - `LUGARES` (`{id, nombre, x, y, agua?}`; `agua: true` en `torre` y `cascada`);
    - `SITIOS` (`{id, tipo, x, y, r}`; la aleta lleva `r: 0, agua: true`).
  - `CURVAS = {rio, lavaRio, crestas: [3], caminos: {…}, sendas: {…}}`, ya suavizadas.
  - Terreno:
    - `SUELO = {TIERRA: 0, CAMINO: 1, PUENTE: 2, CALZADA: 3, PLAYA: 4, AGUA: 5, HONDA: 6, ROCA: 7, LAVA: 8, MURO: 9,
      BOSQUE: 10}`;
    - `pisa(tipo) -> boolean` (verdadero hasta `PLAYA`);
    - `rasterizarTerreno(celda) -> {w, h, celda, t: Uint8Array}`;
    - `TERRENO = rasterizarTerreno(8)`;
    - `sueloEn(x, y) -> tipo`, `pisable(x, y) -> boolean`.
  - `PUENTES -> [{x, y, dx, dy, largo, ancho}]`, dos.
  - `distCamino(x, y) -> px`.

- [ ] **Step 1: Escribir las pruebas que fallan** en `tests/tierras-geo.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TW, TH, PORTON, LLEGADA, SPAWN, PUENTES, SUELO, sueloEn, pisable, distCamino} from '../lib/tierras-geo.mjs';
const no = (x, y) => assert.ok(!pisable(x, y), `${x},${y} no debería pisarse (${sueloEn(x, y)})`);
const si = (x, y) => assert.ok(pisable(x, y), `${x},${y} debería pisarse (${sueloEn(x, y)})`);
test('el mundo mide 3200×2400 y el portón queda en la muralla sur', () => {
  assert.equal(TW, 3200); assert.equal(TH, 2400);
  si(PORTON.x + 18, PORTON.y + 8); si(...LLEGADA); si(...SPAWN);
  no(800, 2380); no(1600, 2385); assert.equal(sueloEn(800, 2380), SUELO.MURO);
});
test('el agua, la roca, la lava, la muralla y el bosque del oeste no se pisan', () => {
  for (const [x, y] of [[2550, 1850], [3150, 1500], [1345, 780], [2050, 1720]]) { no(x, y); assert.ok([SUELO.AGUA, SUELO.HONDA].includes(sueloEn(x, y))); }
  for (const [x, y] of [[1560, 1020], [2350, 1060], [1420, 800], [1600, 40], [1000, 60]]) { no(x, y); assert.equal(sueloEn(x, y), SUELO.ROCA); }
  for (const [x, y] of [[2680, 560], [3150, 200]]) { no(x, y); assert.equal(sueloEn(x, y), SUELO.LAVA); }
  no(40, 1200); assert.equal(sueloEn(40, 1200), SUELO.BOSQUE);
});
test('los puentes, la calzada, la isla, el cruce y el paso del humo se pisan', () => {
  assert.equal(PUENTES.length, 2);
  for (const [ax, ay] of [[1230, 1250], [1640, 1735]]) {
    const b = PUENTES.find((p) => Math.sqrt((p.x - ax) * (p.x - ax) + (p.y - ay) * (p.y - ay)) <= 30);
    assert.ok(b, `puente cerca de ${ax},${ay}`); si(b.x, b.y); assert.equal(sueloEn(b.x, b.y), SUELO.PUENTE);
  }
  si(2532, 1615); assert.equal(sueloEn(2532, 1615), SUELO.CALZADA);
  si(2790, 1760); si(1660, 1350); si(1955, 990);
});
test('los caminos se saben de lejos', () => {
  assert.ok(distCamino(1660, 1350) < 4); assert.ok(distCamino(2000, 2300) > 100);
});
test('la geografía solo usa matemática exacta (igual en el servidor y en el iPhone)', () => {
  const src = readFileSync(new URL('../lib/tierras-geo.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /Math\.(sin|cos|tan|atan2?|hypot|exp|log\w*|pow)\b/);
  assert.doesNotMatch(src, /\*\*/);
});
```

- [ ] **Step 2: Correr la prueba y verla fallar**

Run: `node --test tests/tierras-geo.test.mjs`
Expected: FAIL con `Cannot find module` de `lib/tierras-geo.mjs`.

- [ ] **Step 3: Implementar `lib/tierras-geo.mjs`.** Los datos van copiados de las tablas del spec.

  **Prioridad de capas** (gana la de más abajo):
  1. `TIERRA`;
  2. `PLAYA`: franja de 28 px en tierra junto al mar;
  3. `AGUA` / `HONDA`:
     - río de 40 px (8 px de `AGUA` en cada orilla, `HONDA` al centro);
     - lago con 14 px de `AGUA` desde la orilla y `HONDA` adentro;
     - mar con 16 px de `AGUA`;
  4. `ROCA` (montañas, cono del volcán, crestas de 80 px) y `LAVA` (río de lava de 34 px, poza, mar de lava);
  5. `MURO` (y ≥ 2350, salvo x 1582–1618 con y < 2355) y `BOSQUE` (x < 110 + 40·(2·`ruido(0, y, 180, 11)` − 1));
  6. `CAMINO` (principales de 28 px, sendas de 14 px), solo encima de `TIERRA` o `PLAYA`;
  7. `PUENTE` y `CALZADA`, encima de `AGUA` o `HONDA`.

  **Cómo se rasteriza cada forma:**
  - La isla (elipse del spec) es `TIERRA` dentro del lago.
  - Los polígonos se prueban con el punto desplazado ±18 px por `ruido` de celda 60, para que ninguna orilla sea
    recta.
  - Las líneas se estampan como discos a lo largo de `CURVAS`.
  - Cada celda toma el valor de su centro.

  **Puentes:**
  - Se calculan en el cruce de `CURVAS.rio` con `CURVAS.caminos.bruma` y `.real`.
  - `largo` = 40 + 24 y `ancho` = 30. `(dx, dy)` es la dirección unitaria del camino en el cruce.

  **`distCamino`:** distancia chaflán (dos pasadas) en la grilla de 8 px, contada desde las celdas `CAMINO`, `PUENTE`
  y `CALZADA`.

- [ ] **Step 4: Correr la prueba y verla pasar.** Revisar cada punto que falle contra el boceto antes de tocar datos.

Run: `node --test tests/tierras-geo.test.mjs`
Expected: PASS, 5 de 5.

- [ ] **Step 5: Agregar al copiado y al importmap, y correr todo**

Run: `node scripts/sync-domain.mjs && npm test 2>&1 | tail -5`
Expected:
- `public/jornada/tierras-geo.mjs` existe;
- `# fail 0`;
- `# pass` sube en 5 (hoy son 416).

- [ ] **Step 6: Commit**

```bash
git add lib/tierras-geo.mjs tests/tierras-geo.test.mjs scripts/sync-domain.mjs public/jornada/plaza.html public/jornada/tierras-geo.mjs
git commit -m "Tierras: la geografía nueva como datos (terreno de 8 px, puentes, caminos)"
```

---

### Task 2: Zonas y peligro

**Files:**
- Modify: `lib/tierras-geo.mjs`
- Modify: `tests/tierras-geo.test.mjs`

**Interfaces:**
- **Consumes** (tarea 1): `CURVAS`, `AFUERAS`, `enElipse`, `ruido`, `sueloEn`, `SUELO`, `PUNTOS`.
- **Produces:**
  - `ZONA_IDS = ['afueras', 'pradera', 'cementerio', 'bruma', 'ruinas', 'quemada']`;
  - `SEMILLAS` (tabla del spec);
  - `TIER_BASE = {afueras: 0, pradera: 1, cementerio: 2, bruma: 2, ruinas: 2, quemada: 3}`;
  - `HONDO = {bruma: {x: 430, y: 390, r: 650, tier: 3}, ruinas: {x: 2790, y: 1690, r: 600, tier: 3}, quemada:
    {x: 2750, y: 300, r: 700, tier: 4}}`;
  - `PASO_PUERTA = [[1880, 990], [2030, 990]]`;
  - `biomaCelda(i, j) -> k`, sobre la grilla de 16 px, 200×150;
  - `distBarrera(x, y) -> px`;
  - `biomaEn(x, y) -> {k, tier}`.

- [ ] **Step 1: Escribir las pruebas que fallan** en `tests/tierras-geo.test.mjs`:

```js
import {biomaEn, biomaCelda, ZONA_IDS, PUENTES as PU} from '../lib/tierras-geo.mjs';
test('cada mazmorra queda en su bioma', () => {
  assert.equal(biomaEn(430, 390).k, 'bruma'); assert.equal(biomaEn(2750, 300).k, 'quemada');
  assert.equal(biomaEn(2790, 1690).k, 'ruinas'); assert.equal(biomaEn(360, 2050).k, 'cementerio');
});
test('el cruce y el puente del sur son pradera; el puente de la bruma une pradera y bruma', () => {
  assert.equal(biomaEn(1660, 1350).k, 'pradera');
  const lados = (b) => { const s = b.largo / 2 + 20; return [biomaEn(b.x + b.dx * s, b.y + b.dy * s).k, biomaEn(b.x - b.dx * s, b.y - b.dy * s).k].sort(); };
  const sur = PU.find((b) => b.y > 1500), bru = PU.find((b) => b.y < 1500);
  assert.deepEqual(lados(sur), ['pradera', 'pradera']); assert.deepEqual(lados(bru), ['bruma', 'pradera']);
});
test('las afueras rodean el portón', () => {
  assert.deepEqual(biomaEn(1600, 2250), {k: 'afueras', tier: 0}); assert.equal(biomaEn(1600, 2300).k, 'afueras');
});
test('el peligro sigue las etapas del calabozo', () => {
  const t = (x, y) => biomaEn(x, y).tier;
  assert.equal(t(360, 2050), 2); assert.equal(t(430, 390), 3); assert.equal(t(2790, 1690), 3); assert.equal(t(2750, 300), 4);
  assert.equal(t(1660, 1350), 1); assert.deepEqual(biomaEn(1000, 1100), {k: 'bruma', tier: 2}); assert.deepEqual(biomaEn(2000, 900), {k: 'quemada', tier: 3});
});
test('la tierra quemada queda detrás de la cresta y el río alto separa la bruma', () => {
  for (const [x, y] of [[1800, 450], [2600, 800], [1700, 900]]) assert.equal(biomaEn(x, y).k, 'quemada');
  assert.equal(biomaEn(1700, 1200).k, 'pradera'); assert.equal(biomaEn(1290, 700).k, 'bruma');
});
test('sin islotes de bioma: cada región conectada sobre tierra firme tiene al menos 40 celdas', () => {
  // componentes 4-conexas de la grilla de 16 px, contando solo celdas cuyo centro no es agua, roca, lava, muralla ni bosque
});
```

- [ ] **Step 2: Correr y ver fallar**

Run: `node --test tests/tierras-geo.test.mjs`
Expected: FAIL (`biomaEn` no existe).

- [ ] **Step 3: Implementar las zonas en `lib/tierras-geo.mjs`**

  **Inundación (Dijkstra)** sobre la grilla de 16 px, desde las celdas de `SEMILLAS`:
  - cada paso cuesta `(1 ó 1.4142135623730951) × (0.6 + 0.8·ruido(cx, cy, 160, 21))`;
  - los empates se resuelven por índice de celda;
  - son barreras las celdas a menos de 28 px de `CURVAS.rio`, a menos de 48 px de las crestas y a menos de 8 px de
    `PASO_PUERTA`;
  - al final, cada celda barrera toma el bioma de su primer vecino que no sea barrera, recorriendo en orden fijo hasta
    llenar todas.

  **`distBarrera`:** distancia chaflán en la misma grilla.

  **`biomaEn`:**
  1. Si el punto cae en `enElipse(AFUERAS, x, y)`, devuelve afueras.
  2. Si no, busca la celda en el punto desplazado por `a·(2·ruido(x, y, 96, 5) − 1) + 6·(2·ruido(x, y, 12, 6) − 1)`
     en x, y lo mismo con semillas 7 y 8 en y. La amplitud es `a = 36·min(1, distBarrera / 48)`.
  3. El peligro sale de `TIER_BASE`, o de `HONDO` si el punto real está dentro de su radio.

- [ ] **Step 4: Correr y ver pasar.** Si un bioma sale más chico o más grande que en el boceto, ajustar el peso de
  sus pasos y anotarlo como decisión.

Run: `node --test tests/tierras-geo.test.mjs && npm test 2>&1 | tail -3`
Expected: PASS; `# fail 0`.

- [ ] **Step 5: Commit**

```bash
git add lib/tierras-geo.mjs tests/tierras-geo.test.mjs && node scripts/sync-domain.mjs && git add public/jornada/tierras-geo.mjs
git commit -m "Tierras: zonas que crecen desde sus semillas, con el río y las crestas como borde, y peligro por etapas"
```

---

### Task 3: El mundo cambia de mapa

**Files:**
- Modify: `lib/plaza-tierras.mjs`: se rehacen la parte de arriba y `armar`, que en esta tarea queda mínimo. El tiempo
  del mundo, los recursos y las bestias quedan igual.
- Modify: `lib/plaza-maps.mjs`
- Modify: `lib/plaza-core.mjs`
- Modify: `tests/plaza-tierras.test.mjs`
- Modify: `public/jornada/plaza.html` (importmap: `plaza-tierras.mjs?v=4`, `plaza-maps.mjs?v=c11`,
  `plaza-core.mjs?v=t24`)

**Interfaces:**
- **Consumes** (tareas 1 y 2): todo lo de `lib/tierras-geo.mjs`.
- **Produces** (`plaza-tierras.mjs`):
  - `zonaDe(x, y) -> {k, tier, d}`: `biomaEn` más `d` = distancia al spawn;
  - `zonaSegura(x, y)` = `enElipse(AFUERAS, x, y, 0.9)`;
  - `DUNGEONS = [{zona: 'bruma', maz: 'catedral', x: 430, y: 390}, {zona: 'quemada', maz: 'infierno', x: 2750, y: 300},
    {zona: 'ruinas', maz: 'fortaleza', x: 2790, y: 1690}, {zona: 'cementerio', maz: 'cripta', x: 360, y: 2050}]`.
  - `OBELISCOS`: 6, con `{id, zona, nombre, x, y}` según la tabla del spec. Cada uno queda a 30 px o más de la línea
    central de su camino y a 120 px o menos de él, moviéndolo hasta 40 px si hace falta.
  - `SANTUARIOS = [{id: 0, x: 2520, y: 2050, bend: 'filo'}, {id: 1, x: 1400, y: 1880, bend: 'piel'},
    {id: 2, x: 1060, y: 620, bend: 'prisa'}]`, con la misma regla de distancia a su senda.
  - `CAMINOS`: listas densas de puntos. Primero las cuatro rutas portón → mazmorra, en el orden de `DUNGEONS`, armadas
    con el Camino Real más su rama. Después las sendas.
  - `enCamino(x, y, m = 0)` = `distCamino(x, y) < 16 + m`.
  - `MAPA_TIERRAS`:
    - `sand: []`, `spawn: [1600, 2250]`;
    - `exits: [{...PORTON, to: 'plaza', tx: 150, ty: 36, label: 'La Plaza'}]`;
    - `itemSpots: [[1540, 2235], [1665, 2240], [1600, 2195]]`;
    - `terreno: pisable`.
  - `LUGARES` y `SITIOS`, reexportados desde la geografía.
  - `BRUMA` y `RUINAS` con la misma forma de hoy (arreglos vacíos hasta la tarea 4).
- **Produces** (`plaza-maps.mjs`):
  - `walkable` devuelve `false` si `MAPS[id].terreno && !MAPS[id].terreno(x, y)`, después de revisar los bordes;
  - `export function alcanzable(mapId, x, y) -> boolean`: búsqueda en anchura desde el spawn sobre `grid(mapId)`, en
    caché por mapa. Es verdadero si `walkable(mapId, x, y)` y su celda o una de sus 8 vecinas está en la componente
    del spawn.
  - La salida de La Plaza a las Tierras pasa a `tx: 1600, ty: 2300`.
- **Produces** (`plaza-core.mjs`): `puntoBestia` y `estrellaCae` también exigen `alcanzable('tierras', x, y)`.

- [ ] **Step 1: Escribir las pruebas que fallan** en `tests/plaza-tierras.test.mjs`.

  **Ayudante para los puntos de prueba:**

```js
// el primer punto, en espiral desde (x0, y0) cada 8 px y hasta 400 px, que se pisa, es de esa zona, no es seguro y se alcanza a pie
function punto(zona, x0, y0) { /* … */ }
const PRADERA = () => punto('pradera', 1760, 1420), RUINAS_P = () => punto('ruinas', 2280, 1560);
const QUEMADA = () => { const d = DUNGEONS.find((g) => g.zona === 'quemada'); return punto('quemada', d.x, d.y + 90); };
```

  **Reemplazos en las pruebas que ya existen:**
  - (1200, 800) pasa a `MAPS.tierras.spawn`.
  - (1200, 1300), (1200, 1350), (1500, 1200) y la casa de la correa en (1200, 1000) pasan a `PRADERA()`.
  - `d.y + 90` de las Ruinas pasa a `RUINAS_P()`, y el de la Quemada a `QUEMADA()`.
  - `(sa.x + 200, sa.y + 200)` pasa a `punto(zonaDe(sa.x, sa.y).k, sa.x + 200, sa.y + 150)`.
  - "Se puede caminar a cada mazmorra" pasa a usar `alcanzable` en:
    - `(d.x, d.y + 30)` de cada mazmorra;
    - `(o.x, o.y + 26)` de cada obelisco;
    - `(s.x, s.y + 16)` de cada santuario.

  **Pruebas nuevas:**

```js
test('llegar desde La Plaza deja al lado del portón, a salvo y fuera de la salida', () => {
  const {p} = entrar(); assert.deepEqual([p.x, p.y], [1600, 2300]);
  assert.equal(exitAt('tierras', p.x, p.y, 8), null); assert.ok(zonaSegura(p.x, p.y + 40));
  assert.ok(alcanzable('tierras', PORTON.x + 18, PORTON.y + 8));
});
test('viajar a cada obelisco deja en tierra firme desde la que se vuelve a pie', () => {
  assert.equal(OBELISCOS.length, 6);
  for (const o of OBELISCOS) { assert.ok(walkable('tierras', o.x, o.y + 26), o.nombre); assert.ok(alcanzable('tierras', o.x, o.y + 26), o.nombre); }
});
test('al infierno se llega a pie, pero solo por el Paso del Humo', () => {
  // llega(desde, hasta, tapado): búsqueda en anchura propia en celdas de 8 px con walkable y sin las celdas tapadas
  const inf = DUNGEONS.find((d) => d.zona === 'quemada'), paso = (x, y) => x > 1870 && x < 2040 && y > 930 && y < 1050;
  assert.ok(llega(MAPS.tierras.spawn, [inf.x, inf.y + 30], () => false));
  assert.ok(!llega(MAPS.tierras.spawn, [inf.x, inf.y + 30], paso));
});
test('cada lugar se alcanza a pie y nada cae en agua, roca o lava', () => {
  // mazmorras (y + 30), santuarios (y + 16), fragmentos, recursos, LUGARES sin agua y SITIOS sin agua: alcanzable;
  // la aleta y los LUGARES con agua: !pisable
});
test('las bestias y las estrellas nacen donde se llega caminando', () => {
  // en la PRADERA, con p.prot = Infinity, 300 ticks de 100 ms: toda sombra de 'tierras' está en un lugar alcanzable;
  // y en la prueba de la estrella que ya existe se agrega alcanzable('tierras', e.x, e.y)
});
```

- [ ] **Step 2: Correr y ver fallar**

Run: `node --test tests/plaza-tierras.test.mjs 2>&1 | tail -15`
Expected: FAIL (no existe `alcanzable`; hay 5 obeliscos; la llegada todavía es (1200, 728)).

- [ ] **Step 3: Implementar** `plaza-tierras.mjs` (parte de arriba), `plaza-maps.mjs` y `plaza-core.mjs`, según las
  interfaces.

  **`armar()` mínimo** de esta tarea:
  - **Las Afueras:**
    - `cerca` cada ~22 px sobre la elipse al 0,97, menos donde `distCamino < 22`;
    - 7 `farol` adentro;
    - `letrero` en (1630, 2150);
    - 2 `banca` y 2 macetas;
  - `letrero` en (1700, 1380) y al oeste del puente de la Bruma.
  - **Recursos (~130):**
    - tipo según `REC_ZONA` de su zona;
    - se pisan, `distCamino > 22`, a 70 px o más entre ellos;
    - fuera de cada sitio (radio + 10) y a 60 px o más de cada lugar.
  - **Fragmentos (8):**
    - en su zona de hoy y a 120 px o menos de un lugar con nombre o del final de una senda;
    - `distCamino > 24`, a 200 px o más entre ellos;
    - con su propio azar, como hoy.

- [ ] **Step 4: Correr y ver pasar todo**

Run: `node scripts/sync-domain.mjs && npm test 2>&1 | tail -4`
Expected: `# fail 0`.

- [ ] **Step 5: Commit**

```bash
git add lib/plaza-tierras.mjs lib/plaza-maps.mjs lib/plaza-core.mjs tests/plaza-tierras.test.mjs public/jornada/plaza.html public/jornada/*.mjs
git commit -m "Tierras: el mundo pasa al mapa nuevo (lugares, choques con el terreno, se alcanza a pie)"
```

---

### Task 4: Vegetación, hitos de cada bioma y charcas

**Files:**
- Modify: `lib/plaza-tierras.mjs` (`armar` completo)
- Modify: `lib/tierras-geo.mjs` (`enPoza` exacto y `agregarCharca`)
- Modify: `tests/plaza-tierras.test.mjs`

**Interfaces:**
- **Consumes:** tareas 1 a 3.
- **Produces:**
  - `enPoza(P, x, y, enc = 0) -> boolean`, ahora en la geografía y reexportado:
    - `P = {x, y, rx, ry, c3, s3, c5, s5}`;
    - está adentro si `dx² + dy² < 1 + 0.1·(c3·cos3θ + s3·sin3θ) + 0.06·(c5·cos5θ + s5·sin5θ)`;
    - cos y sin de 3θ y 5θ salen de los polinomios de Chebyshev de `dx/r` y `dy/r`;
    - `(c3, s3)` y `(c5, s5)` son vectores unitarios sacados del azar con semilla de cada charca y normalizados con
      `Math.sqrt`.
  - `agregarCharca(P)`: marca `HONDA` las celdas de `TERRENO` con `enPoza(P, cx, cy, 6)`. Así la orilla sigue
    caminable. Solo se llama al cargar `plaza-tierras.mjs`.
  - Las pozas de `BRUMA.charcas` y `RUINAS.pozas` llevan esos campos. Ya no hay objetos `'agua'`.

- [ ] **Step 1: Escribir las pruebas que fallan** en `tests/plaza-tierras.test.mjs`:

```js
test('nada que choque queda en agua, roca o lava (salvo la torre hundida)', () => {
  for (const [k, x, y] of MAPS.tierras.objects) { const s = SPRITES[k]; if (s?.[2] && s?.[3]) assert.ok(pisable(x, y) || k === 'torre', `${k} ${x},${y}`); }
});
test('los sitios reservados y los caminos quedan despejados', () => {
  // ningún objeto con choque a menos de r de cada sitio con r > 0;
  // ninguno con distCamino < 14, salvo 'columna' sobre SUELO.CALZADA
});
test('el borde oeste es bosque variado, no una fila del mismo árbol', () => {
  // árboles con x < 200: 4 especies o más, y ninguna pasa del 40 %
});
test('la bruma es bosque y la pradera es abierta', () => {
  // árboles por cada 100 000 px² de tierra firme: los de bruma son 3 veces o más los de pradera
});
test('las charcas y pozas no se pisan por dentro pero sí por la orilla', () => {
  for (const P of [...BRUMA.charcas, ...RUINAS.pozas]) { assert.ok(!pisable(P.x, P.y)); assert.ok(pisable(P.x + P.rx + 8, P.y) || !pisable(P.x + P.rx + 16, P.y)); }
  assert.ok(BRUMA.charcas.length >= 6 && RUINAS.pozas.length >= 2);
});
test('se cruza cada puente caminando con el dedo', () => {
  for (const b of PUENTES) { const s = b.largo / 2 + 24; assert.ok(findPath('tierras', b.x - b.dx * s, b.y - b.dy * s, b.x + b.dx * s, b.y + b.dy * s)); }
});
test('en las Afueras se camina con el dedo', () => {
  const o = OBELISCOS[0]; assert.ok(findPath('tierras', 1600, 2300, o.x, o.y + 26));
});
test('el armado solo usa matemática exacta', () => { /* la misma revisión del código fuente, sobre lib/plaza-tierras.mjs */ });
test('cargar las Tierras no tarda', () => {
  // proceso hijo: node -e que importa lib/plaza-tierras.mjs e imprime el tiempo; debe ser < 600 ms
  // (es la red de seguridad: la meta real de 200 ms se mide a mano y se anota)
});
```

- [ ] **Step 2: Correr y ver fallar**

Run: `node --test tests/plaza-tierras.test.mjs 2>&1 | tail -15`
Expected: FAIL (no hay charcas, árboles ni la revisión exacta de `plaza-tierras.mjs`).

- [ ] **Step 3: Implementar `armar()` completo**, con una grilla de ocupación de baldes de 64 px que reemplaza los
  `objects.some`.

  **Vegetación:**
  - candidatos cada 32 px con desplazamiento del azar con semilla;
  - se salta si no se pisa, si `distCamino < 20` (árboles) o `< 8` (adornos blandos), si cae dentro de un sitio, de
    las Afueras o del margen de un lugar.

  | Bioma | Árboles y adornos |
  |---|---|
  | Pradera | 4 % de árboles, 35 % donde `ruido(x, y, 220, 31) > 0.72` (bosquecitos); flores donde `ruido(x, y, 90, 33) > 0.6` |
  | Bruma | 40 % |
  | Cementerio | 6 % de árboles rosados |
  | Quemada | 5 % de árboles secos, más rocas |

  **Borde oeste:** muestreo con distancia mínima de 18 px hasta 50 px más adentro del límite del bosque, mezclando
  especies.

  **Rocas** al pie de las montañas y en la costa, pocas.

  **Hitos de cada bioma** en las anclas del spec, reaprovechando la lógica de hoy:
  - **Bruma:**
    - la puerta con 2 linternas al oeste del puente;
    - la capilla con su charca;
    - la laguna de las linternas con 6 linternas;
    - el anillo de hongos;
    - hasta 14 charcas a 320 px o menos de (650, 1080);
    - claros y bosquecitos;
    - linternas en el último tramo a la Catedral.
  - **Ruinas:**
    - el arco donde el Camino del Lago entra a las Ruinas;
    - cascotes en el borde con la Pradera, con un hueco a 120 px o menos y en cada camino;
    - el patio de columnas con su poza, la casa caída y el foso;
    - `torre` en (2540, 1515);
    - columnas sobre los bordes de la calzada cada ~70 px y en la entrada de la Fortaleza;
    - bosquecitos de otoño.
  - **Cementerio:**
    - candelabros en `CAMINOS[3]`;
    - faroles cada ~160 px en el camino;
    - 18 grupos de tumbas;
    - sarcófagos y urnas;
    - rejas (`cerca`) con huecos hacia la Pradera.
  - **Quemada:**
    - braseros a ±30 px cada 120 px de `CAMINOS[1]`;
    - 2 `pilarFuego` en la entrada;
    - pilares y braseros sueltos.

  Al final, `agregarCharca` para cada charca y cada poza.

- [ ] **Step 4: Correr y ver pasar; medir.** Anotar el tiempo de carga y el de `walkable` en el registro.

Run: `node scripts/sync-domain.mjs && npm test 2>&1 | tail -4 && node /tmp/claude-0/-home-user-Ii/e97c0329-51eb-569b-b100-87a4866b87e0/scratchpad/medir.mjs`
Expected:
- `# fail 0`;
- `tierras import` 200 ms o menos;
- `200k walkable` 100 ms o menos.

- [ ] **Step 5: Commit**

```bash
git add lib/plaza-tierras.mjs lib/tierras-geo.mjs tests/plaza-tierras.test.mjs public/jornada/*.mjs
git commit -m "Tierras: bosques con claros, hitos de cada bioma, charcas en el terreno y borde oeste de bosque"
```

---

### Task 5: El suelo nuevo

**Files:**
- Modify: `scripts/tierras-suelo.mjs` (se rehace)
- Modify: `scripts/plaza-assets.mjs` (saltarse los mapas con `mundo`)
- Create: `tests/tierras-suelo.test.mjs`
- Output: `public/jornada/plaza/suelo-tierras.png` (3200×2400), `public/jornada/plaza/mapa-tierras.png` (400×300)

**Interfaces:**
- **Consumes:**
  - de la geografía: `rasterizarTerreno(1)`, `CURVAS`, `PUENTES`, `CALZADA`, `biomaEn`, `distBarrera`, `AFUERAS`,
    `enElipse`, `SUELO`, `ruido`;
  - de `plaza-tierras.mjs`: `MAPA_TIERRAS.objects`, `BRUMA`, `RUINAS`, `ZONAS`, `enPoza`.
- **Produces:** los dos PNG.

- [ ] **Step 1: Escribir la prueba que falla** en `tests/tierras-suelo.test.mjs`:

```js
import test from 'node:test'; import assert from 'node:assert/strict'; import {readFileSync, statSync} from 'node:fs';
const med = (f) => { const b = readFileSync(new URL('../public/jornada/plaza/' + f, import.meta.url)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
test('el suelo de las Tierras mide lo que mide el mundo y no pesa de más', () => {
  assert.deepEqual(med('suelo-tierras.png'), [3200, 2400]); assert.deepEqual(med('mapa-tierras.png'), [400, 300]);
  assert.ok(statSync(new URL('../public/jornada/plaza/suelo-tierras.png', import.meta.url)).size <= 3.5 * 1024 * 1024);
});
```

- [ ] **Step 2: Correr y ver fallar**

Run: `node --test tests/tierras-suelo.test.mjs`
Expected: FAIL: `[2400, 1600]` en vez de `[3200, 2400]`.

- [ ] **Step 3: Rehacer `scripts/tierras-suelo.mjs`**, en el orden de capas de la sección "El suelo" del spec:
  1. **Base por bioma**, con el mismo desplazamiento que `biomaEn` y la mezcla de color en 64 px, que se apaga cerca
     de las barreras.
  2. **Adornos de bioma por pixel** (los de hoy). La lava sube cerca del volcán.
  3. **Las Afueras.**
  4. **Agua:**
     - profundidad con una transformada de distancia de dos pasadas, en 3 o 4 tonos;
     - orilla, barro o arena, y espuma;
     - juncos y nenúfares;
     - olas y playa.
  5. **Roca:** arriba con luz desde arriba a la izquierda, cara de 32 a 40 px con vetas, sombra punteada y la cascada
     en (1370, 60–110).
  6. **Lava:** con colores de `infierno.png`, y roca negra donde toca el mar.
  7. **Muralla:** con colores de `calabozo/set.png`, musgo en el Cementerio y la abertura del portón.
  8. **Caminos:** de un material por bioma, con orilla irregular. Las sendas son más angostas.
  9. **Puentes y calzada.**
  10. **Adornos blandos del atlas,** huesos y cascotes, como hoy.
  11. **Guardar:**
      - `mapa-tierras.png` = promedio por bloques de 8×8;
      - si el PNG pasa de 3,5 MB, probar `palette: true` de sharp y revisar que no se note.

  En `scripts/plaza-assets.mjs`, el bucle de suelos se salta los mapas con `m.mundo`.

- [ ] **Step 4: Correr el script, la prueba y mirar**

Run: `time node scripts/tierras-suelo.mjs && node --test tests/tierras-suelo.test.mjs`
Expected: termina en menos de 2 min y la prueba pasa (PASS).

**Revisión con el ojo:**
- Un script en el scratchpad recorta a 3×, con vecino más cercano, 10 lugares:
  - las Afueras;
  - el borde Pradera–Cementerio;
  - el puente de la Bruma;
  - el Cruce;
  - el Paso del Humo;
  - la calzada;
  - el volcán;
  - el borde oeste;
  - la cascada;
  - la costa.
- Mirar cada recorte y `mapa-tierras.png` al lado del boceto.
- Corregir hasta que no haya escalones, filas iguales ni orillas rectas.

- [ ] **Step 5: Commit**

```bash
git add scripts/tierras-suelo.mjs scripts/plaza-assets.mjs tests/tierras-suelo.test.mjs public/jornada/plaza/suelo-tierras.png public/jornada/plaza/mapa-tierras.png
git commit -m "Tierras: el suelo nuevo (biomas que se funden, agua, acantilados, lava, muralla, puentes)"
```

---

### Task 6: Ajustes en el teléfono

**Files:**
- Modify: `public/jornada/plaza.js`
- Modify: `public/jornada/plaza-tierras.js`
- Modify: `public/jornada/plaza.html`

**Interfaces:**
- **Consumes:** la geografía (`sueloEn`, `SUELO`) y `plaza-tierras.mjs`.
- **Produces** (`plaza-tierras.js`): `nieblaOeste(ctx, vista, t)`, `humoPaso(ctx, vista, t)` y
  `destellosAgua(ctx, vista, t)`. `lucesTierras` suma el brillo de la lava.

- [ ] **Step 1: Carga del suelo en `plaza.js`, sin tocar `plaza-gfx.js`.**
  - En la línea de `await loadArt(Object.keys(MAPS))`, se cargan solo los mapas sin `mundo`.
  - El de las Tierras se carga aparte, sin esperar: `new Image()` con `./plaza/suelo-tierras.png?v=7`, que al cargar
    queda en `G.ground.tierras`.
  - El dibujo ya revisa `G.ground[S.map]` antes de usarlo.
- [ ] **Step 2: Minimapa actual.** En `minimapa()`, al armar la imagen de 4 px, los tipos de terreno pisan el color
  de zona:

  | Terreno | Color |
  |---|---|
  | agua | `#3d7fb0` |
  | honda | `#2c5f8c` |
  | roca | `#6b625a` |
  | lava | `#e0602a` |

  Los caminos se siguen trazando desde `CAMINOS`.
- [ ] **Step 3: Efectos chicos.** Cada uno se dibuja solo si su lugar está en la vista y se llama desde
  `aireTierras` o `lucesTierras`.
  - **`nieblaOeste`:** franjas de 8 px con alfa `0.5·(1 − x/260)`, que se desplazan con `t/4000`. Solo si
    `vista[0] < 280`.
  - **`humoPaso`:** 6 bocanadas que suben desde (1955, 990 ± 30) en ciclos de 4 s, gris `#9a9490`, alfa hasta 0,35.
  - **`destellosAgua`:** en las celdas de agua de la vista, `hash(i, j, floor(t/700)) < 0.03` dibuja 1 o 2 px de
    `#d8f0f0`.
  - **Lava de noche:** celdas de lava cada 24 px de la vista, con `glow(x, y, 28, '255,120,40', 0.35·noche)`.
- [ ] **Step 4: Revisar** `drawPorton` en la muralla sur, la procesión de ánimas (`CAMINOS[0..3]`) y las luces
  nuevas. Subir las versiones: `plaza-tierras.js?v=36` en `plaza.js` y `plaza.js?v=214` en `plaza.html`.
- [ ] **Step 5: Probar en el navegador**

Run: `cd public && python3 -m http.server 8765` (en el fondo). Luego, el script de fotos del scratchpad (`tz.cjs`) con
los puntos nuevos: llegada, borde, puente, Cruce, Paso, calzada, volcán, oeste, cascada, costa y minimapa.
Expected: 0 errores de consola y las fotos muestran cada lugar. Mirarlas todas.

- [ ] **Step 6: Commit**

```bash
git add public/jornada/plaza.js public/jornada/plaza-tierras.js public/jornada/plaza.html
git commit -m "Tierras: suelo que no hace esperar, minimapa con agua y roca, niebla, humo, destellos y lava de noche"
```

---

### Task 7: Revisión, fotos y publicación

- [ ] **Step 1: Correr todas las pruebas**

Run: `npm test 2>&1 | tail -4`
Expected: `# fail 0`.

- [ ] **Step 2: Revisión final** de toda la rama contra el spec, con `code-reviewer.md`, como auto-revisión porque
  no hay subagentes. Arreglar lo importante con una prueba que falle primero.
- [ ] **Step 3: Subir la rama:** fetch, merge, push.
- [ ] **Step 4: Mandar las fotos** al usuario: `mapa-tierras.png` junto al boceto y 6 a 8 fotos del juego.
- [ ] **Step 5: Publicar** con el comando de deploy de siempre (wrangler, con la salida a `$S/deploy.log`).

Run:

```bash
curl -s https://app.mijornada.workers.dev/jornada/plaza.html | grep -o 'plaza.js?v=[0-9]*'
```

```bash
curl -s -o /dev/null -w '%{http_code}\n' https://app.mijornada.workers.dev/jornada/tierras-geo.mjs
```

Expected:
- `plaza.js?v=214`;
- `200`.
