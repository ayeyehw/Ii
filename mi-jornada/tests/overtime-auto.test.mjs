import test from 'node:test';import assert from 'node:assert/strict';
import {applyAutoOvertime} from '../lib/domain/overtime-auto.mjs';
const ctx={today:'2026-12-10',nowClock:'2026-12-10T12:00:00',closedMonths:[]};
const shift=(date,start,end,off=false)=>({id:'s-'+date,date,start,end,break:30,branch:'X',code:'',off,actualIn:'',actualOut:'',actualBreak:30,note:'',completion:'auto',attendanceMode:'auto'});
const mark=(date,time,type)=>({id:date+time+type,date,time,type});
const base={shifts:[shift('2026-12-05','11:00','20:00',true),shift('2026-12-04','11:00','20:00'),shift('2026-12-03','11:00','20:00')],overtime:[],googleClientId:'',settings:{}};

test('día libre trabajado: todo es extra, menos 30 min si pasa de 6 h',()=>{
 const r=applyAutoOvertime({...base,marks:[mark('2026-12-05','11:02:00','in'),mark('2026-12-05','19:40:00','out')]},ctx);
 assert.equal(r.added.length,1);assert.equal(r.added[0].date,'2026-12-05');assert.equal(r.added[0].minutes,8*60+38-30);assert.equal(r.added[0].parts[0].kind,'libre');
});
test('salida tarde: cuenta desde el horario si supera el mínimo; poco tiempo no cuenta',()=>{
 const r=applyAutoOvertime({...base,marks:[mark('2026-12-04','10:58:00','in'),mark('2026-12-04','20:51:00','out'),mark('2026-12-03','10:59:00','in'),mark('2026-12-03','20:09:00','out')]},ctx);
 assert.deepEqual(r.added.map(x=>[x.date,x.minutes]),[['2026-12-04',51]]);
});
test('respeta registros manuales, descartados, aprobados y meses cerrados',()=>{
 const marks=[mark('2026-12-05','11:00:00','in'),mark('2026-12-05','15:00:00','out')];
 assert.equal(applyAutoOvertime({...base,marks,overtime:[{id:'m',date:'2026-12-05',minutes:60,note:'',status:'registered'}]},ctx).added.length,0,'manual');
 assert.equal(applyAutoOvertime({...base,marks,settings:{dismissedAuto:['2026-12-05']}},ctx).added.length,0,'descartado');
 assert.equal(applyAutoOvertime({...base,marks},{...ctx,closedMonths:['2026-12']}).added.length,0,'mes cerrado');
 const approved=[{id:'auto-2026-12-05',date:'2026-12-05',minutes:999,note:'x',status:'approved',auto:true}];
 assert.deepEqual(applyAutoOvertime({...base,marks,overtime:approved},ctx).overtime,approved,'aprobada no se toca');
});
test('marcas incompletas o detección apagada: no registra; corregir marcas actualiza',()=>{
 assert.equal(applyAutoOvertime({...base,marks:[mark('2026-12-05','11:00:00','in')]},ctx).added.length,0);
 assert.equal(applyAutoOvertime({...base,marks:[mark('2026-12-05','11:00:00','in'),mark('2026-12-05','15:00:00','out')],settings:{autoOvertime:false}},ctx).added.length,0);
 const first=applyAutoOvertime({...base,marks:[mark('2026-12-05','11:00:00','in'),mark('2026-12-05','15:00:00','out')]},ctx).overtime;
 const again=applyAutoOvertime({...base,overtime:first,marks:[mark('2026-12-05','11:00:00','in'),mark('2026-12-05','16:00:00','out')]},ctx);
 assert.equal(again.added.length,0);assert.equal(again.overtime[0].minutes,300);
 assert.equal(applyAutoOvertime({...base,overtime:again.overtime,marks:[mark('2026-12-05','11:00:00','in'),mark('2026-12-05','16:00:00','out')]},ctx).changed,false,'estable');
});
test('colación marcada (4 marcas): día libre no descuenta 30 min extra; colación larga queda como descuento',()=>{
 const off=applyAutoOvertime({...base,marks:[mark('2026-12-05','11:00:00','in'),mark('2026-12-05','15:00:00','out'),mark('2026-12-05','15:45:00','in'),mark('2026-12-05','20:00:00','out')]},ctx);
 assert.equal(off.added[0].minutes,4*60+4*60+15);
 // sale 20:40 pero tomó 60 min de colación → salida tarde 40 y descuento por colación larga 30, cada uno con tu sí o no
 const long=applyAutoOvertime({...base,marks:[mark('2026-12-04','11:00:00','in'),mark('2026-12-04','15:00:00','out'),mark('2026-12-04','16:00:00','in'),mark('2026-12-04','20:40:00','out')]},ctx);
 assert.deepEqual(long.added[0].parts.map(x=>[x.kind,x.minutes]),[['salida',40]]);assert.deepEqual(long.added[0].less.map(x=>[x.kind,x.minutes]),[['colacion_larga',30]]);
 // colación normal (30) y sale 20:40 → 40 min
 const ok=applyAutoOvertime({...base,marks:[mark('2026-12-04','11:00:00','in'),mark('2026-12-04','15:00:00','out'),mark('2026-12-04','15:30:00','in'),mark('2026-12-04','20:40:00','out')]},ctx);
 assert.deepEqual(ok.added.map(x=>[x.date,x.minutes]),[['2026-12-04',40]]);
});
test('periodo de pago con corte el 20',async()=>{
 const {periodOf,periodRange}=await import('../lib/domain/core.mjs');
 assert.equal(periodOf('2026-12-20'),'2026-12');assert.equal(periodOf('2026-12-21'),'2027-01');assert.equal(periodOf('2026-11-21'),'2026-12');assert.equal(periodOf('2026-01-05'),'2026-01');
 assert.deepEqual(periodRange('2026-12'),{start:'2026-11-21',end:'2026-12-20'});assert.deepEqual(periodRange('2027-01'),{start:'2026-12-21',end:'2027-01-20'});
 const {monthlyReport}=await import('../lib/domain/monthly.mjs');
 const r=monthlyReport({shifts:[shift('2026-11-21','11:00','20:00'),shift('2026-12-20','11:00','20:00'),shift('2026-12-21','11:00','20:00')],marks:[],overtime:[{id:'a',date:'2026-11-25',minutes:60},{id:'b',date:'2026-12-22',minutes:60}]},'2026-12');
 assert.deepEqual(r.rows.map(x=>x.date),['2026-11-21','2026-12-20']);assert.deepEqual(r.extras.map(x=>x.id),['a']);
});
