// La pelea de afuera es la del calabozo: mismas formas, mismos tiempos, mismos números; y el servidor revisa lo que le mandan.
import fs from 'node:fs';import test from 'node:test';import assert from 'node:assert/strict';
import * as PEL from '../lib/plaza-pelea.mjs';
import {PESO,estiloGolpe} from '../public/jornada/calabozo-golpe.mjs';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';
import {FAM} from '../lib/plaza-armas.mjs';
import {danoMaz,geoGolpe,ESQUIVE,CULATA,RELEVO} from '../lib/calabozo-combate.mjs';
import {CARGADOR,MANIOBRA} from '../lib/calabozo-maniobras.mjs';
import {HACHA} from '../lib/calabozo-hacha.mjs';
import {escalaPiso} from '../lib/plaza-descenso.mjs';
import {createRoom,join,handle,MAX_HP} from '../lib/plaza-core.mjs';
import {nuevaSombra,SOMBRAS} from '../lib/plaza-mundo.mjs';
import {addItem,rollItem} from '../lib/plaza-items.mjs';

const sala=(armas=[])=>{const r=createRoom();for(const [i,c] of ['c1','c2'].entries()){join(r,c,{owner:'o'+i,name:'P'+i},0);const p=r.players.get(c);if(r.jefe){r.jefe.muerto=1;r.jefe.hp=0;}Object.assign(p,{map:'plaza',x:200+i*20,y:300,prot:0});
  if(armas[i]){const it=rollItem(armas[i],{rnd:()=>0.5,serials:r.serials});it.st={};it.q=0;addItem(r,'o'+i,it);handle(r,c,{t:'equip',uid:it.uid,slot:'arma'},10);}}
  r.cosas.clear();r.mundoNext.set('c:plaza',Infinity);return {r,a:r.players.get('c1'),b:r.players.get('c2')};};
let cuenta=0;const bicho=(r,k,x,y,mas={})=>{const c2=r.players.get('c2');Object.assign(c2,{x:900,y:300});const m=nuevaSombra('m'+(++cuenta),'plaza',k,x,y,0);Object.assign(m,{atk:1e12},mas);r.sombras.set(m.id,m);return m;};
const msg=(o,t)=>o.map(m=>m.msg).find(m=>m.t===t);
const sinAzar=(f)=>{const R=Math.random;Math.random=()=>0.99;try{return f();}finally{Math.random=R;}};

test('pelea: los estilos y pesos de las espadas son los que dibuja el calabozo',()=>{
  assert.deepEqual(PEL.PESO,PESO);
  for(const t of Object.values(TEMPLATES))if(t.fam)assert.equal(PEL.estiloDe({k:t.id}),estiloGolpe(t.name)||null,t.name);
});
test('pelea: afuera un golpe pega lo mismo que abajo y la vida es la del primer piso',()=>{
  for(const fam in FAM)assert.ok(Math.abs(PEL.danoPelea({fam,q:2})-FAM[fam].dano*1.6*danoMaz(fam,null))<1e-9,fam);
  assert.equal(PEL.vidaAfuera(10),Math.round(10*escalaPiso(1).hp));
  assert.equal(nuevaSombra('x','bosque','sombra',0,0,0).hp,PEL.vidaAfuera(SOMBRAS.sombra.hp));
});
test('pelea: todas las familias tienen golpe, golpe de gracia, maniobra y especial',()=>{
  for(const fam in FAM){assert.ok(PEL.planGolpe(fam,null).length>=1);assert.ok(PEL.planGolpe(fam,null,{gracia:true}).length>=1);if(fam!=='hacha')assert.ok(MANIOBRA[fam],'maniobra '+fam);
    const p=PEL.planEspecial(fam,null,0,0,0,null,()=>0.5);assert.ok(p.pasos.length>=1&&p.pasos.every((z)=>z.mult>0),'especial '+fam);assert.ok(PEL.NOMBRE_ESP[fam],'nombre '+fam);}
});
test('pelea: el tercer golpe seguido es el de gracia: tarda, pega 1,5 y manda lejos',()=>sinAzar(()=>{
  const {r}=sala(['espada_hierro']),m=bicho(r,'grande',222,300);const e=PEL.esperaPelea({k:'espada_hierro',fam:'espada',q:0},{});let t=1000;const d=[];
  for(let i=0;i<3;i++){m.x=222;const h0=m.hp;let o=handle(r,'c1',{t:'hit',a:0},t);if(!msg(o,'hit')){assert.ok(msg(o,'prepara').g);o=handle(r,'c1',{t:'tic'},t+PEL.planGolpe('espada',null,{gracia:true})[0].en+5);}d.push(PEL.r1(h0-m.hp));assert.equal(!!msg(o,'hit').g,i===2);t+=e+20;}
  assert.equal(d[0],d[1]);assert.ok(Math.abs(d[2]-d[0]*1.5)<0.2);
}));
test('pelea: rodar justo antes del golpe es esquive perfecto, y el que sigue pega más',()=>sinAzar(()=>{
  const {r,a}=sala(['espada_hierro','espada_hierro']);handle(r,'c1',{t:'rodar',a:0},2000);const o=handle(r,'c2',{t:'hit',a:Math.PI},2060);
  assert.ok(msg(o,'esquive'));assert.equal(a.hp,MAX_HP);assert.ok(a.filoHasta>=2060+ESQUIVE.filo);
  const m=bicho(r,'grande',222,300),h0=m.hp;handle(r,'c1',{t:'hit',a:0},2600);const con=h0-m.hp;m.hp=h0;m.x=222;handle(r,'c1',{t:'hit',a:0},9000);assert.ok(con>(h0-m.hp)*1.4);
}));
test('pelea: si el aviso de rodar llegó un pelo tarde, el golpe se perdona; si llegó muy tarde, no',()=>{
  for(const [tarde,bien] of [[80,true],[400,false]]){const {r,a}=sala([null,'espada_hierro']);a.y=300;handle(r,'c2',{t:'hit',a:Math.PI},2000);assert.ok(a.hp<MAX_HP);const o=handle(r,'c1',{t:'rodar',a:0},2000+tarde);assert.equal(!!msg(o,'sinHerida'),bien);assert.equal(a.hp===MAX_HP,bien);}
});
test('pelea: la espada en guardia para un golpe; en falso hay que esperar',()=>{
  const {r,a,b}=sala(['espada_hierro','espada_hierro']);handle(r,'c1',{t:'mv',e:[{k:'mn',m:'guardia',a:0}]},2000);const o=handle(r,'c2',{t:'hit',a:Math.PI},2100);
  assert.ok(o.some(m=>m.msg.t==='para'));assert.equal(a.hp,MAX_HP);
  handle(r,'c1',{t:'mv',e:[{k:'mn',m:'guardia',a:0}]},6000);handle(r,'c1',{t:'mv',e:[{k:'mn',m:'guardia',a:0}]},6900);Object.assign(b,{x:220,y:300});Object.assign(a,{x:200,y:300});handle(r,'c2',{t:'hit',a:Math.PI},7000);assert.ok(a.hp<MAX_HP);
});
test('pelea: al quebrarse un monstruo pierde el ataque y queda aturdido; pillarlo avisando pega doble',()=>sinAzar(()=>{
  const {r}=sala(['espada_hierro']),m=bicho(r,'sombra',222,300,{hp:500,max:500});let q=null;for(let t=1000;t<4000&&!q;t+=420){m.x=222;const o=handle(r,'c1',{t:'hit',a:0},t);const h=[...o,...handle(r,'c1',{t:'tic'},t+240)].filter(x=>x.msg.t==='hit').flatMap(x=>x.msg.hits);q=h.find(x=>x.qb);}
  assert.ok(q);assert.ok(q.at>0);
  const s=sala(['espada_hierro']),n=bicho(s.r,'sombra',222,300,{hp:500,max:500,ag:2.9,agT:990});n.prep=1200;const o=handle(s.r,'c1',{t:'hit',a:0},1000);assert.ok(msg(o,'hit').hits[0].contra);assert.equal(n.prep,0);
}));
test('pelea: los golpes de una maniobra tienen tope, alcance y ángulo válidos',()=>sinAzar(()=>{
  const {r}=sala(['espada_hierro']),m=bicho(r,'grande',230,300,{hp:9999,max:9999}),lejos=bicho(r,'grande',200+PEL.MANO.lejos+60,300,{hp:100,max:100});
  let o=handle(r,'c1',{t:'mh',h:[[m.id,2.4,0,20,900,0],[lejos.id,2,0,0,0,0],['nadie',2,0,0,0,0],[m.id,'x',0,0,0,0]]},1000);assert.equal(msg(o,'mh').hits.length,1);assert.ok(m.aturde>1000);assert.equal(lejos.hp,100);
  const base=PEL.danoPelea({k:'espada_hierro',fam:'espada',q:0});let h0=m.hp;for(let i=0;i<60;i++)handle(r,'c1',{t:'mh',h:Array.from({length:14},()=>[m.id,99,0,0,0,0])},1100+i*30);assert.ok(h0-m.hp<=base*(PEL.MANO.tope+PEL.MANO.porSeg*2)*1.6,'no se puede pegar sin fin');
}));
test('pelea: solo se arrastra a los livianos y nunca a través de una pared',()=>{
  const {r}=sala(['espada_hierro']),s=bicho(r,'sombra',230,300),g=bicho(r,'zombiPiedra',240,300);
  handle(r,'c1',{t:'ml',l:[[s.id,205,300],[g.id,205,300]]},1000);assert.equal(s.x,205);assert.ok(Math.abs(g.x-240)<3,'el grande no se arrastra');assert.ok(s.preso>1000);
  handle(r,'c1',{t:'ml',l:[[s.id,-50,-50]]},1100);assert.equal(s.x,205);handle(r,'c1',{t:'ml',l:[[s.id,210,300,1]]},1200);assert.equal(s.preso,0);
});
test('pelea: con un arma de lejos y el enemigo pegado, culatazo: ni bala ni energía, y no de lejos',()=>sinAzar(()=>{
  const {r,a}=sala(['arco_rama']),m=bicho(r,'grande',215,300),e0=a.energia;let o=handle(r,'c1',{t:'hit',cu:1,a:0},1000);assert.equal(msg(o,'hit').cu,1);assert.ok(m.hp<m.max);assert.equal(r.balas.size,0);assert.equal(a.energia,e0);
  assert.equal(msg(handle(r,'c1',{t:'hit',cu:1,a:0},1200),'hit'),undefined);m.x=300;const h=m.hp;handle(r,'c1',{t:'hit',cu:1,a:0},1000+CULATA.espera+10);assert.equal(m.hp,h);
}));
test('pelea: con el hacha lanzada se pega a puños y al atraparla el golpe sale al tiro',()=>sinAzar(()=>{
  const {r}=sala(['hacha_lenador']),m=bicho(r,'grande',216,300,{hp:900,max:900});let o=handle(r,'c1',{t:'hit',a:0,pu:1},1000);assert.equal(msg(o,'hit').fam,'puño');assert.equal(PEL.r1(900-m.hp),PEL.r1(HACHA.puños.dano));
  m.x=216;o=handle(r,'c1',{t:'hit',a:0,rg:1},1100);assert.ok(msg(o,'hit')||msg(o,'prepara'));
}));
test('pelea: las armas de fuego tienen cargador: vacío no dispara, y la bala dorada pega más',()=>{
  const {r,a}=sala(),n=CARGADOR.pistola.balas,e=PEL.esperaPelea({k:'rm_pistola',fam:'pistola',q:0},{});a.weapon={k:'rm_pistola',fam:'pistola',q:0};let t=1000,salen=0;
  for(let i=0;i<n;i++){if(handle(r,'c1',{t:'hit',a:0},t).some(o=>o.msg.t==='bala'))salen++;t+=e+5;}assert.equal(salen,n);
  assert.ok(!handle(r,'c1',{t:'hit',a:0},t).some(o=>o.msg.t==='bala'),'vacío');t+=CARGADOR.pistola.ms+300;const o=handle(r,'c1',{t:'hit',a:0,r:1},t);assert.ok(o.some(q=>q.msg.t==='bala'));assert.ok([...r.balas.values()].at(-1).mult>1);
});
test('pelea: el hacha brava gasta la especial solo si le dio a alguien',()=>{
  const {r,a}=sala(['hacha_lenador']);a.esp=99;handle(r,'c1',{t:'especial',a:0,lz:1},1000);assert.equal(a.esp,0);handle(r,'c1',{t:'especial',a:0,dev:1},2000);assert.ok(a.esp>0);
  a.esp=99;const m=bicho(r,'grande',230,300);handle(r,'c1',{t:'especial',a:0,lz:1},4000);handle(r,'c1',{t:'mh',h:[[m.id,0.9,0,5,0,1]]},4200);handle(r,'c1',{t:'especial',a:0,dev:1},5000);assert.equal(a.esp,0);
});
test('pelea: relevo, cambiar de arma al cerrar un combo hace que la que entra pegue al tiro y más fuerte',()=>sinAzar(()=>{
  const pega=(golpes,espera)=>{const {r,a}=sala(['espada_hierro']),it=rollItem('espada_hierro',{rnd:()=>0.5,serials:r.serials});it.st={};it.q=0;addItem(r,'o0',it);handle(r,'c1',{t:'equip',uid:it.uid,slot:'arma2'},20);
    const m=bicho(r,'grande',222,300,{hp:9999,max:9999}),e=PEL.esperaPelea(a.weapon,{});let t=1000;for(let i=0;i<golpes;i++){m.x=222;handle(r,'c1',{t:'hit',a:0},t);handle(r,'c1',{t:'tic'},t+240);t+=e+20;}
    t=t-e-20+espera;m.x=222;handle(r,'c1',{t:'cambiar'},t);const h=m.hp;const o=handle(r,'c1',{t:'hit',a:0},t+120);return {o,d:h-m.hp};};
  const base=PEL.danoPelea({k:'espada_hierro',fam:'espada',q:0});
  assert.ok(Math.abs(pega(3,250).d-base*RELEVO.fuerza)<0.2,'cerró el combo: sale al tiro con más fuerza');
  assert.equal(pega(1,100).d,0,'sin cerrar combo, cambiar no ahorra la espera');
  assert.ok(Math.abs(pega(3,1500).d-base)<0.2,'tarde: golpe normal');
}));
// ---------- estados ----------
const arde=(el)=>Object.keys(TEMPLATES).find((k)=>TEMPLATES[k].fam==='espada'&&TEMPLATES[k].el===el);
const conAzar=(v,f)=>{const R=Math.random;Math.random=()=>v;try{return f();}finally{Math.random=R;}};
test('estados: el elemento del arma afuera es el mismo que tiñe sus efectos',()=>{
  const m=fs.readFileSync(new URL('../public/jornada/plaza-armas-fx.js',import.meta.url),'utf8').match(/const ELEMENTO = (\{[^}]*\})/)[1];
  assert.deepEqual(PEL.ELEMENTO_JUEGO,Function('return '+m)());assert.ok(arde('fuego')&&arde('hielo'));
});
test('estados: el fuego quema de a poco, y juntarlo con veneno estalla',()=>conAzar(0.2,()=>{
  const {r,a}=sala();a.weapon={k:arde('fuego'),fam:'espada',q:0};const m=bicho(r,'grande',222,300,{hp:500,max:500}),v=bicho(r,'grande',240,300,{hp:500,max:500});
  let o=handle(r,'c1',{t:'hit',a:0},1000);assert.ok(m.quema);assert.ok(o.some(x=>x.msg.t==='est'));const h=m.hp;handle(r,'c1',{t:'tic'},1500);assert.ok(m.hp<h,'muerde');for(let t=2000;t<5000;t+=100)handle(r,'c1',{t:'tic'},t);assert.ok(!m.quema,'se apaga');
  m.vene={n:4,sig:9e9,d:1,por:a.id,w:a.weapon};m.x=222;v.x=236;const hv=v.hp;m.falla={};o=handle(r,'c1',{t:'hit',a:0},6000);assert.ok(o.some(x=>x.msg.t==='est'&&x.msg.fx?.[0]==='estalla'));assert.ok(v.hp<hv);assert.ok(!m.vene&&!m.quema);
}));
test('estados: el hielo congela, un golpe fuerte lo hace pedazos y los trozos cortan al de al lado',()=>conAzar(0.2,()=>{
  const {r,a}=sala();a.weapon={k:arde('hielo'),fam:'espada',q:0};const m=bicho(r,'grande',222,300,{hp:500,max:500}),v=bicho(r,'grande',250,300,{hp:500,max:500});
  handle(r,'c1',{t:'mh',h:[[m.id,1,0,0,0,0]]},1000);assert.ok(m.hielo>1000&&m.aturde>=m.hielo);v.x=235;v.y=318;const h=m.hp,hv=v.hp,base=PEL.danoPelea(a.weapon);
  const o=handle(r,'c1',{t:'mh',h:[[m.id,2,0,0,0,2]]},1300);assert.ok(o.some(x=>x.msg.fx?.[0]==='anicos'));assert.ok(h-m.hp>base*2*1.9);assert.ok(v.hp<hv);assert.equal(m.hielo,0);
  handle(r,'c1',{t:'mh',h:[[m.id,1,0,0,0,0]]},1700);assert.equal(m.hielo,0,'no se vuelve a congelar al tiro');
}));
test('estados: el envenenado que cae se lo pega al vecino, y las gotas no cuentan como golpes',()=>conAzar(0.99,()=>{
  const {r,a}=sala(['espada_hierro']),m=bicho(r,'grande',222,300,{hp:1,max:50}),v=bicho(r,'grande',245,300,{hp:500,max:500});m.vene={n:2,sig:1100,d:2,por:a.id,w:a.weapon};
  handle(r,'c1',{t:'tic'},1150);assert.ok(!r.sombras.has(m.id));assert.ok(v.vene);assert.equal(v.inv||0,0);
}));
test('pelea: una pelea larga no manda al monstruo a su casa a curarse',()=>sinAzar(()=>{
  const {r,a}=sala(),m=bicho(r,'grande',216,300,{hp:200,max:200});let min=200;for(let t=1000;t<16000;t+=440){m.x=216;m.y=300;Object.assign(a,{x:200,y:300,hp:5,prot:0});handle(r,'c1',{t:'hit',a:0},t);handle(r,'c1',{t:'tic'},t+200);assert.ok(m.hp<=min);min=m.hp;}
}));
