// En la Plaza cada arma suena con lo suyo, igual que en el calabozo: el silbido al salir, el golpe al dar y la pared al fallar.
import test from 'node:test'; import assert from 'node:assert/strict';
import {FAM} from '../lib/plaza-armas.mjs'; import {TEMPLATES} from '../lib/plaza-catalog.mjs';
import {crearPelea} from '../public/jornada/plaza-pelea.js'; import {sonidoSale, sonidoPega, sonidoMuro} from '../public/jornada/armas-sonido.mjs';
const arma=(f)=>{const k=Object.keys(TEMPLATES).find((k)=>TEMPLATES[k].fam===f&&!/^(Estoque|Sable|Filo|Montante|Mandoble|Tizona|Hoja|Tridente|Lucero|Katana)/.test(TEMPLATES[k].name)); return {k,fam:f,q:TEMPLATES[k]?.q??1};};
const falso=()=>{const x=new Float32Array(400); x[20]=1; return {sampleRate:1000,getChannelData:()=>x};};
function mesa(fam){
  const salen=[], g=()=>({gain:{value:1,setValueAtTime(){},linearRampToValueAtTime(){}},connect:(d)=>d});
  const Audio={sfxOn:true,files:{},loadFile(k,u){this.files[k]=Object.assign(falso(),{k});},ctx:{state:'running',currentTime:5,destination:{},createGain:g,createBufferSource:()=>{const s={playbackRate:{value:1},connect:(d)=>d,start(c){salen.push(s.buffer.k.replace(/^arma:|\d+$/g,''));s.onended?.();}};return s;}}};
  const me={id:'yo',x:100,y:100,weapon:fam?arma(fam):null}, S={me:'yo',mode:'game',map:'bosque',weapon:me.weapon,players:new Map([['yo',me]]),sombras:new Map([['s1',{id:'s1',k:'z',x:115,y:100,hp:50}]]),cosas:new Map(),balas:new Map(),mira:0,rodarUntil:0,stats:{},combat:{energia:100},energia:{e:100,max:100,at:0},stopUntil:0};
  const nada=()=>{}; const D={S,G:null,trozos:nada,Audio,meP:()=>me,send:nada,SOMBRAS:{z:{hp:10}},COSAS:{},JEFE:{radio:10,map:'x'},MUNECOS:{},mecer:nada,walkable:()=>true,mapW:()=>1000,mapH:()=>1000,rodarEspera:()=>500,gastoBaston:5,flushMove:nada,shake:nada,numDano:nada,floatText:nada,cerca:()=>1,energiaAhora:()=>100,quieto:()=>false,rumbo:()=>0,mirando:()=>0,mirada:()=>0,sinEnergia:nada,ctx:()=>null,posBala:(b)=>[b.x,b.y,false],imgArma:()=>null,estiloFlecha:nada,dibujarBala:nada,precarga:()=>{PE.SONA.cargar();return true;}};
  const PE=crearPelea(new Proxy(D,{get:(o,k)=>k in o?o[k]:nada})); PE.SONA.cargar(); return {PE,S,me,salen,D};
}
const espera=(ms)=>new Promise((r)=>setTimeout(r,ms));
for (const f of Object.keys(FAM)) test('plaza: suena cada arma, ' + f, async () => {
  const {PE, S, me, salen} = mesa(f === 'puño' ? null : f), lejos = ['disparo', 'hechizo'].includes(FAM[f].tipo), bala = {por: 'yo', fam: f, x: 100, y: 100, a: 0, alcance: 200};
  PE.paso(0.016, performance.now());
  if (lejos) { // el disparo lo pone plaza.js cuando llega la bala; aquí se mira el tiro que da en la pared y el que da en el cuerpo
    PE.pum({hits: [], x: 130, y: 100}, bala); assert.deepEqual(salen, sonidoMuro(f) ? [sonidoMuro(f)] : []); salen.length = 0;
    PE.pum({hits: [{id: 's1', hp: 40}], x: 115, y: 100}, bala); assert.deepEqual(salen, [sonidoPega(f)]); return;
  }
  PE.atacar(0); for (let i = 0; i < 30 && !salen.length; i++) { await espera(12); PE.paso(0.012, performance.now()); }
  assert.deepEqual(salen, [sonidoSale(f)]); salen.length = 0; PE.hit({id: 'yo', fam: f, a: 0, hits: [{id: 's1', hp: 40}]}, me); assert.deepEqual(salen, [sonidoPega(f)]);
});
