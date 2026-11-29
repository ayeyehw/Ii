// Formatos de correo de Breik y GeoVictoria (ejemplos sintéticos con la misma estructura que los reales).
// Si Breik o GeoVictoria cambian su formato, estas pruebas deben actualizarse junto con los lectores.
import test from 'node:test';import assert from 'node:assert/strict';
import {parseBreik,inferWeek,mergeShifts} from '../lib/domain/core.mjs';
import {parseGeo,mergeMarks} from '../lib/domain/geo-core.mjs';
import {attendanceAlerts} from '../lib/domain/monthly.mjs';
import {validateState} from '../lib/journal.mjs';

const BREIK=`Hola Ana, estos son tus Turnos (30 de noviembre al 6 de diciembre)
Día Horario Código Sucursal
Lun 30 11:00 - 20:00 c=30 127 CLY - Vitacura Home
Mar 1 Día libre - CLY - Vitacura
Mié 2 13:00 - 22:00 c=45 106 CLY - Vitacura
Jue 3 11:00 – 20:00 c=30 127 CLY - Vitacura
Vie 4 22:00 - 06:00 c=30 131 CLY - Vitacura
Sáb 5 Día libre - CLY - Vitacura
Dom 6 11:00 - 20:00 c=30 127 CLY - Vitacura`;

test('Breik: lee los 7 días, días libres, colación y turnos nocturnos',()=>{
 const s=parseBreik(BREIK,'2026-11-30');
 assert.equal(s.length,7);
 assert.deepEqual(s.map(x=>x.off),[false,true,false,false,false,true,false]);
 assert.equal(s[0].start,'11:00');assert.equal(s[0].end,'20:00');assert.equal(s[0].break,30);assert.equal(s[0].code,'127');assert.equal(s[0].branch,'CLY - Vitacura');
 assert.equal(s[2].break,45);assert.equal(s[4].start,'22:00');assert.equal(s[4].end,'06:00');
 assert.equal(s[1].date,'2026-12-01');
});
test('Breik: deduce el lunes de la semana desde el asunto, también cruzando de mes',()=>{
 assert.equal(inferWeek(BREIK,Date.parse('2026-11-27T15:00:00Z')),'2026-11-30');
 assert.equal(inferWeek('Turnos (29 de diciembre al 4 de enero)',Date.parse('2026-12-24T12:00:00Z')),null,'29 dic 2026 es martes: no es lunes');
});
test('Breik: rechaza un lunes equivocado',()=>{assert.throws(()=>parseBreik(BREIK,'2026-11-23'));});
test('Breik: un horario nuevo conserva marcas manuales y notas del día',()=>{
 const old=[{...parseBreik(BREIK,'2026-11-30')[0],note:'traer uniforme',actualIn:'2026-11-30T10:58',actualOut:'2026-11-30T20:05'}];
 const merged=mergeShifts(old,parseBreik(BREIK.replace('Lun 30 11:00 - 20:00','Lun 30 12:00 - 21:00'),'2026-11-30'));
 const mon=merged.find(x=>x.date==='2026-11-30');assert.equal(mon.start,'12:00');assert.equal(mon.note,'traer uniforme');assert.equal(mon.actualIn,'2026-11-30T10:58');
});

const GEO=(tipo,fecha,hora)=>`GeoVictoria Notificación por Marca\nEstimado(a): Ana Pérez\nRUT: 11.111.111-1\nTipo de Registro: ${tipo}\nFecha: ${fecha}\nHora: ${hora}\nDispositivo: App`;
test('GeoVictoria: lee entrada y salida con fecha y hora',()=>{
 assert.deepEqual(parseGeo(GEO('Ingreso','30/11/2026','10:57:12'),'m1'),{id:'m1',date:'2026-11-30',time:'10:57:12',type:'in'});
 assert.equal(parseGeo(GEO('Salida','30/11/2026','20:41:03'),'m2').type,'out');
});
test('GeoVictoria: un correo con otro formato se rechaza (para detectar cambios)',()=>{assert.throws(()=>parseGeo('Registro de asistencia: entrada 30-11-2026 10:57','x'));});
test('GeoVictoria: no duplica la misma marca',()=>{
 const a=parseGeo(GEO('Ingreso','30/11/2026','10:57:12'),'m1');assert.equal(mergeMarks(mergeMarks([],[a]),[a]).length,1);
});

test('Alertas: una salida tardía sugiere horas extra con sus minutos',()=>{
 const [mon]=parseBreik(BREIK,'2026-11-30');
 const marks=[{id:'a',date:'2026-11-30',time:'10:58:00',type:'in'},{id:'b',date:'2026-11-30',time:'20:51:00',type:'out'}];
 const over=attendanceAlerts({shifts:[mon],marks},new Date('2026-12-02T12:00:00Z')).find(x=>x.kind==='over');
 assert.ok(over);assert.equal(over.minutes,51);
});
test('Estado: el valor de la hora extra se guarda y se valida',()=>{
 const base={shifts:[],overtime:[],marks:[],googleClientId:''};
 assert.equal(validateState({...base}).settings.overtimeRate,5000,'por defecto 5.000');
 assert.equal(validateState({...base,settings:{overtimeRate:6500}}).settings.overtimeRate,6500);
 assert.throws(()=>validateState({...base,settings:{overtimeRate:-1}}));
});
