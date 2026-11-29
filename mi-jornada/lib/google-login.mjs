// Login unificado: un solo paso con Google (OpenID + Gmail de solo lectura, acceso offline).
// Deja la sesión abierta 1 año y Gmail conectado en el servidor para sincronizar con la app cerrada.
import {env} from 'cloudflare:workers';
import {cookie,hash,secret,sessionCookie,verifyGoogle,COOKIE,SESSION_DAYS} from './session';
import {randomString,digest} from './gmail-vault.mjs';
import {storeRefreshToken,hasActiveGmail} from './gmail-server.mjs';
const AUTH='__Host-mj-auth';
const GMAIL='https://www.googleapis.com/auth/gmail.readonly';
const origin=r=>env.PUBLIC_SITE_ORIGIN||new URL(r.url).origin;
const redirectUri=r=>origin(r)+'/api/auth/callback';
const back=(r,status,extra=[])=>{const h=new Headers({Location:origin(r)+'/jornada/'+(status?'?auth='+status:''),'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});h.append('Set-Cookie',`${AUTH}=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0`);for(const c of extra)h.append('Set-Cookie',c);return new Response(null,{status:303,headers:h});};
export async function startLogin(r){
 if(!env.GOOGLE_CLIENT_ID||!env.GOOGLE_CLIENT_SECRET||!env.GMAIL_VAULT_KEY)return back(r,'setup');
 const q=new URL(r.url).searchParams,state=randomString(),verifier=randomString(48),nonce=randomString();
 const params=new URLSearchParams({client_id:env.GOOGLE_CLIENT_ID,redirect_uri:redirectUri(r),response_type:'code',scope:'openid email profile '+GMAIL,access_type:'offline',state,nonce,code_challenge:await digest(verifier),code_challenge_method:'S256',include_granted_scopes:'true',prompt:q.get('consent')==='1'?'consent select_account':'select_account'});
 const hint=q.get('hint');if(hint&&hint.length<200&&hint.includes('@'))params.set('login_hint',hint);
 return new Response(null,{status:302,headers:{Location:'https://accounts.google.com/o/oauth2/v2/auth?'+params,'Set-Cookie':`${AUTH}=${state}.${verifier}.${nonce}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=600`,'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
}
export async function finishLogin(r){
 const q=new URL(r.url).searchParams,[state,verifier,nonce]=(cookie(r,AUTH)||'').split('.');
 if(!state||!verifier||!nonce||q.get('state')!==state)return back(r,'expired');
 if(q.get('error'))return back(r,q.get('error')==='access_denied'?'denied':'failed');
 const code=q.get('code');if(!code||code.length>4096)return back(r,'failed');
 try{
  const response=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'authorization_code',code,client_id:env.GOOGLE_CLIENT_ID,client_secret:env.GOOGLE_CLIENT_SECRET,redirect_uri:redirectUri(r),code_verifier:verifier})});
  const tokens=await response.json();if(!response.ok||!tokens.id_token)return back(r,'failed');
  const claim=await verifyGoogle(tokens.id_token,nonce);
  if(!String(tokens.scope||'').split(' ').includes(GMAIL))return back(r,'gmail');
  const id='google:'+claim.sub;
  await env.DB.prepare('INSERT INTO mj_users (id,email,name,avatar,journal_owner,created_at) VALUES (?,?,?,NULL,?,?) ON CONFLICT(id) DO UPDATE SET email=excluded.email').bind(id,claim.email,'',id,new Date().toISOString()).run();
  const u=await env.DB.prepare('SELECT journal_owner FROM mj_users WHERE id=?').bind(id).first(),owner=u.journal_owner;
  if(tokens.refresh_token)await storeRefreshToken(env.DB,env,owner,tokens.refresh_token,claim.email);
  else if(!await hasActiveGmail(env.DB,owner)){
   // Google no entregó acceso permanente (ya había consentido antes): pedirlo explícitamente.
   const h=new Headers({Location:origin(r)+'/api/auth/google?consent=1&hint='+encodeURIComponent(claim.email),'Cache-Control':'no-store'});return new Response(null,{status:303,headers:h});
  }
  const session=secret();
  await env.DB.batch([env.DB.prepare('DELETE FROM mj_sessions WHERE expires_at<?').bind(Date.now()),env.DB.prepare('INSERT INTO mj_sessions(id,user_id,expires_at) VALUES (?,?,?)').bind(await hash(session),id,Date.now()+SESSION_DAYS*86400000)]);
  return back(r,'',[sessionCookie(COOKIE,session,SESSION_DAYS*86400)]);
 }catch{return back(r,'failed');}
}
