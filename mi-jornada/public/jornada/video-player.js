// Video de presentación a pantalla completa (YouTube no listado). La app solo guarda los IDs.
// Arranca solo y sin sonido (los navegadores no permiten sonido sin un toque previo);
// el primer toque en cualquier parte activa el sonido. Se cierra solo al terminar.
const VIDEOS = {movil: 'DWGJz3Sk2YA', pc: 'xWJJgGVpCpk'};
const SPEAKER_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4Z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/></svg>';
const SPEAKER_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4Z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';

export function openVideo({withSound = false} = {}) {
  if (document.querySelector('.vp-root')) return;
  const landscape = innerWidth > innerHeight;
  const id = landscape ? VIDEOS.pc : VIDEOS.movil, ratio = landscape ? 16 / 9 : 9 / 16;
  const params = new URLSearchParams({autoplay: '1', mute: withSound ? '0' : '1', playsinline: '1', controls: '0', rel: '0', modestbranding: '1', iv_load_policy: '3', cc_load_policy: '0', cc_lang_pref: 'none', hl: 'es', disablekb: '1', fs: '0', enablejsapi: '1', origin: location.origin});
  const root = document.createElement('div');
  root.className = 'vp-root';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Video de presentación de Mi Jornada');
  root.innerHTML = `<div class="vp-cover"><iframe src="https://www.youtube.com/embed/${id}?${params}" title="Mi Jornada en 45 segundos" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture" tabindex="-1"></iframe></div>
    <div class="vp-tap" aria-hidden="true"></div>
    <button class="vp-skip" type="button">Saltar</button>
    <button class="vp-sound" type="button" aria-label="Activar sonido">${SPEAKER_OFF}</button>`;
  const frame = root.querySelector('iframe'), cover = root.querySelector('.vp-cover'), sound = root.querySelector('.vp-sound');

  // Tamaño del video según la pantalla.
  const fit = () => {
    // Lo más grande posible sin recortar (los bordes sobrantes quedan en negro).
    const w = innerWidth, h = innerHeight, wide = w / h > ratio;
    cover.style.width = (wide ? h * ratio : w) + 'px'; cover.style.height = (wide ? h : w / ratio) + 'px';
  };
  fit(); addEventListener('resize', fit);

  // Control del reproductor de YouTube por mensajes.
  const command = (func, args = []) => frame.contentWindow?.postMessage(JSON.stringify({event: 'command', func, args}), '*');
  const noCaptions = () => { command('setOption', ['captions', 'track', {}]); command('unloadModule', ['captions']); command('unloadModule', ['cc']); };
  let muted = !withSound;
  if (withSound) sound.classList.add('is-hidden');
  const unmute = () => { if (!muted) return; muted = false; command('unMute'); command('setVolume', [100]); command('playVideo'); sound.innerHTML = SPEAKER_ON; sound.setAttribute('aria-label', 'Sonido activado'); sound.classList.add('is-on'); setTimeout(() => sound.classList.add('is-hidden'), 1200); };
  const close = () => {
    root.classList.add('is-closing');
    removeEventListener('resize', fit); removeEventListener('message', onMessage); document.removeEventListener('keydown', onKey);
    setTimeout(() => { root.remove(); document.body.classList.remove('vp-open'); }, 350);
  };
  const onMessage = (e) => {
    if (!/youtube\.com$/.test(new URL(e.origin).hostname)) return;
    let data; try { data = JSON.parse(e.data); } catch { return; }
    if (data.event === 'onStateChange' && data.info === 0) close(); // terminó
    // Apagar subtítulos: YouTube los carga cuando empieza a reproducir, así que se insiste al arrancar.
    if (data.event === 'onReady' || (data.event === 'onStateChange' && data.info === 1) || data.event === 'onApiChange') noCaptions();
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); else unmute(); };
  addEventListener('message', onMessage);
  frame.addEventListener('load', () => { let n = 0; const ping = () => { frame.contentWindow?.postMessage(JSON.stringify({event: 'listening', id: 'mj-intro'}), '*'); if (++n < 8) setTimeout(ping, 400); }; ping(); setTimeout(noCaptions, 1500); setTimeout(noCaptions, 3500); });
  root.querySelector('.vp-tap').addEventListener('pointerdown', unmute);
  sound.addEventListener('click', unmute);
  root.querySelector('.vp-skip').addEventListener('click', (e) => { e.stopPropagation(); close(); });
  document.addEventListener('keydown', onKey);
  document.body.append(root);
  document.body.classList.add('vp-open');
}

// Primera visita: el video aparece solo (una vez por dispositivo; en la demo, una vez por sesión).
export function maybeIntro() {
  let seen = false;
  try {
    const demo = sessionStorage.getItem('mj-demo') === '1';
    seen = demo ? sessionStorage.getItem('mj-intro-demo') === 'ok' : localStorage.getItem('mj-intro-video-1') === 'ok';
    if (demo) sessionStorage.setItem('mj-intro-demo', 'ok'); else localStorage.setItem('mj-intro-video-1', 'ok');
  } catch {}
  if (!seen) openVideo();
}

const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5Z" fill="currentColor"/></svg>';
export const videoButton = (label = 'Ver el video (45 s)', cls = 'video-link') => `<button type="button" class="${cls}" data-video>${ICON_PLAY}<span>${label}</span></button>`;
document.addEventListener('click', (e) => { const t = e.target.closest?.('[data-video]'); if (t) { e.preventDefault(); openVideo({withSound: true}); } });
