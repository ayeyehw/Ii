import {analyzeAttendance,chileClock} from './attendance.mjs';
import {planned,addDays,periodOf,periodRange} from './core.mjs';
export const overtimeStatuses={registered:'Registrada',approved:'Aprobada',paid:'Pagada'};
export function validMonth(month){return typeof month==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(month);}
export function monthlyReport(data,month,now=new Date()){
 if(!validMonth(month))throw Error('Selecciona un mes válido.');
 const shifts=(data.shifts||[]).filter(s=>periodOf(s.date)===month).sort((a,b)=>a.date.localeCompare(b.date));
 const rows=shifts.map(s=>{const a=analyzeAttendance(s,data.marks||[],now);return {id:s.id,date:s.date,off:s.off,start:s.start,end:s.end,branch:s.branch,scheduled:planned(s),actual:a.netMinutes,worked:a.done,entry:a.first?.time||s.actualIn?.slice(11)||'',exit:a.last?.time||s.actualOut?.slice(11)||'',entryDelta:a.entryDelta,exitDelta:a.exitDelta,duplicates:a.duplicates.length,warnings:a.warnings,note:s.note||''};});
 const extras=(data.overtime||[]).filter(s=>periodOf(s.date)===month).sort((a,b)=>a.date.localeCompare(b.date)).map(x=>({...x,status:x.status||'registered'}));
 const sum=(list,key)=>list.reduce((n,x)=>n+(x[key]??0),0);
 return {month,period:periodRange(month),createdAt:now.toISOString(),timeZone:'America/Santiago',rows,extras,totals:{scheduled:sum(rows,'scheduled'),actual:sum(rows,'actual'),worked:rows.filter(x=>x.worked).length,scheduledShifts:rows.filter(x=>!x.off).length,completeMarks:rows.filter(x=>!x.off&&x.actual!==null).length,extras:sum(extras,'minutes'),registered:sum(extras.filter(x=>x.status==='registered'),'minutes'),approved:sum(extras.filter(x=>x.status==='approved'),'minutes'),paid:sum(extras.filter(x=>x.status==='paid'),'minutes')}};
}
export function attendanceAlerts(data,now=new Date()){
 const clock=chileClock(now),alerts=[];
 for(const s of data.shifts||[]){if(s.off)continue;const a=analyzeAttendance(s,data.marks||[],now);const endDay=s.end<=s.start?addDays(s.date,1):s.date;
  const overdue=new Date(clock)-new Date(endDay+'T'+s.end+':00')>90*60000;
  if(overdue&&a.netMinutes===null)alerts.push({id:s.id+'-missing',date:s.date,kind:'missing',message:a.raw.length?'La jornada tiene marcas incompletas.':'No hay marcas de entrada y salida para este turno.'});
  if(a.duplicates.length)alerts.push({id:s.id+'-duplicate',date:s.date,kind:'duplicate',message:`${a.duplicates.length} comprobantes duplicados; no se cuentan dos veces.`});
  if(a.warnings.some(x=>x.includes('consecutiv')||x.includes('orden')))alerts.push({id:s.id+'-sequence',date:s.date,kind:'sequence',message:'Revisa la secuencia de ingresos y salidas.'});
  if(a.entryDelta>0)alerts.push({id:s.id+'-late',date:s.date,kind:'late',message:`Ingreso ${a.entryDelta} min después del horario.`});
  if(a.exitDelta>0)alerts.push({id:s.id+'-over',date:s.date,kind:'over',minutes:a.exitDelta,message:`Salida ${a.exitDelta} min después del horario. Revisa si corresponde registrar horas extra.`});
 }
 return alerts.sort((a,b)=>b.date.localeCompare(a.date));
}
