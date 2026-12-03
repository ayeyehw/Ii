# Objetos de La Plaza, fase 1: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Que el inventario-cuaderno funcione de verdad. Catálogo de objetos, objetos como piezas individuales guardadas en el servidor, equipar y quitar, estadísticas que importan en el combate de la plaza, y migración de las mochilas actuales sin perder nada.

**Architecture:**
- Las reglas de objetos viven en dos módulos puros nuevos, que el servidor, la demo y las pruebas usan igual:
  - `lib/plaza-catalog.mjs`: datos.
  - `lib/plaza-items.mjs`: lógica.
- `plaza-core.mjs` deja de usar `f.inv` (lista de nombres) y pasa a un libro de objetos en memoria, `room.ledger`. Marca qué cambió en cada mensaje.
- El Durable Object (`plaza-room.mjs`) guarda esos cambios en su base SQLite (`ctx.storage.sql`) en el mismo bloque síncrono que el perfil. Así una acción guarda todo o nada.
- El cliente recibe la mochila real en el mensaje `me`, y el cuaderno (`plaza-inv.js`) la muestra.

**Tech Stack:**
- Cloudflare Workers y Durable Objects con SQLite.
- JS en módulos ES.
- Pruebas: `node --test`, con `node:sqlite` para imitar `ctx.storage.sql`.
- Canvas 2D en el cliente.

**Spec:** `docs/superpowers/specs/2026-12-03-objetos-design.md`. Este plan cubre los pasos 1 a 3 del orden acordado, más las fuentes mínimas para que haya objetos que conseguir. Vendedor, intercambio, subasta y cofres van en planes siguientes.

## Global Constraints

- Calidades 0 a 5: Pobre, Común, Poco común, Raro, Épico, Legendario.
- Colores sobre papel: `['#7d7468','#3b2a2a','#2f7d2b','#245f9e','#7a3aa8','#b9561a']`.
- Estadísticas: `fue` Fuerza, `agi` Agilidad, `int` Intelecto, `agu` Aguante, `cri` Crítico, `vel` Velocidad.
- Ligado: `'libre' | 'al_recoger' | 'al_equipar'`. Un ligado no se tira al suelo ni se regala.
- Únicos: `unico: true`. El servidor nunca crea un segundo ejemplar.
- La espada de la piedra es un único. Si te noquean, vuelve a la piedra y queda en su historial.
- La fuente de los deseos sigue siendo solo de personajes.
- Nada se duplica ni se pierde. Cada mensaje del cliente se aplica entero o no se aplica.
- Historial y "encontrado por": solo el nombre de pila (`firstName`), nunca el correo.
- El modo demo (`?demo`) sigue funcionando sin servidor.
- Interfaz: el cuaderno en pixel art que ya existe (`public/jornada/plaza-inv.js`). Nada de cajas CSS nuevas.
- Mensajes de commit en español, con las líneas de cierre que pida la sesión. No se nombra ningún modelo.

## Review Focus

1. **Mochila llena:** al recoger, quitarte equipo o recibir una rosa con la mochila llena, no se pierde nada; se rechaza y avisa con `{t:'full'}`. Va en la Task 2.
2. **Mensajes falsos del cliente:** equipar un `uid` ajeno, un anillo en la cabeza, un consumible o un objeto que no existe no cambia nada. Va en la Task 2.
3. **Un solo ejemplar de cada único:** sacar la espada cuando ya existe su ejemplar, o tirar un único dos veces, nunca crea un segundo. Va en las Tasks 1 y 2.
4. **Reconectar y migrar:** al reconectar o después de hibernar, vuelven los mismos objetos y lo equipado sigue equipado. La migración de la mochila vieja corre una sola vez. Va en la Task 3.
5. **Carrera por un objeto del suelo:** si dos personas toman el mismo objeto soltado, solo una lo obtiene, y el ejemplar conserva su número e historial. Va en la Task 2.

---

### Task 1: Catálogo y reglas puras de objetos

**Files:**
- Create: `lib/plaza-catalog.mjs`, `lib/plaza-items.mjs`
- Modify: `scripts/sync-domain.mjs`: copiar ambos a `public/jornada/`, igual que `plaza-core.mjs`.
- Test: `tests/plaza-items.test.mjs`

**Interfaces:**
- Produces, en `plaza-catalog.mjs`:
  - `TEMPLATES: Record<string, Tpl>`, donde `Tpl = {id, name, cat, sub, slot?, q, stack, liga, precio, ilvl?, st?: Record<stat,[min,max]>, set?, unico?, icon?, atlas?, txt?, uso?, dmg?}`.
    - `cat` es una de `'equipo'|'herramienta'|'consumible'|'material'|'semilla'|'hogar'|'apariencia'|'mascota'|'receta'|'gema'|'llave'|'coleccionable'|'basura'`.
    - `slot` es una de `'cabeza'|'collar'|'hombros'|'capa'|'pecho'|'manos'|'piernas'|'pies'|'anillo'|'arma'|'secundaria'|'abalorio'`.
    - `stack` es el máximo por casilla: 1 para el equipo, 99 para materiales y consumibles.
  - `SETS: Record<string,{name, bonus: Record<2|4, Record<stat,number>>}>`.
  - `SUFFIXES: Array<{name, st: [stat, stat]}>`. Por ejemplo "del Oso" = fue+agu y "del Halcón" = agi+cri; son 6 en total.
  - `LEGACY: Record<string,string>`: nombre viejo del suelo o la mochila a plantilla. Las plantillas de los objetos de hoy conservan el mismo id (`bomba`, `fuego`, `corazon`, `estrella`, `hongo`, `rosa`, `diamante`, `huevo`) y `espada` pasa a `espada_piedra`.
  - `SPAWN_POOL: string[]`: lo que aparece suelto en el mapa. Solo plantillas `q <= 1`, materiales o basura, más los consumibles de hoy.
  - `PRIZE_POOL: string[]`: premios de eventos, solo `q >= 2`.
- Produces, en `plaza-items.mjs`:
  - `BAG_SIZE = 30`.
  - `rollItem(tplId, {now, por, rng = Math.random, serials}) -> Item | null`:
    - `Item = {uid, tpl, q, st, suf?, n, serie?, por, creado, hist: string[], liga_a: owner|null, lugar: 'mochila'|'equipo:<casilla>'}`.
    - `serials` es un `Map<tpl, number>` que la función incrementa.
    - Devuelve `null` si la plantilla es `unico` y ya existe un ejemplar.
    - Los apilables no llevan serie.
  - `bagOf(room, owner) -> Map<uid, Item>`: lo crea vacío si falta.
  - `addItem(room, owner, item) -> boolean`: junta pilas de la misma plantilla hasta `stack`. Devuelve `false`, sin cambios, si no cabe.
  - `takeOne(room, owner, uid) -> Item | null`: saca 1 de una pila, o el objeto entero.
  - `equip(room, owner, uid, slotKey) -> boolean` y `unequip(room, owner, uid) -> boolean`.
    - `slotKey` es una de `'anillo1'|'anillo2'` o la `slot` de la plantilla.
    - Al equipar, lo que ya estaba en la casilla vuelve a la mochila.
    - Si la plantilla es `al_equipar`, al equiparlo queda `liga_a = owner`.
  - `statsOf(room, owner) -> {fue, agi, int, agu, cri, vel}`: suma lo equipado más las bonificaciones de conjunto activas.
  - `combatOf(stats) -> {maxHp, dmgBonus, crit, speed}`. Los valores están en el paso 3.
  - `migrateLegacy(room, owner, kinds: string[], {now, por}) -> void`: convierte la mochila vieja en objetos.
  - `pubItem(item) -> object`: lo que se manda al cliente.
- Cada función que cambia algo agrega el `uid` a `room.dirty: Set` o a `room.gone: Set`. La Task 3 los guarda.

- [ ] **Step 1: Write the failing tests**, en `tests/plaza-items.test.mjs`. Cada prueba usa `createRoom()` de `plaza-core.mjs` y un `rng` fijo.
  - `catálogo: cada plantilla tiene categoría válida, equipo con slot, icono existente`: todo `icon` está en `public/jornada/plaza/objetos.json` o `atlas` está en `atlas.json`, y `SPAWN_POOL` y `PRIZE_POOL` solo nombran plantillas que existen.
  - `rollItem: estadísticas dentro del rango, serie por plantilla`: dos tiradas de la misma plantilla de equipo dan `serie` 1 y 2, y cada estadística queda dentro de `[min, max]` de la plantilla.
  - `rollItem: único solo una vez`: la segunda tirada de una plantilla `unico` es `null`.
  - `addItem: apila hasta 99 y respeta BAG_SIZE=30`: 30 equipos llenan la mochila, el 31 devuelve `false` y el tamaño sigue en 30.
  - `equip: anillo en anillo1/anillo2, rechaza casilla equivocada y consumibles`.
  - `equip al_equipar liga al dueño`.
  - `statsOf suma equipo y bonificación de conjunto (2)`.
  - `combatOf`: `combatOf({agu:12, fue:12, cri:30, agi:40, int:0, vel:0})` da `{maxHp:7, dmgBonus:1, crit:0.25, speed:1.15}`.
  - `migrateLegacy`: `['bomba','bomba','rosa','espada']` da 2 bombas apiladas, 1 rosa y 1 `espada_piedra` con serie 1. Si ya existe el ejemplar de la espada, no se crea otro.

- [ ] **Step 2: Run to verify they fail**

Run: `node --test tests/plaza-items.test.mjs`
Expected: FAIL (no existe el módulo).

- [ ] **Step 3: Write `lib/plaza-catalog.mjs`**
  - Al menos 36 plantillas, usando los 25 íconos de `objetos.json` y los de `atlas.json` (`item_*`).
  - Cubrir las 12 casillas de equipo y las calidades 0 a 4.
  - Incluir 3 conjuntos, un único `ojo_mago` (abalorio, el premio de la lluvia de bombas) y el único `espada_piedra` (arma, `atlas: 'item_espada'`).
  - Una misma ilustración puede servir a varias plantillas con otro nombre y calidad, por ejemplo "Yelmo de hierro" q1 y "Yelmo del Guardián" q3.
  - Nombres y textos de ambientación en español.

- [ ] **Step 4: Write `lib/plaza-items.mjs`**
  - Las estadísticas se tiran dentro de `[min, max]` y se escalan por calidad: `×(0.8 + 0.1·q)`, redondeado, mínimo 1.
  - El equipo de calidad 2 o más tiene un 40 % de recibir un sufijo, que suma `+1 + q` a sus dos estadísticas.
  - `uid` son 12 caracteres hexadecimales al azar.
  - `combatOf`:
    - `maxHp = 5 + min(3, floor(agu/6))`
    - `dmgBonus = min(1, floor(fue/12))`
    - `crit = min(0.25, cri*0.01)`
    - `speed = 1 + min(0.15, agi*0.005)`
  - Agregar las dos copias a `scripts/sync-domain.mjs`.

- [ ] **Step 5: Run to verify they pass**

Run: `node --test tests/plaza-items.test.mjs`
Expected: PASS.

- [ ] **Step 6: Commit**: `git add lib/plaza-catalog.mjs lib/plaza-items.mjs scripts/sync-domain.mjs tests/plaza-items.test.mjs && git commit -m "Plaza: catálogo y reglas de objetos"`

### Task 2: El núcleo de la plaza usa objetos de verdad

**Files:**
- Modify: `lib/plaza-core.mjs`:
  - `cleanProfile`: `inv` se conserva solo como `legacy`.
  - `meMsg`, y los casos `take`, `drop`, `throw`, `use`, `pull`, `hit`, la rosa, el secreto del diamante, `damage` (KO y espada) y `regen`.
  - Premios: `evStep` (lluvia), `raceStep` y `eggStep`.
  - Nuevos casos `equip` y `unequip`.
- Modify: `lib/plaza-maps.mjs`: `ITEM_KINDS` pasa a derivarse de `TEMPLATES`, o se elimina donde ya no se use.
- Test: `tests/plaza-core.test.mjs`: adaptar las pruebas de mochila de `slot` a `uid` y agregar las nuevas.

**Interfaces:**
- Consumes: todo lo de la Task 1.
- Produces:
  - Protocolo del cliente al servidor:
    - `{t:'take', id}`, igual que hoy.
    - `{t:'drop', uid}`, `{t:'throw', uid, x, y}`, `{t:'use', uid}`.
    - `{t:'equip', uid, slot}` y `{t:'unequip', uid}`.
  - El mensaje `me` agrega:
    - `bag: pubItem[]`, todo lo del dueño: mochila y equipado.
    - `stats`: el resultado de `statsOf`.
    - `combat`: el resultado de `combatOf`.
    - Quita `inv`.
  - Ítem del suelo: `{id, map, k: tplId, x, y, inst?: Item}`. `inst` existe cuando alguien soltó un ejemplar con número.
  - `room.ledger: Map<owner, Map<uid, Item>>`, `room.serials: Map<tpl, number>`, `room.dirty: Set<uid>`, `room.gone: Set<uid>`.
  - `exportWorld` e `importWorld` incluyen `serials` y la `inst` de los ítems del suelo.
  - `damage` usa `combatOf` del atacante y de la víctima: `maxHp` de la víctima, `dmgBonus` y `crit` (golpe doble) del atacante.
  - `pub(p)` agrega `maxHp`.

- [ ] **Step 1: Write the failing tests**, en `tests/plaza-core.test.mjs`:
  - `recoger: el suelo da objetos del catálogo y moneda suma 5`.
  - `mochila llena: take, unequip y regalo de rosa se rechazan con {t:'full'} y nada se pierde`.
  - `equip con uid ajeno, casilla equivocada o consumible no cambia nada`.
  - `soltar un ejemplar: otro lo recoge con la misma serie e historial; dos take del mismo id → solo uno lo obtiene`.
  - `ligado no se puede soltar`.
  - `espada: sacarla crea el único espada_piedra; KO la devuelve a la piedra (gone + hist 'volvió a la piedra'); sacarla de nuevo reutiliza el mismo ejemplar, nunca crea otro`.
  - `combate: Aguante 12 da maxHp 7 en pub; Fuerza 12 suma 1 de daño al golpe`.
  - `premios: ganar la lluvia de bombas da ojo_mago la primera vez y después un objeto de PRIZE_POOL`.
  - Las pruebas viejas de `inv` y `slot` se reescriben con `uid`.

- [ ] **Step 2: Run to verify they fail**

Run: `npm test`
Expected: FAIL en las pruebas nuevas.

- [ ] **Step 3: Implement**
  - Reemplazar cada uso de `inv`/`MAX_INV` por las funciones de la Task 1.
  - La barra rápida del cliente sale de la mochila, ya no del orden de `inv`.
  - El daño de la espada se mantiene en 2, más `dmgBonus`.
  - Premios: el ganador de la lluvia recibe un objeto (el `ojo_mago` si no existe todavía). El primero de los huevos y quien acierta la carrera reciben un objeto de `PRIZE_POOL` además de las monedas.
  - Si la mochila está llena, el premio se pierde y se avisa con `{t:'full'}`.

- [ ] **Step 4: Run to verify they pass**

Run: `npm test`
Expected: todas PASS.

- [ ] **Step 5: Commit**: `git commit -am "Plaza: el núcleo usa objetos con número, equipo y estadísticas"`

### Task 3: Guardar los objetos en la base del Durable Object

**Files:**
- Modify: `lib/plaza-room.mjs`
- Test: `tests/plaza-room.test.mjs`, con un `fakeSql()` sobre `node:sqlite` `DatabaseSync(':memory:')` que imite `ctx.storage.sql.exec(q, ...binds)`; este devuelve `{toArray(), one()}`.

**Interfaces:**
- Consumes: `room.ledger`, `room.dirty`, `room.gone`, `room.serials`, `migrateLegacy`, `importWorld`/`exportWorld`.
- Produces el esquema, que se crea en el constructor si no existe:
  - `items(uid TEXT PRIMARY KEY, owner TEXT, data TEXT)`. `data` es el JSON del `Item`, con su historial dentro.
  - `serials(tpl TEXT PRIMARY KEY, n INTEGER)`.

- [ ] **Step 1: Write the failing tests**
  - `objetos: se guardan y vuelven al reconectar, con lo equipado equipado`.
  - `hibernación: una sala nueva sobre la misma base devuelve los mismos objetos y series`.
  - `migración: perfil viejo con inv ['bomba','rosa'] → objetos; reconectar no los duplica`.
  - `sin sql (ctx.storage null) la sala sigue funcionando en memoria`.

- [ ] **Step 2: Run to verify they fail**

Run: `node --test tests/plaza-room.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Implement**
  - En `accept`, antes de `join`, cargar los objetos del dueño: `SELECT data FROM items WHERE owner=?`.
  - Si el perfil trae `legacy`/`inv`, llamar `migrateLegacy` una sola vez y marcar `f.migrated = 1`.
  - En `persist`, dentro de un mismo bloque síncrono (sin `await` entre medio, para que Cloudflare lo confirme junto):
    - `INSERT OR REPLACE` de cada `uid` en `room.dirty`.
    - `DELETE` de cada `uid` en `room.gone`.
    - `INSERT OR REPLACE` de `serials`.
    - `put` del perfil.
    - Vaciar los dos conjuntos.
  - Los ejemplares soltados en el suelo viven dentro de `world`.

- [ ] **Step 4: Run to verify they pass**

Run: `npm test`
Expected: todas PASS.

- [ ] **Step 5: Commit**: `git commit -am "Plaza: los objetos se guardan en la base del servidor"`

### Task 4: El cuaderno y la barra rápida con la mochila real

**Files:**
- Modify: `public/jornada/plaza.js`:
  - `onMsg 'me'`: guarda `S.bag`, `S.stats` y `S.combat`.
  - `renderInv`: la barra rápida muestra los consumibles y lanzables de la mochila, hasta 6, más la espada si la tienes.
  - Acciones con `uid`.
  - Los corazones usan `maxHp`.
  - La velocidad usa `combat.speed`.
  - `demoNet`: la demo arranca con algunos objetos tirados del catálogo.
  - El botón de la mochila queda visible para todos.
- Modify: `public/jornada/plaza-inv.js`:
  - Quitar los datos de ejemplo.
  - Leer `__pz.S.bag` y las plantillas de `plaza-catalog.mjs`.
  - Equipar y Quitar envían `{t:'equip'}`/`{t:'unequip'}`.
  - Usar envía `{t:'use'}`.
  - Vender y Ofrecer no se muestran todavía.
  - Redibujar cuando llega `me`.
- Modify: `public/jornada/plaza.html`: subir las versiones `?v=` de `plaza.js` y `plaza-inv.js`.

**Interfaces:**
- Consumes: el protocolo y el `me` de la Task 2, más `TEMPLATES`, `SETS` y `combatOf`.
- Produces: `window.__pz` (solo en demo) expone también `S.bag`, para las pruebas con Playwright.

- [ ] **Step 1: Implement**, con los cambios de la lista de archivos.
- [ ] **Step 2: Build and check in the browser.**
  - Run: `npm run build`, después `pkill -f "vite preview"; (npx vite preview --port 4173 >/dev/null 2>&1 &)`, y un script de Playwright en modo iPhone 13 horizontal que:
    1. abra `?demo`;
    2. recoja un objeto del suelo;
    3. abra el cuaderno y equipe una pieza;
    4. confirme que `S.stats` cambia y que los corazones muestran `maxHp`;
    5. lance una bomba desde la barra rápida.
  - Expected: sin errores de consola; capturas del cuaderno con objetos reales.
- [ ] **Step 3: Run all tests**

Run: `npm test`
Expected: todas PASS.

- [ ] **Step 4: Deploy and verify**

Run: `CLOUDFLARE_API_TOKEN=proxy-injected CLOUDFLARE_ACCOUNT_ID=a823fe9293d0b51809fd7ef4cf363965 npm run deploy`, y después `curl` de `plaza.js`, `plaza-inv.js`, `plaza-catalog.mjs` y `plaza-items.mjs`.
Expected: 200.

- [ ] **Step 5: Commit and push**: `git commit -am "Plaza: inventario funcional con la mochila real" && git push -u origin claude/elegant-rubin-end63x`
