import test from 'node:test';import assert from 'node:assert/strict';
import {WORLD,EMOTES,LOOK_OPTIONS,validLook,firstName,cleanText,createRoom,join,leave,handle,kick,isBanned} from '../lib/plaza-core.mjs';
const who=(owner,admin=false)=>({owner,name:owner+' Apellido',look:null,admin});

test('entrar: hello al que entra y join a los demás; misma persona reemplaza su conexión',()=>{
 const r=createRoom();
 const a=join(r,'c1',who('ana'),0);
 assert.equal(a.out[0].to,'self');assert.equal(a.out[0].msg.t,'hello');assert.equal(a.out[0].msg.players.length,1);
 const b=join(r,'c2',who('beto'),0);
 assert.ok(b.out.some(o=>o.to==='others'&&o.msg.t==='join'&&o.msg.p.name==='beto'));
 const p=b.out.find(o=>o.to==='self').msg.players;assert.equal(p.length,2);
 assert.ok(p.every(x=>!('owner' in x)),'no expone owner');
 const a2=join(r,'c3',who('ana'),0);
 assert.equal(a2.replaced,'c1');assert.equal(a2.out.find(o=>o.to==='self').msg.players.length,2);
});
test('moverse: se ajusta a la zona y se ignora NaN',()=>{
 const r=createRoom();join(r,'c1',who('ana'),0);
 const out=handle(r,'c1',{t:'move',x:-50,y:10},1000);
 assert.deepEqual({x:out[0].msg.x,y:out[0].msg.y},{x:WORLD.minX,y:WORLD.minY});
 assert.equal(handle(r,'c1',{t:'move',x:NaN,y:200},2000).length,0);
});
test('ráfagas: máx. 10 movimientos por segundo y 1 mensaje cada 1,5 s',()=>{
 const r=createRoom();join(r,'c1',who('ana'),0);
 let n=0;for(let i=0;i<20;i++)n+=handle(r,'c1',{t:'move',x:100+i,y:200},5000+i).length;
 assert.equal(n,10);
 assert.equal(handle(r,'c1',{t:'say',text:'hola'},10000).length,1);
 assert.equal(handle(r,'c1',{t:'say',text:'hola'},10500).length,0);
 assert.equal(handle(r,'c1',{t:'say',text:'hola'},11600).length,1);
});
test('texto: limpio, máx. 80 code points; vacío se ignora',()=>{
 assert.equal(cleanText('<b>hola</b>\n\n  chao'),'<b>hola</b> chao');
 assert.equal([...cleanText('😀'.repeat(100))].length,80);
 assert.equal(cleanText('\u0000  \n'),'');
 const r=createRoom();join(r,'c1',who('ana'),0);
 assert.equal(handle(r,'c1',{t:'say',text:'   '},5000).length,0);
});
test('gestos válidos solamente',()=>{
 const r=createRoom();join(r,'c1',who('ana'),0);
 assert.equal(handle(r,'c1',{t:'emote',e:'wave'},1).length,1);
 assert.equal(handle(r,'c1',{t:'emote',e:'explotar'},2).length,0);
 assert.deepEqual(EMOTES,['wave','dance','laugh']);
});
test('expulsar: solo admin; bloqueo de 10 minutos',()=>{
 const r=createRoom();join(r,'c1',who('ana'),0);join(r,'c2',who('jefe',true),0);
 const id=[...r.players.values()].find(p=>p.owner==='ana').id;
 assert.equal(kick(r,'c1',id,0).target,null);
 const k=kick(r,'c2',id,1000);assert.equal(k.target,'c1');
 assert.equal(isBanned(r,'ana',1000+599999),true);assert.equal(isBanned(r,'ana',1000+600001),false);
});
test('salir avisa a todos',()=>{
 const r=createRoom();join(r,'c1',who('ana'),0);const id=r.players.get('c1').id;
 assert.deepEqual(leave(r,'c1'),[{to:'all',msg:{t:'leave',id}}]);assert.equal(r.players.size,0);
 assert.deepEqual(leave(r,'c1'),[]);
});
test('nombres y aspecto',()=>{
 assert.equal(firstName('María José Pérez'),'María');assert.equal(firstName(''),'Compañero');
 assert.equal(firstName('Maximilianoalexander'),'Maximilianoale');
 const d=validLook(null);assert.equal(d.hair,LOOK_OPTIONS.hair[0]);assert.equal(d.hat,'ninguno');
 const v=validLook({hair:'#fff',hat:'corona',shirt:LOOK_OPTIONS.shirt[2]});
 assert.equal(v.hair,LOOK_OPTIONS.hair[0]);assert.equal(v.hat,'ninguno');assert.equal(v.shirt,LOOK_OPTIONS.shirt[2]);
});
