// Intro animada de Mi Jornada con narración, música y efectos.
// 5 escenas sincronizadas con la voz (~28 s), saltable. Solo animación nativa (Web Animations API + SVG).
// Audio con Web Audio API: se activa con el toque inicial (requisito de iPhone). Respeta prefers-reduced-motion.
import {cloudState} from './cloud.js';

const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const wait=ms=>new Promise(r=>setTimeout(r,REDUCED?0:ms));
const anim=(el,frames,opts)=>el?el.animate(frames,{fill:'forwards',easing:'cubic-bezier(.2,.8,.2,1)',...opts,duration:REDUCED?1:opts.duration}).finished.catch(()=>{}):Promise.resolve();
const SPRING='cubic-bezier(.34,1.56,.64,1)';
const COLORS=['#c8f26b','#f5d78e','#df8c8e','#9cd9be','#b7d6ec','#fff1c6'];
const AUDIO='/jornada/intro/';
const FILES=['musica','voz-1','voz-2','voz-3','voz-4','voz-5','sfx-whoosh','sfx-pop','sfx-notif','sfx-done','sfx-logo'];

// ---------- audio ----------
function createSound(){
 let ctx=null,master=null,musicGain=null,music=null,voice=null,enabled=false,muted=false;const buffers={};
 const raw=Object.fromEntries(FILES.map(f=>[f,fetch(AUDIO+f+'.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)]));
 const decode=async f=>{if(buffers[f]!==undefined)return buffers[f];const data=await raw[f];if(!data||!ctx)return buffers[f]=null;try{return buffers[f]=await ctx.decodeAudioData(data.slice(0));}catch{return buffers[f]=null;}};
 const api={
  // Debe llamarse dentro del toque del usuario.
  unlock(){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ctx=new AC();ctx.resume?.();master=ctx.createGain();master.connect(ctx.destination);musicGain=ctx.createGain();musicGain.gain.value=0;musicGain.connect(master);enabled=true;FILES.forEach(decode);},
  get on(){return enabled&&!muted;},
  async startMusic(){if(!enabled)return;const b=await decode('musica');if(!b)return;window.__mjAudioLog?.push({name:'musica',gain:.34,t:performance.now()});music=ctx.createBufferSource();music.buffer=b;music.loop=true;music.connect(musicGain);music.start();musicGain.gain.setTargetAtTime(.34,ctx.currentTime,.6);},
  duck(on){if(!enabled||!musicGain)return;musicGain.gain.setTargetAtTime(on?.14:.34,ctx.currentTime,.25);},
  async play(name,{gain=1,offset=0}={}){if(!enabled)return 0;const b=await decode(name);if(!b)return 0;window.__mjAudioLog?.push({name,gain,t:performance.now()});const src=ctx.createBufferSource(),g=ctx.createGain();g.gain.value=gain;src.buffer=b;src.connect(g);g.connect(master);src.start(ctx.currentTime+offset);return b.duration;},
  // Reproduce una frase y espera a que termine (con la música bajada mientras habla).
  async say(n){if(!enabled)return;const b=await decode('voz-'+n);if(!b)return;api.stopVoice();api.duck(true);window.__mjAudioLog?.push({name:'voz-'+n,gain:1,t:performance.now()});const src=ctx.createBufferSource();src.buffer=b;src.connect(master);voice=src;const done=new Promise(r=>src.onended=r);src.start();await done;if(voice===src){voice=null;api.duck(false);}},
  stopVoice(){if(voice){try{voice.onended=null;voice.stop();}catch{}voice=null;}},
  voiceLength(n){return buffers['voz-'+n]?.duration||0;},
  toggleMute(){muted=!muted;if(master)master.gain.setTargetAtTime(muted?0:1,ctx.currentTime,.05);return muted;},
  async stop(){if(!ctx)return;try{master.gain.setTargetAtTime(0,ctx.currentTime,.25);setTimeout(()=>{try{music?.stop();ctx.close();}catch{}},900);}catch{}},
 };
 return api;
}

// ---------- efectos visuales ----------
function countUp(el,to,format=n=>String(n),ms=1200){if(!el)return;const from=Number(el.dataset.v||0);el.dataset.v=to;if(REDUCED||from===to){el.textContent=format(to);return;}const t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-k,3);el.textContent=format(Math.round(from+(to-from)*e));if(k<1)requestAnimationFrame(step);};requestAnimationFrame(step);}
function burst(layer,x,y,n=26,spread=160){if(REDUCED)return;for(let i=0;i<n;i++){const s=document.createElement('i');s.className='wl-spark';s.style.left=x+'px';s.style.top=y+'px';s.style.background=COLORS[i%COLORS.length];layer.append(s);const a=Math.random()*Math.PI*2,d=spread*(.4+Math.random()*.6);s.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d}px)) scale(0)`,opacity:0}],{duration:700+Math.random()*500,easing:'cubic-bezier(.1,.7,.3,1)'}).finished.then(()=>s.remove());}}
function confetti(layer){if(REDUCED)return;const w=innerWidth;for(let i=0;i<90;i++){const c=document.createElement('i');c.className='wl-confetti';c.style.left=Math.random()*w+'px';c.style.background=COLORS[i%COLORS.length];c.style.width=(6+Math.random()*6)+'px';c.style.height=(8+Math.random()*10)+'px';layer.append(c);const drift=(Math.random()-.5)*240,rot=(Math.random()-.5)*1080;c.animate([{transform:'translate(0,-20px) rotate(0)',opacity:1},{transform:`translate(${drift}px,${innerHeight+40}px) rotate(${rot}deg)`,opacity:.9}],{duration:2200+Math.random()*1800,delay:Math.random()*400,easing:'cubic-bezier(.25,.6,.4,1)'}).finished.then(()=>c.remove());}}

// ---------- iconos (sin emojis) ----------
const LOGO='<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="6" y="10" width="108" height="104" rx="30" fill="#8fbf95"/><rect x="6" y="4" width="108" height="104" rx="30" fill="#c8f26b"/><text x="60" y="78" text-anchor="middle" font-family="DM Sans,system-ui,sans-serif" font-size="58" font-weight="800" fill="#173a2c" letter-spacing="-4">mj</text></svg>';
const I={
 cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
 clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
 bell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15Z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
 play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5Z" fill="currentColor"/></svg>',
 sound:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4Z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
 mute:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4Z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/></svg>',
 arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 7l5 5-5 5"/></svg>',
};
const CAL_DAYS=['L','M','M','J','V','S','D'];

export async function playWelcome({name='',onNotifications}={}){
 if(document.querySelector('.wl-root'))return;
 const first=(name||'').trim().split(/\s+/)[0];
 const sound=createSound();
 const root=document.createElement('div');root.className='wl-root';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Bienvenida a Mi Jornada');
 root.innerHTML=`<div class="wl-sky" aria-hidden="true">${Array.from({length:40},()=>`<i style="left:${Math.random()*100}%;top:${Math.random()*70}%;animation-delay:-${(Math.random()*4).toFixed(1)}s"></i>`).join('')}</div>
 <div class="wl-glow" aria-hidden="true"></div>
 <button class="wl-mute" type="button" aria-label="Silenciar" hidden>${I.sound}</button>
 <button class="wl-skip" type="button" hidden>Saltar</button>
 <div class="wl-fx" aria-hidden="true"></div>
 <div class="wl-stage">
  <section class="wl-scene on" data-s="0"><div class="wl-logo wl-logo-gate">${LOGO}</div><p class="wl-kicker">Mi Jornada</p><h1 class="wl-gate-title">Tu tiempo, en orden</h1><div class="wl-actions"><button class="wl-btn" type="button" data-play>${I.play}<span>Comenzar</span></button><button class="wl-btn ghost" type="button" data-silent>Ver sin sonido</button></div><p class="wl-hint">Dura menos de 30 segundos. Sube el volumen.</p></section>
  <section class="wl-scene" data-s="1"><div class="wl-logo">${LOGO}</div><h1 class="wl-title">Hola${first?', '+esc(first):''}</h1><p class="wl-sub">Te damos la bienvenida a <b>Mi Jornada</b>.</p></section>
  <section class="wl-scene" data-s="2"><div class="wl-visual wl-mail"><div class="wl-envelope"><div class="wl-letter"><i></i><i></i><i></i></div><div class="wl-pocket"><span>Breik</span></div><div class="wl-flap"></div></div><div class="wl-cal">${CAL_DAYS.map((d,i)=>`<div class="wl-day"><b>${d}</b><i class="${i===1||i===5?'off':''}">${i===1||i===5?'Libre':['11–20','','13–22','11–20','12–21','','11–20'][i]}</i></div>`).join('')}</div></div><div class="wl-chip">${I.cal}<span>Turnos y marcas, automáticos</span></div><h2>Tus turnos llegan solos</h2><p>Desde tus correos de <b>Breik</b> y <b>GeoVictoria</b>.</p></section>
  <section class="wl-scene" data-s="3"><div class="wl-visual wl-hours"><svg class="wl-clock" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="#fffaf0" stroke="#d5bc83" stroke-width="6"/>${Array.from({length:12},(_,i)=>`<rect x="58.5" y="14" width="3" height="${i%3?6:10}" rx="1.5" fill="#9aa89c" transform="rotate(${i*30} 60 60)"/>`).join('')}<rect class="wl-hand-h" x="57" y="34" width="6" height="30" rx="3" fill="#2f5149"/><rect class="wl-hand-m" x="58" y="20" width="4" height="44" rx="2" fill="#c87379"/><circle cx="60" cy="60" r="5" fill="#2f5149"/></svg><div class="wl-stats"><div><span>Horas del mes</span><strong data-count="hours">0 h</strong></div><div><span>Horas extra por cobrar</span><strong data-count="money">$0</strong></div></div></div><div class="wl-chip">${I.clock}<span>Calculado por ti, al minuto</span></div><h2>Tus horas, calculadas</h2><p>Lo trabajado y tus horas extra, con su <b>pago estimado</b>.</p></section>
  <section class="wl-scene" data-s="4"><div class="wl-visual wl-phone"><div class="wl-device"><div class="wl-notch"></div><div class="wl-time">9:41</div><div class="wl-notif"><div class="wl-notif-icon">${LOGO}</div><div><b>Llegó tu horario</b><small>5 turnos desde el lunes. Toca para verlos.</small></div></div><div class="wl-notif wl-notif-2"><div class="wl-notif-icon">${LOGO}</div><div><b>Te falta marcar la salida</b><small>Turno de ayer: hay entrada pero no salida.</small></div></div></div></div><div class="wl-chip">${I.bell}<span>Avisos al celular</span></div><h2>Te avisamos</h2><p>Si llega un horario nuevo o se te olvida marcar.</p></section>
  <section class="wl-scene" data-s="5"><div class="wl-final"><div class="wl-big"><strong data-count="shifts">0</strong><span>turnos</span></div><div class="wl-plus">+</div><div class="wl-big"><strong data-count="marks">0</strong><span>marcas</span></div></div><h2 class="wl-final-title">Todo listo${first?', '+esc(first):''}</h2><p class="wl-final-sub">Ya está todo en tu espacio.</p><div class="wl-actions wl-end"><button class="wl-btn ghost" type="button" data-notify>${I.bell}<span>Activar avisos</span></button><button class="wl-btn" type="button" data-start><span>Empezar</span>${I.arrow}</button></div></section>
 </div>
 <div class="wl-progress" aria-hidden="true"><i></i></div>`;
 document.body.append(root);document.body.classList.add('wl-open');
 const $=s=>root.querySelector(s),fx=$('.wl-fx');
 let skipped=false,finished=false;
 const close=()=>{if(finished)return;finished=true;try{localStorage.setItem('mj-bienvenida-2','ok');}catch{}sound.stop();anim(root,[{opacity:1},{opacity:0}],{duration:500}).then(()=>{root.remove();document.body.classList.remove('wl-open');});};
 $('[data-start]').onclick=close;$('[data-notify]').onclick=()=>{close();onNotifications?.();};
 root.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
 $('.wl-mute').onclick=()=>{const m=sound.toggleMute();$('.wl-mute').innerHTML=m?I.mute:I.sound;$('.wl-mute').setAttribute('aria-label',m?'Activar sonido':'Silenciar');};
 anim(root,[{opacity:0},{opacity:1}],{duration:500});
 anim($('.wl-logo-gate'),[{transform:'scale(.6)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:700,easing:SPRING});
 if(!REDUCED)$('.wl-logo-gate').animate([{transform:'translateY(0)'},{transform:'translateY(-8px)'},{transform:'translateY(0)'}],{duration:2600,delay:700,iterations:Infinity,easing:'ease-in-out'});
 $('[data-play]').focus();

 // Pantalla inicial: el toque activa el audio (requisito de iPhone).
 const withSound=await new Promise(resolve=>{$('[data-play]').onclick=()=>{sound.unlock();resolve(true);};$('[data-silent]').onclick=()=>resolve(false);});
 $('.wl-skip').hidden=false;if(withSound)$('.wl-mute').hidden=false;
 sound.startMusic();
 const progress=$('.wl-progress i'),setProgress=n=>{progress.style.width=(n/5*100)+'%';};

 const show=async n=>{setProgress(n);const prev=root.querySelector('.wl-scene.on');if(prev){sound.play('sfx-whoosh',{gain:.45});await anim(prev,[{opacity:1,transform:'translateY(0) scale(1)',filter:'blur(0)'},{opacity:0,transform:'translateY(-26px) scale(.97)',filter:'blur(4px)'}],{duration:380,easing:'ease-in'});prev.classList.remove('on');}const s=root.querySelector(`[data-s="${n}"]`);s.classList.add('on');return s;};
 const texts=s=>{anim(s.querySelector('.wl-chip'),[{opacity:0,transform:'translateY(10px) scale(.95)'},{opacity:1,transform:'none'}],{duration:450,easing:SPRING});anim(s.querySelector('h2'),[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:500,delay:80});anim(s.querySelector('p'),[{opacity:0},{opacity:1}],{duration:500,delay:220});};
 // Cada escena dura lo que dure su frase (o un mínimo si no hay sonido).
 const scene=async(n,minMs,visual)=>{const voice=withSound?sound.say(n):wait(minMs);await Promise.all([voice,visual()]);await wait(350);};
 const liveCounts=()=>{const c=cloudState(),shifts=(c.shifts||[]).filter(x=>!x.off).length,marks=(c.marks||[]).length;countUp($('[data-count="shifts"]'),shifts);countUp($('[data-count="marks"]'),marks);};

 const finale=async()=>{const s=root.querySelector('[data-s="5"]');
  liveCounts();const timer=setInterval(()=>{if(finished)return clearInterval(timer);liveCounts();},900);
  const voice=withSound?sound.say(5):Promise.resolve();
  sound.play('sfx-done',{gain:.7});
  await Promise.all([...s.querySelectorAll('.wl-big')].map((b,i)=>anim(b,[{opacity:0,transform:'scale(.4) translateY(30px)'},{opacity:1,transform:'scale(1) translateY(0)'}],{duration:700,delay:i*160,easing:SPRING})));
  anim(s.querySelector('.wl-plus'),[{opacity:0,transform:'rotate(-180deg) scale(0)'},{opacity:1,transform:'rotate(0) scale(1)'}],{duration:600,easing:SPRING});
  confetti(fx);
  await anim(s.querySelector('.wl-final-title'),[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:500,delay:150});
  anim(s.querySelector('.wl-final-sub'),[{opacity:0},{opacity:1}],{duration:400});
  await anim(s.querySelector('.wl-end'),[{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:500,easing:SPRING});
  $('.wl-skip').hidden=true;s.querySelector('[data-start]').focus();await voice;
 };
 const skipTo=async()=>{if(skipped)return;skipped=true;sound.stopVoice();$('.wl-skip').hidden=true;await show(5);finale();};
 $('.wl-skip').onclick=skipTo;

 // Escena 1: el logo cae girando, rebota y explota en destellos.
 let s=await show(1);
 await scene(1,2600,async()=>{
  const logo=s.querySelector('.wl-logo');
  await anim(logo,[{transform:'translateY(-120vh) rotate(-540deg) scale(.6)',opacity:0},{transform:'translateY(18px) rotate(8deg) scale(1.05)',opacity:1,offset:.75},{transform:'translateY(0) rotate(0) scale(1)',opacity:1}],{duration:950,easing:'cubic-bezier(.3,.9,.4,1)'});
  if(skipped)return;sound.play('sfx-logo',{gain:.8});const r=logo.getBoundingClientRect();burst(fx,r.left+r.width/2,r.top+r.height/2,34,200);
  anim(logo,[{transform:'scale(1)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:500,easing:SPRING});
  await anim(s.querySelector('.wl-title'),[{opacity:0,transform:'translateY(24px)',filter:'blur(6px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:650});
  await anim(s.querySelector('.wl-sub'),[{opacity:0},{opacity:1}],{duration:500});
 });
 if(skipped)return;

 // Escena 2: el sobre se abre y los turnos vuelan al calendario.
 s=await show(2);texts(s);
 await scene(2,3800,async()=>{
  await anim(s.querySelector('.wl-envelope'),[{transform:'translateX(-60px) scale(.6)',opacity:0},{transform:'none',opacity:1}],{duration:550,easing:SPRING});
  await anim(s.querySelector('.wl-flap'),[{transform:'rotateX(0)'},{transform:'rotateX(180deg)',opacity:.85}],{duration:380});
  anim(s.querySelector('.wl-flap'),[{opacity:.85},{opacity:0}],{duration:250});
  await anim(s.querySelector('.wl-letter'),[{transform:'translateY(0)'},{transform:'translateY(-34px)'}],{duration:420,easing:SPRING});
  const env=s.querySelector('.wl-envelope').getBoundingClientRect();
  await Promise.all([...s.querySelectorAll('.wl-day')].map((d,i)=>{const b=d.getBoundingClientRect(),dx=env.left+env.width/2-(b.left+b.width/2),dy=env.top+env.height/2-(b.top+b.height/2);setTimeout(()=>sound.play('sfx-pop',{gain:.55}),REDUCED?0:120+i*140+420);return anim(d,[{transform:`translate(${dx}px,${dy}px) scale(.2) rotate(${(i%2?1:-1)*40}deg)`,opacity:0},{transform:'none',opacity:1}],{duration:650,delay:120+i*140,easing:SPRING});}));
 });
 if(skipped)return;

 // Escena 3: el reloj corre y los contadores suben.
 s=await show(3);texts(s);
 await scene(3,3600,async()=>{
  await anim(s.querySelector('.wl-clock'),[{transform:'scale(0) rotate(-90deg)'},{transform:'scale(1) rotate(0)'}],{duration:650,easing:SPRING});
  const spin=Math.max(2200,(sound.voiceLength(3)||3)*1000-900);
  s.querySelector('.wl-hand-m').animate([{transform:'rotate(0)'},{transform:'rotate(1440deg)'}],{duration:REDUCED?1:spin,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
  s.querySelector('.wl-hand-h').animate([{transform:'rotate(0)'},{transform:'rotate(120deg)'}],{duration:REDUCED?1:spin,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
  const c=cloudState(),ym=new Date().toISOString().slice(0,7),extras=(c.overtime||[]).filter(x=>(x.status||'registered')!=='paid'),rate=c.settings?.overtimeRate??5000;
  const monthHours=Math.round((c.shifts||[]).filter(x=>!x.off&&x.date.startsWith(ym)).length*8.5)||168,money=Math.round(extras.reduce((n,x)=>n+x.minutes,0)*rate/60)||22500;
  countUp(s.querySelector('[data-count="hours"]'),monthHours,n=>n+' h',spin);countUp(s.querySelector('[data-count="money"]'),money,n=>'$'+n.toLocaleString('es-CL'),spin);
  await Promise.all([...s.querySelectorAll('.wl-stats>div')].map((d,i)=>anim(d,[{opacity:0,transform:'translateX(30px)'},{opacity:1,transform:'none'}],{duration:550,delay:200+i*150,easing:SPRING})));
 });
 if(skipped)return;

 // Escena 4: el teléfono recibe notificaciones.
 s=await show(4);texts(s);
 await scene(4,3600,async()=>{
  await anim(s.querySelector('.wl-device'),[{transform:'translateY(80px) rotate(-8deg)',opacity:0},{transform:'rotate(-4deg)',opacity:1}],{duration:650,easing:SPRING});
  sound.play('sfx-notif',{gain:.8});
  await anim(s.querySelector('.wl-notif'),[{transform:'translateY(-90px) scale(.9)',opacity:0},{transform:'none',opacity:1}],{duration:600,easing:SPRING});
  s.querySelector('.wl-device').animate([{transform:'rotate(-4deg)'},{transform:'rotate(-1deg)'},{transform:'rotate(-7deg)'},{transform:'rotate(-4deg)'}],{duration:REDUCED?1:350,iterations:2});
  await wait(700);sound.play('sfx-notif',{gain:.6});
  await anim(s.querySelector('.wl-notif-2'),[{transform:'translateY(-90px) scale(.9)',opacity:0},{transform:'none',opacity:1}],{duration:600,easing:SPRING});
 });
 if(skipped)return;

 // Escena 5: resultado con datos reales, confeti y la última frase.
 skipped=true;$('.wl-skip').hidden=true;
 await show(5);finale();
}

// Se muestra una sola vez por dispositivo (en la demo, una vez por sesión del navegador).
export function maybeWelcome(opts){
 let seen=false,demo=false;try{demo=sessionStorage.getItem('mj-demo')==='1';seen=demo?sessionStorage.getItem('mj-bienvenida-demo')==='ok':localStorage.getItem('mj-bienvenida-2')==='ok';if(demo)sessionStorage.setItem('mj-bienvenida-demo','ok');}catch{}
 if(!seen)playWelcome(opts);
}
