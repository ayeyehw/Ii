const icons={
 semana:'<rect x="8" y="10" width="32" height="30" rx="5" fill="#fff"/><path d="M8 20h32M16 7v7M32 7v7"/><path d="M16 27h4m8 0h4m-16 7h4m8 0h4"/>',
 horas:'<circle cx="24" cy="25" r="17" fill="#fff"/><path d="M24 14v12l8 5M19 5h10"/><path d="m37 9 4 4"/>',
 historial:'<path d="M10 24a14 14 0 1 0 4-10"/><path d="M9 8v8h8"/><path d="M24 16v9l6 4"/>',
 comunidad:'<rect x="6" y="9" width="28" height="23" rx="8" fill="#fff"/><path d="m13 32-3 7 12-7M36 20h1a6 6 0 0 1 6 6v10l-7-3h-8" fill="#fff"/><circle cx="14" cy="21" r="1"/><circle cx="21" cy="21" r="1"/><circle cx="28" cy="21" r="1"/>',
 conexiones:'<path d="M17 17h-4a9 9 0 0 0 0 18h8a9 9 0 0 0 9-9M31 31h4a9 9 0 0 0 0-18h-8a9 9 0 0 0-9 9M17 26l14-9"/>'
};
for(const button of document.querySelectorAll('.sidebar [data-page]')){const span=button.querySelector('span');span.innerHTML='<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[button.dataset.page]+'</svg>';button.title=button.textContent.trim();}
function paint(){document.querySelectorAll('.sidebar [data-page]').forEach(b=>b.setAttribute('aria-current',b.classList.contains('active')?'page':'false'));}
new MutationObserver(paint).observe(document.querySelector('#view'),{childList:true});paint();
// En pantallas grandes la barra flotante se esconde al bajar y vuelve al subir (o al llegar al final),
// para no tapar el contenido mientras lees.
if(matchMedia('(min-width:651px)').matches){let last=scrollY,ticking=false;addEventListener('scroll',()=>{if(ticking)return;ticking=true;requestAnimationFrame(()=>{const y=scrollY,bottom=innerHeight+y>=document.documentElement.scrollHeight-80;document.body.classList.toggle('nav-hidden',y>last&&y>120&&!bottom);last=y;ticking=false;});},{passive:true});}
