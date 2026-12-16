# La Guarida larga, paso 1 (motor y tramo 1) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build step 1 of the long Guarida: pieces of different sizes with the usual zoom, sleeping packs, fogatas, caídas, and tramo 1 complete (Pasillo de los faroles → Sala de pelea → la Flor, with hielo que frena, suelo que se rompe and a hidden room behind a cracked wall). It is reached from the Guarida arch with `?prueba`.

**Architecture:** This is approach B from the spec, so everything stays inside today's calabozo. The server still treats the Guarida as the 4 pisos of etapa `guarida`. Piso 21 (tramo 1) now comes from a new shared module, `lib/plaza-guarida.mjs`: a fixed chain of hand-made pieces, each with its own size (`w`, `h`). The client used to keep fixed room constants; now it takes them from `geoSala(sala)` each time it enters a piece. The zoom is still computed from the classic 384×224. The Guarida run has its own save slot on the server (`calGu`), which resumes at the last fogata and counts caídas. Pisos 22–24 keep today's generated rooms until steps 2–4.

**Tech Stack:** Plain ES modules shared by server and browser (`lib/*.mjs`, copied to `public/jornada/` by `scripts/sync-domain.mjs`), canvas 2D client (`public/jornada/calabozo.js`), `node --test` (`npm test` in `mi-jornada`), Playwright with the preinstalled Chromium.

**Spec:** `docs/superpowers/specs/2026-12-16-guarida-larga-design.md` (this plan covers «Orden de construcción», step 1. Steps 2–6 get their own plans after the user sees step 1.)

## Global Constraints
- Everything the player sees is in Spanish. No help texts, «ve aquí» arrows or instruction signs. No emoji or check marks.
- Use neutral Spanish for the player: «sin grupo», «sin conexión». Never «sola/solo» or «desconectada».
- Borrowed sprites (the CrossCode sheets in `sprites-prototipo/`) appear only inside the Guarida. They are drawn at their original size and never scaled. No sprite and no character is squashed or deformed.
- «En todas las piezas el zoom es el de siempre: no cambia porque una pieza sea más grande. La cámara sigue a la persona y se detiene en los bordes de la pieza.»
- Pasillo: «largo (3 a 4 pantallas) … de 3 a 5 grupos de enemigos que esperan quietos. Un grupo despierta cuando alguien entra en su vista (unos 150 px), cuando le pegan o cuando despierta el grupo vecino. La puerta del fondo se abre cuando no queda ningún grupo vivo.»
- Caídas: «se permiten 3 caídas. A la cuarta se acaba la vuelta» (it pays the tramos reached, like dying today). «junto a los corazones hay tres brasas chicas; cada caída apaga una. No hay reloj en pantalla.»
- Without a group, a caída sends you back to the last fogata with full life, your weapons and your bendiciones. Killed enemies stay dead. Packs that were awake go back to their places and heal. A semijefe gets all its life back.
- Fogata: «Llena la vida, guarda la partida en ese punto y cuenta el tramo como hecho.»
- Tramo 1 enemies: linterna viva (`L`), cristal de hielo (`h`), bola de concha (`q`) and escarabajo lunar (new, `E`). No other enemy types appear in tramo 1.
- Every room outside the long Guarida must play and look exactly as today. That covers the descenso, the Grieta, Guarida pisos 22–24 and groups.
- Nothing is deployed until the user asks. In step 1 the Guarida is reachable only with `?prueba`. The arches and antesala are step 6. Group play in the Guarida is step 6. Pétalo vivo and the other prizes are step 5.
- After every task:
  - `npm test` is green. Rerun a known flaky test once if it fails: hacha, «pelear: golpe de puño…», «las bestias no pisan la luz de un santuario», «las bestias sueltan pocas monedas», «especial: se carga acertando…».
  - Commit, then push with `git fetch -q origin claude/elegant-rubin-end63x && git merge --no-edit -q FETCH_HEAD && for i in 1 2 3 4; do git push -q -u origin claude/elegant-rubin-end63x && break; sleep $((2**i)); done`.
  - Commit messages end with the session's two trailer lines and never name a model.
- After editing a synced `lib/` file, run `node scripts/sync-domain.mjs`. Bump the `?v=` of every changed browser file, using the next free number:
  - importmap in `public/jornada/plaza.html`
  - module imports at the top of `public/jornada/calabozo.js`
  - `calabozo.js?v=` in `public/jornada/plaza.js`
  - `plaza.js?v=` in `plaza.html`
- No subagents (user rule).
- Browser checks:
  - Serve the site with `cd /home/user/Ii/mi-jornada/public && python3 -m http.server 8765` in the background.
  - Open `http://127.0.0.1:8765/jornada/plaza.html?demo&prueba`.
  - Open the Guarida with `await page.evaluate(() => window.__pz.calabozo('guarida'))`.
  - Test hooks live at `window.__pz.S.cal.prueba`.
  - Scripts go in `$S/plan1/`, where `S=/tmp/claude-0/-home-user-Ii/e97c0329-51eb-569b-b100-87a4866b87e0/scratchpad`. Run them with `node <script>`.
  - Viewport is 844×390, DSF 1 for checks and DSF 2 for photos the user sees.
  - A check passes when it prints `OK` and no page errors.

## Files
- `lib/plaza-salas.mjs`: `geoSala` (Task 1).
- `lib/plaza-guarida.mjs` (new, shared by server and browser): the tramo 1 pieces and `tramoGuarida`, `miembrosDe`, `CAIDAS_MAX`, `trasCaida`, `VISTA`, `VECINO`, `enVista`, `despiertan` (Tasks 2, 3, 5, 6).
- `lib/plaza-descenso.mjs`: piso 21 comes from the tramo; `minPiso` counts packs and semijefes (Task 2).
- `lib/plaza-calabozo.mjs`: `MIN_PACK` (Task 2).
- `lib/plaza-core.mjs`: the `calGu` slot and `calabozoCaida` (Task 3).
- `public/jornada/calabozo.js`: pieces of any size, packs, fogata, caídas, traps, escarabajo, Flor and test hooks (Tasks 3–10).
- `public/jornada/calabozo-grieta.js`: the painter and the gates take door positions (Task 4).
- `public/jornada/calabozo-guarida.js` (new): drawing for the long Guarida: fogata, embers, ice, escarabajo, Flor (Tasks 6–9).
- `public/jornada/calabozo/guarida/` (new): `fogata.png`, `escarabajo.png`, `flor.png`, `LEEME.md` (Tasks 6, 8, 9).
- `scripts/sync-domain.mjs`, `public/jornada/plaza.html`, `public/jornada/plaza.js`: copy list and versions.
- Tests:
  - `tests/plaza-salas.test.mjs`
  - `tests/plaza-guarida.test.mjs` (new)
  - `tests/plaza-guarida-core.test.mjs` (new)
  - `tests/plaza-grieta.test.mjs` and `tests/plaza-grieta-core.test.mjs`: their piso-21 checks move to the new files

## Review Focus
1. **Phone shapes.** In landscape 844×390, portrait 390×844 and PC 1280×720, the zoom in the long corridor equals the zoom in the 384×224 vestíbulo. Test: Task 4 check `t4-piezas.cjs`.
2. **Two deadly hits in the same frame, or dying again during the fade back to the fogata.** This must count as one caída. Test: Task 6 check `t6-caidas.cjs`, which calls `prueba.caer()` twice within 100 ms and expects the count to go up by exactly one.
3. **Closing the app mid-tramo and coming back.** «Seguir» puts you at the last fogata with the weapons and bendiciones you had there, and with the same caídas. Test: Task 3 tests «Seguir vuelve a la última fogata…» and «cada caída se cuenta una vez…».
4. **A saved descent and a saved Guarida at the same time.** Starting or continuing one never touches the other. Test: Task 3 test «tiene su propio lugar en el perfil…».
5. **Linternas in a sleeping pack.** Today a linterna wakes on its own after 4–7 s. Inside a pack it must wake only through the pack rules. Test: Task 5 check `t5-grupos.cjs`, which stands 10 s at the corridor entrance and expects every pack still asleep.

---

### Task 1: Piece geometry (`geoSala`)

**Files:**
- Modify: `lib/plaza-salas.mjs`
- Test: `tests/plaza-salas.test.mjs` (append)

**Interfaces:**
- Produces: `geoSala(s) -> {W, H, X0, X1, Y0, Y1, CX, CY, pu: {n, o, e, s}}`. Each door is `{x, y, dx, dy}` and uses the same shape as the client's `PUERTAS` entries. The values:
  - `W = s.w ?? 384`, `H = s.h ?? 224`
  - `X0 = 26`, `X1 = W - 26`, `Y0 = 60`, `Y1 = H - 20`
  - `CX = W / 2`, `CY = (Y0 + Y1) / 2`
  - `n = {x: s.pn ?? CX, y: 52, dx: 0, dy: 1}`
  - `o = {x: 18, y: CY, dx: 1, dy: 0}`
  - `e = {x: W - 18, y: CY, dx: -1, dy: 0}`
  - `s = {x: s.ps ?? CX, y: H - 14, dx: 0, dy: -1}`

- [ ] **Step 1: Write the failing tests**
```js
test('geoSala: una sala sin medida es la de siempre', () => {
  assert.deepEqual(geoSala({}), {W: 384, H: 224, X0: 26, X1: 358, Y0: 60, Y1: 204, CX: 192, CY: 132,
    pu: {n: {x: 192, y: 52, dx: 0, dy: 1}, o: {x: 18, y: 132, dx: 1, dy: 0}, e: {x: 366, y: 132, dx: -1, dy: 0}, s: {x: 192, y: 210, dx: 0, dy: -1}}});
  const g = geoSala({gx: 2, gy: 3, tipo: 'pelea'});
  assert.deepEqual(['n', 'o', 'e', 's'].map((d) => [g.pu[d].x, g.pu[d].y]), PUNTOS_PUERTA);
});
test('geoSala: pieza larga con la puerta de arriba corrida', () => {
  const g = geoSala({w: 1152, h: 288, pn: 760});
  assert.equal(g.W, 1152); assert.equal(g.H, 288); assert.equal(g.X1, 1126); assert.equal(g.Y1, 268); assert.equal(g.CY, 164);
  assert.deepEqual(g.pu.n, {x: 760, y: 52, dx: 0, dy: 1}); assert.deepEqual(g.pu.e, {x: 1134, y: 164, dx: -1, dy: 0}); assert.deepEqual(g.pu.s, {x: 576, y: 274, dx: 0, dy: -1});
});
```
(Add `geoSala, PUNTOS_PUERTA` to the file's import from `../lib/plaza-salas.mjs`.)

- [ ] **Step 2: Run them to see them fail**
Run: `node --test tests/plaza-salas.test.mjs`
Expected: FAIL, because `geoSala` is not exported.

- [ ] **Step 3: Implement `geoSala(s)` in `lib/plaza-salas.mjs`** next to `PUNTOS_PUERTA`, with the values from Interfaces. Then run `node scripts/sync-domain.mjs`.

- [ ] **Step 4: Run the tests**
Run: `node --test tests/plaza-salas.test.mjs && npm test`
Expected: PASS, with the whole suite green.

- [ ] **Step 5: Commit and push**
```bash
git add lib/plaza-salas.mjs public/jornada/plaza-salas.mjs tests/plaza-salas.test.mjs
git commit -m "Guarida larga: medida y puertas de cada pieza"
```

---

### Task 2: Tramo 1 pieces and the map of piso 21

**Files:**
- Create: `lib/plaza-guarida.mjs`
- Modify:
  - `lib/plaza-descenso.mjs` (`generarPiso`, `minPiso`)
  - `lib/plaza-calabozo.mjs` (`MIN_PACK`)
  - `scripts/sync-domain.mjs` (copy `plaza-guarida.mjs`)
  - `public/jornada/plaza.html` (importmap: add `"./plaza-guarida.mjs":"./plaza-guarida.mjs?v=g1"`; bump `plaza-descenso`, `plaza-salas` and `plaza-calabozo`)
  - `public/jornada/calabozo.js` (bump the same three imports)
  - `tests/plaza-grieta.test.mjs` (the Guarida test now loops pisos 22–24 only)
- Test: `tests/plaza-guarida.test.mjs`

**Interfaces:**
- Consumes: `geoSala`, `puertas`, `azar` from `lib/plaza-salas.mjs`.
- Produces:
  - `MIN_PACK = 3000` in `lib/plaza-calabozo.mjs`.
  - `miembrosDe(pack) -> [{k, x, y}]`. Members sit at the pack center plus `OFS = [[0, 0], [-22, 12], [22, 12], [0, 26]]`, in the order of `pack.k`.
  - `tramoGuarida(semilla, n) -> mapa` (only `n = 1` exists in this step). The map is `{seed: semilla, maz: 'guarida', mundo: 'guarida', larga: true, salas, inicio: 0, jefe: 3}`.
  - Every sala carries `{id, gx, gy, dist, tipo, w, h, tema: 'piedra', pilares, jarrones: [], monstruos: []}` plus its own fields, listed in the table below.
  - Trap fields:
    - `hielo: [[x, y, w, h], …]`
    - `grietas: [[x, y], …]`, in the existing 16×16 cell format
    - `pilares: [[x, y], …]`, feet points
  - `generarPiso(seedBase, 21)` returns `tramoGuarida(semillaPiso(seedBase, 21), 1)`. Every other piso is unchanged.
  - `minPiso(seedBase, piso)` is the sum over salas of three parts:
    - `MIN_SALA` for each `pelea`, `elite` or `portal`
    - `MIN_JEFE` for each `jefe` or `semijefe`
    - `packs.length × MIN_PACK` for each `pasillo`

  This sum is the same as today for every old map.

The pieces are fixed in this order, on row `gy = 1`. These values are the starting point; Task 10 tunes them.

| id | gx | tipo | piece | versions (seed picks) |
|---|---|---|---|---|
| 0 | 0 | `entrada` | Vestíbulo: `w 384, h 224, fogata [192, 104], pilares [[112, 112], [272, 112]]` | 1 |
| 1 | 1 | `pasillo` | Pasillo de los faroles | A, B; each also as a mirror |
| 2 | 2 | `pelea` | Sala de pelea | A, B; each also as a mirror |
| 3 | 3 | `semijefe` | Arena de la Flor: `w 448, h 288, semi: 'flor', pilares [[90, 96], [358, 96]]` | 1 |
| 4 | 1 | `secreta` | Hidden room: `w 384, h 224, cofre: true`, at `gy 0` (north of the corridor) or `gy 2` (south) | side picked by the seed |

Pasillo versions. Each has exactly one pair of packs close enough (≤ 200 px) to wake each other: A packs 1–2, B packs 2–3.
- **A:**
  - `w 1152, h 256, puerta 640`
  - packs: `[{x: 330, y: 150, k: 'LLq'}, {x: 560, y: 116, k: 'hqE'}, {x: 700, y: 180, k: 'LEq'}, {x: 1000, y: 140, k: 'hLLE'}]`
  - `hielo [[420, 90, 96, 60], [820, 170, 112, 44]]`
  - `grietas` is the 2×2 cells from `[560, 200]`
  - `pilares [[220, 100], [470, 196], [900, 96]]`
- **B:**
  - `w 1344, h 224, puerta 760`
  - packs: `[{x: 300, y: 110, k: 'qq'}, {x: 500, y: 170, k: 'LhL'}, {x: 740, y: 120, k: 'EqL'}, {x: 900, y: 160, k: 'hEq'}, {x: 1180, y: 126, k: 'LLEq'}]`
  - `hielo [[580, 76, 120, 52], [1010, 150, 96, 46]]`
  - `grietas` is the 3×2 cells from `[600, 160]`
  - `pilares [[400, 100], [650, 140], [1090, 100]]`
- `puerta` becomes `pn` when the hidden room is north and `ps` when it is south.
- «The 3×2 cells from `[x, y]`» means `[x + 16i, y + 16j]` for `i < 3, j < 2`, row by row.

Pelea versions:
- **A:** `w 384, h 224, monstruos [...'qqhLLEE'], hielo [[160, 150, 64, 40]]`
- **B:** `w 448, h 288, monstruos [...'qhhLLqE']`, `grietas` is the 2×2 cells from `[208, 150]`, `pilares [[120, 110], [328, 110]]`

Mirroring flips the piece top to bottom, around the floor's middle line. The chain always enters from the west, so a left↔right mirror would put the far packs right at the entrance. With `Y = Y0 + Y1` of that piece:
- a point (pilar, pack center) becomes `[x, Y - y]`
- a rect becomes `[x, Y - y - h, w, h]`
- a cell becomes `[x, Y - y - 16]`
- `puerta` does not change

Draw `const r = azar(semilla)` once, then read `r()` in this order:
1. pasillo version (`r() < 0.5` is A)
2. pelea version (`r() < 0.5` is A)
3. mirror the pasillo (`r() < 0.5`)
4. mirror the pelea (`r() < 0.5`)
5. hidden room north (`r() < 0.5`)

These numbers were checked against the tests below with a scratch script: all 16 combinations appear in 200 seeds, every bound holds, and each version has its one pair of neighbors.

`dist` is 0, 1, 2, 3 along the chain, and 2 for the hidden room.

- [ ] **Step 1: Write the failing tests** in `tests/plaza-guarida.test.mjs`
```js
import test from 'node:test'; import assert from 'node:assert/strict';
import {tramoGuarida, miembrosDe} from '../lib/plaza-guarida.mjs';
import {geoSala, puertas} from '../lib/plaza-salas.mjs';
import {generarPiso, semillaPiso, minPiso} from '../lib/plaza-descenso.mjs';
import {MIN_SALA, MIN_JEFE, MIN_PACK} from '../lib/plaza-calabozo.mjs';
const SEMILLAS = Array.from({length: 200}, (_, i) => i * 7919 + 1);

test('tramo 1: vestíbulo, pasillo, pelea y la Flor en fila; la escondida cuelga del pasillo', () => {
  for (const s of SEMILLAS) {
    const m = tramoGuarida(s, 1), [v, p, pe, fl, se] = m.salas;
    assert.deepEqual(m.salas.map((x) => x.tipo), ['entrada', 'pasillo', 'pelea', 'semijefe', 'secreta']);
    assert.equal(m.inicio, 0); assert.equal(m.jefe, 3); assert.equal(m.larga, true); assert.equal(m.maz, 'guarida'); assert.equal(m.mundo, 'guarida');
    assert.deepEqual(puertas(m, v), {e: 1}); assert.deepEqual(puertas(m, pe), {o: 1, e: 3}); assert.deepEqual(puertas(m, fl), {o: 2});
    assert.deepEqual(puertas(m, p), {o: 0, e: 2, [se.gy < p.gy ? 'n' : 's']: 4});
    assert.equal(fl.semi, 'flor'); assert.deepEqual(v.fogata, [192, 104]); assert.equal(se.cofre, true);
  }
});
test('tramo 1: misma semilla, mismo tramo; versiones, espejos y lado de la escondida cambian con la semilla', () => {
  const formas = new Set(), lados = new Set();
  for (const s of SEMILLAS) {
    const m = tramoGuarida(s, 1), [, p, pe, , se] = m.salas; assert.deepEqual(tramoGuarida(s, 1), m);
    formas.add(JSON.stringify([p.w, p.packs[0].y, pe.w, pe.hielo || pe.grietas])); lados.add(se.gy);
  }
  assert.equal(formas.size, 16, 'dos versiones por dos espejos, en el pasillo y en la pelea'); assert.deepEqual([...lados].sort(), [0, 2]);
});
test('tramo 1: el pasillo mide 3 a 4 pantallas, con 3 a 5 grupos dormidos bien adentro', () => {
  for (const s of SEMILLAS) {
    const p = tramoGuarida(s, 1).salas[1], g = geoSala(p);
    assert.ok(p.w >= 3 * 384 && p.w <= 4 * 384, `ancho ${p.w}`); assert.ok(p.packs.length >= 3 && p.packs.length <= 5);
    for (const pk of p.packs) {
      assert.ok(pk.k.length >= 2 && pk.k.length <= 4 && [...pk.k].every((k) => 'LhqE'.includes(k)), pk.k);
      assert.ok(Math.hypot(pk.x - g.pu.o.x, pk.y - g.pu.o.y) > 180, 'ningún grupo te ve al entrar');
      for (const mi of miembrosDe(pk)) assert.ok(mi.x >= g.X0 + 12 && mi.x <= g.X1 - 12 && mi.y >= g.Y0 + 12 && mi.y <= g.Y1 - 8, JSON.stringify(mi));
    }
  }
});
test('tramo 1: trampas y pilares dentro del suelo; trampas, pilares y fogata lejos de las puertas', () => {
  const lejos = (px, py, [x, y, w = 16, h = 16]) => Math.hypot(px - Math.max(x, Math.min(px, x + w)), py - Math.max(y, Math.min(py, y + h)));
  for (const s of SEMILLAS) {
    const m = tramoGuarida(s, 1);
    for (const sa of m.salas) {
      const g = geoSala(sa), ds = Object.keys(puertas(m, sa)).map((d) => g.pu[d]);
      for (const [x, y] of sa.pilares) assert.ok(x >= g.X0 + 34 && x <= g.X1 - 34 && y >= g.Y0 + 30 && y <= g.Y1 - 24, `pilar ${sa.tipo} ${x},${y}`);
      for (const [x, y, w, h] of [...(sa.hielo || []), ...(sa.grietas || []).map(([x, y]) => [x, y, 16, 16])]) assert.ok(x >= g.X0 && x + w <= g.X1 && y >= g.Y0 && y + h <= g.Y1, `trampa ${sa.tipo} ${x},${y}`);
      const cosas = [...(sa.hielo || []), ...(sa.grietas || []), ...sa.pilares.map(([x, y]) => [x - 8, y - 8, 16, 16]), ...(sa.fogata ? [[sa.fogata[0] - 14, sa.fogata[1] - 14, 28, 28]] : [])];
      for (const c of cosas) for (const d of ds) assert.ok(lejos(d.x, d.y, c) >= 40, `${sa.tipo} ${JSON.stringify(c)}`);
    }
  }
});
test('piso 21 es el tramo 1; los pisos 22 a 24 siguen como hoy', () => {
  for (const s of [1, 77, 4242]) {
    assert.deepEqual(generarPiso(s, 21), tramoGuarida(semillaPiso(s, 21), 1));
    for (const p of [22, 23, 24]) assert.equal(generarPiso(s, p).larga, undefined);
  }
});
test('minPiso del tramo 1: la pelea, un mínimo por grupo dormido y la Flor', () => {
  assert.equal(MIN_PACK, 3000);
  for (const s of [1, 77, 4242]) assert.equal(minPiso(s, 21), MIN_SALA + generarPiso(s, 21).salas[1].packs.length * MIN_PACK + MIN_JEFE);
});
```

- [ ] **Step 2: Run them to see them fail**
Run: `node --test tests/plaza-guarida.test.mjs`
Expected: FAIL, because `lib/plaza-guarida.mjs` does not exist.

- [ ] **Step 3: Implement**
  - Write `lib/plaza-guarida.mjs` with the pieces from the table.
  - Add `MIN_PACK` to `lib/plaza-calabozo.mjs`.
  - In `generarPiso`, return `tramoGuarida(semilla, 1)` when `maz === 'guarida' && n === 1`. Also update `minPiso`.
  - In `tests/plaza-grieta.test.mjs` («la guarida de las linternas…»), loop `n = 2..4`, because piso 21 is now covered by the new file.
  - Add `plaza-guarida.mjs` to the copy list in `scripts/sync-domain.mjs`, run it, and bump the versions listed under Files.
  - If a test about doors or positions fails, move that coordinate in the table, keep the layout, and note the change in the commit.
  - Until Task 4, the `?prueba` Guarida shows the long pieces squeezed into 384×224. That is expected.

- [ ] **Step 4: Run the tests**
Run: `node --test tests/plaza-guarida.test.mjs tests/plaza-grieta.test.mjs tests/plaza-descenso.test.mjs && npm test`
Expected: PASS, with the whole suite green.

- [ ] **Step 5: Commit and push**
```bash
git add lib/plaza-guarida.mjs lib/plaza-descenso.mjs lib/plaza-calabozo.mjs scripts/sync-domain.mjs public/jornada/plaza-guarida.mjs public/jornada/plaza-descenso.mjs public/jornada/plaza-calabozo.mjs public/jornada/plaza.html public/jornada/calabozo.js tests/plaza-guarida.test.mjs tests/plaza-grieta.test.mjs
git commit -m "Guarida larga: el tramo 1 por piezas (vestíbulo, pasillo, pelea, la Flor y la escondida)"
```

---

### Task 3: The Guarida's own save slot: resume at the fogata, count caídas

**Files:**
- Modify:
  - `lib/plaza-core.mjs`: `cleanProfile`, `limpiarRun`, `runMsg`, and the cases `calabozo`, `calabozoPiso`, `calabozoEtapa`, `calabozoFin`, plus a new `calabozoCaida`
  - `lib/plaza-guarida.mjs` (`CAIDAS_MAX`)
  - `tests/plaza-grieta-core.test.mjs`: delete the test «guarida: se entra en el piso 21 y botar al Guardián…», which now lives in the new file
  - `public/jornada/calabozo.js`: the messages and menus that address the new slot, so the app stays consistent after this task
  - `public/jornada/plaza.js`, `public/jornada/plaza.html` (versions)
- Test: `tests/plaza-guarida-core.test.mjs`; browser `$S/plan1/t3-guardada.cjs`

**Interfaces:**
- Consumes: `armasPosibles`, `minPiso`, `ARMA_INICIAL`; `CAIDAS_MAX` from `lib/plaza-guarida.mjs`.
- Produces (server protocol, used by Task 6):
  - **Profile field `calGu`.** It is cleaned with `limpiarRun` and kept only when `etapa === 5`. `limpiarRun` keeps `caidas`, an integer from 0 to `CAIDAS_MAX`.
  - **Slot routing.** Every run message picks its slot the same way: `msg.g ? 'calRunG' : msg.gu ? 'calGu' : 'calRun'`.
  - **`{t: 'calabozo', maz: 'guarida', seguir?, nuevo?}`** uses only `calGu`.
    - A saved run answers `{t: 'calabozoGuardada', etapa, gu: 1}`.
    - `seguir` keeps `run.piso`, so the player is back at that piso's fogata. It adds `ultimoT - tramoT0` to `jugadoMs` and sets `tramoT0 = pisoT0 = ultimoT = now` and `cobrado = null`.
    - A new run is `nuevaRun(now, traida, 'guarida')` with `caidas: 0`.
    - The reply is `{...runMsg(run), gu: 1}`.
  - **`runMsg(run)`** adds `caidas: run.caidas || 0`.
  - **`{t: 'calabozoPiso', id, piso, gu: 1, armas, bend}`** checks the same things as today. When it accepts, it also sets `run.guardado` to the weapons and bendiciones of this fogata, with full life:
    - `armas: armasOk(msg.armas, (id) => armasPosibles(run.seedBase, msg.piso).has(id) || id === run.traida)`
    - `bend: bendOk(msg.bend)`
    - `hp: null`
  - **`{t: 'calabozoCaida', id, n, gu: 1}`** is idempotent. When `1 ≤ n ≤ CAIDAS_MAX`, `run.caidas = max(run.caidas || 0, n)`. It always answers `{t: 'calabozoCaida', caidas}` plus `meMsg` so the profile is saved. It is limited with `slow(p, 'caida', 1000, now)`.
  - **`calabozoEtapa` and `calabozoFin` with `gu: 1`** behave as today on the `calGu` slot (`cerrarRun(…, 'calGu')`, `f.calGu = null`).
- Client (`calabozo.js`), produced here and used by Tasks 6 and 9:
  - `const GU = dep.maz === 'guarida'`.
  - When `GU`, every run message carries `gu: 1`:
    - `calabozo` with `seguir` or `nuevo`, both of which now also send `maz: dep.maz`
    - `calabozoPiso` (in `cruzarPortal`), which also sends `armas: mochila.armas` and `bend`
    - `calabozoEtapa` (in `finJefe`)
    - `calabozoFin` (in `terminar`)
  - When `GU`, `menuGuardada` says «Vuelves a la última fogata con lo que tenías.» under «Seguir» and «Desde la entrada de la Guarida.» under «Empezar de nuevo».
  - When `GU`, the pause menu's «Salir a la plaza» line says «Luego sigues desde la última fogata.».

- [ ] **Step 1: Write the failing tests** in `tests/plaza-guarida-core.test.mjs`
```js
import test from 'node:test'; import assert from 'node:assert/strict';
import {createRoom, join, handle, cleanProfile} from '../lib/plaza-core.mjs';
import {minPiso, armasPosibles, ARMA_INICIAL} from '../lib/plaza-descenso.mjs';
import {pagoTramo} from '../lib/plaza-calabozo.mjs';
import {BENDICIONES} from '../lib/plaza-bendiciones.mjs';
const DIA = Date.UTC(2026, 11, 9, 15, 30);
function sala() {
  const r = createRoom(); join(r, 'c1', {owner: 'ana', name: 'Ana', look: null, admin: false}, DIA);
  if (r.jefe) { r.jefe.muerto = 1; r.jefe.hp = 0; }
  let t = DIA;
  const T = (ms = 0) => (t += ms), f = () => r.profiles.get('ana'), gu = () => f().calGu, des = () => f().calRun;
  const env = (m, k, ms) => handle(r, 'c1', m, T(ms)).find((o) => o.msg?.t === k)?.msg;
  const abrir = (extra = {}) => env({t: 'calabozo', ...extra}, 'calabozo', 2000);
  const guardada = (extra = {}) => env({t: 'calabozo', ...extra}, 'calabozoGuardada', 2000);
  const cruzar = (m, extra = {}) => { const p = gu().piso; env({t: 'calabozoPiso', id: m.id, piso: p, gu: 1, ...extra}, 'calabozoPiso', minPiso(m.seed, p) + 100); if (gu().piso === p) throw new Error('no avanzó del ' + p); };
  const caer = (m, n) => env({t: 'calabozoCaida', id: m.id, n, gu: 1}, 'calabozoCaida', 1500);
  const etapa = (m, extra) => env({t: 'calabozoEtapa', id: m.id, gu: 1, ...extra}, 'calabozoPremio', minPiso(m.seed, gu().piso) + 100);
  const fin = (m) => env({t: 'calabozoFin', id: m.id, gu: 1}, 'calabozoPremio', 1000);
  return {f, gu, des, abrir, guardada, cruzar, caer, etapa, fin};
}

test('guarida: tiene su propio lugar en el perfil y no toca el descenso guardado', () => {
  const s = sala(), d = s.abrir(), g = s.abrir({maz: 'guarida'});
  assert.equal(g.gu, 1); assert.equal(g.piso, 21); assert.equal(g.caidas, 0);
  assert.equal(s.des().id, d.id); assert.equal(s.gu().id, g.id); assert.equal(s.gu().etapa, 5);
  s.abrir({nuevo: true}); assert.equal(s.gu().id, g.id, 'un descenso nuevo no borra la Guarida');
  assert.equal(cleanProfile(JSON.parse(JSON.stringify(s.f()))).calGu.id, g.id);
  assert.equal(cleanProfile({...JSON.parse(JSON.stringify(s.f())), calGu: {...s.gu(), etapa: 2}}).calGu, null);
});
test('guarida: Seguir vuelve a la última fogata con las armas y bendiciones de esa fogata', () => {
  const s = sala(), g = s.abrir({maz: 'guarida'});
  const otra = [...armasPosibles(g.seed, 21)].find((id) => id !== ARMA_INICIAL), b = Object.keys(BENDICIONES)[0];
  s.cruzar(g, {armas: [ARMA_INICIAL, otra, 'inventada'], bend: {[b]: 1, nada: 3}});
  assert.equal(s.gu().piso, 22); assert.equal(s.guardada({maz: 'guarida'}).gu, 1);
  const m = s.abrir({maz: 'guarida', seguir: true});
  assert.equal(m.piso, 22); assert.deepEqual(m.armas, [ARMA_INICIAL, otra]); assert.deepEqual(m.bend, {[b]: 1});
});
test('guarida: cada caída se cuenta una vez, sigue al volver y no pasa de 3', () => {
  const s = sala(), g = s.abrir({maz: 'guarida'});
  assert.equal(s.caer(g, 1).caidas, 1); assert.equal(s.caer(g, 1).caidas, 1, 'repetida');
  assert.equal(s.caer(g, 2).caidas, 2);
  s.guardada({maz: 'guarida'}); assert.equal(s.abrir({maz: 'guarida', seguir: true}).caidas, 2);
  assert.equal(s.caer(g, 3).caidas, 3); assert.equal(s.caer(g, 4).caidas, 3, 'la cuarta cierra la vuelta, no es caída');
});
test('guarida: la cuarta caída paga los tramos alcanzados y borra la vuelta', () => {
  const s = sala(), g = s.abrir({maz: 'guarida'}); s.cruzar(g);
  const pr = s.fin(g);
  assert.equal(pr.muerto, true); assert.equal(pr.xp, pagoTramo('guarida', 1, false).xp); assert.equal(s.gu(), null);
});
test('guarida: botar al jefe del piso 24 cierra la vuelta como victoria desde su propio lugar', () => {
  const s = sala(), g = s.abrir({maz: 'guarida'});
  while (s.gu().piso < 24) s.cruzar(g);
  const pr = s.etapa(g, {}); assert.ok(pr.coins > 0 || pr.xp > 0);
  const fin = s.etapa(g, {seguir: true}); assert.equal(fin.gano, true); assert.equal(s.gu(), null); assert.equal(s.des(), null);
});
```

- [ ] **Step 2: Run them to see them fail**
Run: `node --test tests/plaza-guarida-core.test.mjs`
Expected: FAIL. The first assertion fails because `g.gu` is undefined: today the run lands in `calRun`.

- [ ] **Step 3: Implement**
  - Add the protocol from Interfaces in `lib/plaza-core.mjs` and `CAIDAS_MAX = 3` in `lib/plaza-guarida.mjs`. `limpiarGu(r)` is `limpiarRun(r)` kept only when its `etapa === ETAPAS.indexOf('guarida')`.
  - Delete the moved test from `tests/plaza-grieta-core.test.mjs`.
  - Make the client changes from Interfaces.
  - Run `node scripts/sync-domain.mjs` and bump `plaza-core.mjs`, `plaza-guarida.mjs`, `calabozo.js` and `plaza.js`.

- [ ] **Step 4: Run the tests and a browser check**
  - Run: `node --test tests/plaza-guarida-core.test.mjs tests/plaza-descenso-core.test.mjs tests/plaza-grieta-core.test.mjs && npm test`
  - `t3-guardada.cjs`:
    1. Open the descent with `window.__pz.calabozo()` and leave through the pause menu («Salir a la plaza»).
    2. Open the Guarida. The in-browser server now has both slots: `[...window.__pz.room().profiles.values()].find((f) => f.calGu)` has `calGu.piso === 21` and its `calRun` still exists.
    3. Leave through the pause menu and open the Guarida again. Take screenshot `t3-guardada.png` of the menu.

  Expected: tests PASS, and the descent and Grieta saves behave exactly as before. The check prints `OK` with no page errors, and the screenshot shows «Vuelves a la última fogata con lo que tenías.».

- [ ] **Step 5: Commit and push**
```bash
git add lib/plaza-core.mjs lib/plaza-guarida.mjs public/jornada/plaza-core.mjs public/jornada/plaza-guarida.mjs public/jornada/calabozo.js public/jornada/plaza.js public/jornada/plaza.html tests/plaza-guarida-core.test.mjs tests/plaza-grieta-core.test.mjs
git commit -m "Guarida larga: su propia partida guardada, seguir desde la fogata y contar caídas"
```

---

### Task 4: Long pieces in the client (size, doors, zoom, camera, painting)

**Files:**
- Modify:
  - `public/jornada/calabozo.js`
  - `public/jornada/calabozo-grieta.js`
  - `public/jornada/plaza.js` (`calabozo.js?v=`)
  - `public/jornada/plaza.html` (`plaza.js?v=`)
- Test (browser): `$S/plan1/t4-pintar.cjs`, `$S/plan1/t4-piezas.cjs`

**Interfaces:**
- Consumes: `geoSala` (Task 1); the tramo sala fields `w, h, pn, ps, fogata, pilares` (Task 2).
- Produces:
  - In the `iniciarCalabozo` closure, `W, H, X0, X1, Y0, Y1, CX, CY, PUERTAS, DIR_PUERTA` become `let`. `entrarSala` sets them from `geoSala(sa)`:
    - `PUERTAS = [pu.n, pu.o, pu.e, pu.s]`
    - `DIR_PUERTA = pu`
    - `camSnap = true`
  - New constants `W0 = 384, H0 = 224`. `medir()` computes `sc` only from `W0`/`H0`.
  - In `calabozo-grieta.js`, the painter and the gates take door positions:
    - `pintarSala(doc, img, mundo, semilla, sal, W = 384, H = 224, T = 48, pu = null)`
    - `rejas(ctx, mundo, sal, k, W = 384, H = 224, pu = null)`
    - `pu = {n, s}` is the door x and `{o, e}` is the door y. `null` means `{n: W / 2, s: W / 2, o: (40 + H) / 2, e: (40 + H) / 2}`.
  - Test hooks in `prueba`:
    - `zoom() -> sc`
    - `geo() -> {salaId, tipo, W, H, X0, X1, Y0, Y1, CX, CY}`
    - `irA(id, por = null)` now passes `por` to `entrarSala`, so a check can arrive through a door the way a player does: `irA(1, 'o')` puts you at the corridor's west door. Today's `irA(id)` (room center) keeps working. `prueba.puerta(d)` goes through the group path (`pedirSala`) and does nothing without a group, so checks don't use it.
    - The existing `ir(x, y)` moves you inside the piece.
    - `dios(on = true)`. Today the hooks object defines `dios` twice and the later `dios() { yo.dios = true; }` wins, so `dios(false)` does nothing. Keep a single definition, `dios(on = true) { yo.dios = !!on; }`, so `dios()` still turns god mode on and `dios(false)` turns it off.

- [ ] **Step 1: Write the painting regression check** `t4-pintar.cjs`.
  - In the page, dynamically import `./calabozo-grieta.js?v=<current>`.
  - Load `calabozo/grieta/{guarida,rombo,templo}.png`.
  - For each mundo and each door set `{e: 1}`, `{o: 1, e: 2, n: 3}` and `{o: 1, s: 2}`, call `pintarSala(document, img, mundo, 12345, sal)` and the gates at `k = 1` on a 384×224 canvas.
  - Save every `toDataURL()` as `$S/plan1/pintar-<mundo>-<i>-<modo>.png`, where `modo` is `antes` or `despues` and is taken from `process.argv[2]`.
  - Run `node t4-pintar.cjs antes` now, before touching the painter.

- [ ] **Step 2: Write the piece check** `t4-piezas.cjs` and see it fail.
  - Open the Guarida with `dios()`, wait for the vestíbulo and read `zoom()`.
  - Run `irA(1, 'o')`. Expect `geo().W` to be 1152 or 1344, and `zoom()` to equal the vestíbulo's.
  - Hold `d` for 3 s. The camera follows: the canvas screenshot changes and `estado().x > 300`.
  - Repeat at 844×390, 390×844 and 1280×720 (Review Focus 1).
  - Take a screenshot of the corridor as `t4-pasillo.png`.

  Run: `node $S/plan1/t4-piezas.cjs`
  Expected: FAIL, because `zoom` is not a function.

- [ ] **Step 3: Implement**
  - Turn the closure constants into per-piece values as listed in Interfaces.
  - Replace the literal room centers and door points with `CX`/`CY`/`DIR_PUERTA` in these places:
    - `entrarSala`: spawn point, portal, oferta chest, pedestal and secreta items
    - `limpiarSala`: elite drops and `abrirPortal`
    - `cruzarPuertas`: the `toca` tests against each door's x/y
    - `camara`: the intro focus
    - the two secret-wall crack drawings, which use `DIR_PUERTA[d]` and `H`
  - `salaGrieta()` passes `W, H, 48` and the door centers from `geoSala` to `pintarGrieta` and `rejasGrieta`.
  - In `pintarSala`, every door literal follows `pu`:
    - 176/208/192 become `pu.n − 16`, `pu.n + 16`, `pu.n`, and the same for `s`.
    - 116/148/132 become `pu.o − 16`, `pu.o + 16`, `pu.o`, and the same for `e`.
    - `libre()` excludes the four door centers and the room center `(W / 2, (40 + H) / 2)`.
    - The wall decorations skip `pu.n ± 26` instead of 166–218.
    - The camino uses `x = pu.n − 24` and `y = pu.o − 16`.
    - The floor decoration count is `Math.round((3 + Math.floor(r() * 5)) * (W * H) / (384 * 224))`, which uses the same `r()` draw.
  - With the defaults, the output must be byte-identical to today.
  - The fogata is drawn in Task 6; nothing for it here.

- [ ] **Step 4: Run both checks**
Run: `node $S/plan1/t4-pintar.cjs despues && cmp` for each `antes`/`despues` pair, then `node $S/plan1/t4-piezas.cjs`.
Expected:
- Every pair is identical.
- `OK` at the three screen sizes.
- No page errors.
- Look at `t4-pasillo.png`: a wide night corridor with walls on all sides and doors on the left and right.

Then play a descenso piso with `window.__pz.calabozo()` and `irA` to two rooms. Rooms and doors look as before.

- [ ] **Step 5: Commit and push**
```bash
git add public/jornada/calabozo.js public/jornada/calabozo-grieta.js public/jornada/plaza.js public/jornada/plaza.html
git commit -m "Guarida larga: piezas de cualquier medida con el zoom de siempre"
```

---

### Task 5: Sleeping packs in the corridor

**Files:**
- Modify: `lib/plaza-guarida.mjs`, `public/jornada/calabozo.js`
- Test: `tests/plaza-guarida.test.mjs` (append); browser `$S/plan1/t5-grupos.cjs`

**Interfaces:**
- Consumes: `miembrosDe` (Task 2); the per-piece geometry (Task 4).
- Produces:
  - In `lib/plaza-guarida.mjs`:
    - `VISTA = 150`, `VECINO = 200`.
    - `enVista(miembros, jugadores, r = VISTA) -> boolean`: true if any member is within `r` of any player.
    - `despiertan(centros, despiertos: Set, toques: Iterable) -> Set`: `despiertos` and `toques`, plus every pack reached from `toques` through a chain of pack centers that are each at most `VECINO` apart.
  - In `calabozo.js`:
    - `hpDe(k)`: today's HP formula from `nacer`, extracted unchanged.
    - `nacerEn(k, x, y, extra)`: pushes an enemy of kind `k` at `(x, y)`, with the same fields `nacer` gives that kind, merged with `extra`, and without the spawn effects.
    - Pack members carry `pack` (index) and `mi` (member index) and start with `dormido: 1`. A sleeping member keeps still and is drawn like today's sleeping linterna (`brightness(0.8)`, no bob).
    - `packsDespiertos: Set` and `packsTocados: Set`, both reset in `entrarSala`. `dañar(e, …)` adds `e.pack` to `packsTocados` whenever it hits a pack member.
    - `despertarPacks()` runs every frame while `fase === 'olas'` in a `pasillo`. It wakes members, plays `son('g-hechizo', 0.4)` and shows `flotar('!', m.x, m.y - 44, '#8fd8ff')` over each member that wakes, as the linterna already does.
    - Test hooks:
      - `guarida() -> {fase, rejas, packs: [{despierto, vivos, heridos}]}`, where `heridos` counts living members below full life. Task 6 adds `caidas`.
      - `tocar(i)` adds pack `i` to `packsTocados`, as if it had been hit.

- [ ] **Step 1: Write the failing tests**
```js
test('grupos dormidos: despierta el tocado y sus vecinos en cadena, no los lejanos', () => {
  const packs = [{x: 0, y: 0}, {x: 150, y: 0}, {x: 300, y: 50}, {x: 700, y: 0}];
  assert.deepEqual([...despiertan(packs, new Set(), [0])].sort(), [0, 1, 2]);
  assert.deepEqual([...despiertan(packs, new Set(), [3])], [3]);
  assert.deepEqual([...despiertan(packs, new Set([3]), [])], [3]);
  assert.equal(VECINO, 200);
});
test('grupos dormidos: la vista alcanza 150 px', () => {
  const m = [{x: 0, y: 0}, {x: 40, y: 0}];
  assert.equal(enVista(m, [{x: 189, y: 0}]), true); assert.equal(enVista(m, [{x: 191, y: 0}]), false);
  assert.equal(enVista(m, [{x: 999, y: 0}, {x: -100, y: 0}]), true); assert.equal(VISTA, 150);
});
test('grupos dormidos: nadie te ve al llegar al pasillo, y cada versión tiene una pareja de vecinos', () => {
  const parejas = new Map();
  for (const s of SEMILLAS) {
    const p = tramoGuarida(s, 1).salas[1], g = geoSala(p), llegas = [{x: g.pu.o.x + 26, y: g.pu.o.y}];
    for (const pk of p.packs) assert.equal(enVista(miembrosDe(pk), llegas), false, JSON.stringify(pk));
    parejas.set(p.w, p.packs.flatMap((a, i) => p.packs.slice(i + 1).filter((b) => Math.hypot(a.x - b.x, a.y - b.y) <= VECINO)).length);
  }
  assert.deepEqual([...parejas.values()], [1, 1]);
});
```
(Add `despiertan, enVista, VISTA, VECINO` to the file's import from `../lib/plaza-guarida.mjs`.)

- [ ] **Step 2: Run them to see them fail**
Run: `node --test tests/plaza-guarida.test.mjs`
Expected: FAIL, because `despiertan` is not exported.

- [ ] **Step 3: Implement the pure rules, then the client**
  - Write `despiertan` and `enVista`.
  - In `entrarSala`, if `sa.packs` and the piece is not cleared, spawn every member with `nacerEn(k, x, y, {pack: i, mi: j, dormido: 1})`. The piece then counts as having monsters, so the gates close («cerrando» → «olas»). `empezarOla` finds no `monstruos`, so the spawn queue stays empty and the piece clears when every member is dead. That clearing is today's `olas` rule.
  - At the top of `iaEnemigo`: if `m.pack != null && m.dormido`, set `m.kx = m.ky = 0` and return. A linterna that wakes through its pack has `dormido = 0`, so its own `??=` timer (the `D.linterna` line) never fires.
  - In `despertarPacks()`, a pack is touched when `enVista` of its living members against `yo` is true, or when it is in `packsTocados`. Then `packsDespiertos = despiertan(centers, packsDespiertos, touched)`, and every member of a woken pack gets `dormido = 0`.
  - `peleas()` includes `pasillo` and `semijefe`. The coin quota line in `entrarSala` (`cuota`, `cuotaPor`) also covers `pasillo` and `semijefe`. Its divisor is the number of pack members in a corridor, and 1 for the Flor.

- [ ] **Step 4: Run the tests and the browser check**
  - Run: `node --test tests/plaza-guarida.test.mjs && npm test`
  - Write and run `t5-grupos.cjs`:
    1. With `dios()`, `irA(1, 'o')` (you arrive through the west door), then wait 10 s without moving. Every pack is still asleep (Review Focus 5). Take screenshot `t5-dormidos.png`.
    2. Hold `d` from the entrance until `guarida().packs[0].despierto`. At that moment the distance from `estado()` to pack 0's nearest living member is between 130 and 150, and no other pack is awake. Take screenshot `t5-despierta.png`.
    3. `tocar(i)` for the first pack of the version's pair (pack 1 in A, pack 2 in B). The awake packs are exactly the ones `despiertan` gives in node for the same map (`generarPiso(desc().seed, 21)`): pack 0 and that pair.
    4. `matar()`. `guarida().fase` becomes `'libre'` and `rejas` returns to 0. `ir(geo().X1 - 10, geo().CY)` and hold `d` until `geo().salaId === 2`.

  Expected: tests PASS, the check prints `OK`, and there are no page errors.

- [ ] **Step 5: Commit and push**
```bash
git add lib/plaza-guarida.mjs public/jornada/plaza-guarida.mjs public/jornada/calabozo.js public/jornada/plaza.js public/jornada/plaza.html tests/plaza-guarida.test.mjs
git commit -m "Guarida larga: grupos dormidos que despiertan por vista, golpe o vecino"
```

---

### Task 6: Fogata and caídas

**Files:**
- Create:
  - `public/jornada/calabozo-guarida.js` (art and drawing for the long Guarida)
  - `public/jornada/calabozo/guarida/fogata.png`
  - `public/jornada/calabozo/guarida/LEEME.md`: where each file in this folder comes from, and that it is prototype art used only in the Guarida, like `calabozo/grieta/LEEME.md`
- Modify: `lib/plaza-guarida.mjs`, `public/jornada/calabozo.js`, plus the versions
- Test: `tests/plaza-guarida.test.mjs` (append); browser `$S/plan1/t6-caidas.cjs`

**Interfaces:**
- Consumes:
  - Task 3: `calabozoCaida` with `gu: 1`, `runMsg.caidas`, `CAIDAS_MAX`, `GU`.
  - Task 4: the per-piece geometry. Task 5: pack members and `packsTocados`.
- Produces:
  - `trasCaida(caidas) -> {caidas: caidas + 1, fin: caidas + 1 > CAIDAS_MAX}` in `lib/plaza-guarida.mjs`.
  - `calabozo-guarida.js` exports:
    - `FOGATA = {w: 40, h: 47, n: 6}`
    - `dibujarFogata(ctx, img, x, y, t, prendida)`: feet at `(x, y)`. Lit: frame `Math.floor(t / 110) % 6`, plus a soft warm floor light drawn with `'lighter'`. Cold: frame 0 with `brightness(0.45)` and no light.
    - `brasasHud(ctx, x, y, k, vivas)`: three embers, about 7×8 px each at scale `k`. A lit ember is warm orange with a light core; an out ember is grey-blue. This is our own pixel art, drawn with `fillRect`.
  - In `calabozo.js`:
    - `caidasN`, set from `m.caidas` when a run arrives
    - `fogataPrendida`, reset to `false` in `entrarPiso`
    - `abatidos: Set` of `'p<sala>:<pack>:<mi>'` (pack members) and `'o<sala>:<i>'` (wave entries), cleared in `entrarPiso`
    - `caerGuarida()` and `volverAFogata()`
    - test hook `guarida().caidas`

- [ ] **Step 1: Write the failing test**
```js
test('caídas: tres se perdonan y la cuarta cierra la vuelta', () => {
  assert.equal(CAIDAS_MAX, 3);
  assert.deepEqual(trasCaida(0), {caidas: 1, fin: false}); assert.deepEqual(trasCaida(2), {caidas: 3, fin: false});
  assert.deepEqual(trasCaida(3), {caidas: 4, fin: true});
});
```
(Add `trasCaida, CAIDAS_MAX` to the file's import from `../lib/plaza-guarida.mjs`.)

- [ ] **Step 2: Run it to see it fail**
Run: `node --test tests/plaza-guarida.test.mjs`
Expected: FAIL, because `trasCaida` is not exported.

- [ ] **Step 3: Implement**
  - **Art.** Cut 6 frames of 40×47 from `sprites-prototipo/crosscode-sapphire-ridge-templo.png` at `x = 272 + 40·i, y = 980` into a 240×47 `fogata.png`. Remove the flat background `rgb(13,17,31)` with a flood fill from each frame's border only, so the dark stones stay. Load it the way `A.gri` is loaded (`./calabozo/guarida/fogata.png?v=1`), only when `GU`.
  - **Vestíbulo.**
    - Draw the fogata at `sa.fogata`, sorted by depth with everything else.
    - It blocks like a circle with radius 14, in `chocar`.
    - It starts cold. The first time the player comes within 40 px of it on this piso, it lights («se enciende al pasar»): `fogataPrendida = true`, `son('estrella')`, a soft sparkle, life fills (`yo.hp = yo.max`), and the floor light fades in over 400 ms. Walking back to a lit fogata does not heal again.
  - **When life runs out without a group** (`GU && !GR`), the last block of `herirmeYo` calls `caerGuarida()` instead of `fase = 'derrota'`. `caerGuarida()` does this:
    - It returns at once if `fase === 'caida'`. With the `hp <= 0` early return in `herirmeYo`, this makes two deadly hits in one frame, or a hit during the fade, count as one caída (Review Focus 2). The guard is needed because `prueba.caer()` sets `hp = 1` before it hits.
    - `const r = trasCaida(caidasN)`.
    - If `r.fin`, it follows today's defeat path: `fase = 'derrota'`, and `terminar('muerto')` sends `calabozoFin` with `gu: 1`.
    - Otherwise:
      - `caidasN = r.caidas`
      - `enviar('caida', {t: 'calabozoCaida', id: run, n: caidasN, gu: 1})`
      - `fase = 'caida'; faseT = clock`
  - **In `actualizar`.** When `fase === 'caida'`, `clock - faseT > 1400` and there is no `cambio`, call `volverAFogata()`. It does three things:
    - `yo.hp = yo.max`, `yo.muerto = 0`, `yo.inv = clock + 1500`
    - `jefe = null`
    - `cambio = {t0: clock, id: mapa.inicio, por: null, hecho: false}`. Arriving with `por: null` puts you at the room center, next to the fogata.
  - **The ack** `calabozoCaida` deletes `pend.caida`.
  - **Kills persist.**
    - Corridor spawning skips members whose `'p<sala>:<pack>:<mi>'` is in `abatidos`.
    - `empezarOla` tags each queued entry with its index `i` in `sa.monstruos`, skips entries whose `'o<sala>:<i>'` is in `abatidos`, and the enemy it spawns keeps that index as `oi`.
    - `morir(e)` adds the key of a pack member or of an enemy with `oi`.
    - Re-entering builds every other enemy fresh, so packs that were awake come back asleep in their places with full life. A semijefe comes back with full life. Pieces in `limpias` stay cleared, as today.
  - **HUD.** When `GU`, call `brasasHud` right after the last heart, at `x = u * 2.5 + yo.max * 15 * k + 6 * k`, `y = u * 2.5`, with `vivas = CAIDAS_MAX - caidasN`.

- [ ] **Step 4: Run the test and the browser check**
  - Run: `node --test tests/plaza-guarida.test.mjs && npm test`
  - `t6-caidas.cjs` does this:
    1. `dios()`, `irA(1, 'o')`, then `uno()`. It kills pack 0's first member, because members spawn in pack order, and that wakes pack 0.
    2. `caer()`. After 2.5 s (1400 ms of fall, then the 260 ms fade into the vestíbulo): `geo().salaId === 0`, `estado().hp === yoMax()`, and `guarida().caidas === 1`.
    3. Take screenshot `t6-brasas.png`, cropped to the top-left HUD at DSF 2.
    4. `irA(1, 'o')`: `guarida().packs[0].vivos` is one less than pack 0's size, and every pack has `despierto === false` and `heridos === 0`.
    5. Call `caer()` twice within 100 ms. After 2.5 s, `guarida().caidas === 2`.
    6. `caer()`, wait 2.5 s, `caer()` again. Within 4 s (the defeat waits 2300 ms before `terminar('muerto')`), `desc().fin.como === 'muerto'`, and once the in-browser server has answered, `[...window.__pz.room().profiles.values()].every((f) => !f.calGu)`.

  Expected: tests PASS, the check prints `OK`, and there are no page errors.

- [ ] **Step 5: Commit and push**
```bash
git add lib/plaza-guarida.mjs public/jornada/plaza-guarida.mjs public/jornada/calabozo-guarida.js public/jornada/calabozo/guarida public/jornada/calabozo.js public/jornada/plaza.js public/jornada/plaza.html tests/plaza-guarida.test.mjs
git commit -m "Guarida larga: fogata, caídas con tres brasas y la cuarta cierra la vuelta"
```

---

### Task 7: Tramo 1 traps and the hidden room

**Files:**
- Modify: `public/jornada/calabozo.js`, `public/jornada/calabozo-guarida.js`
- Test (browser): `$S/plan1/t7-trampas.cjs`

**Interfaces:**
- Consumes: `sa.hielo`, `sa.grietas`, `sa.cofre` (Task 2); the per-piece doors (Task 4); and these existing pieces:
  - `abrirEleccion(sem)`, `soltarMonedas(x, y, n)` and `despues(ms, f)`
  - `pasoCofre()`: touching a chest makes it shake for 700 ms, then calls `abrirTesoro()` (or `abrirCofre()` for an offer chest)
  - the cracked-wall rule in `atacar`: three hits within 40 px of a hidden door open it
- Produces:
  - `HIELO_K = 0.55`: the player's walking speed while their feet are inside a `hielo` rect. Rolling and enemies are not affected.
  - `dibujarHieloSuelo(ctx, [x, y, w, h])` in `calabozo-guarida.js`: our own drawing. It has a pale blue translucent fill, a 1 px lighter edge, and a few fixed 1 px diagonal glints placed from the rect's own coordinates, so they don't flicker. It is drawn in `sueloTrampas()` under everything.
  - A hidden chest: `cofre = {x: CX, y: CY - 8, abierto: 0, escondido: true}`.

- [ ] **Step 1: Write the check** `t7-trampas.cjs` and see it fail.
  - **Ice.**
    1. With `dios()`, `irA(0)` (the vestíbulo center). Hold `d` for 0.5 s and measure Δx on bare floor.
    2. `irA(1, 'o')` and `matar()`, so nothing pushes you. `ir` to the left end of `hielo[0]` (`x + 4`, its middle `y`), hold `d` for 0.5 s and measure Δx again.
    3. Expect the ratio to be 0.55 ± 0.1.
  - **Cracked floor.**
    1. Stand on a `grietas` cell.
    2. After 1 s, `trampas().rotas` holds it, and walking into it pushes you back.
  - **Cracked wall.** The hidden door is at `x = pn` on the north wall (`y = 52`) or `x = ps` on the south wall (`y = H − 14`), whichever the map has.
    1. `ir` to 30 px from it, inside the floor.
    2. `golpe(-Math.PI / 2)` for a north door or `golpe(Math.PI / 2)` for a south one, three times, 400 ms apart.
    3. The door opens: `mapa().puertas` now has `n` or `s` pointing to room 4.
    4. Hold `w` or `s` through it until `geo().salaId === 4`. `ir(geo().CX, geo().CY + 4)`, which touches the chest. Within 1.5 s `juice().monedas > 0`, and within 1 more second `eleccion()` is set.
    5. Take screenshots `t7-hielo.png`, `t7-pared.png` and `t7-cofre.png`.

  Run: `node $S/plan1/t7-trampas.cjs`
  Expected: FAIL on the ice ratio, which is about 1.0 today.

- [ ] **Step 2: Implement**
  - Slow the walk on `hielo`.
  - Draw the patches.
  - The `grietas` and cracked-wall mechanics already exist. They only need the per-piece doors from Task 4. Check that the crack drawing sits on the corridor wall at `pn`/`ps`.
  - In `entrarSala`, a `secreta` of a `mapa.larga` keeps `limpias.add`, `cofres++` and «¡Sala secreta!», places the hidden chest instead of today's weapon and items, and does not call `armaSecreta`.
  - `abrirTesoro()` has a branch for `cofre.escondido`. Instead of today's hearts and crystals it does `soltarMonedas(cofre.x, cofre.y, 15)`, then `despues(650, () => abrirEleccion(salaId * 13 + 7))`. The Guarida material arrives in step 5.

- [ ] **Step 3: Run the check**
Run: `node $S/plan1/t7-trampas.cjs && npm test`
Expected: `OK`, no page errors, and the suite green. Look at the three screenshots: the ice reads as ice on the night floor, and the cracks sit on the wall.

- [ ] **Step 4: Commit and push**
```bash
git add public/jornada/calabozo.js public/jornada/calabozo-guarida.js public/jornada/plaza.js public/jornada/plaza.html
git commit -m "Guarida larga: hielo que frena, suelo que se rompe y la sala tras la pared rajada"
```

---

### Task 8: Escarabajo lunar

**Files:**
- Create: `public/jornada/calabozo/guarida/escarabajo.png`, a copy of `sprites-prototipo/crosscode-enemigo-escarabajo-lunar.png`
- Modify: `public/jornada/calabozo.js`, `public/jornada/calabozo-guarida.js`
- Test (browser): `$S/plan1/t8-escarabajo.cjs`; contact sheet `$S/plan1/escarabajo-cuadros.png`

**Interfaces:**
- Consumes: `nacerEn` (Task 5); `herirme`, `dañar` and the generic `'dash'` state of `iaEnemigo` (existing).
- Produces:
  - `ENEM.E = {hp: 9, vel: 34, r: 8, dano: 1, escarabajo: true, gru: 'bgru', muere: 'bmuere'}`.
  - `ESCARABAJO` crop table in `calabozo-guarida.js`. Every frame is `[x, y, w, h]`, with the feet at the bottom center. The animations are:
    - `bicho`: bug run, rows y ≈ 0–160 (diagonal, side, up/down)
    - `entierra`: dig dust, x ≈ 288, rows y ≈ 0–160
    - `levanta`: the bug standing up, row y ≈ 170–215 (played backwards to crouch again)
    - `anda`: standing walk with the two sickles, front, side and back, rows y ≈ 224–352
    - `prepara`
    - `giro`: spin, around row y ≈ 416
    - `embiste`: rows y ≈ 448–544
  - Measure the frames with a script that finds the connected alpha blobs per row band and merges the sickle trails into their body.
  - `dibujarEscarabajo(ctx, img, m, t)`. While underground it draws nothing. During the warning it draws cracks and dust at `m.sale`.
  - `iaEscarabajo(m, dt, d, a)`, dispatched from `iaEnemigo` like `iaBola`. The spec: «corre como bicho, se entierra y sale a tu lado (el suelo avisa antes); de pie con dos hoces prepara, corta girando y embiste». Its states:
    - `bicho`: runs toward you as a bug at 70 px/s. If `d > 120` and `clock > m.cava` it digs; if `d < 70` it stands up.
    - Digging: `entierra` (400 ms) → `bajo`. Underground it can't be hit or targeted (`objetivos()` and `dañar` skip `e.bajo`) and moves to you at 140 px/s, for up to 1200 ms or until it is within 20 px.
    - Then `aviso`, which lasts 600 ms. `m.sale` is your position when the warning starts, and the cracks show there.
    - Then `sale` at `m.sale`: 1 damage if you are within 16 px, and `m.cava = clock + 5000`. Then it stands up.
    - `levanta` (300 ms) → `de pie`.
    - `de pie`: walks toward you at `ENEM.E.vel`.
      - If `d < 36` and its 1500 ms cooldown is over: `prepara` (420 ms) → `giro` (480 ms, 1 damage once within 28 px) → `de pie`.
      - If `60 < d < 110` and `clock > m.carga`: `prepara` (500 ms) → the existing `'dash'` (embestida) → `de pie`, with `m.carga = clock + 4000`.
      - If `d > 140`: it crouches (`levanta` backwards, 300 ms) → `bicho`.
  - Sounds: `g-crack` for digging and coming out, `g-desvio` for the spin.
  - Test hook `nacer(k, x, y)`, which calls `nacerEn(k, x, y, {})`.

- [ ] **Step 1: Write the check** `t8-escarabajo.cjs` and see it fail.
  - With `dios()`, `irA(2, 'o')` and `matar()`. Then `ir(CX - 60, CY)` and `nacer('E', CX + 140, CY)`, using `geo()` for `CX` and `CY`.
  - Record `ene()` states every 100 ms for 10 s. Expect to see `entierra`, `bajo`, `aviso`, `sale` in that order.
  - Then `ir` next to it and expect `giro` within 3 s.
  - Take screenshots during `aviso` and `giro`.

  Run: `node $S/plan1/t8-escarabajo.cjs`
  Expected: FAIL, because `ENEM.E` does not exist.

- [ ] **Step 2: Build the crop table.** Render every frame on a labeled grid as `escarabajo-cuadros.png` and look at it. Every frame must be whole, uncut and unscaled. Then implement the drawing and the brain.

- [ ] **Step 3: Run the check**
Run: `node $S/plan1/t8-escarabajo.cjs && npm test`
Expected: `OK`, no page errors, and the suite green. In the screenshots the beetle is at its original size, with nothing squashed.

- [ ] **Step 4: Commit and push**
```bash
git add public/jornada/calabozo/guarida/escarabajo.png public/jornada/calabozo.js public/jornada/calabozo-guarida.js public/jornada/plaza.js public/jornada/plaza.html
git commit -m "Guarida larga: el escarabajo lunar (se entierra con aviso, corta girando y embiste)"
```

---

### Task 9: La Flor

**Files:**
- Create: `public/jornada/calabozo/guarida/flor.png`, a copy of `sprites-prototipo/crosscode-enemigo-flor-punos.png`
- Modify: `public/jornada/calabozo.js`, `public/jornada/calabozo-guarida.js`
- Test (browser): `$S/plan1/t9-flor.cjs`; contact sheet `$S/plan1/flor-cuadros.png`

**Interfaces:**
- Consumes:
  - The `semijefe` piece (Task 2)
  - `abrirPortal`, `limpiarSala`, `ESC.jefe`, `grupoK`, and the boss bar call in the HUD (`barraJefe(ctx, {…, nombre: JEFE_NOM[maz], …})`)
  - The caída reset from Task 6: `volverAFogata` clears `jefe`, so the Flor comes back with full life
  - `calabozoPiso` with `gu: 1` (Task 3)
- Produces:
  - `FLOR_HP = 150`, `SEMI_NOM = {flor: 'La Flor'}`.
  - `FLOR` crop table in `calabozo-guarida.js`, with frames about 48 px wide:
    - `quieta`: row y 0, x 0–288
    - `capullo`: row y 0, x ≈ 336–480 (close, bud, bud, open)
    - `golpe`: row y ≈ 64, x ≈ 288
    - `puno`: row y ≈ 112–192, the rising arm frames, x 0–330
  - `dibujarFlor(ctx, img, j, t)` and `dibujarPuno(ctx, img, p, t)`. A fist warning is a purple ring on the floor that grows for 900 ms.
  - `nacerSemijefe('flor')` builds `jefe = {jefe: true, semi: 'flor', x: CX, y: Y0 + 64, hp, max: hp, r: 18, st: 'quieta', t: clock, punos: []}` with `hp = Math.round(FLOR_HP * (ESC.jefe || 1) * grupoK)`. It plays the `jefe` music, without the intro scene. The boss bar shows «La Flor»: its call takes `nombre: jefe.semi ? SEMI_NOM[jefe.semi] : JEFE_NOM[maz]`. When the gates finish closing, `cerrando` → `jefe` calls `nacerSemijefe` for a `semijefe` piece.
  - `iaFlor(dt)`, called first in `iaJefe` when `jefe.semi === 'flor'`. The Flor never moves.
    - **Fists.** Every 2200 ms (1500 ms below half life), a fist warning appears under the player. After 900 ms the arm rises there over 450 ms. It does 1 damage within 14 px, stays 300 ms and sinks. Below half life, a second fist lands where the player will be 0.6 s later at their current speed.
    - **Bud.** Every 8 s, or after 6 hits within 2 s, the Flor closes into `capullo` for 2500 ms. Hits do no damage then: `g-desvio` plus a spark. During the bud, 3 fists come out around the player in a triangle.
  - Sounds: `g-crack` when a fist rises, `g-hechizo` when the Flor closes.
  - `finSemijefe()`, called from `morir(e)` before the victory line when `e.semi`:
    - `limpiarSala()` (gates and coins)
    - `abrirPortal(CX, CY, false)`
    - `musica('calabozo')`
    - no `finJefe`, no `calabozoEtapa`

    Re-entering a cleared `semijefe` piece shows its portal at `(CX, CY)`. The Pétalo vivo arrives in step 5.
  - Test hook `flor() -> {st, hp, max, punos}`, where `punos` is the number of fists and warnings on the floor.

- [ ] **Step 1: Write the check** `t9-flor.cjs` and see it fail.
  1. `dios(false)` (fixed in Task 4), then `irA(3, 'o')`. After 1.5 s, `estado().fase === 'jefe'` and `flor().st` exists.
  2. Stand still for 4 s. `flor().punos > 0` at some point, and `estado().hp` drops.
  3. Hit the Flor 6 times quickly with `herirJefe(1)` ×6. Expect `st === 'capullo'`.
  4. `herirJefe(5)` during the bud leaves `hp` unchanged.
  5. `caer()` during the fight, wait 2 s, then `irA(3, 'o')`. After 1.5 s the Flor is back with `hp === max`.
  6. `matar()`. A portal appears at `(CX, CY)` (`desc().portal`) and `fase === 'libre'`.
  7. `ir` onto the portal. `desc().piso === 22`, and the in-browser server agrees: `[...window.__pz.room().profiles.values()].find((f) => f.calGu).calGu.piso === 22`.
  8. Take screenshots `t9-flor.png`, `t9-puno.png` and `t9-capullo.png`.

  Run: `node $S/plan1/t9-flor.cjs`
  Expected: FAIL, because `flor` is not a function.

- [ ] **Step 2: Build the crop table.** Check `flor-cuadros.png` by eye: whole frames, original size. Then implement.

- [ ] **Step 3: Run the check**
Run: `node $S/plan1/t9-flor.cjs && npm test`
Expected: `OK`, no page errors, and the suite green.

- [ ] **Step 4: Commit and push**
```bash
git add public/jornada/calabozo/guarida/flor.png public/jornada/calabozo.js public/jornada/calabozo-guarida.js public/jornada/plaza.js public/jornada/plaza.html
git commit -m "Guarida larga: la Flor, semijefe del tramo 1 (puños del suelo y capullo)"
```

---

### Task 10: Auto-player, timing, phone photos

**Files:**
- Modify: `public/jornada/calabozo.js` (`prueba.piloto`)
- Modify only if tuning needs it: `lib/plaza-guarida.mjs` (pieces), `public/jornada/calabozo.js` (`FLOR_HP`, `ENEM.E`)
- Test (browser): `$S/plan1/t10-tiempo.cjs`, `$S/plan1/t10-fotos.cjs`

**Interfaces:**
- Consumes: everything above.
- Produces: `prueba.piloto(on)`. Every frame it does this:
  - **Target.** The closest living enemy, asleep or awake. If there is none, the exit: the east door, or the portal when it is open.
  - **Moves** toward the target by setting `keys` (`w`/`a`/`s`/`d`).
  - **Attacks** (`apretado = true`) when the target is within the weapon's reach.
  - **Gets unstuck.** After 400 ms without getting closer, it sidesteps at a right angle for 300 ms.

  The piloto never opens the hidden room. It runs with `dios()` on, so its time measures a clean run.

- [ ] **Step 1: Write `t10-tiempo.cjs`.** Run 4 Guarida runs, each in a fresh page: the in-browser server starts empty, so each run gets a new seed. Each run turns on the piloto and measures the time from the vestíbulo to `desc().piso === 22`. Print the four times and the four seeds.
Expected the first time: the times are printed (this is a measurement, not pass/fail yet).

- [ ] **Step 2: Tune.** The target is **3:00 to 4:30** per run for the bot, which is about 4 minutes for a person, a third of the 15-minute dungeon minus the Coloso. Tune in this order:
  1. Pack sizes and counts, inside the 3–5 limits
  2. Corridor length, inside 3–4 screens
  3. `FLOR_HP`
  4. `monstruos` of the Sala de pelea

  The enemy life scale for tramo 1 stays the spec's ×3.85 (`escalaPiso`). Re-run Task 2's tests after changing pieces. Write the final times in the commit message.

- [ ] **Step 3: Phone photos for the user** (`t10-fotos.cjs`, 844×390, DSF 2). Take these 9 photos:
  1. The vestíbulo with the fogata
  2. The corridor with sleeping packs
  3. A pack waking
  4. The Sala de pelea
  5. Ice and cracked floor
  6. The cracked wall and the hidden chest
  7. The escarabajo's warning in the floor
  8. The Flor's fists and its bud
  9. The three embers after a caída

  Look at every photo before sending. Check for squashed or scaled sprites, cut frames, help text on screen, and overlapping HUD.

- [ ] **Step 4: Run everything**
Run: `npm test && node $S/plan1/t3-guardada.cjs && node $S/plan1/t4-piezas.cjs && node $S/plan1/t5-grupos.cjs && node $S/plan1/t6-caidas.cjs && node $S/plan1/t7-trampas.cjs && node $S/plan1/t8-escarabajo.cjs && node $S/plan1/t9-flor.cjs`
Expected: the suite is green, and every check prints `OK` with no page errors.

- [ ] **Step 5: Commit and push**, then send the photos to the user with a short Spanish note. Say what each photo shows and that steps 2–6 come next, each with its own plan.
```bash
git add public/jornada/calabozo.js lib/plaza-guarida.mjs public/jornada/plaza-guarida.mjs public/jornada/plaza.js public/jornada/plaza.html
git commit -m "Guarida larga: jugador automático y tiempos del tramo 1"
```
