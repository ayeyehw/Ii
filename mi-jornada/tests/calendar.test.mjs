import test from 'node:test';import assert from 'node:assert/strict';
import {shiftsToIcs} from '../lib/calendar.mjs';
test('turno nocturno termina al día siguiente y se escapan caracteres',()=>{
 const ics=shiftsToIcs([{date:'2026-12-01',start:'22:00',end:'06:00',break:30,branch:'Centro, Stgo',code:'1',off:false,note:'a;b'},{date:'2026-12-02',start:'11:00',end:'20:00',break:30,branch:'',code:'',off:true,note:''}],'2026-11-29');
 assert.match(ics,/DTSTART;TZID=America\/Santiago:20261201T220000/);
 assert.match(ics,/DTEND;TZID=America\/Santiago:20261202T060000/);
 assert.match(ics,/LOCATION:Centro\\, Stgo/);
 assert.equal((ics.match(/BEGIN:VEVENT/g)||[]).length,1,'los días libres no aparecen');
 assert.ok(ics.split('\r\n').every(l=>new TextEncoder().encode(l).length<=75),'líneas plegadas a 75 octetos');
});
