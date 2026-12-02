import {seal,unseal,randomString,digest} from './gmail-vault.mjs';
import {notifyAfterSync} from './push.mjs';
import {applyAutoOvertime} from './domain/overtime-auto.mjs';
import {chileClock} from './domain/attendance.mjs';
import {readJournal,saveJournal,JournalError} from './journal.mjs';
import {parseBreik,inferWeek,mergeShifts,periodOf} from './domain/core.mjs';
import {parseGeo,mergeMarks} from './domain/geo-core.mjs';
const scope='https://www.googleapis.com/auth/gmail.readonly';
const context=(owner,client,type)=>`mi-jornada|${owner}|${client}|${type}`;
export function originFor(request,env){const origin=env.PUBLIC_SITE_ORIGIN||new URL(request.url).origin;if(new URL(request.url).origin!==origin)throw new JournalError('Origen no permitido.',403);return origin;}
// 'env' = el secreto del cliente vive en el Worker (GOOGLE_CLIENT_SECRET); se usa con el login unificado.
export const ENV_SECRET='env';
async function clientSecret(c,env){if(c.secret_blob===ENV_SECRET){if(!env.GOOGLE_CLIENT_SECRET)throw new JournalError('Falta configurar el acceso de Google en el servidor.',503);return env.GOOGLE_CLIENT_SECRET;}return unseal(c.secret_blob,env.GMAIL_VAULT_KEY,context(c.owner_id,c.client_id,'client'));}
export async function storeRefreshToken(db,env,owner,refreshToken,email){
 const encrypted=await seal(refreshToken,env.GMAIL_VAULT_KEY,context(owner,env.GOOGLE_CLIENT_ID,'refresh'));
 await db.prepare('INSERT INTO gmail_connections (owner_id,client_id,secret_blob,refresh_blob,email,enabled,version) VALUES (?,?,?,?,?,1,1) ON CONFLICT(owner_id) DO UPDATE SET client_id = excluded.client_id, secret_blob = excluded.secret_blob, refresh_blob = excluded.refresh_blob, email = excluded.email, enabled = 1, version = gmail_connections.version + 1, last_error = NULL').bind(owner,env.GOOGLE_CLIENT_ID,ENV_SECRET,encrypted,email||null).run();
}
export async function hasActiveGmail(db,owner){const c=await db.prepare('SELECT enabled,refresh_blob FROM gmail_connections WHERE owner_id = ?').bind(owner).first();return !!(c?.enabled&&c?.refresh_blob);}
async function connection(db,owner){return db.prepare('SELECT * FROM gmail_connections WHERE owner_id = ?').bind(owner).first();}
export async function gmailStatus(db,env,owner,request){const c=await connection(db,owner);return {vaultReady:!!env.GMAIL_VAULT_KEY,configured:!!c,connected:!!(c?.refresh_blob&&c?.enabled),email:c?.email||null,lastSynced:c?.last_synced||null,lastError:c?.last_error||null,redirectUri:originFor(request,env)+'/api/gmail/callback'};}




async function accessToken(db,env,c){
 if(!c.refresh_blob||!c.enabled)throw new JournalError('Vuelve a conectar Gmail para activar la sincronización.',409);
 const secret=await clientSecret(c,env),refresh=await unseal(c.refresh_blob,env.GMAIL_VAULT_KEY,context(c.owner_id,c.client_id,'refresh'));
 const response=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:refresh,client_id:c.client_id,client_secret:secret})}),result=await response.json();
 if(!response.ok||!result.access_token){if(result.error==='invalid_grant'){await db.prepare('UPDATE gmail_connections SET enabled = 0, last_error = ? WHERE owner_id = ? AND version = ?').bind('La autorización venció o fue revocada. Reconecta Gmail.',c.owner_id,c.version).run();}throw new JournalError('Google requiere que vuelvas a autorizar Gmail.',409);}
 if(result.refresh_token)await db.prepare('UPDATE gmail_connections SET refresh_blob = ? WHERE owner_id = ? AND version = ?').bind(await seal(result.refresh_token,env.GMAIL_VAULT_KEY,context(c.owner_id,c.client_id,'refresh')),c.owner_id,c.version).run();return result.access_token;
}
async function googleGet(token,path){const response=await fetch('https://gmail.googleapis.com/gmail/v1/users/me/'+path,{headers:{Authorization:'Bearer '+token},cache:'no-store'});if(!response.ok){let reason='';try{const b=await response.json();reason=b?.error?.errors?.[0]?.reason||b?.error?.status||'';}catch{}const limited=response.status===429||/rateLimit|quota/i.test(reason);throw Object.assign(new JournalError(limited?'Google limitó temporalmente las consultas. Se volverá a intentar en unos minutos.':'No se pudo leer Gmail ('+response.status+(reason?' '+reason:'')+'). Revisa la conexión y sus permisos.',limited?429:503),{httpStatus:limited?429:response.status});}return response.json();}
function mailText(mail){const parts=[];function walk(p){if(p?.body?.data)parts.push(p);for(const child of p?.parts||[])walk(child);}walk(mail.payload);const part=parts.find(x=>x.mimeType==='text/html')||parts.find(x=>x.mimeType==='text/plain');if(!part)throw Error('No body');const raw=atob(part.body.data.replace(/-/g,'+').replace(/_/g,'/')),html=new TextDecoder().decode(Uint8Array.from(raw,c=>c.charCodeAt(0)));return html.replace(/<(style|script|head)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&#(x[0-9a-f]+|\d+);/gi,(_,n)=>{const v=n[0].toLowerCase()==='x'?parseInt(n.slice(1),16):Number(n);return v>0&&v<=0x10ffff?String.fromCodePoint(v):'';}).replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&').replace(/&quot;/gi,'"').replace(/\s+/g,' ');}
async function listIds(token,q,limit){let pageToken='',ids=[],pages=0;do{const result=await googleGet(token,'messages?'+new URLSearchParams({q,maxResults:String(Math.min(100,limit-ids.length)),...(pageToken?{pageToken}:{})}));pages++;ids.push(...(result.messages||[]).map(x=>x.id));pageToken=result.nextPageToken||'';}while(pageToken&&ids.length<limit);return {ids,partial:!!pageToken,pages};}
// Lee correos de 8 en 8. Un correo borrado (404) o ilegible no tumba la tanda completa.
async function readMany(token,ids){const mails=[],gone=[];mails.limited=false;for(let i=0;i<ids.length&&!mails.limited;i+=4){const chunk=ids.slice(i,i+4),settled=await Promise.allSettled(chunk.map(id=>googleGet(token,'messages/'+encodeURIComponent(id)+'?format=full')));settled.forEach((r,k)=>{if(r.status==='fulfilled')mails.push(r.value);else if(r.reason?.httpStatus===429)mails.limited=true;else if([400,404].includes(r.reason?.httpStatus))gone.push(chunk[k]);});}mails.gone=gone;return mails;}
// Cloudflare gratis permite ~50 consultas externas por ejecución: importamos por tandas y guardamos el avance.
const SUBREQUEST_BUDGET=42,BREIK_MAILS=12,SEEN_LIMIT=3000;
export async function syncGmail(db,env,owner,budget=SUBREQUEST_BUDGET){
 const c=await connection(db,owner);if(!c||!env.GMAIL_VAULT_KEY)throw new JournalError('Configura y autoriza primero Gmail.',409);
 try{
  const token=await accessToken(db,env,c),initial=await readJournal(db,owner);
  let seen=[];try{seen=JSON.parse(c.seen_ids||'[]');}catch{}
  const seenSet=new Set(seen),known=new Set([...(initial.data.marks||[]).map(m=>m.id),...seenSet]);
  const geoList=await listIds(token,'from:no-reply@geovictoria.com subject:"Notificación por Marca" newer_than:120d',300),breikList=await listIds(token,'from:info@breik.app subject:Turnos newer_than:90d',BREIK_MAILS);
  // Breik: se leen juntos los correos recientes (del más nuevo al más antiguo) solo si llegó alguno nuevo.
  const breikKnown=new Set([...initial.data.shifts.map(s=>s.breikMessageId).filter(Boolean),...seenSet]),needBreik=breikList.ids.some(id=>!breikKnown.has(id));
  const used=1+geoList.pages+breikList.pages+(needBreik?breikList.ids.length:0),geoPending=geoList.ids.filter(id=>!known.has(id)),geoBatch=geoPending.slice(0,Math.max(0,budget-used));
  const geoMail=await readMany(token,geoBatch),breikMail=needBreik?await readMany(token,breikList.ids):[];const marks=[],weeks=new Map(),newlySeen=[...(geoMail.gone||[]),...(breikMail.gone||[])];let unparsed=0;
  for(const mail of geoMail){try{marks.push(parseGeo(mailText(mail),mail.id));}catch{unparsed++;newlySeen.push(mail.id);}}
  if(!breikMail.limited){breikMail.sort((a,b)=>Number(b.internalDate)-Number(a.internalDate));for(const mail of breikMail){newlySeen.push(mail.id);try{const text=mailText(mail),subject=mail.payload.headers?.find(h=>h.name.toLowerCase()==='subject')?.value||'',anchor=inferWeek(subject+' '+text,Number(mail.internalDate));if(!anchor||weeks.has(anchor))continue;weeks.set(anchor,parseBreik(text,anchor).map(s=>({...s,breikMessageId:mail.id})));}catch{}}}
  let lastIncoming=[],lastNext=initial.data,lastAuto=[];
  for(let attempt=0;attempt<2;attempt++){
   const current=attempt?await readJournal(db,owner):initial;const closures=await db.prepare("SELECT month FROM month_closures WHERE owner_id = ? AND status = 'closed'").bind(owner).all(),closed=new Set(closures.results.map(x=>x.month)),currentDays=new Map(current.data.shifts.map(s=>[s.date,s]));
   const incoming=[...weeks.values()].flat().filter(s=>!closed.has(periodOf(s.date))&&currentDays.get(s.date)?.breikMessageId!==s.breikMessageId);
   const next={...current.data,shifts:mergeShifts(current.data.shifts,incoming),marks:mergeMarks(current.data.marks||[],marks)};
   {const clock=chileClock(),auto=applyAutoOvertime(next,{today:clock.slice(0,10),nowClock:clock,closedMonths:[...closed]});if(auto.changed)next.overtime=auto.overtime;lastAuto=auto.added;}
   lastIncoming=incoming;lastNext=next;
   try{if(JSON.stringify(next)!==JSON.stringify(current.data))await saveJournal(db,owner,next,current.revision,{actor:'gmail',connectionVersion:c.version});break;}catch(e){if(attempt===0&&(e.status===409||e.status===423))continue;throw e;}
  }
  try{await notifyAfterSync(db,env,owner,{newShifts:lastIncoming,data:lastNext,newOvertime:lastAuto});}catch(e){console.error('notify failed',e?.message);}
  const geoParsed=marks.length,geoRead=geoMail.length,breikRead=breikMail.length;
  const formatError=breikRead>0&&weeks.size===0?'No se pudo interpretar el formato de los correos de Breik.':(geoRead>=5&&geoParsed===0?'No se pudo interpretar el formato de los correos de GeoVictoria.':null);
  const limited=!!(geoMail.limited||breikMail.limited),more=limited||geoPending.length>geoBatch.length,nextSeen=[...new Set([...seen,...newlySeen])].slice(-SEEN_LIMIT);
  const partial=geoList.partial||breikList.partial||unparsed>0;
  await db.prepare('UPDATE gmail_connections SET last_synced = ?, last_error = ?, seen_ids = ? WHERE owner_id = ? AND version = ?').bind(new Date().toISOString(),formatError||(more?null:(unparsed>0?'Algunos correos de GeoVictoria no se pudieron interpretar.':null)),JSON.stringify(nextSeen),owner,c.version).run();
  return {ok:true,newMarks:marks.length,weeks:weeks.size,partial,more,pending:Math.max(0,geoPending.length-geoBatch.length)};
 }catch(e){console.error('gmail-sync failed',e?.status||'',e?.message);await db.prepare('UPDATE gmail_connections SET last_error = ? WHERE owner_id = ? AND version = ?').bind(e.status?e.message:'No se pudo completar la sincronización de Gmail.',owner,c.version).run();throw e;}
}

export async function disconnectGmail(db,env,owner){const c=await connection(db,owner);if(c?.refresh_blob){try{const token=await unseal(c.refresh_blob,env.GMAIL_VAULT_KEY,context(owner,c.client_id,'refresh'));await fetch('https://oauth2.googleapis.com/revoke',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({token})});}catch{}}await db.batch([db.prepare('DELETE FROM gmail_connections WHERE owner_id = ?').bind(owner),db.prepare('DELETE FROM gmail_oauth_states WHERE owner_id = ?').bind(owner)]);return {ok:true};}
// Tarea programada (cada minuto): atiende a quien lleva más tiempo sin actualizar, dentro del límite gratis de Cloudflare.
const JOB_USERS=3,JOB_BUDGET=39;
export async function runGmailJob(db,env){const rows=await db.prepare('SELECT owner_id FROM gmail_connections WHERE enabled = 1 AND refresh_blob IS NOT NULL ORDER BY COALESCE(last_synced,\'\') ASC LIMIT ?').bind(JOB_USERS).all();const results=[],each=Math.floor(JOB_BUDGET/Math.max(1,rows.results.length));for(const row of rows.results){try{const result=await syncGmail(db,env,row.owner_id,each);results.push({ok:true,partial:result.partial,more:result.more});}catch(e){await db.prepare('UPDATE gmail_connections SET last_synced = ? WHERE owner_id = ?').bind(new Date().toISOString(),row.owner_id).run().catch(()=>{});results.push({ok:false,needsAuthorization:e.status===409});}}return {ok:true,connections:rows.results.length,synced:results.filter(x=>x.ok).length,needsAuthorization:results.filter(x=>x.needsAuthorization).length,partial:results.some(x=>x.partial),failed:results.filter(x=>!x.ok).length};}
