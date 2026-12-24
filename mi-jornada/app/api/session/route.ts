// @ts-nocheck
import {env} from 'cloudflare:workers';
import {COOKIE,json,sameOrigin,cookie,hash,sessionCookie,user,renewSession} from '../../../lib/session';
import {photoStore} from '../../../lib/blob-store.mjs';
import {disconnectGmail} from '../../../lib/gmail-server.mjs';
export const dynamic='force-dynamic';
export async function GET(r){
 try{const u=await user(r);const headers=new Headers({'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'});if(u){const renewed=await renewSession(r);if(renewed)headers.append('Set-Cookie',renewed);}return new Response(JSON.stringify({clientId:env.GOOGLE_CLIENT_ID||'',loginReady:!!(env.GOOGLE_CLIENT_ID&&env.GOOGLE_CLIENT_SECRET),user:u?{id:u.id,email:u.email,name:u.name,avatar:u.avatar,complete:!!(u.name&&u.avatar)}:null}),{status:200,headers:{...Object.fromEntries(headers),'Content-Type':'application/json'}});}catch{return json({error:'No se pudo abrir tu sesión.'},503);}
}
export async function DELETE(r){
 if(!sameOrigin(r))return json({error:'Origen no permitido.'},403);
 try{
  if(new URL(r.url).searchParams.get('account')==='1'){
   const u=await user(r);if(!u)return json({error:'Inicia sesión.'},401);
   const media=(await env.DB.prepare('SELECT id FROM mj_media WHERE owner_id=?').bind(u.id).all()).results;
   try{await disconnectGmail(env.DB,env,u.journal_owner);}catch{}
   await env.DB.batch([
    env.DB.prepare('DELETE FROM mj_comments WHERE owner_id=? OR post_id IN(SELECT id FROM mj_posts WHERE owner_id=?)').bind(u.id,u.id),
    env.DB.prepare('DELETE FROM mj_media WHERE owner_id=?').bind(u.id),
    env.DB.prepare('DELETE FROM mj_posts WHERE owner_id=?').bind(u.id),
    env.DB.prepare('DELETE FROM journals WHERE owner_id=?').bind(u.journal_owner),
    env.DB.prepare('DELETE FROM mj_sessions WHERE user_id=?').bind(u.id),
    env.DB.prepare('DELETE FROM mj_pets WHERE owner_id=?').bind(u.id),
    env.DB.prepare('DELETE FROM mj_rooms WHERE owner_id=?').bind(u.id),
    env.DB.prepare('DELETE FROM mj_users WHERE id=?').bind(u.id),
    env.DB.prepare('DELETE FROM gmail_connections WHERE owner_id=?').bind(u.journal_owner),
    env.DB.prepare('DELETE FROM gmail_oauth_states WHERE owner_id=?').bind(u.journal_owner),
    env.DB.prepare('DELETE FROM month_closures WHERE owner_id=?').bind(u.journal_owner),
    env.DB.prepare('DELETE FROM journal_history WHERE owner_id=?').bind(u.journal_owner),
    env.DB.prepare('DELETE FROM deleted_records WHERE owner_id=?').bind(u.journal_owner),
    env.DB.prepare('DELETE FROM push_subscriptions WHERE owner_id=?').bind(u.journal_owner),
    env.DB.prepare('DELETE FROM push_log WHERE owner_id=?').bind(u.journal_owner),
    env.DB.prepare('DELETE FROM calendar_tokens WHERE owner_id=?').bind(u.journal_owner),
    env.DB.prepare('DELETE FROM feedback WHERE owner_id=?').bind(u.journal_owner),
   ]);
   try{if(env.PLAZA)await env.PLAZA.get(env.PLAZA.idFromName('plaza')).fetch('https://plaza/visitas',{method:'DELETE',headers:{'X-Plaza-Owner':u.journal_owner}});}catch{} // su rastro en el libro de visitas
   for(const m of media)await photoStore(env).delete(m.id);
  }else{const s=cookie(r,COOKIE);if(s)await env.DB.prepare('DELETE FROM mj_sessions WHERE id=?').bind(await hash(s)).run();}
  return json({ok:true},200,{'Set-Cookie':sessionCookie(COOKIE,'',0)});
 }catch{return json({error:'No se pudo completar la operación. Vuelve a intentarlo.'},503);}
}
