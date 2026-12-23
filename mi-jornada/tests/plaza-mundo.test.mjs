import test from 'node:test';import assert from 'node:assert/strict';
import {createRoom,join,handle,tick,START_COINS} from '../lib/plaza-core.mjs';
import {MAPS,walkable,exitAt,findPath} from '../lib/plaza-maps.mjs';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';
import {SOMBRAS,SOMBRA_MAPS,COSAS_POR_MAPA,VECINOS,BARRIO,MERCADER,ENCARGOS,PREMIO_ENCARGO,MONEDAS_MUNDO_DIA,encargosDelDia,ofertasMercader,mercaderAqui,botinMundo,lugarLibre,nuevaSombra,pasoSombra} from '../lib/plaza-mundo.mjs';
const who=(owner)=>({owner,name:owner+' Apellido',look:null,admin:false});
const P=(r,c)=>r.players.get(c);
const F=(r,o)=>r.profiles.get(o);
const msgs=(out,t)=>out.filter(o=>o.msg.t===t).map(o=>o.msg);
const DIA=Date.UTC(2026,11,9,15,30); // 15:30 UTC: el comerciante no está (llega los primeros 15 minutos de cada hora)
// lleva a alguien al bosque por la salida de la plaza
function alBosque(r,c,now){const ex=MAPS.plaza.exits.find(e=>e.to==='bosque');handle(r,c,{t:'move',x:ex.x-2,y:ex.y+ex.h/2},now);return handle(r,c,{t:'warp'},now+10);}

test('sombras: aparecen en el bosque y el huerto, nunca en la plaza ni encima de nadie',()=>{
 const r=createRoom();join(r,'c1',who('ana'),DIA);
 for(let t=0;t<60000;t+=500)handle(r,'c1',{t:'tic'},DIA+t);
 assert.equal([...r.sombras.values()].length,0,'en la plaza no hay sombras');
 alBosque(r,'c1',DIA+70000);
 for(let t=0;t<60000;t+=250)handle(r,'c1',{t:'tic'},DIA+80000+t);
 const ss=[...r.sombras.values()];assert.ok(ss.length>=1&&ss.length<=4,'hasta 4 por mapa: '+ss.length);
 for(const m of ss){assert.ok(SOMBRA_MAPS.includes(m.map));assert.ok(walkable(m.map,m.x,m.y));}
});
test('sombras: persiguen, pegan y no tocan a quien está tranquilo',()=>{
 const m=nuevaSombra('s1','bosque','sombra',400,300,0),yo={id:'p',x:440,y:310};
 let golpe=null;for(let t=100;t<6000&&!golpe;t+=100)golpe=pasoSombra(m,[yo],t,100);
 assert.equal(golpe,yo,'te alcanza y te pega');
 const m2=nuevaSombra('s2','bosque','sombra',400,300,0);
 for(let t=100;t<6000;t+=100)assert.equal(pasoSombra(m2,[yo],t,100,Math.random,()=>true),null,'tranquilo: ni te mira');
});
test('golpear una sombra: le baja la vida, al caer suelta monedas que saltan, experiencia y cuenta para el encargo',()=>{
 const r=createRoom();join(r,'c1',who('ana'),DIA);alBosque(r,'c1',DIA+100);
 const p=P(r,'c1'),f=F(r,'ana'),xp0=f.xp||0;
 const m=nuevaSombra('sx','bosque','sombrita',p.x+12,p.y,DIA);m.atk=DIA+1e9;r.sombras.set(m.id,m);
 f.mis={d:'2026-12-09',l:[{v:'ramon',k:'sombras',n:5,h:0,cob:false},{v:'rosa',k:'golpes',n:30,h:0,cob:false},{v:'nieves',k:'monedas',n:20,h:0,cob:false}]};
 let out=[],t=DIA+1000;
 while(r.sombras.has('sx')&&t<DIA+20000){out.push(...handle(r,'c1',{t:'hit',a:0},t));t+=600;m.x=p.x+12;m.y=p.y;}
 assert.ok(!r.sombras.has('sx'),'cayó');
 const cae=msgs(out,'cae')[0];assert.equal(cae.k,'sombrita');assert.ok(cae.n>=2&&cae.n<=3);
 const monedas=msgs(out,'spawn').filter(m=>m.it.k==='moneda');assert.equal(monedas.length,cae.n);
 for(const s of monedas)assert.deepEqual(s.it.de,[cae.x,cae.y],'saltan desde la sombra');
 assert.equal(f.xp,xp0+SOMBRAS.sombrita.xp);assert.ok(msgs(out,'xp').length);
 assert.equal(f.mis.l[0].h,1);assert.ok(f.mis.l[1].h>=2,'los golpes que aciertan cuentan');
 // imán: las monedas que soltó se recogen desde más lejos y valen 1
 const it=[...r.items.values()].find(i=>i.vence&&i.k==='moneda');p.x=it.x+40;p.y=it.y;
 const c0=f.coins,o=handle(r,'c1',{t:'take',id:it.id},t+100);
 assert.equal(f.coins,c0+1);assert.equal(msgs(o,'gone')[0].v,1);assert.equal(f.mis.l[2].h,1);
 // y si nadie las recoge, desaparecen al minuto
 handle(r,'c1',{t:'tic'},t+70000);assert.equal([...r.items.values()].filter(i=>i.vence&&i.vence<t+70000).length,0);
});
test('cosas que se rompen: hay en la plaza y se reponen; romperlas da monedas, con tope diario',()=>{
 const r=createRoom();const o=join(r,'c1',who('ana'),DIA).out;
 const hello=o.find(x=>x.msg.t==='hello').msg;assert.equal(hello.cosas.length,COSAS_POR_MAPA.plaza);assert.equal(hello.sombras.length,0);
 for(const c of hello.cosas)assert.ok(walkable('plaza',c.x,c.y));
 assert.equal(botinMundo('jarron',Math.random,0).monedas,0,'sin monedas cuando se llegó al tope');
 const f=F(r,'ana');f.mundo={d:'2026-12-09',c:MONEDAS_MUNDO_DIA};
 const c=[...r.cosas.values()][0],p=P(r,'c1');c.hp=1;p.x=c.x-12;p.y=c.y;
 const out=handle(r,'c1',{t:'hit',a:0},DIA+1000);
 assert.ok(!r.cosas.has(c.id),'se rompió');assert.equal(msgs(out,'cae')[0].n,0,'tope: no suelta monedas');
 handle(r,'c1',{t:'tic'},DIA+40000);assert.equal([...r.cosas.values()].filter(x=>x.map==='plaza').length,COSAS_POR_MAPA.plaza,'se repuso');
});
test('cofre dorado: aparece cada tanto, toda la plaza se entera y suelta un objeto',()=>{
 const r=createRoom();join(r,'c1',who('ana'),DIA);alBosque(r,'c1',DIA+100);
 let aviso=null;for(let t=0;t<130000&&!aviso;t+=200)aviso=msgs(handle(r,'c1',{t:'tic'},DIA+1000+t),'cofre')[0];
 assert.ok(aviso&&SOMBRA_MAPS.includes(aviso.map));
 for(let i=0;i<50;i++){const b=botinMundo('cofre');assert.ok(b.monedas>=15&&b.objeto&&TEMPLATES[b.objeto]);}
});
test('encargos: tres por día, uno por vecino, distintos entre sí y estables en el día',()=>{
 const a=encargosDelDia('ana','2026-12-09');
 assert.equal(a.length,3);assert.deepEqual(a.map(e=>e.v),VECINOS.map(v=>v.id));
 assert.equal(new Set(a.map(e=>e.k)).size,3);assert.deepEqual(encargosDelDia('ana','2026-12-09'),a);
 for(const e of a){assert.ok(ENCARGOS[e.k]);assert.ok(e.n>=ENCARGOS[e.k].n[0]&&e.n<=ENCARGOS[e.k].n[1]);}
});
test('encargos: se cobran una vez, al lado del vecino y solo terminados',()=>{
 const r=createRoom();const o=join(r,'c1',who('ana'),DIA).out;
 assert.equal(msgs(o,'encargos')[0].l.length,3,'llegan al entrar');
 const f=F(r,'ana'),p=P(r,'c1'),v=VECINOS[0],e=f.mis.l[0];
 Object.assign(p,{map:BARRIO,x:v.x,y:v.y+14});
 assert.equal(msgs(handle(r,'c1',{t:'encargo',v:v.id},DIA+1000),'encargoPago').length,0,'sin terminar no paga');
 e.h=e.n;const c0=f.coins,x0=f.xp||0;
 Object.assign(p,{x:v.x+200,y:v.y});assert.equal(msgs(handle(r,'c1',{t:'encargo',v:v.id},DIA+2000),'encargoPago').length,0,'lejos no');
 Object.assign(p,{x:v.x,y:v.y+14});const pago=handle(r,'c1',{t:'encargo',v:v.id},DIA+3000);
 assert.equal(msgs(pago,'encargoPago')[0].monedas,PREMIO_ENCARGO.monedas);assert.equal(f.coins,c0+PREMIO_ENCARGO.monedas);assert.equal(f.xp,x0+PREMIO_ENCARGO.xp);
 assert.equal(msgs(handle(r,'c1',{t:'encargo',v:v.id},DIA+4000),'encargoPago').length,0,'una sola vez');
 // al otro día son nuevos
 handle(r,'c1',{t:'encargos'},DIA+86400000);assert.equal(f.mis.d,'2026-12-10');assert.ok(f.mis.l.every(x=>!x.cob&&x.h===0));
});
test('comerciante: solo los primeros 15 minutos de cada hora; vende sus tres ofertas con existencias',()=>{
 assert.equal(mercaderAqui(DIA),false);assert.equal(mercaderAqui(Date.UTC(2026,11,9,16,5)),true);
 const of=ofertasMercader(123);assert.equal(of.length,3);assert.deepEqual(ofertasMercader(123),of,'las mismas en toda la visita');
 for(const x of of){assert.ok(TEMPLATES[x.tpl]);assert.ok(x.precio>0&&x.quedan>=1);}
 const r=createRoom();join(r,'c1',who('ana'),DIA);
 assert.ok(msgs(handle(r,'c1',{t:'mercader'},DIA),'mercader')[0].fuera,'fuera de hora');
 const H=Date.UTC(2026,11,9,16,2),f=F(r,'ana'),p=P(r,'c1');f.coins=5000;Object.assign(p,{map:BARRIO,x:MERCADER.x,y:MERCADER.y+14});
 const lista=msgs(handle(r,'c1',{t:'mercader'},H),'mercader')[0].ofertas,i=lista.findIndex(x=>x.quedan===1)>=0?lista.findIndex(x=>x.quedan===1):0;
 const n=lista[i].quedan;for(let k=0;k<n;k++)assert.ok(msgs(handle(r,'c1',{t:'comprarMerc',i},H+1000+k*500),'prize').length,'compra '+k);
 assert.equal(f.coins,5000-lista[i].precio*n);
 assert.equal(msgs(handle(r,'c1',{t:'comprarMerc',i},H+9000),'prize').length,0,'agotado');
});
test('lugares libres: caminables y lejos de las salidas',()=>{
 for(const map of Object.keys(MAPS))for(let i=0;i<30;i++){const pt=lugarLibre(map);assert.ok(pt&&walkable(map,...pt),map);for(const e of MAPS[map].exits)assert.ok(!(pt[0]>e.x-30&&pt[0]<e.x+e.w+30&&pt[1]>e.y-30&&pt[1]<e.y+e.h+30));}
 for(const v of VECINOS)assert.ok(walkable(BARRIO,v.x,v.y+14),v.id+': se puede llegar a su lado');
 assert.ok(walkable(BARRIO,MERCADER.x,MERCADER.y+14),'se llega al comerciante');
});
test('mercadillo: se llega por abajo de la plaza y se vuelve; vecinos y Panchito quedan donde se puede llegar',()=>{
 const ida=MAPS.plaza.exits.find(e=>e.to===BARRIO),vuelta=MAPS[BARRIO].exits.find(e=>e.to==='plaza');
 assert.ok(ida&&vuelta);
 // llegar a cada salida caminando desde el centro, y aparecer en un lugar caminable que no te devuelve
 assert.ok(findPath('plaza',...MAPS.plaza.spawn,ida.x+ida.w/2,ida.y+ida.h/2-2),'se llega a la salida de la plaza');
 assert.ok(walkable(BARRIO,vuelta.x+vuelta.w/2,vuelta.y+vuelta.h-2)&&findPath(BARRIO,360,300,vuelta.x+vuelta.w/2,vuelta.y+vuelta.h-2),'se llega a la salida del mercadillo');
 assert.ok(walkable(BARRIO,ida.tx,ida.ty)&&!exitAt(BARRIO,ida.tx,ida.ty,0));assert.ok(walkable('plaza',vuelta.tx,vuelta.ty)&&!exitAt('plaza',vuelta.tx,vuelta.ty,0));
 const r=createRoom();join(r,'c1',who('ana'),DIA);handle(r,'c1',{t:'move',x:ida.x+ida.w/2,y:ida.y+4},DIA);handle(r,'c1',{t:'warp'},DIA+10);
 assert.equal(P(r,'c1').map,BARRIO,'cruzó');
 // cada vecino y el carrito: alguien puede pararse delante a hablar
 for(const o of [...VECINOS,{x:MERCADER.x,y:MERCADER.y}]){const y=o.y+14;assert.ok(walkable(BARRIO,o.x,y)&&findPath(BARRIO,360,244,o.x,y),'se llega a '+(o.nombre||'Panchito'));}
 for(const [x,y] of MAPS[BARRIO].itemSpots)assert.ok(walkable(BARRIO,x,y),'ítem en '+x+','+y);
 assert.ok(!SOMBRA_MAPS.includes(BARRIO),'sin sombras: es un lugar tranquilo');
});
