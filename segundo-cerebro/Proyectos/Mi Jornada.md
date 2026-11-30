---
tipo: proyecto
estado: en uso
inicio: 2026-10-29
hecho-con: Codex / ChatGPT Sites
tags: [proyecto, app, web]
---
# Mi Jornada

![[mijornada.webp]]

App web para controlar **mis turnos y horas de trabajo**. Nació de un problema propio: saber cuántas horas trabajé de verdad.

## Qué hace
- Agenda semanal con turnos y colación descontada.
- **Importa el horario desde Gmail** (correos de Breik) y las **marcas de asistencia** (comprobantes de GeoVictoria): diferencias, duplicados y alertas.
- **Horas extra** manuales con estados *registradas → aprobadas → pagadas* y total mensual.
- **Cierre mensual** con cifras fijas y exportación a **Excel (.xlsx) y PDF**.
- Historial de cambios y papelera recuperable.
- Datos en la nube (Cloudflare D1), inicio de sesión con Google, funciona en iPhone y PC.

## Técnica
- Vinext/Vite en un Worker de Cloudflare, publicado con ChatGPT Sites.
- Demo pública: https://app.mijornada.workers.dev/demo
- **No cambiar el enlace del sitio** (pedido expreso).

## Historia de versiones
- v17: horas extra, Excel/PDF, cierre mensual, alertas, Gmail persistente.
- v18–v24: sección de mascota (Capri, habitación, taller, economía de monedas).
- **v26: se retiró la sección Mi Mascota.** No volver a añadirla.
- La parte de juego siguió como proyecto aparte → [[Akiba's Heaven]].

## En el portafolio
- Sección "Web y apps · Tu marca también en la web": video horizontal en PC y vertical en celular, botón **Probar la app**.
- **Sin Capri** y **sin mencionar IA**.
- Es la prueba del servicio "Web para tu local" → [[Precios]].

Conversación completa: [[Mi Jornada — conversación completa]]

## Decisiones
- [[Sin Capri en el portafolio]]
- [[No decir programado con IA]]
- [[Mi Mascota fuera de Mi Jornada]]
- [[No cambiar el enlace de Mi Jornada]]
- [[Horas extra se ingresan a mano]]
