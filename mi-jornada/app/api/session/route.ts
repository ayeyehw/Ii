// @ts-nocheck
import {env} from 'cloudflare:workers';
import {COOKIE,SESSION_DAYS,json,sameOrigin,cookie,hash,secret,sessionCookie,user,renewSession,verifyGoogle} from '../../../lib/session';
import {photoStore} from '../../../lib/blob-store.mjs';
export const dynamic='force-dynamic';
const NONCE='__Host-mj-nonce';
export async function GET(r){
 try{const u=await user(r);const headers=new Headers({'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'});if(u){const renewed=await renewSession(r);if(renewed)headers.append('Set-Cookie',renewed);}return new Response(JSON.stringify({clientId:env.GOOGLE_CLIENT_ID||'',loginReady:!!(env.GOOGLE_CLIENT_ID&&env.GOOGLE_CLIENT_SECRET),user:u?{id:u.id,email:u.email,name:u.name,avatar:u.avatar,complete:!!(u.name&&u.avatar)}:null}),{status:200,headers:{...Object.fromEntries(headers),'Content-Type':'application/json'}});}catch{return json({error:'No se pudo abrir tu sesión.'},503);}
}
export async function POST(r){
 if(!sameOrigin(r))return json({error:'Origen no permitido.'},403);
 if(!env.GOOGLE_CLIENT_ID)return json({error:'El administrador todavía debe activar el acceso con Google.'},503);
 try{
  if(Number(r.headers.get('content-length')||0)>16000)return json({error:'Solicitud demasiado grande.'},413);
  const raw=await r.text();if(raw.length>16000)return json({error:'Solicitud demasiado grande.'},413);
  const input=JSON.parse(raw),c=await verifyGoogle(input.credential,cookie(r,NONCE));
  if(typeof input.accessToken!=='string'||input.accessToken.length>4096)throw Error('Autoriza Gmail para continuar.');
  const [permissionResponse,identityResponse]=await Promise.all([fetch('https://oauth2.googleapis.com/tokeninfo?'+new URLSearchParams({access_token:input.accessToken})),fetch('https://openidconnect.googleapis.com/v1/userinfo',{headers:{Authorization:'Bearer '+input.accessToken}})]);
  if(!permissionResponse.ok||!identityResponse.ok)throw Error('Vuelve a autorizar Gmail.');
  const permission=await permissionResponse.json(),identity=await identityResponse.json();
  if(permission.aud!==env.GOOGLE_CLIENT_ID||identity.sub!==c.sub||!String(permission.scope).split(' ').includes('https://www.googleapis.com/auth/gmail.readonly'))throw Error('Autoriza Gmail con la misma cuenta que usaste para entrar.');
  const id='google:'+c.sub;
  const old=await env.DB.prepare('SELECT * FROM mj_users WHERE id=?').bind(id).first();
  const owner=old?.journal_owner||id;
  await env.DB.prepare('INSERT INTO mj_users (id,email,name,avatar,journal_owner,created_at) VALUES (?,?,?,NULL,?,?) ON CONFLICT(id) DO UPDATE SET email=excluded.email').bind(id,c.email,'',owner,new Date().toISOString()).run();
  const session=secret();await env.DB.batch([env.DB.prepare('DELETE FROM mj_sessions WHERE expires_at<?').bind(Date.now()),env.DB.prepare('INSERT INTO mj_sessions(id,user_id,expires_at) VALUES (?,?,?)').bind(await hash(session),id,Date.now()+SESSION_DAYS*86400000)]);
  return json({ok:true},200,{'Set-Cookie':sessionCookie(COOKIE,session,SESSION_DAYS*86400)});
 }catch(e){return json({error:e.message||'No se pudo iniciar sesión.'},401);}
}
export async function DELETE(r){
 if(!sameOrigin(r))return json({error:'Origen no permitido.'},403);
 try{
  if(new URL(r.url).searchParams.get('account')==='1'){
   const u=await user(r);if(!u)return json({error:'Inicia sesión.'},401);
   const media=(await env.DB.prepare('SELECT id FROM mj_media WHERE owner_id=?').bind(u.id).all()).results;
   await env.DB.batch([
    env.DB.prepare('DELETE FROM mj_comments WHERE owner_id=? OR post_id IN(SELECT id FROM mj_posts WHERE owner_id=?)').bind(u.id,u.id),
    env.DB.prepare('DELETE FROM mj_media WHERE owner_id=?').bind(u.id),
    env.DB.prepare('DELETE FROM mj_posts WHERE owner_id=?').bind(u.id),
    env.DB.prepare('DELETE FROM journals WHERE owner_id=?').bind(u.journal_owner),
    env.DB.prepare('DELETE FROM mj_sessions WHERE user_id=?').bind(u.id),
    env.DB.prepare('DELETE FROM mj_pets WHERE owner_id=?').bind(u.id),
    env.DB.prepare('DELETE FROM mj_users WHERE id=?').bind(u.id),
   ]);
   for(const m of media)await photoStore(env).delete(m.id);
  }else{const s=cookie(r,COOKIE);if(s)await env.DB.prepare('DELETE FROM mj_sessions WHERE id=?').bind(await hash(s)).run();}
  return json({ok:true},200,{'Set-Cookie':sessionCookie(COOKIE,'',0)});
 }catch{return json({error:'No se pudo completar la operación. Vuelve a intentarlo.'},503);}
}
