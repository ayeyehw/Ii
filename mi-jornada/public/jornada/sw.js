// Service worker de Mi Jornada: notificaciones push y uso sin conexión.
// Estrategia: primero la red (siempre lo más nuevo); si no hay señal, la última copia guardada.
const VERSION='mj-v2',SHELL='mj-shell-'+VERSION,DATA='mj-data';
const SHELL_FILES=['/jornada/','/jornada/index.html','/jornada/style.css','/jornada/console.css','/jornada/workspace.css','/jornada/console-home.css','/jornada/christmas.css','/jornada/icon.svg','/jornada/icon-192.png','/jornada/manifest.webmanifest'];
// Datos personales que se pueden ver sin conexión (solo lectura). Se borran al cerrar sesión.
const OFFLINE_API=/^\/api\/(state|session|gmail\/status|months|history|push)$/;

self.addEventListener('install',event=>{event.waitUntil(caches.open(SHELL).then(c=>c.addAll(SHELL_FILES)).catch(()=>{}));self.skipWaiting();});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('mj-shell-')&&key!==SHELL)await caches.delete(key);await self.clients.claim();})());});

self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==location.origin)return;
 const isApi=url.pathname.startsWith('/api/');
 if(isApi&&!OFFLINE_API.test(url.pathname))return;
 if(!isApi&&!url.pathname.startsWith('/jornada/'))return;
 event.respondWith((async()=>{
  const cacheName=isApi?DATA:SHELL;
  try{
   const response=await fetch(request);
   if(response.status===200&&(isApi||response.type==='basic')){const copy=response.clone();caches.open(cacheName).then(c=>c.put(request,copy));}
   return response;
  }catch(error){
   const cached=await caches.match(request,{ignoreVary:true})||(request.mode==='navigate'?await caches.match('/jornada/index.html'):null);
   if(cached){if(!isApi)return cached;const headers=new Headers(cached.headers);headers.set('X-MJ-Offline','1');return new Response(cached.body,{status:cached.status,headers});}
   if(isApi)return new Response(JSON.stringify({error:'Sin conexión. Vuelve a intentarlo cuando tengas señal.'}),{status:503,headers:{'Content-Type':'application/json'}});
   throw error;
  }
 })());
});

self.addEventListener('message',event=>{if(event.data==='clear-data')event.waitUntil(caches.delete(DATA));});

self.addEventListener('push',event=>{
 let data={};try{data=event.data?.json()||{};}catch{data={body:event.data?.text()};}
 event.waitUntil(self.registration.showNotification(data.title||'Mi Jornada',{body:data.body||'',icon:'/jornada/icon-192.png',badge:'/jornada/icon-192.png',tag:data.tag||undefined,data:{url:data.url||'/jornada/'},lang:'es'}));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();const target=new URL(event.notification.data?.url||'/jornada/',location.origin).href;
 event.waitUntil((async()=>{const all=await self.clients.matchAll({type:'window',includeUncontrolled:true});for(const c of all){if(c.url.startsWith(location.origin+'/jornada/')){await c.focus();if('navigate' in c)c.navigate(target).catch(()=>{});return;}}await self.clients.openWindow(target);})());
});
