# Sincronización desatendida de Mi Jornada
El endpoint POST /api/gmail/run sincroniza únicamente las cuentas que autorizaron acceso persistente a Gmail. Lee correos de Breik y GeoVictoria, conserva entradas manuales y no envía ni modifica correos.
1. Leer get_site del project_id de hosting.json. Obtener el token de servicio actual solo en memoria; nunca imprimirlo ni guardarlo.
2. Usar el token de servicio de ese mismo sitio en OAI-Sites-Authorization: Bearer <token> y X-Jornada-Job-Token: <token>. Hacer POST HTTPS a la URL publicada + /api/gmail/run. Sin identidad de visitante inventada.
3. Leer el JSON devuelto. El servidor valida un secreto independiente de las sesiones de visitantes, renueva los tokens de Google cifrados y guarda los cambios por propietario con control de revisión. No republiques para actualizar datos.
4. Si no hay conexiones autorizadas, no cambiar nada ni repetir avisos. Si no hay novedades, permanecer en silencio. Avisar solo de un fallo relevante o necesidad de reconectar Google. No exponer cuentas ajenas ni correos.
El secreto runtime GMAIL_JOB_TOKEN está configurado con el token de servicio existente. Si el propietario rota ese token, actualizar el secreto runtime y volver a desplegar; no rotarlo durante una ejecución normal.
La autorización persistente requiere configurar en Google Cloud la URI publicada /api/gmail/callback, guardar el secreto de cliente dentro de Conexiones y autorizar Gmail. Las credenciales no van en el respaldo ni en este archivo.
