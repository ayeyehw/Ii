import test from 'node:test';import assert from 'node:assert/strict';
import {validateState} from '../lib/journal.mjs';
const rec={id:'auto-2026-12-04',date:'2026-12-04',minutes:40,note:'',status:'rejected',paidDate:'',auto:true,plan:{start:'11:00',end:'20:00',break:30},parts:[{kind:'salida',minutes:40,from:'20:00',to:'20:40',ok:true,at:'2026-12-05T09:00:00'}],less:[]};
const state=(overtime,settings={})=>({shifts:[],overtime,marks:[],googleClientId:'',settings});
test('el servidor guarda partes, No aprobado, sueldo y liquidaciones',()=>{
 const d=validateState(state([rec],{salary:[{from:'2026-12',base:553553,hours:null}],payslips:[{month:'2026-12',hundredths:148,amount:6827}],raro:1}));
 assert.deepEqual(d.overtime,[rec]);
 assert.deepEqual(d.settings.salary,[{from:'2026-12',base:553553,hours:null}]);assert.deepEqual(d.settings.payslips,[{month:'2026-12',hundredths:148,amount:6827}]);
 assert.equal(d.settings.raro,undefined);
});
test('el servidor rechaza partes y sueldos inválidos',()=>{
 assert.throws(()=>validateState(state([{...rec,parts:[{...rec.parts[0],kind:'x'}]}])));
 assert.throws(()=>validateState(state([{...rec,status:'raro'}])));
 assert.throws(()=>validateState(state([],{salary:[{from:'2026-12',base:-5,hours:null}]})));
});
