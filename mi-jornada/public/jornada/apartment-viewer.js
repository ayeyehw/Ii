import {apartmentActors} from './apartment-scene.js';
import {createCyberProp,disposeProp} from './cyber-props.js';
import {validateDecorPosition} from './cyber-catalog.mjs';
import * as THREE from './vendor/three/three.module.min.js';
import {GLTFLoader} from './vendor/three/loaders/GLTFLoader.js';
let current;
const DURATION={burger:6000,mule:6000,bath:8000,pet:4000,play:6000,sleep:4000,wake:4000,joy:2800,dance:6000,refuse:2000,buy:2200,equip:2200,'game-finish':2800};
const ANCHORS={cocina:[-2.45,.12,1.7],cuidados:[-.6,.12,-.4],terminal:[1.25,.12,1.8],juegos:[2.1,.12,.1],tienda:[.1,.12,-1.7],reacciones:[0,.12,0]};
const POINTS=[['cocina','Cocina',[-3.25,1.15,.9]],['cuidados','Descanso',[-1.9,.95,-1.55]],['terminal','Terminal',[2.7,1.3,2.55]],['juegos','Arcade',[3.15,1.8,.5]]];
export async function mountPet3D(host,onPet,options={}){
 current?.dispose();const stage=document.createElement('div');stage.className='apartment-stage';
 const loading=document.createElement('div');loading.className='apartment-loading';loading.innerHTML='<span class="apartment-loading-orbit"></span><strong>Abriendo tu refugio</strong><small>Departamento 3D · Capri 2D</small>';
 stage.append(loading);host.append(stage);
 const renderer=new THREE.WebGLRenderer({alpha:false,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.4));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
 renderer.setClearColor(0x0a1420);stage.append(renderer.domElement);renderer.domElement.tabIndex=0;renderer.domElement.setAttribute('aria-label','Tu departamento 3D con Capri 2D. Toca el suelo para teletransportarla o un mueble para interactuar. Arrastra para mirar.');
 const scene=new THREE.Scene(),decorRoot=new THREE.Group(),headwear=new THREE.Group();scene.add(decorRoot);let decorData={},decorKey='',hatKey='',placement=null,ghost=null,placingBusy=false;
 const placementBar=document.createElement('div');placementBar.className='apartment-placement';placementBar.hidden=true;placementBar.innerHTML='<span></span><button data-place-action="rotate">↻ Girar</button><button data-place-action="cancel">Cancelar</button><button data-place-action="save">Colocar aquí</button>';stage.append(placementBar);
 function clearPlacement(){if(ghost){scene.remove(ghost);disposeProp(ghost);ghost=null;}placement=null;placementBar.hidden=true;decorRoot.children.forEach(o=>o.visible=true);}
 function updatePlacement(){if(!placement)return;try{validateDecorPosition(placement.id,placement,decorData);placement.error='';}catch(e){placement.error=e.message;}ghost.position.set(placement.x,.07,placement.z);ghost.rotation.y=placement.rotation*Math.PI/2;ghost.traverse(o=>{if(o.material){o.material.transparent=true;o.material.opacity=.52;o.material.depthWrite=false;o.material.emissive?.setHex(placement.error?0xa12b44:0x2a9c7a);}});placementBar.querySelector('span').textContent=placement.error||'Toca una baldosa y confirma la posición.';placementBar.querySelector('[data-place-action=save]').disabled=!!placement.error||placingBusy;}
 function syncDecor(value){const key=JSON.stringify(value||{});if(key===decorKey)return;decorKey=key;decorData=value||{};for(const o of [...decorRoot.children]){decorRoot.remove(o);disposeProp(o);}for(const [id,pos] of Object.entries(decorData)){const prop=createCyberProp(id);prop.userData.decorId=id;prop.position.set(pos.x,.07,pos.z);prop.rotation.y=pos.rotation*Math.PI/2;decorRoot.add(prop);}}
 function wardrobe(id){if(id===hatKey)return;hatKey=id;for(const o of [...headwear.children]){headwear.remove(o);disposeProp(o);}if(id&&id!=='none'){const hat=createCyberProp(id);hat.scale.setScalar(.38);hat.position.set(0,1.84,.04);headwear.add(hat);}}
 const camera=new THREE.OrthographicCamera(-7,7,7,-7,.1,100);
 scene.add(new THREE.HemisphereLight(0xa5c8da,0x29213a,1.1));
 for(const [color,power,p] of [[0xffd6a0,2.2,[-3,7,5]],[0x5abfff,1.2,[5,5,4]],[0xff3785,1.0,[2,4,-3]]]){const l=new THREE.DirectionalLight(color,power);l.position.set(...p);scene.add(l);}
 const pink=new THREE.PointLight(0xff207b,18,7,2);pink.position.set(2.8,2.4,-2.8);scene.add(pink);
 const blue=new THREE.PointLight(0x1baaff,14,6,2);blue.position.set(2.9,1.2,2.6);scene.add(blue);
 const controls=document.createElement('div');controls.className='apartment-camera-controls';controls.innerHTML='<button type="button" data-camera="home" aria-label="Ver todo el departamento">⌂</button><button type="button" data-camera="capri">Ver a Capri</button><button type="button" data-camera="in" aria-label="Acercar">+</button><button type="button" data-camera="out" aria-label="Alejar">−</button>';stage.append(controls);
 const hint=document.createElement('div');hint.className='apartment-hint';hint.textContent='Toca el suelo para llamar a Capri · arrastra para mirar';stage.append(hint);
 const spots=POINTS.map(([zone,label,p])=>{const b=document.createElement('button');b.className='apartment-spot';b.textContent=label;b.setAttribute('aria-label',label+' · interactuar');b.onclick=()=>choose(zone);stage.append(b);return {button:b,point:new THREE.Vector3(...p),zone};});
 let dead=false,frame=0,last=0,room=null,capri=null,portrait=null,mixer=null,state={},locked=false,zone='',focusedUntil=0,manualTarget=null,jumpAt=-10000,zoom=1,azimuth=Math.atan2(12,15),focus=false,pointer=null,action='',actionAt=0,actionMs=0,resolveAction,clockSecond=-1,scrubAt=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,ray=new THREE.Raycaster(),target=new THREE.Vector3(0,1.0,0),desired=new THREE.Vector3(0,1,0),capriWorld=new THREE.Vector3();
 const packageMesh=new THREE.Mesh(new THREE.BoxGeometry(.18,.18,.18),new THREE.MeshStandardMaterial({color:0xbce9cb,emissive:0x206458,emissiveIntensity:.5}));packageMesh.visible=false;scene.add(packageMesh);
 const disposeObject=o=>{o.traverse?.(child=>{child.geometry?.dispose();for(const m of Array.isArray(child.material)?child.material:child.material?[child.material]:[]){for(const t of Object.values(m))if(t?.isTexture)t.dispose();m.dispose();}});};
 function dispose(){if(dead)return;dead=true;cancelAnimationFrame(frame);resizeObserver.disconnect();clearPlacement();mixer?.stopAllAction();resolveAction?.();disposeObject(scene);renderer.dispose();stage.remove();}
 function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);const aspect=w/h,span=Math.max(8.8,11.6/aspect)/zoom;camera.top=span/2;camera.bottom=-span/2;camera.left=-span*aspect/2;camera.right=span*aspect/2;camera.updateProjectionMatrix();}
 const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(stage);resize();
 function speak(message){hint.textContent=message;}
 function teleport(point){if(!capri||locked||state.asleep)return;manualTarget=new THREE.Vector3(...point);jumpAt=performance.now();focusedUntil=performance.now()+13000;}
 function choose(value){if(locked)return;options.onZone?.(value);api.setZone(value);}
 const api={placeItem(id){if(!capri)return;clearPlacement();const pos=decorData[id]||{x:.5,z:1,rotation:0};placement={id,...pos};ghost=createCyberProp(id);scene.add(ghost);const original=decorRoot.children.find(o=>o.userData.decorId===id);if(original)original.visible=false;placementBar.hidden=false;focus=false;zoom=1;resize();updatePlacement();},acceptDrop(x,y){if(!capri)return false;const r=renderer.domElement.getBoundingClientRect(),p=capri.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0,.8,0)).project(camera);return Math.hypot(x-(r.left+(p.x*.5+.5)*r.width),y-(r.top+(-p.y*.5+.5)*r.height))<85;},setState(value){state=value||{};syncDecor(state.decor);wardrobe(state.hat||'none');if(state.asleep&&!manualTarget)manualTarget=new THREE.Vector3(...ANCHORS.cuidados);if(portrait?.material)portrait.material.opacity=state.asleep ? .6 : 1;const colors={lavender:0xff287d,mint:0x29ffaa,sunset:0xff713d,midnight:0x408dff};pink.color.setHex(colors[state.room]||colors.lavender);},setInteractionLocked(value){locked=!!value;spots.forEach(s=>s.button.disabled=locked);},setZone(value){if(zone===value)return;zone=value;if(ANCHORS[value])teleport(ANCHORS[value]);spots.forEach(s=>s.button.classList.toggle('active',s.zone===value));},scrub(){scrubAt=performance.now();},act(value){resolveAction?.();action=value;actionAt=performance.now();actionMs=DURATION[value]||2500;focusedUntil=actionAt+actionMs+500;return new Promise(resolve=>resolveAction=resolve);},dispose};current=api;
 try{
  const gltf=await new GLTFLoader().loadAsync('./models/apartment-capri-2d.glb?v=afterhours1');room=gltf.scene;if(dead||!host.isConnected){disposeObject(room);dispose();return;}
  scene.add(room);({capri,portrait}=apartmentActors(gltf));
  if(!capri||!portrait)throw Error('La escena no contiene la Capri 2D esperada.');
  portrait.add(headwear);portrait.material.depthWrite=false;portrait.renderOrder=4;
  if(gltf.animations.length){mixer=new THREE.AnimationMixer(room);mixer.clipAction(gltf.animations[0]).play();}
  loading.remove();host.querySelector('.pet3d-loading')?.remove();host.classList.add('is-3d-ready');
 }catch(e){dispose();console.error('Departamento 3D:',e);throw Error('No pudimos abrir el departamento: '+e.message);}
 controls.onclick=e=>{const type=e.target.closest('[data-camera]')?.dataset.camera;if(!type)return;if(type==='home'){focus=false;zoom=1;azimuth=Math.atan2(12,15);}if(type==='capri'){focus=!focus;zoom=focus?1.55:1;}if(type==='in')zoom=Math.min(2,zoom+.2);if(type==='out')zoom=Math.max(.75,zoom-.2);resize();};
 renderer.domElement.onpointerdown=e=>{pointer={x:e.clientX,y:e.clientY,a:azimuth};renderer.domElement.setPointerCapture(e.pointerId);};
 function placeAt(e){const r=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);const hits=ray.intersectObject(room,true).filter(h=>/Suelo|Plataforma/.test(h.object.name));if(hits.length){placement.x=Math.round(hits[0].point.x*2)/2;placement.z=Math.round(hits[0].point.z*2)/2;updatePlacement();}}
 placementBar.onclick=async e=>{const action=e.target.closest('[data-place-action]')?.dataset.placeAction;if(!action||placingBusy)return;if(action==='cancel'){clearPlacement();return;}if(action==='rotate'){placement.rotation=(placement.rotation+1)%4;updatePlacement();return;}if(action==='save'&&!placement.error){placingBusy=true;updatePlacement();try{await options.onDecorCommit?.({item:placement.id,position:{x:placement.x,z:placement.z,rotation:placement.rotation}});clearPlacement();}catch(e){speak(e.message);}finally{placingBusy=false;updatePlacement();}}};
 renderer.domElement.onpointermove=e=>{if(placement){placeAt(e);return;}if(pointer)azimuth=Math.max(.36,Math.min(1.12,pointer.a-(e.clientX-pointer.x)*.0025));};
 renderer.domElement.onpointerup=e=>{if(!pointer)return;const click=Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)<7;pointer=null;if(!click||locked)return;if(placement){placeAt(e);return;}const r=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);const hits=ray.intersectObject(room,true);if(!hits.length)return;const hit=hits.find(h=>!h.object.name.includes('Fragmento')&&!h.object.name.includes('Aro'));if(!hit)return;let p=hit.object;while(p){if(p===capri){onPet?.();return;}p=p.parent;}const name=hit.object.name;if(/Cocina|Hervidor|Vaso/.test(name)){choose('cocina');return;}if(/Sofá|Cama|Almohada|Puf/.test(name)){choose('cuidados');return;}if(/Terminal/.test(name)){choose('terminal');return;}if(/Arcade/.test(name)){choose('juegos');return;}if(/Suelo|Plataforma/.test(name)&&Math.abs(hit.point.x)<3.65&&Math.abs(hit.point.z)<3.65){if(state.asleep){speak('Capri está descansando. Despiértala antes de llamarla.');return;}teleport([hit.point.x,.12,hit.point.z]);speak('Aquí estoy. ¿Qué hacemos?');}};
 renderer.domElement.onpointercancel=()=>pointer=null;
 renderer.domElement.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();azimuth=Math.max(.36,Math.min(1.12,azimuth+(e.key==='ArrowLeft' ? .06 : -.06)));}if(e.key==='Enter'){e.preventDefault();onPet?.();}};
 function draw(now){
  if(dead)return;if(!host.isConnected){dispose();return;}frame=requestAnimationFrame(draw);if(document.hidden||now-last<32)return;const dt=Math.min((now-last)/1000||0,.1);last=now;
  const active=action&&now-actionAt<actionMs,manual=manualTarget&&(active||locked||now<focusedUntil||state.asleep);
  if(mixer&&!manual&&!state.asleep)mixer.update(reduced?0:dt);
  if(manual){const jump=(now-jumpAt)/500;capri.position.copy(manualTarget);capri.scale.set(.72,.72*(reduced?1:Math.max(.015,Math.min(1,jump))),.72);}
  if(active&&!reduced&&['joy','dance','play','game-finish'].includes(action))capri.position.y+=Math.abs(Math.sin((now-actionAt)*.006))*.006;
  if(now-scrubAt<120)blue.intensity=24;else blue.intensity=14;
  capri.rotation.y=azimuth;
  if(active&&['burger','mule'].includes(action)){packageMesh.visible=true;const t=Math.min(1,(now-actionAt)/actionMs);capri.getWorldPosition(capriWorld);packageMesh.position.lerpVectors(new THREE.Vector3(-3.1,1.0,1),capriWorld.clone().add(new THREE.Vector3(0,1,0)),t);packageMesh.position.y+=Math.sin(t*Math.PI)*.55;packageMesh.rotation.y=now*.002;packageMesh.scale.setScalar(t>.85?Math.max(.01,(1-t)/.15):1);}else packageMesh.visible=false;
  if(action&&!active){action='';resolveAction?.();resolveAction=null;}
  desired.set(0,1,0);if(focus){capri.getWorldPosition(desired);desired.y=1;}
  target.lerp(desired,reduced?1:.09);camera.position.set(target.x+Math.sin(azimuth)*19,target.y+12,target.z+Math.cos(azimuth)*19);camera.lookAt(target);
  renderer.render(scene,camera);
  for(const s of spots){const p=s.point.clone().project(camera);s.button.style.left=(p.x*.5+.5)*stage.clientWidth+'px';s.button.style.top=(-p.y*.5+.5)*stage.clientHeight+'px';s.button.hidden=focus||p.z>1;}
  const second=Math.floor(Date.now()/1000);if(second!==clockSecond){clockSecond=second;const d=new Date(),clock=document.getElementById('capriLocalClock'),date=document.getElementById('capriLocalDate');if(clock)clock.textContent=d.toLocaleTimeString('es-CL',{timeZone:'America/Santiago',hour12:false});if(date)date.textContent=d.toLocaleDateString('es-CL',{timeZone:'America/Santiago'});}
 }
 frame=requestAnimationFrame(draw);return api;
}
