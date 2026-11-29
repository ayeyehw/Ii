import * as THREE from './vendor/three/three.module.min.js';
import {GLTFLoader} from './vendor/three/loaders/GLTFLoader.js';
let current;
export async function mountPet3D(host,onPet){
 current?.dispose();const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-2,2,3.7,-.2,.1,30);camera.position.set(.12,2.4,8);camera.lookAt(.12,1.15,0);
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.97;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.append(renderer.domElement);renderer.domElement.setAttribute('aria-label','Mimikyu en 3D. Arrastra para girar; toca para acariciar.');renderer.domElement.setAttribute('role','img');
 scene.add(new THREE.HemisphereLight(0xfff6ed,0x626b93,1.6));const key=new THREE.DirectionalLight(0xe4efff,2.3);key.position.set(-3,6,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-3;key.shadow.camera.right=3;key.shadow.camera.top=4;key.shadow.camera.bottom=-2;key.shadow.bias=-.002;scene.add(key);const fill=new THREE.DirectionalLight(0xd6e7f3,1.5);fill.position.set(4,3,-2);scene.add(fill);
 const material=(color,roughness=.8)=>new THREE.MeshStandardMaterial({color,roughness});
 const floorMat=material(0xd7ba90),wallMat=material(0xe9dfcd);
 const rounded=(w,h,d,mat,x,y,z,r=.08)=>{const shape=new THREE.Shape();shape.moveTo(-w/2+r,-h/2);shape.lineTo(w/2-r,-h/2);shape.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);shape.lineTo(w/2,h/2-r);shape.quadraticCurveTo(w/2,h/2,w/2-r,h/2);shape.lineTo(-w/2+r,h/2);shape.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);shape.lineTo(-w/2,-h/2+r);shape.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:2,steps:1,curveSegments:6});g.translate(0,0,-d/2);const obj=new THREE.Mesh(g,mat);obj.position.set(x,y,z);obj.castShadow=true;obj.receiveShadow=true;scene.add(obj);return obj;};
 const block=(w,h,d,mat,x,y,z)=>{const obj=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);obj.position.set(x,y,z);obj.receiveShadow=true;obj.castShadow=true;scene.add(obj);return obj;};
 const floor=block(16,.08,10,floorMat,0,-.06,-1.5);floor.castShadow=false;
 const back=block(16,6,.12,wallMat,0,2.98,-2.6);back.castShadow=false;
 const baseboard=material(0xb89976);block(16,.12,.05,baseboard,0,.09,-2.50);
 for(let i=-7;i<=7;i++){const line=block(.012,.005,10,material(0xbe9b74),i*.70,0,-1.5);line.castShadow=false;}
 for(let i=-4;i<=4;i++){const line=block(16,.005,.01,material(0xc8a782),0,.001,i*1.2-2);line.castShadow=false;}
 for(const [r,color,y] of [[1.42,0xc68f83,.012],[1.32,0xf6e7c9,.016],[1.12,0xe9d1b0,.020]]){const rug=new THREE.Mesh(new THREE.CircleGeometry(r,64),material(color));rug.rotation.x=-Math.PI/2;rug.scale.set(1.24,.76,1);rug.position.set(.05,y,.12);rug.receiveShadow=true;scene.add(rug);}
 const cream=material(0xfbf0d9),wood=material(0xb78e66),sky=material(0xbad6dc),leafMat=material(0x729d86);
 rounded(1.7,1.72,.11,wood,1.85,2.43,-2.46,.18);rounded(1.55,1.57,.12,cream,1.85,2.43,-2.37,.14);rounded(1.32,1.35,.04,sky,1.85,2.43,-2.29,.08);
 const sun=new THREE.Mesh(new THREE.SphereGeometry(.23,24,16),material(0xf5db9a));sun.scale.z=.1;sun.position.set(2.19,2.77,-2.24);scene.add(sun);block(.055,1.37,.05,cream,1.85,2.43,-2.23);block(1.36,.055,.05,cream,1.85,2.43,-2.23);rounded(1.9,.09,.35,cream,1.85,1.55,-2.22,.03);
 const curtainMat=material(0xc5b3c8);for(const x of [.88,2.82])for(let i=0;i<3;i++){const drape=new THREE.Mesh(new THREE.CylinderGeometry(.08,.10,1.75,12),curtainMat);drape.position.set(x+i*.065- .065,2.43,-2.17);scene.add(drape);}
 rounded(1.85,.10,.42,wood,-1.85,2.13,-2.28,.025);for(const [i,color] of [[0,0x96aaa0],[1,0xc89688],[2,0xc9b7d0],[3,0xe0c18a]]){const book=rounded(.15,.43+i%2*.09,.22,material(color),-2.42+i*.19,2.40,-2.19,.015);book.rotation.z=i===0?-.12:0;}
 const clock=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.08,32),cream);clock.rotation.x=Math.PI/2;clock.position.set(-1.17,2.45,-2.24);scene.add(clock);block(.015,.16,.025,wood,-1.17,2.47,-2.17);const hand=block(.12,.015,.025,wood,-1.12,2.44,-2.16);hand.rotation.z=-.3;
 const plant=new THREE.Group();plant.position.set(-1.68,0,-.5);const pot=new THREE.Mesh(new THREE.CylinderGeometry(.24,.17,.37,24),material(0xd19b7e));pot.position.y=.19;plant.add(pot);for(let i=0;i<7;i++){const leaf=new THREE.Mesh(new THREE.SphereGeometry(.20,18,12),i%2?leafMat:material(0xa3baa0));leaf.scale.set(.55,1.8,.35);leaf.position.set(Math.sin(i*2.4)*.17,.56+i%3*.07,Math.cos(i*2.4)*.13);leaf.rotation.z=Math.sin(i*2.4)*.7;plant.add(leaf);}scene.add(plant);
 const cushion=rounded(.9,.22,.66,material(0xa7b9aa),1.83,.16,-.50,.10);cushion.rotation.y=-.15;
 const kitchen=new THREE.Group(),bathroom=new THREE.Group();scene.add(kitchen,bathroom);
 const counter=rounded(1.2,.72,.66,material(0xc8c3aa),-2.55,.37,-1.27,.06);kitchen.attach(counter);const worktop=rounded(1.32,.10,.76,cream,-2.55,.79,-1.27,.03);kitchen.attach(worktop);const door=rounded(.95,.49,.025,material(0xe6dfc7),-2.55,.38,-.91,.03);kitchen.attach(door);const knob=new THREE.Mesh(new THREE.SphereGeometry(.045,12,8),wood);knob.position.set(-2.26,.47,-.88);kitchen.add(knob);
 const tub=rounded(1.3,.57,.72,cream,-2.25,.31,-.85,.18);bathroom.attach(tub);const water=rounded(1.05,.13,.65,material(0xb4dbe0),-2.25,.58,-.85,.13);bathroom.attach(water);bathroom.visible=false;

 // An original neon skyline, built locally from geometry rather than a game screenshot.
 scene.background=new THREE.Color(0x080f23);scene.fog=new THREE.FogExp2(0x080f23,.035);
 scene.children.forEach(o=>{if(o.isMesh&&o!==floor)o.visible=false;});
 scene.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)){o.material.color.multiplyScalar(.35);o.material.roughness=.48;}});
 floor.material.color.set(0x111c32);floor.material.metalness=.35;floor.material.roughness=.4;
 const glow=color=>new THREE.MeshBasicMaterial({color});
 const cyan=glow(0x44e7f3),pink=glow(0xfc397b),gold=glow(0xf3e555);
 const city=new THREE.Group();scene.add(city);
 for(let i=0;i<30;i++){const x=(i-15)*.58,h=1.4+((i*17)%31)/9,w=.38+(i%3)*.12,z=-4.8-(i%3)*.6;const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,.55),material(i%2?0x1c2944:0x24304c,.65));b.position.set(x,h/2,z);city.add(b);
 for(let j=0;j<Math.floor(h*5);j++)for(let k=0;k<2;k++){if((j+i+k)%4===0)continue;const light=new THREE.Mesh(new THREE.PlaneGeometry(.055,.07),i%3===0?pink:i%3===1?cyan:gold);light.position.set(x+(k-.5)*w*.50,.15+j*.18,z+.282);city.add(light);}
 if(i%4===0){const sign=new THREE.Mesh(new THREE.PlaneGeometry(.17,.6),i%2?pink:cyan);sign.position.set(x+w*.5,.8+h*.45,z+.31);city.add(sign);}}
 const rail=new THREE.Mesh(new THREE.BoxGeometry(15,.035,.035),cyan);rail.position.set(0,.08,-2.35);scene.add(rail);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1.20,.012,8,96),cyan);ring.rotation.x=-Math.PI/2;ring.scale.y=.72;ring.position.set(.05,.025,.05);scene.add(ring);
 const rim=new THREE.PointLight(0x38badd,18,8);rim.position.set(-2.1,2.5,1);scene.add(rim);const rim2=new THREE.PointLight(0xf13c83,13,8);rim2.position.set(2,2,-1);scene.add(rim2);
 const drops=[];for(let i=0;i<160;i++){const x=Math.sin(i*13.1)*7,y=(i%40)*.15,z=-3-(i%5)*.3;drops.push(x,y,z,x-.025,y-.13,z);}const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.Float32BufferAttribute(drops,3));const rain=new THREE.LineSegments(rainGeo,new THREE.LineBasicMaterial({color:0x77c7e5,transparent:true,opacity:.18}));scene.add(rain);

 let activeZone='cocina';
 const pet=new THREE.Group();pet.scale.setScalar(.92);scene.add(pet);const prop=new THREE.Group();scene.add(prop);const accessories=new THREE.Group();scene.add(accessories);const bubbles=[];
 for(let i=0;i<14;i++){const bubble=new THREE.Mesh(new THREE.SphereGeometry(.08+(i%3)*.035,12,8),new THREE.MeshPhysicalMaterial({color:0xd6f7ff,transparent:true,opacity:.5,roughness:.15,metalness:.05}));bubble.visible=false;scene.add(bubble);bubbles.push(bubble);}
 const loader=new GLTFLoader();let actor,toy,head,headBase,tail;let dead=false,frame=0,lastFrame=0,angle=-.10,action='',actionStart=0,asleep=false,hat='',room='lavender',pointer=null,dragged=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const resize=()=>{if(!host.isConnected)return;const w=host.clientWidth||400,h=host.clientHeight||330,aspect=w/h,half=Math.max(2.65,1.55/aspect);camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();renderer.setSize(w,h,false);};const observer=new ResizeObserver(resize);observer.observe(host);resize();
 function addHat(id){accessories.clear();hat=id;const m=material(id==='crown'?0xf5c75b:id==='bow'?0xe95673:0x758bef);let obj;
  if(id==='crown'){obj=new THREE.Mesh(new THREE.CylinderGeometry(.30,.28,.14,8,1,true),m);obj.position.y=2.56;accessories.add(obj);for(let i=0;i<5;i++){const tip=new THREE.Mesh(new THREE.ConeGeometry(.075,.18,4),m);tip.position.set(Math.cos(i*Math.PI*2/5)*.27,2.70,Math.sin(i*Math.PI*2/5)*.27);accessories.add(tip);}}
  if(id==='party'){obj=new THREE.Mesh(new THREE.ConeGeometry(.24,.6,24),m);obj.position.set(.03,2.85,.02);obj.rotation.z=-.12;accessories.add(obj);const ball=new THREE.Mesh(new THREE.SphereGeometry(.07,12,8),material(0xffd97b));ball.position.set(.07,3.16,.02);accessories.add(ball);}
  if(id==='bow'){for(const sign of [-1,1]){obj=new THREE.Mesh(new THREE.SphereGeometry(.18,16,10),m);obj.scale.set(1,.65,.35);obj.position.set(sign*.14,1.26,.26);obj.rotation.z=sign*.35;accessories.add(obj);}obj=new THREE.Mesh(new THREE.SphereGeometry(.085,16,10),m);obj.position.set(0,1.26,.30);accessories.add(obj);}
  if(id==='glasses'){for(const x of [-.26,.26]){const frame=new THREE.Mesh(new THREE.TorusGeometry(.132,.013,8,32),material(0x675064));frame.scale.y=.78;frame.position.set(x,2,.39);accessories.add(frame);const lens=new THREE.Mesh(new THREE.CircleGeometry(.126,32),new THREE.MeshStandardMaterial({color:0x7a8f9c,transparent:true,opacity:.32,roughness:.25}));lens.scale.y=.78;lens.position.set(x,2,.391);accessories.add(lens);}obj=new THREE.Mesh(new THREE.BoxGeometry(.25,.016,.02),material(0x675064));obj.position.set(0,2,.39);accessories.add(obj);}
 }
 function foodProp(kind){prop.clear();if(kind==='burger'){const layers=[[.12,.08,0xd89a43],[.20,.09,0x79482c],[.27,.025,0xffd45b],[.31,.035,0x91b453],[.40,.15,0xe9b45e]];for(const [y,height,color] of layers){const m=new THREE.Mesh(new THREE.CylinderGeometry(.22,.23,height,24),material(color));m.position.y=y;prop.add(m);}}else if(kind==='mule'){const cup=new THREE.Mesh(new THREE.CylinderGeometry(.18,.13,.32,24),material(0xb97848,.3));cup.position.y=.2;prop.add(cup);const straw=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.4,8),material(0xf0e3d0));straw.position.set(.06,.48,0);straw.rotation.z=-.15;prop.add(straw);const lime=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.025,16),material(0x9fc663));lime.position.set(-.1,.38,0);lime.rotation.z=.6;prop.add(lime);}}
 const api={setZone(z){activeZone=z;kitchen.visible=z==='cocina';bathroom.visible=z==='cuidados';},setState(s){asleep=s.asleep;if(s.hat!==hat)addHat(s.hat);if(s.room!==room){room=s.room;floorMat.color.set({lavender:0x111c32,mint:0x102d30,sunset:0x301b2d,midnight:0x0b1429}[room]||0x111c32);wallMat.color.set({lavender:0xe9dfcd,mint:0xd7e4d4,sunset:0xf0d4b9,midnight:0x697690}[room]||0xe9dfcd);}},act(type){action=type;actionStart=performance.now();if(['burger','mule'].includes(type))foodProp(type);},dispose(){dead=true;cancelAnimationFrame(frame);observer.disconnect();renderer.domElement.remove();scene.traverse(o=>{o.geometry?.dispose();if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();}});renderer.dispose();}};
 current=api;
 renderer.domElement.onpointerdown=e=>{pointer={x:e.clientX,y:e.clientY,angle};dragged=false;renderer.domElement.setPointerCapture(e.pointerId);};renderer.domElement.onpointermove=e=>{if(!pointer)return;const dx=e.clientX-pointer.x;if(Math.abs(dx)>6)dragged=true;angle=pointer.angle+dx*.012;};renderer.domElement.onpointerup=()=>{if(pointer&&!dragged)onPet?.();pointer=null;};renderer.domElement.onpointercancel=()=>{pointer=null;};
 try{
  const [model,chicken]=await Promise.all([loader.loadAsync('./models/mimikyu.glb?v=neon3'),loader.loadAsync('./models/rubber-chicken.glb?v=neon3')]);if(dead)return api;
  actor=model.scene;pet.add(actor);head=actor.getObjectByName('HeadPivot');headBase=head?.quaternion.clone();tail=actor.getObjectByName('TailPivot');toy=chicken.scene;toy.scale.setScalar(.42);toy.position.set(1.14,.02,.30);toy.rotation.z=-.18;scene.add(toy);
  scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});host.classList.add('is-3d-ready');host.querySelector('.pet3d-loading')?.remove();
 }catch(error){api.dispose();throw Error('No se pudo cargar el modelo 3D. Revisa tu conexión y vuelve a abrir la mascota.');}
 function draw(now){if(dead||!host.isConnected){api.dispose();return;}frame=requestAnimationFrame(draw);if(document.hidden||now-lastFrame<33)return;lastFrame=now;const t=now/1000,a=Math.max(0,(now-actionStart)/1000),active=a<2.1&&!reduced;
  pet.rotation.y=angle;pet.rotation.z=asleep?-.10:0;pet.position.y=!asleep&&!reduced?Math.sin(t*2)*.013:0;pet.scale.y=.92*(asleep?.90:1+(!reduced?Math.sin(t*2)*.006:0));
  if(head&&headBase){head.quaternion.copy(headBase);if(!reduced)head.rotation.z+=Math.sin(t*1.2)*.025;if(active&&['burger','mule','pet'].includes(action))head.rotation.z+=Math.sin(a*18)*.08;}
  if(active&&['play','game-finish'].includes(action)){pet.position.y=Math.abs(Math.sin(a*9))*.20;pet.rotation.z=Math.sin(a*9)*.08;}
  if(active&&action==='bath')pet.rotation.y+=Math.sin(a*20)*.08;
  accessories.position.copy(pet.position);accessories.rotation.copy(pet.rotation);accessories.scale.copy(pet.scale);
  if(toy){toy.position.set(1.14,.02,.30);toy.rotation.z=-.18;if(active&&['play','game-finish'].includes(action)){toy.position.x=Math.cos(a*5)*.85;toy.position.y=.3+Math.abs(Math.sin(a*5))*.75;toy.rotation.z=a*8;}}
  prop.visible=active&&['burger','mule'].includes(action);if(prop.visible){prop.position.set(.65-a*.15,.55+Math.sin(a*6)*.03,1);prop.rotation.z=Math.sin(a*8)*.05;prop.scale.setScalar(Math.max(.05,1-a*.35));}
  bubbles.forEach((b,i)=>{b.visible=active&&action==='bath';if(b.visible)b.position.set(Math.sin(i*4+a)*(.4+i%3*.15),.2+((a+i*.2)%2)*1.2,Math.cos(i*3)*.5+.3);});
  rain.visible=!reduced;rain.position.y=-(t*.6%1.8);rim.intensity=16+Math.sin(t*.8)*2;renderer.render(scene,camera);
 }
 frame=requestAnimationFrame(draw);return api;
}
export function disposePet3D(){current?.dispose();current=null;}
