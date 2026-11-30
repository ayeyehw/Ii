---
tipo: inicio
tags: [inicio]
---
# Segundo cerebro de Alejandro

> [!tip] Cómo usarlo
> Todo está enlazado. Abre la **vista de grafo** (`Ctrl+G`) para ver cómo se conectan proyectos, clientes y decisiones. Escribe lo nuevo en el [[Diario/2026-11-30|diario del día]] y enlázalo con `[[ ]]`.

## Ahora mismo
- [ ] Esperar respuesta del jefe de [[Sushi Azamy Rich]] (videos enviados el 29-11 a las 22:49).
- [ ] Decidir el [[Precios#Chile|precio en pesos]] para webs (sugerido $119.990).
- [ ] Publicar el [[Portafolio]] en Vercel y comprar dominio.
- [ ] Volver a generar el video [[Reel TikTok]] con el dato de 7.800.

## Prospectos (se actualiza solo)
```dataview
TABLE estado AS "Estado", lugar AS "Dónde", whatsapp AS "WhatsApp"
FROM "Proyectos"
WHERE tipo = "prospecto"
SORT file.mtime DESC
```

## Todas las tareas pendientes
```dataview
TASK
FROM -"Plantillas" AND -"Conversaciones"
WHERE !completed
GROUP BY file.link
```

## Últimas decisiones
```dataview
TABLE proyecto AS "Proyecto", fecha AS "Fecha"
FROM "Decisiones"
SORT fecha DESC
LIMIT 6
```

## Proyectos
| Proyecto | Qué es | Estado |
|---|---|---|
| [[Portafolio]] | Mi web de diseñador (Next.js, estilo PS5) | Vista previa publicada, falta Vercel |
| [[Mimi Café]] | La cafetería de mi familia (Itajubá) | Marketing continuo |
| [[Akiba Cookies]] | Marca de cookies con gato pastelero | Falta material |
| [[Mi Jornada]] | Mi app de turnos y horas | En uso, en el portafolio |
| [[Akiba's Heaven]] | Juego de barra cyberpunk (Godot) | En pausa |
| [[Sushi Azamy Rich]] | Prospecto: web de sushi | Esperando respuesta |
| [[Hanami Café]] | Marca de ejemplo para vender webs | Lista |
| [[BRASA Smash Burgers]] | Restaurante 3D conceptual | Esquema, falta Blender |
| [[Reel TikTok]] | Video promocional | Regenerar voz |

## Negocio
- [[Precios]] · [[Estrategia de ventas]] · [[Guiones de mensajes]] · [[Competencia en Chile]] · [[Aviso Marketplace]] · [[Prospectos]]

## Decisiones
- Cada decisión importante tiene su nota corta en la carpeta **Decisiones** (por qué se hizo y de dónde salió).

## Cómo trabajo
- [[Gustos de diseño]] — lo que me gusta y lo que no
- [[Sistema visual del portafolio]]
- [[Stack técnico]] · [[Sincronización]] · [[Cómo publicar]] · [[Voz y sonido con ElevenLabs]] · [[Remotion]]

## Conversaciones completas
- [[Mi Jornada — conversación completa]]
- [[Portafolio — conversación con Claude]]

## Mapa visual
- [[Mapa del segundo cerebro.canvas|Mapa del segundo cerebro]]
