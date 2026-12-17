# La Guarida larga, paso 3 (Las Fraguas) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build tramo 3 of the long Guarida, Las Fraguas (piso 23): fogata with the descenso chest → Pasillo de lava → Puentes y géiseres → Semijefe: Gólem de magma, with a hidden room reached over a bridge that falls behind you.

**Architecture:** Same engine as steps 1 and 2. `tramoGuarida(semilla, 3)` in `lib/plaza-guarida.mjs` builds piso 23 from hand-made pieces (2 versions each, seed mirror). New piece data: `lava: [[x, y, w, h]]` (rects you must not stand on), `puentes: [[x, y, w, h]]` (safe floor over lava, drawn as a bridge), `rocas: [[x, y, w, h]]` (zones where warned rocks fall), `geiseres: [{x, y, cada, fase}]` and `cae: [x, y, w, h]` (the bridge to the secreta that crumbles after you step on it). A new painter world `fraguas` uses the Bermellón sheet. The Gólem is a new semijefe (`semi: 'golem'`) beside the Flor.

**Tech Stack:** As before: shared ES modules, canvas 2D client, `node --test`, Playwright with the preinstalled Chromium.

**Spec:** `docs/superpowers/specs/2026-12-16-guarida-larga-design.md` («El recorrido» tramo 3, «Enemigos», «Orden de construcción» step 3).

## Global Constraints
All Global Constraints of steps 1 and 2 still hold (Spanish only, no help texts, sprites at original size, usual zoom, caídas, fogata, no deploy, npm test and push routine, `?v=` bumps, no subagents, browser check setup). Step 3 adds:
- Tramo 3 enemies: «espíritu de fuego (naranja y celeste), escarabajo lunar, turista zanahoria»: letters `F`, `C`, `E`, `K` only.
- Traps: «lluvia de rocas con aviso, géiseres, puentes angostos». Every trap warns before it hurts; rocks and géiseres are floor hits, so the roll dodges them.
- Lava: standing on lava (outside a puente) hurts 1 and puts you back on the last safe spot you stood on. It is not a caída unless the hit empties your hearts.
- Sala escondida: «hay que cruzar un puente que se va cayendo detrás de ti; si caes a la lava te hace daño y vuelves al comienzo del puente».
- Gólem de magma: «se agacha, carga y embiste; ataque de garras que giran. Suelta un Núcleo de magma». The drop itself is step 5; here the Gólem only marks `nucleo: true` on the run when it dies.
- Pisos 21 and 22 play exactly as before; piso 24 keeps today's rooms until step 4.

## Review Focus
1. **Lava under a pack or a spawn.** No pack member, monster spawn, géiser or pilar sits on lava. Test: Task 1 «todo cae sobre suelo firme».
2. **Respawn after lava in a corridor full of awake enemies.** You land on your last safe spot, not inside a pilar or another lava rect. Test: Task 3 check `t3-lava.cjs`.
3. **The falling bridge with a group or after a caída.** A caída inside the secreta returns you to the fogata; coming back the bridge is whole again. Test: `t3-puente.cjs`.
4. **Gólem charge into a wall or a lava rect.** It stops at the wall, never ends on lava. Test: `t3-golem.cjs`.
5. **Tramos 1 and 2 unchanged.** Test: tramo 1 and 2 fingerprints in `tests/plaza-guarida.test.mjs`, plus rerun `t9-flor.cjs` and `t2-tiempo.cjs` once in Task 5.

---

### Task 1: Tramo 3 pieces and the piso 23 map

**Files:**
- Modify: `lib/plaza-guarida.mjs`, `lib/plaza-descenso.mjs`
- Test: `tests/plaza-guarida.test.mjs` (append), `tests/plaza-grieta.test.mjs` (loop n=4 only)

**Interfaces:**
- Produces: `tramoGuarida(semilla, 3)` → `{seed, maz: 'guarida', mundo: 'fraguas', larga: true, inicio: 0, jefe: 3, salas}`:
  - 0 `entrada`: `fogata: [192, 104]`.
  - 1 `pasillo` (de lava): `packs` (4–5, up to 4 letters), `lava`, `puentes`, `rocas`, `pilares`, and `cae` + `pn`/`ps` door x for the escondida.
  - 2 `puentes` (pelea sobre la lava): 448×288, `monstruos` (9–11), `lava`, `puentes`, `geiseres`.
  - 3 `semijefe`: 448×288, `semi: 'golem'`, `lava` only along the edges.
  - 4 `secreta`: `cofre: true`, door to sala 1 (gx 1, gy 0 or 2).
- Produces: `generarPiso(seed, 23)` returns it; `minPiso` counts `puentes` like `pelea`.

- [ ] **Step 1: Write the failing tests:**
  - «tramo 3: vestíbulo, pasillo de lava, puentes, gólem y escondida»: types in order `['entrada', 'pasillo', 'puentes', 'semijefe', 'secreta']`, `mundo === 'fraguas'`, `salas[3].semi === 'golem'`.
  - «tramo 3: todo cae sobre suelo firme»: every pack member, monster spawn point (sala center ± 60), géiser, pilar and the fogata is inside the floor and outside every `lava` rect unless inside a `puentes` rect.
  - «tramo 3: hay camino»: a 16 px grid flood fill from the west door reaches the east door over non-lava or puente cells, in all versions and mirrors.
  - «tramo 3: el puente que cae lleva a la puerta de la escondida»: `cae` touches lava on both long sides and its far end is within 24 px of the `pn`/`ps` door x.
  - «tramo 3: solo espíritus, escarabajos y turistas»: letters in `'FCEK'`.
  - «tramo 3: misma semilla, mismo tramo», and versions/mirrors vary over seeds.
  - «los tramos 1 y 2 no cambian»: fingerprints of `tramoGuarida(s, 1)` and `(s, 2)` for 5 seeds, taken before editing.
  - «minPiso del tramo 3».
- [ ] **Step 2: Run, expect FAIL** (`tramo 3` throws).
- [ ] **Step 3: Implement** tables `LAVA` (2), `PUENTES` (2), `GOLEM` (2), `espejo` flipping the new fields, `tramoFraguas`, and `n === 3` in `tramoGuarida` and `generarPiso`.
- [ ] **Step 4: Run, expect PASS**; sync-domain; npm test.
- [ ] **Step 5: Commit and push.** «Guarida larga: piezas del tramo 3 (las Fraguas) y el mapa del piso 23».

### Task 2: The Fraguas look (painter world `fraguas`)

**Files:**
- Create: `public/jornada/calabozo/grieta/fraguas.png` (unchanged copy of the Bermellón sheet)
- Modify: `public/jornada/calabozo-grieta.js` (`MUNDOS.fraguas`, `PIEZAS.fraguas`), `public/jornada/calabozo-guarida.js` (`dibujarLava`, `dibujarPuente`), `public/jornada/calabozo.js` (load, `LUZ_TRAMO.fraguas`, draw lava and bridges on the floor layer), LEEME
- Check: `$S/p3/t3-fraguas.cjs`

- [ ] **Step 1: Write the check:** piso 23 entrance and pasillo, expect no page errors, the floor pixel under the player is not the guide brown `#9a5222`-ish (the sheet background), and a lava rect pixel is the lava hue. Photos. Run, expect FAIL.
- [ ] **Step 2: Implement.** Floor and wall tiles measured from the sheet (no rect may contain the sheet background colour). Lava is the magenta pool tile of the sheet, animated by a slow 2-frame shimmer and a `lighter` glow; bridges are the wooden/metal walkway tiles. `LUZ_TRAMO.fraguas` warm red.
- [ ] **Step 3: Run, expect OK**, npm test.
- [ ] **Step 4: Commit and push.** «Guarida larga: las Fraguas con el arte del Bermellón».

### Task 3: Lava, rock rain, géiseres and the falling bridge

**Files:**
- Modify: `public/jornada/calabozo.js` (`pasoLava`, `pasoRocas`, `pasoGeiseres`, `pasoPuenteCae`, hooks `fraguas()`), `public/jornada/calabozo-guarida.js` (géiser frames from the effects sheet)
- Check: `$S/p3/t3-lava.cjs`, `$S/p3/t3-trampas.cjs`, `$S/p3/t3-puente.cjs`

**Interfaces:**
- Produces: `yo.seguro = {x, y}` updated each frame you stand on firm ground; lava touch → `herirme(1, null, 900)` then back to `yo.seguro`.
- Rocks: in each `rocas` zone, every 1.4–2.2 s a `marca` of tipo `roca` (existing drawing and 700 ms warning) at a random point, never on lava.
- Géiseres: each géiser warns with a bubbling ring for 800 ms every `cada` ms (offset `fase`), then a 600 ms fire pillar that hurts as a floor hit.
- Falling bridge: once you step on `cae`, its 16 px segments fall one by one behind you every 350 ms (they become lava). In the secreta, the bridge is whole again when you leave; after a caída it is whole.
- Enemies never step on lava: `chocar` treats lava rects as walls for monsters.

- [ ] **Step 1: Write the checks** (lava hurts and returns to the last safe spot; a rock warns before it lands; a géiser warns before it fires and the roll dodges it; the bridge falls behind you and a fall returns you to its start). Run, expect FAIL.
- [ ] **Step 2: Implement.**
- [ ] **Step 3: Run, expect OK**, npm test.
- [ ] **Step 4: Commit and push.** «Guarida larga: lava, lluvia de rocas, géiseres y el puente que se cae».

### Task 4: Gólem de magma

**Files:**
- Create: `public/jornada/calabozo/guarida/golem.png` (unchanged copy of the magmanizer sheet)
- Modify: `public/jornada/calabozo.js` (semijefe `golem`: `iaGolem`, entry, death, hooks), `public/jornada/calabozo-guarida.js` (`GOLEM` frames in 72×72 cells, `dibujarGolem`, `GOLEM_MS`), LEEME
- Check: `$S/p3/t3-golem.cjs`

**Interfaces:**
- States: `anda`, `agacha` (700 ms warning, red line), `carga` (240 px/s up to 900 ms, stops at walls and lava edges), `aturdido` (900 ms after hitting a wall), `garras` (600 ms windup ring, then 900 ms spinning claws, hurt within 34 px), `muere`.
- Hp: like the Flor, scaled by the tramo; the boss bar uses the existing semijefe bar with the name «Gólem de magma».
- On death: `run.nucleo = true` (read by step 5), the room opens.

- [ ] **Step 1: Write the check** (enters, warns before charge, charge stops at the wall and never on lava, claws warn and hurt, dies, door opens). Run, expect FAIL.
- [ ] **Step 2: Implement.**
- [ ] **Step 3: Run, expect OK**, npm test.
- [ ] **Step 4: Commit and push.** «Guarida larga: el Gólem de magma».

### Task 5: Piloto, times and photos of tramo 3

- [ ] **Step 1:** The piloto avoids lava (treats lava rects as walls when choosing its step) and fights the Gólem. 4 runs from piso 23 to the piso 24 portal with dios. Expected 3:30–4:30. Tune pack sizes, then length, then hp. Ledger every change.
- [ ] **Step 2:** Rerun `t9-flor.cjs`, `t2-turista.cjs`, `t2-espiritu.cjs`, `t2-interruptor.cjs`; expect OK.
- [ ] **Step 3:** Photos at 844×390 DSF 2: fogata, pasillo de lava with a pack, rock warning, géiser, bridges, falling bridge, secreta, Gólem charging, Gólem claws. Contact sheet.
- [ ] **Step 4:** Commit and push; send the photos with a short Spanish note.
