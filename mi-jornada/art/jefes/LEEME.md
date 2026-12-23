# Jefes del descenso
El Rey Huesardo (Cripta), el Cabo Torreón (Fortaleza) y el Chef Tizón (Infierno). Personajes propios, modelados por código en Blender.
- `jefes.py`: cuerpos, dos fases, retratos y lo que tiran. `python3 jefes.py <rey|torre|chef><1|2|r> lado <carpeta>`; con `SOLO=salto,muere` dibuja solo esas animaciones.
- `pixelar.py <carpeta> public/jornada/calabozo/jefes`: baja todo a pixel. Cuadros de 80×72, pies en (40, 58), mirando a la derecha.
- Cómo piensan, qué dicen y cómo se dibujan: `lib/calabozo-jefes.mjs`. Kiki tiene lo suyo en `../catedral/`.

## Rey Huesardo rehecho
- El Rey usa cuadros más grandes que los demás: 128×116, pies en (64, 92).
- `rey-cosas.py`: las manos, la tumba, el trono, el perrito (filas 33 a 35 de `plaza/mascotas.png`) y el ícono del trono para la casa. Una pasada por cosa con `SOLO=mano|tumba|trono|perro|icono`; `bajar <carpeta> <salida>` las pasa a pixel.
- La pelea vive en `lib/calabozo-rey.mjs`; lo que suelta cada jefe, en `lib/plaza-trofeos.mjs`.

## Pollo de Hule (jefe semanal del Nido)
- `pollo.py <pollo1|pollo2|cosas> lado <carpeta>`: normal, furia, y los polluelos calavera con lo que deja al saltar. Cinco direcciones por animación; las de la izquierda se espejan.
- `pollo-pixelar.py <carpeta> public/jornada/plaza/pollo`: cuadros de 92×120, pies en (46, 102).
- Las reglas viven en `lib/plaza-jefe.mjs` y cómo se dibuja en `public/jornada/plaza-pollo.mjs`. Reemplaza el arte prestado que había en `plaza/temporal/`.

## Cabo Torreón rehecho
- Cuadros de 128×116 como el Rey, con la fila nueva `muralla` (pega con los puños y suben las murallas).
- `muralla.py <salida>`: los bloques del laberinto, uno por combinación de vecinos y cuatro estados.
- La pelea vive en `lib/calabozo-torre.mjs`: planos del laberinto, desfiles y cómo se dibujan.
