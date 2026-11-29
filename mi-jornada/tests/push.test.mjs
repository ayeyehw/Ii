// Prueba de ida y vuelta del cifrado Web Push (RFC 8291): cifra como el servidor y descifra como el navegador.
import test from 'node:test';import assert from 'node:assert/strict';
import {encrypt} from '../lib/push.mjs';
const b64u=b=>Buffer.from(b).toString('base64url');
async function hkdf(salt,ikm,info,len){const k=await crypto.subtle.importKey('raw',ikm,'HKDF',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},k,len*8));}
test('el navegador puede descifrar el mensaje',async()=>{
 const ua=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
 const uaPub=new Uint8Array(await crypto.subtle.exportKey('raw',ua.publicKey)),auth=crypto.getRandomValues(new Uint8Array(16));
 const body=await encrypt(JSON.stringify({title:'Hola',body:'Prueba ñ 📅'}),b64u(uaPub),b64u(auth));
 const salt=body.slice(0,16),rs=new DataView(body.buffer,body.byteOffset).getUint32(16),idlen=body[20],asPub=body.slice(21,21+idlen),cipher=body.slice(21+idlen);
 assert.equal(rs,4096);assert.equal(idlen,65);
 const asKey=await crypto.subtle.importKey('raw',asPub,{name:'ECDH',namedCurve:'P-256'},false,[]);
 const shared=new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:asKey},ua.privateKey,256));
 const te=new TextEncoder(),cat=(...p)=>{const o=new Uint8Array(p.reduce((n,x)=>n+x.length,0));let i=0;for(const x of p){o.set(x,i);i+=x.length;}return o;};
 const ikm=await hkdf(auth,shared,cat(te.encode('WebPush: info\0'),uaPub,asPub),32);
 const cek=await hkdf(salt,ikm,te.encode('Content-Encoding: aes128gcm\0'),16),nonce=await hkdf(salt,ikm,te.encode('Content-Encoding: nonce\0'),12);
 const key=await crypto.subtle.importKey('raw',cek,'AES-GCM',false,['decrypt']);
 const plain=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:nonce},key,cipher));
 assert.equal(plain.at(-1),2);
 assert.deepEqual(JSON.parse(new TextDecoder().decode(plain.slice(0,-1))),{title:'Hola',body:'Prueba ñ 📅'});
});
