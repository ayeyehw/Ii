// Estado del sistema para la persona administradora (ADMIN_OWNER_ID): detecta problemas de sincronización
// y avisa por notificación, sin repetir el mismo aviso.
import {notifyOwner} from './push.mjs';
const TRANSIENT=/^Google limitó|^Algunos correos/;
export async function healthReport(db){
 const rows=(await db.prepare(`SELECT g.owner_id,g.email,g.enabled,g.refresh_blob IS NOT NULL AS authorized,g.last_synced,g.last_error,u.name FROM gmail_connections g LEFT JOIN mj_users u ON u.journal_owner=g.owner_id ORDER BY g.last_synced ASC`).all()).results;
 const users=(await db.prepare('SELECT count(*) n FROM mj_users').first()).n,now=Date.now();
 const people=rows.map(r=>{const age=r.last_synced?Math.round((now-new Date(r.last_synced).getTime())/60000):null;let problem=null;
  if(!r.enabled||!r.authorized)problem={kind:'reauth',text:'Debe reconectar Gmail'};
  else if(r.last_error&&/formato/.test(r.last_error))problem={kind:'format',text:r.last_error};
  else if(r.last_error&&!TRANSIENT.test(r.last_error))problem={kind:'error',text:r.last_error};
  else if(age===null||age>180)problem={kind:'stale',text:age===null?'Nunca se ha sincronizado':`Sin sincronizar hace ${Math.round(age/60)} h`};
  return {name:r.name||'',email:r.email||'',lastSynced:r.last_synced,minutesAgo:age,problem};});
 const feedback=(await db.prepare('SELECT f.body,f.page,f.created_at,f.email,u.name FROM feedback f LEFT JOIN mj_users u ON u.journal_owner=f.owner_id ORDER BY f.created_at DESC LIMIT 10').all()).results;
 return {feedback,users,connected:people.filter(p=>!p.problem||p.problem.kind!=='reauth').length,people,problems:people.filter(p=>p.problem)};
}
export async function checkHealth(db,env){
 if(!env.ADMIN_OWNER_ID)return;
 const report=await healthReport(db);if(!report.problems.length)return;
 const counts={};for(const p of report.problems)counts[p.problem.kind]=(counts[p.problem.kind]||0)+1;
 const labels={reauth:'deben reconectar Gmail',format:'⚠️ cambió el formato de los correos',error:'con error de sincronización',stale:'sin sincronizar hace horas'};
 const body=Object.entries(counts).map(([k,n])=>`${n} ${labels[k]}`).join(' · ');
 const signature=report.problems.map(p=>p.email+':'+p.problem.kind).sort().join('|'),day=new Date().toISOString().slice(0,10);
 let h=0;for(const ch of signature)h=(h*31+ch.charCodeAt(0))|0;
 await notifyOwner(db,env,env.ADMIN_OWNER_ID,`health:${day}:${h}`,{title:`Mi Jornada · ${report.problems.length} cuenta${report.problems.length===1?'':'s'} con problemas`,body,url:'/jornada/#conexiones',tag:'salud'});
}
