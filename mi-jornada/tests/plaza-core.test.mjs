import test from 'node:test';import assert from 'node:assert/strict';
import {EMOTES,CHARACTER_COUNT,MAX_HP,WISH_COST,START_COINS,RARITY,STARTERS,validLook,firstName,cleanText,cleanProfile,createRoom,join,leave,handle,kick,isBanned,tick,EV_COST,EV_INTRO,EV_PRIZE,EV_WARN,EV_SOLO,RACE_BETS,RACE_PAY,EGG_INTRO,EGG_TIME,EGG_PRIZE,EGG_FALL,today} from '../lib/plaza-core.mjs';
import {MAPS,SWORD,FOUNTAIN,BOARD,EGG_SIGN,SECRETS,CASAS_DOOR,walkable,exitAt,findPath} from '../lib/plaza-maps.mjs';
import {TEMPLATES,PRIZE_POOL} from '../lib/plaza-catalog.mjs';
import {BAG_SIZE,rollItem,addItem,bagOf} from '../lib/plaza-items.mjs';
const B=(r,o)=>[...(r.ledger.get(o)?.values()||[])];
const tpls=(r,o)=>B(r,o).map(i=>i.tpl).sort();
const U=(r,o,tpl)=>B(r,o).find(i=>i.tpl===tpl)?.uid;
const give=(r,o,tpl,extra={})=>{const it=rollItem(tpl,{now:0,por:o,serials:r.serials});Object.assign(it,extra);assert.ok(addItem(r,o,it));return it;};
const who=(owner,admin=false,look=null)=>({owner,name:owner+' Apellido',look,admin});
const self=(out,t)=>out.find(o=>o.to==='self'&&o.msg.t===t)?.msg;
// el pollo del bosque queda desinflado en estas pruebas: aquí se prueba la plaza, no el jefe (tiene sus propias pruebas)
const enter=(r,c,o,now=0,prof)=>{const res=join(r,c,who(o),now,prof);if(r.jefe&&!r.jefe.muerto){r.jefe.muerto=1;r.jefe.hp=0;}return res;};
const P=(r,c)=>r.players.get(c);
const F=(r,o)=>r.profiles.get(o);

test('mapas: inicio, llegadas y lugares de ítems se pueden pisar; hay camino a cada salida',()=>{
 for(const [id,m] of Object.entries(MAPS)){
  assert.ok(walkable(id,...m.spawn),id+' inicio');
  for(const s of m.itemSpots)assert.ok(walkable(id,...s),id+' ítem '+s);
  for(const e of m.exits){
   assert.ok(MAPS[e.to],e.to);assert.ok(walkable(e.to,e.tx,e.ty),'llegada a '+e.to);
   assert.equal(exitAt(e.to,e.tx,e.ty),null,'la llegada no cae en otra salida');
   const p=findPath(id,...m.spawn,e.x+e.w/2,e.y+e.h/2);assert.ok(p&&p.length,'camino a '+e.to);
   assert.ok(exitAt(id,...p.at(-1),8),'el camino termina en la salida '+e.to);
  }
 }
 assert.ok(findPath(SWORD.map,...MAPS[SWORD.map].spawn,SWORD.x,SWORD.y+12),'se llega a la espada');
 for(const s of SECRETS)assert.ok(walkable(s.map,s.x,s.y),'escondite pisable');
 assert.ok(walkable(FOUNTAIN.map,FOUNTAIN.x,FOUNTAIN.y+12),'se puede parar frente a la fuente');
});
test('puerta de las casas: se llega desde el inicio y no cae en otra salida',()=>{
 const d=CASAS_DOOR,dentro=(x,y)=>x>=d.x&&x<=d.x+d.w&&y>=d.y&&y<=d.y+d.h,cx=d.x+d.w/2,cy=d.y+d.h/2;
 assert.equal(exitAt(d.map,cx,cy,8),null,'no se mezcla con las salidas a otros mapas');
 let pisable=false;for(let y=d.y;y<=d.y+d.h;y++)for(let x=d.x;x<=d.x+d.w;x++)if(walkable(d.map,x,y))pisable=true;
 assert.ok(pisable,'hay donde pararse dentro de la puerta');
 const p=findPath(d.map,...MAPS[d.map].spawn,cx,cy);assert.ok(p&&p.length,'hay camino desde el inicio');
 assert.ok(dentro(...p.at(-1)),'el camino termina dentro de la puerta');
 for(const [x,y] of p)assert.ok(walkable(d.map,x,y),'el camino se puede pisar');
});
test('colisiones: no se camina dentro de la fuente ni fuera del mapa',()=>{
 assert.equal(walkable('plaza',240,170),false);assert.equal(walkable('plaza',-5,100),false);
 const p=findPath('plaza',240,224,240,110);assert.ok(p);for(const [x,y] of p)assert.ok(walkable('plaza',x,y));
});
test('perfil nuevo: monedas de inicio y solo los personajes iniciales (más un común elegido antes)',()=>{
 const f=cleanProfile(undefined,null);assert.equal(f.coins,START_COINS);assert.deepEqual(f.own,STARTERS);assert.equal(f.look.c,STARTERS[0]);
 const g=cleanProfile(undefined,{c:5});assert.ok(g.own.includes(5));assert.equal(g.look.c,5);
 const h=cleanProfile(undefined,{c:52});assert.equal(h.own.includes(52),false,'un legendario no se regala');
 const bad=cleanProfile({coins:-4,own:[999,'x',3],look:{c:50},inv:['nada','rosa']});
 assert.equal(bad.coins,START_COINS);assert.deepEqual(bad.own.sort(),[22,23,3].sort());assert.notEqual(bad.look.c,50);assert.deepEqual(bad.legacy,['rosa']);assert.equal('inv' in bad,false);
 assert.equal(RARITY.length,CHARACTER_COUNT);assert.ok(RARITY.includes(3));
});
test('entrar: hello y me (sin datos privados); regalo diario al volver otro día',()=>{
 const r=createRoom();
 const a=enter(r,'c1','ana',0,{inv:['rosa'],coins:10,day:'2000-01-01'});
 assert.equal(self(a.out,'hello').map,'plaza');assert.deepEqual(self(a.out,'me').bag.map(i=>i.tpl),['rosa']);assert.equal('inv' in self(a.out,'me'),false);assert.equal(F(r,'ana').migrated,true);
 assert.equal(self(a.out,'me').coins,40);assert.equal(self(a.out,'bonus').coins,30);
 const b=enter(r,'c2','beto');
 assert.ok(b.out.some(o=>o.to==='mapOthers'&&o.msg.t==='join'&&o.msg.p.name==='beto'));
 assert.ok(self(b.out,'hello').players.every(x=>!('owner' in x)),'no expone owner');
 assert.equal(self(b.out,'bonus'),undefined,'el primer día no hay bono');
 const a2=enter(r,'c3','ana');assert.equal(a2.replaced,'c1');assert.equal(self(a2.out,'me').coins,40,'mismo día: sin bono doble');
});
test('moverse: solo a lugares que se pueden pisar; ráfagas limitadas',()=>{
 const r=createRoom();enter(r,'c1','ana');
 assert.equal(handle(r,'c1',{t:'move',x:240,y:170},1000).length,0);
 assert.equal(handle(r,'c1',{t:'move',x:240,y:224},1000)[0].msg.x,240);
 let n=0;for(let i=0;i<20;i++)n+=handle(r,'c1',{t:'move',x:200+i,y:224},5000+i).filter(o=>o.msg.t==='move').length;
 assert.equal(n,10);
});
test('chat, gestos y la estampida secreta',()=>{
 const r=createRoom();enter(r,'c1','ana');
 assert.equal(handle(r,'c1',{t:'say',text:'hola'},10000)[0].to,'map');
 assert.equal(handle(r,'c1',{t:'say',text:'hola'},10500).length,0);
 assert.equal(cleanText('<b>hola</b>\n\n  chao'),'<b>hola</b> chao');
 const s=handle(r,'c1',{t:'say',text:'Chicken Love You!!'},20000);assert.ok(s.some(o=>o.msg.t==='stampede'));
 assert.equal(handle(r,'c1',{t:'say',text:'chicken love you'},25000).some(o=>o.msg.t==='stampede'),false,'una vez cada 30 s');
 for(const e of EMOTES)assert.equal(handle(r,'c1',{t:'emote',e},1).length,1);
 assert.equal(handle(r,'c1',{t:'emote',e:'explotar'},2).length,0);
});
test('cambiar de mapa: solo parado en una salida',()=>{
 const r=createRoom();enter(r,'c1','ana');
 assert.equal(handle(r,'c1',{t:'warp'},100).length,0);
 const ex=MAPS.plaza.exits.find(e=>e.to==='bosque');handle(r,'c1',{t:'move',x:ex.x-2,y:ex.y+ex.h/2},200);
 const out=handle(r,'c1',{t:'warp'},300);
 assert.equal(self(out,'hello').map,'bosque');assert.ok(out.some(o=>o.msg.t==='leave'&&o.map==='plaza'));
});
test('recoger: el suelo da objetos del catálogo y moneda suma 5',()=>{
 const r=createRoom();enter(r,'c1','ana');
 assert.ok([...r.items.values()].every(i=>i.k==='moneda'||TEMPLATES[i.k]),'todo lo del suelo existe en el catálogo');
 const [a,b]=[...r.items.values()].filter(i=>i.map==='plaza');a.k='moneda';b.k='rosa';
 assert.equal(handle(r,'c1',{t:'take',id:a.id},10).length,0,'lejos');
 Object.assign(P(r,'c1'),{x:a.x,y:a.y});const o1=handle(r,'c1',{t:'take',id:a.id},20);
 assert.equal(self(o1,'me').coins,START_COINS+5);assert.deepEqual(self(o1,'me').bag,[]);
 Object.assign(P(r,'c1'),{x:b.x,y:b.y});const o2=handle(r,'c1',{t:'take',id:b.id},30);
 assert.deepEqual(self(o2,'me').bag.map(i=>i.tpl),['rosa']);assert.equal(r.items.has(b.id),false);
});
test('mochila llena: take, unequip y regalo de rosa se rechazan con {t:\'full\'} y nada se pierde',()=>{
 const r=createRoom();enter(r,'c1','ana');enter(r,'c2','beto');
 const casco=give(r,'ana','casco_cuero');handle(r,'c1',{t:'equip',uid:casco.uid,slot:'cabeza'},5);
 for(let i=0;i<BAG_SIZE;i++)give(r,'ana','anillo_cobre');
 const it=[...r.items.values()].find(i=>i.map==='plaza');it.k='rosa';Object.assign(P(r,'c1'),{x:it.x,y:it.y});
 assert.ok(self(handle(r,'c1',{t:'take',id:it.id},10),'full'));assert.ok(r.items.has(it.id),'sigue en el suelo');
 assert.ok(self(handle(r,'c1',{t:'unequip',uid:casco.uid},20),'full'));assert.equal(casco.lugar,'equipo:cabeza');
});
test('equip con uid ajeno, casilla equivocada o consumible no cambia nada',()=>{
 const r=createRoom();enter(r,'c1','ana');enter(r,'c2','beto');
 const casco=give(r,'ana','casco_cuero'),bomba=give(r,'ana','bomba');
 handle(r,'c2',{t:'equip',uid:casco.uid,slot:'cabeza'},10);assert.equal(casco.lugar,'mochila');assert.equal(B(r,'beto').length,0);
 handle(r,'c1',{t:'equip',uid:casco.uid,slot:'pies'},20);assert.equal(casco.lugar,'mochila');
 handle(r,'c1',{t:'equip',uid:bomba.uid,slot:'arma'},30);assert.equal(bomba.lugar,'mochila');
 const ok=handle(r,'c1',{t:'equip',uid:casco.uid,slot:'cabeza'},40);assert.equal(casco.lugar,'equipo:cabeza');
 assert.equal(self(ok,'me').bag.find(i=>i.uid===casco.uid).lugar,'equipo:cabeza');assert.ok(self(ok,'me').stats.agu>=1);
 handle(r,'c1',{t:'unequip',uid:casco.uid},50);assert.equal(casco.lugar,'mochila');
});
test('soltar un ejemplar: otro lo recoge con la misma serie e historial; dos take del mismo id → solo uno lo obtiene',()=>{
 const r=createRoom();enter(r,'c1','ana');enter(r,'c2','beto');enter(r,'c3','caro');
 const arco=give(r,'ana','arco_rama');Object.assign(P(r,'c1'),{x:200,y:224});
 const out=handle(r,'c1',{t:'drop',uid:arco.uid},10),sp=out.find(o=>o.msg.t==='spawn');assert.ok(sp);
 assert.equal(sp.msg.it.k,'arco_rama');assert.equal(B(r,'ana').length,0);assert.ok(r.gone.has(arco.uid));
 const g=r.items.get(sp.msg.it.id);assert.equal(g.inst.uid,arco.uid);
 Object.assign(P(r,'c2'),{x:200,y:226});Object.assign(P(r,'c3'),{x:200,y:226});
 handle(r,'c2',{t:'take',id:g.id},20);const c=handle(r,'c3',{t:'take',id:g.id},21);
 assert.equal(self(c,'gone').id,g.id);assert.equal(B(r,'caro').length,0);
 const b=B(r,'beto')[0];assert.equal(b.uid,arco.uid);assert.equal(b.serie,arco.serie);assert.ok(b.hist.some(h=>/ana/.test(h)));assert.ok(r.dirty.has(b.uid));
});
test('ligado no se puede soltar',()=>{
 const r=createRoom();enter(r,'c1','ana');
 const it=give(r,'ana','yelmo_guardian');r.profiles.get('ana').xp=1e6;handle(r,'c1',{t:'equip',uid:it.uid,slot:'cabeza'},10);handle(r,'c1',{t:'unequip',uid:it.uid},20);
 assert.equal(it.liga_a,'ana');const n=r.items.size;
 handle(r,'c1',{t:'drop',uid:it.uid},30);assert.equal(r.items.size,n);assert.equal(B(r,'ana').length,1);
});
test('combate: Aguante 12 da maxHp 7 en pub; Fuerza 12 suma 1 de daño al golpe',()=>{
 const r=createRoom();enter(r,'c1','ana');enter(r,'c2','beto');
 const it=give(r,'ana','peto_cuero',{st:{agu:12,fue:12}});handle(r,'c1',{t:'equip',uid:it.uid,slot:'pecho'},10);
 const j=enter(r,'c3','caro',20);assert.equal(self(j.out,'hello').players.find(p=>p.name==='ana').maxHp,7);
 const a=P(r,'c1'),b=P(r,'c2');Object.assign(a,{x:200,y:224});Object.assign(b,{x:212,y:224});
 const h=handle(r,'c1',{t:'hit',dir:1},2000).find(o=>o.msg.t==='hit').msg;assert.equal(h.hits[0].hp,MAX_HP-2);
 assert.equal(self(handle(r,'c1',{t:'look',c:STARTERS[0]},2100),'me').combat.maxHp,7);
});
test('pelear: golpe de puño hacia donde mira, empuja y quita vida; KO da monedas y reaparece',()=>{
 const r=createRoom();enter(r,'c1','ana');enter(r,'c2','beto');
 const a=P(r,'c1'),b=P(r,'c2');Object.assign(a,{x:200,y:224});Object.assign(b,{x:212,y:224});
 assert.equal(handle(r,'c1',{t:'hit',dir:-1},1000).find(o=>o.msg.t==='hit').msg.hits.length,0,'mirando al otro lado');
 const h=handle(r,'c1',{t:'hit',dir:1},2000).find(o=>o.msg.t==='hit').msg;
 assert.equal(h.hits[0].hp,MAX_HP-1);assert.ok(b.x>212,'empujado');
 assert.equal(handle(r,'c1',{t:'hit',dir:1},2100).length,0,'muy seguido');
 let ko;for(let t=3000;t<10000&&!ko;t+=500){Object.assign(b,{x:212,y:224});ko=handle(r,'c1',{t:'hit',dir:1},t).find(o=>o.msg.t==='ko');}
 assert.ok(ko);assert.equal(b.hp,MAX_HP);assert.equal(F(r,'ana').coins,START_COINS+3);
});
test('la vida se recupera sola con el tiempo',()=>{
 const r=createRoom();enter(r,'c1','ana');enter(r,'c2','beto');
 const a=P(r,'c1'),b=P(r,'c2');Object.assign(a,{x:200,y:224});Object.assign(b,{x:212,y:224});
 handle(r,'c1',{t:'hit',dir:1},1000);Object.assign(b,{x:212,y:224});handle(r,'c1',{t:'hit',dir:1},2000);
 const j=enter(r,'c3','caro',2000+45000);assert.equal(self(j.out,'hello').players.find(p=>p.name==='beto').hp,MAX_HP-2+2);
});
test('lanzar bomba: sale de la mochila, vuela y daña en el lugar donde cae',()=>{
 const r=createRoom();enter(r,'c1','ana',0,{inv:['bomba','rosa']});enter(r,'c2','beto');
 const a=P(r,'c1'),b=P(r,'c2');Object.assign(a,{x:200,y:224});Object.assign(b,{x:300,y:240});
 const out=handle(r,'c1',{t:'throw',uid:U(r,'ana','bomba'),x:300,y:240},1000),t=out.find(o=>o.msg.t==='throw').msg;
 assert.equal(t.k,'bomba');assert.equal(t.hits[0].id,b.id);assert.equal(t.hits[0].hp,MAX_HP-2);assert.ok(t.flight>250);
 assert.deepEqual(self(out,'me').bag.map(i=>i.tpl),['rosa']);
 assert.equal(handle(r,'c1',{t:'throw',uid:U(r,'ana','rosa'),x:300,y:240},3000).length,0,'una rosa no se lanza');
 assert.equal(handle(r,'c1',{t:'throw',uid:'nada',x:300,y:240},5000).length,0,'sin bombas no se lanza');
});
test('usar: huevo saca una gallina, corazón cura, diamante da monedas, la espada se equipa',()=>{
 const r=createRoom();enter(r,'c1','ana',0,{inv:['huevo','corazon','diamante','espada']});
 const e=handle(r,'c1',{t:'use',uid:U(r,'ana','huevo')},1000);assert.ok(e.some(o=>o.msg.t==='chick'&&o.to==='map'));assert.equal(r.chicks.size,1);
 P(r,'c1').hp=1;P(r,'c1').lastHit=900;handle(r,'c1',{t:'use',uid:U(r,'ana','corazon')},2000);assert.equal(P(r,'c1').hp,MAX_HP);
 const d=handle(r,'c1',{t:'use',uid:U(r,'ana','diamante')},3000);assert.equal(self(d,'me').coins,START_COINS+25);
 const esp=U(r,'ana','espada_piedra'),s=handle(r,'c1',{t:'use',uid:esp},4000);assert.equal(self(s,'me').weapon.k,'espada_piedra');assert.deepEqual(self(s,'me').bag.map(i=>i.tpl),['espada_piedra'],'no se gasta');
 assert.equal(self(s,'me').bag[0].lugar,'equipo:arma');
 const dr=handle(r,'c1',{t:'drop',uid:esp},5000);assert.equal(P(r,'c1').weapon,null,'al soltarla se desequipa');
 assert.equal(dr.find(o=>o.msg.t==='spawn').msg.it.k,'espada_piedra');
 assert.equal(handle(r,'c1',{t:'use',uid:'nada'},6000).length,0);
});
test('gallinas: máximo 8 por mapa y se van después de un rato',()=>{
 const r=createRoom();enter(r,'c1','ana',0,{inv:[]});
 for(let i=0;i<10;i++){const h=give(r,'ana','huevo');handle(r,'c1',{t:'use',uid:h.uid},1000+i*400);}
 assert.equal(r.chicks.size,8);tick(r,1000+300000);assert.equal(r.chicks.size,0);
});
test('bancas: sentarse cerca; las cuatro de la plaza el mismo día dan un premio',()=>{
 const r=createRoom();enter(r,'c1','ana');const a=P(r,'c1');
 const idx=MAPS.plaza.objects.map((o,i)=>o[0]==='banca'?i:-1).filter(i=>i>=0);assert.equal(idx.length,4);
 assert.equal(handle(r,'c1',{t:'sit',o:idx[0]},10).length,0,'lejos');
 let last;for(const i of idx){const [,x,y]=MAPS.plaza.objects[i];Object.assign(a,{x,y:y+6});last=handle(r,'c1',{t:'sit',o:i},100+i);assert.ok(last.some(o=>o.msg.t==='sit'));assert.ok(a.sit);}
 assert.equal(self(last,'secret').k,'bancas');assert.equal(F(r,'ana').coins,START_COINS+20);
});
test('bancas: acepta sentarse aunque la última posición llegue un poco atrasada',()=>{
 const r=createRoom();enter(r,'c1','ana');const a=P(r,'c1');
 const i=MAPS.plaza.objects.findIndex(o=>o[0]==='banca');const [,x,y]=MAPS.plaza.objects[i];
 Object.assign(a,{x,y:y+38});assert.ok(handle(r,'c1',{t:'sit',o:i},10).some(o=>o.msg.t==='sit'));
 const b=createRoom();enter(b,'c1','ana');Object.assign(P(b,'c1'),{x,y:y+60});assert.equal(handle(b,'c1',{t:'sit',o:i},10).length,0,'muy lejos');
});
test('espada en la piedra: 8 tirones seguidos la sacan; después la piedra queda vacía',()=>{
 const r=createRoom();enter(r,'c1','ana');const a=P(r,'c1');a.map='bosque';Object.assign(a,{x:SWORD.x,y:SWORD.y+10});
 let out;for(let i=0;i<8;i++)out=handle(r,'c1',{t:'pull'},1000+i*300);
 const s=out.find(o=>o.msg.t==='sword').msg;assert.ok(s.won);assert.ok(s.empty);assert.deepEqual(tpls(r,'ana'),['espada_piedra']);assert.equal(B(r,'ana')[0].serie,1);
 assert.equal(handle(r,'c1',{t:'pull'},5000).find(o=>o.msg.t==='sword').msg.empty,true);
});
test('fuente de los deseos: cuesta monedas, da un personaje y los repetidos devuelven monedas',()=>{
 const r=createRoom();enter(r,'c1','ana');const a=P(r,'c1');Object.assign(a,{x:100,y:224});
 assert.equal(handle(r,'c1',{t:'wish'},10).length,0,'lejos de la fuente');
 Object.assign(a,{x:FOUNTAIN.x,y:FOUNTAIN.y+12});
 const w=handle(r,'c1',{t:'wish'},2000),res=self(w,'wish');
 assert.ok(Number.isInteger(res.c));assert.equal(RARITY[res.c],res.rarity);assert.ok(F(r,'ana').own.includes(res.c));
 assert.ok(w.some(o=>o.to==='mapOthers'&&o.msg.k==='deseo'));
 F(r,'ana').coins=5;assert.equal(self(handle(r,'c1',{t:'wish'},4000),'wish').error,'Te faltan monedas.');
 // garantía: con 39 deseos sin suerte, el siguiente es épico o mejor
 F(r,'ana').coins=1000;F(r,'ana').pity=39;assert.ok(self(handle(r,'c1',{t:'wish'},6000),'wish').rarity>=2);
 // repetidos: con todo desbloqueado, siempre devuelve monedas
 F(r,'ana').own=Array.from({length:CHARACTER_COUNT},(_,i)=>i);const before=F(r,'ana').coins;
 const d=self(handle(r,'c1',{t:'wish'},8000),'wish');assert.ok(d.dup);assert.equal(F(r,'ana').coins,before-WISH_COST+d.refund+(d.lucky?WISH_COST:0));
});
test('cambiar de personaje: solo a uno que ya tienes',()=>{
 const r=createRoom();enter(r,'c1','ana');
 assert.equal(handle(r,'c1',{t:'look',c:52},10).length,0);
 assert.equal(handle(r,'c1',{t:'look',c:23},20).find(o=>o.msg.t==='look').msg.look.c,23);
});
test('escondite: una vez al día deja un diamante',()=>{
 const r=createRoom();enter(r,'c1','ana');const s=SECRETS[0];Object.assign(P(r,'c1'),{x:s.x,y:s.y});
 assert.equal(self(handle(r,'c1',{t:'search'},10),'secret').k,s.id);assert.deepEqual(tpls(r,'ana'),['diamante']);
 assert.equal(handle(r,'c1',{t:'search'},20).length,0,'otra vez el mismo día');
});
test('expulsar: solo admin; bloqueo de 10 minutos; salir avisa',()=>{
 const r=createRoom();enter(r,'c1','ana');join(r,'c2',who('jefe',true),0);
 const id=P(r,'c1').id;assert.equal(kick(r,'c1',id,0).target,null);
 assert.equal(kick(r,'c2',id,1000).target,'c1');
 assert.equal(isBanned(r,'ana',1000+599999),true);assert.equal(isBanned(r,'ana',1000+600001),false);
 assert.ok(leave(r,'c2').some(o=>o.msg.t==='leave'));assert.deepEqual(leave(r,'c2'),[]);
});
test('nombres y personaje',()=>{
 assert.equal(firstName('María José Pérez'),'María');assert.equal(firstName(''),'Compañero');
 assert.deepEqual(validLook({c:7}),{c:7});assert.deepEqual(validLook({c:CHARACTER_COUNT}),{c:STARTERS[0]});
});
test('si te dejan K.O. con la espada, la pierdes y vuelve a la piedra para todos',()=>{
 const r=createRoom();enter(r,'c1','ana');enter(r,'c2','beto');
 const a=P(r,'c1'),b=P(r,'c2');b.map='bosque';Object.assign(b,{x:SWORD.x,y:SWORD.y+10});
 for(let i=0;i<8;i++)handle(r,'c2',{t:'pull'},1000+i*300);
 const esp=B(r,'beto')[0];handle(r,'c2',{t:'use',uid:esp.uid},4000);assert.equal(b.weapon.k,'espada_piedra');
 a.map='bosque';
 let out=[];for(let t=5000;t<20000&&!out.some(o=>o.msg.t==='ko');t+=500){Object.assign(a,{x:200,y:224});Object.assign(b,{x:212,y:224});out=handle(r,'c1',{t:'hit',dir:1},t);}
 assert.ok(out.some(o=>o.msg.t==='ko'));
 assert.deepEqual(tpls(r,'beto'),[]);assert.equal(b.weapon,null);assert.ok(r.gone.has(esp.uid));assert.ok(esp.hist.includes('volvió a la piedra'));
 const s=out.find(o=>o.msg.t==='sword');assert.equal(s.to,'all');assert.equal(s.msg.empty,false);assert.equal(s.msg.back,b.id);
 assert.ok(out.some(o=>o.to==='conn'&&o.conn==='c2'&&o.msg.t==='me'&&!o.msg.bag.some(i=>i.tpl==='espada_piedra')));
 assert.ok(out.some(o=>o.msg.t==='gear'&&o.msg.id===b.id&&o.msg.weapon===null));
 // ya se puede volver a sacar
 Object.assign(a,{x:SWORD.x,y:SWORD.y+10});let w;for(let i=0;i<8;i++)w=handle(r,'c1',{t:'pull'},30000+i*300);
 assert.ok(w.find(o=>o.msg.t==='sword').msg.won);assert.deepEqual(tpls(r,'ana'),['espada_piedra']);
 assert.equal(B(r,'ana')[0].uid,esp.uid,'mismo ejemplar');assert.equal(B(r,'ana')[0].serie,1);assert.equal(r.serials.get('espada_piedra'),1);
});
test('si tú mismo te haces K.O. con una bomba, la espada también vuelve',()=>{
 const r=createRoom();enter(r,'c1','ana');const a=P(r,'c1');Object.assign(a,{x:200,y:224,hp:1});
 give(r,'ana','espada_piedra');give(r,'ana','bomba');
 const out=handle(r,'c1',{t:'throw',uid:U(r,'ana','bomba'),x:205,y:224},1000);
 assert.ok(out.some(o=>o.msg.t==='ko'));assert.deepEqual(tpls(r,'ana'),[]);
});
const evMsgs=(out,phase)=>out.filter(o=>o.msg.t==='ev'&&o.msg.phase===phase).map(o=>o.msg);
test('lluvia de bombas: 10 monedas en la fuente traen al mago y empieza para todos en la plaza',()=>{
 const r=createRoom();enter(r,'c1','ana');enter(r,'c2','beto');enter(r,'c3','caro');
 const a=P(r,'c1');Object.assign(a,{x:100,y:224});
 assert.equal(handle(r,'c1',{t:'lluvia'},10).length,0,'lejos de la fuente');
 Object.assign(a,{x:FOUNTAIN.x,y:FOUNTAIN.y+12});
 const s=handle(r,'c1',{t:'lluvia'},2000);
 assert.equal(evMsgs(s,'intro')[0].name,'ana');assert.equal(s.find(o=>o.msg.t==='ev').to,'all');
 assert.equal(F(r,'ana').coins,START_COINS-EV_COST);
 Object.assign(P(r,'c2'),{x:FOUNTAIN.x+5,y:FOUNTAIN.y+12});assert.match(self(handle(r,'c2',{t:'lluvia'},2500),'wish').error,/Ya hay/);
 P(r,'c3').map='bosque'; // caro no está en la plaza: no juega
 const live=handle(r,'c2',{t:'ev'},2000+EV_INTRO+10),lm=evMsgs(live,'live')[0];
 assert.ok(lm);assert.equal(lm.n0,2);assert.deepEqual(lm.alive.sort(),[P(r,'c1').id,P(r,'c2').id].sort());
 const d=handle(r,'c2',{t:'ev'},2000+EV_INTRO+400).find(o=>o.msg.t==='drop');assert.ok(d,'caen bombas con aviso');assert.ok(d.msg.in>0&&d.msg.in<=EV_WARN);
});
test('lluvia de bombas: las bombas dañan, quien cae queda fuera y el último gana premio y corona',()=>{
 const r=createRoom();enter(r,'c1','ana');enter(r,'c2','beto');
 const a=P(r,'c1'),b=P(r,'c2');Object.assign(a,{x:FOUNTAIN.x,y:FOUNTAIN.y+12});Object.assign(b,{x:100,y:224});
 handle(r,'c1',{t:'lluvia'},1000);handle(r,'c1',{t:'ev'},1000+EV_INTRO);
 const coins=F(r,'beto').coins;
 // bombas justo encima de ana hasta que cae
 let out=[],t=1000+EV_INTRO;
 while(!evMsgs(out,'end').length&&t<200000){t+=300;r.ev&&r.ev.drops.push({id:'x'+t,x:a.x,y:a.y,at:t});Object.assign(b,{x:100,y:224});out=handle(r,'c2',{t:'ev'},t);if(r.ev)r.ev.drops=r.ev.drops.filter(d=>Math.hypot(d.x-b.x,d.y-b.y)>30);}
 assert.ok(out.some(o=>o.msg.t==='boom'));
 const end=evMsgs(out,'end')[0];assert.ok(end);assert.deepEqual(end.winners.map(w=>w.name),['beto']);assert.equal(end.crown,true);
 assert.equal(F(r,'beto').coins,coins+EV_PRIZE);assert.equal(r.ev,null);
 assert.ok(handle(r,'c1',{t:'ev'},t+100).length>=0);
 const j=enter(r,'c3','caro',t+200);assert.equal(self(j.out,'hello').players.find(p=>p.name==='beto').crown,true);
 // descanso de la fuente
 Object.assign(a,{x:FOUNTAIN.x,y:FOUNTAIN.y+12});assert.match(self(handle(r,'c1',{t:'lluvia'},t+5000),'wish').error,/descansando/);
});
test('lluvia de bombas: salir de la plaza o desconectarse te deja fuera',()=>{
 const r=createRoom();enter(r,'c1','ana');enter(r,'c2','beto');enter(r,'c3','caro');
 const a=P(r,'c1');Object.assign(a,{x:FOUNTAIN.x,y:FOUNTAIN.y+12});
 handle(r,'c1',{t:'lluvia'},1000);handle(r,'c1',{t:'ev'},1000+EV_INTRO);
 r.ev.drops=[];r.ev.nextDrop=1e12;
 const out=leave(r,'c3');assert.equal(evMsgs(out,'out')[0].name,'caro');
 const e=MAPS.plaza.exits[0];Object.assign(P(r,'c2'),{x:e.x+e.w/2,y:e.y+e.h/2});
 const w=handle(r,'c2',{t:'warp'},1000+EV_INTRO+100);
 assert.ok(evMsgs(w,'out').length+evMsgs(w,'end').length>0);
 const fin=handle(r,'c1',{t:'ev'},1000+EV_INTRO+500);assert.deepEqual(evMsgs(fin,'end')[0].winners.map(w=>w.name),['ana']);assert.equal(r.ev,null);
});
test('lluvia sola: si estás sola en la plaza dura poco y sobrevivir da un premio chico',()=>{
 const r=createRoom();enter(r,'c1','ana');const a=P(r,'c1');Object.assign(a,{x:FOUNTAIN.x,y:FOUNTAIN.y+12});
 handle(r,'c1',{t:'lluvia'},1000);handle(r,'c1',{t:'ev'},1000+EV_INTRO);r.ev.drops=[];r.ev.nextDrop=1e12;
 const out=handle(r,'c1',{t:'ev'},1000+EV_INTRO+EV_SOLO+1);
 assert.equal(evMsgs(out,'end')[0].crown,false);assert.equal(F(r,'ana').coins,START_COINS-EV_COST+15);
});
test('carrera de gallinas: apuestas junto al tablón, corren y quien acierta cobra el triple',()=>{
 const r=createRoom();enter(r,'c1','ana');enter(r,'c2','beto');
 const a=P(r,'c1'),b=P(r,'c2');
 assert.equal(handle(r,'c1',{t:'carrera',c:0,amt:10},10).length,0,'lejos del tablón');
 Object.assign(a,{x:BOARD.x,y:BOARD.y+12});Object.assign(b,{x:BOARD.x+10,y:BOARD.y+12});
 assert.equal(handle(r,'c1',{t:'carrera',c:9,amt:10},20).length,0,'gallina que no existe');
 assert.equal(handle(r,'c1',{t:'carrera',c:0,amt:7},30).length,0,'monto raro');
 const o=handle(r,'c1',{t:'carrera',c:0,amt:10},1000);
 const rm=o.find(x=>x.msg.t==='race').msg;assert.equal(rm.phase,'bets');assert.equal(rm.pot[0],10);assert.equal(F(r,'ana').coins,START_COINS-10);
 handle(r,'c1',{t:'carrera',c:1,amt:25},2000);assert.equal(F(r,'ana').coins,START_COINS-25,'cambiar la apuesta devuelve la anterior');
 handle(r,'c2',{t:'carrera',c:2,amt:5},3000);
 const run=handle(r,'c1',{t:'ev'},1000+RACE_BETS).find(x=>x.msg.t==='race').msg;
 assert.equal(run.phase,'run');assert.equal(run.plan.length,4);
 assert.match(self(handle(r,'c2',{t:'carrera',c:0,amt:5},1000+RACE_BETS+100),'wish').error,/ya partió/);
 const w=r.race.winner,end=handle(r,'c1',{t:'ev'},1000+RACE_BETS+9001).find(x=>x.msg.t==='race'&&x.msg.phase==='end').msg;
 assert.equal(end.winner,w);
 assert.equal(F(r,'ana').coins,START_COINS-25+(w===1?25*RACE_PAY:0));
 assert.equal(F(r,'beto').coins,START_COINS-5+(w===2?5*RACE_PAY:0));
 assert.equal(r.race,null);
});
test('carrera: sin monedas no se apuesta',()=>{
 const r=createRoom();enter(r,'c1','ana');Object.assign(P(r,'c1'),{x:BOARD.x,y:BOARD.y+12});F(r,'ana').coins=3;
 assert.match(self(handle(r,'c1',{t:'carrera',c:0,amt:5},10),'wish').error,/Te faltan/);
});
test('atrapa los huevos: caen en el huerto, quien está debajo los junta y el que más junta gana',()=>{
 const r=createRoom();enter(r,'c1','ana');enter(r,'c2','beto');
 const a=P(r,'c1'),b=P(r,'c2');a.map=b.map='huerto';
 Object.assign(a,{x:EGG_SIGN.x,y:EGG_SIGN.y+10});
 const s=handle(r,'c1',{t:'huevos'},1000);assert.equal(s.find(o=>o.msg.t==='eggs').msg.phase,'intro');
 assert.match(self(handle(r,'c1',{t:'huevos'},2500),'wish').error,/Ya están/);
 let t=1000+EGG_INTRO,caughtA=0;
 for(;t<1000+EGG_INTRO+EGG_TIME+500;t+=200){
  // ana corre a donde va a caer el próximo huevo bueno; beto se queda quieto lejos
  const next=r.eg?.drops.find(d=>d.k!=='podrido');if(next)Object.assign(a,{x:next.x,y:next.y});Object.assign(b,{x:440,y:160});
  const out=handle(r,'c2',{t:'ev'},t);caughtA+=out.filter(o=>o.msg.t==='egged'&&o.msg.by===a.id).length;
  if(out.some(o=>o.msg.t==='eggs'&&o.msg.phase==='end')){const e=out.find(o=>o.msg.phase==='end').msg;assert.deepEqual(e.winners,['ana']);break;}
 }
 assert.ok(caughtA>5,'ana atrapó varios');assert.equal(r.eg,null);
 const n=F(r,'ana').coins-START_COINS;assert.ok(n>=EGG_PRIZE+1,'premio más lo que juntó');
 assert.equal(F(r,'beto').coins,START_COINS);
});

const ganaBeto=(r,t0)=>{
 const a=P(r,'c1'),b=P(r,'c2');Object.assign(a,{x:FOUNTAIN.x,y:FOUNTAIN.y+12,hp:MAX_HP,lastHit:0});Object.assign(b,{x:100,y:224});
 handle(r,'c1',{t:'lluvia'},t0);let out=[],t=t0+EV_INTRO;handle(r,'c1',{t:'ev'},t);
 while(!evMsgs(out,'end').length&&t<t0+200000){t+=300;r.ev&&r.ev.drops.push({id:'x'+t,x:a.x,y:a.y,at:t});Object.assign(b,{x:100,y:224});out=handle(r,'c2',{t:'ev'},t);if(r.ev)r.ev.drops=r.ev.drops.filter(d=>Math.hypot(d.x-b.x,d.y-b.y)>30);}
 return {out,t};
};
test('premios: ganar la lluvia de bombas da ojo_mago la primera vez y después un objeto de PRIZE_POOL',()=>{
 const r=createRoom();enter(r,'c1','ana');enter(r,'c2','beto');F(r,'ana').coins=500;
 const g1=ganaBeto(r,1000);assert.deepEqual(evMsgs(g1.out,'end')[0].winners.map(w=>w.name),['beto']);
 assert.deepEqual(tpls(r,'beto'),['ojo_mago']);assert.ok(g1.out.some(o=>o.to==='conn'&&o.conn==='c2'&&o.msg.t==='prize'));
 const g2=ganaBeto(r,g1.t+200000);assert.ok(evMsgs(g2.out,'end').length);
 const otros=tpls(r,'beto').filter(t=>t!=='ojo_mago');assert.equal(otros.length,1);assert.ok(PRIZE_POOL.includes(otros[0]));
 assert.equal(r.serials.get('ojo_mago'),1);
});

test('equiparse y desequiparse no cura de más',()=>{
 const r=createRoom();enter(r,'c1','ana');const a=P(r,'c1');
 const casco=give(r,'ana','casco_cuero');Object.assign(a,{hp:1,lastHit:0});
 for(let i=0;i<4;i++)handle(r,'c1',{t:'use',uid:casco.uid},41000+i*400);
 const j=enter(r,'c2','beto',43000);assert.equal(self(j.out,'hello').players.find(p=>p.name==='ana').hp,3);
});

// ── Armas: golpe en 360°, familias cuerpo a cuerpo, hacha y cambio de arma ──
const duelo=(armaTpl)=>{const r=createRoom();enter(r,'c1','ana');enter(r,'c2','beto');const a=P(r,'c1'),b=P(r,'c2');Object.assign(a,{x:200,y:224});Object.assign(b,{x:212,y:224});
 if(armaTpl){const it=give(r,'ana',armaTpl,{st:{}});handle(r,'c1',{t:'equip',uid:it.uid,slot:'arma'},10);}return {r,a,b};};
const golpe=(out)=>out.find(o=>o.msg.t==='hit')?.msg;
test('armas: golpe con ángulo pega hacia arriba',()=>{
 const {r,b}=duelo();Object.assign(b,{x:200,y:206});
 const h=golpe(handle(r,'c1',{t:'hit',a:-Math.PI/2},1000));assert.equal(h.hits.length,1);assert.equal(h.fam,'puño');assert.ok(b.y<206,'empujado hacia arriba');
});
test('armas: cliente viejo con dir sigue pegando',()=>{
 const {r}=duelo();assert.equal(golpe(handle(r,'c1',{t:'hit',dir:1},1000)).hits.length,1);
});
test('armas: ángulo basura no hace nada',()=>{
 const {r}=duelo();let T=1000;for(const a of [NaN,'x',Infinity,null])assert.equal(golpe(handle(r,'c1',{t:'hit',a},T+=1000)),undefined,String(a));
});
test('armas: la lanza llega a 44 px en línea; el puño no',()=>{
 let {r,b}=duelo();Object.assign(b,{x:244,y:224});assert.equal(golpe(handle(r,'c1',{t:'hit',a:0},1000)).hits.length,0);
 ({r,b}=duelo('lanza_cana'));Object.assign(b,{x:244,y:224});const h=golpe(handle(r,'c1',{t:'hit',a:0},1000));assert.equal(h.fam,'lanza');assert.equal(h.hits.length,1);assert.equal(h.k,'lanza_cana');
});
test('armas: espada, el tercer golpe seguido es combo 2 y empuja más',()=>{
 const {r,a,b}=duelo('espada_hierro');const xs=[];let T=1000;
 for(let i=0;i<3;i++){Object.assign(b,{x:212,y:224});Object.assign(a,{x:200,y:224});const h=golpe(handle(r,'c1',{t:'hit',a:0},T+=500));assert.equal(h.combo,i);xs.push(b.x-212);}
 assert.ok(xs[2]>xs[0],'el tercero empuja más');
 const h=golpe(handle(r,'c1',{t:'hit',a:0},T+=2000));assert.equal(h.combo,0,'vuelve a empezar');
});
test('armas: hacha avisa con prepara y el daño llega al vencer',()=>{
 const {r,b}=duelo('hacha_lenador');const out=handle(r,'c1',{t:'hit',a:0},1000);
 assert.ok(out.find(o=>o.msg.t==='prepara'));assert.equal(golpe(out),undefined);assert.equal(b.hp,MAX_HP);
 const later=handle(r,'c2',{t:'tic'},1300);const h=golpe(later);assert.ok(h);assert.equal(h.fam,'hacha');assert.equal(h.hits.length,1);assert.ok(b.hp<MAX_HP);
});
test('armas: cambiar intercambia las armas y avisa gear',()=>{
 const {r,a}=duelo('espada_hierro');const h2=give(r,'ana','honda');handle(r,'c1',{t:'equip',uid:h2.uid,slot:'arma2'},20);
 assert.equal(a.weapon.k,'espada_hierro');const out=handle(r,'c1',{t:'cambiar'},30);
 assert.equal(a.weapon.k,'honda');assert.equal(a.weapon.fam,'tirador');assert.ok(out.find(o=>o.msg.t==='gear'));
});
test('armas: en casa no se golpea',()=>{
 const r=createRoom();enter(r,'c1','ana');const p=P(r,'c1');handle(r,'c1',{t:'casa'},10);
 if(!p.map.startsWith('casa:'))return; assert.equal(golpe(handle(r,'c1',{t:'hit',a:0},1000)),undefined);
});

// ── Armas: balas ──
const tiro=(tpl,{bx=300,by=224}={})=>{const r=createRoom();enter(r,'c1','ana');enter(r,'c2','beto');const a=P(r,'c1'),b=P(r,'c2');Object.assign(a,{x:200,y:224});Object.assign(b,{x:bx,y:by});
 const it=give(r,'ana',tpl,{st:{}});handle(r,'c1',{t:'equip',uid:it.uid,slot:'arma'},10);return {r,a,b};};
const msgOf=(out,t)=>out.find(o=>o.msg.t===t)?.msg;
test('balas: la flecha avanza con tic y daña al llegar',()=>{
 const {r,b}=tiro('arco_rama');const s=msgOf(handle(r,'c1',{t:'hit',a:0},1000),'bala');assert.ok(s);assert.equal(s.fam,'arco');
 assert.equal(msgOf(handle(r,'c2',{t:'tic'},1500),'pum'),undefined);assert.equal(b.hp,MAX_HP);
 const pum=msgOf(handle(r,'c2',{t:'tic'},2000),'pum');assert.ok(pum);assert.equal(pum.hits[0].id,b.id);assert.ok(b.hp<MAX_HP);assert.equal(r.balas.size,0);
});
test('balas: no daña a su dueño ni a nadie de otro mapa',()=>{
 const {r,a,b}=tiro('honda');const otro=Object.keys(MAPS).find(m=>m!=='plaza'&&m!=='bosque');b.map=otro;
 handle(r,'c1',{t:'hit',a:0},1000);for(let t=1100;t<3000;t+=100)handle(r,'c2',{t:'tic'},t);
 assert.equal(b.hp,MAX_HP);assert.equal(a.hp,MAX_HP);assert.equal(r.balas.size,0);
});
test('balas: el dueño se va y la bala igual termina, sin dar monedas',()=>{
 const {r,b}=tiro('arco_rama');const c0=F(r,'ana').coins;handle(r,'c1',{t:'hit',a:0},1000);leave(r,'c1',1050);
 let pum;for(let t=1100;t<2500&&!pum;t+=100)pum=msgOf(handle(r,'c2',{t:'tic'},t),'pum');
 assert.ok(pum);assert.equal(pum.hits[0].id,b.id);assert.equal(F(r,'ana').coins,c0);
});
test('balas: flecha cargada atraviesa a dos',()=>{
 const {r,b}=tiro('arco_rama');enter(r,'c3','caro');const c=P(r,'c3');Object.assign(c,{x:330,y:224});
 handle(r,'c1',{t:'hit',a:0,carga:900},1000);for(let t=1100;t<3000;t+=100)handle(r,'c2',{t:'tic'},t);
 assert.ok(b.hp<MAX_HP);assert.ok(c.hp<MAX_HP);
});
test('balas: bastón sin energía no dispara; con energía explota alrededor',()=>{
 let {r,a,b}=tiro('baston_aprendiz');a.energia=10;a.energiaT=1000;
 const out=handle(r,'c1',{t:'hit',a:0},1000);assert.equal(msgOf(out,'bala'),undefined);assert.ok(msgOf(out,'sinEnergia'));
 ({r,a,b}=tiro('baston_aprendiz',{bx:290}));enter(r,'c3','caro');const c=P(r,'c3');Object.assign(c,{x:300,y:236});
 assert.ok(msgOf(handle(r,'c1',{t:'hit',a:0},1000),'bala'));let pum;for(let t=1100;t<3000&&!pum;t+=100)pum=msgOf(handle(r,'c2',{t:'tic'},t),'pum');
 assert.equal(pum.hits.length,2);
});
test('balas: carga imposible se recorta',()=>{
 const {r}=tiro('arco_rama');handle(r,'c1',{t:'hit',a:0},1000);for(let t=1100;t<4000;t+=100)handle(r,'c2',{t:'tic'},t);handle(r,'c1',{t:'hit',a:0},4000);
 const s=msgOf(handle(r,'c1',{t:'hit',a:0,carga:1e9},4300),'bala');assert.ok(s.v<200,'solo 300 ms desde el último tiro: no sale cargada');
 const k=msgOf(handle(r,'c1',{t:'hit',a:0,carga:-5},9000),'bala');assert.equal(Math.round(k.v),120);
});
test('balas: la espada desvía una flecha si corta a tiempo; si corta tarde recibe el daño',()=>{
 const run=(cuando)=>{const {r,a,b}=tiro('arco_rama');const e=give(r,'beto','espada_hierro');handle(r,'c2',{t:'equip',uid:e.uid,slot:'arma'},10);
  handle(r,'c1',{t:'hit',a:0},1000);handle(r,'c2',{t:'tic'},1700);handle(r,'c2',{t:'hit',a:Math.PI},cuando);
  let out=[];for(let t=1800;t<4000;t+=100)out.push(...handle(r,'c1',{t:'tic'},t));return {b,out};};
 let {b,out}=run(1760);assert.ok(out.some(o=>o.msg.t==='desvio'));assert.equal(b.hp,MAX_HP);
 ({b,out}=run(1300));assert.ok(!out.some(o=>o.msg.t==='desvio'));assert.ok(b.hp<MAX_HP);
});

// ── Armas: rodada, invulnerabilidad, protección y modo tranquilo ──
const pega=(r,t)=>golpe(handle(r,'c1',{t:'hit',a:0},t))?.hits.length;
test('rodar: rodando no se recibe daño; al terminar sí',()=>{
 const {r}=duelo();const out=handle(r,'c2',{t:'rodar',a:0},1000);assert.ok(out.find(o=>o.msg.t==='rodar'));
 assert.equal(pega(r,1100),0);assert.equal(pega(r,1600),1);
});
test('rodar: no se puede rodar seguido (1 s de espera; menos con Velocidad)',()=>{
 const {r}=duelo();const rod=(t)=>handle(r,'c2',{t:'rodar',a:0},t).some(o=>o.msg.t==='rodar');
 assert.ok(rod(1000));assert.ok(!rod(1500));assert.ok(rod(2100));assert.ok(!rod(2200));
});
test('después de un golpe hay 450 ms sin daño (no se mata en cadena)',()=>{
 const {r}=duelo();assert.equal(pega(r,1000),1);assert.equal(pega(r,1430),0);assert.equal(pega(r,1900),1);
});
test('al reaparecer tras un KO hay 3 s de protección',()=>{
 const {r,a,b}=duelo();let t=1000,ko;
 while(!ko&&t<20000){Object.assign(b,{x:212,y:224});ko=handle(r,'c1',{t:'hit',a:0},t+=500).find(o=>o.msg.t==='ko');}
 Object.assign(b,{x:a.x+12,y:a.y});assert.equal(pega(r,t+600),0);Object.assign(b,{x:a.x+12,y:a.y});assert.equal(pega(r,t+3200),1);
});
test('tranquilo: no recibe ni hace daño a jugadores',()=>{
 const {r,a,b}=duelo();const o=handle(r,'c2',{t:'tranquilo',on:true},1000);assert.ok(o.find(m=>m.msg.t==='tranquilo'&&m.msg.on));
 assert.equal(pega(r,1100),0);Object.assign(a,{x:224,y:224});assert.equal(golpe(handle(r,'c2',{t:'hit',a:0},1200)).hits.length,0);
 assert.equal(a.hp,MAX_HP);
});
test('tranquilo: activarlo justo después de un golpe tarda 5 s; apagarlo es inmediato',()=>{
 const {r,b}=duelo();assert.equal(pega(r,1000),1);
 const m=handle(r,'c2',{t:'tranquilo',on:true},1500).find(o=>o.msg.t==='tranquilo').msg;assert.ok(m.en>=4400&&m.en<=5000);
 Object.assign(b,{x:212,y:224});assert.equal(pega(r,3000),1);Object.assign(b,{x:212,y:224});assert.equal(pega(r,7000),0);
 handle(r,'c2',{t:'tranquilo',on:false},7100);Object.assign(b,{x:212,y:224});assert.equal(pega(r,7600),1);
});
test('tranquilo: la bomba de la lluvia sí lo daña; la bomba lanzada por otro no',()=>{
 const r=createRoom();enter(r,'c1','ana',0,{inv:['bomba']});enter(r,'c2','beto');
 const a=P(r,'c1'),b=P(r,'c2');Object.assign(a,{x:200,y:224});Object.assign(b,{x:300,y:240});handle(r,'c2',{t:'tranquilo',on:true},500);
 const t=handle(r,'c1',{t:'throw',uid:U(r,'ana','bomba'),x:300,y:240},1000).find(o=>o.msg.t==='throw').msg;assert.equal(t.hits.length,0);assert.equal(b.hp,MAX_HP);
 Object.assign(a,{x:FOUNTAIN.x,y:FOUNTAIN.y+12});F(r,'ana').coins+=50;handle(r,'c1',{t:'lluvia'},2000);handle(r,'c1',{t:'ev'},2000+EV_INTRO);
 const T=2000+EV_INTRO+300;r.ev.drops.push({id:'z',x:b.x,y:b.y,at:T});handle(r,'c2',{t:'ev'},T);assert.ok(b.hp<MAX_HP);
});
test('tranquilo se guarda en el perfil',()=>{
 const {r}=duelo();handle(r,'c2',{t:'tranquilo',on:true},1000);assert.equal(F(r,'beto').tranquilo,true);
 assert.equal(cleanProfile({tranquilo:true}).tranquilo,true);assert.equal(cleanProfile({}).tranquilo,false);
});
test('calabozo: abrir, vencer al jefe y cobrar una sola vez (monedas + objeto)',()=>{
 const r=createRoom();enter(r,'c1','ana');const c0=r.profiles.get('ana').coins;r.profiles.get('ana').xp=1e6;
 const id=handle(r,'c1',{t:'calabozo',maz:'fortaleza'},1000).find((o)=>o.msg?.t==='calabozo').msg.id;
 const out=handle(r,'c1',{t:'calabozoFin',id,olas:5,jefe:true},300000);
 const pr=out.find((o)=>o.msg?.t==='calabozoPremio').msg;
 assert.equal(pr.coins,74);assert.ok(r.profiles.get('ana').coins>=c0+74);
 assert.ok(out.some((o)=>o.msg?.t==='prize'),'entrega un objeto del gacha');
 const otra=handle(r,'c1',{t:'calabozoFin',id,olas:5,jefe:true},300100).find((o)=>o.msg?.t==='calabozoPremio').msg;
 assert.equal(otra.coins,0);
});
test('calabozo: paga experiencia, también pasado el límite diario de monedas',()=>{
 const r=createRoom();enter(r,'c1','ana');
 const id=handle(r,'c1',{t:'calabozo'},1000).find((o)=>o.msg?.t==='calabozo').msg.id;
 const out=handle(r,'c1',{t:'calabozoFin',id,olas:5,jefe:true},300000);
 assert.equal(out.find((o)=>o.msg?.t==='calabozoPremio').msg.xp,160);assert.equal(r.profiles.get('ana').xp,160);
 assert.equal(out.find((o)=>o.msg?.t==='me').msg.nivel.nivel>1,true);
 r.profiles.get('ana').calDia={d:today(400000),n:99};
 const id2=handle(r,'c1',{t:'calabozo'},400000).find((o)=>o.msg?.t==='calabozo').msg.id;
 const pr=handle(r,'c1',{t:'calabozoFin',id:id2,olas:2,jefe:false},430000).find((o)=>o.msg?.t==='calabozoPremio').msg;
 assert.equal(pr.coins,0);assert.equal(pr.xp,40);assert.equal(r.profiles.get('ana').xp,200);
 assert.equal(cleanProfile({xp:500}).xp,500);assert.equal(cleanProfile({xp:-3}).xp,0);assert.equal(cleanProfile({}).xp,0);
});
test('calabozo: cada mazmorra pide su nivel y paga lo suyo',()=>{
 const r=createRoom();enter(r,'c1','ana');
 const no=handle(r,'c1',{t:'calabozo',maz:'infierno'},1000);
 assert.deepEqual(no.map((o)=>o.msg),[{t:'calabozoNo',maz:'infierno',n:30}]);
 const id=handle(r,'c1',{t:'calabozo',maz:'cripta'},4000).find((o)=>o.msg?.t==='calabozo').msg;
 assert.equal(id.maz,'cripta');
 const pr=handle(r,'c1',{t:'calabozoFin',id:id.id,olas:5,jefe:true},300000).find((o)=>o.msg?.t==='calabozoPremio').msg;
 assert.equal(pr.coins,39);assert.equal(pr.xp,160);
 r.profiles.get('ana').xp=1e6;
 const id2=handle(r,'c1',{t:'calabozo',maz:'infierno'},400000).find((o)=>o.msg?.t==='calabozo').msg.id;
 const pr2=handle(r,'c1',{t:'calabozoFin',id:id2,olas:5,jefe:true},700000).find((o)=>o.msg?.t==='calabozoPremio').msg;
 assert.equal(pr2.coins,95);assert.equal(pr2.xp,640);
});
test('equipar pide nivel desde azul',()=>{
 const r=createRoom();enter(r,'c1','ana');
 const it=rollItem('espada_brasa',{now:1});addItem(r,'ana',it);
 handle(r,'c1',{t:'equip',uid:it.uid,slot:'arma'},1000);assert.equal(it.lugar,'mochila');
 r.profiles.get('ana').xp=1e6;handle(r,'c1',{t:'equip',uid:it.uid,slot:'arma'},2000);assert.equal(it.lugar,'equipo:arma');
});
test('regalar una rosa: se gasta, cura al otro y le suma una rosa recibida (una por amigo al día)',()=>{
 const r=createRoom();enter(r,'c1','ana');enter(r,'c2','beto');
 Object.assign(P(r,'c1'),{x:200,y:224});Object.assign(P(r,'c2'),{x:210,y:224,hp:1});
 const a=give(r,'ana','rosa'),b=give(r,'ana','rosa');
 const o=handle(r,'c1',{t:'use',uid:a.uid},1000);
 assert.ok(!tpls(r,'ana').includes('rosa')||B(r,'ana').find(i=>i.tpl==='rosa').n===1);assert.ok(!tpls(r,'beto').includes('rosa'),'no le llega como objeto');
 assert.equal(P(r,'c2').hp,5);assert.equal(F(r,'beto').rosas,1);
 assert.ok(o.some(x=>x.msg.t==='roster'&&x.msg.list.find(l=>l.name==='beto').rosas===1));
 handle(r,'c1',{t:'use',uid:b.uid},4000);assert.equal(F(r,'beto').rosas,1,'la segunda del mismo día no suma');
 assert.equal(cleanProfile({rosas:7}).rosas,7);assert.equal(cleanProfile({rosas:-2}).rosas,0);
});
test('fuente más dura: 50 el deseo, 10 por 450 con raro asegurado, legendario asegurado a los 180 y anuncio a toda la plaza',async()=>{
 const m=await import('../lib/plaza-core.mjs');
 assert.equal(m.WISH_COST,50);assert.equal(m.WISH10_COST,450);assert.deepEqual(m.RARITY_ODDS,[0.744,0.2,0.05,0.006]);assert.equal(m.PITY_LEG,180);
 const r=createRoom();enter(r,'c1','ana');enter(r,'c2','beto');Object.assign(P(r,'c1'),{x:FOUNTAIN.x,y:FOUNTAIN.y+12});
 const real=Math.random;Math.random=()=>0.99;// todo común... salvo lo asegurado
 try{
  F(r,'ana').coins=450;const w=self(handle(r,'c1',{t:'wish',n:10},2000),'wish');
  assert.equal(w.lista.length,10);assert.ok(w.lista.some(x=>x.rarity>=1),'raro asegurado');assert.equal(F(r,'ana').coins,w.lista.reduce((a,x)=>a+x.refund,0));
 }finally{Math.random=real;}
 Math.random=()=>0.5;
 try{
  F(r,'ana').coins=1000;F(r,'ana').pityL=179;F(r,'ana').pity=0;
  const o=handle(r,'c1',{t:'wish'},5000),w=self(o,'wish');
  assert.equal(w.rarity,3);assert.equal(F(r,'ana').pityL,0);
  const an=o.find(x=>x.to==='all'&&x.msg.t==='anuncio');assert.ok(an);assert.equal(an.msg.rarity,3);assert.equal(an.msg.name,'ana');
  F(r,'ana').coins=40;assert.match(self(handle(r,'c1',{t:'wish'},8000),'wish').error,/Te faltan/);
  F(r,'ana').coins=449;assert.match(self(handle(r,'c1',{t:'wish',n:10},11000),'wish').error,/Te faltan/);
 }finally{Math.random=real;}
 assert.equal(cleanProfile({pityL:12}).pityL,12);
});
test('calabozo: vencer al jefe da objeto sí o sí, también pasado el límite del día',()=>{
 const r=createRoom();enter(r,'c1','ana');
 r.profiles.get('ana').calDia={d:today(1000),n:99};
 const id=handle(r,'c1',{t:'calabozo',maz:'cripta'},1000).find((o)=>o.msg?.t==='calabozo').msg.id;
 const out=handle(r,'c1',{t:'calabozoFin',id,olas:5,jefe:true},60000);
 assert.equal(out.find((o)=>o.msg?.t==='calabozoPremio').msg.coins,0);
 assert.ok(out.some((o)=>o.msg?.t==='prize'),'entrega un objeto aunque no queden monedas del día');
});
test('calabozo: con la mochila llena, el objeto del jefe se paga en monedas',()=>{
 const r=createRoom();enter(r,'c1','ana');
 const id=handle(r,'c1',{t:'calabozo',maz:'cripta'},1000).find((o)=>o.msg?.t==='calabozo').msg.id;
 const f=r.profiles.get('ana');
 const bag=bagOf(r,'ana');for(let i=0;i<200;i++)bag.set('x'+i,{uid:'x'+i,tpl:'diamante',n:999,lugar:'mochila',liga_a:'otro'});
 const c0=f.coins;const out=handle(r,'c1',{t:'calabozoFin',id,olas:5,jefe:true},60000);
 const full=out.find((o)=>o.msg?.t==='full');assert.ok(full);assert.equal(full.msg.coins,30);
 assert.equal(f.coins,c0+39+30);
});
test('calabozo: si el teléfono se reconecta a mitad de partida, igual paga y da objeto',()=>{
 const r=createRoom();enter(r,'c1','ana');
 const id=handle(r,'c1',{t:'calabozo',maz:'cripta'},1000).find((o)=>o.msg?.t==='calabozo').msg.id;
 leave(r,'c1',5000);enter(r,'c2','ana');
 const out=handle(r,'c2',{t:'calabozoFin',id,olas:5,jefe:true},60000);
 assert.equal(out.find((o)=>o.msg?.t==='calabozoPremio').msg.coins,39);
 assert.ok(out.some((o)=>o.msg?.t==='prize'));
});

// ── Armas: jefe, cofres, forja y armería ──
import {RANGO_Q,armasDelDia,precioArma,cofresDe} from '../lib/plaza-botin.mjs';
import {costoForja} from '../lib/plaza-forja.mjs';
test('calabozo: el jefe suelta un arma de la mejor calidad de su mazmorra y da cristales',()=>{
 const r=createRoom();enter(r,'c1','ana');
 const id=handle(r,'c1',{t:'calabozo',maz:'cripta'},1000).find((o)=>o.msg?.t==='calabozo').msg.id;
 const out=handle(r,'c1',{t:'calabozoFin',id,olas:5,jefe:true,cofres:0},300000);
 const pr=out.find((o)=>o.msg?.t==='prize').msg.it;
 assert.equal(TEMPLATES[pr.tpl].slot,'arma');assert.ok([RANGO_Q.cripta[1],5].includes(TEMPLATES[pr.tpl].q));
 assert.equal(F(r,'ana').cristales,3);assert.equal(out.find((o)=>o.msg?.t==='calabozoPremio').msg.cristales,3);
 assert.equal(out.find((o)=>o.msg?.t==='me').msg.cristales,3);
 assert.equal(cleanProfile({cristales:7}).cristales,7);assert.equal(cleanProfile({cristales:-1}).cristales,0);
});
test('calabozo: los cofres no pueden ser más que los del mapa',()=>{
 const r=createRoom();enter(r,'c1','ana');
 const m=handle(r,'c1',{t:'calabozo',maz:'cripta'},1000).find((o)=>o.msg?.t==='calabozo').msg;
 const tope=cofresDe({seed:m.seed,maz:'cripta'});
 const out=handle(r,'c1',{t:'calabozoFin',id:m.id,olas:2,jefe:false,cofres:500},300000);
 const armas=out.filter((o)=>o.msg?.t==='prize').length;
 assert.equal(armas+F(r,'ana').cristales,tope);
});
test('forja: sube +1 cobrando monedas y cristales; sin plata no; el arma en la mano muestra su forja',()=>{
 const r=createRoom();enter(r,'c1','ana');const f=F(r,'ana');
 const it=give(r,'ana','hx044');handle(r,'c1',{t:'equip',uid:it.uid,slot:'arma'},100);
 f.coins=0;assert.equal(self(handle(r,'c1',{t:'forjar',uid:it.uid},1000),'aviso').k,'falta');
 f.coins=10000;f.cristales=0;
 for(let k=0;k<3;k++)assert.ok(self(handle(r,'c1',{t:'forjar',uid:it.uid},2000+k*1000),'forjado'));
 assert.equal(self(handle(r,'c1',{t:'forjar',uid:it.uid},9000),'aviso').k,'cristales');
 f.cristales=99;const c0=f.coins,cost=costoForja(TEMPLATES.hx044.q,3);
 const out=handle(r,'c1',{t:'forjar',uid:it.uid},12000);
 assert.equal(self(out,'forjado').it.fo,4);assert.equal(f.coins,c0-cost.monedas);assert.equal(f.cristales,99-cost.cristales);
 assert.equal(P(r,'c1').weapon.fo,4);assert.ok(out.some((o)=>o.msg.t==='gear'));
 it.fo=10;assert.equal(self(handle(r,'c1',{t:'forjar',uid:it.uid},15000),'aviso').k,'max');
 const casco=give(r,'ana','casco_cuero');assert.equal(handle(r,'c1',{t:'forjar',uid:casco.uid},18000).length,0);
});
test('armería: lista del día y comprar un arma de la lista',()=>{
 const r=createRoom();enter(r,'c1','ana');const f=F(r,'ana');
 const lista=self(handle(r,'c1',{t:'armeria'},1000),'armeria');
 assert.deepEqual(lista.armas.map((a)=>a.tpl),armasDelDia(today(1000)));
 const tpl=lista.armas[0].tpl;f.coins=precioArma(tpl)-1;
 assert.equal(self(handle(r,'c1',{t:'comprarArma',tpl},2000),'aviso').k,'falta');
 f.coins=precioArma(tpl);const out=handle(r,'c1',{t:'comprarArma',tpl},3000);
 assert.equal(self(out,'armaComprada').it.tpl,tpl);assert.equal(f.coins,0);
 assert.equal(self(handle(r,'c1',{t:'comprarArma',tpl:'espada_piedra'},4000),'aviso').k,'no');
});
test('una legendaria se anuncia a toda la plaza (solo el nombre, nunca el owner)',()=>{
 const r=createRoom();enter(r,'c1','ana');enter(r,'c2','beto');
 const id=handle(r,'c1',{t:'calabozo',maz:'cripta'},1000).find((o)=>o.msg?.t==='calabozo').msg.id;
 const real=Math.random;Math.random=()=>0.001;let out;try{out=handle(r,'c1',{t:'calabozoFin',id,olas:5,jefe:true,cofres:0},300000);}finally{Math.random=real;}
 const a=out.find((o)=>o.msg?.t==='legendaria');assert.ok(a);assert.equal(a.to,'all');
 assert.equal(TEMPLATES[a.msg.tpl].q,5);assert.equal(a.msg.name,P(r,'c1').name);assert.deepEqual(Object.keys(a.msg).sort(),['name','t','tpl']);
});
