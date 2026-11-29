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
