// @ts-nocheck
import {env} from 'cloudflare:workers';
import {json,user,sameOrigin} from '../../../lib/session';
import {photoStore} from '../../../lib/blob-store.mjs';
export const dynamic='force-dynamic';
const uuid=s=>typeof s==='string'&&/^[a-f0-9-]{36}$/.test(s);
export async function GET(r){
 try{
  const u=await user(r);if(!u)return json({error:'Continúa con Google para entrar a la comunidad.'},401);
  const q=new URL(r.url).searchParams;
  if(q.has('media')){
   const id=q.get('media');if(!uuid(id))return new Response(null,{status:404});
   const m=await env.DB.prepare('SELECT m.* FROM mj_media m WHERE m.id=? AND (m.owner_id=? OR EXISTS(SELECT 1 FROM mj_users WHERE avatar=m.id) OR EXISTS(SELECT 1 FROM mj_posts WHERE id=m.post_id))').bind(id,u.id).first();
   if(!m)return new Response(null,{status:404});const object=await photoStore(env).get(m.id);if(!object)return new Response(null,{status:404});
   return new Response(object.body,{headers:{'Content-Type':m.mime,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'"}});
  }
  const before=Number(q.get('before'))||Date.now()+1;
  const posts=(await env.DB.prepare('SELECT p.id,p.owner_id,p.body,p.created_at,u.name,u.avatar FROM mj_posts p JOIN mj_users u ON u.id=p.owner_id WHERE p.created_at<? ORDER BY p.created_at DESC,p.id DESC LIMIT 21').bind(before).all()).results;
  const more=posts.length>20;posts.splice(20);
  for(const p of posts){p.mine=p.owner_id===u.id;delete p.owner_id;
   p.photos=(await env.DB.prepare('SELECT id FROM mj_media WHERE post_id=? ORDER BY id').bind(p.id).all()).results.map(m=>m.id);
   p.comments=(await env.DB.prepare('SELECT c.id,c.body,c.created_at,c.owner_id,u.name,u.avatar FROM mj_comments c JOIN mj_users u ON u.id=c.owner_id WHERE c.post_id=? ORDER BY c.created_at DESC LIMIT 50').bind(p.id).all()).results.reverse().map(c=>{c.mine=c.owner_id===u.id;delete c.owner_id;return c;});
  }
  return json({posts,next:more?posts.at(-1).created_at:null});
 }catch{return json({error:'No pudimos cargar la comunidad.'},503);}
}
export async function POST(r){
 if(!sameOrigin(r))return json({error:'Origen no permitido.'},403);
 try{
  const u=await user(r);if(!u)return json({error:'Inicia sesión con Google.'},401);
  const action=new URL(r.url).searchParams.get('action');
  if(action==='upload'){
   if(Number(r.headers.get('content-length')||0)>6*1024*1024)return json({error:'La foto supera 5 MB.'},413);
   const data=await r.formData(),file=data.get('photo');if(!file||!file.size||file.size>5*1024*1024)return json({error:'Elige una foto de hasta 5 MB.'},400);
   const b=new Uint8Array(await file.arrayBuffer());const jpeg=b[0]===255&&b[1]===216&&b[2]===255,png=b[0]===137&&b[1]===80&&b[2]===78&&b[3]===71;
   if(!jpeg&&!png)return json({error:'Usa una imagen JPG o PNG.'},400);
   const count=await env.DB.prepare('SELECT count(*) n FROM mj_media WHERE owner_id=? AND created_at>?').bind(u.id,Date.now()-3600000).first();if(count.n>=30)return json({error:'Alcanzaste el límite de fotos de esta hora.'},429);
   const id=crypto.randomUUID(),mime=jpeg?'image/jpeg':'image/png';if(!env.BUCKET&&b.byteLength>1800000)return json({error:'La foto es demasiado grande. Prueba con otra.'},413);await photoStore(env).put(id,b,{httpMetadata:{contentType:mime}});
   try{await env.DB.prepare('INSERT INTO mj_media(id,owner_id,mime,created_at) VALUES (?,?,?,?)').bind(id,u.id,mime,Date.now()).run();}catch(e){await photoStore(env).delete(id);throw e;}
   return json({id},201);
  }
  const raw=await r.text();if(raw.length>12000)return json({error:'Texto demasiado largo.'},413);const data=JSON.parse(raw);
  if(action==='profile'){
   const name=typeof data.name==='string'?data.name.trim():'';if(name.length<2||name.length>40||!uuid(data.avatar))return json({error:'Elige un nombre de 2 a 40 caracteres y una foto.'},400);
   const photo=await env.DB.prepare('SELECT id FROM mj_media WHERE id=? AND owner_id=? AND post_id IS NULL').bind(data.avatar,u.id).first();if(!photo)return json({error:'La foto no está disponible.'},400);
   await env.DB.prepare('UPDATE mj_users SET name=?,avatar=? WHERE id=?').bind(name,data.avatar,u.id).run();return json({ok:true});
  }
  if(!u.name||!u.avatar)return json({error:'Completa tu nombre y foto para participar.'},403);
  const text=typeof data.body==='string'?data.body.trim():'';
  if(action==='post'){
   const photos=data.photos||[];if(!Array.isArray(photos)||photos.length>3||new Set(photos).size!==photos.length||photos.some(p=>!uuid(p))||text.length>3000||(!text&&!photos.length))return json({error:'Escribe hasta 3000 caracteres o añade hasta tres fotos.'},400);
   const recent=await env.DB.prepare('SELECT count(*) n FROM mj_posts WHERE owner_id=? AND created_at>?').bind(u.id,Date.now()-3600000).first();if(recent.n>=20)return json({error:'Espera un poco antes de volver a publicar.'},429);
   for(const id of photos){if(!await env.DB.prepare('SELECT id FROM mj_media WHERE id=? AND owner_id=? AND post_id IS NULL AND NOT EXISTS(SELECT 1 FROM mj_users WHERE avatar=?)').bind(id,u.id,id).first())return json({error:'Una foto ya fue utilizada. Vuelve a seleccionarla.'},400);}
   const id=crypto.randomUUID();await env.DB.batch([env.DB.prepare('INSERT INTO mj_posts(id,owner_id,body,created_at) VALUES (?,?,?,?)').bind(id,u.id,text,Date.now()),...photos.map(photo=>env.DB.prepare('UPDATE mj_media SET post_id=? WHERE id=? AND owner_id=? AND post_id IS NULL').bind(id,photo,u.id))]);return json({id},201);
  }
  if(action==='comment'){
   if(!uuid(data.post)||!text||text.length>1000)return json({error:'Escribe un comentario de hasta 1000 caracteres.'},400);
   const p=await env.DB.prepare('SELECT id FROM mj_posts WHERE id=?').bind(data.post).first();if(!p)return json({error:'La publicación ya no está disponible.'},404);
   const recent=await env.DB.prepare('SELECT count(*) n FROM mj_comments WHERE owner_id=? AND created_at>?').bind(u.id,Date.now()-3600000).first();if(recent.n>=60)return json({error:'Espera un poco antes de volver a comentar.'},429);
   const count=await env.DB.prepare('SELECT count(*) n FROM mj_comments WHERE post_id=?').bind(data.post).first();if(count.n>=50)return json({error:'Esta publicación llegó a 50 comentarios.'},400);
   await env.DB.prepare('INSERT INTO mj_comments(id,post_id,owner_id,body,created_at) VALUES (?,?,?,?,?)').bind(crypto.randomUUID(),data.post,u.id,text,Date.now()).run();return json({ok:true},201);
  }
  return json({error:'Acción no válida.'},400);
 }catch{return json({error:'No se pudo guardar. Vuelve a intentarlo.'},503);}
}
export async function DELETE(r){
 if(!sameOrigin(r))return json({error:'Origen no permitido.'},403);
 try{const u=await user(r);if(!u)return json({error:'Inicia sesión.'},401);const q=new URL(r.url).searchParams,id=q.get('id'),kind=q.get('kind');if(!uuid(id)||!['post','comment'].includes(kind))return json({error:'Solicitud inválida.'},400);
 if(kind==='comment'){await env.DB.prepare('DELETE FROM mj_comments WHERE id=? AND owner_id=?').bind(id,u.id).run();return json({ok:true});}
 const p=await env.DB.prepare('SELECT id FROM mj_posts WHERE id=? AND owner_id=?').bind(id,u.id).first();if(!p)return json({error:'No puedes eliminar esta publicación.'},403);
 const photos=(await env.DB.prepare('SELECT id FROM mj_media WHERE post_id=?').bind(id).all()).results;
 await env.DB.batch([env.DB.prepare('DELETE FROM mj_comments WHERE post_id=?').bind(id),env.DB.prepare('DELETE FROM mj_media WHERE post_id=?').bind(id),env.DB.prepare('DELETE FROM mj_posts WHERE id=? AND owner_id=?').bind(id,u.id)]);
 for(const m of photos)await photoStore(env).delete(m.id);return json({ok:true});
 }catch{return json({error:'No se pudo eliminar.'},503);}
}
