let cache={revision:0,shifts:[],overtime:[],marks:[],googleClientId:''},ready=false,saving=false;
export function cloudState(){return cache;}
export async function loadCloud(){
 const response=await fetch('/api/state',{credentials:'same-origin',cache:'no-store'});
 if(response.status===401)throw Error('Inicia sesión para abrir tus datos.');
 if(!response.ok)throw Error('No se pudieron cargar tus datos de la nube. Intenta recargar.');
 const result=await response.json();cache={...result.data,marks:result.data.marks||[],revision:result.revision,closedMonths:result.closedMonths||[]};ready=true;return cache;
}
export async function saveCloud(change){
 if(!ready)throw Error('Espera a que se carguen tus datos de la nube.');
 if(saving)throw Error('Hay un guardado en curso. Espera un momento y vuelve a intentar.');
 saving=true;
 try{
  const next={shifts:cache.shifts,overtime:cache.overtime,marks:cache.marks||[],googleClientId:cache.googleClientId,settings:cache.settings||{overtimeRate:5000},...change};
  const response=await fetch('/api/state',{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({baseRevision:cache.revision,data:next})});
  const result=await response.json();
  if(!response.ok)throw Error(response.status===409?'Tus datos cambiaron desde otro dispositivo. Recarga antes de volver a editar.':result.error||'No se pudo guardar en la nube. Tus cambios no se han confirmado.');
  cache={...next,revision:result.revision,closedMonths:cache.closedMonths||[]};window.dispatchEvent(new Event('jornada:changed'));return cache;
 }finally{saving=false;}
}
