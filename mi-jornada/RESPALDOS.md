# Respaldos y estado del sistema

## Copia de seguridad semanal
- Cada domingo ~04:23 (hora de Chile) una tarea programada exporta la base D1 `mijornada-db`
  y la sube comprimida (`mijornada-db-AAAA-MM-DD.sql.gz`) a la carpeta de Drive
  **"Mi Jornada — respaldos automáticos"**. Se conservan las 12 más recientes.
- Contiene datos personales de los usuarios. Los tokens de Gmail van cifrados y no sirven
  sin el secreto `GMAIL_VAULT_KEY` del Worker.

### Restaurar (solo en una emergencia)
```bash
gunzip mijornada-db-AAAA-MM-DD.sql.gz
npx wrangler d1 create mijornada-db-restaurada
npx wrangler d1 execute mijornada-db-restaurada --remote --file mijornada-db-AAAA-MM-DD.sql
```
Luego cambia `database_id` en `vite.config.ts` por el de la base restaurada y vuelve a publicar
(`npm run deploy`). Cloudflare además guarda unos días de historial (D1 Time Travel):
`npx wrangler d1 time-travel restore mijornada-db --timestamp=<fecha ISO>`.

## La Plaza (Durable Object `PlazaRoom`)
- No está en D1, así que el respaldo diario de la base **no la incluye**.
- Se guarda en el almacenamiento del Durable Object (SQLite):
  - Perfiles `pl:<owner>`: monedas, personajes y aspecto.
  - `world`: ítems del suelo, incluidos los ejemplares soltados y la espada en la piedra.
  - Tabla `items(uid, owner, data)`: un objeto por fila, con su historial en `data`.
  - Tabla `serials(tpl, n)`: el último número de serie de cada plantilla. Así los únicos nunca se repiten.
  - Tabla `casas(id, owner, data)`: la casa de cada persona (nombre de pila, abierta o cerrada, corazones). Sus muebles, paredes y suelos son filas de `items` con lugar `casa`, `pared` o `piso`.
- Cloudflare guarda 30 días de historial de los Durable Objects con SQLite (Point-in-Time Recovery). Se restaura desde el código con `ctx.storage.getBookmarkForTime()` y `onNextSessionRestoreBookmark()`.
- El chat de la plaza nunca se guarda.
- Libro de visitas (`/jornada/visitas.html`, solo la cuenta de `ADMIN_OWNER_ID`): tablas `visitas_dia` (minutos por persona y día) y `visitas_gente` (piso más hondo y últimas muertes) en la misma base del objeto. Se crean solas al publicar: no hay migración de D1. Se borran con la cuenta de cada persona.

## Modelos 3D de la casa
- Los muebles básicos (cama de campamento, mesa, silla, repisa, baúl, lámpara de mesa, tazón, planta chica, alfombra trenzada y cuadro) se modelan en Blender con los scripts de `arte/blender/`. Los del catálogo (Gato, Musgo, Gallina) se hacen en código en `public/jornada/casa/muebles3d.js`.
- Rehacer un modelo:
  1. Exportar el `.glb` con Blender en modo fondo: `blender -b -P arte/blender/basicos.py -- /tmp/basicos` (mesa, lámpara de mesa y tazón), `basicos2.py -- /tmp/basicos` (los otros seis) o `cama_campamento.py -- /tmp/cama_campamento.glb`. Cada script imprime sus medidas.
  2. Empacarlo como módulo: `python3 arte/blender/empacar.py /tmp/basicos/mesa.glb public/jornada/casa/modelos/mesa.glb.js` (necesita Pillow). Las texturas pixel quedan aparte y la casa las arma con filtro NEAREST.
  3. Correr `npm test`: `tests/casa-muebles.test.mjs` revisa que cada mueble quepa en sus casillas en las cuatro vistas, la altura del asiento y del respaldo contra el personaje, el largo de la cama y que lo chico quepa en el hoyo de cualquier mesa, e imprime la tabla de medidas.
- three.js va copiado en `public/jornada/vendor/three/` (r170, con su licencia MIT): solo `three.module.js` y los complementos que usa la casa.


## Íconos de la Mochila de la casa
- `public/jornada/casa/iconos.png` y `iconos.json` (rectángulos por plantilla) salen de los modelos 3D, con los scripts de `arte/iconos/`:
  1. `node arte/iconos/fotos-iconos.cjs <carpeta de la demo> <fotos>`: saca una foto de 256 px de cada mueble desde la demo de la casa.
  2. `node arte/iconos/pixelar.cjs <fotos> 30 0.3`: pasa cada foto a pixel (30 px de alto, contorno ciruela).
  3. `node arte/iconos/atlas.cjs <fotos>/px public/jornada/casa`: arma `iconos.png` y `iconos.json`.
- Los scripts usan el núcleo de pixel de la habilidad Codixel (`pixel.js`); la ruta va al principio de `pixelar.cjs` y `atlas.cjs`.
- Al agregar un mueble al catálogo hay que rehacer los íconos: `tests/casa-escena.test.mjs` no lo revisa, pero la Mochila muestra una ranura vacía si falta.
## Avisos de fallos
- Cada 30 min el cron revisa todas las conexiones de Gmail (`lib/health.mjs`).
- Problemas detectados: hay que reconectar Gmail, error de sincronización, más de 3 h sin
  sincronizar, o **cambio de formato** de los correos de Breik/GeoVictoria.
- Avisa por notificación push a la cuenta del secreto `ADMIN_OWNER_ID` (activar notificaciones
  en *Conexiones* en el teléfono). El mismo problema no se repite el mismo día.
- Panel "Estado del sistema" en *Conexiones*, visible solo para esa cuenta.

## Secretos del Worker (`wrangler secret put`)
`GOOGLE_CLIENT_SECRET`, `GMAIL_VAULT_KEY`, `GMAIL_JOB_TOKEN`, `VAPID_PRIVATE_JWK`, `ADMIN_OWNER_ID`.
No regenerar `GMAIL_VAULT_KEY`: invalidaría todas las conexiones de Gmail guardadas.
