// @ts-nocheck
import {analyzeAttendance} from '../../../lib/domain/attendance.mjs';
import {env} from 'cloudflare:workers';
import {json,user,sameOrigin} from '../../../lib/session';
import {chileDay,petState,careForPet,PET_ACTIONS,CARE_DURATION} from '../../../lib/pet.mjs';
export const dynamic='force-dynamic';
async function getPet(id){
 await env.DB.prepare('INSERT INTO mj_pets(owner_id,food,fun,care_date,fed_date,streak,days_fed,last_action_at,revision) VALUES (?,60,60,?,NULL,0,0,0,0) ON CONFLICT(owner_id) DO NOTHING').bind(id,chileDay()).run();
 return env.DB.prepare('SELECT * FROM mj_pets WHERE owner_id=?').bind(id).first();
}
async function workDates(u,now){const row=await env.DB.prepare('SELECT state FROM journals WHERE owner_id=?').bind(u.journal_owner).first();if(!row)return [];const data=JSON.parse(row.state),today=chileDay(now);return [...new Set((data.shifts||[]).filter(s=>!s.off&&s.date<=today&&analyzeAttendance(s,data.marks||[],new Date(now)).done).map(s=>s.date))];}
async function viewState(row,u,now){const state=petState(row,now),dates=await workDates(u,now);let e={};try{e=JSON.parse(row.extra||'{}')}catch{}const known=new Set(e.workDays||[]),pending=dates.filter(d=>!known.has(d));return {...state,workRewards:{...state.workRewards,pending:pending.length,pendingCoins:pending.length*25,dates:pending.slice(-14)}};}
export async function GET(r){try{const u=await user(r);if(!u)return json({error:'Entra con Google para cuidar a tu mascota.'},401);return json(await viewState(await getPet(u.id),u,Date.now()));}catch{return json({error:'Capri no pudo conectar con la nube. Intenta otra vez.'},503);}}
export async function POST(r){
 if(!sameOrigin(r))return json({error:'Origen no permitido.'},403);
 try{
  const u=await user(r);if(!u)return json({error:'Inicia sesión para cuidar a Capri.'},401);
  const raw=await r.text();if(raw.length>1000)return json({error:'Solicitud inválida.'},400);let input,action;try{input=JSON.parse(raw);action=input.action;}catch{return json({error:'Acción inválida.'},400);}
  if(!Object.hasOwn(PET_ACTIONS,action))return json({error:'Acción inválida.'},400);
  const now=Date.now(),row=await getPet(u.id);if(now-row.last_action_at<2000)return json({error:'Dale un segundo a Capri para disfrutarlo.'},429);
  if(Object.hasOwn(CARE_DURATION,action))return json({error:'Inicia el cuidado y termínalo con Capri.'},400);
  if(['game-start','care-start','signal-start'].includes(action))input.ticket=crypto.randomUUID();
  if(action==='signal-start'){const values=crypto.getRandomValues(new Uint32Array(3));input.targets=Array.from(values,n=>15+n%71);}
  if(action==='work-claim')input.workDates=await workDates(u,now);
  let next;try{next=careForPet(row,action,now,input);}catch(e){return json({error:e.message},400);}
  const saved=await env.DB.prepare('UPDATE mj_pets SET food=?,fun=?,care_date=?,fed_date=?,streak=?,days_fed=?,last_action_at=?,revision=?,extra=? WHERE owner_id=? AND revision=? RETURNING owner_id').bind(next.food,next.fun,next.care_date,next.fed_date,next.streak,next.days_fed,next.last_action_at,next.revision,next.extra,u.id,row.revision).first();
  if(!saved)return json({error:'Tu mascota se actualizó en otro dispositivo. Vuelve a intentarlo.'},409);
  return json({...await viewState(next,u,now),...(['game-start','care-start','signal-start'].includes(action)?{ticket:input.ticket}:{}),...(action==='care-start'?{duration:CARE_DURATION[input.careAction]}:{})});
 }catch{return json({error:'No se pudo guardar su cuidado. Intenta otra vez.'},503);}
}
