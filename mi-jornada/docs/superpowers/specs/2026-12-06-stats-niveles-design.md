# Estadísticas, sets, niveles y mazmorras — diseño

## Intención
El inventario de la plaza casi no sirve: el calabozo ignora tu equipo (solo mira la calidad del arma). Alejandro quiere que el equipo importe "tipo WoW": estadísticas que se notan, bonos de set, niveles 1–50 y tres mazmorras bloqueadas por nivel.

## Lo que pidió Alejandro
- Bonos de set (opción 3) con prob. crítico, daño crítico, defensa, velocidad, vida.
- Corazones con armadura con **borde amarillo**.
- Personaje nivel 1 a 50; monstruos balanceados por nivel.
- 3 mazmorras bloqueadas por nivel: **zombies** (fácil, menos recompensa), **mixta** (media), **demonios** (difícil: esquivar, mejores armas, cobertura, más proyectiles).
- "Inventa el sistema completo." Aprobó la propuesta y pidió empezar por la parte A.

## Partes
- **A — estadísticas, sets y armadura** (esta entrega).
- **B — niveles 1–50, experiencia, nivel de objeto que bloquea equiparse.**
- **C — Cripta (nv 1, zombies 1–15), Fortaleza (nv 15, mixtos 15–35), Infierno (nv 30, demonios 30–50, pilares de cobertura y proyectiles); vida y daño de monstruos por fórmula de nivel; el servidor guarda experiencia y nivel como hoy paga monedas.**

## Parte A (decisiones mías, se pueden corregir)
- **Sin migración:** las claves guardadas siguen (fue, agi, int, agu, cri, vel). Se suman `def` (Defensa) y `dcr` (Daño crítico). Nombres visibles: agu = **Vida**, cri = **Prob. crítico**. Los objetos ya tirados no cambian; los nuevos traen def/dcr.
- **Solo la mazmorra usa las reglas nuevas.** La plaza (PvP) sigue con `combatOf` y su tope; el nivel/equipo no decide peleas entre jugadores.
- Reglas de mazmorra en `lib/plaza-stats.mjs` (compartido servidor/navegador), `combateMazmorra(stats, sets, fam)`:
  - corazones = 5 + mín(5, ⌊agu/4⌋)
  - armadura = mín(corazones, ⌊def/3⌋): cada punto es un corazón con borde amarillo; un golpe rompe una armadura en vez de quitar vida; se recarga al empezar cada oleada.
  - prob. crítico = mín(60 %, 5 % + cri·1,5 %); daño crítico = mín(×3, ×1,5 + dcr·2 %)
  - daño ×(1 + stat·3 %) con fue (cuerpo a cuerpo), agi (arco/tirador) o int (bastón)
  - velocidad ×(1 + mín(30 %, vel·1 %)) en moverse, ritmo de ataque y espera de la rodada
- **Sets (2 / 4 / 6 piezas):**
  - Guardián: +3 Def / +3 Def +4 Vida / **Escudo**: bloquea el primer golpe de cada oleada.
  - Bosque: +5 Vel / +3 Agi +5 Vel / **Hojas**: rodar deja hojas que dañan.
  - Brasa: +4 Crit / +25 Daño crít. / **Quema**: los críticos queman (3 golpes pequeños).
- Inventario: filas Vida, Armadura, Fuerza, Agilidad, Intelecto, Prob. crítico %, Daño crítico %, Velocidad, con dos íconos nuevos en el estilo del cuaderno. El bono de 6 piezas se lee como texto en el detalle del objeto.
- Críticos visibles en el calabozo: número amarillo más grande y el efecto `crit`.

## Anti-objetivos
- Romper objetos ya guardados o cambiar el balance de peleas en la plaza.
- Texto de instrucciones en el juego.

## Parte B (decisiones mías, se pueden corregir)
- Experiencia en el perfil (`xp`); `lib/plaza-nivel.mjs`: para pasar del nivel n al n+1 hacen falta round(15·n^1,3); total al 50 ≈ 50 mil.
- El servidor paga 20 por oleada + 60 por el jefe con las mismas reglas de tiempo que las monedas, pero **sin** el tope diario de 5 partidas.
- Cada nivel: +2 % de daño y +1 corazón cada 10 niveles (solo en la mazmorra).
- Para equipar: azul nivel 10, morado 20, naranja 30. Lo ya equipado se queda.
- Fin del calabozo: barra de nivel, "+XP" y "¡Nivel N!" con fanfarria. Inventario: "Nivel N" con barra y "Requiere nivel" en el detalle.
