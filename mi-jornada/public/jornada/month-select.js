import {periodOf,periodLabel} from './core.mjs';
// Selector de periodo de pago (corte el 20) en español (el <input type="month"> nativo se muestra en inglés en muchos navegadores).
const names=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
export function monthSelect(id,value,attrs=''){
 const cur=periodOf(new Date().toISOString().slice(0,10)),cy=Number(cur.slice(0,4)),cm=Number(cur.slice(5,7))-1,opts=[];
 for(let k=1;k>=-24;k--){const d=new Date(cy,cm+k,1),v=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');opts.push(v);}
 if(value&&!opts.includes(value))opts.push(value);opts.sort().reverse();
 return `<select id="${id}" class="month-select" ${attrs}>${opts.map(v=>{const [y,m]=v.split('-');return `<option value="${v}" ${v===value?'selected':''}>${names[Number(m)-1][0].toUpperCase()+names[Number(m)-1].slice(1)} ${y} · ${periodLabel(v)}</option>`;}).join('')}</select>`;
}
