import test from 'node:test';import assert from 'node:assert/strict';
import {PlazaRoom,REGALOS} from '../lib/plaza-room.mjs';
import {DatabaseSync} from 'node:sqlite';
import {rollItem,addItem} from '../lib/plaza-items.mjs';import {MUELLE} from '../lib/plaza-pesca.mjs';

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
 await room.webSocketMessage(a,JSON.stringify({t:'move',x:300,y:460}));
 const again=new PlazaRoom(ctx,{});
 const c=await enter(again,ctx,'caro');
 const players=c.last('hello').players;
 assert.equal(players.length,3);
 assert.deepEqual(players.filter(p=>p.name==='ana').map(p=>[p.x,p.y]),[[300,460]]);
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
 room.room.players.forEach(p=>{if(p.owner==='ana'){p.x=715;p.y=176;}});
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
test('regalar una rosa: se gasta, le llega el aviso y se guarda su contador',async()=>{
 const store=new Map([['pl:ana',{inv:['rosa']}]]),ctx={...fakeCtx(),storage:{get:async k=>store.get(k),put:async(k,v)=>store.set(k,structuredClone(v))}};
 const room=new PlazaRoom(ctx,{});
 const a=await enter(room,ctx,'ana'),b=await enter(room,ctx,'beto');
 const pa=[...room.room.players.values()].find(p=>p.owner==='ana'),pb=[...room.room.players.values()].find(p=>p.owner==='beto');
 pb.x=pa.x+10;pb.y=pa.y;
 await room.webSocketMessage(a,JSON.stringify({t:'use',uid:a.last('me').bag[0].uid}));
 assert.deepEqual(b.last('me').bag,[]);assert.equal(b.last('gift').from,'ana');assert.deepEqual(a.last('me').bag,[]);assert.equal(store.get('pl:beto').rosas,1);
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

// Imita ctx.storage.sql de Cloudflare: exec(q, ...binds) → {toArray(), one()}.
function fakeSql(){const db=new DatabaseSync(':memory:');return {db,exec(q,...b){const st=db.prepare(q);if(/^\s*select/i.test(q)){const rows=st.all(...b).map(r=>({...r}));return {toArray:()=>rows,one:()=>rows[0]};}st.run(...b);return {toArray:()=>[],one:()=>undefined};}};}
function dbCtx(store=new Map(),sql=fakeSql()){return {...fakeCtx(),storage:{sql,get:async k=>store.get(k),put:async(k,v)=>store.set(k,structuredClone(v))},store,sql};}
const again=(ctx)=>({...fakeCtx(),storage:ctx.storage,store:ctx.store,sql:ctx.sql});
const rows=(ctx)=>ctx.sql.db.prepare('SELECT uid, owner FROM items').all();
test('objetos: se guardan y vuelven al reconectar, con lo equipado equipado',async()=>{
 const ctx=dbCtx(new Map([['pl:ana',{inv:['espada','bomba']}]]));
 const room=new PlazaRoom(ctx,{}),a=await enter(room,ctx,'ana');
 const esp=a.last('me').bag.find(i=>i.tpl==='espada_piedra');
 await room.webSocketMessage(a,JSON.stringify({t:'use',uid:esp.uid}));
 assert.equal(a.last('me').weapon.k,'espada_piedra');
 const c2=again(ctx),fresh=new PlazaRoom(c2,{}),a2=await enter(fresh,c2,'ana');
 const bag=a2.last('me').bag;
 assert.deepEqual(bag.map(i=>i.tpl).sort(),['bomba','espada_piedra']);
 assert.equal(bag.find(i=>i.uid===esp.uid).lugar,'equipo:arma');assert.equal(a2.last('me').weapon.k,'espada_piedra');
 assert.equal(rows(ctx).length,2);assert.ok(rows(ctx).every(r=>r.owner==='ana'));
});
test('hibernación: una sala nueva sobre la misma base devuelve los mismos objetos y series',async()=>{
 const ctx=dbCtx(),room=new PlazaRoom(ctx,{}),a=await enter(room,ctx,'ana');
 const it=[...room.room.items.values()].find(i=>i.map==='plaza');it.k='casco_cuero';
 const p=[...room.room.players.values()][0];p.x=it.x;p.y=it.y;
 await room.webSocketMessage(a,JSON.stringify({t:'take',id:it.id}));
 const casco=a.last('me').bag[0];assert.equal(casco.serie,1);
 // despierta con la conexión abierta: sigue pudiendo usar sus objetos
 const woke=new PlazaRoom(ctx,{});
 await woke.webSocketMessage(a,JSON.stringify({t:'equip',uid:casco.uid,slot:'cabeza'}));
 assert.equal(a.last('me').bag[0].lugar,'equipo:cabeza');
 assert.equal(woke.room.serials.get('casco_cuero'),1);
 // soltar un ejemplar: queda en el suelo dentro del mundo guardado
 await woke.webSocketMessage(a,JSON.stringify({t:'drop',uid:casco.uid}));
 assert.equal(rows(ctx).length,0,'en el suelo ya no es de nadie');
 const c2=again(ctx),fresh=new PlazaRoom(c2,{});await fresh.ready;
 const g=[...fresh.room.items.values()].find(i=>i.inst?.uid===casco.uid);assert.ok(g,'el ejemplar sigue en el suelo');assert.equal(g.inst.serie,1);
 assert.equal(fresh.room.serials.get('casco_cuero'),1);
});
test('migración: perfil viejo con inv [bomba, rosa] → objetos; reconectar no los duplica',async()=>{
 const ctx=dbCtx(new Map([['pl:ana',{inv:['bomba','rosa'],coins:7}]]));
 const room=new PlazaRoom(ctx,{});await enter(room,ctx,'ana');
 assert.equal(rows(ctx).length,2);assert.equal(ctx.store.get('pl:ana').migrated,true);
 for(let i=0;i<2;i++){const c=again(ctx),r=new PlazaRoom(c,{}),w=await enter(r,c,'ana');assert.deepEqual(w.last('me').bag.map(x=>x.tpl).sort(),['bomba','rosa']);}
 assert.equal(rows(ctx).length,2);
});
test('sin sql (ctx.storage null) la sala sigue funcionando en memoria',async()=>{
 const ctx=fakeCtx(),room=new PlazaRoom(ctx,{}),a=await enter(room,ctx,'ana');
 const it=[...room.room.items.values()].find(i=>i.map==='plaza');it.k='rosa';
 const p=[...room.room.players.values()][0];p.x=it.x;p.y=it.y;
 await room.webSocketMessage(a,JSON.stringify({t:'take',id:it.id}));
 assert.deepEqual(a.last('me').bag.map(i=>i.tpl),['rosa']);assert.equal(room.room.dirty.size,0);
});

test('casas: se guardan y al despertar otra sala se visita la casa de alguien desconectado con sus muebles y su pared',async()=>{
 const ctx=dbCtx(),room=new PlazaRoom(ctx,{});
 const a=await enter(room,ctx,'ana',{casa:'mia'}),h=a.last('hello'),id=h.casa.id;
 assert.equal(h.mia,true);
 const it=rollItem('pared_hojas',{now:0,por:'Ana',serials:room.room.serials});addItem(room.room,'ana',it);
 await room.webSocketMessage(a,JSON.stringify({t:'pintar',uid:it.uid}));
 assert.equal(a.last('cuarto').pared,'pared_hojas');
 await room.webSocketClose(a,1000);
 const c2=again(ctx),fresh=new PlazaRoom(c2,{}),b=await enter(fresh,c2,'beto',{casa:id}),hb=b.last('hello');
 assert.equal(hb.map,'casa:'+id);assert.equal(hb.mia,false);assert.equal(hb.casa.nombre,'ana');assert.equal(hb.casa.pared,'pared_hojas');
 assert.deepEqual(hb.casa.muebles.map(m=>m.tpl),['cama_campamento']);
 assert.equal(ctx.sql.db.prepare('SELECT id FROM casas').all().length,2,'la de Ana y la de Beto');
});
test('conectar con casa entra directo a la casa; corazones y puerta cerrada se guardan',async()=>{
 const ctx=dbCtx(),room=new PlazaRoom(ctx,{});
 const a=await enter(room,ctx,'ana',{casa:'mia'}),id=a.last('hello').casa.id;
 const b=await enter(room,ctx,'beto',{casa:id});
 assert.equal(b.last('hello').map,'casa:'+id);
 assert.ok(!b.sent.some(m=>m.t==='hello'&&m.map==='plaza'),'nunca pasó por la plaza');
 await room.webSocketMessage(b,JSON.stringify({t:'corazon'}));
 assert.equal(a.last('corazones').n,1);
 await room.webSocketMessage(a,JSON.stringify({t:'abrir',abierta:false}));
 const row=JSON.parse(ctx.sql.db.prepare('SELECT data FROM casas WHERE id = ?').get(id).data);
 assert.equal(row.corazones,1);assert.equal(row.abierta,false);assert.equal(b.last('aviso').k,'cerrada');
});
test('hibernación con gente dentro de una casa: al despertar todo sigue funcionando',async()=>{
 const ctx=dbCtx(),room=new PlazaRoom(ctx,{});
 const a=await enter(room,ctx,'ana',{casa:'mia'}),id=a.last('hello').casa.id;
 const b=await enter(room,ctx,'beto',{casa:id});
 const lamp=[...room.room.ledger.get('ana').values()].find(i=>i.tpl==='lampara_mesa');
 await room.webSocketMessage(a,JSON.stringify({t:'poner',uid:lamp.uid,i:4,j:2,dir:0}));
 await room.webSocketClose(a,1000);
 const woke=new PlazaRoom(ctx,{}); // despierta con Beto conectado dentro de la casa de Ana (que ya se fue)
 await woke.webSocketMessage(b,JSON.stringify({t:'prender',uid:lamp.uid}));
 assert.equal(b.last('luz').on,true);
});
test('echar: quien fue echado no vuelve en 10 minutos aunque la sala se duerma o se reinicie',async()=>{
 const ctx=dbCtx(),room=new PlazaRoom(ctx,{});
 const a=await enter(room,ctx,'ana',{casa:'mia'}),id=a.last('hello').casa.id;
 const b=await enter(room,ctx,'beto',{casa:id});
 const beto=[...room.room.players.values()].find(p=>p.owner==='beto');
 await room.webSocketMessage(a,JSON.stringify({t:'echar',id:beto.id}));
 assert.equal(b.last('aviso').k,'echado');assert.notEqual(b.last('hello').casa.id,id);
 const woke=new PlazaRoom(ctx,{}); // la sala se durmió con las dos conexiones abiertas y despertó
 await woke.webSocketMessage(b,JSON.stringify({t:'casa',id}));
 assert.equal(b.last('aviso').k,'vetado','al despertar sigue sin poder entrar');assert.notEqual(b.last('hello').casa.id,id);
 const c2=again(ctx),fresh=new PlazaRoom(c2,{}),b2=await enter(fresh,c2,'beto',{casa:id}); // reinicio (p. ej. al publicar)
 assert.equal(b2.last('aviso').k,'vetado','tras un reinicio tampoco');assert.notEqual(b2.last('hello').casa.id,id);
 assert.ok(!JSON.stringify(b2.sent).includes('vetos'),'los vetos nunca llegan al navegador');
});

// Un teléfono que perdió la red: la sala le manda el cierre pero nunca llega la respuesta, así que Cloudflare la sigue
// listando en getWebSockets() hasta notar la desconexión (y con ella su adjunto, que es una copia vieja del perfil).
class WSMuda extends FakeWS{close(code){this.cerrada=code;}}
test('hibernación: una conexión vieja que sigue listada no pisa el perfil guardado (el tiburón de la fuente no se pierde)',async()=>{
 const ctx=dbCtx(),room=new PlazaRoom(ctx,{});
 const vieja=new WSMuda();await room.accept(vieja,{owner:'juan',name:'juan',look:null,admin:false});
 const b=await enter(room,ctx,'juan');                       // vuelve a entrar: la sala cierra la vieja, el teléfono no contesta
 assert.equal(vieja.cerrada,4000);
 const p=[...room.room.players.values()].find(q=>q.owner==='juan');p.x=360;p.y=398;   // junto a la fuente
 const r=Math.random;Math.random=()=>0.05;                   // épico y el primero de su grupo: el tiburón (45)
 try{await room.webSocketMessage(b,JSON.stringify({t:'wish'}));}finally{Math.random=r;}
 assert.equal(b.last('wish').c,45);assert.ok(ctx.store.get('pl:juan').own.includes(45));
 b.closed=1000;await room.webSocketClose(b,1000);            // sale del juego
 const woke=new PlazaRoom(ctx,{});await woke.ready;          // la sala se durmió y despierta con la vieja aún listada
 const c=await enter(woke,ctx,'juan');                       // vuelve a entrar más tarde
 assert.ok(c.last('me').own.includes(45),'el tiburón sigue siendo suyo');
 assert.ok(ctx.store.get('pl:juan').own.includes(45),'y sigue guardado');
});
const sha=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
test('regalo de la administración: el compañero perdido llega al entrar, con su revelación, una sola vez y guardado',async()=>{
 const ctx=dbCtx(new Map([['pl:luz',{own:[22,23],coins:5,migrated:true}]])),room=new PlazaRoom(ctx,{});
 room.regalos=[{para:await sha('luz'),c:45}];
 const a=await enter(room,ctx,'luz');
 assert.ok(a.last('me').own.includes(45));assert.equal(a.last('wish').c,45);assert.equal(a.last('wish').dup,false);
 assert.ok(ctx.store.get('pl:luz').own.includes(45),'queda guardado');assert.equal(ctx.store.get('pl:luz').coins,5,'no cobra monedas');
 const b=await enter(room,ctx,'beto');
 assert.ok(!b.last('me').own.includes(45),'a nadie más');assert.equal(b.last('wish'),undefined);
 a.closed=1000;await room.webSocketClose(a,1000);
 const c2=again(ctx),fresh=new PlazaRoom(c2,{});fresh.regalos=room.regalos;
 const a2=await enter(fresh,c2,'luz');
 assert.equal(a2.last('wish'),undefined,'la revelación no se repite');assert.ok(a2.last('me').own.includes(45));
});
test('la lista de regalos solo guarda huellas SHA-256, nunca un id',async()=>{
 assert.ok(REGALOS.length>0);
 for(const g of REGALOS){assert.match(g.para,/^[0-9a-f]{64}$/);assert.ok(Number.isInteger(g.c)&&g.c>=0&&g.c<54);}
});
test('paredes retiradas: +30 monedas una vez; despertar la sala y volver a entrar no paga de nuevo',async()=>{
 const ctx=dbCtx(),room=new PlazaRoom(ctx,{});
 const a=await enter(room,ctx,'ana',{casa:'mia'}),id=a.last('hello').casa.id;
 // la casa queda como antes de los arreglos, con una pared retirada puesta
 const R=room.room,casa=R.casas.get(id);casa.arreglos=[];R.casasSucias.add(id);
 const it=rollItem('pared_gato',{now:0,por:'Ana',serials:R.serials});addItem(R,'ana',it);it.lugar='pared';R.dirty.add(it.uid);
 await room.webSocketClose(a,1000);await room.persist('x',[]);
 const c0=R.profiles.get('ana').coins;
 const c2=again(ctx),w1=new PlazaRoom(c2,{}),a1=await enter(w1,c2,'ana',{casa:'mia'});
 assert.equal(a1.last('me').coins,c0+30);assert.equal(a1.last('hello').casa.pared,null);
 await w1.webSocketClose(a1,1000);
 const c3=again(ctx),w2=new PlazaRoom(c3,{}),a2=await enter(w2,c3,'ana',{casa:'mia'});
 assert.equal(a2.last('me').coins,c0+30,'no paga de nuevo');
 assert.equal(ctx.sql.db.prepare('SELECT uid FROM items WHERE uid = ?').all(it.uid).length,0,'sale del libro');
});
test('bienvenida: de la dueña queda tras guardar y cargar la sala',async()=>{
 const ctx=dbCtx(),room=new PlazaRoom(ctx,{});
 const a=await enter(room,ctx,'ana',{casa:'mia'});
 assert.equal(a.last('hello').casa.bienvenida,false);
 await room.webSocketMessage(a,JSON.stringify({t:'bienvenida'}));
 await room.webSocketClose(a,1000);
 const c2=again(ctx),w=new PlazaRoom(c2,{}),a2=await enter(w,c2,'ana',{casa:'mia'});
 assert.equal(a2.last('hello').casa.bienvenida,true);
});
test('calabozo: si la sala se duerme a mitad de partida, la partida sigue guardada y se puede cobrar',async()=>{
 const store=new Map(),storage={get:async k=>store.get(k),put:async(k,v)=>store.set(k,structuredClone(v))};
 const base=fakeCtx(),ctx={...base,storage},room=new PlazaRoom(ctx,{});await room.ready;
 const a=await enter(room,ctx,'ana');
 const t0=Date.now;try{
  await room.webSocketMessage(a,JSON.stringify({t:'calabozo'}));
  const id=a.last('calabozo').id;
  const dormida=new PlazaRoom(ctx,{});await dormida.ready; // hibernación: la sala se rehace desde el almacenamiento
  Date.now=()=>t0()+60000;
  await dormida.webSocketMessage(a,JSON.stringify({t:'calabozo'}));
  assert.equal(a.last('calabozoGuardada').etapa,0);
  await dormida.webSocketMessage(a,JSON.stringify({t:'calabozoFin',id}));
  assert.equal(a.last('calabozoPremio').coins,4);
 }finally{Date.now=t0;}
});
// La sala se duerme a los segundos de silencio. Antes de eso siempre corre el repaso, que aquí se llama a mano.
test('dormir no pierde lo que no avisa con un "me": la caña echada, el pez, el patio, el asiento y quien está abajo',async()=>{
 const ctx=dbCtx(),room=new PlazaRoom(ctx,{});const a=await enter(room,ctx,'ana'),b=await enter(room,ctx,'beto');
 const de=(r,o)=>[...r.room.players.values()].find(p=>p.owner===o),di=(r,ws,m)=>r.webSocketMessage(ws,JSON.stringify(m)),t0=Date.now;
 try{
  Object.assign(de(room,'ana'),{map:'fragua',x:MUELLE.x,y:MUELLE.y});
  await di(room,a,{t:'pesca',a:'lanzar',fuerza:0.5,dir:0});assert.equal(a.last('pesca').a,'lanzado');
  await di(room,b,{t:'sit'});await di(room,b,{t:'abajo',on:true});await room.repasar();
  const r2=new PlazaRoom(ctx,{});await r2.ready;
  assert.equal(de(r2,'beto').abajo,true);assert.equal(!!de(r2,'beto').sit,!!de(room,'beto').sit);
  Date.now=()=>t0()+15000;await di(r2,a,{t:'pesca',a:'atrapar'});assert.equal(a.last('pesca').a,'captura');
  const album=JSON.stringify(r2.room.profiles.get('ana').pesca);await r2.repasar();
  assert.equal(JSON.stringify(ctx.store.get('pl:ana').pesca),album);
  await di(r2,a,{t:'patio',k:'va',fam:'espada'});await r2.repasar();
  const r3=new PlazaRoom(ctx,{});await r3.ready;assert.equal(de(r3,'ana').patio.fam,'espada');assert.equal(JSON.stringify(r3.room.profiles.get('ana').pesca),album);
 }finally{Date.now=t0;}
});
test('al irse se guarda lo último que cambió, tuyo y del mundo, aunque no haya pasado el rato',async()=>{
 const ctx=dbCtx(),room=new PlazaRoom(ctx,{});const a=await enter(room,ctx,'ana');
 room.room.profiles.get('ana').cristales=3;room.room.jefeSucio=true;room.room.jefePasado=null;room.jefeT=Date.now();ctx.store.delete('world');
 await room.webSocketClose(a,1000);
 assert.equal(ctx.store.get('pl:ana').cristales,3);assert.ok(ctx.store.get('world'));
});
test('el repaso no escribe si no cambió nada, y si el adjunto no cabe se guarda sin el perfil',async()=>{
 const ctx=dbCtx(),room=new PlazaRoom(ctx,{});const a=await enter(room,ctx,'ana');let n=0;const put=ctx.storage.put;ctx.storage.put=(k,v)=>{n++;return put(k,v);};
 await room.repasar();assert.equal(n,0);room.room.profiles.get('ana').coins++;await room.repasar();assert.equal(n,1);
 const ser=a.serializeAttachment;a.serializeAttachment=function(x){if(x.prof)throw new Error('16 KB');ser.call(this,x);};
 [...room.room.players.values()][0].x=333;await room.repasar();assert.equal(a.att.p.x,333);assert.equal(a.att.prof,undefined);
});
test('un grupo que espera quieto no se deshace cuando la sala se duerme',async()=>{
 const ctx=dbCtx(),room=new PlazaRoom(ctx,{});const a=await enter(room,ctx,'ana'),b=await enter(room,ctx,'beto'),di=(r,ws,m)=>r.webSocketMessage(ws,JSON.stringify(m)),t0=Date.now;
 try{
  await di(room,a,{t:'grupo',a:'crear'});const id=a.last('grupo').g.id;
  const r2=new PlazaRoom(ctx,{});await r2.ready;Date.now=()=>t0()+30000;
  await di(r2,b,{t:'grupo',a:'unir',id});assert.equal(b.last('grupo').g?.id,id);assert.equal(b.last('grupo').yo,1);
  const r3=new PlazaRoom(ctx,{});await r3.ready;Date.now=()=>t0()+60000;
  await di(r3,a,{t:'grupo',a:'bajar'});assert.equal(b.last('grupo').g.jugando,true);assert.equal(b.last('grupo').g.n0,2);
  // beto se corta mientras duerme: en partida conserva su puesto dos minutos
  b.closed=1006;const r4=new PlazaRoom(ctx,{});await r4.ready;assert.ok([...r4.room.grupos.values()][0].m[1].fuera);
  const b2=await enter(r4,ctx,'beto');assert.equal(b2.last('grupo').yo,1);assert.equal(b2.last('grupo').g.m[1].fuera,false);
  // todos se van: no queda guardado nada
  await r4.webSocketClose(a,1000);await r4.webSocketClose(b2,1000);assert.deepEqual(ctx.store.get('grupos'),[]);
  // y uno viejo que quedó de una sala que se cortó entera no reaparece
  ctx.store.set('grupos',[{id:'viejo',host:0,jugando:false,seed:0,n0:0,t0:0,m:[{owner:'ana',name:'ana',look:null},null,null,null]}]);const c5=again(ctx),r5=new PlazaRoom(c5,{});await enter(r5,c5,'ana');assert.deepEqual(ctx.store.get('grupos'),[]);
 }finally{Date.now=t0;}
});
test('grupo: si la red se atrasa y los mensajes llegan todos juntos, no se bota ninguno',async()=>{
 const ctx=dbCtx(),room=new PlazaRoom(ctx,{});const a=await enter(room,ctx,'ana'),b=await enter(room,ctx,'beto'),di=(ws,m)=>room.webSocketMessage(ws,JSON.stringify(m)),t0=Date.now;
 try{
  await di(a,{t:'grupo',a:'crear'});await di(b,{t:'grupo',a:'unir',id:a.last('grupo').g.id});Date.now=()=>t0()+1000;await di(a,{t:'grupo',a:'bajar'});
  for(let i=0;i<90;i++)await di(a,{t:'g',d:{k:'p',i}});assert.equal(b.sent.filter(m=>m.t==='g').length,90);
 }finally{Date.now=t0;}
});
