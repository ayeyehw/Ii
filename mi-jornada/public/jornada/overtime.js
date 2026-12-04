import {monthSelect} from './month-select.js';
import {chileClock} from './attendance.mjs';
import {saveCloud,cloudState,loadCloud} from './cloud.js';
import {applyAutoOvertime,AUTO_DEFAULTS} from './overtime-auto.mjs';
import {validateExcedente,itemsOf,confirmedMinutes,detectedMinutes,pendingCount,answer,periodSummary,salaryFor,hourValues,moneyFor,legalWeeklyHours,PART_LABELS,LESS_LABELS,EMPLOYER_LABELS} from './excedentes.mjs';
import {isoDate,asDate,duration,periodOf,periodRange} from './core.mjs';
const $=s=>document.querySelector(s);let records=[],month=periodOf(chileClock().slice(0,10)),error='',refresh=()=>{};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function validateOvertime(data){if(!Array.isArray(data)||data.length>10000)throw Error('El respaldo de horas extra no es válido.');const ids=new Set();for(const x of data){if(!x||typeof x.id!=='string'||x.id.length>100||ids.has(x.id)||!/^\d{4}-\d{2}-\d{2}$/.test(x.date)||isoDate(asDate(x.date))!==x.date||!Number.isInteger(x.minutes)||x.minutes<1||x.minutes>1439||typeof x.note!=='string'||x.note.length>1000)throw Error('Hay un registro de horas extra inválido.');validateExcedente(x);if(x.paidDate!==undefined&&x.paidDate!==''&&(!/^\d{4}-\d{2}-\d{2}$/.test(x.paidDate)||isoDate(asDate(x.paidDate))!==x.paidDate))throw Error('Fecha de pago inválida.');ids.add(x.id);}return data;}
export function hydrateOvertime(data){records=validateOvertime(data);error='';}
export function exportOvertime(){return records;}
export function mergeOvertime(incoming){validateOvertime(incoming);const map=new Map(records.map(x=>[x.id,x]));incoming.forEach(x=>map.set(x.id,x));return [...map.values()];}
export async function commitOvertime(incoming){validateOvertime(incoming);await saveCloud({overtime:incoming});records=incoming;error='';}
export const overtimeRate=()=>cloudState().settings?.overtimeRate??5000;
export const clp=n=>'$'+Math.round(n).toLocaleString('es-CL');
const settings=()=>cloudState().settings||{};
const short=d=>asDate(d).toLocaleDateString('es-CL',{day:'numeric',month:'short'});
const dayName=d=>asDate(d).toLocaleDateString('es-CL',{weekday:'short',day:'numeric',month:'short'});
const hrs=m=>(Math.round(m/60*100)/100).toFixed(2).replace('.',',')+' h';
const isClosed=date=>(cloudState().closedMonths||[]).includes(periodOf(date));
const when=a=>a?asDate(a.slice(0,10)).toLocaleDateString('es-CL',{day:'numeric',month:'short'})+' '+a.slice(11,16):'';

// ---------- tus respuestas: se juntan los toques seguidos en un solo guardado ----------
let queue=[],timer=0;
function respond(id,list,kind,ok){
 const rec=records.find(r=>r.id===id);if(!rec)return;
 if(isClosed(rec.date)){alert('Este periodo está cerrado. Reábrelo en Cierre mensual para cambiar tus respuestas.');return;}
 const at=chileClock(),item=itemsOf(rec)[list].find(p=>p.kind===kind);
 records=records.map(r=>r.id===id?answer(r,list,kind,ok,at):r);queue.push({id,list,kind,ok,at,minutes:item?.minutes});
 refresh();clearTimeout(timer);timer=setTimeout(flush,500);
}
async function flush(){
 if(!queue.length)return;const pending=queue;queue=[];
 const apply=list=>pending.reduce((l,q)=>l.map(r=>{if(r.id!==q.id)return r;const it=itemsOf(r)[q.list].find(p=>p.kind===q.kind);return it&&it.minutes===q.minutes?answer(r,q.list,q.kind,q.ok,q.at):r;}),list);
 try{await saveCloud({overtime:records});}
 catch(e){
  if(/Hay un guardado en curso/.test(e.message)){queue=[...pending,...queue];timer=setTimeout(flush,700);return;}
  try{const fresh=await loadCloud();records=apply(fresh.overtime);await saveCloud({overtime:records});}
  catch(err){records=cloudState().overtime;alert(err.message||'No se pudieron guardar tus respuestas.');}
 }
 refresh();
}

// ---------- panel ----------
function itemHtml(x,p,less){
 const name=less?LESS_LABELS[p.kind]:p.kind==='manual'?'Agregado a mano':PART_LABELS[p.kind],mins=(less?'−':'')+(p.minutes<60?p.minutes+' min':Math.floor(p.minutes/60)+' h'+(p.minutes%60?' '+p.minutes%60+' min':'')),key=`${esc(x.id)}|${less?'less':'parts'}|${p.kind}`;
 const yes=less?'Se descuenta':'Sí, lo hice',no=less?'No se descuenta':'No corresponde';
 let ans='';
 if(p.kind==='manual')ans='<span class="exc-state">Lo escribiste tú</span>';
 else if(p.ok===null||p.ok===undefined)ans=`<button class="exc-yes" data-ans="${key}|1">✓ ${yes}</button><button class="exc-no" data-ans="${key}|0">✗ ${no}</button>`;
 else ans=`<span class="exc-state">${p.ok?'✓ '+yes:no}${p.at?' · '+when(p.at):''}</span><button class="text-button" data-ans="${key}|">${p.ok?'cambiar':'deshacer'}</button>`;
 const was=p.was!==undefined?`<small class="exc-was">Cambió con una marca nueva: antes ${duration(p.was)}</small>`:'';
 return `<div class="exc-item${p.ok===false?' exc-off':''}${less?' exc-less':''}"><span class="exc-name">${name}${was}</span><span class="exc-time">${p.from?p.from+' → '+p.to:''}</span><span class="exc-min">${mins}</span><span class="exc-ans">${ans}</span></div>`;
}
function dayHtml(d){
 const x=d.record,{parts,less}=itemsOf(x),kind=x.plan?`turno ${x.plan.start}–${x.plan.end}`:x.auto?'día libre o sin turno':'agregado a mano';
 return `<div class="exc-day"><button class="extra-row" data-extra="${esc(x.id)}"><span><strong>${dayName(x.date)}</strong><small>${kind} · ${EMPLOYER_LABELS[x.status||'registered']}${x.note?' · '+esc(x.note):''}</small></span><b>${d.confirmed?duration(d.confirmed):d.pending?'—':'0'} <span class="day-arrow">›</span></b></button>${parts.map(p=>itemHtml(x,p,false)).join('')}${less.map(p=>itemHtml(x,p,true)).join('')}</div>`;
}
function payslipHtml(s){
 const p=s.payslip,df=s.diff;let msg='¿Te llegó la liquidación? Anota lo que te pagaron para compararlo.';
 if(p){const h=(p.hundredths/100).toFixed(2).replace('.',',');if(df.amountDiff===null)msg=`Te pagaron ${h} h. Confirmaste ${hrs(s.confirmed)} (${df.hoursDiff>=0?'+':''}${(df.hoursDiff/100).toFixed(2).replace('.',',')} h).`;else if(df.amountDiff===0)msg=`Te pagaron ${h} h y ${clp(p.amount)}: justo lo que confirmaste.`;else if(df.amountDiff>0)msg=`Te pagaron ${h} h y ${clp(p.amount)}. Confirmaste ${hrs(s.confirmed)} = ${clp(s.money)}: te pagaron ${clp(df.amountDiff)} más.`;else msg=`Te faltan ${clp(-df.amountDiff)}: confirmaste ${hrs(s.confirmed)} = ${clp(s.money)} y te pagaron ${h} h y ${clp(p.amount)}. Tienes el respaldo en el PDF del periodo.`;}
 return `<div class="exc-payslip"><h3>Lo que te pagaron (liquidación de este periodo)</h3><div class="form-grid"><label>Horas extra pagadas<input id="slipHours" inputmode="decimal" placeholder="1,48" value="${p?(p.hundredths/100).toFixed(2).replace('.',','):''}"></label><label>Monto pagado<input id="slipAmount" inputmode="numeric" placeholder="$6.827" value="${p?clp(p.amount):''}"></label></div><p class="helper">${msg} <button class="text-button" id="saveSlip">Guardar</button></p></div>`;
}
function unpaidTotal(){const by=new Map();for(const x of records)if((x.status||'registered')!=='paid'){const m=periodOf(x.date);by.set(m,(by.get(m)||0)+confirmedMinutes(x));}let mins=0,money=0,known=true;for(const [m,v] of by){mins+=v;const s=salaryFor(settings(),m);if(s)money+=moneyFor(v,hourValues(s.base,s.hours).extra);else if(v)known=false;}return {mins,money,known};}
export function overtimeHtml(){
 const s=periodSummary({overtime:records,settings:settings()},month),r=periodRange(month),u=unpaidTotal();
 const value=s.extra===null?`<strong>—</strong><small><button class="text-button" id="openSalary">Anota tu sueldo base para ver cuánto vale</button></small>`:`<strong>${clp(s.money)}</strong><small>${s.confirmed} min × ${clp(s.extra)} ÷ 60 · <button class="text-button" id="openSalary">tu sueldo</button></small>`;
 return `<section class="connection overtime-panel"><div class="connection-label"><div><div class="eyebrow">EXCEDENTES · ${short(r.start).toUpperCase()} – ${short(r.end).toUpperCase()}</div><h2>Mis excedentes</h2></div><button class="primary" id="addOvertime">＋ Agregar a mano</button></div><p class="muted">Tiempo que trabajaste fuera de tu horario, según tus marcas. Solo cuenta lo que confirmas.</p>${autoHtml()}${error?'<p class="error">'+esc(error)+'</p>':''}<div class="overtime-totals"><div><span>POR REVISAR</span><strong>${s.pending}</strong><small>${s.pending===1?'parte':'partes'} sin responder</small></div><div><span>CONFIRMADO</span><strong>${duration(s.confirmed)}</strong><small>${hrs(s.confirmed)} de ${duration(s.detected)} detectados</small></div><div><span>SI TE LO PAGAN</span>${value}</div></div><div class="connection-label"><h3 style="font-size:13px">Días del periodo</h3><label style="max-width:270px">Periodo${monthSelect('extraMonth',month)}</label></div>${s.days.length?s.days.map(dayHtml).join(''):'<p class="muted">No hay excedentes en este periodo.</p>'}${payslipHtml(s)}<p class="helper">Sin pagar en total: ${duration(u.mins)}${u.known&&u.mins?' · '+clp(u.money):''}. Es tu registro personal, no una liquidación.</p></section>`;
}

// ---------- detalle del día ----------
let openId=null;
function openDay(id){
 const x=records.find(r=>r.id===id);if(!x)return;if(!x.auto)return openEditor(id);openId=id;
 const {parts,less}=itemsOf(x),marks=(cloudState().marks||[]).filter(m=>m.date===x.date).sort((a,b)=>a.time.localeCompare(b.time));
 const mk=marks.map((m,i)=>`<li><span>${i===0?'Entrada':i===marks.length-1?'Salida':m.type==='out'?'Salida a colación':'Vuelta'}</span><b>${m.time}</b></li>`).join('')||'<li>Sin marcas guardadas para este día</li>';
 const conf=confirmedMinutes(x),det=detectedMinutes(x),s=salaryFor(settings(),periodOf(x.date)),val=s?' · '+clp(moneyFor(conf,hourValues(s.base,s.hours).extra)):'';
 $('#excDayBody').innerHTML=`<p class="muted">${x.plan?`Turno ${x.plan.start} – ${x.plan.end} · colación ${x.plan.break} min`:'Día libre o sin turno programado'}</p><h3>Marcas (comprobantes de GeoVictoria)</h3><ul class="exc-marks">${mk}</ul><h3>Partes</h3>${parts.map(p=>itemHtml(x,p,false)).join('')}<h3>Descuentos</h3>${less.length?less.map(p=>itemHtml(x,p,true)).join(''):'<p class="muted">Ninguno</p>'}<p class="exc-total">Confirmado ${duration(conf)} de ${duration(det)} detectados${val}</p>`;
 $('#excDayTitle').textContent=asDate(x.date).toLocaleDateString('es-CL',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase());
 const f=$('#excDayForm').elements;f.status.value=x.status||'registered';f.paidDate.value=x.paidDate||'';f.note.value=x.note||'';$('#excPaidLabel').hidden=f.status.value!=='paid';$('#excDayError').textContent='';
 bindAnswers($('#excDayBody'));if(!$('#excDay').open)$('#excDay').showModal();
}
function bindAnswers(root){root.querySelectorAll('[data-ans]').forEach(b=>b.onclick=e=>{e.stopPropagation();const [id,list,kind,v]=b.dataset.ans.split('|');respond(id,list,kind,v===''?null:v==='1');});}

// ---------- editor a mano ----------
function openEditor(id,day,mins){const x=records.find(r=>r.id===id)||{id:crypto.randomUUID(),date:day||isoDate(new Date()),minutes:mins||60,note:''},f=$('#overtimeForm');f.elements.id.value=x.id;f.elements.date.value=x.date;f.elements.hours.value=Math.floor(x.minutes/60);f.elements.minutes.value=x.minutes%60;f.elements.note.value=x.note;f.elements.status.value=x.status||'registered';f.elements.paidDate.value=x.paidDate||'';togglePayment();$('#deleteOvertime').hidden=!records.some(r=>r.id===x.id);$('#overtimeError').textContent='';$('#overtimeEditor').showModal();}
export function bindOvertime(callback){
 refresh=callback;if(!$('#addOvertime'))return;
 $('#addOvertime').onclick=()=>openEditor();
 $('#extraMonth').onchange=e=>{if(/^\d{4}-\d{2}$/.test(e.target.value)){month=e.target.value;refresh();}};
 document.querySelectorAll('[data-extra]').forEach(b=>b.onclick=()=>openDay(b.dataset.extra));
 bindAnswers($('.overtime-panel'));
 $('#openSalary').onclick=openSalary;
 $('#saveSlip').onclick=async()=>{const h=$('#slipHours').value.trim(),a=$('#slipAmount').value.trim(),list=(settings().payslips||[]).filter(p=>p.month!==month);
  if(h||a){const hundredths=Math.round(Number(/,/.test(h)?h.replace(/\./g,'').replace(',','.'):h)*100),amount=Number(a.replace(/[^0-9]/g,''));if(!Number.isInteger(hundredths)||hundredths<0||hundredths>100000||!Number.isInteger(amount)||amount>10000000){alert('Revisa las horas (ej. 1,48) y el monto (ej. $6.827).');return;}list.push({month,hundredths,amount});}
  try{await saveCloud({settings:{...settings(),payslips:list.slice(-36)}});refresh();}catch(e){alert(e.message);}};
 if(openId&&$('#excDay').open)openDay(openId);
}
export function openOvertimeForDate(date,minutes){openEditor(undefined,date,minutes);}
export function extrasForDate(date){return records.filter(x=>x.date===date).reduce((n,x)=>n+detectedMinutes(x),0);}
export function extraLabelForDate(date){const list=records.filter(x=>x.date===date);if(!list.length)return 'Sin excedentes este día';const c=list.reduce((n,x)=>n+confirmedMinutes(x),0),d=list.reduce((n,x)=>n+detectedMinutes(x),0),p=list.reduce((n,x)=>n+pendingCount(x),0);return `Excedente de este día: ${duration(d)} · confirmado ${duration(c)}${p?' · '+p+' por revisar':''}`;}
export function pendingInPeriod(m){return records.filter(x=>periodOf(x.date)===m).reduce((n,x)=>n+pendingCount(x),0);}

$('#overtimeForm').onsubmit=async e=>{e.preventDefault();const f=e.target.elements;try{const x={id:f.id.value,date:f.date.value,minutes:Number(f.hours.value)*60+Number(f.minutes.value),note:f.note.value.trim(),status:f.status.value,paidDate:f.status.value==='paid'?f.paidDate.value:''};validateOvertime([x]);if(!records.some(r=>r.id===x.id)&&records.some(r=>r.auto&&r.date===x.date)&&!confirm('Ese día ya tiene un excedente detectado por tus marcas. Si guardas uno a mano, lo reemplaza.'))return;await commitOvertime([...records.filter(r=>r.id!==x.id),x]);month=periodOf(x.date);$('#overtimeEditor').close();refresh();}catch(err){$('#overtimeError').textContent=err.message||'No se pudo guardar el registro.';}};
async function trash(id,err){if(!confirm('¿Mover este registro a la papelera? Podrás recuperarlo en Historial.'))return false;try{const rec=records.find(x=>x.id===id),rest=records.filter(x=>x.id!==id);if(rec?.auto){const st=autoSettings();await saveCloud({overtime:rest,settings:{...st,dismissedAuto:[...new Set([...(st.dismissedAuto||[]),rec.date])].slice(-500)}});records=rest;}else await commitOvertime(rest);refresh();return true;}catch{err.textContent='No se pudo eliminar el registro.';return false;}}
$('#deleteOvertime').onclick=async()=>{if(await trash($('#overtimeForm').elements.id.value,$('#overtimeError')))$('#overtimeEditor').close();};
$('#excDelete').onclick=async()=>{if(await trash(openId,$('#excDayError'))){openId=null;$('#excDay').close();}};
$('#excDayForm').elements.status.onchange=e=>{$('#excPaidLabel').hidden=e.target.value!=='paid';if(e.target.value==='paid'&&!e.target.form.elements.paidDate.value)e.target.form.elements.paidDate.value=chileClock().slice(0,10);};
$('#excDayForm').onsubmit=async e=>{e.preventDefault();const f=e.target.elements,x=records.find(r=>r.id===openId);if(!x)return;if(isClosed(x.date)){$('#excDayError').textContent='Este periodo está cerrado. Reábrelo para cambiarlo.';return;}const paid=f.status.value==='paid';if(paid&&!f.paidDate.value){$('#excDayError').textContent='Indica la fecha de pago.';return;}const next={...x,status:f.status.value,paidDate:paid?f.paidDate.value:'',note:f.note.value.trim().slice(0,1000)};try{await commitOvertime(records.map(r=>r.id===x.id?next:r));openId=null;$('#excDay').close();refresh();}catch(err){$('#excDayError').textContent=err.message||'No se pudo guardar.';}};
$('#excDay').addEventListener('close',()=>{openId=null;});
function togglePayment(){const f=$('#overtimeForm').elements,paid=f.status.value==='paid';$('#paidDateLabel').hidden=!paid;f.paidDate.required=paid;if(paid&&!f.paidDate.value)f.paidDate.value=chileClock().slice(0,10);}
$('#overtimeForm').elements.status.onchange=togglePayment;

// ---------- tu sueldo ----------
function salaryPreview(){const f=$('#salaryForm').elements,base=Number(String(f.base.value).replace(/[^0-9]/g,'')),legal=f.mode.value==='legal',hours=legal?legalWeeklyHours(periodRange(f.from.value).end):Number(f.hours.value);$('#salaryLegal').textContent=`Según la ley: ${legalWeeklyHours(periodRange(f.from.value).end)} h`;$('#salaryPreview').textContent=base>0&&hours>0&&hours<=45?(v=>`Hora ordinaria ${clp(v.ordinary)} · hora extra ${clp(v.extra)}`)(hourValues(base,hours)):'Escribe tu sueldo base para ver el valor de la hora.';}
function openSalary(){const f=$('#salaryForm').elements,cur=salaryFor(settings(),month),entry=[...(settings().salary||[])].filter(s=>s.from<=month).sort((a,b)=>a.from.localeCompare(b.from)).at(-1);$('#salaryFrom').innerHTML=monthSelect('salaryFromSel',month).replace(/^<select[^>]*>|<\/select>$/g,'');f.from.value=month;f.base.value=cur?cur.base.toLocaleString('es-CL'):'';f.mode.value=entry&&entry.hours!==null?'other':'legal';f.hours.value=entry?.hours??'';$('#salaryError').textContent='';salaryPreview();$('#salaryDialog').showModal();}
$('#salaryForm').oninput=salaryPreview;
$('#salaryForm').onsubmit=async e=>{e.preventDefault();const f=e.target.elements,base=Number(String(f.base.value).replace(/[^0-9]/g,'')),hours=f.mode.value==='legal'?null:Number(f.hours.value);if(!Number.isInteger(base)||base<1||base>50000000){$('#salaryError').textContent='Escribe tu sueldo base en pesos.';return;}if(hours!==null&&(!Number.isInteger(hours)||hours<1||hours>45)){$('#salaryError').textContent='La jornada debe estar entre 1 y 45 horas.';return;}const list=(settings().salary||[]).filter(s=>s.from!==f.from.value);list.push({from:f.from.value,base,hours});list.sort((a,b)=>a.from.localeCompare(b.from));try{await saveCloud({settings:{...settings(),salary:list.slice(-24)}});$('#salaryDialog').close();refresh();}catch(err){$('#salaryError').textContent=err.message||'No se pudo guardar.';}};

// ---------- detección automática ----------
function autoSettings(){return {...AUTO_DEFAULTS,...(cloudState().settings||{})};}
function autoHtml(){const st=autoSettings();return `<div class="auto-row"><label class="auto-switch"><input type="checkbox" id="autoOvertime" ${st.autoOvertime?'checked':''}><span>Detectar excedentes desde mis marcas</span></label><label class="auto-min">Mínimo <select id="autoThreshold">${[5,10,15,20,30].map(v=>`<option value="${v}" ${v===st.autoThreshold?'selected':''}>${v} min</option>`).join('')}</select></label></div>`;}
// Aplica la detección sobre los datos guardados; devuelve cuántos días nuevos hay (o null si no cambió nada).
export async function autoApply(toast){
 const c=cloudState(),clock=chileClock(),r=applyAutoOvertime(c,{today:clock.slice(0,10),nowClock:clock,closedMonths:c.closedMonths||[]});
 if(!r.changed)return null;
 try{await saveCloud({overtime:r.overtime});records=r.overtime;if(r.added.length&&toast)toast(r.added.length===1?'1 excedente nuevo por revisar.':`${r.added.length} excedentes nuevos por revisar.`);return r.added.length;}catch{return null;}
}
document.addEventListener('change',async e=>{
 if(e.target.id!=='autoOvertime'&&e.target.id!=='autoThreshold')return;
 const st=autoSettings(),next={...st,autoOvertime:document.getElementById('autoOvertime').checked,autoThreshold:Number(document.getElementById('autoThreshold').value)};
 try{await saveCloud({settings:next});await autoApply(null);records=cloudState().overtime;refresh();}catch(err){alert(err.message||'No se pudo guardar.');}
});
