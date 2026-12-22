# Jefes del descenso
El Rey Huesardo (Cripta), el Cabo Torreón (Fortaleza) y el Chef Tizón (Infierno). Personajes propios, modelados por código en Blender.
- `jefes.py`: cuerpos, dos fases, retratos y lo que tiran. `python3 jefes.py <rey|torre|chef><1|2|r> lado <carpeta>`; con `SOLO=salto,muere` dibuja solo esas animaciones.
- `pixelar.py <carpeta> public/jornada/calabozo/jefes`: baja todo a pixel. Cuadros de 80×72, pies en (40, 58), mirando a la derecha.
- Cómo piensan, qué dicen y cómo se dibujan: `lib/calabozo-jefes.mjs`. Kiki tiene lo suyo en `../catedral/`.
