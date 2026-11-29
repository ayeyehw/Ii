// @ts-nocheck
import {env} from 'cloudflare:workers';
import {authenticated,sameOrigin,body,json,failure} from '../../../lib/http.mjs';
import {user} from '../../../lib/session';
import {notifyOwner} from '../../../lib/push.mjs';
export const dynamic='force-dynamic';
export async function POST(request){try{
 const owner=await authenticated(request);sameOrigin(request);const input=await body(request,6000);
 const text=typeof input.body==='string'?input.body.trim():'';if(text.length<5||text.length>2000)return json({error:'Escribe entre 5 y 2000 caracteres.'},400);
 const recent=await env.DB.prepare('SELECT count(*) n FROM feedback WHERE owner_id=? AND created_at>?').bind(owner,new Date(Date.now()-3600000).toISOString()).first();if(recent.n>=5)return json({error:'Ya enviaste varios reportes. Inténtalo más tarde.'},429);
 const u=await user(request),id=crypto.randomUUID();
 await env.DB.prepare('INSERT INTO feedback (id,owner_id,email,body,page,user_agent,created_at) VALUES (?,?,?,?,?,?,?)').bind(id,owner,u?.email||null,text,String(input.page||'').slice(0,40),(request.headers.get('user-agent')||'').slice(0,200),new Date().toISOString()).run();
 if(env.ADMIN_OWNER_ID)try{await notifyOwner(env.DB,env,env.ADMIN_OWNER_ID,'feedback:'+id,{title:'💬 Nuevo reporte en Mi Jornada',body:`${u?.name||u?.email||'Alguien'}: ${text.slice(0,120)}`,url:'/jornada/#conexiones',tag:'reporte'});}catch{}
 return json({ok:true});
}catch(e){return failure(e);}}
