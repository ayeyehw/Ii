const companion=document.createElement('aside');companion.className='mascot';companion.setAttribute('aria-label','Mimikyu te saluda');
companion.innerHTML='<div class="mascot-bubble" role="status">¡Hola! Soy Mimikyu.<br><span>Vamos paso a paso con tu semana.</span></div><button class="mascot-close" aria-label="Ocultar Mimikyu">×</button><button class="mascot-character" aria-label="Saludar a Mimikyu"><img src="./mimikyu.png" alt="Mimikyu" width="96" height="96" draggable="false"></button>';
document.body.append(companion);let timer;
function greet(){companion.classList.remove('greeting');void companion.offsetWidth;companion.classList.add('greeting');clearTimeout(timer);timer=setTimeout(()=>companion.classList.remove('greeting'),7000);}
companion.querySelector('.mascot-character').onclick=greet;companion.querySelector('.mascot-close').onclick=()=>{clearTimeout(timer);companion.remove();};
greet();window.addEventListener('pageshow',event=>{if(event.persisted&&companion.isConnected)greet();});
