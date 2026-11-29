import {isoDate,asDate} from './validation.mjs';
export function validateMarks(records){
 if(!Array.isArray(records)||records.length>10000)throw Error('Lista de marcas inválida.');
 const ids=new Set();for(const m of records){if(!m||typeof m.id!=='string'||m.id.length>100||ids.has(m.id)||!/^\d{4}-\d{2}-\d{2}$/.test(m.date)||isoDate(asDate(m.date))!==m.date||!/^\d{2}:\d{2}:\d{2}$/.test(m.time)||Number(m.time.slice(0,2))>23||Number(m.time.slice(3,5))>59||Number(m.time.slice(6))>59||!['in','out'].includes(m.type))throw Error('Hay una marca inválida.');ids.add(m.id);}return records;
}