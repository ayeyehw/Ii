// Escena de Navidad: noche de invierno con cordillera, bosque, luna y nieve en capas.
// Solo decorativa: no intercepta interacción y respeta prefers-reduced-motion (ver christmas.css).
// Temporada: del 15 de noviembre al 6 de enero (hora de Chile). Fuera de esas fechas se quita sola.
const xmasDay=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santiago',month:'2-digit',day:'2-digit'}).format(new Date()).replace('/','-');
const inSeason=xmasDay>='11-15'||xmasDay<='01-06';
if(!inSeason){document.querySelector('link[href*="christmas.css"]')?.remove();}
else if(!document.getElementById('christmasBackdrop')){
 // Aleatorio con semilla: la escena es siempre la misma.
 let seed=1225;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const r=(a,b)=>a+rnd()*(b-a),f=n=>n.toFixed(1);

 // ---------- cielo ----------
 const stars=Array.from({length:70},(_,i)=>{const big=i%9===0;return `<i class="xmas-star${big?' is-big':''}" style="left:${f(r(0,100))}%;top:${f(r(0,58))}%;--tw:${f(r(2.5,6))}s;--d:-${f(r(0,6))}s;--s:${big?3:f(r(1,2))}px"></i>`;}).join('');

 // ---------- cordillera (lejana) ----------
 const mountains=`<svg class="xmas-layer xmas-mountains" viewBox="0 0 1440 360" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="xmMount" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b5553"/><stop offset="1" stop-color="#173a3c"/></linearGradient></defs>
 <path fill="url(#xmMount)" d="M0 250 L90 190 L150 214 L250 128 L330 196 L410 150 L470 176 L560 92 L650 170 L720 140 L800 188 L880 110 L960 166 L1040 124 L1120 190 L1200 136 L1290 182 L1370 150 L1440 176 V360 H0Z"/>
 <path fill="#e8f1ea" opacity=".55" d="M250 128 L226 148 L242 146 L252 156 L262 146 L276 150 Z M560 92 L526 124 L546 120 L560 134 L574 120 L592 126 Z M880 110 L852 136 L870 132 L882 144 L894 132 L910 136 Z M1040 124 L1018 146 L1034 142 L1044 152 L1056 142 L1068 146 Z M1200 136 L1178 156 L1194 152 L1204 162 L1214 152 L1226 156 Z"/></svg>`;

 // ---------- bosque (medio) ----------
 const pine=(x,base,h,shade,lights)=>{const w=h*.42,t=[];for(let k=0;k<3;k++){const top=base-h+k*h*.26,bot=base-h*.18+k*h*.06,ww=w*(.55+k*.25);t.push(`M${f(x)} ${f(top)} L${f(x-ww)} ${f(bot)} L${f(x+ww)} ${f(bot)}Z`);}let dots='';if(lights){for(let k=0;k<4;k++){dots+=`<circle class="xmas-twinkle" cx="${f(x+r(-w*.5,w*.5))}" cy="${f(base-h*r(.25,.75))}" r="1.6" style="--d:-${f(r(0,4))}s"/>`;}}return `<path fill="${shade}" d="${t.join(' ')}"/><rect x="${f(x-2)}" y="${f(base-h*.2)}" width="4" height="${f(h*.2)}" fill="#0f2a2c"/>${dots}`;};
 let forest='';for(let x=-20;x<1470;x+=r(26,46)){const h=r(70,130),base=318+r(-6,6);forest+=pine(x,base,h,rnd()<.5?'#103b37':'#0d332f',rnd()<.28);}
 const woods=`<svg class="xmas-layer xmas-forest" viewBox="0 0 1440 360" preserveAspectRatio="xMidYMax slice"><g fill="#f0cf86">${forest}</g><path fill="#0f3236" d="M0 300 Q360 280 720 298 T1440 292 V360 H0Z"/></svg>`;

 // ---------- suelo nevado (primer plano) ----------
 const ground=`<svg class="xmas-layer xmas-ground" viewBox="0 0 1440 200" preserveAspectRatio="xMidYMax slice"><path fill="#3f625d" d="M0 120 Q240 92 520 112 T1040 104 T1440 116 V200 H0Z"/><path fill="#8fb0a6" opacity=".35" d="M0 120 Q240 92 520 112 T1040 104 T1440 116 V122 Q1040 110 780 116 T0 126Z"/><path fill="#4d716a" d="M0 158 Q300 132 640 150 T1440 146 V200 H0Z"/><path fill="#a9c6bc" opacity=".3" d="M0 158 Q300 132 640 150 T1440 146 V151 Q1000 142 640 156 T0 163Z"/></svg>`;

 // ---------- árboles decorados de los lados ----------
 const tree=`<svg viewBox="0 0 200 300" fill="none"><ellipse cx="100" cy="286" rx="84" ry="10" fill="#dbe9e2" opacity=".18"/><path d="M88 240h24v44H88z" fill="#7a5a3f"/>
 <path d="M100 28 L150 104 H124 L166 168 H136 L184 244 H16 L64 168 H34 L76 104 H50 Z" fill="#174f47"/>
 <path d="M100 28 L124 64 L100 58 Z M100 28 L76 64 L100 58 Z" fill="#225d52"/>
 <path d="M54 104 Q100 116 146 104 L150 104 Q100 124 50 104Z M38 168 Q100 182 162 168 L166 168 Q100 190 34 168Z M20 244 Q100 260 180 244 L184 244 Q100 268 16 244Z" fill="#e8f1ea" opacity=".75"/>
 <path d="M66 96 C90 110 116 110 138 98 M50 158 C86 176 122 176 152 160 M32 232 C78 252 126 252 170 234" stroke="#e3bd78" stroke-width="2.5" stroke-linecap="round"/>
 <g class="xmas-ornaments"><circle cx="78" cy="102" r="5.5" fill="#c87379"/><circle cx="122" cy="104" r="5" fill="#e5b663"/><circle cx="62" cy="164" r="6" fill="#e5b663"/><circle cx="104" cy="172" r="6" fill="#9cd9be"/><circle cx="142" cy="164" r="6" fill="#c87379"/><circle cx="48" cy="238" r="6.5" fill="#9cd9be"/><circle cx="92" cy="246" r="6.5" fill="#c87379"/><circle cx="136" cy="244" r="6.5" fill="#e5b663"/></g>
 <g class="xmas-star-top"><circle cx="100" cy="22" r="16" fill="#f5d78e" opacity=".22"/><path d="m100 6 4.4 12.2 13 .3-10.3 7.9 3.7 12.4L100 31.4l-10.8 7.4 3.7-12.4-10.3-7.9 13-.3Z" fill="#f5d78e"/></g></svg>`;

 // ---------- guirnalda colgante ----------
 const W=1440,points=[];for(let x=0;x<=W;x+=120)points.push(x);
 let garland='',bulbs='',sprigs='';
 points.slice(0,-1).forEach((x,i)=>{const mid=x+60,sag=26;garland+=`M${x} 6 Q${mid} ${6+sag*2} ${x+120} 6 `;sprigs+=`<path d="M${x-8} 6 l8-5 l8 5 l-8 4Z" fill="#448c6d"/>`;for(let k=1;k<=3;k++){const t=k/4,bx=x+120*t,by=6+2*sag*2*t*(1-t);const c=['#efd59a','#df8c8e','#9cd9be'][(i+k)%3];bulbs+=`<g class="xmas-bulb" style="--d:-${f((i*3+k)*.37)}s;color:${c}"><rect x="${f(bx-1.5)}" y="${f(by)}" width="3" height="3" fill="#2f5f56"/><ellipse cx="${f(bx)}" cy="${f(by+7)}" rx="3.6" ry="5" fill="${c}"/></g>`;}});
 const lights=`<svg class="xmas-garland" viewBox="0 0 ${W} 70" preserveAspectRatio="none"><path d="${garland}" stroke="#2f5f56" stroke-width="2" fill="none"/>${sprigs}${bulbs}</svg>`;

 // ---------- nieve en tres profundidades ----------
 const flakes=(n,cls,size,dur,op)=>Array.from({length:n},()=>`<i class="${cls}" style="--x:${f(r(0,100))}%;--size:${f(r(size[0],size[1]))}px;--duration:${f(r(dur[0],dur[1]))}s;--delay:-${f(r(0,dur[1]))}s;--drift:${f(r(-40,40))}px;--o:${op}"></i>`).join('');
 const snow=`<div class="xmas-snow">${flakes(22,'far',[1.2,2],[22,30],.35)}${flakes(16,'mid',[2,3.2],[14,20],.5)}${flakes(8,'near',[3.5,5],[9,13],.6)}</div>`;

 const backdrop=document.createElement('div');backdrop.id='christmasBackdrop';backdrop.setAttribute('aria-hidden','true');
 backdrop.innerHTML=`<div class="xmas-sky">${stars}<span class="xmas-shooting"></span></div><div class="xmas-moon"></div>${mountains}${woods}${ground}<div class="xmas-tree tree-left">${tree}</div><div class="xmas-tree tree-right">${tree}</div>`;
 const atmosphere=document.createElement('div');atmosphere.id='christmasAtmosphere';atmosphere.setAttribute('aria-hidden','true');
 atmosphere.innerHTML=snow; // la guirnalda la dibuja christmas-fx.js
 document.body.prepend(backdrop,atmosphere);
}
// Efectos interactivos (nieve acumulada, aurora, trineo, destellos, cuenta regresiva).
if(inSeason)import('./christmas-fx.js?v=5');
