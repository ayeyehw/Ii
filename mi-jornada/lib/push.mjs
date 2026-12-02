// Notificaciones Web Push (RFC 8030 / 8291 / 8292) sin servicios externos: cifrado aes128gcm + firma VAPID.
// Claves: VAPID_PUBLIC_KEY (variable, base64url del punto P-256 sin comprimir) y VAPID_PRIVATE_JWK (secreto, JWK).
import {analyzeAttendance,chileClock} from './domain/attendance.mjs';
import {addDays,minutes} from './domain/core.mjs';

const enc=new TextEncoder();
const b64u=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64u=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((s.length+3)%4)),c=>c.charCodeAt(0));
const concat=(...parts)=>{const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let o=0;for(const p of parts){out.set(p,o);o+=p.length;}return out;};
async function hkdf(salt,ikm,info,length){const key=await crypto.subtle.importKey('raw',ikm,'HKDF',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},key,length*8));}

export async function encrypt(payload,p256dh,auth){
 const uaPublic=unb64u(p256dh),authSecret=unb64u(auth);
 const local=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
 const asPublic=new Uint8Array(await crypto.subtle.exportKey('raw',local.publicKey));
 const uaKey=await crypto.subtle.importKey('raw',uaPublic,{name:'ECDH',namedCurve:'P-256'},false,[]);
 const shared=new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:uaKey},local.privateKey,256));
 const ikm=await hkdf(authSecret,shared,concat(enc.encode('WebPush: info\0'),uaPublic,asPublic),32);
 const salt=crypto.getRandomValues(new Uint8Array(16));
 const cek=await hkdf(salt,ikm,enc.encode('Content-Encoding: aes128gcm\0'),16),nonce=await hkdf(salt,ikm,enc.encode('Content-Encoding: nonce\0'),12);
 const key=await crypto.subtle.importKey('raw',cek,'AES-GCM',false,['encrypt']);
 const cipher=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce},key,concat(enc.encode(payload),new Uint8Array([2]))));
 const header=new Uint8Array(21);header.set(salt,0);new DataView(header.buffer).setUint32(16,4096);header[20]=65;
 return concat(header,asPublic,cipher);
}

let signingKey;
async function vapidHeader(endpoint,env){
 if(!signingKey)signingKey=await crypto.subtle.importKey('jwk',JSON.parse(env.VAPID_PRIVATE_JWK),{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
 const head=b64u(enc.encode(JSON.stringify({typ:'JWT',alg:'ES256'}))),claims=b64u(enc.encode(JSON.stringify({aud:new URL(endpoint).origin,exp:Math.floor(Date.now()/1000)+12*3600,sub:env.PUBLIC_SITE_ORIGIN||'https://app.mijornada.workers.dev'})));
 const sig=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},signingKey,enc.encode(head+'.'+claims));
 return `vapid t=${head}.${claims}.${b64u(sig)}, k=${env.VAPID_PUBLIC_KEY}`;
}

export const pushReady=env=>!!(env.VAPID_PUBLIC_KEY&&env.VAPID_PRIVATE_JWK);

export async function sendToSubscription(db,env,sub,message){
 const body=await encrypt(JSON.stringify(message),sub.p256dh,sub.auth);
 const response=await fetch(sub.endpoint,{method:'POST',headers:{'Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream',TTL:String(message.ttl||43200),Urgency:message.urgency||'normal',Authorization:await vapidHeader(sub.endpoint,env)},body});
 if(response.status===404||response.status===410)await db.prepare('DELETE FROM push_subscriptions WHERE id = ?').bind(sub.id).run();
 return response.ok;
}

// Envía a todos los dispositivos de la persona, una sola vez por clave (no repite avisos).
export async function notifyOwner(db,env,owner,key,message){
 if(!pushReady(env))return 0;
 const subs=(await db.prepare('SELECT id,endpoint,p256dh,auth FROM push_subscriptions WHERE owner_id = ?').bind(owner).all()).results;
 if(!subs.length)return 0;
 const fresh=await db.prepare('INSERT INTO push_log (owner_id,key,sent_at) VALUES (?,?,?) ON CONFLICT DO NOTHING RETURNING key').bind(owner,key,new Date().toISOString()).first();
 if(!fresh)return 0;
 let sent=0;for(const sub of subs.slice(0,4)){try{if(await sendToSubscription(db,env,sub,message))sent++;}catch(e){console.error('push failed',e?.message);}}
 return sent;
}

const dayName=date=>new Date(date+'T12:00:00Z').toLocaleDateString('es-CL',{weekday:'long',day:'numeric',month:'short',timeZone:'UTC'});

// Avisos tras una sincronización: horario nuevo de Breik y marcas olvidadas.
export async function notifyAfterSync(db,env,owner,{newShifts=[],data,newOvertime=[]}){
 if(!pushReady(env))return;
 const clock=chileClock(),today=clock.slice(0,10),now=new Date();
 const weeks=new Map();for(const s of newShifts){if(s.off||s.date<today)continue;const id=s.breikMessageId||s.date;(weeks.get(id)||weeks.set(id,[]).get(id)).push(s);}
 for(const [id,list] of weeks){list.sort((a,b)=>a.date.localeCompare(b.date));await notifyOwner(db,env,owner,'breik:'+id,{title:'📅 Llegó tu horario',body:`${list.length} turno${list.length===1?'':'s'} desde el ${dayName(list[0].date)}. Toca para verlos.`,url:'/jornada/#semana',tag:'horario'});}
 for(const x of newOvertime){const h=Math.floor(x.minutes/60),m=x.minutes%60;await notifyOwner(db,env,owner,'auto-extra:'+x.date,{title:'Horas extra detectadas',body:`${h?h+' h ':''}${m?m+' min ':''}el ${dayName(x.date)}. Ya quedaron registradas en Mis horas.`,url:'/jornada/#horas',tag:'extra-'+x.date});}
 const yesterday=addDays(today,-1);
 for(const shift of (data?.shifts||[])){
  if(shift.off||(shift.date!==today&&shift.date!==yesterday)||shift.attendanceMode==='manual')continue;
  const a=analyzeAttendance(shift,data.marks||[],now),start=shift.date+'T'+shift.start+':00',endDate=minutes(shift.end)<=minutes(shift.start)?addDays(shift.date,1):shift.date,end=endDate+'T'+shift.end+':00';
  const after=(iso,min)=>new Date(clock)-new Date(iso)>min*60000;
  if(!a.events.length&&after(start,45)&&!after(end,0))await notifyOwner(db,env,owner,'missing-in:'+shift.date,{title:'¿Marcaste tu entrada?',body:`Tu turno empezó a las ${shift.start} y no vemos tu marca de GeoVictoria.`,url:'/jornada/#semana',tag:'marca-'+shift.date});
  if(a.events.length&&!a.closed&&after(end,90)&&!after(end,24*60))await notifyOwner(db,env,owner,'missing-out:'+shift.date,{title:'Te falta marcar la salida',body:`Turno del ${dayName(shift.date)}: hay entrada pero no salida.`,url:'/jornada/#semana',tag:'marca-'+shift.date});
 }
}
