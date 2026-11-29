// @ts-nocheck
import {env} from 'cloudflare:workers';
import {authenticated,sameOrigin,body,json,failure} from '../../../lib/http.mjs';
import {pushReady,sendToSubscription} from '../../../lib/push.mjs';
export const dynamic='force-dynamic';
const valid=s=>s&&typeof s.endpoint==='string'&&/^https:\/\//.test(s.endpoint)&&s.endpoint.length<1000&&typeof s.keys?.p256dh==='string'&&s.keys.p256dh.length<200&&typeof s.keys?.auth==='string'&&s.keys.auth.length<100;
export async function GET(request){try{const owner=await authenticated(request);const n=await env.DB.prepare('SELECT count(*) n FROM push_subscriptions WHERE owner_id = ?').bind(owner).first();return json({ready:pushReady(env),publicKey:env.VAPID_PUBLIC_KEY||'',devices:n.n});}catch(e){return failure(e);}}
export async function POST(request){try{
 const owner=await authenticated(request);sameOrigin(request);const input=await body(request,4000);
 if(!pushReady(env))return json({error:'Las notificaciones aún no están configuradas en el servidor.'},503);
 if(input.action==='test'){const subs=(await env.DB.prepare('SELECT id,endpoint,p256dh,auth FROM push_subscriptions WHERE owner_id = ?').bind(owner).all()).results;let sent=0;for(const s of subs.slice(0,4))if(await sendToSubscription(env.DB,env,s,{title:'¡Listo! 🔔',body:'Así te avisaremos de tus horarios y marcas.',url:'/jornada/#conexiones',tag:'prueba'}))sent++;return json({ok:true,sent});}
 const sub=input.subscription;if(!valid(sub))return json({error:'Suscripción no válida.'},400);
 const count=await env.DB.prepare('SELECT count(*) n FROM push_subscriptions WHERE owner_id = ?').bind(owner).first();if(count.n>=6)await env.DB.prepare('DELETE FROM push_subscriptions WHERE id IN (SELECT id FROM push_subscriptions WHERE owner_id = ? ORDER BY created_at ASC LIMIT 1)').bind(owner).run();
 await env.DB.prepare('INSERT INTO push_subscriptions (id,owner_id,endpoint,p256dh,auth,created_at) VALUES (?,?,?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET owner_id=excluded.owner_id,p256dh=excluded.p256dh,auth=excluded.auth').bind(crypto.randomUUID(),owner,sub.endpoint,sub.keys.p256dh,sub.keys.auth,new Date().toISOString()).run();
 return json({ok:true});
}catch(e){return failure(e);}}
export async function DELETE(request){try{const owner=await authenticated(request);sameOrigin(request);const input=await body(request,2000);if(typeof input.endpoint==='string')await env.DB.prepare('DELETE FROM push_subscriptions WHERE owner_id = ? AND endpoint = ?').bind(owner,input.endpoint).run();return json({ok:true});}catch(e){return failure(e);}}
