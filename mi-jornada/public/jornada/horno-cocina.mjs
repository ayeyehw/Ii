// El horno caracol del Huerto, los tres frascos de la fuente y lo que se ve al comer, volar o fundir. Las reglas están en plaza-cocina.mjs.
import {HORNO_PAN, BOCA, OLLA, PLATOS, INGREDIENTES, DE_POCION, mezcla, plato, juntarFrascos} from './plaza-cocina.mjs';

export const lugaresHorno = () => [0, -26, 26].map((dx) => ({kind: 'cocina', x: HORNO_PAN.x + dx, y: HORNO_PAN.y + 10, label: 'Hornear', icon: 'item_pl_pan', rect: dx ? [0, 0, 0, 0] : [HORNO_PAN.x - 46, HORNO_PAN.y - 68, 92, 72]}));
const NADA = ['«Eso no era comida. Toma.»', '«Lo probé. No.»', '«Tengo la concha caliente, no el estómago de fierro.»', '«Casi. Mentira, ni cerca.»'];
const HOLA = ['«Pon algo adentro. Yo no me voy a mover.»', '«Llevo aquí desde antes que el Huerto.»', '«Todo se puede hornear. No todo se debería.»'];

export function crearCocina(d) {
  const {S, $, T, color, send, toast, sonar, trozos, floatText, addFx, meP, ahora, dibujoDe, abrirHoja} = d;
  let olla = [], dice = '', espera = 0, frasco = null, vaho = 0;
  const el = (k, cls, txt) => { const e = document.createElement(k); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  const boton = (cls, fn, off, ...hijos) => { const b = el('button', 'px-btn ' + cls); b.type = 'button'; b.disabled = !!off; b.onclick = fn; b.append(...hijos); return b; };
  const hay = (k) => (S.bag || []).reduce((a, x) => a + (x.tpl === k && x.lugar === 'mochila' ? x.n || 1 : 0), 0), quedan = (k) => hay(k) - olla.filter((x) => x === k).length;
  const sabe = (k) => !!S.coc?.r?.includes(k), comida = () => (S.coc?.k && Date.now() < S.coc.h ? S.coc.k : null);
  const cuenta = (n) => el('span', 'eq', String(n)), sombra = (k) => { const c = dibujoDe(k); c.classList.add('co-sombra'); return c; };

  function tocar() { olla = []; dice = HOLA[Math.floor(Math.random() * HOLA.length)]; abrirHoja(); }
  function pintar() {
    if ($('cocina').hidden) return;
    olla = olla.filter((k, i) => olla.slice(0, i + 1).filter((x) => x === k).length <= hay(k)); // lo que ya no tienes sale de la olla
    $('coDice').textContent = dice; const q = mezcla(olla), listo = q && sabe(q.tpl), ol = $('coOlla'); ol.replaceChildren();
    for (let i = 0; i < OLLA; i++) { const k = olla[i], b = boton('slot' + (k ? '' : ' empty'), () => { sonar('click'); olla.splice(i, 1); pintar(); }, !k, ...(k ? [dibujoDe(k)] : [])); b.setAttribute('aria-label', k ? `Sacar ${T[k].name}` : 'Espacio vacío'); ol.append(b); }
    const sale = el('span', 'co-sale'); sale.append(listo ? dibujoDe(q.tpl) : el('b', '', '?')); ol.append(el('i', 'co-flecha'), sale);
    const h = $('coHornear'); h.disabled = !olla.length || ahora() < espera; h.onclick = () => { espera = ahora() + 1100; sonar('fuego', {vol: 0.7}); send({t: 'cocina', l: [...olla]}); pintar(); setTimeout(pintar, 1150); };
    const ing = INGREDIENTES.filter((k) => hay(k) > 0); $('coIng').replaceChildren(...ing.map((k) => { const b = boton('slot', () => { sonar('click'); olla.push(k); pintar(); }, olla.length >= OLLA || quedan(k) < 1, dibujoDe(k), cuenta(quedan(k))); b.title = T[k].name; b.setAttribute('aria-label', `${T[k].name}, quedan ${quedan(k)}`); return b; }));
    $('coVacio').hidden = ing.length > 0;
    const falta = PLATOS.filter((r) => !sabe(r.tpl)); $('coFalta').hidden = !falta.length; $('coFalta').replaceChildren(...falta.map((r) => sombra(r.tpl)));
    $('coLista').replaceChildren(...PLATOS.filter((r) => sabe(r.tpl)).map((r) => {
      const li = el('li', 'arma-fila'), v = el('div');
      const l = Object.entries(r.pide).flatMap(([k, n]) => Array(n).fill(k)), b = el('b', '', T[r.tpl].name), ti = el('span', 'co-tira'); b.style.color = color(T[r.tpl].q);
      for (const [k, n] of Object.entries(r.pide)) { const o = el('span', hay(k) < n ? 'falta' : ''); o.title = T[k].name; o.append(dibujoDe(k), `${Math.min(hay(k), 99)}/${n}`); ti.append(o); }
      v.append(b, el('small', '', r.hace), ti); li.append(dibujoDe(r.tpl), v, boton('primary', () => { sonar('click'); olla = l; pintar(); $('cocina').querySelector('.sheet-box').scrollTop = 0; }, Object.entries(r.pide).some(([k, n]) => hay(k) < n), 'Poner')); return li;
    }));
  }
  // lo que pasa en la boca del horno, para todos los que estén mirando
  function salio(m) {
    const yo = m.id === S.me, [x, y] = BOCA;
    trozos(x, y - 6, m.no ? ['#8a7f96', '#5a4a66', '#b8aec4'] : ['#ffe08a', '#ff9c4a', '#fff3c8'], m.no ? 7 : 16, m.no ? 0.5 : 0.9);
    if (m.no) { sonar('error', {vol: yo ? 0.6 : 0.2}); if (yo) { dice = NADA[Math.floor(Math.random() * NADA.length)]; pintar(); } return; }
    addFx('agarra', x, y, 720, {k: m.tpl, id: m.id}); sonar('recoger', {vol: yo ? 1 : 0.3}); if (!yo) return;
    olla = []; dice = m.nuevo ? `«${T[m.tpl].name}. Anótalo, que yo no tengo manos.»` : '«Otro. Bueno.»';
    if (m.nuevo) { sonar('logro'); toast(`Receta nueva: ${T[m.tpl].name}`, true); } pintar();
  }
  function come(m) {
    const p = S.players.get(m.id), yo = m.id === S.me; if (!p) return;
    p.hp = m.hp; addFx('sube', p.x, p.y, 900, {k: m.tpl}); trozos(p.x, p.y - 14, ['#ffdf9e', '#eaa65a', '#fff3d6'], 9, 0.6); sonar('curar', {vol: yo ? 0.8 : 0.25});
    if (yo) { const q = plato(m.tpl); floatText(T[m.tpl].name, p.x, p.y - 38, '#ffe08a', true); toast(`${m.de ? `${m.de} te convidó ${T[m.tpl].name.toLowerCase()}. ` : ''}${q.hace}.`, !!m.de); }
  }
  function viento(m) { for (let i = 0; i < 3; i++) setTimeout(() => trozos(m.x, m.y - 6 - i * 12, ['#dff4ff', '#9fd8e8', '#ffffff'], 9, 0.8 + i * 0.3), i * 90); addFx('polvo', m.x, m.y, 460); sonar('lanzar', {vol: m.id === S.me ? 1 : 0.35, rate: 0.7}); }
  const receta = (m) => { const q = plato(m.tpl); sonar('logro'); toast(`${T[m.tpl].name}: ${Object.entries(q.pide).map(([k, n]) => (n > 1 ? `${n} de ` : '') + T[k].name.toLowerCase()).join(', ')}.`, true); };
  const fundido = (m) => { const p = meP(); sonar('fuego', {vol: 0.7}); if (p) trozos(p.x, p.y - 12, ['#ff9c4a', '#ffe08a', '#c98a4a'], 12, 0.8); toast(m.n ? `${T[m.de].name} ahora es ${T[m.k].name.toLowerCase()} ×${m.n}.` : 'Se derritió y no quedó nada.'); };

  // ---- los frascos, en la hoja de la fuente ----
  function pintarFrascos() {
    const l = S.fra; $('fraBox').hidden = !l; if (!l || $('fuente').hidden) return; if (frasco !== null && !l[frasco]) frasco = null;
    $('fraFila').replaceChildren(...l.map((q, i) => { const k = 'frasco_' + q.c, b = boton('slot' + (frasco === i ? ' sel' : '') + (q.ll ? '' : ' vacio'), () => { sonar('click'); frasco = frasco === i ? null : i; pintarFrascos(); }, false, dibujoDe(k)); b.setAttribute('aria-label', `${T[k].name}, ${q.ll ? 'lleno' : 'vacío'}`); b.title = T[k].name; return b; }),
      boton('primary', () => { sonar('click'); send({t: 'frasco', a: 'llenar'}); }, l.every((q) => q.ll), 'Llenar'));
    const pos = frasco === null ? [] : Object.keys(DE_POCION).filter((k) => hay(k) && DE_POCION[k] !== l[frasco].c);
    $('fraPoc').replaceChildren(...pos.map((k) => boton('', () => { sonar('click'); send({t: 'frasco', a: 'verter', i: frasco, uid: S.bag.find((x) => x.tpl === k && x.lugar === 'mochila')?.uid}); frasco = null; }, false, dibujoDe(k), el('span', '', `Vaciar ${T[k].name.toLowerCase()}`))));
    $('fraTxt').textContent = frasco === null ? '' : pos.length ? `${T['frasco_' + l[frasco].c].name}. Se queda para siempre con el color que le eches.` : `${T['frasco_' + l[frasco].c].name}. ${T['frasco_' + l[frasco].c].txt}`;
  }
  const mojado = (m) => { sonar(m.a === 'color' ? 'brillo' : 'curar'); const p = meP(); if (p) trozos(p.x, p.y - 12, ['#a8dcf0', '#5a9ac8', '#ffffff'], 10, 0.7); if (m.a === 'color') toast(`Ahora tienes un ${T['frasco_' + m.c].name.toLowerCase()}.`); };
  // como si fueran objetos, para la barra de abajo y el cuaderno
  const barra = () => juntarFrascos(S.fra || []).map((q) => ({uid: 'fr:' + q.c, tpl: 'frasco_' + q.c, lugar: 'mochila', n: q.n, de: q.de}));

  let visto = '';
  function paso(t) { // el plato que llevas, arriba junto a la vida; y el caldo de bota, que se nota
    const k = comida(), min = k ? Math.max(1, Math.ceil((S.coc.h - Date.now()) / 60000)) : 0, v = k ? k + min : '', c = $('plato');
    if (v !== visto) { visto = v; c.hidden = !k; if (k) { const q = PLATOS.find((o) => o.ef === k); c.replaceChildren(dibujoDe(q.tpl), `${min} min`); c.title = q.hace; c.setAttribute('aria-label', `${T[q.tpl].name}: ${q.hace}. Quedan ${min} minutos`); } }
    const p = meP(); if (k === 'olor' && p && t - vaho > 900) { vaho = t; trozos(p.x, p.y - 12, ['#7f9a4a', '#a8b86a'], 2, 0.35); }
  }
  return {tocar, pintar, salio, come, viento, receta, fundido, pintarFrascos, mojado, barra, paso, comida, cerrar: () => { frasco = null; }};
}
