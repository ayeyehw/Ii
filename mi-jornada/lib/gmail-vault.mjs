const enc=new TextEncoder(),dec=new TextDecoder();
export function base64url(bytes){return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function unbase64(value){const raw=atob(value.replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(raw,c=>c.charCodeAt(0));}
export function randomString(length=32){return base64url(crypto.getRandomValues(new Uint8Array(length)));}
export async function digest(value){return base64url(await crypto.subtle.digest('SHA-256',enc.encode(value)));}
async function key(secret){if(typeof secret!=='string'||secret.length<32)throw Error('Gmail vault is not configured');return crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',enc.encode(secret)),{name:'AES-GCM'},false,['encrypt','decrypt']);}
export async function seal(value,secret,context){const iv=crypto.getRandomValues(new Uint8Array(12)),encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(context)},await key(secret),enc.encode(value));return 'v1.'+base64url(iv)+'.'+base64url(encrypted);}
export async function unseal(value,secret,context){const [version,iv,data]=String(value).split('.');if(version!=='v1'||!iv||!data)throw Error('Invalid encrypted data');return dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unbase64(iv),additionalData:enc.encode(context)},await key(secret),unbase64(data)));}
