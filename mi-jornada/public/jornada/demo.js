// Modo demostración de Mi Jornada.
// Se activa con /jornada/?demo=1. Intercepta las llamadas a /api/* y responde con datos de ejemplo
// generados alrededor de la fecha de hoy. Todo vive en memoria: al recargar, la demo vuelve a empezar.
import {monthlyReport} from './monthly.mjs';
import {periodOf,periodRange} from './core.mjs';

const FLAG='mj-demo';
const params=new URLSearchParams(location.search);
if(params.get('demo')==='1'){try{sessionStorage.setItem(FLAG,'1');}catch{}params.delete('demo');history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+location.hash);}
let active=false;try{active=sessionStorage.getItem(FLAG)==='1';}catch{}
export const demoActive=active;
if(active)startDemo();

function startDemo(){
 document.documentElement.classList.add('demo-mode');

 // ---------- utilidades de fecha (hora de Chile) ----------
 const pad=n=>String(n).padStart(2,'0');
 const chileNow=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santiago',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()).map(x=>[x.type,x.value]));return {date:`${p.year}-${p.month}-${p.day}`,minutes:Number(p.hour)%24*60+Number(p.minute)};};
 const toDate=s=>new Date(s+'T12:00:00Z');
 const iso=d=>d.toISOString().slice(0,10);
 const addDays=(s,n)=>{const d=toDate(s);d.setUTCDate(d.getUTCDate()+n);return iso(d);};
 const mondayOf=s=>{const d=toDate(s),w=(d.getUTCDay()+6)%7;return addDays(s,-w);};
 const hm=m=>pad(Math.floor(((m%1440)+1440)%1440/60))+':'+pad(((m%60)+60)%60);
 const mins=t=>{const [h,m]=t.split(':').map(Number);return h*60+m;};
 // Generador pseudoaleatorio con semilla: la demo se ve igual cada vez que se abre el mismo día.
 let seed=20261129;const rand=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
 const between=(a,b)=>Math.round(a+rand()*(b-a));

 const now=chileNow(),today=now.date,thisMonday=mondayOf(today);
 const firstMonday=addDays(thisMonday,-49),lastMonday=addDays(thisMonday,14);
 const branches=['Sucursal Centro','Sucursal Mall Plaza','Sucursal Centro','Sucursal Providencia'];
 const patterns=[['11:00','20:00'],['13:00','22:00'],['08:30','17:30'],['11:00','20:00'],['12:00','21:00']];

 // ---------- turnos (como si vinieran de Breik) ----------
 const shifts=[];let weekIndex=0;
 for(let w=firstMonday;w<=lastMonday;w=addDays(w,7),weekIndex++){
  const offA=(weekIndex*2)%7,offB=(offA+3)%7;
  for(let i=0;i<7;i++){
   const date=addDays(w,i),off=i===offA||i===offB,[start,end]=patterns[(weekIndex+i)%patterns.length];
   shifts.push({id:'demo-shift-'+date,date,start,end,break:30,branch:branches[(weekIndex+i)%branches.length],code:off?'':String(100+((weekIndex*7+i)%40)),off,completion:'auto',attendanceMode:'auto',actualIn:'',actualOut:'',actualBreak:30,note:'',source:'Correo de Breik (ejemplo)',breikMessageId:'demo-breik-'+w});
  }
 }
 const notes={[-3]:'Cubrí a un compañero la última hora.',[-9]:'Inventario al cierre.',[2]:'Capacitación antes de abrir.'};
 for(const [offset,text] of Object.entries(notes)){const s=shifts.find(x=>x.date===addDays(today,Number(offset)));if(s&&!s.off)s.note=text;}

 // ---------- marcas (como si vinieran de GeoVictoria) ----------
 const marks=[];let markN=0;
 const addMark=(date,minute,type)=>{const day=minute>=1440?addDays(date,1):date;marks.push({id:'demo-geo-'+(++markN),date:day,time:hm(minute)+':'+pad(between(0,59)),type});};
 const workedPast=shifts.filter(s=>!s.off&&s.date<today);
 workedPast.forEach((s,k)=>{
  const st=mins(s.start),en=mins(s.end)+(mins(s.end)<=st?1440:0);
  const late=k===workedPast.length-4,missingOut=k===workedPast.length-2,overtime=k%9===1;
  addMark(s.date,st+(late?between(14,22):between(-9,-2)),'in');
  if(!missingOut)addMark(s.date,en+(overtime?between(45,80):between(-4,-1)),'out');
 });
 const todayShift=shifts.find(s=>s.date===today&&!s.off);
 if(todayShift&&now.minutes>mins(todayShift.start))addMark(today,mins(todayShift.start)+between(-6,3),'in');
 // Un compañero vino en su día libre: la app lo detecta como horas extra.
 const offWorked=shifts.filter(s=>s.off&&s.date<today).slice(-2)[0];
 if(offWorked){addMark(offWorked.date,11*60+2,'in');addMark(offWorked.date,19*60+40,'out');}
 marks.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));

 // ---------- horas extra ----------
 const thisMonth=periodOf(today),prevMonth=periodOf(addDays(periodRange(thisMonth).start,-1));
 const pick=(month,n)=>workedPast.filter(s=>periodOf(s.date)===month).slice(n,n+1)[0]?.date;
 const overtime=[
  {date:pick(prevMonth,2),minutes:60,status:'paid',paidDate:thisMonth+'-05',note:'Cierre de caja con alta demanda.'},
  {date:pick(prevMonth,6),minutes:90,status:'paid',paidDate:thisMonth+'-05',note:'Evento especial en tienda.'},
  {date:pick(prevMonth,10),minutes:45,status:'approved',paidDate:'',note:'Reemplazo de turno.'},
  {date:pick(thisMonth,1),minutes:75,status:'approved',paidDate:'',note:'Apoyo en reposición.'},
  {date:pick(thisMonth,3),minutes:30,status:'registered',paidDate:'',note:'Atención de cliente al cierre.'},
  {date:pick(thisMonth,5),minutes:120,status:'registered',paidDate:'',note:'Inventario mensual.'},
 ].filter(x=>x.date).map((x,i)=>({id:'demo-extra-'+i,...x}));

 let revision=12;
 let data={shifts,overtime,marks,googleClientId:''};
 const closures=new Map();
 const close=month=>closures.set(month,{closedAt:new Date(Date.now()-3*86400000).toISOString(),report:{...monthlyReport(data,month),sourceRevision:revision}});
 // Mes cerrado de ejemplo: el anterior al pasado (el pasado queda abierto para mostrar las horas extra automáticas).
 const closedMonth=periodOf(addDays(periodRange(prevMonth).start,-1));close(closedMonth);

 // ---------- historial y papelera ----------
 const stamp=d=>new Date(Date.now()-d*3600000).toISOString();
 const sample=shifts.filter(s=>!s.off&&s.date>=today).slice(0,3);
 const history=[
  {id:'demo-h1',revision:12,created_at:stamp(2),actor:'gmail',summary:'Marcas: +4',details:{changes:[],totalChanges:0}},
  {id:'demo-h2',revision:11,created_at:stamp(26),actor:'gmail',summary:'Añadidos: 7',details:{changes:sample.map(s=>({collection:'shifts',type:'turno',date:s.date,action:'added',before:null,after:s})),totalChanges:7}},
  {id:'demo-h3',revision:10,created_at:stamp(50),actor:'user',summary:'Modificados: 1',details:{changes:overtime.slice(-1).map(x=>({collection:'overtime',type:'horas extra',date:x.date,action:'edited',before:{...x,minutes:x.minutes-30},after:x})),totalChanges:1}},
  {id:'demo-h4',revision:9,created_at:stamp(76),actor:'user',summary:'Mes cerrado: '+closedMonth,details:{changes:[],totalChanges:0,month:closedMonth}},
 ];
 const removed={id:'demo-extra-borrada',date:workedPast.at(-6)?.date||today,minutes:40,status:'registered',paidDate:'',note:'Registro duplicado por error.'};
 const trash=[{id:'demo-trash-1',entity_type:'overtime',date:removed.date,deleted_at:stamp(30),record:removed}];

 // ---------- comunidad ----------
 const avatarSvg=(letter,bg)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" rx="48" fill="${bg}"/><text x="48" y="62" font-family="system-ui,sans-serif" font-size="44" font-weight="700" fill="#fff" text-anchor="middle">${letter}</text></svg>`;
 const photoSvg=(a,b,label)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="520" fill="url(#g)"/><text x="400" y="280" font-family="system-ui,sans-serif" font-size="46" font-weight="700" fill="#fff" text-anchor="middle">${label}</text></svg>`;
 const media=new Map([
  ['00000000-0000-4000-8000-0000000000a1',avatarSvg('U','#155ee8')],
  ['00000000-0000-4000-8000-0000000000a2',avatarSvg('C','#e8572a')],
  ['00000000-0000-4000-8000-0000000000a3',avatarSvg('D','#2a9d6a')],
  ['00000000-0000-4000-8000-0000000000a4',avatarSvg('V','#8a3fd1')],
  ['00000000-0000-4000-8000-0000000000b1',photoSvg('#155ee8','#c8f26b','Equipo del turno tarde')],
 ]);
 const people={me:['Alex','00000000-0000-4000-8000-0000000000a1'],c:['Camila','00000000-0000-4000-8000-0000000000a2'],d:['Diego','00000000-0000-4000-8000-0000000000a3'],v:['Valentina','00000000-0000-4000-8000-0000000000a4']};
 const uuid=()=>crypto.randomUUID?crypto.randomUUID():'00000000-0000-4000-8000-'+String(Date.now()).slice(-12).padStart(12,'0');
 const ago=h=>Date.now()-h*3600000;
 let posts=[
  {id:uuid(),who:'c',body:'¿Alguien me cambia el turno del sábado? Tengo un examen 🙏',created_at:ago(3),photos:[],comments:[{who:'d',body:'Yo puedo, te escribo.',created_at:ago(2)}]},
  {id:uuid(),who:'v',body:'Recordatorio: este mes cierran las horas extra el día 25. Revisen sus registros en "Mis horas".',created_at:ago(20),photos:[],comments:[]},
  {id:uuid(),who:'d',body:'Buen cierre de semana, equipo 💪',created_at:ago(46),photos:['00000000-0000-4000-8000-0000000000b1'],comments:[{who:'c',body:'¡Grande!',created_at:ago(45)},{who:'v',body:'🔥',created_at:ago(44)}]},
 ];
 const user={id:'demo',email:'demo@ejemplo.cl',name:'Alex',avatar:people.me[1],complete:true};

 // ---------- respuestas simuladas ----------
 const ok=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json'}});
 const fail=(message,status=400)=>ok({error:message},status);
 const readBody=async init=>{try{return JSON.parse(typeof init?.body==='string'?init.body:'{}');}catch{return {};}};
 const record=(summary,changes=[],actor='user')=>{history.unshift({id:'demo-h'+Date.now(),revision,created_at:new Date().toISOString(),actor,summary,details:{changes,totalChanges:changes.length}});};
 function diff(before,after){const changes=[];for(const [collection,type] of [['shifts','turno'],['overtime','horas extra']]){const old=new Map((before[collection]||[]).map(x=>[x.id,x])),next=new Map((after[collection]||[]).map(x=>[x.id,x]));for(const id of new Set([...old.keys(),...next.keys()])){const a=old.get(id),b=next.get(id);if(JSON.stringify(a)===JSON.stringify(b))continue;changes.push({collection,type,date:b?.date||a?.date,action:!a?'added':!b?'deleted':'edited',before:a||null,after:b||null});if(a&&!b)trash.unshift({id:'demo-trash-'+Date.now()+Math.random(),entity_type:collection,date:a.date,deleted_at:new Date().toISOString(),record:a});}}return changes;}
 const postView=p=>({id:p.id,body:p.body,created_at:p.created_at,name:people[p.who][0],avatar:people[p.who][1],mine:p.who==='me',photos:p.photos,comments:p.comments.map((c,i)=>({id:p.id.slice(0,24)+String(i).padStart(12,'0'),body:c.body,created_at:c.created_at,name:people[c.who][0],avatar:people[c.who][1],mine:c.who==='me'}))});

 async function handle(url,init){
  const method=(init?.method||'GET').toUpperCase(),path=url.pathname,q=url.searchParams;
  if(path==='/api/session'){
   if(method==='DELETE'){try{sessionStorage.removeItem(FLAG);}catch{}return ok({ok:true});}
   return ok({clientId:'',loginReady:true,user});
  }
  if(path==='/api/state'){
   if(method==='PUT'){const input=await readBody(init),changes=diff(data,input.data||{});const marksDelta=(input.data?.marks||[]).length-(data.marks||[]).length;data=input.data;revision++;const parts=[];for(const [a,v] of [['added','Añadidos'],['edited','Modificados'],['deleted','Eliminados']]){const n=changes.filter(c=>c.action===a).length;if(n)parts.push(v+': '+n);}if(marksDelta)parts.push('Marcas: '+(marksDelta>0?'+':'')+marksDelta);record(parts.join(' · ')||'Sin cambios',changes);return ok({revision});}
   return ok({data,revision,closedMonths:[...closures.keys()]});
  }
  if(path==='/api/months'){
   if(method==='POST'){const input=await readBody(init);if(input.action==='close'){close(input.month);record('Mes cerrado: '+input.month);}else{closures.delete(input.month);record('Mes reabierto: '+input.month);}return ok({ok:true,closed:input.action==='close'});}
   const month=q.get('month'),c=closures.get(month);return ok({revision,closed:!!c,closedAt:c?.closedAt||null,report:c?c.report:monthlyReport(data,month)});
  }
  if(path==='/api/history'){
   if(method==='POST'){const input=await readBody(init),i=trash.findIndex(t=>t.id===input.id);if(i<0)return fail('El registro ya fue recuperado.',404);const t=trash[i],list=data[t.entity_type];if(list.some(x=>x.id===t.record.id||(t.entity_type==='shifts'&&x.date===t.record.date)))return fail('Ya existe un registro para ese turno. No se sobrescribirá.',409);data={...data,[t.entity_type]:[...list,t.record]};trash.splice(i,1);revision++;record('Recuperado: 1');return ok({revision});}
   if(q.get('event')){const e=history.find(h=>h.id===q.get('event'));return e?ok(e):fail('Cambio no encontrado.',404);}
   return ok({events:history.map(({details,...e})=>e),trash:trash.map(({record,...t})=>t)});
  }
  if(path.startsWith('/api/gmail/')){
   const action=path.slice('/api/gmail/'.length);
   if(action==='sync'){revision++;return ok({ok:true,newMarks:0,weeks:0,partial:false,more:false});}
   if(action==='status')return ok({vaultReady:true,configured:true,connected:true,email:'demo@ejemplo.cl',lastSynced:new Date(Date.now()-4*60000).toISOString(),lastError:null,redirectUri:''});
   return ok({ok:true});
  }
  if(path==='/api/community'){
   if(q.has('media')){const svg=media.get(q.get('media'));return new Response(svg||avatarSvg('?','#69758a'),{headers:{'Content-Type':'image/svg+xml'}});}
   const action=q.get('action');
   if(method==='DELETE'){const id=q.get('id');if(q.get('kind')==='post')posts=posts.filter(p=>p.id!==id);else posts.forEach(p=>{p.comments=p.comments.filter((c,i)=>p.id.slice(0,24)+String(i).padStart(12,'0')!==id);});return ok({ok:true});}
   if(method==='POST'){
    if(action==='upload'){const id=uuid();const file=init?.body?.get?.('photo');if(file){const url=URL.createObjectURL(file);media.set(id,`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 800 600"><image href="${url}" width="800" height="600" preserveAspectRatio="xMidYMid slice"/></svg>`);}return ok({id},201);}
    const input=await readBody(init);
    if(action==='profile'){people.me=[input.name,input.avatar];user.name=input.name;user.avatar=input.avatar;return ok({ok:true});}
    if(action==='post'){posts.unshift({id:uuid(),who:'me',body:input.body||'',created_at:Date.now(),photos:input.photos||[],comments:[]});return ok({ok:true},201);}
    if(action==='comment'){const p=posts.find(x=>x.id===input.post);if(p)p.comments.push({who:'me',body:input.body,created_at:Date.now()});return ok({ok:true},201);}
    return ok({ok:true});
   }
   return ok({posts:posts.map(postView),next:null});
  }
  return ok({ok:true});
 }

 const realFetch=window.fetch.bind(window);
 window.fetch=async(input,init)=>{
  const url=new URL(typeof input==='string'?input:input.url,location.href);
  if(url.origin===location.origin&&url.pathname.startsWith('/api/'))return handle(url,init);
  if(/googleapis\.com|accounts\.google\.com/.test(url.hostname))return fail('En la demostración no se usa Google.',403);
  return realFetch(input,init);
 };
 // Las imágenes de la comunidad se sirven como data URL (ver media() en community.js).
 globalThis.__mjDemoMedia=id=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(media.get(id)||avatarSvg('?','#69758a'));

 // ---------- aviso de demostración ----------
 const bar=()=>{if(document.querySelector('.demo-bar'))return;const el=document.createElement('div');el.className='demo-bar';el.setAttribute('role','status');el.innerHTML='<span><b>Demo</b><i> · datos de ejemplo, nada se guarda</i></span><a href="/jornada/" data-exit-demo>Salir</a>';el.querySelector('[data-exit-demo]').onclick=()=>{try{sessionStorage.removeItem(FLAG);}catch{}};document.body.prepend(el);};
 if(document.body)bar();else document.addEventListener('DOMContentLoaded',bar);
}
