# Mi Jornada · video de presentación

Video de 45 s (1920×1080, 30 fps) con narración, música y efectos. Las escenas están escritas
**una sola vez** en `shared/video.js` como funciones puras del tiempo, y se usan en dos versiones:

| Versión | Dónde | Para qué |
|---|---|---|
| JavaScript | `js/index.html` + `js/render-html.js` | Vista previa instantánea en el navegador, con sonido y barra para adelantar |
| Remotion | `remotion/` | Render final a MP4 con audio |

`createVideo(h)` recibe la función que crea elementos: en JS genera HTML, en Remotion es `React.createElement`.
Las animaciones (resortes, curvas, contadores) están en `shared/motion.js` y solo dependen del tiempo,
así que las dos versiones se ven idénticas fotograma a fotograma.

## Uso
```bash
npm install
npm run preview:js     # abre http://localhost:4321/js/index.html
npm run studio         # Remotion Studio para editar en vivo
npm run render         # out/mi-jornada.mp4
```
En entornos sin acceso a remotion.media, añade `--browser-executable=<ruta a chrome-headless-shell>`.

## Escenas (`SCENES` en shared/video.js)
1. Gancho · 2. El problema (correos y planillas) · 3. Revelación del logo · 4. Turnos automáticos
5. Horas al minuto · 6. La plata ($5.000/h extra) · 7. Avisos al celular · 8. Cierre

Audio en `public/audio`: narración (ElevenLabs, voz Sarah, español), música y efectos.
Los tiempos de cada sonido están en `CUES`; la música baja sola mientras habla la voz (`musicVolume`).
