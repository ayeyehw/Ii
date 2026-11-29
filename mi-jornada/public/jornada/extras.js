// Notificaciones, calendario suscribible y modo sin conexión.
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let admin=null;
let push={ready:false,publicKey:'',devices:0,subscribed:false,supported:false,loaded:false},calendarUrl=null,calendarLoaded=false,render=()=>{},toast=()=>{};
const isDemo=()=>{try{return sessionStorage.getItem('mj-demo')==='1';}catch{return false;}};
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent),standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;

// ---------- service worker ----------
let registration=null;
export async function initExtras(options){
 render=options.render;toast=options.toast;
 if('serviceWorker' in navigator&&!isDemo()){try{registration=await navigator.serviceWorker.register('/jornada/sw.js',{scope:'/jornada/'});}catch(e){console.warn('SW',e);}}
 push.supported=!!(registration&&'PushManager' in window&&'Notification' in window);
 await Promise.all([loadPush(),loadCalendar(),loadAdmin()]);render();
 welcome();
 window.addEventListener('online',paintOffline);window.addEventListener('offline',paintOffline);paintOffline();
}
export function clearOfflineData(){navigator.serviceWorker?.controller?.postMessage('clear-data');}

// ---------- sin conexión ----------
function paintOffline(){let el=$('#offlineBanner');if(navigator.onLine){el?.remove();return;}if(!el){el=document.createElement('div');el.id='offlineBanner';el.className='offline-banner';el.setAttribute('role','status');el.textContent='Sin conexión · estás viendo tus últimos datos guardados. Los cambios se podrán guardar cuando vuelva la señal.';document.body.append(el);}}

// ---------- notificaciones ----------
async function loadPush(){
 if(isDemo()){push={...push,ready:true,loaded:true,supported:true};return;}
 try{const r=await fetch('/api/push',{cache:'no-store'});if(r.ok){const d=await r.json();push={...push,...d,loaded:true};}}catch{}
 try{const sub=await registration?.pushManager.getSubscription();push.subscribed=!!sub;}catch{}
}
const keyBytes=b64=>{const s=atob(b64.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((b64.length+3)%4));return Uint8Array.from(s,c=>c.charCodeAt(0));};
async function enablePush(){
 if(isDemo()){push.subscribed=true;render();toast('En la demostración las notificaciones son de ejemplo.');return;}
 if(ios&&!standalone){toast('En iPhone, primero añade Mi Jornada a tu pantalla de inicio (Compartir → Añadir a pantalla de inicio) y ábrela desde ahí.');return;}
 const permission=await Notification.requestPermission();
 if(permission!=='granted'){toast(permission==='denied'?'Bloqueaste las notificaciones. Actívalas en los ajustes del navegador para Mi Jornada.':'No se activaron las notificaciones.');return;}
 const sub=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:keyBytes(push.publicKey)});
 const r=await fetch('/api/push',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({subscription:sub.toJSON()})});
 if(!r.ok)throw Error((await r.json()).error||'No se pudo activar.');
 push.subscribed=true;await loadPush();render();toast('Notificaciones activadas en este dispositivo.');
}
async function disablePush(){
 if(isDemo()){push.subscribed=false;render();return;}
 const sub=await registration?.pushManager.getSubscription();
 if(sub){await fetch('/api/push',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({endpoint:sub.endpoint})}).catch(()=>{});await sub.unsubscribe();}
 push.subscribed=false;await loadPush();render();toast('Notificaciones desactivadas en este dispositivo.');
}
async function testPush(){
 if(isDemo()){toast('🔔 Así se vería: "Llegó tu horario · 5 turnos desde el lunes".');return;}
 const r=await fetch('/api/push',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'test'})}),d=await r.json();
 toast(r.ok&&d.sent?'Notificación de prueba enviada.':'No llegó la prueba. Desactiva y vuelve a activar las notificaciones.');
}
export function notificationsHtml(){
 const p=push;let body;
 if(!p.loaded)body='<p class="muted">Cargando…</p>';
 else if(!p.ready)body='<p class="muted">Las notificaciones se están terminando de configurar.</p>';
 else if(ios&&!standalone&&!isDemo())body='<p class="muted">En iPhone las notificaciones funcionan con la app instalada: en Safari toca <b>Compartir → Añadir a pantalla de inicio</b>, abre Mi Jornada desde ese icono y vuelve aquí.</p>';
 else if(!p.supported)body='<p class="muted">Este navegador no admite notificaciones. Prueba con Chrome, Edge, Firefox o Safari actualizado.</p>';
 else if(p.subscribed)body=`<p class="muted">Activas en este dispositivo${p.devices>1?` (y en ${p.devices-1} más)`:''}. Te avisamos cuando:</p><ul class="notify-list"><li>Llega tu horario nuevo de Breik.</li><li>Tu turno empezó y no vemos tu marca de entrada.</li><li>Terminó tu turno y falta la marca de salida.</li></ul><div class="button-row"><button class="secondary" id="pushTest">Enviar una prueba</button><button class="text-button" id="pushOff">Desactivar en este dispositivo</button></div>`;
 else body='<p class="muted">Recibe un aviso cuando llegue tu horario y si olvidas marcar entrada o salida.</p><div class="button-row"><button class="primary" id="pushOn">Activar notificaciones</button></div>';
 return `<section class="connection" id="notificationsPanel"><div class="connection-label"><div><div class="eyebrow">EN TU CELULAR</div><h2>Notificaciones</h2></div><span class="pill ${p.subscribed?'':'neutral'}">${p.subscribed?'Activas':'Apagadas'}</span></div>${body}</section>`;
}

// ---------- calendario ----------
async function loadCalendar(){
 if(isDemo()){calendarUrl=location.origin+'/api/calendar?t=ejemplo-demo-sin-datos-reales';calendarLoaded=true;return;}
 try{const r=await fetch('/api/calendar',{cache:'no-store'});if(r.ok)calendarUrl=(await r.json()).url;}catch{}calendarLoaded=true;
}
async function createCalendar(renew=false){
 if(isDemo()){toast('En la demostración el enlace es de ejemplo.');return;}
 if(renew&&!confirm('Se creará un enlace nuevo y el anterior dejará de funcionar en los calendarios donde lo hayas añadido. ¿Continuar?'))return;
 const r=await fetch('/api/calendar',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}),d=await r.json();
 if(!r.ok){toast(d.error||'No se pudo crear el enlace.');return;}calendarUrl=d.url;render();toast(renew?'Enlace renovado.':'Enlace creado.');
}
export function calendarHtml(){
 const url=calendarUrl,webcal=url?.replace(/^https:/,'webcal:'),google=url?'https://calendar.google.com/calendar/r?cid='+encodeURIComponent(webcal):'';
 const body=!calendarLoaded?'<p class="muted">Cargando…</p>':url?`<p class="muted">Tus turnos aparecen solos en el calendario del teléfono y se actualizan cuando cambian. Incluye un recordatorio 1 hora antes.</p><div class="button-row"><a class="primary" href="${esc(webcal)}">Añadir al iPhone / Mac</a><a class="secondary" href="${esc(google)}" target="_blank" rel="noopener">Añadir a Google Calendar</a><button class="secondary" id="calCopy">Copiar enlace</button></div><p class="helper">Es un enlace privado: quien lo tenga puede ver tus turnos (no tus marcas ni horas extra). <button class="text-button" id="calRenew">Renovar enlace</button></p>`:`<p class="muted">Ve tus turnos en el calendario de tu iPhone o en Google Calendar, con recordatorio antes de cada turno.</p><div class="button-row"><button class="primary" id="calCreate">Crear mi enlace de calendario</button></div>`;
 return `<section class="connection" id="calendarPanel"><div class="connection-label"><div><div class="eyebrow">CALENDARIO</div><h2>Tus turnos en el calendario</h2></div></div>${body}</section>`;
}

export function bindExtras(){
 bindAdmin();
 const run=fn=>async e=>{const b=e.currentTarget;b.disabled=true;try{await fn();}catch(err){toast(err.message||'No se pudo completar.');}finally{b.disabled=false;}};
 if($('#pushOn'))$('#pushOn').onclick=run(enablePush);
 if($('#pushOff'))$('#pushOff').onclick=run(disablePush);
 if($('#pushTest'))$('#pushTest').onclick=run(testPush);
 if($('#calCreate'))$('#calCreate').onclick=run(()=>createCalendar(false));
 if($('#calRenew'))$('#calRenew').onclick=run(()=>createCalendar(true));
 if($('#calCopy'))$('#calCopy').onclick=run(async()=>{await navigator.clipboard.writeText(calendarUrl);toast('Enlace copiado.');});
}

// ---------- estado del sistema (solo administración) ----------
async function loadAdmin(){if(isDemo())return;try{const r=await fetch('/api/admin',{cache:'no-store'});if(r.ok){const d=await r.json();admin=d.admin?d:null;}}catch{}}
export function adminHtml(){
 if(!admin)return '';
 const ago=m=>m===null?'nunca':m<60?`hace ${m} min`:m<1440?`hace ${Math.round(m/60)} h`:`hace ${Math.round(m/1440)} d`;
 const rows=admin.people.map(p=>`<li class="health-row ${p.problem?'is-bad':''}"><span><b>${esc(p.name||p.email)}</b><small>${esc(p.email)}</small></span><span>${p.problem?esc(p.problem.text):'✓ '+ago(p.minutesAgo)}</span></li>`).join('');
 const ok=!admin.problems.length;
 return `<section class="connection" id="adminPanel"><div class="connection-label"><div><div class="eyebrow">SOLO TÚ VES ESTO</div><h2>Estado del sistema</h2></div><span class="pill ${ok?'':'neutral'}">${ok?'Todo bien':admin.problems.length+' con problemas'}</span></div><p class="muted">${admin.users} persona${admin.users===1?'':'s'} registrada${admin.users===1?'':'s'} · ${admin.connected} con Gmail conectado. Si algo falla te llega una notificación (actívalas abajo en este dispositivo). Copia de seguridad: cada domingo en tu Drive, carpeta "Mi Jornada — respaldos automáticos".</p><ul class="health-list">${rows||'<li class="health-row"><span>Aún no hay cuentas conectadas.</span></li>'}</ul>${admin.feedback?.length?`<h3 class="health-sub">Reportes recientes</h3><ul class="health-list">${admin.feedback.map(f=>`<li class="health-row"><span><b>${esc(f.name||f.email||'Alguien')}</b><small>${esc(new Date(f.created_at).toLocaleString('es-CL',{timeZone:'America/Santiago',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}))}${f.page?' · '+esc(f.page):''}</small></span><span class="feedback-text">${esc(f.body)}</span></li>`).join('')}</ul>`:''}<div class="button-row"><button class="secondary" id="adminRefresh">Actualizar estado</button></div></section>`;
}
export function bindAdmin(){if($('#adminRefresh'))$('#adminRefresh').onclick=async e=>{e.currentTarget.disabled=true;await loadAdmin();render();};}

// ---------- bienvenida (una sola vez por dispositivo) ----------
function welcome(){
 let seen=false;try{seen=localStorage.getItem('mj-bienvenida-1')==='ok';}catch{}if(seen||isDemo())return;
 const d=document.createElement('dialog');d.className='welcome-dialog';d.setAttribute('aria-labelledby','welcomeTitle');
 d.innerHTML=`<div class="eyebrow">BIENVENIDO/A A MI JORNADA</div><h2 id="welcomeTitle">Así funciona</h2><ol class="welcome-steps"><li><b>📅 Tus turnos y marcas llegan solos</b><span>Leemos tus correos de Breik y GeoVictoria. No tienes que hacer nada.</span></li><li><b>⏱️ Tus horas, calculadas</b><span>En “Mis horas” ves lo programado, lo trabajado y tus horas extra con su pago estimado.</span></li><li><b>🔔 Avisos al celular</b><span>Te avisamos cuando llega tu horario o si olvidas marcar. Actívalos en Conexiones.</span></li></ol><div class="button-row"><button class="secondary" data-go="conexiones">Activar avisos</button><button class="primary" data-close>Empezar</button></div>`;
 const done=()=>{try{localStorage.setItem('mj-bienvenida-1','ok');}catch{}d.close();d.remove();};
 d.querySelector('[data-close]').onclick=done;d.querySelector('[data-go]').onclick=()=>{done();location.hash='conexiones';document.querySelector('[data-page="conexiones"]')?.click();};
 d.addEventListener('cancel',done);document.body.append(d);d.showModal();
}

// ---------- reportar un problema ----------
export function openReport(){
 const d=document.createElement('dialog');d.setAttribute('aria-labelledby','reportTitle');
 d.innerHTML=`<form method="dialog" id="reportForm"><div class="dialog-header"><h2 id="reportTitle">Reportar un problema</h2><button type="button" class="icon-button" data-x aria-label="Cerrar">×</button></div><p class="muted">Cuéntanos qué pasó o qué mejorarías. Le llega directo a quien administra la app.</p><label>Mensaje<textarea name="body" rows="5" minlength="5" maxlength="2000" required placeholder="Ej.: no me aparece el turno del martes…"></textarea></label><p class="error" role="alert"></p><div class="dialog-actions"><button class="primary" type="submit">Enviar</button></div></form>`;
 const close=()=>{d.close();d.remove();};d.querySelector('[data-x]').onclick=close;d.addEventListener('cancel',close);
 d.querySelector('form').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('button[type=submit]');b.disabled=true;
  if(isDemo()){close();toast('En la demostración los reportes no se envían.');return;}
  try{const r=await fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({body:e.target.elements.body.value,page:location.hash.slice(1)})}),j=await r.json();if(!r.ok)throw Error(j.error);close();toast('¡Gracias! Tu reporte fue enviado.');}catch(err){d.querySelector('.error').textContent=err.message||'No se pudo enviar.';b.disabled=false;}};
 document.body.append(d);d.showModal();
}
document.addEventListener('click',e=>{const t=e.target.closest?.('[data-report]');if(t){e.preventDefault();openReport();}});
