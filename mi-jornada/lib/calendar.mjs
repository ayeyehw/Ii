// Calendario suscribible (iCalendar) con los turnos de una persona. Enlace privado con token.
import {addDays,minutes,planned} from './domain/core.mjs';
const esc=s=>String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
const stamp=(date,time)=>date.replace(/-/g,'')+'T'+time.replace(':','')+'00';
function fold(line){const bytes=new TextEncoder().encode(line);if(bytes.length<=74)return line;const out=[];let cur='',len=0;for(const ch of line){const n=new TextEncoder().encode(ch).length;if(len+n>73){out.push(cur);cur=' ';len=1;}cur+=ch;len+=n;}out.push(cur);return out.join('\r\n');}
export function shiftsToIcs(shifts,today){
 const now=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z',from=addDays(today,-60);
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mi Jornada//Turnos//ES','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Mi Jornada · Turnos','X-WR-TIMEZONE:America/Santiago','REFRESH-INTERVAL;VALUE=DURATION:PT1H','X-PUBLISHED-TTL:PT1H'];
 for(const s of shifts){
  if(s.off||s.date<from)continue;
  const endDate=minutes(s.end)<=minutes(s.start)?addDays(s.date,1):s.date,net=planned(s),h=Math.floor(net/60),m=net%60;
  const desc=[`${h} h${m?' '+m+' min':''} netas · ${s.break} min de colación`,s.code?`Código ${s.code}`:'',s.note||''].filter(Boolean).join('\n');
  lines.push('BEGIN:VEVENT',`UID:turno-${s.date}@mijornada`,`DTSTAMP:${now}`,`DTSTART;TZID=America/Santiago:${stamp(s.date,s.start)}`,`DTEND;TZID=America/Santiago:${stamp(endDate,s.end)}`,`SUMMARY:${esc('Turno'+(s.branch?' · '+s.branch:''))}`,`LOCATION:${esc(s.branch)}`,`DESCRIPTION:${esc(desc)}`,'TRANSP:OPAQUE','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Tu turno empieza en 1 hora','TRIGGER:-PT1H','END:VALARM','END:VEVENT');
 }
 lines.push('END:VCALENDAR');
 return lines.map(fold).join('\r\n')+'\r\n';
}
