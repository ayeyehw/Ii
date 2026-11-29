// Video de presentación: se reproduce desde YouTube (no listado). La app solo guarda los enlaces.
const VIDEOS={movil:'DWGJz3Sk2YA',pc:'xWJJgGVpCpk'}; // IDs de YouTube (no listados)
const ICON_PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5Z" fill="currentColor"/></svg>';
export function openVideo(){
 if(document.querySelector('.vp-root'))return;
 const wide=matchMedia('(min-width: 900px) and (orientation: landscape)').matches&&VIDEOS.pc;
 const id=wide?VIDEOS.pc:VIDEOS.movil;
 const root=document.createElement('div');root.className='vp-root'+(wide?' is-wide':'');root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Video de presentación de Mi Jornada');
 root.innerHTML=`<button class="vp-close" type="button" aria-label="Cerrar video">×</button><div class="vp-frame"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&modestbranding=1" title="Mi Jornada en 45 segundos" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`;
 const close=()=>{root.classList.add('is-closing');setTimeout(()=>{root.remove();document.body.classList.remove('vp-open');},220);document.removeEventListener('keydown',onKey);};
 const onKey=e=>{if(e.key==='Escape')close();};
 root.querySelector('.vp-close').onclick=close;root.addEventListener('click',e=>{if(e.target===root)close();});document.addEventListener('keydown',onKey);
 document.body.append(root);document.body.classList.add('vp-open');root.querySelector('.vp-close').focus();
}
export const videoButton=(label='Ver el video (45 s)',cls='video-link')=>`<button type="button" class="${cls}" data-video>${ICON_PLAY}<span>${label}</span></button>`;
document.addEventListener('click',e=>{const t=e.target.closest?.('[data-video]');if(t){e.preventDefault();openVideo();}});
