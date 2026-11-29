// @ts-nocheck
import { env } from 'cloudflare:workers';
export const COOKIE='__Host-mj-session';
export const SESSION_DAYS=365;
export const json=(body,status=200,headers={})=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',...headers}});
export const sameOrigin=r=>r.headers.get('origin')===new URL(r.url).origin;
export function cookie(r,key){return (r.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(key+'='))?.slice(key.length+1)||'';}
export async function hash(value){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))).map(x=>x.toString(16).padStart(2,'0')).join('');}
export const secret=()=>Array.from(crypto.getRandomValues(new Uint8Array(32))).map(x=>x.toString(16).padStart(2,'0')).join('');
export const sessionCookie=(key,value,age)=>`${key}=${value}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${age}`;
export async function user(r){
 const value=cookie(r,COOKIE);if(!/^[a-f0-9]{64}$/.test(value))return null;
 return env.DB.prepare('SELECT u.* FROM mj_users u JOIN mj_sessions s ON s.user_id=u.id WHERE s.id=? AND s.expires_at>?').bind(await hash(value),Date.now()).first();
}
// Sesión deslizante: cada vez que abres la app se renueva por otro año.
export async function renewSession(r){
 const value=cookie(r,COOKIE);if(!/^[a-f0-9]{64}$/.test(value))return null;
 const until=Date.now()+SESSION_DAYS*86400000;
 const row=await env.DB.prepare('UPDATE mj_sessions SET expires_at=? WHERE id=? AND expires_at>? RETURNING id').bind(until,await hash(value),Date.now()).first();
 return row?sessionCookie(COOKIE,value,SESSION_DAYS*86400):null;
}
export async function journalOwner(r){const u=await user(r);return u?.journal_owner||null;}
let keys,keysUntil=0;
function bytes(s){return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));}
export async function verifyGoogle(token,nonce){
 if(typeof token!=='string'||token.length>12000)throw Error('Respuesta de Google inválida.');
 const parts=token.split('.');if(parts.length!==3)throw Error('Respuesta de Google inválida.');
 const head=JSON.parse(new TextDecoder().decode(bytes(parts[0]))),claim=JSON.parse(new TextDecoder().decode(bytes(parts[1])));
 if(head.alg!=='RS256'||!head.kid)throw Error('Firma no admitida.');
 if(!keys||keysUntil<Date.now()){const response=await fetch('https://www.googleapis.com/oauth2/v3/certs');if(!response.ok)throw Error('Google no está disponible.');keys=(await response.json()).keys;keysUntil=Date.now()+300000;}
 const jwk=keys.find(k=>k.kid===head.kid);if(!jwk){keysUntil=0;throw Error('Vuelve a iniciar sesión con Google.');}
 const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
 if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,bytes(parts[2]),new TextEncoder().encode(parts[0]+'.'+parts[1])))throw Error('Firma de Google inválida.');
 const now=Math.floor(Date.now()/1000);
 if(!['https://accounts.google.com','accounts.google.com'].includes(claim.iss)||claim.aud!==env.GOOGLE_CLIENT_ID||claim.exp<=now||claim.iat>now+60||claim.nonce!==nonce||!nonce||!claim.sub||claim.email_verified!==true)throw Error('La sesión de Google no es válida.');
 return claim;
}
