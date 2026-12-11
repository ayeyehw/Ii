# Multijugador del calabozo: plan

Spec: `docs/superpowers/specs/2026-12-10-mazmorra-roguelike-design.md`, sección 9.

## Tareas
1. **Servidor**: `lib/plaza-grupos.mjs` (grupos de 1 a 4 en memoria de la sala, por dueño, con puesto fijo 0-3) y en
   `plaza-core`: `grupo` (crear, unir, salir, bajar), `g` (reenvío al grupo), salida y vuelta. La partida de grupo vive en
   `f.calRunG` (no se guarda en disco); `calabozoPiso/Etapa/Fin` con `g: 1` usan esa. Todos los del grupo comparten
   semilla.
2. **Red** (`public/jornada/calabozo-red.mjs`, puro): limpiar objetos para mandar, búfer de interpolación, ajuste de reloj.
3. **Calabozo en grupo**: el anfitrión corre la IA (con `yo` cambiado por el blanco de cada monstruo) y manda cada 80 ms
   monstruos, jefe, fase y lo nuevo (balas, marcas, ondas, babas, efectos). Los invitados dibujan a 120 ms atrás,
   mueven balas y se hacen daño a sí mismos; sus golpes van al anfitrión. Salas, portal, caer y revivir, cambio de
   anfitrión.
4. **Plaza**: el portal ofrece Solo / Crear grupo / grupos abiertos; sala de espera en panel crema.
5. **Prueba** con un servidor local (ws + plaza-core) y dos navegadores; noticias; publicar.

## Decisiones (rulings)
- La partida de grupo va en otro espacio (`calRunG`): tu partida guardada solo no se toca. Si sales, la de grupo
  termina como siempre (se paga lo jugado). Costo si está mal: no se puede retomar una partida de grupo otro día.
- El grupo siempre empieza en el piso 1.
- Golpes cuerpo a cuerpo a un compañero: los detecta el anfitrión y se los avisa; el teléfono del compañero los ignora si
  estaba rodando o invulnerable. Balas, marcas, ondas y charcos los decide cada teléfono con lo que ve.
- En grupo los menús no detienen el juego (eliges invulnerable) y no hay cámara lenta.
- Récord de tiempo en grupo: queda pendiente (solo cuenta el piso más hondo).
