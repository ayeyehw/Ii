# Galaxia de notas

Un entorno tipo Obsidian en un solo archivo HTML: notas en Markdown con `[[enlaces]]`
y una vista de grafo 3D tipo galaxia.

Abre `index.html` en el navegador (no necesita servidor ni instalación).

## Qué hace

- Cada nota es una estrella; cada `[[enlace]]` es una conexión.
- Los enlaces a notas que no existen salen como estrellas apagadas; clic y se crean.
- Las `#etiquetas` dan color a cada constelación y sirven de filtro.
- Editor Markdown con modo lectura, enlaces entrantes (backlinks), buscador,
  renombrar (actualiza los enlaces en todas las notas) e importar archivos `.md`.
- Las notas se guardan en el `localStorage` del navegador.

## Código abierto usado

- [3d-force-graph](https://github.com/vasturiano/3d-force-graph) (MIT): grafo de fuerzas en 3D.
- [three.js](https://github.com/mrdoob/three.js) (MIT): render WebGL, estrellas y brillo.

Si prefieres una app completa ya hecha, alternativas open source a Obsidian con grafo:
Logseq, Foam (VS Code), SilverBullet, Quartz (publicar notas como web) y TriliumNext.
