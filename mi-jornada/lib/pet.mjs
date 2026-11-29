import {CYBER_ITEMS,WORK_DAY_COINS,validateDecorPosition} from '../public/jornada/cyber-catalog.mjs';
export const CARE_DURATION={burger:6000,mule:6000,play:6000,pet:4000,bath:8000,sleep:4000,wake:4000};
export const PET_ACTIONS={burger:{food:18,fun:1},mule:{food:7,fun:2},play:{food:0,fun:8},pet:{},bath:{},sleep:{},wake:{},buy:{},equip:{},'game-start':{},'game-finish':{},'care-start':{},'care-finish':{},'signal-start':{},'signal-finish':{},'work-claim':{},place:{},unplace:{}};
export const PET_SHOP=[...CYBER_ITEMS,{id:'lavender',kind:'room',name:'Canal violeta',price:0},{id:'mint',kind:'room',name:'Canal esmeralda',price:60},{id:'sunset',kind:'room',name:'Canal carmesí',price:90},{id:'midnight',kind:'room',name:'Canal nocturno',price:120},{id:'none',kind:'hat',name:'Señal original',price:0},{id:'bow',kind:'hat',name:'Lazo de datos',price:45},{id:'crown',kind:'hat',name:'Corona digital',price:80},{id:'party',kind:'hat',name:'Fragmento prisma',price:65},{id:'glasses',kind:'hat',name:'Visor óptico',price:55}];
export function chileDay(now=Date.now()){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santiago',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(now));const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));return `${p.year}-${p.month}-${p.day}`;}
const ordinal=day=>Math.floor(Date.parse(day+'T12:00:00Z')/86400000);
const clamp=n=>Math.max(0,Math.min(100,n));
function extra(row){let data={};try{data=JSON.parse(row.extra||'{}');}catch{}return {energy:75,hygiene:80,affection:60,coins:100,xp:0,room:'lavender',hat:'none',owned:['lavender','none'],asleep:false,updatedAt:0,bathDay:null,petDay:null,games:0,best:0,...data};}
export function petState(row,now=Date.now()){
 const today=chileDay(now),e=extra(row),h=e.updatedAt?Math.max(0,(now-e.updatedAt)/3600000):Math.max(0,ordinal(today)-ordinal(row.care_date))*24;
 const food=clamp(row.food-h*25/24),fun=clamp(row.fun-h*20/24),hygiene=clamp(e.hygiene-h*30/24),energy=clamp(e.energy+(e.asleep?h*18:-h*28/24)),affection=clamp(e.affection-h*10/24),fedToday=row.fed_date===today;
 const activeStreak=row.fed_date&&ordinal(today)-ordinal(row.fed_date)<=1?row.streak:0;
 const routine=e.routine?.day===today?e.routine:{day:today,tasks:[],rewarded:false};
 return {decor:e.decor||{},workRewards:{claimed:(e.workDays||[]).length,totalEarned:(e.workDays||[]).length*WORK_DAY_COINS,perDay:WORK_DAY_COINS},routine,pendingSignal:e.signal&&now-e.signal.started<180000?e.signal:null,signalCooldownUntil:(e.lastSignal||0)+180000,signalSessions:e.signalSessions||0,food:Math.round(food),fun:Math.round(fun),hygiene:Math.round(hygiene),energy:Math.round(energy),affection:Math.round(affection),fedToday,streak:activeStreak,daysFed:row.days_fed,today,lastFed:row.fed_date,asleep:e.asleep,coins:e.coins,xp:e.xp,level:1+Math.floor(e.xp/100),room:e.room,hat:e.hat,owned:e.owned,games:e.games,best:e.best,shop:PET_SHOP,pendingCare:e.care&&now-e.care.started<180000?e.care:null,cooldowns:Object.fromEntries(Object.entries({food:600000,bath:1800000,pet:180000,play:120000}).map(([key,ms])=>[key,(e.lastCare?.[key]||0)+ms])),achievements:[...(row.days_fed>=1?['Primer bocado']:[]),...(activeStreak>=7?['Una semana juntos']:[]),...(e.games>=1?['Primer cuac']:[]),...(e.best>=12?['Atrápalos todos']:[]),...(e.owned.length>=4?['Mi rincón favorito']:[])],mood:e.asleep?'La lluvia me ayuda a dormir. Vuelvo en un ratito.':food<25?'Esa hamburguesa tiene toda mi atención.':energy<25?'La señal se está apagando… ¿hacemos una pausa?':hygiene<30?'Mi proyección está llena de interferencias. ¿Me ayudas?':affection<30?'¿Te quedas un ratito? Me gusta hacerte compañía.':fun<30?'Creo que ese pollo me está desafiando.':fedToday?'Podría escuchar la lluvia contigo toda la noche.':'Enlace establecido. Soy Capri. ¿Qué hacemos, choom?',revision:row.revision};
}
export function careForPet(row,action,now=Date.now(),input={}){
 if(!Object.hasOwn(PET_ACTIONS,action))throw Error('Elige una acción válida.');
 const p=petState(row,now),e=extra(row),next={...row,food:p.food,fun:p.fun,care_date:p.today,last_action_at:now,revision:row.revision+1};
 Object.assign(e,{energy:p.energy,hygiene:p.hygiene,affection:p.affection,updatedAt:now});
 if(['care-start','game-start','signal-start'].includes(action)){if(e.care&&now-e.care.started<180000)throw Error('Termina el cuidado actual antes de iniciar otra actividad.');if(e.signal&&now-e.signal.started<180000)throw Error('Hay una señal pendiente. Retómala desde el terminal.');if(e.game&&now-e.game.started<25000)throw Error('Termina tu partida antes de iniciar otra actividad.');}
 if(action==='care-start'){
  const type=input.careAction;if(!Object.hasOwn(CARE_DURATION,type))throw Error('Ese cuidado no existe.');
  if(e.care&&now-e.care.started<180000)throw Error('Termina el cuidado actual antes de empezar otro.');
  careForPet(row,type,now);e.care={ticket:input.ticket,action:type,started:now,duration:CARE_DURATION[type]};
  next.extra=JSON.stringify(e);return next;
 }
 if(action==='care-finish'){
  if(!e.care||input.ticket!==e.care.ticket)throw Error('Este cuidado ya terminó o no es válido.');
  if(now-e.care.started<e.care.duration)throw Error('Capri todavía está disfrutando el cuidado.');
  if(now-e.care.started>180000)throw Error('El cuidado venció. Empieza de nuevo.');
  const type=e.care.action;e.care=null;return careForPet({...row,extra:JSON.stringify(e)},type,now);
 }
 const key=['burger','mule'].includes(action)?'food':action;
 const rest={food:600000,bath:1800000,pet:180000,play:120000}[key]||0;
 const last=e.lastCare?.[key];if(rest&&last&&now-last<rest){const seconds=Math.ceil((rest-(now-last))/1000);throw Error('Capri necesita un descanso. Vuelve en '+Math.ceil(seconds/60)+' min.');}
 Object.assign(e,{energy:p.energy,hygiene:p.hygiene,affection:p.affection,updatedAt:now});
 if(p.asleep&&!['wake','buy','equip','place','unplace','work-claim'].includes(action))throw Error('Capri está durmiendo. Despiértalo primero.');
 if(action==='burger'||action==='mule'){
  if(p.food>=100)throw Error('¡Ya estoy llenito!');const a=PET_ACTIONS[action];next.food=clamp(p.food+a.food);next.fun=clamp(p.fun+a.fun);e.hygiene=clamp(p.hygiene-3);e.affection=clamp(p.affection+4);next.fed_date=p.today;
  if(!p.fedToday){next.streak=p.streak+1;next.days_fed=row.days_fed+1;e.xp+=15;}
 }else if(action==='play'){
  if(p.energy<8)throw Error('Necesito descansar antes de jugar.');if(p.fun>=100)throw Error('¡Estoy muy entretenido! También puedes probar el minijuego.');next.fun=clamp(p.fun+8);e.energy=clamp(p.energy-4);e.affection=clamp(p.affection+2);e.hygiene=clamp(p.hygiene-2);
 }else if(action==='pet'){
  if(p.affection>=100)throw Error('¡Ya tengo el corazón llenito! ♡');e.affection=clamp(p.affection+4);next.fun=clamp(p.fun+1);if(e.petDay!==p.today){e.petDay=p.today;e.xp+=8;}
 }else if(action==='bath'){
  if(p.hygiene>=100)throw Error('¡Estoy reluciente!');e.hygiene=clamp(p.hygiene+18);e.affection=clamp(p.affection+1);if(e.bathDay!==p.today){e.bathDay=p.today;e.xp+=10;}
 }else if(action==='sleep'){if(p.energy>=100)throw Error('¡Ya descansé suficiente!');e.asleep=true;
 }else if(action==='wake'){if(!p.asleep)throw Error('¡Ya estoy despierto!');e.asleep=false;
 }else if(action==='buy'||action==='equip'){
  const item=PET_SHOP.find(x=>x.id===input.item);if(!item)throw Error('Ese accesorio no está disponible.');if(!e.owned.includes(item.id)){if(action==='equip')throw Error('Primero desbloquea este accesorio.');if(e.coins<item.price)throw Error('Te faltan monedas. Completa tus jornadas y cobra sus monedas en el taller.');e.coins-=item.price;e.owned=[...e.owned,item.id];}if(item.kind!=='furniture')e[item.kind]=item.id;
 }else if(action==='work-claim'){
  if(!Array.isArray(input.workDates)||input.workDates.some(d=>typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d)||d>p.today))throw Error('Jornadas inválidas.');const known=new Set(e.workDays||[]),fresh=[...new Set(input.workDates)].filter(d=>!known.has(d));if(!fresh.length)throw Error('No hay jornadas nuevas por cobrar.');e.workDays=[...known,...fresh].sort();e.coins+=fresh.length*WORK_DAY_COINS;
 }else if(action==='place'){
  if(!e.owned.includes(input.item))throw Error('Primero desbloquea ese mueble.');const position=validateDecorPosition(input.item,input.position,e.decor||{});e.decor={...e.decor,[input.item]:position};
 }else if(action==='unplace'){
  if(!e.decor?.[input.item])throw Error('Ese mueble ya está guardado.');e.decor={...e.decor};delete e.decor[input.item];
 }else if(action==='signal-start'){
  if(p.energy<6)throw Error('Descansa un poco antes de calibrar la señal.');if(e.lastSignal&&now-e.lastSignal<180000)throw Error('La señal está estable. Vuelve a calibrarla en unos minutos.');if(!Array.isArray(input.targets)||input.targets.length!==3||input.targets.some(x=>!Number.isInteger(x)||x<15||x>85))throw Error('La sesión de calibración no es válida.');e.signal={ticket:input.ticket,started:now,targets:input.targets};
 }else if(action==='signal-finish'){
  if(!e.signal||input.ticket!==e.signal.ticket)throw Error('Esta señal ya fue guardada o no es válida.');if(now-e.signal.started<4000)throw Error('Dale un momento al terminal para fijar la señal.');if(now-e.signal.started>180000)throw Error('La sesión venció. Abre otra señal.');if(!Array.isArray(input.positions)||input.positions.length!==3||input.positions.some(x=>!Number.isInteger(x)||x<0||x>100))throw Error('Ajustes de señal inválidos.');const errors=input.positions.map((x,i)=>Math.abs(x-e.signal.targets[i]));if(errors.some(x=>x>3))throw Error('Todavía hay interferencia. Acerca cada canal a su marca.');e.signal=null;e.lastSignal=now;e.signalSessions=(e.signalSessions||0)+1;e.hygiene=clamp(p.hygiene+12);e.affection=clamp(p.affection+2);e.energy=clamp(p.energy-3);next.fun=clamp(p.fun+6);e.xp+=12;
 }else if(action==='game-start'){
  if(p.energy<10)throw Error('Descansa antes de jugar.');if(e.game&&now-e.game.started<25000)throw Error('Termina la partida actual o espera unos segundos.');e.game={ticket:input.ticket,started:now};
 }else if(action==='game-finish'){
  if(!e.game||typeof input.ticket!=='string'||input.ticket!==e.game.ticket)throw Error('La partida ya terminó o no es válida.');if(now-e.game.started<10000||now-e.game.started>180000)throw Error('Esta partida no se puede guardar. Inicia otra.');if(!Number.isInteger(input.score)||input.score<0||input.score>12)throw Error('Puntaje inválido.');e.game=null;e.games++;e.best=Math.max(e.best,input.score);e.xp+=input.score*3;e.energy=clamp(p.energy-8);e.hygiene=clamp(p.hygiene-3);next.fun=clamp(p.fun+Math.round(input.score*.8));e.affection=clamp(p.affection+2);
 }
 const ritualTask=({burger:'food',mule:'food',pet:'connection',bath:'signal','signal-finish':'signal'})[action];
 if(ritualTask){const routine=e.routine?.day===p.today?e.routine:{day:p.today,tasks:[],rewarded:false};routine.tasks=[...new Set([...routine.tasks,ritualTask])];if(!routine.rewarded&&['food','connection','signal'].every(t=>routine.tasks.includes(t))){routine.rewarded=true;e.xp+=20;}e.routine=routine;}
 if(Object.hasOwn(CARE_DURATION,action))e.lastCare={...e.lastCare,[key]:now};
 next.extra=JSON.stringify(e);return next;
}
