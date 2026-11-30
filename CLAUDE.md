# Memoria del proyecto — Portafolio de Alejandro Sanchez

> Claude: lee esto antes de empezar. Responde SIEMPRE en español (Alejandro escribe desde el celular, en español).
> Actualiza este archivo cuando se tome una decisión importante.

## Quién es y qué vende
- **Alejandro Sanchez**, diseñador de marca + marketing. Clientes en **Brasil, Latinoamérica y EE. UU.**; habla **español, portugués e inglés**.
- Nicho: **marcas de comida** (cafeterías, pastelerías, hamburgueserías), con personajes de marca. Usa IA para producir.
- Objetivo: conseguir clientes que paguen, sobre todo **marketing mensual** (ingreso recurrente).
- Contacto (ya es público en el sitio): ver `EMAIL` y `WHATSAPP` en `portfolio/constants.ts`.

## Proyectos reales (en el portafolio)
- **Mimi Café** (Itajubá, Brasil): **es el negocio de su mamá** → contarlo como "mi primer proyecto fue la cafetería de mi familia". No presentarlo como cliente externo. Resultado: **7.800 visualizaciones/mes en Instagram** (captura del panel: "7,8 mil visualizaciones en los últimos 30 días"; son VISUALIZACIONES, no visitas al perfil); él lleva su marketing (no cobra). Tiene video de fondo (rolinho de canela).
  - NO usar la pieza "cheesecake 2" (personaje feo + error "CABA MORDIDA").
- **Akiba Cookies**: marca de cookies con gato pastelero. Solo hay 1 imagen (logo). Falta año y más piezas.
- **Mi Jornada** (app web de turnos y horas, "proyecto propio"; **no mencionar IA/programado con IA** en el texto; sección con el mismo formato que las marcas: título "Tu marca también en la web" (kicker "Web y apps"), texto a la izquierda y video a la derecha): sección propia `components/app-showcase.tsx` (después de Proyectos) con demo interactiva hecha en HTML/CSS/JS `components/mijornada-demo.tsx` (Semana, Importar desde Gmail, Marcas, Horas extra, Cierre/Excel-PDF), datos de ejemplo. **Sin Capri** (ni mascota, ni juego, ni Mimikyu) y sin capturas; el sitio real (chatgpt.site) está bloqueado en este entorno.
  - Alejandro prefiere **video** (PC y celular según la pantalla): poner los mp4 en `portfolio/public/work/mijornada/` y sus rutas en `COPY.app.video` (`desktop` horizontal, `mobile` vertical) → reemplaza la demo automáticamente. Carpeta en Drive: "Mi Jornada — video de presentación" → ya están: `pc.mp4` (1280×720) y `movil.mp4` (720×1280), 45 s con música, empiezan en silencio con botón "Activar sonido". Botón "Probar la app" → https://app.mijornada.workers.dev/demo (`COPY.app.demoUrl`).
- Pendiente: **Macarons Café** (no se pudo descargar su imagen; pedir que la adjunte en el chat).

## Decisiones de diseño (no cambiar sin preguntar)
- Estilo **"menú de PS5"**: fondo negro vivo (luces azul/verde + partículas), efectos suaves y naturales.
- Paleta: **negro, azul (#2F6BFF), verde oscuro (#0F4D3A / #3FA37C)**. Nada rosa. Sin stickers ni letra a mano.
- Tipografía **Figtree**, un solo color para los textos (nada de letras multicolor).
- **Sin foto** por ahora. Redes sociales ocultas hasta tener los usuarios reales.
- Precios "desde": Identidad esencial **US$ 250**, Marca completa **US$ 600**, **Web para tu local US$ 300** (carta digital, QR, WhatsApp; enlace "Ver un ejemplo" → Mi Jornada), Redes mensual **US$ 250/mes** (a EE. UU. cotizar el doble). Apps a medida: cotización (en FAQ).
- **Web y apps:** Mi Jornada es la prueba de ese servicio (sección "Web y apps · Tu marca también en la web", botones "Quiero una web o app" [WhatsApp] y "Probar la app").
- **Competencia en Chile (Marketplace):** webs desde $10.000–$35.990 CLP con plantillas. No competir por precio: vender "la web de tu local con tu marca". Precios sugeridos para Chile (sin confirmar): web $119.990, marca + web $299.990. Idea: "te mostramos cómo se vería, sin costo".
- Estado: "Aceptando nuevos clientes".
- **Aviso Marketplace (`ad/`):** gancho: "La primera impresión de tu negocio ya no es tu local. Es tu web." **NO usar el gancho del 30% de las apps** (Alejandro solo hace la página, no es intermediario ni maneja pedidos/pagos). Webs para **cualquier tipo de negocio**; Hanami es solo el ejemplo. Sin precio en la imagen. Ejemplo = **Hanami Café** (marca ficticia de cafetería japonesa rosa, Barrio Italia; fotos CC0 en `ad/hanami/fotos/CREDITOS.json`), web real en `ad/hanami/index.html` (carta con pedido por WhatsApp, abierto ahora, temporada, tarjeta de sellos, mapa, QR). Vista: https://claude.ai/artifact/8fNS3zndaZ8YsbCHEYKuyz. Capturas: `node ad/shot-hanami.cjs`; aviso: `node ad/render.mjs <html> <nombre>` → PNG/JPG/PSD por capas.

## Prospectos (vistas previas gratis)
- **Sushi Azamy Rich** (@sushiazamyrich, Francisco Javier 20, Estación Central, 13:00–00:00, WhatsApp +56 9 9919 4596 / +56 9 4416 1461, delivery y retiro, también pollo asado). Web en `ad/azamy/index.html` — **v3 estilo callejero** (rojo #E3151C, negro, papel; Anton gigante + kanji Dela Gothic; SIN intro ni fuego: a Alejandro le parecieron horribles la v1/v2 con intro Remotion y fuego) ( carta = su catálogo de WhatsApp; pedido arma mensaje a su WhatsApp). Vista: https://claude.ai/artifact/5NKmtuVoWs3m5SLejjwGFj. Video celular: `node ad/video-azamy.cjs` (+ ffmpeg: intro con sonido + recorrido).
  - Animaciones: **intro y fuego hechos con Remotion** (`reel/src/azamy/`, `cd reel && REMOTION_BROWSER=... node render-azamy.mjs` → `out/azamy*.mp4`; fuego = shader WebGL en loop perfecto; sonidos ElevenLabs en `reel/public/azamy/`). La intro se abre con botón "Entrar" (el navegador exige un toque para el sonido). Alejandro NO quiere: contadores/cuentas regresivas, precios que suben, productos que vuelan al carrito, efectos "dopamínicos". Sí: movimiento natural y elegante.

## "Tu marca conmigo" (restaurante 3D conceptual)
- Marca ficticia **BRASA · Smash Burgers**, piezas provisionales dibujadas con canvas (`portfolio/lib/concept-art.ts`), escena Three.js (`portfolio/lib/restaurant.ts`), UI en `portfolio/components/concept.tsx`.
- Es solo un **esquema**: más adelante Alejandro hará el modelo en **Blender** → exportar `.glb` con objetos nombrados (letrero, pantalla_menu, individual, caja, bolsa…) y reemplazar la escena manteniendo puntos, tour y panel.
- Sus diseños reales se ponen en `CONCEPT.images` (`portfolio/constants.ts`).

## Estructura del repo (`ayeyehw/Ii`)
- Rama de trabajo: **`claude/beautiful-keller-5784yg`** (la rama principal solo tiene 2 videos de Vice City).
- `portfolio/` → sitio Next.js 12 + Tailwind + GSAP + Lenis. Todo el contenido (3 idiomas) está en **`portfolio/constants.ts`**.
  - Componentes: `components/` (header, hero, library [marcas], services, process, about [+FAQ], footer, background, boot, concept, float-wa).
  - Imágenes: `portfolio/public/work/<marca>/`.
- `reel/` → video promocional con **Remotion** (vertical 1080×1920, ES/PT/EN). Trata de **lo que hace Alejandro** (Mimi, Akiba, servicios, precios, WhatsApp), **no** del restaurante 3D.
  - Dos composiciones: **`TikTok`** (la principal: gancho "Le hice la marca a la cafetería de mi mamá… y pasó esto", cortes rápidos cada 14 frames, contador 7.800, Akiba, pregunta, CTA WhatsApp; **sin precios**, ~16 s) y `Reel` (presentación más tranquila, ~26 s).
  - Decisión: **no poner precios en videos** (van solo en el portafolio). Sin música incorporada: Alejandro agrega audio en tendencia (bajo) al subirlos.
  - **Voz y sonidos (ElevenLabs):** la clave está guardada en el entorno `Ii` (el proxy la inyecta; no está en el repo). Solo tiene permisos de voz y efectos (no de leer voces/cuenta) → usar IDs de voces estándar. Voz actual: "Liam" `TX3LPaxmHKxFdv7VOQHJ`.
    - Guion: `reel/scripts/voice-lines.json` → `bash reel/scripts/gen-voice.sh [voice_id]` (genera `public/voice/<lang>/*.mp3` + `timing.json`; luego normalizar con loudnorm). Efectos: `bash reel/scripts/gen-sfx.sh`.
    - Cada escena dura lo que su frase (`timeline()` en `reel/src/TikTok.tsx`). Render final normalizado a -14 LUFS.
  - **Openverse** (sonidos libres) también accesible en el entorno `Ii`: usar solo licencias CC0.
  - Render: `cd reel && COMP=TikTok REMOTION_BROWSER=<ruta a chrome-headless-shell> node render.mjs es,pt,en` → `reel/out/tiktok-*.mp4`.
  - En la nube: `ls -d /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell`.

## Segundo cerebro (Obsidian)
- Bóveda en `segundo-cerebro/` (abrir la carpeta como bóveda). Inicio: `00 Inicio/Inicio.md`; notas por proyecto, ventas, diseño, herramientas, diario, plantillas; mapa `.canvas`.
- Conversaciones completas en `Conversaciones/` (Mi Jornada desde Drive, limpiada; portafolio desde la sesión de Claude).
- Tema PS5 + animaciones suaves en `.obsidian/snippets/segundo-cerebro.css`. Complementos incluidos: Dataview, Homepage, Obsidian Git (pull al abrir y cada 10 min, commit+push cada 10 min). Notas cortas en `Decisiones/`. Alejandro lo instala con `Instalar segundo cerebro (Windows).bat` (clon parcial solo de esta carpeta) → si edita desde su PC, hacer `git pull` antes de tocar notas. **Actualizar el diario y las notas cuando haya avances** (p. ej. prospectos).

## Cómo publicar
- **Vista previa (Artifact):** https://claude.ai/artifact/SgqF9kkqPZ8JqpKhCtBFrE — compartido "cualquiera con el enlace".
  - Exportar: `bash portfolio/scripts/export-artifact.sh /tmp/portfolio-export` y publicar `site/page.html` con sus archivos (la carpeta `_next` se renombra a `nx` porque el servicio no acepta rutas que empiezan con `_`).
- **Sitio real:** pendiente publicarlo en **Vercel** (Root Directory = `portfolio`, rama de arriba) y comprar dominio propio. Se ofreció crear un PR a la rama principal.

## Pendientes de Alejandro
- Imagen de Macarons Café, más piezas de Akiba (y su año), usuarios de redes, testimonio de Mimi, publicar en Vercel + dominio.
- Estrategia de ventas acordada: 10 mensajes diarios por Instagram a negocios de comida (mensajes ya escritos en 3 idiomas), oferta de lanzamiento, enfocarse en planes mensuales.

## Notas técnicas
- Este entorno bloquea Instagram, Vercel y enlaces de CloudFront: pedir imágenes como adjuntos en el chat.
- Probar con Playwright (Chromium ya instalado). Para 3D en headless: `--use-gl=swiftshader --enable-webgl --ignore-gpu-blocklist`.
