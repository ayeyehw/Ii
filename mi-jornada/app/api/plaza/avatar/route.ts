// @ts-nocheck
// Plaza: personaje elegido (número dentro del catálogo). Solo valores permitidos.
import {env} from 'cloudflare:workers';
import {authenticated,sameOrigin,body,json,failure} from '../../../../lib/http.mjs';
import {user} from '../../../../lib/session';
import {validLook,firstName} from '../../../../lib/plaza-core.mjs';
export const dynamic='force-dynamic';
export async function GET(request){try{
 const owner=await authenticated(request),u=await user(request);
 const row=await env.DB.prepare('SELECT look FROM plaza_avatars WHERE owner_id = ?').bind(owner).first();
 let saved=null;try{saved=row?JSON.parse(row.look):null;}catch{}
 return json({look:saved&&Number.isInteger(saved.c)?validLook(saved):null,name:firstName(u?.name),admin:!!env.ADMIN_OWNER_ID&&owner===env.ADMIN_OWNER_ID});
}catch(e){return failure(e);}}
export async function PUT(request){try{
 const owner=await authenticated(request);sameOrigin(request);const input=await body(request,500);
 const look=validLook(input.look);
 await env.DB.prepare('INSERT INTO plaza_avatars (owner_id,look,updated_at) VALUES (?,?,?) ON CONFLICT(owner_id) DO UPDATE SET look = excluded.look, updated_at = excluded.updated_at').bind(owner,JSON.stringify(look),new Date().toISOString()).run();
 return json({look});
}catch(e){return failure(e);}}
