import test from 'node:test';import assert from 'node:assert/strict';
import {applyAutoOvertime} from '../lib/domain/overtime-auto.mjs';
import {confirmedMinutes,detectedMinutes,pendingCount,answer,legalWeeklyHours,salaryFor,hourValues,moneyFor,payslipDiff,periodSummary,validateExcedente,validatePaySettings} from '../lib/domain/excedentes.mjs';
const ctx={today:'2026-12-10',nowClock:'2026-12-10T12:00:00',closedMonths:[]};
const shift=(date,start='11:00',end='20:00',off=false)=>({id:'s-'+date,date,start,end,break:30,branch:'X',code:'',off,actualIn:'',actualOut:'',actualBreak:30,note:'',completion:'auto',attendanceMode:'auto'});
const mark=(date,time,type)=>({id:date+time+type,date,time,type});
const day=(d,...ts)=>ts.map((t,i)=>mark(d,t,i%2?'out':'in'));
const base={shifts:[shift('2026-12-04'),shift('2026-12-05','11:00','20:00',true)],overtime:[],googleClientId:'',settings:{}};
const run=(marks,extra={})=>applyAutoOvertime({...base,marks,...extra},ctx);

test('día con turno: entrada antes, colación corta y salida tarde, cada una con desde y hasta',()=>{
 const r=run(day('2026-12-04','10:30:40','15:00:03','15:10:59','20:40:51'));
 const x=r.added[0];
 assert.deepEqual(x.parts.map(p=>[p.kind,p.minutes,p.from,p.to,p.ok]),[['entrada',29,'10:30','11:00',null],['colacion',19,'15:00','15:10',null],['salida',41,'20:00','20:40',null]]);
 assert.equal(x.minutes,89);assert.deepEqual(x.plan,{start:'11:00',end:'20:00',break:30});assert.equal(x.note,'');assert.deepEqual(x.less,[]);
});
test('descuentos: atraso, colación larga y salida antes; bajo el mínimo no cuenta',()=>{
 const x=run(day('2026-12-04','11:20:00','15:00:00','15:50:00','20:40:00')).added[0];
 assert.deepEqual(x.parts.map(p=>[p.kind,p.minutes]),[['salida',40]]);
 assert.deepEqual(x.less.map(p=>[p.kind,p.minutes,p.from,p.to,p.ok]),[['atraso',20,'11:00','11:20',null],['colacion_larga',20,'15:00','15:50',null]]);
 const y=run(day('2026-12-04','11:05:00','20:16:00')).added[0];
 assert.deepEqual(y.parts.map(p=>p.kind),['salida']);assert.deepEqual(y.less,[]);
 assert.equal(run(day('2026-12-04','10:50:00','20:10:00')).added.length,0,'todo bajo el mínimo');
 const z=run(day('2026-12-04','10:30:00','19:30:00')).added[0];
 assert.deepEqual(z.less.map(p=>[p.kind,p.minutes]),[['salida_antes',30]]);
});
test('día libre: una parte libre con la regla de colación de siempre',()=>{
 const x=run(day('2026-12-05','11:02:00','19:40:00')).added[0];
 assert.deepEqual(x.parts.map(p=>[p.kind,p.minutes,p.from,p.to]),[['libre',8*60+38-30,'11:02','19:40']]);assert.equal(x.plan,null);
});
test('volver a detectar conserva respuestas, marca was si cambió, y no toca la nota',()=>{
 const first=run(day('2026-12-04','10:30:00','20:40:00')).overtime;
 const answered=[answer(answer(first[0],'parts','entrada',true,'2026-12-05T09:12:00'),'parts','salida',false,'2026-12-05T09:13:00')];
 answered[0].note='me pidieron entrar antes';
 const same=run(day('2026-12-04','10:30:00','20:40:00'),{overtime:answered});
 assert.equal(same.changed,false);
 const moved=run(day('2026-12-04','10:30:00','20:55:00'),{overtime:answered}).overtime[0];
 assert.deepEqual(moved.parts.map(p=>[p.kind,p.ok,p.was]),[['entrada',true,undefined],['salida',null,40]]);
 assert.equal(moved.parts[0].at,'2026-12-05T09:12:00');assert.equal(moved.note,'me pidieron entrar antes');
 const again=answer(moved,'parts','salida',true,'2026-12-06T10:00:00');assert.equal(again.parts[1].was,undefined);
});
test('migración: nota automática se vacía, nota propia se conserva; aprobados y meses cerrados quedan',()=>{
 const old={id:'auto-2026-12-04',date:'2026-12-04',minutes:40,note:'Saliste 40 min después del horario (20:00 → 20:40) · detectado por tus marcas',status:'registered',paidDate:'',auto:true};
 const up=run(day('2026-12-04','11:00:00','20:40:00'),{overtime:[old]}).overtime[0];
 assert.equal(up.note,'');assert.equal(up.parts[0].kind,'salida');
 assert.equal(run(day('2026-12-04','11:00:00','20:40:00'),{overtime:[{...old,note:'mía'}]}).overtime[0].note,'mía');
 const ap={...old,status:'approved'};assert.deepEqual(run(day('2026-12-04','11:00:00','20:40:00'),{overtime:[ap]}).overtime,[ap]);
 const rj={...old,status:'rejected'};assert.deepEqual(run(day('2026-12-04','11:00:00','20:40:00'),{overtime:[rj]}).overtime,[rj]);
 assert.deepEqual(applyAutoOvertime({...base,marks:day('2026-12-04','11:00:00','20:40:00'),overtime:[old]},{...ctx,closedMonths:['2026-12']}).overtime,[old]);
});
test('cuentas: solo lo confirmado, menos descuentos confirmados, mínimo 0; antiguos y a mano',()=>{
 let x=run(day('2026-12-04','11:20:00','20:40:00')).added[0];
 assert.equal(detectedMinutes(x),20);assert.equal(confirmedMinutes(x),0);assert.equal(pendingCount(x),2);
 x=answer(x,'parts','salida',true,'t');assert.equal(confirmedMinutes(x),40);
 x=answer(x,'less','atraso',true,'t');assert.equal(confirmedMinutes(x),20);assert.equal(pendingCount(x),0);
 x=answer(x,'parts','salida',false,'t');assert.equal(confirmedMinutes(x),0);
 const legacy={id:'a',date:'2026-12-01',minutes:50,note:'',status:'registered',auto:true};
 assert.equal(confirmedMinutes(legacy),0);assert.equal(pendingCount(legacy),1);
 assert.equal(confirmedMinutes({...legacy,status:'paid'}),50);assert.equal(pendingCount({...legacy,status:'paid'}),0);
 const conv=answer(legacy,'parts','total',true,'t');assert.deepEqual(conv.parts.map(p=>[p.kind,p.minutes,p.ok]),[['total',50,true]]);assert.equal(confirmedMinutes(conv),50);
 assert.equal(confirmedMinutes({id:'m',date:'2026-12-01',minutes:33,note:''}),33);
});
test('dinero: la fórmula exacta de la liquidación de Alejandro',()=>{
 assert.deepEqual(hourValues(553553,42),{ordinary:3075,extra:4613});
 assert.equal(moneyFor(88,4613),6766);
 assert.deepEqual(payslipDiff({hundredths:148,amount:6827},88,4613),{confirmedHundredths:147,hoursDiff:1,amountDiff:61,money:6766});
 assert.equal(legalWeeklyHours('2024-04-25'),45);assert.equal(legalWeeklyHours('2024-04-26'),44);assert.equal(legalWeeklyHours('2026-04-26'),42);assert.equal(legalWeeklyHours('2028-04-25'),42);assert.equal(legalWeeklyHours('2028-04-26'),40);
 const st={salary:[{from:'2026-01',base:500000,hours:null},{from:'2026-12',base:553553,hours:null},{from:'2027-03',base:600000,hours:40}]};
 assert.deepEqual(salaryFor(st,'2026-11'),{base:500000,hours:42});assert.deepEqual(salaryFor(st,'2026-12'),{base:553553,hours:42});assert.deepEqual(salaryFor(st,'2027-05'),{base:600000,hours:40});
 assert.equal(salaryFor(st,'2025-12'),null);assert.equal(salaryFor({},'2026-12'),null);
});
test('resumen del periodo: confirmado, por revisar, valor y liquidación',()=>{
 let x=run(day('2026-12-04','10:30:00','20:58:00')).added[0];x=answer(x,'parts','salida',true,'t');
 const data={...base,marks:[],overtime:[x,{id:'m',date:'2026-11-25',minutes:30,note:''},{id:'n',date:'2026-12-22',minutes:60,note:''}],settings:{salary:[{from:'2026-01',base:553553,hours:null}],payslips:[{month:'2026-12',hundredths:148,amount:6827}]}};
 const s=periodSummary(data,'2026-12');
 assert.equal(s.confirmed,88);assert.equal(s.pending,1);assert.equal(s.detected,118);assert.equal(s.extra,4613);assert.equal(s.money,6766);assert.equal(s.diff.amountDiff,61);
 assert.equal(s.days.length,2);
});
test('validación de partes y ajustes de pago',()=>{
 const ok={id:'auto-x',date:'2026-12-04',minutes:40,note:'',status:'rejected',paidDate:'',auto:true,plan:{start:'11:00',end:'20:00',break:30},parts:[{kind:'salida',minutes:40,from:'20:00',to:'20:40',ok:true,at:'2026-12-05T09:00:00',was:30}],less:[{kind:'atraso',minutes:20,from:'11:00',to:'11:20',ok:null,at:''}]};
 assert.doesNotThrow(()=>validateExcedente(ok));
 for(const bad of [{...ok,status:'raro'},{...ok,parts:[{...ok.parts[0],kind:'x'}]},{...ok,parts:[ok.parts[0],ok.parts[0]]},{...ok,parts:[{...ok.parts[0],minutes:0}]},{...ok,parts:[{...ok.parts[0],ok:'si'}]},{...ok,less:[{...ok.less[0],from:'1100'}]},{...ok,plan:{start:'x',end:'20:00',break:30}}])assert.throws(()=>validateExcedente(bad));
 const pay=validatePaySettings({salary:[{from:'2026-12',base:553553,hours:null}],payslips:[{month:'2026-12',hundredths:148,amount:6827}]});
 assert.deepEqual(pay,{salary:[{from:'2026-12',base:553553,hours:null}],payslips:[{month:'2026-12',hundredths:148,amount:6827}]});
 assert.deepEqual(validatePaySettings({}),{salary:[],payslips:[]});
 for(const bad of [{salary:[{from:'2026-13',base:1,hours:null}]},{salary:[{from:'2026-12',base:-1,hours:null}]},{salary:[{from:'2026-12',base:1,hours:50}]},{payslips:[{month:'2026-12',hundredths:1,amount:1},{month:'2026-12',hundredths:1,amount:1}]}])assert.throws(()=>validatePaySettings(bad));
});
test('informe del periodo y respaldo PDF/Excel con marcas, respuestas, valor y liquidación',async()=>{
 const {monthlyReport}=await import('../lib/domain/monthly.mjs');const {printableReport,makeWorkbook}=await import('../public/jornada/report-export.mjs');
 const marks=day('2026-12-04','10:30:12','20:58:40');
 let x=run(marks).added[0];x=answer(x,'parts','salida',true,'2026-12-05T09:12:00');x=answer(x,'parts','entrada',false,'2026-12-05T09:13:00');x={...x,status:'rejected'};
 const data={...base,marks,overtime:[x],settings:{salary:[{from:'2026-01',base:553553,hours:null}],payslips:[{month:'2026-12',hundredths:148,amount:6827}]}};
 const r=monthlyReport(data,'2026-12',new Date('2026-12-10T12:00:00Z'));
 assert.equal(r.totals.extras,59);assert.equal(r.totals.rejected,59);assert.equal(r.excedentes.money,4536);
 assert.deepEqual(r.excedentes.days[0].marks,['10:30:12','20:58:40']);
 const html=printableReport(r);
 for(const t of ['Excedentes de horario','10:30:12','Salida tarde','Sí, lo hice · 2026-12-05 09:12','No corresponde','No aprobado','$4.613','553.553','1,48 h','$6.827'])assert.ok(html.includes(t),'falta '+t);
 assert.ok(makeWorkbook(r).length>1000);
});
test('un registro que ya existía nunca se borra solo, aunque la regla nueva no lo detecte',()=>{
 const old={id:'auto-2026-12-04',date:'2026-12-04',minutes:15,note:'Saliste 15 min después del horario (20:00 → 20:14) · detectado por tus marcas',status:'registered',paidDate:'',auto:true};
 const r=run(day('2026-12-04','11:00:00','20:05:00'),{overtime:[old]});
 assert.deepEqual(r.overtime,[old]);
});
test('los segundos cuentan como antes: salir 20:14:51 con mínimo 15 es salida tarde de 15 min',()=>{
 const x=run(day('2026-12-04','11:00:10','20:14:51')).added[0];
 assert.deepEqual(x.parts.map(p=>[p.kind,p.minutes,p.to]),[['salida',15,'20:14']]);
});
test('salida después de medianoche: día libre que termina al día siguiente',()=>{
 const marks=[mark('2026-12-05','13:05:00','in'),mark('2026-12-05','17:26:00','out'),mark('2026-12-05','17:54:00','in'),mark('2026-12-06','00:55:00','out')];
 const x=run(marks).added.find(r=>r.date==='2026-12-05');
 assert.deepEqual(x.parts.map(p=>[p.kind,p.minutes,p.from,p.to]),[['libre',261+421,'13:05','00:55']]);
 assert.equal(run(marks).added.filter(r=>r.date==='2026-12-06').length,0,'la salida no cuenta dos veces');
});
test('salida después de medianoche en un turno que terminaba a las 20:00',()=>{
 const x=run([mark('2026-12-04','12:49:00','in'),mark('2026-12-05','00:55:00','out')]).added[0];
 assert.deepEqual(x.parts.map(p=>[p.kind,p.minutes,p.to]),[['salida',295,'00:55']]);
 assert.deepEqual(x.less.map(p=>[p.kind,p.minutes]),[['atraso',109]]);
});
test('turno nocturno 17:00–02:00 con colación y salida 02:20 del día siguiente',()=>{
 const night={...base,shifts:[{...shift('2026-12-04','17:00','02:00')}]};
 const r=applyAutoOvertime({...night,marks:[mark('2026-12-04','02:01:00','out'),mark('2026-12-04','16:58:00','in'),mark('2026-12-04','18:30:00','out'),mark('2026-12-04','19:00:00','in'),mark('2026-12-05','02:20:00','out')]},{...ctx,nowClock:'2026-12-10T12:00:00'});
 assert.deepEqual(r.added[0].parts.map(p=>[p.kind,p.minutes]),[['salida',20]]);
});
