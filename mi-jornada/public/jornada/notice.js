// Aviso de mudanza: Mi Jornada pasó de chatgpt.site a app.mijornada.workers.dev.
const KEY='mj-aviso-mudanza-1';
let hidden=false;try{hidden=localStorage.getItem(KEY)==='ok';}catch{}
const fromOld=/chatgpt\.site/.test(document.referrer)||new URLSearchParams(location.search).get('desde')==='antigua';
let demo=false;try{demo=sessionStorage.getItem('mj-demo')==='1';}catch{}
if(!demo&&(!hidden||fromOld)){
 const el=document.createElement('aside');el.className='move-notice';el.setAttribute('role','status');
 el.innerHTML='<span class="move-notice-icon" aria-hidden="true">📦</span><div><strong>Mi Jornada se cambió de lugar</strong><p>Esta es la nueva dirección: <b>app.mijornada.workers.dev</b>. Guárdala en favoritos o vuelve a añadirla a tu pantalla de inicio. Si ves alguna falla estos días, es por el cambio y ya la estamos corrigiendo.</p></div><button type="button" aria-label="Cerrar aviso">Entendido</button>';
 el.querySelector('button').onclick=()=>{try{localStorage.setItem(KEY,'ok');}catch{}el.remove();};
 document.body.append(el);
 if(fromOld){const p=new URLSearchParams(location.search);p.delete('desde');history.replaceState(null,'',location.pathname+(p.size?'?'+p:'')+location.hash);}
}
