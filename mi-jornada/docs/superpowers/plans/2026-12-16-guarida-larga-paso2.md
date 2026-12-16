# La Guarida larga, paso 2 (el Taller) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build tramo 2 of the long Guarida, El Taller (piso 22). It is laid out as: fogata with the descenso chest → Pasillo de las púas → Pasillo del interruptor → Sala de pruebas → portal. It has:
- traps: púas a ritmo, bolas de energía que ruedan, troneras;
- a hidden room you reach through a teletransporte;
- two new enemies: the turista zanahoria and the espíritu de fuego.

**Architecture:** This step reuses the step 1 engine: pieces of any size, sleeping packs, fogatas, caídas, the Grieta painter with door positions, and the piloto. `tramoGuarida(semilla, 2)` in `lib/plaza-guarida.mjs` builds piso 22 from hand-made pieces with seed versions and mirror. There is a new painter world, `taller`, that uses the lab sheet. New traps (`bolas`, `interruptor`, `tele`) are data on the piece, and `calabozo.js` reads them the same way it reads `hielo` and `grietas`. The new enemies get new letters in `ENEM`. Their drawing goes in `calabozo-guarida.js`.

**Tech Stack:** The same as step 1: shared ES modules, canvas 2D client, `node --test`, and Playwright with the preinstalled Chromium.

**Spec:** `docs/superpowers/specs/2026-12-16-guarida-larga-design.md` («El recorrido» tramo 2, «Enemigos», «Orden de construcción» step 2).

## Global Constraints
All Global Constraints of `2026-12-16-guarida-larga-paso1.md` still hold: Spanish only, no help texts, sprites at original size, the usual zoom, caídas, fogata, no deploy, the npm test and push routine, `?v=` bumps, no subagents, and the browser check setup. Step 2 adds these:
- Tramo 2 enemies: «turista zanahoria, escarabajo lunar, espíritu de fuego». Tramo 2 uses `K` (turista), `E` (escarabajo) and `F` (espíritu naranja), and nothing else.
- Turista: «levanta la cámara y suelta un flash que te deja quieto un momento si lo miras de frente; lanza cosas en arco; con el catalejo dispara lejos en línea (con aviso de línea)».
- Espíritu: «encendido dispara bolas de fuego (naranja) o de llama fría (celeste); al bajarle la vida se apaga en una forma oscura que rueda y embiste; si no lo rematas en unos segundos, se vuelve a encender».
- Pasillo del interruptor: «además de limpiarlo, la reja del fondo se abre golpeando un interruptor que está al otro lado de las bolas de energía que ruedan».
- Sala de pruebas: «sala de pelea con todas las trampas del tramo encendidas a la vez».
- Sala escondida: «un teletransporte del pasillo te lleva y otro te trae de vuelta».
- «Junto a las fogatas 2 y 3 … está el cofre de siempre del descenso: dos armas y una bendición». `ofertaCofre(seed, 22)` already returns that, and the vestíbulo is `mapa.inicio`, so the existing chest rule shows it.
- Every trap gives a warning before it hurts. The rolling balls are visible as they come, and the roll dodges them, the same as the other floor attacks.
- The Guarida piso 21 and everything outside the Guarida play exactly as before.
- Pisos 23 and 24 keep today's rooms until steps 3 and 4.

## Review Focus
1. **The interruptor is hit before the packs are cleared.** The door must open only when both are done, in either order. Test: Task 3 check `t2-interruptor.cjs`. It hits the switch first, then kills the packs, and expects the reja open. The second run does the reverse.
2. **Teleporting while a pack is awake, or falling inside the secret room.** A caída in the secret room returns you to the fogata like anywhere else. Coming back through the teletransporte puts you on the pad's side in the pasillo, not inside a wall. Test: Task 3 check `t2-tele.cjs`.
3. **Flash while rolling or facing away.** It must not stun. Test: Task 4 check `t2-turista.cjs` (three cases: facing it, facing away, rolling).
4. **An espíritu goes dark at the moment it is killed, or relights during a caída.** No relight after death, and no hp above max. Test: Task 5 check `t2-espiritu.cjs`.
5. **Piso 21 still plays as before.** Test: rerun step 1 checks `t9-flor.cjs` and `t5-grupos.cjs` in Task 6.

---

### Task 1: Tramo 2 pieces and the piso 22 map

**Files:**
- Modify: `lib/plaza-guarida.mjs`, `lib/plaza-descenso.mjs`
- Test: `tests/plaza-guarida.test.mjs` (append)

**Interfaces:**
- Produces: `tramoGuarida(semilla, 2)`, which returns `{seed, maz: 'guarida', mundo: 'taller', larga: true, inicio: 0, jefe: 3, salas}`. The salas are:
  - 0 `entrada`: `fogata: [192, 104]`, 384×224.
  - 1 `pasillo` (de las púas): `packs`, `pinchos: [[x, y, g]]`, `troneras: [x]`, `pilares`.
  - 2 `pasillo` (del interruptor): `packs`, `bolas: [{x, y0, y1, cada, vel, fase}]`, `interruptor: [x, y]`, `pilares`.
  - 3 `pruebas`: 448×288, `monstruos`, `pinchos`, `troneras`, `bolas`.
  - 4 `secreta`: `cofre: true`, `vuelta: [x, y]`. It is not grid-adjacent to any other sala, so it has no doors.
- Produces: exactly one of salas 1 or 2 carries `tele: [x, y]`. The seed picks which.
- Produces: `generarPiso(seed, 22)` returns the tramo 2 map. `minPiso` counts `pruebas` like `pelea` (MIN_SALA).
- Produces: `BOLA_R = 6`. It is the ball radius, exported for client and tests.

- [ ] **Step 1: Write the failing tests** in `tests/plaza-guarida.test.mjs`:
  - «tramo 2: vestíbulo, dos pasillos, sala de pruebas y escondida»: the types in order are `['entrada', 'pasillo', 'pasillo', 'pruebas', 'secreta']`, and `mundo === 'taller'`.
  - «tramo 2: la escondida no tiene puertas»: no other sala sits at |gx−gx'| + |gy−gy'| = 1 from sala 4.
  - «tramo 2: un solo teletransporte, en un pasillo, y las dos opciones salen con alguna semilla»: over seeds 1…200, both `salas[1].tele` and `salas[2].tele` occur, and never both at once.
  - «tramo 2: el interruptor queda más allá de todas las bolas»: `interruptor[0] > max(b.x) + 24` for sala 2, in both versions and mirrored.
  - «tramo 2: todo cae dentro del suelo de su pieza»: every pack member, pincho, bola lane (x, and y0..y1 inside Y0−40..Y1+10), interruptor, tele and pilar is inside `geoSala` X0..X1 and Y0..Y1. Bola y0 may start in the wall.
  - «tramo 2: solo turistas, escarabajos y espíritus»: every letter in packs and in `monstruos` is in `'KEF'`.
  - «tramo 2: misma semilla, mismo tramo»: `deepEqual` over two calls.
  - «piso 22 es el tramo 2 y minPiso cuenta grupos y pruebas»: `generarPiso(7, 22).mundo === 'taller'`, and `minPiso(7, 22)` equals the packs × MIN_PACK + MIN_SALA.
  - «el piso 21 no cambia»: `tramoGuarida(s, 1)` gives the same result as before for 5 seeds. Snapshot the JSON in the test before editing.

- [ ] **Step 2: Run them, expect FAIL** (`tramo 2` throws).
  Run: `cd /home/user/Ii/mi-jornada && node --test tests/plaza-guarida.test.mjs`

- [ ] **Step 3: Implement** in `lib/plaza-guarida.mjs`:
  - Tables `PUAS` (2 versions) and `INTERRUPTOR` (2 versions). Each has 3–4 packs of at most 4 letters from `KEF`, w 1152–1344 and h 224–256.
  - `PRUEBAS` (2 versions), each with 7 monsters from `KEF` and all three traps.
  - Make `espejo` also flip `pinchos`, `bolas` (y0/y1 swap, so a ball rolls the other way), `interruptor` and `tele`.
  - `tramoGuarida` keeps tramo 1 byte-identical: it draws the tramo 2 randoms only inside `if (n === 2)`.
  - Spike `g` (the phase group) cycles 0..3 along x so the spikes ripple.
  - In `lib/plaza-descenso.mjs`, map `n === 2` to tramo 2, and add `'pruebas'` to the MIN_SALA types.

- [ ] **Step 4: Run the tests, expect PASS.** Then `node scripts/sync-domain.mjs` and `npm test > /tmp/claude-0/-home-user-Ii/e97c0329-51eb-569b-b100-87a4866b87e0/scratchpad/p2/npm.log 2>&1; tail -5 …`
  Expected: all pass.

- [ ] **Step 5: Commit and push.** Message: «Guarida larga: piezas del tramo 2 (el Taller) y el mapa del piso 22».

### Task 2: The Taller look (painter world `taller`)

**Files:**
- Create: `public/jornada/calabozo/grieta/taller.png` (an unchanged copy of `sprites-prototipo/crosscode-lab-mazmorra.png`), `public/jornada/calabozo/guarida/puzzle.png` (an unchanged copy of `crosscode-objetos-puzzle.png`), `public/jornada/calabozo/guarida/teles.png` (one crop of the lab-style teleport pad and switch from `crosscode-puertas-escaleras-teleportes.png`; record it in LEEME)
- Modify: `public/jornada/calabozo-grieta.js` (`MUNDOS.taller`, `PIEZAS.taller`), `public/jornada/calabozo.js` (load `A.gri.taller`, `A.puzzle`, `A.teles`; spikes drawn with puzzle art when `mundoSala() === 'taller'`), `public/jornada/calabozo/grieta/LEEME.md`, `public/jornada/calabozo/guarida/LEEME.md`
- Check: `$S/p2/t2-taller.cjs`

**Interfaces:**
- Produces: `MUNDOS.taller` (colors: cool lab gray floor, dark wall with orange trim) and `PIEZAS.taller`, which has `piso`, `fondo`, `suelo` and `pilar` rects in the lab sheet. They are measured from the sheet by finding opaque blobs, the same way as the step 1 crops.
- Produces: `PUAS_Q`, which holds the 4 spike frames (down, peek, up, retract) in `puzzle.png`, used by `sueloTrampas` for the Taller.

- [ ] **Step 1: Write the check** `t2-taller.cjs`. It opens the Guarida, then:
  - `P.irPiso(22)`, then `P.irA(1)`;
  - expects `P.geo().tipo === 'pasillo'`;
  - checks pixel samples of the floor are not the Guarida night blue (`#151c38`);
  - saves `t2-pasillo.png`.
  
  Run it, expect FAIL (the painter has no `taller`, so the floor falls back to the Guarida).
- [ ] **Step 2: Implement.** Copy the sheets unchanged (mode 644). Measure the crops with a PIL blob script in `$S/p2/`, then fill `PIEZAS.taller` and `MUNDOS.taller`. Load the images only when `GU`. `pinchos` in a Taller room draw `PUAS_Q[pincho(g).f]` at the same 16×16 spot.
- [ ] **Step 3: Run the check, expect OK.** Look at the photo: no squashed sprites, and the walls read as lab. Run `npm test`.
- [ ] **Step 4: Commit and push.** Message: «Guarida larga: el Taller con el arte del laboratorio».

### Task 3: Traps of the Taller: troneras in the pasillo, rolling balls, the interruptor and the teletransporte

**Files:**
- Modify: `public/jornada/calabozo.js` (`trampasPaso`, `sueloTrampas`, pasillo door rule, `entrarSala` for `tele` and `vuelta`, test hooks), `public/jornada/calabozo-guarida.js` (`dibujarBola`, `dibujarInterruptor`, `dibujarTele`)
- Check: `$S/p2/t2-bolas.cjs`, `$S/p2/t2-interruptor.cjs`, `$S/p2/t2-tele.cjs`

**Interfaces:**
- Consumes: the Task 1 data, `BOLA_R`, and `A.puzzle`/`A.teles` from Task 2.
- Produces:
  - The hook `P.taller()`, which returns `{bolas: [{x, y}], interruptor: bool, tele: [x,y]|null, puerta: bool}`.
  - The hook `P.pegarInterruptor()`, which hits the switch if it is in reach.
  - The hook `P.tele()`, which walks onto the pad.

Behaviour:
- **Troneras** also fire in a pasillo while it is not cleared and at least one pack is awake. In a `pelea` or `pruebas` room they fire while the waves are on, as today.
- **Bolas.** Each lane spawns a ball at `y0` every `cada` ms, offset by `fase`. The ball rolls toward `y1` at `vel` px/s with a light trail, and bursts at `y1`. It is drawn 300 ms before it moves: a charge glow on the wall slot. Touching it does 1 damage as a floor attack (`herirme(1, null, 600, true)`), so rolling dodges it. Monsters ignore balls.
- **Interruptor.** It is hit with any attack whose reach covers it, or by a player bullet. Then it lights: sound `g-desvio`, a burst, and it stays on for the run of this floor (also after a caída). The pasillo door opens when the packs are cleared and the switch is on. If the packs are cleared first, the reja stays shut with no text. If the switch is on first, it simply waits.
- **Tele.** Stand on the pad for 400 ms: a fade, then you arrive in sala 4 at its `vuelta` pad. Standing on the `vuelta` pad for 400 ms returns you to the pasillo next to `tele`, 24 px toward the floor center. Packs keep their state. The secret chest works as in tramo 1 (`cofre.escondido`, `q: 2`).

- [ ] **Step 1: Write the three checks.**
  - `t2-bolas`: in sala 2, stand on a lane with `P.vida(3)`, wait until hurt, and expect hp 2. Then roll through a lane and expect no hit. Save `t2-bolas.png`.
  - `t2-interruptor`: two runs, switch-then-kill and kill-then-switch. Both expect `P.taller().puerta === true` only after both are done. Save `t2-interruptor.png`.
  - `t2-tele`: wake a pack, step on the pad, and expect `P.geo().tipo === 'secreta'` and a cofre. Then `P.caer()` there and expect a return to the fogata with `caidas` +1. Run it again, use the vuelta pad, and expect to be back in the pasillo inside floor bounds, not inside a pilar.
  
  Run them, expect FAIL (no hook).
- [ ] **Step 2: Implement** the behaviour above, in the same style as `hielo` and `grietas`. The drawings use `puzzle.png` (energy ball, purple) and `teles.png`.
- [ ] **Step 3: Run the checks, expect OK.** Also run step 1's `t7-trampas.cjs`, and expect OK (tramo 1 traps unchanged). Run `npm test`.
- [ ] **Step 4: Commit and push.** Message: «Guarida larga: púas, bolas que ruedan, interruptor y teletransporte del Taller».

### Task 4: Turista zanahoria (`K`)

**Files:**
- Create: `public/jornada/calabozo/guarida/turista.png` (an unchanged copy of the karotto sheet)
- Modify: `public/jornada/calabozo.js` (`ENEM.K`, its AI in the enemy step, `mira()` unaffected), `public/jornada/calabozo-guarida.js` (`TURISTA` frame table, `dibujarTurista`), LEEME
- Check: `$S/p2/t2-turista.cjs`

**Interfaces:**
- Produces: `ENEM.K = {hp: 6, vel: 22, r: 7, dano: 1, …}`, and states `anda`, `foto` (raise the camera, 700 ms warning glint), `flash`, `lanza` (an arc throw to your spot with a ground shadow ring, 800 ms), `mira` (spyglass: a line warning for 700 ms, then a 260 px/s bullet) and `hurt`.
- Produces: `yo.quieto` (a clock time until which you can't move or attack). It is set by the flash.

Behaviour:
- It keeps 90–150 px from you and picks one attack every 2.2–3 s.
- **Flash** at ≤ 120 px. It stuns you for 600 ms only if you are not rolling and your facing points at the turista (the angle between your facing and the direction to it is under 70°). The stun shows a white flash and a small star circle over your head, with no text.
- Frames come from the sheet's walk rows, the camera row, the throw row and the cannon/spyglass row. Cells are measured from the sheet. Feet are at the bottom center of each cell.

- [ ] **Step 1: Write the check.** Spawn K near you with `P.nacer('K', …)`. Force a flash in 3 cases:
  - facing it: expect stunned (`P.estado().quieto === true`);
  - facing away: expect not stunned;
  - rolling: expect not stunned.
  
  Then force `lanza` and expect a ground mark before damage. Force `mira` and expect a line warning (`P.marcas()` or the new hook `P.lineas()`) before the bullet. Save 4 photos.
  
  Run it, expect FAIL (`P.conoce('K')` is false).
- [ ] **Step 2: Implement** the enemy, its frames and its sounds (reuse `aflecha`, `g-hechizo`, and a camera click made from the `foto` sfx if present, otherwise `estrella` at a high pitch).
- [ ] **Step 3: Run the check, expect OK.** Run `npm test`.
- [ ] **Step 4: Commit and push.** Message: «Guarida larga: turista zanahoria».

### Task 5: Espíritu de fuego (`F` naranja, `C` celeste)

**Files:**
- Create: `public/jornada/calabozo/guarida/espiritu.png` (an unchanged copy of the mizree sheet)
- Modify: `public/jornada/calabozo.js` (`ENEM.F`, `ENEM.C`, AI), `public/jornada/calabozo-guarida.js` (`ESPIRITU` frames, `dibujarEspiritu`), LEEME
- Check: `$S/p2/t2-espiritu.cjs`

**Interfaces:**
- Produces: `ENEM.F` and `ENEM.C` (`hp: 8`, `r: 7`), with states `prendido`, `apagado`, `embiste` and `hurt`.
- Produces: `APAGA = 0.4` (it goes dark at hp ≤ 40% of max) and `VUELVE = 5000` (ms before it relights).

Behaviour:
- **Prendido:** it floats at 70–130 px.
  - `F` shoots one aimed orange fireball every 1.8 s.
  - `C` shoots 3 slower cold flames in a fan every 2.4 s. A cold hit slows you to 60% for 1 s.
- **Apagado:** it is the dark blue form and doesn't shoot. It rolls toward you with a 500 ms crouch warning, then charges at 200 px/s for 700 ms. That is a body hit, so rolling dodges it.
- **Relight:** after `VUELVE` without dying it relights with an aura burst and hp set to `max(hp, 0.6 × max)`. A dead or dying spirit never relights. A caída resets it, because the pack goes back to its place and heals (step 1 rule).

- [ ] **Step 1: Write the check.**
  - Spawn F, wait for a shot, and expect a bullet.
  - `P.herir(e, …)` to 35%: expect `st === 'apagado'` and no shots for 2 s, then expect a charge.
  - Wait 5 s: expect `prendido` with hp = 60%.
  - Again to 35%, kill it within 1 s: expect no relight after 6 s.
  - Spawn C and expect 3 bullets per shot.
  - Save photos of lit, dark and charging.
  
  Run it, expect FAIL.
- [ ] **Step 2: Implement.**
- [ ] **Step 3: Run the check, expect OK.** Run `npm test`.
- [ ] **Step 4: Commit and push.** Message: «Guarida larga: espíritu de fuego».

### Task 6: Piloto, times and phone photos of tramo 2

**Files:**
- Modify: `public/jornada/calabozo.js` (the piloto also goes for the interruptor once a pasillo's packs are cleared), tuning in `lib/plaza-guarida.mjs` if the times say so
- Check: `$S/p2/t2-tiempo.cjs`, `$S/p2/t2-fotos.cjs`

- [ ] **Step 1: Run the piloto** from piso 22 entrance to the piso 23 portal, 4 runs, with dios. Use game time, and run it in the background if it takes long.
  Expected: each run is 3:30–4:30 (tramo 2 is a bit longer than tramo 1; the whole Guarida aims at about 15 minutes).
  If a run falls outside, tune it in this order:
  1. pack sizes;
  2. pasillo length;
  3. enemy hp.
  
  Ledger every change.
- [ ] **Step 2: Rerun step 1 checks** `t5-grupos.cjs`, `t7-trampas.cjs` and `t9-flor.cjs`, and expect OK.
- [ ] **Step 3: Take photos** at 844×390 with DSF 2:
  - fogata with the chest;
  - púas pasillo with a pack;
  - balls rolling;
  - interruptor lit;
  - teletransporte;
  - secret room;
  - turista flash;
  - espíritu dark;
  - sala de pruebas with all traps.
  
  Make a contact sheet.
- [ ] **Step 4: Commit and push**, then send the photos to the user with a short Spanish note.
