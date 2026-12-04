# Excedentes de horario: plan de implementación

> Ejecución en línea (superpowers:executing-plans), con TDD en cada tarea.

**Objetivo:** que las horas extra detectadas pasen a ser excedentes con partes y descuentos, cada uno con el sí o no de la persona. Además: el valor exacto según el sueldo, la comparación con la liquidación y el respaldo en PDF y Excel.

**Arquitectura:** un módulo de dominio nuevo, `public/jornada/excedentes.mjs`, que `sync-domain` copia a `lib/domain`. Ahí van las cuentas, el dinero y la validación de partes y ajustes. `overtime-auto.mjs` detecta por partes y conserva las respuestas. El servidor valida con el mismo módulo. La interfaz está en `overtime.js` e `index.html`.

**Especificación:** `docs/superpowers/specs/2026-12-04-excedentes-design.md`

## Reglas generales

- **Hora extra** = `round(base × 7 ÷ 30 ÷ jornada × 1,5)`. **Valor** = `round(min × hora extra ÷ 60)`. Con $553.553 y 42 h: $3.075, $4.613, y 88 min = $6.766.
- **Jornada legal por fecha:** 45 h antes del 26-04-2024, 44 h antes del 26-04-2026, 42 h antes del 26-04-2028, 40 h desde entonces.
- **Minutos** desde horas `HH:MM` sin segundos.
- **Un solo mínimo:** `autoThreshold`. Bajo el mínimo no cuenta, ni a favor ni en contra.
- **La detección no escribe `note`.**
- **Nunca se escribe en meses cerrados.**

## Foco de revisión

- **Una respuesta se conserva al volver a detectar si la parte no cambió.** Si cambió, vuelve a por revisar y guarda `was`.
- **Registros antiguos sin partes:**
  - si están aprobados o pagados, cuentan;
  - si están `registered`, quedan por revisar.
- **El servidor acepta `rejected`, `parts`, `less`, `plan`, `salary` y `payslips`.** Las demás claves se siguen descartando.

## Tarea 1: dominio y detección por partes

**Archivos:**
- `public/jornada/excedentes.mjs` (nuevo)
- `public/jornada/overtime-auto.mjs`
- `scripts/sync-domain.mjs`
- `tests/excedentes.test.mjs`
- `tests/overtime-auto.test.mjs`

**Interfaces que entrega `excedentes.mjs`:**
- `PART_LABELS` y `LESS_LABELS`
- `mergeItems(old, fresh)`
- `detectedMinutes(x)`, `confirmedMinutes(x)` y `pendingCount(x)`
- `itemsOf(x)`, que devuelve `{parts, less}`
- `answer(x, list, kind, ok, at)`
- `legalWeeklyHours(date)` y `salaryFor(settings, month)`
- `hourValues(base, hours)`, `moneyFor(min, extra)` y `payslipDiff(p, min, extra)`
- `periodSummary(data, month)`
- `validateExcedente(x)` y `validatePaySettings(s)`

**Pruebas:**
- Detección: cada parte, cada descuento y el mínimo.
- Volver a detectar: conserva la respuesta si la parte no cambió; si cambió, pone `was`; la nota queda intacta; los registros con otro estado y los meses cerrados no se tocan.
- Cuentas, incluidos los registros antiguos.
- Dinero: el ejemplo del Global y la diferencia con la liquidación (+$61).
- Validación.

## Tarea 2: servidor

**Archivos:**
- `lib/validation.mjs`: `validateOvertime` usa `validateExcedente` y acepta `rejected`.
- `lib/journal.mjs`: `validateSettings` incluye `salary` y `payslips`.
- `lib/push.mjs`: el texto "Excedente por revisar".

**Pruebas:** `validateState` acepta los datos nuevos y rechaza los inválidos.

## Tarea 3: informe y respaldo

**Archivos:**
- `public/jornada/monthly.mjs`: `excedentes: periodSummary(...)` y el estado `rejected: 'No aprobado'`. Los totales cuentan lo confirmado.
- `public/jornada/report-export.mjs`: la sección "Excedentes de horario" en el PDF y la hoja "Excedentes" en el Excel.

**Pruebas:** el informe trae marcas, respuestas, valor y liquidación; el PDF contiene la sección.

## Tarea 4: pantallas

**Archivos:**
- `public/jornada/overtime.js` e `index.html`:
  - el panel;
  - la respuesta en línea;
  - el detalle del día;
  - el sueldo;
  - la liquidación;
  - el editor a mano, con "No aprobado" y el aviso de reemplazo.
- `public/jornada/insights.js`: preguntar antes de cerrar un periodo con partes por revisar.

**Verificación:** `npm test`, `npm run build` y una prueba en el navegador con datos de ejemplo.
