import * as THREE from './vendor/three/three.module.min.js';
const previews=new Map();
export function createCyberProp(id){
 const g=new THREE.Group();g.name='Comprado / '+id;
 const m={dark:new THREE.MeshStandardMaterial({color:0x202b3a,roughness:.65,metalness:.45}),steel:new THREE.MeshStandardMaterial({color:0x647381,roughness:.4,metalness:.65}),pink:new THREE.MeshStandardMaterial({color:0xef407c,emissive:0xc31158,emissiveIntensity:.7,roughness:.4}),mint:new THREE.MeshStandardMaterial({color:0x93ddc4,emissive:0x1c7c70,emissiveIntensity:.5,roughness:.4}),blue:new THREE.MeshStandardMaterial({color:0x62c3e3,emissive:0x1e7799,emissiveIntensity:.5,roughness:.35}),cloth:new THREE.MeshStandardMaterial({color:0x916a88,roughness:.96}),wood:new THREE.MeshStandardMaterial({color:0x9c705a,roughness:.8}),glass:new THREE.MeshStandardMaterial({color:0x8bd6df,transparent:true,opacity:.3,roughness:.15,metalness:.15})};
 const put=(geo,mat,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m[mat]||mat);o.position.set(x,y,z);g.add(o);return o;};
 const box=(w,h,d,mat,x=0,y=0,z=0)=>put(new THREE.BoxGeometry(w,h,d),mat,x,y,z);
 const cylinder=(r,h,mat,x=0,y=0,z=0)=>put(new THREE.CylinderGeometry(r,r,h,16),mat,x,y,z);
 const ring=(r,t,mat,x=0,y=0,z=0)=>put(new THREE.TorusGeometry(r,t,8,32),mat,x,y,z);
 if(id==='node8'){box(.58,1.35,.55,'dark',0,.70);box(.65,.09,.65,'steel',0,.06);for(let i=0;i<6;i++){box(.44,.13,.02,'steel',0,.28+i*.16,.287);box(.05,.03,.022,i%2?'pink':'mint',.14,.28+i*.16,.302);}for(let i=0;i<7;i++)box(.018,.70,.02,'dark',-.15+i*.05,1.03,.30);}
 else if(id==='biogarden'){box(.46,.29,.46,'steel',0,.15);box(.40,.04,.4,'mint',0,.31);for(let i=0;i<6;i++){const a=i*Math.PI/3;const leaf=put(new THREE.SphereGeometry(1,10,6),i%2?'mint':'blue',Math.cos(a)*.11,.54,Math.sin(a)*.11);leaf.scale.set(.075,.28,.045);leaf.rotation.z=Math.cos(a)*.45;}ring(.19,.009,'pink',0,.35).rotation.x=Math.PI/2;}
 else if(id==='orbitlamp'){cylinder(.22,.07,'dark',0,.04);cylinder(.022,1.1,'steel',0,.6);ring(.27,.025,'mint',0,1.27);ring(.23,.006,'pink',0,1.27,.005);}
 else if(id==='vinylpouf'){cylinder(.31,.33,'cloth',0,.22);cylinder(.29,.06,'cloth',0,.41);cylinder(.25,.05,'dark',0,.045);for(let i=0;i<12;i++){const a=i*Math.PI/6;box(.014,.23,.014,'mint',Math.cos(a)*.312,.23,Math.sin(a)*.312);}}
 else if(id==='circuitdesk'){box(.83,.07,.62,'dark',0,.59);box(.76,.018,.55,'glass',0,.638);for(const x of [-.31,.31])for(const z of [-.21,.21])box(.04,.55,.04,'steel',x,.29,z);for(let i=0;i<4;i++)box(.50-i*.07,.008,.008,i%2?'pink':'mint',.04,.652,-.18+i*.11);}
 else if(id==='holotank'){box(.74,.10,.45,'dark',0,.10);box(.70,.08,.41,'steel',0,.75);box(.65,.56,.36,'glass',0,.43);for(const x of [-.31,.31])for(const z of [-.17,.17])box(.018,.58,.018,'blue',x,.43,z);for(let i=0;i<3;i++){const fish=put(new THREE.OctahedronGeometry(.07),i%2?'pink':'mint',-.15+i*.14,.30+i*.10,.02);fish.scale.x=1.5;put(new THREE.ConeGeometry(.045,.07,3),i%2?'pink':'mint',-.24+i*.14,.30+i*.10,.02).rotation.z=-Math.PI/2;}}
 else if(id==='turntable'){box(.67,.35,.48,'wood',0,.22);box(.62,.05,.44,'dark',0,.43);cylinder(.17,.02,'dark',-.1,.47);cylinder(.045,.022,'pink',-.1,.485);box(.015,.02,.25,'steel',.17,.50);for(let i=0;i<5;i++)box(.07,.014,.01,'steel',-.20+i*.10,.19,.25);box(.07,.07,.015,'mint',.22,.31,.25);}
 else if(id==='ledtotem'){box(.35,.08,.35,'steel',0,.05);box(.22,1.3,.22,'dark',0,.73);for(let i=0;i<9;i++){box(.225,.035,.225,i%3?'pink':'mint',0,.18+i*.13);}box(.29,.06,.29,'steel',0,1.40);}
 else if(['cyberheadset','neoncat'].includes(id)){const arch=ring(.39,.04,'dark',0,.12);arch.scale.y=1.25;for(const x of [-.37,.37]){box(.15,.34,.20,'dark',x,0);box(.02,.22,.15,'mint',x+Math.sign(x)*.085,0,.015);}if(id==='neoncat')for(const x of [-.25,.25]){const ear=put(new THREE.ConeGeometry(.15,.31,3),'pink',x,.62);ear.rotation.z=x>0?-.15:.15;}}
 else if(id==='prismvisor'||id==='glasses'){box(.74,.20,.06,'dark',0,.02);box(.66,.135,.066,'glass',0,.025,.01);box(.66,.012,.07,'mint',0,.10,.02);for(const x of [-.40,.40])box(.05,.13,.20,'steel',x,.02,-.08);}
 else if(id==='signalhorns'){for(const s of [-1,1]){const points=[new THREE.Vector3(s*.2,0,0),new THREE.Vector3(s*.35,.25,0),new THREE.Vector3(s*.38,.52,.01),new THREE.Vector3(s*.26,.72,.04)];put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),16,.035,6,false),'pink');cylinder(.07,.07,'dark',s*.2,0);}}
 else if(id==='orbithalo'||id==='crown'){const halo=ring(.40,.035,'mint',0,.45);halo.rotation.x=Math.PI/2;for(let i=0;i<3;i++)put(new THREE.OctahedronGeometry(.055),'pink',Math.cos(i*2.1)*.40,.45,Math.sin(i*2.1)*.40);}
 else if(id==='onifilter'){box(.54,.22,.08,'dark',0,-.15);for(const s of [-1,1]){box(.12,.17,.10,'steel',s*.24,-.12,.02);put(new THREE.ConeGeometry(.06,.20,4),'pink',s*.16,-.23,.08).rotation.z=s*.5;}for(let i=0;i<3;i++)box(.04,.025,.012,'mint',-.07+i*.07,-.12,.05);}
 else if(id==='party'){put(new THREE.ConeGeometry(.25,.6,12),'pink',0,.3);put(new THREE.SphereGeometry(.05,10,8),'mint',0,.63);}
 else if(id==='bow'){for(const s of [-1,1]){const o=put(new THREE.ConeGeometry(.15,.25,3),'pink',s*.13,.1);o.rotation.z=s*Math.PI/2;}put(new THREE.SphereGeometry(.07,10,8),'mint',0,.1);}
 return g;
}
export function disposeProp(g){const materials=new Set();g.traverse(o=>{o.geometry?.dispose();if(o.material)materials.add(o.material);});materials.forEach(m=>m.dispose());}
export async function catalogPreviews(items){
 if(items.every(i=>previews.has(i.id)))return previews;
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});renderer.setSize(180,150);renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,1.2,.01,50);camera.position.set(2,1.8,2.6);camera.lookAt(0,.55,0);scene.add(new THREE.HemisphereLight(0xe4f2ee,0x232a42,2));const light=new THREE.DirectionalLight(0xffe5d2,3);light.position.set(3,5,4);scene.add(light);
 try{for(const item of items){if(previews.has(item.id))continue;const prop=createCyberProp(item.id);scene.add(prop);if(item.kind==='hat')prop.position.y=.35;renderer.render(scene,camera);previews.set(item.id,renderer.domElement.toDataURL('image/png'));scene.remove(prop);disposeProp(prop);}}finally{renderer.dispose();}
 return previews;
}
