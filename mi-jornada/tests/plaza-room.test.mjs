import test from 'node:test';import assert from 'node:assert/strict';
import {PlazaRoom} from '../lib/plaza-room.mjs';

class FakeWS{constructor(){this.sent=[];this.closed=null;this.att=null;}send(s){this.sent.push(JSON.parse(s));}close(code){this.closed=code;}serializeAttachment(a){this.att=structuredClone(a);}deserializeAttachment(){return this.att;}last(t){return this.sent.filter(m=>m.t===t).at(-1);}}
function fakeCtx(){const socks=[];return {socks,acceptWebSocket(ws){socks.push(ws);},getWebSockets(){return socks.filter(s=>s.closed===null);},storage:null};}
const enter=async(room,ctx,owner,extra={})=>{const ws=new FakeWS();await room.accept(ws,{owner,name:owner,look:null,admin:false,...extra});return ws;};

test('dos personas se ven, hablan y al salir se avisa',async()=>{
 const ctx=fakeCtx(),room=new PlazaRoom(ctx,{});
 const a=await enter(room,ctx,'ana'),b=await enter(room,ctx,'beto');
 assert.equal(a.last('join').p.name,'beto');
 await room.webSocketMessage(a,JSON.stringify({t:'say',text:'hola'}));
 assert.equal(b.last('say').text,'hola');
 await room.webSocketClose(a,1000);
 assert.ok(b.last('leave'));
});
test('al despertar de la hibernación conserva a quienes siguen conectados',async()=>{
 const ctx=fakeCtx(),room=new PlazaRoom(ctx,{});
 const a=await enter(room,ctx,'ana');await enter(room,ctx,'beto');
 await room.webSocketMessage(a,JSON.stringify({t:'move',x:300,y:250}));
 const again=new PlazaRoom(ctx,{});
 const c=await enter(again,ctx,'caro');
 const players=c.last('hello').players;
 assert.equal(players.length,3);
 assert.deepEqual(players.filter(p=>p.name==='ana').map(p=>[p.x,p.y]),[[300,250]]);
});
test('misma persona en dos conexiones: la vieja se cierra con 4000',async()=>{
 const ctx=fakeCtx(),room=new PlazaRoom(ctx,{});
 const a=await enter(room,ctx,'ana'),a2=await enter(room,ctx,'ana');
 assert.equal(a.closed,4000);assert.equal(a2.last('hello').players.length,1);
});
test('expulsado: recibe kicked, se cierra con 4001 y no puede volver',async()=>{
 const ctx=fakeCtx(),room=new PlazaRoom(ctx,{});
 const a=await enter(room,ctx,'ana'),jefe=await enter(room,ctx,'jefe',{admin:true});
 const id=jefe.last('hello').players.find(p=>p.name==='ana').id;
 await room.webSocketMessage(jefe,JSON.stringify({t:'kick',id}));
 assert.ok(a.last('kicked'));assert.equal(a.closed,4001);
 const back=await enter(room,ctx,'ana');
 assert.ok(back.last('kicked'));assert.equal(back.closed,4001);
});
test('mensajes basura no rompen la sala',async()=>{
 const ctx=fakeCtx(),room=new PlazaRoom(ctx,{});
 const a=await enter(room,ctx,'ana');
 await room.webSocketMessage(a,'no es json');await room.webSocketMessage(a,'x'.repeat(5000));
 assert.equal(a.closed,null);
});
