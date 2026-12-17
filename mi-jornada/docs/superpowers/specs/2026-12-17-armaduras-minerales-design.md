# Armaduras de minerales

Aprobado en la conversación del 17-12-2026 (opción C: cada mineral con su personalidad y tres niveles; la armadura se ve en todos los personajes).

## Por qué
Hoy las armaduras solo se distinguen por números. El jugador quiere que el **tipo** importe: cada mineral juega distinto, se busca en su zona de las Tierras, se fabrica en el colado del herrero y se nota en el personaje.

## Minerales (material apilable)
| Mineral | id | Veta en | Personalidad (stats) | Efecto con 4 piezas |
|---|---|---|---|---|
| Cobre | `cobre` | Pradera | vel, agi (rodar recarga antes) | Tras rodar, el siguiente golpe pega doble |
| Hierro | `mineral` (se queda el id; se llama "Hierro") | Bruma, Ruinas | def, agu | El primer golpe tras 8 s sin recibir daño no hace daño |
| Plata | `plata` | Ruinas | cri, dcr | Un crítico cura 1 corazón (cada 10 s) |
| Obsidiana | `obsidiana` | Quemada | def, fue (espinas) | Al bajar de media vida estalla y empuja (cada 30 s) |
| Piedra lunar | `piedra_lunar` | Cementerio; también la Guarida | int (energía) | El especial a veces no gasta la carga (25 %) |

El "mineral" de hoy pasa a llamarse Hierro: nadie pierde lo juntado. La Piedra lunar no se llama "cristal" para no confundirla con el Cristal callado (moneda de la forja).

## Piezas
- 5 minerales × 4 ranuras (cabeza, pecho, manos, pies) = 20 piezas `arm_<mineral>_<ranura>`.
- Calidad: cobre y hierro 1, plata y obsidiana 2, piedra lunar 3.
- Se fabrican en el Taller con su mineral (cabeza 4, pecho 6, manos 3, pies 3) más monedas; pasan por el colado y su nota.
- 2 piezas del mismo mineral: bonus de stats chico. 4 piezas: el efecto de la tabla.
- Solo cuentan en la plaza y las Tierras (el calabozo sigue sin stats de plaza).
- `def` ahora sirve: cada punto de daño recibido se bloquea con probabilidad min(40 %, def × 2 %).

## Niveles: tosca → templada → maestra
- En la pestaña Forja del herrero, botón "Templar" en cada pieza.
- Templada: +8 de su mineral y monedas. Maestra: +12 de su mineral, 2 Piedras lunares y monedas.
- La misma pieza sube de nivel (`it.nv` 0→1→2); cada paso multiplica sus stats ×1,4 (redondeo arriba). Conserva la nota del colado.

## Cómo se ve
- Pecho → repinta el torso con el metal del mineral, con hombreras que sobresalen un pixel, cinturón oscuro con hebilla del color del mineral y un brillo en la placa.
- Pies → piernas y botas del metal.
- Se hace en el cliente sobre el cuadro del personaje (todos comparten el cuerpo: filas inferiores del cuadro), por eso calza en los 54 y en todas las animaciones. Cacheado por personaje+mineral.
- Maestra: un destello que recorre la armadura.
- Cabeza y manos no se ven (las cabezas son todas distintas).
- Los demás jugadores la ven: el servidor manda `arm: {pecho, pies, nv}` con el jugador.

## Íconos
20 íconos de 16 px en el estilo del colado (4 formas × 5 paletas), en `colado-forja.png`.

## Fuera de alcance
Armadura en el calabozo; cascos visibles; nuevos minerales en las recompensas de la Guarida más allá de la Piedra lunar.
