import test from 'node:test';import assert from 'node:assert/strict';
import {EMOTES,CHARACTER_COUNT,MAX_INV,validLook,firstName,cleanText,createRoom,join,leave,handle,kick,isBanned,tick} from '../lib/plaza-core.mjs';
import {MAPS,walkable,exitAt,findPath} from '../lib/plaza-maps.mjs';
const who=(owner,admin=false)=>({owner,name:owner+' Apellido',look:null,admin});
const self=(out,t)=>out.find(o=>o.to==='self'&&o.msg.t===t)?.msg;
const enter=(r,c,o,now=0,inv=[])=>join(r,c,who(o),now,inv);

test('mapas: inicio, llegadas y lugares de ítems se pueden pisar; hay camino a cada salida',()=>{
 for(const [id,m] of Object.entries(MAPS)){
  assert.ok(walkable(id,...m.spawn),id+' inicio');
  for(const s of m.itemSpots)assert.ok(walkable(id,...s),id+' ítem '+s);
  for(const e of m.exits){
   assert.ok(MAPS[e.to],e.to);assert.ok(walkable(e.to,e.tx,e.ty),'llegada a '+e.to);
   assert.equal(exitAt(e.to,e.tx,e.ty),null,'la llegada no cae en otra salida');
   const p=findPath(id,...m.spawn,e.x+e.w/2,e.y+e.h/2);assert.ok(p&&p.length,'camino a '+e.to);
   const [lx,ly]=p.at(-1);assert.ok(exitAt(id,lx,ly,8),'el camino termina en la salida '+e.to);
  }
 }
});
test('colisiones: no se camina dentro de la fuente ni fuera del mapa',()=>{
 assert.equal(walkable('plaza',240,170),false);
 assert.equal(walkable('plaza',-5,100),false);
 assert.equal(walkable('plaza',240,224),true);
 const p=findPath('plaza',240,224,240,110);assert.ok(p);
 for(const [x,y] of p)assert.ok(walkable('plaza',x,y));
});
test('entrar: hello con el mapa, sus personas, ítems e inventario; join solo al mismo mapa',()=>{
 const r=createRoom();
 const a=enter(r,'c1','ana',0,['rosa']);
 const h=self(a.out,'hello');assert.equal(h.map,'plaza');assert.equal(h.players.length,1);assert.deepEqual(h.inv,['rosa']);
 assert.ok(Array.isArray(h.items));
 const b=enter(r,'c2','beto');
 assert.ok(b.out.some(o=>o.to==='mapOthers'&&o.map==='plaza'&&o.msg.t==='join'&&o.msg.p.name==='beto'));
 assert.ok(b.out.some(o=>o.to==='all'&&o.msg.t==='roster'&&o.msg.list.length===2));
 assert.ok(self(b.out,'hello').players.every(x=>!('owner' in x)),'no expone owner');
 const a2=enter(r,'c3','ana');assert.equal(a2.replaced,'c1');assert.equal(self(a2.out,'hello').players.length,2);
});
test('moverse: solo a lugares que se pueden pisar; ráfagas limitadas',()=>{
 const r=createRoom();enter(r,'c1','ana');
 assert.equal(handle(r,'c1',{t:'move',x:240,y:170},1000).length,0,'dentro de la fuente');
 assert.equal(handle(r,'c1',{t:'move',x:NaN,y:200},1000).length,0);
 const ok=handle(r,'c1',{t:'move',x:240,y:224},1000);assert.equal(ok[0].to,'map');assert.equal(ok[0].msg.x,240);
 let n=0;for(let i=0;i<20;i++)n+=handle(r,'c1',{t:'move',x:200+i,y:224},5000+i).filter(o=>o.msg.t==='move').length;
 assert.equal(n,10);
});
test('chat y gestos: se reparten al mapa; texto limpio y con pausa',()=>{
 const r=createRoom();enter(r,'c1','ana');
 assert.equal(handle(r,'c1',{t:'say',text:'hola'},10000)[0].to,'map');
 assert.equal(handle(r,'c1',{t:'say',text:'hola'},10500).length,0);
 assert.equal(handle(r,'c1',{t:'say',text:'   '},20000).length,0);
 assert.equal(cleanText('<b>hola</b>\n\n  chao'),'<b>hola</b> chao');
 assert.equal([...cleanText('😀'.repeat(100))].length,80);
 assert.deepEqual(EMOTES,['wave','dance','laugh','sit']);
 assert.equal(handle(r,'c1',{t:'emote',e:'sit'},1).length,1);
 assert.equal(handle(r,'c1',{t:'emote',e:'explotar'},2).length,0);
});
test('cambiar de mapa: solo parado en una salida; avisa al mapa viejo y al nuevo',()=>{
 const r=createRoom();enter(r,'c1','ana');enter(r,'c2','beto');
 assert.equal(handle(r,'c1',{t:'warp'},100).length,0,'lejos de la salida');
 const ex=MAPS.plaza.exits.find(e=>e.to==='bosque');
 assert.equal(handle(r,'c1',{t:'move',x:ex.x-2,y:ex.y+ex.h/2},200).length>0,true);
 const out=handle(r,'c1',{t:'warp'},300);
 assert.ok(out.some(o=>o.to==='map'&&o.map==='plaza'&&o.msg.t==='leave'));
 const h=self(out,'hello');assert.equal(h.map,'bosque');assert.equal(h.players.length,1);
 assert.equal(r.players.get('c1').map,'bosque');
 assert.ok(out.some(o=>o.to==='all'&&o.msg.t==='roster'&&o.msg.list.some(p=>p.map==='bosque')));
});
test('ítems: aparecen solos, se recogen de cerca y se guardan en el inventario',()=>{
 const r=createRoom();enter(r,'c1','ana');
 const items=[...r.items.values()].filter(i=>i.map==='plaza');assert.ok(items.length>0,'aparecen al entrar');
 const it=items[0];
 assert.equal(handle(r,'c1',{t:'take',id:it.id},10).length,0,'lejos');
 r.players.get('c1').x=it.x;r.players.get('c1').y=it.y;
 const out=handle(r,'c1',{t:'take',id:it.id},20);
 assert.ok(out.some(o=>o.to==='map'&&o.msg.t==='gone'&&o.msg.id===it.id));
 assert.deepEqual(self(out,'inv').items,[it.k]);
 assert.equal(r.items.has(it.id),false);
 assert.equal(handle(r,'c1',{t:'take',id:it.id},30).length,0,'ya no está');
});
test('inventario lleno: no recoge más de '+MAX_INV,()=>{
 const r=createRoom();enter(r,'c1','ana',0,Array(MAX_INV).fill('rosa'));
 const it=[...r.items.values()][0];r.players.get('c1').x=it.x;r.players.get('c1').y=it.y;
 assert.equal(handle(r,'c1',{t:'take',id:it.id},10).length,0);
});
test('usar: saca del inventario y todos ven el efecto; la bomba golpea a los cercanos',()=>{
 const r=createRoom();enter(r,'c1','ana',0,['bomba','rosa']);enter(r,'c2','beto');
 const pa=r.players.get('c1'),pb=r.players.get('c2');pb.x=pa.x+10;pb.y=pa.y;
 const out=handle(r,'c1',{t:'use',slot:0},10);
 const fx=out.find(o=>o.msg.t==='fx');assert.equal(fx.to,'map');assert.equal(fx.msg.k,'bomba');assert.deepEqual(fx.msg.hits,[pb.id]);
 assert.deepEqual(self(out,'inv').items,['rosa']);
 assert.equal(handle(r,'c1',{t:'use',slot:5},20).length,0);
});
test('soltar: deja el ítem en el suelo para que otro lo recoja',()=>{
 const r=createRoom();enter(r,'c1','ana',0,['diamante']);enter(r,'c2','beto');
 const out=handle(r,'c1',{t:'drop',slot:0},10);
 const sp=out.find(o=>o.msg.t==='spawn');assert.equal(sp.msg.it.k,'diamante');
 const pb=r.players.get('c2');pb.x=sp.msg.it.x;pb.y=sp.msg.it.y;
 assert.deepEqual(self(handle(r,'c2',{t:'take',id:sp.msg.it.id},20),'inv').items,['diamante']);
});
test('reaparición: con el tiempo vuelven a aparecer ítems',()=>{
 const r=createRoom();enter(r,'c1','ana');
 for(const id of [...r.items.keys()])r.items.delete(id);
 assert.equal(tick(r,1000).length,0,'todavía no');
 assert.ok(tick(r,10**7).some(o=>o.msg.t==='spawn'));
});
test('expulsar: solo admin; bloqueo de 10 minutos; salir avisa',()=>{
 const r=createRoom();enter(r,'c1','ana');join(r,'c2',who('jefe',true),0,[]);
 const id=r.players.get('c1').id;
 assert.equal(kick(r,'c1',id,0).target,null);
 const k=kick(r,'c2',id,1000);assert.equal(k.target,'c1');
 assert.equal(isBanned(r,'ana',1000+599999),true);assert.equal(isBanned(r,'ana',1000+600001),false);
 const id2=r.players.get('c2').id;
 assert.ok(leave(r,'c2').some(o=>o.msg.t==='leave'&&o.msg.id===id2));assert.deepEqual(leave(r,'c2'),[]);
});
test('nombres y personaje',()=>{
 assert.equal(firstName('María José Pérez'),'María');assert.equal(firstName(''),'Compañero');
 assert.equal(firstName('Maximilianoalexander'),'Maximilianoale');
 assert.deepEqual(validLook(null),{c:0});assert.deepEqual(validLook({c:7}),{c:7});
 assert.deepEqual(validLook({c:CHARACTER_COUNT}),{c:0});assert.deepEqual(validLook({c:'3'}),{c:0});
});
