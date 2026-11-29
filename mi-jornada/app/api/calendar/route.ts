// @ts-nocheck
import {env} from 'cloudflare:workers';
import {authenticated,sameOrigin,body,json,failure} from '../../../lib/http.mjs';
import {readJournal} from '../../../lib/journal.mjs';
import {randomString} from '../../../lib/gmail-vault.mjs';
import {shiftsToIcs} from '../../../lib/calendar.mjs';
import {chileClock} from '../../../lib/domain/attendance.mjs';
export const dynamic='force-dynamic';
const link=(request,token)=>(env.PUBLIC_SITE_ORIGIN||new URL(request.url).origin)+'/api/calendar?t='+token;
export async function GET(request){
 const token=new URL(request.url).searchParams.get('t');
 if(token){
  if(!/^[\w-]{20,80}$/.test(token))return new Response('Not found',{status:404});
  const row=await env.DB.prepare('SELECT owner_id FROM calendar_tokens WHERE token = ?').bind(token).first();
  if(!row)return new Response('Not found',{status:404});
  const journal=await readJournal(env.DB,row.owner_id);
  return new Response(shiftsToIcs(journal.data.shifts||[],chileClock().slice(0,10)),{headers:{'Content-Type':'text/calendar; charset=utf-8','Content-Disposition':'inline; filename="mi-jornada.ics"','Cache-Control':'private, max-age=900','X-Content-Type-Options':'nosniff'}});
 }
 try{const owner=await authenticated(request);const row=await env.DB.prepare('SELECT token FROM calendar_tokens WHERE owner_id = ?').bind(owner).first();return json({url:row?link(request,row.token):null});}catch(e){return failure(e);}
}
// Crea o renueva el enlace (renovar invalida el anterior).
export async function POST(request){try{const owner=await authenticated(request);sameOrigin(request);await body(request,500);const token=randomString(24);await env.DB.prepare('INSERT INTO calendar_tokens (owner_id,token,created_at) VALUES (?,?,?) ON CONFLICT(owner_id) DO UPDATE SET token=excluded.token,created_at=excluded.created_at').bind(owner,token,new Date().toISOString()).run();return json({url:link(request,token)});}catch(e){return failure(e);}}
