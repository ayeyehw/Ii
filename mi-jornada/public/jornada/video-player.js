// Video de presentación: se reproduce desde YouTube (no listado). La app solo guarda los enlaces.
const VIDEOS={movil:'DWGJz3Sk2YA',pc:'xWJJgGVpCpk'}; // IDs de YouTube (no listados)
const ICON_PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5Z" fill="currentColor"/></svg>';
export function openVideo(){
 if(document.querySelector('.vp-root'))return;
 const wide=matchMedia('(min-width: 900px) and (orientation: landscape)').matches&&VIDEOS.pc;
 const id=wide?VIDEOS.pc:VIDEOS.movil;
 const root=document.createElement('div');root.className='vp-root'+(wide?' is-wide':'');root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Video de presentación de Mi Jornada');
 root.innerHTML=`<button class="vp-close" type="button" aria-label="Cerrar video">×</button><div class="vp-frame"><iframe src="https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1&rel=0&modestbranding=1&origin=${encodeURIComponent(location.origin)}" title="Mi Jornada en 45 segundos" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; web-share" allowfullscreen></iframe></div><a class="vp-open-yt" href="https://youtu.be/${id}" target="_blank" rel="noopener">¿No se ve? Abrir en YouTube</a>`;
 const close=()=>{root.classList.add('is-closing');setTimeout(()=>{root.remove();document.body.classList.remove('vp-open');},220);document.removeEventListener('keydown',onKey);};
 const onKey=e=>{if(e.key==='Escape')close();};
 root.querySelector('.vp-close').onclick=close;root.addEventListener('click',e=>{if(e.target===root)close();});document.addEventListener('keydown',onKey);
 document.body.append(root);document.body.classList.add('vp-open');root.querySelector('.vp-close').focus();
}
export const videoButton=(label='Ver el video (45 s)',cls='video-link')=>`<button type="button" class="${cls}" data-video>${ICON_PLAY}<span>${label}</span></button>`;
document.addEventListener('click',e=>{const t=e.target.closest?.('[data-video]');if(t){e.preventDefault();openVideo();}});

// Intro de la primera visita: pantalla breve con el logo y "Ver la intro" (el toque permite reproducir con sonido).
const LOGO='<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="6" y="12" width="108" height="104" rx="30" fill="#8fbf55"/><rect x="6" y="4" width="108" height="104" rx="30" fill="#c8f26b"/><text x="60" y="79" text-anchor="middle" font-family="DM Sans,system-ui,sans-serif" font-size="60" font-weight="800" fill="#101b35" letter-spacing="-4">mj</text></svg>';
export function maybeIntro(){
 let seen=false;
 try{const demo=sessionStorage.getItem('mj-demo')==='1';seen=demo?sessionStorage.getItem('mj-intro-demo')==='ok':localStorage.getItem('mj-intro-video-1')==='ok';if(demo)sessionStorage.setItem('mj-intro-demo','ok');else localStorage.setItem('mj-intro-video-1','ok');}catch{}
 if(seen||document.querySelector('.vp-root'))return;
 const gate=document.createElement('div');gate.className='vp-root vp-gate';gate.setAttribute('role','dialog');gate.setAttribute('aria-modal','true');gate.setAttribute('aria-label','Intro de Mi Jornada');
 gate.innerHTML=`<div class="vp-gate-card"><div class="vp-gate-logo">${LOGO}</div><p class="vp-gate-kicker">Bienvenido/a a Mi Jornada</p><h2>Mira cómo funciona en 45 segundos</h2><div class="vp-gate-actions"><button type="button" class="vp-gate-play">${ICON_PLAY}<span>Ver la intro</span></button><button type="button" class="vp-gate-skip">Saltar</button></div></div>`;
 const close=()=>{gate.classList.add('is-closing');setTimeout(()=>{gate.remove();document.body.classList.remove('vp-open');},220);};
 gate.querySelector('.vp-gate-play').onclick=()=>{gate.remove();openVideo();};
 gate.querySelector('.vp-gate-skip').onclick=close;
 gate.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
 document.body.append(gate);document.body.classList.add('vp-open');gate.querySelector('.vp-gate-play').focus();
}
