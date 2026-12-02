export function isoDate(d) { return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
export function asDate(s) { return new Date(s+'T12:00:00'); }
export function addDays(s,n) { const d=asDate(s); d.setDate(d.getDate()+n); return isoDate(d); }
export function monday(s) { const d=asDate(s); return addDays(s,-((d.getDay()+6)%7)); }
export function minutes(s) { if(!/^\d{2}:\d{2}$/.test(s)) throw Error('Horario inválido.'); const [h,m]=s.split(':').map(Number);if(h>23||m>59)throw Error('Horario inválido.');return h*60+m; }
export function planned(s) { if(s.off)return 0;let n=minutes(s.end)-minutes(s.start); if(n<=0)n+=1440;return Math.max(0,n-s.break); }
export function actual(s) { if(s.off||!s.actualIn||!s.actualOut)return null; const n=(new Date(s.actualOut)-new Date(s.actualIn))/60000;if(!Number.isFinite(n)||n<=0)return null;return Math.max(0,Math.round(n)-s.actualBreak); }
export function duration(n) { n=Math.round(n);return `${Math.floor(n/60)} h${n%60?' '+n%60+' min':''}`; }
export function validate(s) {
 if(!s||typeof s!=='object'||typeof s.id!=='string'||s.id.length>100||!/^\d{4}-\d{2}-\d{2}$/.test(s.date)||isoDate(asDate(s.date))!==s.date)throw Error('Fecha de turno inválida.');
 if(typeof s.off!=='boolean')throw Error('Tipo de turno inválido.');if(s.completion!==undefined&&!['auto','done','pending'].includes(s.completion))throw Error('Estado de turno inválido.');if(s.attendanceMode!==undefined&&!['auto','manual'].includes(s.attendanceMode))throw Error('Fuente de asistencia inválida.');
 for(const k of ['break','actualBreak'])if(!Number.isInteger(s[k])||s[k]<0||s[k]>240)throw Error('La colación debe estar entre 0 y 240 minutos.');
 for(const k of ['branch','code','note'])if(typeof s[k]!=='string'||s[k].length>(k==='note'?2000:120))throw Error('Datos de turno inválidos.');
 if(!s.off){ if(planned(s)<=0)throw Error('La colación debe ser menor que la duración del turno.');if(!s.branch.trim())throw Error('Escribe la sucursal.'); }
 for(const k of ['actualIn','actualOut'])if(typeof s[k]!=='string'||s[k]&&(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s[k])||!Number.isFinite(new Date(s[k]).getTime())))throw Error('Marca real inválida.');
 if(s.actualOut&&!s.actualIn)throw Error('Registra primero la entrada real.');
 if(s.actualIn&&s.actualOut&&(!actual(s)||actual(s)<=0))throw Error('La salida debe ser posterior a la entrada y la colación menor que el tiempo registrado.');
 return s;
}
export function example(){return Array.from({length:7},(_,i)=>({id:`example-${i}`,date:addDays('2026-10-26',i),start:i===2?'11:30':'11:00',end:'20:00',break:30,branch:'CLY - Vitacura',code:i===2?'106':'127',off:i===0||i===6,actualIn:'',actualOut:'',actualBreak:30,note:'',source:'Ejemplo del correo'}));}
export function parseBreik(text,anchor) {
 if(!/^\d{4}-\d{2}-\d{2}$/.test(anchor)||!Number.isFinite(asDate(anchor).getTime())||monday(anchor)!==anchor)throw Error('Selecciona el lunes correcto de la semana.');
 const normalized=text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
 const days=[...normalized.matchAll(/\b(Lu(?:n(?:es)?)?|Ma(?:r(?:tes)?)?|Mie(?:rcoles)?|Jue(?:ves)?|Vie(?:rnes)?|Sab(?:ado)?|Dom(?:ingo)?)\s+(\d{1,2})\b/gi)];
 if(!days.length)throw Error('No encontré la tabla de turnos. Copia también las filas de lunes a domingo.');
 const shifts=[]; const seen=new Set();
 for(let i=0;i<days.length;i++){
  const m=days[i], name=m[1].toLowerCase(), index=name.startsWith('lu')?0:name.startsWith('ma')?1:name.startsWith('mie')?2:name.startsWith('jue')?3:name.startsWith('vie')?4:name.startsWith('sab')?5:6;
  const date=addDays(anchor,index);if(asDate(date).getDate()!==Number(m[2]))throw Error('Los días del correo no coinciden con la semana elegida. Revisa el lunes y el año.');
  if(seen.has(date))throw Error('Hay días repetidos. Pega solo el correo de una semana.');seen.add(date);
  const row=normalized.slice(m.index+m[0].length,days[i+1]?.index??normalized.length);const off=/^\s*dia\s+libre/i.test(row);
  const time=row.match(/^\s*(\d{1,2}:\d{2})\s*[-–—]\s*(\d{1,2}:\d{2})\s*c\s*=\s*(\d+)/i);
  if(!off&&!time)throw Error(`No pude interpretar el horario del ${m[0]}. Debe incluir la colación c=30.`);
  const tail=row.slice(off?(row.match(/^\s*dia\s+libre/i)?.[0].length??0):time[0].length).trim();
  const details=tail.match(/^(\S+)\s+(.+?)(?:\s+Home\b|$)/i);if(!details)throw Error(`Falta la sucursal del ${m[0]}.`);
  const shift={id:`breik-${date}`,date,start:off?'11:00':time[1].padStart(5,'0'),end:off?'20:00':time[2].padStart(5,'0'),break:off?30:Number(time[3]),branch:details[2].trim().slice(0,120),code:off?'':details[1],off,actualIn:'',actualOut:'',actualBreak:30,note:'',source:'Breik'};
  validate(shift);shifts.push(shift);
 }
 if(shifts.length!==7)throw Error(`Detecté ${shifts.length} días. Incluye los siete días de la semana para evitar una importación incompleta.`);
 return shifts;
}
export function inferWeek(text,received) {
 const months=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
 const m=text.toLowerCase().match(/(?:semana\s+del\s+|turnos\s*\()(\d{1,2})(?:\s+de\s+([a-z]+))?\s+al\s+(\d{1,2})\s+de\s+([a-z]+)/);
 if(!m)return null;let month=months.indexOf(m[2]||m[4]);if(month<0)return null;if(!m[2]&&Number(m[1])>Number(m[3]))month--;
 const r=new Date(received);if(!Number.isFinite(r.getTime()))return null;
 const choices=[-1,0,1].map(n=>new Date(r.getFullYear()+n,month,Number(m[1]),12));choices.sort((a,b)=>Math.abs(a-r)-Math.abs(b-r));const candidate=isoDate(choices[0]);return monday(candidate)===candidate?candidate:null;
}
export function mergeShifts(current,incoming) {
 const map=new Map(current.map(s=>[s.date,s]));for(const s of incoming){validate(s);const old=map.get(s.date);map.set(s.date,old?{...s,id:old.id,actualIn:s.off?'':old.actualIn,actualOut:s.off?'':old.actualOut,actualBreak:old.actualBreak,note:old.note,completion:old.completion||'auto',attendanceMode:old.attendanceMode||(old.actualIn?'manual':'auto')}:s);}return [...map.values()].sort((a,b)=>a.date.localeCompare(b.date));
}

// Periodo de pago: corte el día 20. El periodo "AAAA-MM" va del 21 del mes anterior al 20 de ese mes
// y se nombra por el mes en que termina (ej.: 2026-12 = 21 nov – 20 dic).
export const PAY_CUTOFF=20;
export function periodOf(date){const y=Number(date.slice(0,4)),m=Number(date.slice(5,7)),d=Number(date.slice(8,10));if(d<=PAY_CUTOFF)return date.slice(0,7);return m===12?`${y+1}-01`:`${y}-${String(m+1).padStart(2,'0')}`;}
export function periodRange(month){const y=Number(month.slice(0,4)),m=Number(month.slice(5,7)),py=m===1?y-1:y,pm=m===1?12:m-1;return {start:`${py}-${String(pm).padStart(2,'0')}-${PAY_CUTOFF+1}`,end:`${month}-${String(PAY_CUTOFF).padStart(2,'0')}`};}
export function periodLabel(month){const {start,end}=periodRange(month),f=d=>new Date(d+'T12:00:00').toLocaleDateString('es-CL',{day:'numeric',month:'short',timeZone:'UTC'}).replace('.','');return `${f(start)} – ${f(end)}`;}
