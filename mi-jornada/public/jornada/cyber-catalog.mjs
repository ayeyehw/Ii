export const WORK_DAY_COINS=25;
export const CYBER_ITEMS=[
 {id:'node8',kind:'furniture',name:'Servidor NODO-8',price:75,w:.65,d:.65,description:'Una torre de datos con pulso esmeralda.'},
 {id:'biogarden',kind:'furniture',name:'Jardín de bioluz',price:50,w:.55,d:.55,description:'Una planta que crece bajo su propia aurora.'},
 {id:'orbitlamp',kind:'furniture',name:'Lámpara Órbita',price:50,w:.55,d:.55,description:'Un aro de luz suspendido sobre una base de acero.'},
 {id:'vinylpouf',kind:'furniture',name:'Puf de vinilo',price:50,w:.7,d:.7,description:'Descanso pequeño. Costuras grandes.'},
 {id:'circuitdesk',kind:'furniture',name:'Mesa de circuitos',price:75,w:.9,d:.7,description:'Vidrio oscuro sobre una trama luminosa.'},
 {id:'holotank',kind:'furniture',name:'Holoacuario',price:100,w:.8,d:.55,description:'Peces de luz para las noches largas.'},
 {id:'turntable',kind:'furniture',name:'Radio de medianoche',price:100,w:.75,d:.6,description:'Analógica por fuera. Conectada por dentro.'},
 {id:'ledtotem',kind:'furniture',name:'Tótem 08',price:75,w:.45,d:.45,description:'Una columna de señal con firma carmesí.'},
 {id:'cyberheadset',kind:'hat',name:'Auriculares Enlace',price:75,description:'Copas técnicas, arco fino y luz de estado.'},
 {id:'prismvisor',kind:'hat',name:'Visor Prisma',price:75,description:'Una pantalla óptica que deja ver su mirada.'},
 {id:'signalhorns',kind:'hat',name:'Cuernos de señal',price:100,description:'Dos antenas curvas de luz magenta.'},
 {id:'orbithalo',kind:'hat',name:'Halo de órbita',price:100,description:'Un anillo abierto, flotando sobre la proyección.'},
 {id:'neoncat',kind:'hat',name:'Antenas felinas',price:75,description:'Triángulos de neón sobre una diadema oscura.'},
 {id:'onifilter',kind:'hat',name:'Filtro Oni',price:125,description:'Media máscara geométrica de fabricación propia.'},
];
const FIXED=[[-3.55,-2.35,3.05,1.5],[-2.7,-.8,2,1.6],[1.65,-3.65,1.95,2.7],[-.12,-3.95,1.6,1.05],[-3.98,.1,1.15,1.65],[1.7,2,2.1,1.65],[2.55,.1,1.2,1.05],[-3.7,2.3,.95,1]];
const overlaps=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+.06&&Math.abs(a.z-b.z)<(a.d+b.d)/2+.06;
export function decorFootprint(item,p){return {x:p.x,z:p.z,w:p.rotation%2?item.d:item.w,d:p.rotation%2?item.w:item.d};}
export function validateDecorPosition(id,position,decor={}){
 const item=CYBER_ITEMS.find(i=>i.id===id&&i.kind==='furniture');if(!item)throw Error('Ese mueble no existe.');
 if(!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||![0,1,2,3].includes(position.rotation)||Math.abs(position.x*2-Math.round(position.x*2))>.001||Math.abs(position.z*2-Math.round(position.z*2))>.001)throw Error('Elige una baldosa y un giro válido.');
 const a=decorFootprint(item,position);if(Math.abs(a.x)+a.w/2>3.7||Math.abs(a.z)+a.d/2>3.7)throw Error('Ese mueble quedaría fuera del departamento.');
 for(const [x,z,w,d] of FIXED)if(overlaps(a,{x:x+w/2,z:z+d/2,w,d}))throw Error('Deja libre el espacio de los muebles del departamento.');
 for(const [other,p] of Object.entries(decor)){if(other===id)continue;const i=CYBER_ITEMS.find(i=>i.id===other&&i.kind==='furniture');if(i&&overlaps(a,decorFootprint(i,p)))throw Error('Hay otro mueble en ese espacio.');}
 return {x:position.x,z:position.z,rotation:position.rotation};
}
