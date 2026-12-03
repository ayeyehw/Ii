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
test('mapas: los mensajes solo llegan a quienes están en el mismo mapa',async()=>{
 const ctx=fakeCtx(),room=new PlazaRoom(ctx,{});
 const a=await enter(room,ctx,'ana'),b=await enter(room,ctx,'beto');
 room.room.players.forEach(p=>{if(p.owner==='ana'){p.x=468;p.y=160;}});
 await room.webSocketMessage(a,JSON.stringify({t:'warp'}));
 assert.equal(a.last('hello').map,'bosque');assert.ok(b.last('leave'));
 const before=b.sent.length;
 await room.webSocketMessage(a,JSON.stringify({t:'say',text:'hola bosque'}));
 assert.equal(b.sent.filter(m=>m.t==='say').length,0,'beto está en la plaza');
 assert.ok(b.sent.length>=before);
});
test('perfil: las monedas se guardan y vuelven al reconectar; lo recogido llega a la mochila',async()=>{
 const store=new Map(),ctx={...fakeCtx(),storage:{get:async k=>store.get(k),put:async(k,v)=>store.set(k,structuredClone(v))}};
 const room=new PlazaRoom(ctx,{});
 const a=await enter(room,ctx,'ana');
 const it=[...room.room.items.values()].find(i=>i.map==='plaza');it.k='rosa';
 const p=[...room.room.players.values()][0];p.x=it.x;p.y=it.y;
 await room.webSocketMessage(a,JSON.stringify({t:'take',id:it.id}));
 assert.deepEqual(a.last('me').bag.map(i=>i.tpl),['rosa']);assert.equal('inv' in store.get('pl:ana'),false);
 const fresh=new PlazaRoom({...fakeCtx(),storage:ctx.storage},{});
 const a2=new FakeWS();await fresh.accept(a2,{owner:'ana',name:'ana',look:null,admin:false});
 assert.equal(a2.last('me').coins,60);
});
test('perfil viejo: el inventario guardado antes pasa a objetos',async()=>{
 const store=new Map([['inv:ana',['bomba']]]),ctx={...fakeCtx(),storage:{get:async k=>store.get(k),put:async(k,v)=>store.set(k,structuredClone(v))}};
 const room=new PlazaRoom(ctx,{});const a=await enter(room,ctx,'ana');
 assert.deepEqual(a.last('me').bag.map(i=>i.tpl),['bomba']);assert.equal(store.get('pl:ana').migrated,true);
});
test('regalar una rosa: le llega a la otra persona y se guarda su perfil',async()=>{
 const store=new Map([['pl:ana',{inv:['rosa']}]]),ctx={...fakeCtx(),storage:{get:async k=>store.get(k),put:async(k,v)=>store.set(k,structuredClone(v))}};
 const room=new PlazaRoom(ctx,{});
 const a=await enter(room,ctx,'ana'),b=await enter(room,ctx,'beto');
 const pa=[...room.room.players.values()].find(p=>p.owner==='ana'),pb=[...room.room.players.values()].find(p=>p.owner==='beto');
 pb.x=pa.x+10;pb.y=pa.y;
 await room.webSocketMessage(a,JSON.stringify({t:'use',uid:a.last('me').bag[0].uid}));
 assert.deepEqual(b.last('me').bag.map(i=>i.tpl),['rosa']);assert.equal(b.last('gift').from,'ana');assert.deepEqual(a.last('me').bag,[]);
});
test('hibernación: los ítems del suelo son los mismos para todos al despertar',async()=>{
 const store=new Map(),storage={get:async k=>store.get(k),put:async(k,v)=>store.set(k,structuredClone(v))};
 const ctx={...fakeCtx(),storage},room=new PlazaRoom(ctx,{});
 const a=await enter(room,ctx,'ana');
 const before=a.last('hello').items.map(i=>i.id).sort();
 assert.ok(before.length>0);
 assert.deepEqual(store.get('world').items.filter(i=>i.map==='plaza').map(i=>i.id).sort(),before);
 const again=new PlazaRoom(ctx,{}); // la sala durmió y despertó
 const b=await enter(again,ctx,'beto');
 assert.deepEqual(b.last('hello').items.map(i=>i.id).sort(),before);
 // ana recoge uno: beto lo ve desaparecer y queda guardado
 const it=[...again.room.items.values()].find(i=>i.map==='plaza');
 const p=[...again.room.players.values()].find(q=>q.owner==='ana');p.x=it.x;p.y=it.y;
 await again.webSocketMessage(a,JSON.stringify({t:'take',id:it.id}));
 assert.equal(b.last('gone').id,it.id);
 assert.ok(!store.get('world').items.some(i=>i.id===it.id));
});
test('recoger un ítem que ya no existe: solo a ti te llega que desapareció',async()=>{
 const ctx=fakeCtx(),room=new PlazaRoom(ctx,{});
 const a=await enter(room,ctx,'ana'),b=await enter(room,ctx,'beto');
 const nb=b.sent.length;
 await room.webSocketMessage(a,JSON.stringify({t:'take',id:'fantasma'}));
 assert.deepEqual(a.last('gone'),{t:'gone',id:'fantasma',by:null});
 assert.ok(!b.sent.slice(nb).some(m=>m.t==='gone'));
});
