import * as THREE from './vendor/three/three.module.min.js';
import {GLTFLoader} from './vendor/three/loaders/GLTFLoader.js';
let current;
const durations={burger:6000,mule:6000,bath:8000,pet:4000,play:6000,sleep:4000,wake:4000,refuse:2200,joy:2800,dance:6000,'game-finish':2800,buy:2500,equip:2500};
export async function mountPet3D(host,onPet){
 current?.dispose();
 const stage=document.createElement('div');stage.className='capri-model-stage';host.append(stage);
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 stage.append(renderer.domElement);renderer.domElement.tabIndex=0;renderer.domElement.setAttribute('role','button');renderer.domElement.setAttribute('aria-label','Capri en 3D. Arrastra para girar. Pulsa para acariciar.');
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-2,2,2,-2,.1,40);camera.position.set(0,1.7,8);camera.lookAt(0,1.65,0);
 scene.add(new THREE.HemisphereLight(0xe1e7e5,0x333049,1.5));
 for(const [color,power,x,y,z] of [[0xffe0c5,2,-3,5,6],[0x9fc9ff,1.3,4,3,4],[0xff2878,1.1,0,3,-4]]){const light=new THREE.DirectionalLight(color,power);light.position.set(x,y,z);scene.add(light);}
 const actor=new THREE.Group();scene.add(actor);const hats=new THREE.Group();actor.add(hats);let hatId='';
 function wardrobe(id){if(id===hatId)return;hatId=id;for(const o of [...hats.children]){o.geometry?.dispose();o.material?.dispose();hats.remove(o);}const add=(g,x,y,z,color=0xa7e7cc)=>{const o=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color,roughness:.55}));o.position.set(x,y,z);hats.add(o);return o;};if(id==='crown'){add(new THREE.CylinderGeometry(.24,.23,.09,12),0,3.21,0,0xe5c480);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;add(new THREE.ConeGeometry(.055,.15,4),Math.cos(a)*.20,3.31,Math.sin(a)*.20,0xe5c480);}}if(id==='party'){add(new THREE.ConeGeometry(.20,.44,12),0,3.35,0,0xe58eb9);add(new THREE.SphereGeometry(.045,10,8),0,3.59,0);}if(id==='bow'){const l=add(new THREE.ConeGeometry(.10,.16,3),.33,2.99,.18,0xa7e7cc);l.rotation.z=Math.PI/2;const r=add(new THREE.ConeGeometry(.10,.16,3),.48,2.99,.18,0xa7e7cc);r.rotation.z=-Math.PI/2;add(new THREE.SphereGeometry(.045,10,8),.405,2.99,.18);}if(id==='glasses'){for(const x of [-.13,.13])add(new THREE.TorusGeometry(.09,.012,6,18),x,2.73,.32,0xa9e7ee);add(new THREE.BoxGeometry(.10,.012,.012),0,2.73,.32,0xa9e7ee);}}
 const ring=new THREE.Mesh(new THREE.RingGeometry(.58,.61,48),new THREE.MeshBasicMaterial({color:0xb1e7d4,transparent:true,opacity:.46,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.004;scene.add(ring);
 let clockSecond=-1;let dead=false,frame=0,last=0,yaw=-.30,state={},action='',started=0,ms=0,resolveAction,pointer=null,model=null,teleportAt=-10000,zone='',scrubAt=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const resize=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);const span=4.1;camera.top=span/2;camera.bottom=-span/2;camera.left=-span*w/h/2;camera.right=span*w/h/2;camera.updateProjectionMatrix();};
 const observer=new ResizeObserver(resize);observer.observe(stage);resize();
 const dispose=()=>{if(dead)return;dead=true;cancelAnimationFrame(frame);observer.disconnect();mutation.disconnect();resolveAction?.();scene.traverse(o=>{o.geometry?.dispose();for(const m of (Array.isArray(o.material)?o.material:o.material?[o.material]:[])){for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose();}});renderer.dispose();stage.remove();};
 const mutation=new MutationObserver(()=>{if(!host.isConnected)dispose();});mutation.observe(host,{childList:true});
 const api={setState(value){state=value||{};wardrobe(state.hat||'none');},setZone(value){if(value!==zone){zone=value;teleportAt=performance.now();}},scrub(){scrubAt=performance.now();},act(value){resolveAction?.();action=value;started=performance.now();ms=durations[value]||2500;return new Promise(resolve=>resolveAction=resolve);},dispose};current=api;
 try{
  const gltf=await new GLTFLoader().loadAsync('./models/capri-v2.glb?v=corner-fang1');model=gltf.scene;
  if(dead||!host.isConnected){model.traverse(o=>{o.geometry?.dispose();if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();});dispose();return;}
  actor.add(model);model.updateMatrixWorld(true);let box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3());
  model.scale.multiplyScalar(3.25/Math.max(size.y,.01));model.updateMatrixWorld(true);box=new THREE.Box3().setFromObject(model);const center=box.getCenter(new THREE.Vector3());model.position.add(new THREE.Vector3(-center.x,-box.min.y,-center.z));
  host.classList.add('is-3d-ready');host.querySelector('.pet3d-loading')?.remove();
 }catch(error){dispose();throw Error('No se pudo cargar la nueva Capri 3D. Revisa tu conexión y vuelve a entrar.');}
 const ray=new THREE.Raycaster();
 renderer.domElement.onpointerdown=e=>{pointer={x:e.clientX,y:e.clientY,yaw};renderer.domElement.setPointerCapture(e.pointerId);};
 renderer.domElement.onpointermove=e=>{if(pointer)yaw=pointer.yaw+(e.clientX-pointer.x)*.009;};
 renderer.domElement.onpointerup=e=>{if(!pointer)return;const click=Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)<7;pointer=null;if(click){const r=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);if(ray.intersectObject(model,true).length)onPet?.();}};
 renderer.domElement.onpointercancel=()=>pointer=null;
 renderer.domElement.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();yaw+=e.key==='ArrowLeft'?.15:-.15;}if(e.key==='Enter'||e.key===' '){e.preventDefault();onPet?.();}};
 function draw(now){
  if(dead)return;if(!host.isConnected){dispose();return;}frame=requestAnimationFrame(draw);if(document.hidden||now-last<32)return;last=now;
  const second=Math.floor(Date.now()/1000);if(second!==clockSecond){clockSecond=second;const stamp=new Date(),clock=document.getElementById('capriLocalClock'),date=document.getElementById('capriLocalDate');if(clock)clock.textContent=stamp.toLocaleTimeString('es-CL',{timeZone:'America/Santiago',hour12:false});if(date)date.textContent=stamp.toLocaleDateString('es-CL',{timeZone:'America/Santiago'});}
  const elapsed=now-started,t=ms?Math.min(1,elapsed/ms):1,active=action&&t<1;
  actor.rotation.set(0,yaw,0);actor.position.set(0,0,0);actor.scale.set(1,1,1);
  if(!reduced){actor.position.y=Math.sin(now*.0018)*.018;if(active){
   if(['joy','play','game-finish'].includes(action))actor.position.y+=Math.abs(Math.sin(elapsed*.007))*.13;
   if(action==='dance'){actor.rotation.y+=Math.sin(elapsed*.004)*.5;actor.rotation.z=Math.sin(elapsed*.006)*.045;}
   if(['pet','burger','mule'].includes(action))actor.rotation.z=Math.sin(elapsed*.003)*.025;
   if(action==='refuse')actor.rotation.y+=Math.sin(elapsed*.018)*.13;
   if(action==='bath'||now-scrubAt<150)actor.rotation.z=Math.sin(now*.02)*.018;
  }
  const tp=(now-teleportAt)/650;if(tp>=0&&tp<1){actor.scale.y=Math.max(.02,Math.abs(tp*2-1));ring.material.opacity=.9;}
  else ring.material.opacity=state.asleep ? .18 : .46;
  }
  if(state.asleep){actor.rotation.z=-.045;actor.position.y-=.06;}
  if(action&&t>=1){action='';resolveAction?.();resolveAction=null;}
  renderer.render(scene,camera);
 }
 frame=requestAnimationFrame(draw);return api;
}
