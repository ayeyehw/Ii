import test from 'node:test';import assert from 'node:assert/strict';
import {EMOTES,CHARACTER_COUNT,MAX_INV,MAX_HP,WISH_COST,START_COINS,RARITY,STARTERS,validLook,firstName,cleanText,cleanProfile,createRoom,join,leave,handle,kick,isBanned,tick,EV_COST,EV_INTRO,EV_PRIZE,EV_WARN,EV_SOLO,RACE_BETS,RACE_PAY,EGG_INTRO,EGG_TIME,EGG_PRIZE,EGG_FALL} from '../lib/plaza-core.mjs';
import {MAPS,SWORD,FOUNTAIN,BOARD,EGG_SIGN,SECRETS,walkable,exitAt,findPath} from '../lib/plaza-maps.mjs';
const who=(owner,admin=false,look=null)=>({owner,name:owner+' Apellido',look,admin});
const self=(out,t)=>out.find(o=>o.to==='self'&&o.msg.t===t)?.msg;
const enter=(r,c,o,now=0,prof)=>join(r,c,who(o),now,prof);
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
test('colisiones: no se camina dentro de la fuente ni fuera del mapa',()=>{
 assert.equal(walkable('plaza',240,170),false);assert.equal(walkable('plaza',-5,100),false);
 const p=findPath('plaza',240,224,240,110);assert.ok(p);for(const [x,y] of p)assert.ok(walkable('plaza',x,y));
});
test('perfil nuevo: monedas de inicio y solo los personajes iniciales (más un común elegido antes)',()=>{
 const f=cleanProfile(undefined,null);assert.equal(f.coins,START_COINS);assert.deepEqual(f.own,STARTERS);assert.equal(f.look.c,STARTERS[0]);
 const g=cleanProfile(undefined,{c:5});assert.ok(g.own.includes(5));assert.equal(g.look.c,5);
 const h=cleanProfile(undefined,{c:52});assert.equal(h.own.includes(52),false,'un legendario no se regala');
 const bad=cleanProfile({coins:-4,own:[999,'x',3],look:{c:50},inv:['nada','rosa']});
 assert.equal(bad.coins,START_COINS);assert.deepEqual(bad.own.sort(),[22,23,3].sort());assert.notEqual(bad.look.c,50);assert.deepEqual(bad.inv,['rosa']);
 assert.equal(RARITY.length,CHARACTER_COUNT);assert.ok(RARITY.includes(3));
});
test('entrar: hello y me (sin datos privados); regalo diario al volver otro día',()=>{
 const r=createRoom();
 const a=enter(r,'c1','ana',0,{inv:['rosa'],coins:10,day:'2000-01-01'});
 assert.equal(self(a.out,'hello').map,'plaza');assert.deepEqual(self(a.out,'me').inv,['rosa']);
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
test('recoger: las monedas van a la billetera; los ítems a la mochila (máximo '+MAX_INV+')',()=>{
 const r=createRoom();enter(r,'c1','ana');
 const [a,b]=[...r.items.values()].filter(i=>i.map==='plaza');a.k='moneda';b.k='rosa';
 assert.equal(handle(r,'c1',{t:'take',id:a.id},10).length,0,'lejos');
 Object.assign(P(r,'c1'),{x:a.x,y:a.y});const o1=handle(r,'c1',{t:'take',id:a.id},20);
 assert.equal(self(o1,'me').coins,START_COINS+5);assert.deepEqual(self(o1,'me').inv,[]);
 F(r,'ana').inv=Array(MAX_INV).fill('rosa');Object.assign(P(r,'c1'),{x:b.x,y:b.y});
 assert.equal(handle(r,'c1',{t:'take',id:b.id},30).length,0,'mochila llena');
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
 const out=handle(r,'c1',{t:'throw',slot:0,x:300,y:240},1000),t=out.find(o=>o.msg.t==='throw').msg;
 assert.equal(t.k,'bomba');assert.equal(t.hits[0].id,b.id);assert.equal(t.hits[0].hp,MAX_HP-2);assert.ok(t.flight>250);
 assert.deepEqual(self(out,'me').inv,['rosa']);
 assert.equal(handle(r,'c1',{t:'throw',slot:0,x:300,y:240},3000).length,0,'una rosa no se lanza');
 const far=handle(r,'c1',{t:'throw',slot:0,x:9999,y:224},5000);assert.equal(far.length,0);
});
test('usar: huevo saca una gallina, corazón cura, diamante da monedas, la espada se equipa',()=>{
 const r=createRoom();enter(r,'c1','ana',0,{inv:['huevo','corazon','diamante','espada']});
 const e=handle(r,'c1',{t:'use',slot:0},1000);assert.ok(e.some(o=>o.msg.t==='chick'&&o.to==='map'));assert.equal(r.chicks.size,1);
 P(r,'c1').hp=1;P(r,'c1').lastHit=900;handle(r,'c1',{t:'use',slot:0},2000);assert.equal(P(r,'c1').hp,MAX_HP);
 const d=handle(r,'c1',{t:'use',slot:0},3000);assert.equal(self(d,'me').coins,START_COINS+25);
 const s=handle(r,'c1',{t:'use',slot:0},4000);assert.equal(self(s,'me').weapon,'espada');assert.deepEqual(self(s,'me').inv,['espada'],'no se gasta');
 handle(r,'c1',{t:'drop',slot:0},5000);assert.equal(P(r,'c1').weapon,null,'al soltarla se desequipa');
 assert.equal(handle(r,'c1',{t:'use',slot:3},6000).length,0);
});
test('gallinas: máximo 8 por mapa y se van después de un rato',()=>{
 const r=createRoom();enter(r,'c1','ana',0,{inv:[]});
 for(let i=0;i<10;i++){F(r,'ana').inv=['huevo'];handle(r,'c1',{t:'use',slot:0},1000+i*400);}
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
 const s=out.find(o=>o.msg.t==='sword').msg;assert.ok(s.won);assert.ok(s.empty);assert.deepEqual(F(r,'ana').inv,['espada']);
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
 assert.equal(self(handle(r,'c1',{t:'search'},10),'secret').k,s.id);assert.deepEqual(F(r,'ana').inv,['diamante']);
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
 handle(r,'c2',{t:'use',slot:0},4000);assert.equal(b.weapon,'espada');
 a.map='bosque';
 let out=[];for(let t=5000;t<20000&&!out.some(o=>o.msg.t==='ko');t+=500){Object.assign(a,{x:200,y:224});Object.assign(b,{x:212,y:224});out=handle(r,'c1',{t:'hit',dir:1},t);}
 assert.ok(out.some(o=>o.msg.t==='ko'));
 assert.deepEqual(F(r,'beto').inv,[]);assert.equal(b.weapon,null);
 const s=out.find(o=>o.msg.t==='sword');assert.equal(s.to,'all');assert.equal(s.msg.empty,false);assert.equal(s.msg.back,b.id);
 assert.ok(out.some(o=>o.to==='conn'&&o.conn==='c2'&&o.msg.t==='me'&&!o.msg.inv.includes('espada')));
 assert.ok(out.some(o=>o.msg.t==='gear'&&o.msg.id===b.id&&o.msg.weapon===null));
 // ya se puede volver a sacar
 Object.assign(a,{x:SWORD.x,y:SWORD.y+10});let w;for(let i=0;i<8;i++)w=handle(r,'c1',{t:'pull'},30000+i*300);
 assert.ok(w.find(o=>o.msg.t==='sword').msg.won);assert.deepEqual(F(r,'ana').inv,['espada']);
});
test('si tú mismo te haces K.O. con una bomba, la espada también vuelve',()=>{
 const r=createRoom();enter(r,'c1','ana');const a=P(r,'c1');Object.assign(a,{x:200,y:224,hp:1});
 F(r,'ana').inv.push('espada','bomba');
 const out=handle(r,'c1',{t:'throw',slot:1,x:205,y:224},1000);
 assert.ok(out.some(o=>o.msg.t==='ko'));assert.deepEqual(F(r,'ana').inv,[]);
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
