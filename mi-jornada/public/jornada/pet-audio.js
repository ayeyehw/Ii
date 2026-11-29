let context,enabled=false;
export function enableAudio(value){enabled=value;try{if(value){context??=new (window.AudioContext||window.webkitAudioContext)();context.resume();}}catch{enabled=false;}}
export function gameSound(kind='select'){
 if(!enabled||!context)return;try{const now=context.currentTime;const notes={select:[440,660],hover:[880],eat:[280,350,420],bath:[600,850,1100],pet:[523,659,784],sleep:[392,330,262],wake:[262,392,523],reward:[523,659,784,1046],error:[170,130],chicken:[1000,260]}[kind]||[440,660];
 notes.forEach((f,i)=>{const o=context.createOscillator(),g=context.createGain();o.type=kind==='chicken'?'sawtooth':'sine';o.frequency.setValueAtTime(f,now+i*.075);if(kind==='chicken')o.frequency.exponentialRampToValueAtTime(f*.7,now+i*.075+.1);g.gain.setValueAtTime(0,now+i*.075);g.gain.linearRampToValueAtTime(kind==='hover'?.015:.045,now+i*.075+.008);g.gain.exponentialRampToValueAtTime(.001,now+i*.075+.15);o.connect(g);g.connect(context.destination);o.start(now+i*.075);o.stop(now+i*.075+.16);});}catch{}
}
document.addEventListener('click',event=>{if(event.target.closest('button,a')&&!event.target.closest('.pet-game'))gameSound('select');});
