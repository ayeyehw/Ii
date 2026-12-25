import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {PlazaRoom} from '../lib/plaza-room.mjs';
import {Visitas,enChile,semanaHasta,SILENCIO,GUARDA} from '../lib/plaza-visitas.mjs';
import {conNombres} from '../lib/visitas-nombres.mjs';
import {hm,ordenar,linea,dibujarLista,lapiz} from '../public/jornada/visitas-dibujo.mjs';

const M=60000,H=60*M;
const fakeSql=()=>{const db=new DatabaseSync(':memory:');return {db,exec:(q,...b)=>{const s=db.prepare(q),l=/^\s*select/i.test(q)?s.all(...b):(s.run(...b),[]);return {toArray:()=>l,one:()=>l[0]};}};};
const T0=Date.parse('2026-12-26T15:00:00Z'); // sábado 26, 12:00 en Chile
const ver=(v,now,owner='ana',f={},d=null)=>v.informe(now,new Map([[owner,f]]),new Map(d?[[owner,d]]:[])).gente[0];
// alguien jugando de t0 a t1, con un mensaje cada 30 s
const juega=(v,c,t0,t1,abajo=false)=>{for(let t=t0;t<=t1;t+=30000)v.toca(c,'move',abajo,t);};

test('visitas: suma la plaza y el calabozo por separado',()=>{
 const v=new Visitas(fakeSql());v.entra('c1','ana',T0,{nuevo:true});juega(v,'c1',T0,T0+20*M);
 v.toca('c1','abajo',true,T0+20*M);juega(v,'c1',T0+20*M,T0+50*M,true);v.toca('c1','abajo',false,T0+50*M);v.cierra('c1',T0+51*M);
 const d=ver(v,T0+52*M);assert.deepEqual(d.siempre,[21*M,30*M]);assert.deepEqual(d.b[6],[21*M,30*M]);assert.equal(d.entradas,1);assert.equal(d.donde,'Hoy, 12:51');
});
test('visitas: el teléfono olvidado no suma horas, ni con los latidos que manda solo',()=>{
 const v=new Visitas(fakeSql());v.entra('c1','ana',T0);v.toca('c1','move',false,T0+M);
 for(let t=T0+M;t<T0+3*H;t+=5000)v.toca('c1','tic',false,t);
 v.cierra('c1',T0+3*H);assert.equal(ver(v,T0+3*H).siempre[0],M+SILENCIO.plaza);
 v.entra('c2','ana',T0+4*H,{abajo:true});v.cierra('c2',T0+9*H);assert.equal(ver(v,T0+9*H).siempre[1],SILENCIO.cal);
});
test('visitas: una reconexión no es otra entrada; volver al rato sí',()=>{
 const v=new Visitas(fakeSql());v.entra('a','ana',T0);v.cierra('a',T0+M);v.entra('b','ana',T0+2*M);v.cierra('b',T0+3*M);assert.equal(ver(v,T0+4*M).entradas,1);
 v.entra('c','ana',T0+H);assert.equal(ver(v,T0+H).entradas,2);
});
test('visitas: si la sala se duerme no se pierde ni se repite lo pendiente',()=>{
 const sql=fakeSql(),v=new Visitas(sql);v.entra('c1','ana',T0);v.toca('c1','move',false,T0+15000);const adj=structuredClone(v.adjunto('c1'));
 const w=new Visitas(sql);w.retomar('c1','ana',adj);w.toca('c1','move',false,T0+M);w.cierra('c1',T0+M);assert.equal(ver(w,T0+M).siempre[0],M);
 const x=new Visitas(sql);x.entra('c2','ana',T0+H);x.toca('c2','move',false,T0+H+GUARDA);assert.equal(x.adjunto('c2').plaza,0,'lo escrito ya no viaja en el adjunto');
});
test('visitas: los días son los de Chile, no los del servidor',()=>{
 assert.deepEqual(enChile(Date.parse('2026-12-27T02:30:00Z')),{dia:'2026-12-26',h:23,hora:'23:30'});
 assert.deepEqual(semanaHasta('2027-01-02'),['2026-12-27','2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02']);
});
test('visitas: el piso más hondo no baja, y la Grieta y la Guarida van aparte',()=>{
 const v=new Visitas(fakeSql());v.entra('c','ana',T0,{nuevo:true});
 assert.equal(ver(v,T0).hasta,'Nunca ha bajado');
 v.partida('ana',{t:'calabozo',piso:1},T0);v.partida('ana',{t:'calabozoPiso',piso:7},T0);v.partida('ana',{t:'calabozo',piso:5},T0,true);
 let d=ver(v,T0);assert.equal(d.piso,7);assert.equal(d.bajadas,1,'retomar no es otra bajada');
 v.partida('ana',{t:'calabozo',piso:17},T0);v.partida('ana',{t:'calabozoPiso',piso:19},T0);d=ver(v,T0);assert.equal(d.piso,7);assert.equal(d.hasta,'Hasta el piso 7');
 v.partida('beto',{t:'calabozo',piso:21},T0);assert.equal(ver(v,T0,'beto').hasta,'Guarida, piso 1');
});
test('visitas: de quien jugó antes del libro se dice solo lo que se sabe',()=>{
 const v=new Visitas(fakeSql());let d=ver(v,T0,'ana',{day:'2026-12-19',xp:0});
 assert.equal(d.donde,'El 19 dic');assert.equal(d.frase,'Venía antes de que existiera este libro.');assert.equal(d.hasta,'Sin bajadas anotadas');assert.deepEqual(d.siempre,[0,0]);
 d=ver(v,T0,'ana',{day:'2026-12-19',xp:900,calDia:{d:'2026-12-19',n:1},jef:{cripta:[1,0],fortaleza:[2,0]}});
 assert.equal(d.piso,12);assert.equal(d.jefes,2);assert.equal(d.vencio,'Venció a Huesardo y Torreón.');assert.ok(d.nivel>1);
 d=ver(v,T0,'ana',{day:'2026-12-19',xp:900,calDia:{d:'2026-12-19',n:1},jef:{cripta:[0,0,1],catedral:[1,0,1],infierno:[2,0,1]}});assert.equal(d.vencio,'Venció a Don Largo, Kiki, Vitriel, Tizón y El Hambre.');
 v.entra('c','ana',T0);v.toca('c','move',false,T0+M);assert.doesNotMatch(ver(v,T0+M,'ana',{},{}).frase,/Entró una vez|no conoce/);
});
test('visitas: las frases salen de lo que pasó',()=>{
 let v=new Visitas(fakeSql());v.entra('c','ana',T0,{nuevo:true});for(const p of [3,9,9,9,9])v.muere('ana',p);
 assert.equal(ver(v,T0).frase,'Cuatro muertes seguidas en el piso 9.');assert.equal(ver(v,T0,'ana',{},{abajo:true}).frase,'Cuatro muertes seguidas en el piso 9. Ahí sigue.');
 v=new Visitas(fakeSql());v.entra('c','ana',T0,{nuevo:true});juega(v,'c',T0,T0+4*M);v.cierra('c',T0+4*M);assert.equal(ver(v,T0+H).frase,'Entró una vez. Cuatro minutos.');
 v=new Visitas(fakeSql());for(let i=0;i<7;i++){const t=T0+i*24*H;v.entra('c'+i,'ana',t,{nuevo:!i});juega(v,'c'+i,t,t+5*M);v.cierra('c'+i,t+5*M);}
 assert.equal(ver(v,T0+6*24*H+H).frase,'Siete días seguidos arriba. Al calabozo no baja.');
 v=new Visitas(fakeSql());for(let i=0;i<8;i+=2){const t=T0+i*24*H+11.5*H;v.entra('c'+i,'ana',t);juega(v,'c'+i,t,t+5*M);v.cierra('c'+i,t+5*M);}
 assert.equal(ver(v,T0+6*24*H+13*H).frase,'Entra siempre después de las once de la noche.');
});

// ---------- en la sala de verdad ----------
class FakeWS{constructor(){this.sent=[];this.closed=null;this.att=null;}send(s){this.sent.push(JSON.parse(s));}close(c){this.closed=c;}serializeAttachment(a){this.att=structuredClone(a);}deserializeAttachment(){return this.att;}last(t){return this.sent.filter(m=>m.t===t).at(-1);}}
const ctxDe=(store=new Map(),sql=fakeSql())=>{const socks=[];return {store,sql,acceptWebSocket(w){socks.push(w);},getWebSockets(){return socks.filter(s=>s.closed===null);},storage:{sql,get:async k=>store.get(k),put:async(k,x)=>{store.set(k,structuredClone(x));},list:async({prefix})=>new Map([...store].filter(([k])=>k.startsWith(prefix)))}};};
const entra=async(room,owner)=>{const ws=new FakeWS();await room.accept(ws,{owner,name:owner,look:null,admin:false});return ws;};
const libro=async(room)=>(await room.fetch(new Request('https://plaza/visitas'))).json();
test('sala: entrar, bajar al calabozo, morir y salir quedan en el libro',async(t)=>{
 t.mock.timers.enable({apis:['Date'],now:T0});
 const ctx=ctxDe();ctx.store.set('pl:beto',{day:'2026-12-20',coins:5});const room=new PlazaRoom(ctx,{}),a=await entra(room,'ana'),dice=(m)=>room.webSocketMessage(a,JSON.stringify(m));
 await dice({t:'abajo',on:1});t.mock.timers.tick(2000);await dice({t:'calabozo',nuevo:1});const run=a.last('calabozo');assert.ok(run?.id);
 let g=(await libro(room)).gente.find(x=>x.owner==='ana');assert.equal(g.dentro,'cal');assert.equal(g.donde,'En el calabozo');assert.equal(g.bajadas,1);assert.equal(g.piso,1);
 t.mock.timers.tick(5*M);await dice({t:'calabozoFin',id:run.id,tu:{t:'pelea',n:0,x:100,y:100}});await dice({t:'abajo',on:0});
 assert.deepEqual(room.visitas.persona('ana').muertes,[1]);await room.webSocketClose(a);
 const l=await libro(room);g=l.gente.find(x=>x.owner==='ana');assert.equal(g.dentro,'');assert.equal(Math.round(g.siempre[1]/M),5);assert.equal(g.entradas,1);
 assert.equal(l.gente.find(x=>x.owner==='beto').donde,'El 20 dic');
 await room.fetch(new Request('https://plaza/visitas',{method:'DELETE',headers:{'X-Plaza-Owner':'ana'}}));assert.equal(ctx.sql.db.prepare('SELECT count(*) n FROM visitas_dia').get().n,0);
});
test('sala: abrir la plaza en otro lado no duplica el tiempo, y sin sql todo sigue andando',async(t)=>{
 t.mock.timers.enable({apis:['Date'],now:T0});
 const room=new PlazaRoom(ctxDe(),{});await entra(room,'ana');t.mock.timers.tick(M);await entra(room,'ana');assert.equal(room.visitas.abiertas.size,1);t.mock.timers.tick(M);
 const g=(await libro(room)).gente[0];assert.equal(g.siempre[0],2*M);assert.equal(g.entradas,1);
 const sin=new PlazaRoom({acceptWebSocket(){},getWebSockets:()=>[],storage:null},{}),w=await entra(sin,'ana');await sin.webSocketMessage(w,JSON.stringify({t:'say',text:'hola'}));assert.equal((await libro(sin)).gente.length,1);
});

// ---------- quién lo puede ver ----------
test('nombres: el identificador no sale del servidor, los repetidos llevan inicial y quien borró su cuenta no aparece',()=>{
 const r=conNombres({gente:[{owner:'o1',piso:3},{owner:'o2',piso:0},{owner:'borrada',piso:9}]},[{journal_owner:'o1',name:'Ana Soto'},{journal_owner:'o2',name:'Ana Ruiz'},{journal_owner:'o3',name:'Beto Paz'}]);
 assert.deepEqual(r.gente.map(g=>g.n),['Ana S.','Ana R.']);assert.deepEqual(r.nunca,['Beto']);assert.doesNotMatch(JSON.stringify(r),/o1|o2|o3|borrada|Soto/);
});
test('la ruta compara la sesión con ADMIN_OWNER_ID antes de pedir nada, y la página no trae datos ni claves',()=>{
 const s=readFileSync('app/api/admin/visitas/route.ts','utf8'),no=s.indexOf('403');assert.ok(s.indexOf('await authenticated(request)')>0&&no>0&&no<s.indexOf("fetch('https://plaza/visitas')")&&no<s.indexOf('SELECT'));
 assert.match(s,/!env\.ADMIN_OWNER_ID\|\|owner!==env\.ADMIN_OWNER_ID/);
 assert.match(readFileSync('worker/index.ts','utf8'),/pathname === "\/api\/plaza\/ws"\) return plazaSocket/);
 for(const f of ['visitas.html','visitas.js'])assert.doesNotMatch(readFileSync('public/jornada/'+f,'utf8'),/clave=|password|token/i);
});

// ---------- el dibujo ----------
test('lista: ordena por rato, lee los días y no se sale con nombres largos',()=>{
 assert.equal(hm(0),'0 min');assert.equal(hm(60*M),'1 h');assert.equal(hm(65*M),'1 h 05');
 const b=(n)=>Array.from({length:7},(_,i)=>i===6?[n*M,0]:[0,0]),G=[['Uno',5],['Dos',50],['Nombre larguísimo',9]].map(([n,m],id)=>({id,n,b:b(m),siempre:[m*M,0],c:3,donde:'Hoy, 1:00',nivel:50,jefes:4,vencio:'',piso:16,hasta:'Hasta el piso 16',frase:'x'.repeat(200),entradas:1,bajadas:0,ult:1,dentro:''}));
 assert.deepEqual(ordenar(G,'hoy').map(d=>d.n),['Dos','Nombre larguísimo','Uno']);assert.equal(linea(G[0],semanaHasta('2026-12-26'),6),'Sábado: plaza 5 min, calabozo 0 min');
 let der=0;const g={measureText:(s)=>({width:s.length*5.5}),fillRect(x,y,w){der=Math.max(der,x+w);},fillText(s,x){der=Math.max(der,x+s.length*5.5);},drawImage(){},save(){},restore(){},beginPath(){},rect(){},clip(){}};
 const r=dibujarLista(lapiz(g,{},{}),{gente:G,dias:semanaHasta('2026-12-26'),desde:'2026-12-26',nunca:['Ana','Beto']},{w:260});
 assert.ok(der<=262,'cabe en 260: '+der);assert.equal(r.zonas.filter(z=>z.dia).length,21);
});
