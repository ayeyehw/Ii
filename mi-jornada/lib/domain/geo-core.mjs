import {isoDate,asDate,addDays,minutes} from './core.mjs';
export function validateMarks(records){
 if(!Array.isArray(records)||records.length>10000)throw Error('Lista de marcas inválida.');
 const ids=new Set();for(const m of records){if(!m||typeof m.id!=='string'||m.id.length>100||ids.has(m.id)||!/^\d{4}-\d{2}-\d{2}$/.test(m.date)||isoDate(asDate(m.date))!==m.date||!/^\d{2}:\d{2}:\d{2}$/.test(m.time)||Number(m.time.slice(0,2))>23||Number(m.time.slice(3,5))>59||Number(m.time.slice(6))>59||!['in','out'].includes(m.type))throw Error('Hay una marca inválida.');ids.add(m.id);}return records;
}
export function parseGeo(text,id){
 const s=text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');
 const type=s.match(/Tipo\s+de\s+Registro\s*:\s*(Ingreso|Salida)\b/i),date=s.match(/\bFecha\s*:\s*(\d{2})\/(\d{2})\/(\d{4})/i),time=s.match(/\bHora\s*:\s*(\d{2}:\d{2}:\d{2})/i);
 if(!type||!date||!time)throw Error('No pude interpretar el comprobante de GeoVictoria.');
 const mark={id,date:`${date[3]}-${date[2]}-${date[1]}`,time:time[1],type:type[1].toLowerCase()==='ingreso'?'in':'out'};
 validateMarks([mark]);return mark;
}
export function mergeMarks(existing,incoming){validateMarks(incoming);const map=new Map(existing.map(m=>[m.id,m]));incoming.forEach(m=>map.set(m.id,m));return [...map.values()].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));}
export function marksForShift(records,shift){
 const overnight=!shift.off&&minutes(shift.end)<=minutes(shift.start);
 const start=new Date(shift.date+'T'+shift.start),end=new Date(addDays(shift.date,1)+'T'+shift.end);
 return records.filter(m=>{if(!overnight)return m.date===shift.date;const stamp=new Date(m.date+'T'+m.time);return stamp>=new Date(start.getTime()-6*3600000)&&stamp<=new Date(end.getTime()+6*3600000);}).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
}
export function suggestAttendance(marks){
 if(marks.length<2||marks.length%2)return null;
 let gaps=0;for(let i=0;i<marks.length;i++){if(marks[i].type!==(i%2?'out':'in'))return null;if(i>0&&marks[i].date+marks[i].time<=marks[i-1].date+marks[i-1].time)return null;if(i>0&&i%2===0)gaps+=(new Date(marks[i].date+'T'+marks[i].time)-new Date(marks[i-1].date+'T'+marks[i-1].time))/60000;}
 const first=marks[0],last=marks.at(-1);return {actualIn:first.date+'T'+first.time.slice(0,5),actualOut:last.date+'T'+last.time.slice(0,5),actualBreak:Math.round(gaps)};
}
