# Excedentes de horario en Mi Jornada: diseño

Fecha: 2026-12-04 · Estado: aprobado por Alejandro

## Intención

Mi Jornada ya detecta sola las "horas extra" a partir de las marcas de GeoVictoria. Alejandro quiere que la app sea honesta con lo que de verdad mide.

- **Lo que mide la app es un excedente**: tiempo trabajado fuera de tu horario, sacado de tus marcas. Pasa a ser hora extra pagada solo si tu empleador la aprueba.
- **Cada excedente se muestra completo**: qué día, qué horas y qué marcas. En palabras de Alejandro: "qué día, qué horas, qué entradas, todo eso".
- **Tú lo confirmas** con un sí o un no ("darle el tic de sí o no para confirmar como trabajador si de verdad las hiciste o no").
- **Para qué sirve**: "tiene que tener los datos para que sirva mostrárselo a tu empleador y si no te las aprueban tener el aval de todas las que realmente hiciste".
- **El valor en pesos es el exacto**, con la fórmula que mandó: hora ordinaria = sueldo base × 7 ÷ 30 ÷ jornada semanal; hora extra = hora ordinaria × 1,5; pago = hora extra × horas.
- **La entrada antes y la colación más corta también se detectan**, cada una con su propio sí o no: "a veces te piden que entres antes así que pon si apruebo o no mejor".

Lo que hace que valga la pena: llegar donde tu jefe con una hoja que dice "estos días, a estas horas, según mis marcas, trabajé esto de más, y así se calcula lo que vale". Si no te lo aprueban, la hoja queda igual como respaldo.

## Lo que ya existe y se mantiene

- **El periodo de pago va del 21 al 20**: el de diciembre es del 21 de noviembre al 20 de diciembre. Viene de `PAY_CUTOFF = 20`, `periodOf` y `periodRange` en `lib/domain/core.mjs`, y ya está en producción.
- **La detección automática** (`lib/domain/overtime-auto.mjs`) corre en el servidor al sincronizar Gmail (`lib/gmail-server.mjs`) y en el navegador (`autoApply` en `public/jornada/overtime.js`).
  - Mira 62 días hacia atrás y se salta los meses cerrados.
  - No toca registros a mano, aprobados o pagados, ni los que borraste (`settings.dismissedAuto`).
- **Los registros viven en `data.overtime`** con la forma `{id, date, minutes, note, status, paidDate, auto}`.
- **Lo que protege los datos**: cerrar mes (HTTP 423 al editar), el historial de cambios (`journal_history`, con quién y cuándo), la papelera y los exportes PDF y Excel del cierre mensual (`report-export.mjs`).

## Objetivos

1. Cada día con excedente muestra:
   - el turno (horario y colación);
   - las marcas, con hora exacta y de dónde vienen;
   - las **partes** del excedente (entrada antes, colación más corta, salida tarde o día libre), cada una con desde, hasta y minutos.
2. **Tu respuesta por parte**: "Sí, lo hice" o "No corresponde", con fecha y hora de cuándo respondiste. Se puede cambiar.
3. **Solo cuenta lo que confirmaste.** Lo que está por revisar y lo que dijiste que no corresponde no suma, pero se sigue viendo.
4. **El estado con tu empleador, por día**: Sin respuesta, Aprobado, No aprobado (nuevo) y Pagado.
5. **El valor exacto en pesos** con tu sueldo base y tu jornada, mostrando la cuenta completa para que se pueda revisar a mano.
6. **Lo que te pagaron**: anotas las horas y el monto de la liquidación de cada periodo, y la app lo compara con lo que confirmaste.
7. **El respaldo**: el PDF y el Excel del periodo traen todo lo anterior, listo para mostrarlo.

## Fuera de alcance (por ahora)

- **No arma la liquidación completa.** No calcula gratificación, bonos, descuentos legales ni otros recargos.
- **No decide si algo es legalmente hora extra** (pacto escrito, máximo diario). La app registra lo que hiciste y lo que te aprobaron.
- **No manda nada al empleador.** Tú decides a quién le muestras el PDF.
- **No lee la liquidación sola.** Anotas dos números.
- **No arma un respaldo de varios periodos en un solo PDF.** Se exporta periodo por periodo, como hoy.
- **No corrige marcas desde aquí.** Se corrigen donde ya se corrigen (asistencia manual del turno).

## Lo que no puede pasar (anti-objetivos)

- **Un respaldo que se cae al mirarlo.** Cada minuto tiene que salir de marcas con hora exacta, y cada peso de una cuenta que se pueda hacer a mano.
- **Contar algo que no confirmaste.**
- **Perder o cambiar en silencio una respuesta tuya.** Si una marca nueva cambia una parte, esa parte vuelve a "Por revisar" y se nota.
- **Que tu sueldo salga de tu cuenta.** No va en notificaciones, en los logs del servidor, en la plaza ni en nada compartido. Solo sale en los PDF o Excel que tú generas en tu navegador.
- **Romper lo que ya hay.** No se tocan los registros existentes de meses cerrados, los aprobados ni los pagados.
- **Pantallas con cara de IA.** Va con el estilo actual de Mi Jornada; nada de degradados ni emojis como íconos.

## Restricciones

- **El servidor solo guarda lo que conoce.**
  - `validateSettings` en `lib/journal.mjs` deja solo claves conocidas, así que las nuevas hay que agregarlas ahí.
  - `validateOvertime` existe dos veces: `lib/validation.mjs` y `public/jornada/overtime.js`. Hoy solo acepta los estados registered, approved y paid.
- **Un mes cerrado no se puede cambiar** (423). Las respuestas de un periodo cerrado quedan como estaban hasta reabrirlo.
- **La sincronización de Gmail reescribe los registros automáticos aunque la app esté cerrada.** Tus respuestas tienen que sobrevivir a eso (ver Detección).
- **Se guarda el estado entero con `baseRevision`**, y choca (409) si cambió entremedio, por ejemplo por una sincronización.
- **El mismo código de dominio corre en el servidor y en el navegador**: `lib/domain/*.mjs` se copia a `public/jornada/` con `scripts/sync-domain.mjs`.
- **El estado completo tiene un tope de 900 KB.** Las partes suman unos 200 bytes por día, así que no es problema.

## Enfoques

- **A. Agrandar los registros automáticos que ya existen (elegido).** Cada registro `auto` guarda sus partes, tus respuestas, los descuentos y el turno de ese día.
  - Reusa todo lo que ya protege los datos: historial, papelera, cerrar mes, exportes y totales.
  - Los números quedan guardados como evidencia: si mañana cambia la regla de detección, lo que ya confirmaste o te aprobaron no se mueve.
  - Costo: hay que migrar con cuidado los registros que ya existen.
- **B. Calcular todo en vivo desde las marcas y guardar solo tus respuestas** (por fecha y parte). Es menos dato guardado, pero la evidencia depende de que las marcas y la regla nunca cambien. Un respaldo que se recalcula no es un respaldo. Descartado.
- **C. Una lista nueva de "excedentes" al lado de las horas extra.** Duplica el historial, la papelera, los cierres y los exportes. Descartado.

Alejandro habla de resultados y me dejó el cómo: elegí A.

## Diseño

### 1. Qué cuenta como parte

Hay un solo mínimo, el que ya existe en la pantalla (5, 10, 15, 20 o 30 min; parte en 15). Una diferencia menor al mínimo no cuenta, ni a favor ni en contra.

**Los minutos se calculan con las horas cortadas al minuto**, sin segundos: las mismas que se muestran en desde → hasta. Así "10:30 → 11:00 = 30 min" cuadra a mano. Los segundos se ven en la lista de marcas.

**Día con turno.** Requiere:
- que el turno haya terminado;
- marcas completas (entradas y salidas en pares);
- asistencia en modo automático. Si es manual, no se detecta, igual que hoy.

Con `first` la primera entrada, `last` la última salida y la colación real como la suma de los huecos entre pares (solo si marcaste colación, o sea 2 pares o más):

| Parte (`kind`) | Se cuenta cuando | Minutos | Desde → hasta |
|---|---|---|---|
| `entrada`: Entrada antes | `start − first ≥ mínimo` | `start − first` | `first → start` |
| `colacion`: Colación más corta | marcaste colación y `break − colación real ≥ mínimo` | `break − colación real` | salida a colación → vuelta (con más de un hueco, de la primera salida a la última vuelta) |
| `salida`: Salida tarde | `last − end ≥ mínimo` | `last − end` | `end → last` |

Notas sobre el día con turno:
- En `analyzeAttendance`, `entryDelta = first − start` (negativo si llegaste antes) y `exitDelta = last − end`.
- **Turnos que terminan después de medianoche**: solo entrada y salida, con la primera y la última marca de `analyzeAttendance`, sin la parte de colación, igual que hoy.
- **Descuentos** (`less`). Son lo contrario de cada parte, y solo cuando alcanzan el mínimo:
  - `atraso` (llegaste tarde): `first − start`;
  - `colacion_larga`: colación real − `break`, solo si la marcaste;
  - `salida_antes`: `end − last`.

  Un mismo eje no puede tener parte y descuento a la vez. **Cada descuento también lleva tu sí o no** ("Se descuenta" / "No se descuenta"), igual que las partes: Alejandro, ante la pregunta de si se restan, contestó "Depende siempre … pon si apruebo o no mejor".

**Día libre o sin turno, con marcas completas.** Una sola parte:
- `libre`: "Trabajaste en tu día libre" o "Día sin turno programado".
- Minutos: lo trabajado. Con 4 marcas o más ya sale sin la colación real. Con 2 marcas y más de 6 h se descuentan 30 min, igual que hoy.
- Desde la primera entrada hasta la última salida.

**Cuándo hay registro.** Un día tiene registro si tiene al menos una parte. Si ya hay un registro a mano en esa fecha, no se crea el automático, igual que hoy.

### 2. Cómo queda guardado un registro automático

```js
{
  id: 'auto-2026-12-04', date: '2026-12-04', auto: true,
  minutes: 70,                   // suma de las partes detectadas (1..1439), para que siga pasando la validación de hoy
  note: '',                      // TU nota; la detección ya no la escribe
  status: 'registered',          // con tu empleador: registered | approved | rejected | paid
  paidDate: '',
  plan: {start: '11:00', end: '20:00', break: 30},        // turno de ese día; null en día libre o sin turno
  parts: [
    {kind: 'entrada', minutes: 30, from: '10:30', to: '11:00', ok: null, at: ''},
    {kind: 'salida',  minutes: 40, from: '20:00', to: '20:40', ok: true, at: '2026-12-05T09:12:00'},
  ],
  less: [],                      // descuentos: {kind, minutes, from, to, ok, at}; ok = true se descuenta, false no se descuenta
}
```

- `ok`: `null` = por revisar, `true` = "Sí, lo hice", `false` = "No corresponde". `at` es la hora de Chile en que respondiste.
- `kind` de las partes: `entrada`, `colacion`, `salida`, `libre` y `total`. `total` es para registros antiguos sin desglose (ver Migración).
- La descripción ("Entrada antes y salida tarde · detectado por tus marcas") se arma al mostrarla, desde las partes.
- La detección **nunca** escribe en `note`. Hoy sí lo hace, y eso borraría lo que escribas ("me pidieron entrar antes").

### 3. Volver a detectar sin perder tus respuestas

`applyAutoOvertime` sigue actualizando solo los registros que hoy son editables: estado `registered`, dentro de los 62 días y en un mes abierto. Para esos registros:

- **Parte del mismo `kind` con los mismos minutos, desde y hasta**: se queda con tu respuesta (`ok`, `at`).
- **Parte que cambió**: vuelve a `ok: null`. Si ya tenía respuesta, guarda `was` (los minutos que habías respondido) y en pantalla dice "Cambió con una marca nueva: antes 40 min". `was` se borra cuando respondes de nuevo.
- **Parte que ya no se detecta**: sale.
- **`less`**: igual que las partes (conserva tu respuesta si no cambió). **`plan`**: se reemplaza.
- **Día que ya no tiene ninguna parte**: el registro sale, como hoy. Queda en el historial.

Lo demás no cambia:
- un registro con estado distinto de `registered` (aprobado, no aprobado o pagado) queda fijo;
- borrar un registro automático sigue anotando la fecha en `dismissedAuto`, igual que hoy, para que no vuelva.

### 4. Tu revisión

- **Toque y listo**: en la lista y en el detalle del día, cada parte por revisar tiene dos botones, "✓ Sí, lo hice" y "✗ No corresponde". No hay confirmación extra y se puede cambiar.
- **Así se ve cada respuesta**: "No corresponde" queda tachado y gris, con la opción de deshacer. "Sí, lo hice" muestra la fecha en que respondiste.
- **Cuenta del día** = partes con ✓ − descuentos con ✓ ("Se descuenta"), con mínimo 0. Un descuento por revisar todavía no resta, pero el día muestra "tienes un descuento por revisar". "Detectado" = todas las partes − todos los descuentos.
- **Si respondes en un periodo cerrado**: "Este periodo está cerrado. Reábrelo en Cierre mensual para cambiar tus respuestas."
- **Cerrar un periodo con partes por revisar** pregunta antes: "Te quedan 3 partes por revisar en este periodo. ¿Cerrar igual?"

### 5. Estado con tu empleador

Va por día, en el detalle:

| Valor guardado | Etiqueta |
|---|---|
| `registered` | Sin respuesta |
| `approved` | Aprobado |
| `rejected` (nuevo) | No aprobado |
| `paid` | Pagado, con fecha de pago, como hoy |

Es opcional. La comparación con la liquidación (punto 7) muestra lo mismo por periodo, sin tener que marcar día por día.

### 6. Cuánto vale

- **Tus datos**: "Tu sueldo base" y "Jornada semanal", desde el periodo que elijas. Se guardan en `settings.salary`: una lista de hasta 24 entradas `{from: 'AAAA-MM', base: entero en pesos, hours: entero o null}`.
  - Cada periodo usa la última entrada cuyo `from` sea menor o igual al periodo. Así un aumento no cambia lo que ya calculaste en periodos anteriores.
- **Jornada `null`** quiere decir "según la ley", con la jornada vigente el último día del periodo (el 20):

  | Desde | Jornada |
  |---|---|
  | antes del 26-04-2024 | 45 h |
  | 26-04-2024 | 44 h |
  | 26-04-2026 | 42 h |
  | 26-04-2028 | 40 h |

  Si tu contrato dice otra cosa, la escribes.
- **La cuenta**:
  - hora ordinaria = `base × 7 ÷ 30 ÷ jornada`;
  - hora extra = hora ordinaria × 1,5, **redondeada al peso**;
  - valor = `round(minutos confirmados × hora extra ÷ 60)`;
  - el total del periodo sale de sus minutos totales, no de sumar los valores de cada día, que son solo informativos;
  - "Sin pagar en total" suma el valor de cada periodo con el sueldo de ese periodo.
- **Así se muestra, para que se pueda hacer a mano**:
  - "Hora ordinaria $3.075 · hora extra $4.613 ($553.553 × 7 ÷ 30 ÷ 42 × 1,5)";
  - "88 min × $4.613 ÷ 60 = $6.766 (1,47 h)". Las horas van con 2 decimales, como en la liquidación.
- **Sin sueldo anotado** no se muestra ningún monto, solo "Anota tu sueldo base para ver cuánto vale". El valor fijo por hora de hoy (`overtimeRate`, que parte en $5.000) deja de usarse. Se sigue aceptando al validar, para no romper datos guardados.

**Ejemplo que tiene que dar exacto** (lo mandó Alejandro): sueldo base $553.553 y jornada 42 h.
- Hora ordinaria $3.075 y hora extra $4.613.
- 1 h 28 min confirmados = $6.766.

### 7. Lo que te pagaron

Por periodo anotas dos números de la liquidación: horas (con 2 decimales, por ejemplo 1,48) y monto ($6.827). Se guardan en `settings.payslips`, una lista de hasta 36 entradas `{month: 'AAAA-MM', hundredths: 148, amount: 6827}`.

La app compara y lo dice en una línea:

| Caso | Mensaje |
|---|---|
| pagado ≥ calculado | "Te pagaron 1,48 h y $6.827. Confirmaste 1,47 h = $6.766: te pagaron $61 más." |
| pagado < calculado | "Te faltan 2,10 h ($9.687). Tienes el respaldo de 4 días en el PDF del periodo." |
| pagado = calculado | "Te pagaron justo lo que confirmaste." |
| sin liquidación anotada | "¿Te llegó la liquidación? Anota lo que te pagaron para compararlo." |

Sin sueldo anotado, compara solo las horas.

Va en `settings` y no en el registro del mes, porque la liquidación llega después del cierre y se tiene que poder anotar con el mes ya cerrado.

### 8. Pantallas

**Panel "Mis excedentes"**, el que hoy se llama "Mis horas extra" y queda en el mismo lugar:

```
EXCEDENTES · 21 NOV – 20 DIC                        [Periodo ▾]
Tiempo que trabajaste fuera de tu horario, según tus marcas.

Por revisar         Confirmado          Si te lo pagan
2 partes            40 min              $3.075
                                         40 min × $4.613 ÷ 60

jue 4 dic · turno 11:00–20:00                        40 min ›
  Entrada antes   10:30 → 11:00   30 min   [✓ Sí, lo hice] [✗ No corresponde]
  Salida tarde    20:00 → 20:40   40 min   ✓ Sí, lo hice · 5 dic
sáb 6 dic · día libre                                  —   ›
  Trabajaste      11:02 → 19:40   8 h 08 min   [✓ Sí, lo hice] [✗ No corresponde]
dom 7 dic · turno 11:00–20:00                          0   ›
  S̶a̶l̶i̶d̶a̶ ̶t̶a̶r̶d̶e̶    20:00 → 20:25   25 min   No corresponde · deshacer

Lo que te pagaron (liquidación de diciembre)
  Horas [    ]   Monto [      ]
  ¿Te llegó la liquidación? Anota lo que te pagaron para compararlo.

Sin pagar en total: 3 h 10 min · $14.608          [Agregar a mano]
Detectar desde mis marcas [x]     Mínimo [15 min ▾]
```

**Detalle del día**: se abre al tocar un día; reemplaza al editor para los registros automáticos.

```
Jueves 4 de diciembre
Turno 11:00 – 20:00 · colación 30 min

Marcas (comprobantes de GeoVictoria)
  Entrada            10:30:12
  Salida a colación  15:00:03
  Vuelta             15:30:40
  Salida             20:40:51

Partes
  Entrada antes   10:30 → 11:00   30 min   [✓ Sí, lo hice] [✗ No corresponde]
  Salida tarde    20:00 → 20:40   40 min   ✓ Sí, lo hice · 5 dic 09:12 · cambiar
Descuentos
  Colación más larga  15:00 → 15:50   −20 min   [✓ Se descuenta] [✗ No se descuenta]

Confirmado 40 min de 1 h 10 min detectados · $3.075
Con tu empleador  [Sin respuesta ▾]
Tu nota           [Me pidieron entrar antes por inventario   ]
                                                   Mover a papelera
```

**Tu sueldo**: se abre desde "Si te lo pagan" o desde el aviso "Anota tu sueldo base".

```
Tu sueldo base     [$ 553.553 ]
Jornada semanal    (•) Según la ley: 42 h   ( ) Otra: [__] h
Desde el periodo   [Diciembre 2026 ▾]
Hora ordinaria $3.075 · hora extra $4.613
Tu sueldo solo se guarda en tu cuenta.               [Guardar]
```

- **Los registros a mano** siguen con su editor, renombrado "Agregar excedente a mano": fecha, horas, minutos, estado con tu empleador (con "No aprobado") y nota.
  - Cuentan como confirmados, porque los escribiste tú, y en el respaldo dicen "Agregado a mano".
  - Igual que hoy, un registro a mano reemplaza al detectado de esa fecha. Si ese día ya tiene uno detectado, el editor avisa antes de guardar: "Ese día ya tiene un excedente detectado por tus marcas. Si guardas uno a mano, lo reemplaza."
- **En la vista del día del calendario**, `extrasForDate` pasa a mostrar "Excedente 40 min · por revisar" o "· confirmado", en vez de solo los minutos.

### 9. El respaldo para tu empleador (PDF y Excel del periodo)

En el PDF (`printableReport`), la sección "Horas extra" pasa a llamarse **"Excedentes de horario · 21 nov – 20 dic"** y trae:

- **Arriba**:
  - el valor de la hora con su cuenta: "$4.613 = $553.553 × 7 ÷ 30 ÷ 42 × 1,5";
  - lo confirmado en minutos, horas y pesos;
  - lo pagado según la liquidación, con la diferencia.
- **Una fila por parte**, agrupadas por día, con estas columnas:
  - fecha;
  - turno;
  - marcas (hora con segundos);
  - parte;
  - desde → hasta;
  - minutos;
  - tu respuesta, con su fecha ("Sí, lo hice · 5 dic 09:12" o "Por revisar" o "No corresponde");
  - estado con tu empleador.

  Los descuentos van como filas con signo menos. El total por día cuenta solo lo confirmado.
- **Al pie**: "Generado con Mi Jornada el 4 dic 2026 21:40. Las marcas vienen de los comprobantes de GeoVictoria que llegaron a tu correo."

En el Excel (`makeWorkbook`):
- una hoja "Excedentes" con las mismas filas;
- las líneas de valor y liquidación en "Resumen".

`monthlyReport` entrega lo que necesitan los dos: días con partes, marcas, totales detectado, confirmado y por revisar, valor y liquidación. Como el cierre de mes guarda el resultado de `monthlyReport` como foto, un mes cerrado conserva su valor aunque después cambie el sueldo.

### 10. Avisos

- **Notificación cuando la sincronización encuentra un excedente nuevo** (`lib/push.mjs`):
  - título: "Excedente por revisar";
  - texto: "1 h 10 min el jueves 4. Confírmalo en Mis horas.";
  - no lleva montos ni sueldo.
- **El aviso de la app** cuando la detección agrega registros: "2 excedentes nuevos por revisar".
- Los cambios en partes ya revisadas no avisan; se ven en la pantalla.

### 11. Migración

- **Registros automáticos que hoy se pueden actualizar** (estado registered, dentro de 62 días, mes abierto): la próxima detección los rehace con partes, todas por revisar.
  - Si su `note` termina en "· detectado por tus marcas", es texto automático y se vacía al pasarlos a partes. Si no, la escribió una persona y se conserva.
- **Registros automáticos sin partes que no se pueden actualizar** (antiguos, aprobados, pagados o de meses cerrados) quedan como están. La app los lee así:
  - aprobados o pagados: cuentan como confirmados;
  - registered: una sola parte virtual `total`, por revisar. Al responder en un mes abierto se guarda como `parts: [{kind: 'total', ...}]`.
- **Nunca se escribe en un mes cerrado**: el servidor lo rechazaría y la sincronización fallaría.
- **Registros a mano**: no cambian.
- **En el respaldo**, un registro antiguo sin partes sale como una fila "Registro anterior, sin desglose".

### 12. Dónde se toca (para quien lo construya)

- **`lib/domain/excedentes.mjs` (nuevo, compartido con `sync-domain`)**:
  - detección por partes, la mezcla con tus respuestas y la validación de `parts` y `less`;
  - las cuentas `detectedMinutes`, `confirmedMinutes` y `pendingParts`, que entienden también los registros antiguos;
  - `legalWeeklyHours(fecha)`, `salaryFor(settings, periodo)`, `overtimeValue(...)` y `payslipDiff(...)`.
- **`lib/domain/overtime-auto.mjs`**: `detectAutoOvertime` y `applyAutoOvertime` pasan a usar lo anterior y dejan de escribir `note`.
- **Validación**:
  - `validateOvertime` acepta el estado `rejected`, `plan`, `parts` (hasta 4) y `less` (hasta 3):
    - `kind` conocido y sin repetir dentro del registro;
    - minutos enteros de 1 a 1439;
    - horas `HH:MM` o vacías;
    - `ok` en true, false o null;
    - `at` vacío o fecha y hora de hasta 40 caracteres;
    - `was` entero opcional.
  
  Lo ideal es que haya una sola copia en dominio; hoy hay dos.
  - `validateSettings` acepta `salary` y `payslips` con los topes de arriba: base de 0 a 50.000.000, jornada de 1 a 45 o null, monto de 0 a 10.000.000 y centésimas de 0 a 100.000.
- **`lib/domain/monthly.mjs`**: agregar los totales y filas de la sección 9; `overtimeStatuses` suma `rejected: 'No aprobado'`.
- **`public/jornada/report-export.mjs`**: las secciones nuevas.
- **`public/jornada/overtime.js` e `index.html`**: el panel, el detalle del día, tu sueldo, la liquidación y los textos nuevos del editor a mano.
- **`public/jornada/insights.js`**: preguntar antes de cerrar un periodo con partes por revisar.
- **`lib/push.mjs`**: el texto de la notificación.
- **Todo lo que hoy suma `x.minutes` de `data.overtime`** pasa a `confirmedMinutes(x)`: totales, día del calendario, informe y alertas.

### 13. Pruebas que lo demuestran

Pruebas de dominio con `node --test`, en `tests/overtime-auto.test.mjs` y uno nuevo, `tests/excedentes.test.mjs`. Que **detecte**:
- cada parte con sus minutos y horas: entrada antes, colación más corta, salida tarde y día libre (con 2 y con 4 marcas);
- bajo el mínimo no cuenta, ni a favor ni en contra;
- los descuentos, cada uno con su sí o no, y que solo reste el que tiene ✓.

Que al **volver a detectar**:
- conserve tu respuesta si la parte no cambió;
- la deje por revisar, con `was`, si cambió;
- no toque registros aprobados, no aprobados o pagados, ni meses cerrados;
- nunca escriba en `note`.

Que las **cuentas** den:
- confirmado = solo ✓, menos descuentos, con mínimo 0;
- con los registros antiguos: aprobado o pagado cuenta, y registered queda por revisar.

Que el **dinero** dé:
- $553.553 y 42 h → $3.075 y $4.613; 88 min → $6.766;
- la jornada legal correcta en cada fecha de corte;
- el sueldo según "desde periodo";
- la diferencia con la liquidación: 1,48 h y $6.827 contra 88 min → +$61.

Que la **validación**:
- acepte los registros nuevos y los antiguos;
- rechace un `kind` desconocido, minutos fuera de rango y estados inventados;
- guarde `salary` y `payslips`, y que las demás claves desconocidas se sigan descartando;
- deje anotar la liquidación de un mes cerrado.

Que el **informe del periodo** traiga la sección de excedentes con marcas, respuestas y valor.

## Lo que queda para quien lo construya

- **Juntar los toques seguidos en un solo guardado**, por ejemplo tras medio segundo sin tocar.
- **Ante un choque (409)**: recargar y volver a aplicar tus respuestas por fecha y `kind`, si la parte sigue igual. Una respuesta nunca se pierde en silencio.
- **El diseño fino** dentro del estilo de Mi Jornada: tamaños, orden de columnas en el PDF y textos menores.
- **Si las dos copias de `validateOvertime` se juntan** en dominio o se actualizan las dos.
- **El texto del historial** para que un cambio de respuesta se lea claro ("Confirmaste salida tarde del 4 dic").

## Decisiones que tomé yo (revísalas al leer)

1. Agrandar los registros existentes (A) en vez de calcular en vivo (B).
2. Un solo mínimo para todas las partes y los descuentos: bajo el mínimo no cuenta ni a favor ni en contra.
3. El estado con tu empleador va por día, no por parte. La liquidación muestra el resultado por periodo.
4. Tu respuesta se puede cambiar. "No corresponde" queda visible y tachado.
5. Si una marca nueva cambia una parte, vuelve a "Por revisar" y muestra cuánto era antes.
6. La detección ya no escribe en la nota; la nota es tuya.
7. Hora extra redondeada al peso, valor calculado por minutos y minutos sacados de las horas sin segundos, para que todo se pueda revisar a mano. Las horas van con 2 decimales, como en la liquidación.
8. Jornada "según la ley" por fecha, salvo que escribas la tuya. El sueldo va con "desde periodo", para que un aumento no cambie periodos anteriores.
9. El valor fijo de $5.000 por hora deja de usarse. Sin sueldo anotado no se muestra monto.
10. El PDF y el Excel del periodo muestran tu sueldo base dentro de la cuenta del valor hora, porque es lo que permite revisarla. Solo sale si tú generas el archivo.
11. Los registros antiguos aprobados o pagados cuentan como confirmados.
12. Cerrar un periodo con partes por revisar pregunta antes. Agregar a mano un día que ya tiene excedente detectado avisa que lo reemplaza.
13. La notificación y los textos dicen "excedente". "Hora extra" queda solo para el valor en pesos.
14. Este borrador vive fuera del repositorio hasta que lo apruebes. Ahí pasa a `docs/superpowers/specs/2026-12-04-excedentes-design.md`.

## Respondido

**¿Los atrasos y las colaciones largas se restan?** Alejandro: "Depende siempre porque a veces te piden que entres antes así que pon si apruebo o no mejor". Cada descuento lleva su propio sí o no, como las partes.
