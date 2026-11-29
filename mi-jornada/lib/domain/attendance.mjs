import {actual,planned,addDays,minutes} from './core.mjs';
import {marksForShift} from './geo-core.mjs';
export function chileClock(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santiago',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(now);
 const v=Object.fromEntries(parts.map(p=>[p.type,p.value]));return `${v.year}-${v.month}-${v.day}T${v.hour}:${v.minute}:${v.second}`;
}
export function analyzeAttendance(shift,allMarks,now=new Date()){
 const raw=marksForShift(allMarks,shift),keys=new Set(),duplicates=[],events=[];
 for(const mark of raw){const key=mark.date+'|'+mark.time+'|'+mark.type;if(keys.has(key))duplicates.push(mark);else{keys.add(key);events.push(mark);}}
 const warnings=[];if(duplicates.length)warnings.push(`${duplicates.length} comprobante${duplicates.length===1?'':'s'} duplicado${duplicates.length===1?'':'s'}`);
 let valid=true,pairs=0,workedMinutes=0,gapMinutes=0;
 for(let i=0;i<events.length;i++){
  const m=events[i],expected=i%2?'out':'in';if(m.type!==expected){valid=false;warnings.push(m.type==='in'?'Ingresos consecutivos o falta una salida':'Falta un ingreso o hay salidas consecutivas');break;}
  if(i%2){const a=events[i-1],elapsed=(new Date(m.date+'T'+m.time)-new Date(a.date+'T'+a.time))/60000;if(elapsed<=0){valid=false;warnings.push('Revisa el orden de las marcas');break;}workedMinutes+=elapsed;pairs++;}
  else if(i>0){const previous=events[i-1];gapMinutes+=(new Date(m.date+'T'+m.time)-new Date(previous.date+'T'+previous.time))/60000;}
 }
 const closed=events.length>=2&&events.length%2===0&&valid;
 if(events.length&&valid&&!closed)warnings.push('Falta la marca de salida');
 const first=events.find(m=>m.type==='in'),last=closed?events.at(-1):null;
 const endDate=!shift.off&&minutes(shift.end)<=minutes(shift.start)?addDays(shift.date,1):shift.date;
 const plannedIn=shift.date+'T'+shift.start+':00',plannedOut=endDate+'T'+shift.end+':00';
 const delta=(event,target)=>event?Math.round((new Date(event.date+'T'+event.time)-new Date(target))/60000):null;
 const entryDelta=delta(first,plannedIn),exitDelta=delta(last,plannedOut);
 const autoMinutes=closed?Math.max(0,Math.round(workedMinutes)-(pairs===1?shift.actualBreak:0)):null;
 const useManual=shift.attendanceMode==='manual'||(!shift.attendanceMode&&actual(shift)!==null);
 const netMinutes=shift.off?null:useManual?actual(shift):autoMinutes;
 const autoDone=closed&&(chileClock(now)>=plannedOut||(last.date+'T'+last.time)>=plannedOut);
 const done=!shift.off&&(shift.completion==='done'||(shift.completion!=='pending'&&(useManual?actual(shift)!==null:autoDone)));
 return {raw,events,duplicates,warnings:[...new Set(warnings)],closed,done,netMinutes,first,last,entryDelta,exitDelta,breakMinutes:pairs>1?Math.round(gapMinutes):shift.actualBreak,plannedMinutes:planned(shift),source:useManual?'manual':'geo'};
}
