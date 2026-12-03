# Plaza — diseño corto (aprobado 2026-12-03)

## Intención
Los compañeros de Mi Jornada quieren un juego. El objetivo final es un mundo social con minijuegos
competitivos (y más adelante aldea, gacha y mazmorras). La primera demo es solo **un lugar donde estemos
todos juntos**, en el espíritu de los primeros mundos sociales de navegador. Mundo, personajes y arte
propios: no se copia ningún juego existente.

## Metas
- Una sola sala compartida, en vivo, dentro de Mi Jornada (botón "Plaza"), con la misma cuenta de Google.
- Caminar tocando el suelo; todos ven a todos moverse en tiempo real.
- Chat con burbujas (máx. 80 caracteres) y gestos (saludar, bailar, reír).
- Lista de conectados. El administrador puede sacar a alguien de la sala.
- Personaje sencillo en pixel art, personalizable la primera vez (pelo, color de ropa, gorro);
  muestra el primer nombre de Google.
- Plaza de día en pixel art chibi de colores vivos (estilo inspirado en Guardian Tales, sin copiarlo): pasto, adoquines, pileta, árboles, puesto de comida; adorno navideño en temporada. (Cambio pedido el 2026-12-03.)
- `?demo=1`: personajes de ejemplo caminando y hablando, sin servidor.

## No metas (por ahora)
Minijuegos, monedas, tienda de ropa, casas, gacha, mazmorras. Se agregan después sobre esta misma plaza.

## Anti-metas
- Guardar lo que se escribe en el chat (es en vivo y desaparece).
- Que se sienta con retraso.
- Que afecte el funcionamiento o los límites gratis de Mi Jornada.

## Restricciones
- Cloudflare Workers plan gratis; mismo worker `app` y D1 `mijornada-db`.
- Despliegue con assets incrustados en el worker (tamaño del script acotado): arte chico, generado en código o PNG pequeños.
- Móvil primero (controles táctiles), también PC.

## Enfoques
- **Elegido: Durable Object "Plaza" con WebSockets (hibernación).** Una sala en el servidor que reparte
  movimientos y mensajes al instante. Disponible en el plan gratis y sobra para ~20 personas.
- Descartado: consultar al servidor cada segundo (D1). Se siente con retraso y agota el límite diario gratis.

## Decidido con la persona
- Primero solo la sala compartida; minijuegos después.
- Prioridad general del juego: estar juntos y competir en minijuegos.
- **Ir preguntando todo**: cada decisión visual o de experiencia (aspecto de la plaza, opciones del
  personaje, gestos, controles) se muestra y se consulta antes de darla por cerrada.

## Queda al constructor
Protocolo de mensajes, límites de frecuencia, dibujo de sprites, persistencia del aspecto del
personaje (D1), reconexión, y cómo se integra el botón en la navegación actual.
