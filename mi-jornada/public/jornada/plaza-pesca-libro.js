// El álbum de espíritus, las cañas y el puesto de La del velo, en las mismas ventanas de cristal que el resto del juego: a la
// izquierda las casillas y a la derecha la ficha de lo elegido, con su retrato bajo el agua. Los dibujos los presta plaza-fragua.js.
import {ESPIRITUS, ESPIRITU, RAREZAS, VARIANTES, CANAS, CANA, CESTA, PESCA_DIA, TAMANO, FAMILIAS, costoTasar, tamanoDe, pista, ahora, pica} from './plaza-pesca.mjs?v=8';
import {pinta} from './plaza-cristal.mjs';

const $ = (id) => document.getElementById(id);
const nodo = (tag, cls, ...hijos) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...hijos.filter((x) => x !== null && x !== undefined && x !== '')); return e; };
export const kgT = (n) => (n < 1 ? `${Math.max(1, Math.round(n * 1000))} g` : `${String(Math.round(n * 100) / 100).replace('.', ',')} kg`); // 0,05 kg no dice nada; 50 g sí
/** Lo que distingue a un espíritu: rareza, tamaño y variante. */
export const rasgos = (c) => [RAREZAS[ESPIRITU[c.k].r].n, c.tam && c.tam !== 'normal' ? TAMANO[c.tam].n : '', c.v ? VARIANTES[c.v].n : ''].filter(Boolean).join(' · ');
const CORTO = {estanque: 'Estanque', fragua: 'Fragua', lluvia: 'Lluvia', suenos: 'Sueños', luna: 'Luna'};
// Lo que dice La del velo. Nunca se le ve la cara; compra espíritus "para devolverlos a donde iban".
const DICE = {
  hola: ['Tráeme lo que el agua no quiere devolver.', 'Los espíritus pesan más de lo que marca la balanza. Yo pago la balanza.', 'No me mires la cara. A ellos tampoco les gusta.',
    'Llegas tarde. O temprano. Aquí cuesta saberlo.', 'Dejaste algo en el agua. No, no un pez.'],
  luna: ['Esta noche la luna sangra. Pago lo mismo. Cobro distinto.'],
  nada: ['Una cesta vacía también pesa. Vuelve cuando no.', 'No traes nada. Y aun así viniste. Eso me gusta.'],
  vendido: ['Hecho. Este va a donde iba.', 'Contado. No preguntes a dónde.', 'Gracias. Él también te las da, a su manera.'],
  raro: ['Ese… a ese lo estaba esperando alguien.', 'Hace años que no veía uno así. Hace años que no veía.'],
  mitico: ['No le digas a nadie que me lo vendiste.', 'Ahora te debo algo. O tú a mí. Ya veremos.'],
  tope: ['Por hoy no me quedan monedas. Lo demás, mañana.', 'La balanza ya se cansó. Vuelve mañana.'],
  mira: ['A ver… quédate quieto.', 'Shh. Lo estoy escuchando.'],
  mejor: ['La balanza te quiere hoy.', 'Ahora sí. Ahora pesa lo que debía.', 'Mira eso. Se estaba guardando.'],
  peor: ['A veces el agua cobra.', 'No me mires así. Yo solo lo miré.', 'Se encogió de vergüenza. Pasa.'],
  igual: ['Pesa lo mismo. Ya decidió quién es.'],
};
const BOYA = [[2, 0, 3, 11, '#0d0f1b'], [1, 2, 7, 8, '#0d0f1b'], [0, 3, 9, 6, '#0d0f1b'], [4, 1, 1, 2, '#f0dfae'], [3, 3, 3, 1, '#fff6d8'], [2, 4, 5, 1, '#fff6d8'], [1, 5, 7, 1, '#fff6d8'], [1, 6, 7, 1, '#ff8a76'], [2, 7, 5, 1, '#e8604a'], [3, 8, 3, 1, '#b83c3c']]; // 9×11
const TASA = 900; // cuánto lo mira antes de decir cuánto pesa

/** d: {datos, send, sonar, toast, plata, abrir, retrato(cv, c, t, o), cana(cv, k, t), ella(cv, t), icono(k, v, o), iconoCana(k)} */
export function crearLibro(d) {
  let hoja = 'album', fam = 'estanque', selE = null, verV = '', selCana = null, sel = null, confirma = false, vendo = [], tasado = null, dicho = '', dichoT = 0;
  const foto = nodo('canvas', 'pe-foto'), ella = nodo('canvas', 'losa'), linea = nodo('p', ''); ella.width = 26; ella.height = 24;
  const abierto = () => !$('pesca').hidden, datos = () => d.datos() || {album: {}, cesta: [], canas: ['bambu'], cana: 'bambu', mano: null, hoy: 0};
  const di = (k, espera = 0) => { const l = DICE[k]; dicho = l[Math.floor(Math.random() * l.length)]; dichoT = performance.now() + espera; };
  const toca = (fn) => () => { d.sonar('click', {vol: 0.4}); confirma = false; fn(); pintar(); };
  function boton(txt, fn, cls = '') { const b = nodo('button', ('px-btn ' + cls).trim(), ...[txt].flat()); b.type = 'button'; b.onclick = fn; return b; }
  function casilla(dibujo, {q = null, on = false, falta = false, n = '', muerde = false, mano = false, nombre = ''}, fn) {
    const b = nodo('button', 'ca' + (falta ? ' falta' : '') + (on ? ' sel' : ''), dibujo, n ? nodo('span', 'n', n) : null, mano ? nodo('span', 'mano') : null);
    if (q !== null && !falta) b.dataset.q = q; if (muerde) { const c = nodo('canvas', 'pica'); c.width = 9; c.height = 11; pinta(c.getContext('2d'), BOYA, 0, 0, 1); b.append(c); }
    b.type = 'button'; b.title = nombre; b.setAttribute('aria-label', nombre); b.onclick = toca(fn); return b;
  }
  function ficha(q, nombre, sub, cuerpo, pie = [], kg = null) {
    const est = nodo('span', 'est'); est.style.setProperty('--n', q || 0); $('peFicha').dataset.q = q || 0;
    $('peFicha').replaceChildren(foto, nodo('header', 'fi-cab', nodo('div', '', nodo('b', '', nombre), nodo('small', '', sub)), nodo('span', 'pe-kg', kg, q ? est : null)), nodo('div', 'fi-cuerpo rueda', ...cuerpo.filter(Boolean)), nodo('footer', 'fi-pie', ...pie));
  }
  const p = (txt, cls = '') => nodo('p', cls, txt);

  // ---- las tres hojas ----
  function album(D) {
    const c0 = ahora(Date.now()), lista = ESPIRITUS.filter((e) => e.fam === fam), e = lista.find((z) => z.k === selE) || lista.find((z) => D.album[z.k]) || lista[0], a = D.album[e.k];
    const nav = nodo('div', 'pest pe-fam', ...FAMILIAS.map((f) => { const b = nodo('button', 'pes' + (f.k === fam ? ' sel' : ''), CORTO[f.k]); b.type = 'button'; b.onclick = toca(() => { fam = f.k; selE = null; verV = ''; }); return b; }));
    const cas = lista.map((z) => { const hay = !!D.album[z.k], n = (D.cesta || []).filter((k) => k.k === z.k).length; return casilla(d.icono(z.k, ''), {q: z.r + 1, on: z === e, falta: !hay, n: n > 1 ? '×' + n : '', muerde: pica(z, c0), nombre: hay ? z.n : '¿?'}, () => { selE = z.k; verV = ''; }); });
    if (!a?.v?.includes(verV)) verV = '';
    foto.pinta = (t) => d.retrato(foto, {k: e.k, v: verV, tam: 'normal'}, t, {sil: !a});
    const tam = a && tamanoDe(e, a.max), vars = a ? nodo('div', 'pe-vars', ...Object.keys(VARIANTES).map((k) => { const si = a.v?.includes(k); return casilla(d.icono(e.k, k), {q: e.r + 1, on: verV === k, falta: !si, nombre: VARIANTES[k].n}, () => { if (si) verV = verV === k ? '' : k; }); })) : null;
    ficha(a ? e.r + 1 : 0, a ? e.n : '¿Quién será?', [a ? RAREZAS[e.r].n : 'No lo tienes', pica(e, c0) ? 'pica ahora' : ''].filter(Boolean).join(' · '),
      [a && p(`Atrapaste ${a.n}. Récord: ${kgT(a.max)}${tam !== 'normal' ? `, ${TAMANO[tam].n.toLowerCase()}` : ''}.`), vars, p(pista(e), 'baja'), a && p(`“${e.txt}”`, 'cita')]);
    return [nav, nodo('div', 'rueda', nodo('div', 'mo-grid', ...cas))];
  }
  function canas(D) { // las diez cañas de Bruni, y qué hace mejor cada una
    const c = CANA[selCana] || CANA[D.cana] || CANAS[0], usa = D.cana === c.k, tiene = D.canas.includes(c.k), act = CANA[D.cana] || CANAS[0], M = (k) => Math.max(...CANAS.map((z) => z[k] || 0));
    foto.pinta = (t) => d.cana(foto, c.k, t);
    const med = (n, k) => { const v = (c[k] || 0) / M(k), w = (act[k] || 0) / M(k), i = nodo('i', v >= w ? '' : 'menos'), u = nodo('u', ''); i.style.width = v * 100 + '%'; u.style.left = w * 100 + '%'; return nodo('li', '', nodo('span', '', n), nodo('span', 'enc-barra', i, usa ? null : u)); };
    const extra = [c.fam ? `Atrae a los de ${CORTO[c.fam].toLowerCase()}.` : '', c.var ? 'Salen el doble de variantes.' : '', c.lento ? 'El que muerde va más lento.' : ''].filter(Boolean);
    ficha(0, c.n, usa ? 'La estás usando' : tiene ? 'La tienes' : 'De Bruni', [nodo('ul', 'pe-med', med('Red', 'ancho'), med('Suerte', 'suerte')), ...extra.map((x) => p(x, 'bien')), p(`“${c.txt}”`, 'cita')],
      usa ? [] : [boton(tiene ? 'Usar' : ['Comprar', d.plata(c.precio)], () => { d.sonar('click', {vol: 0.4}); d.send({t: 'pesca', a: 'cana', k: c.k}); }, 'primary')]);
    return [nodo('div', 'rueda', nodo('div', 'mo-grid pe-canas', ...CANAS.map((z) => { const mia = D.canas.includes(z.k); return casilla(d.iconoCana(z.k), {q: mia ? 1 : null, on: z === c, falta: !mia, n: mia ? '' : String(z.precio), mano: D.cana === z.k, nombre: z.n}, () => { selCana = z.k; }); })))];
  }
  function tienda(D) {
    const cesta = [...(D.cesta || [])].sort((a, b) => b.id - a.id), c = cesta.find((z) => z.id === sel) || cesta[0], queda = Math.max(0, PESCA_DIA - (D.hoy || 0)), total = Math.min(queda, cesta.reduce((k, z) => k + z.valor, 0));
    const izq = [nodo('div', 'dice', ella, linea), nodo('div', 'rueda', nodo('div', 'mo-grid', ...Array.from({length: CESTA}, (_, i) => { const z = cesta[i]; if (!z) return nodo('span', 'ca vacia'); return casilla(d.icono(z.k, z.v, z.tam), {q: ESPIRITU[z.k].r + 1, on: z === c, mano: D.mano === z.id, nombre: ESPIRITU[z.k].n}, () => { sel = z.id; }); })))];
    const todo = boton(confirma ? '¿Seguro?' : ['Vender todo', d.plata(total)], () => { d.sonar('click', {vol: 0.4}); if (!confirma) { confirma = true; pintar(); return; } confirma = false; vendo = cesta; d.send({t: 'pesca', a: 'vender', todo: true}); }, confirma ? 'danger' : ''); todo.disabled = !total;
    izq.push(nodo('div', 'pe-pie', nodo('span', 'muted', queda ? 'Le quedan' : 'Hoy ya no compra', queda ? d.plata(queda) : null), cesta.length > 1 ? todo : null));
    if (!c) { foto.pinta = (t) => d.retrato(foto, null, t); ficha(0, 'Nada que vender', 'Pesca en el muelle del estanque', []); return izq; }
    const e = ESPIRITU[c.k], z = tasado?.id === c.id ? tasado : null, mirando = z && performance.now() - z.t0 < TASA;
    foto.pinta = (t) => { const k = z && performance.now() - z.t0; if (z && k < TASA) d.retrato(foto, {...c, ...(Math.floor(k / 80) % 2 ? z.antes : z.despues), k: c.k}, t, {sil: Math.floor(k / 110) % 2 === 0}); else d.retrato(foto, c, t); };
    const dif = z && !mirando ? z.despues.valor - z.antes.valor : 0, cambio = z && !mirando ? p([z.record ? 'Tu récord' : dif > 0 ? 'Salió mejor' : dif < 0 ? 'Salió peor' : 'Quedó igual', `antes ${kgT(z.antes.kg)}`].join(', ') + '.', dif > 0 || z.record ? 'bien' : dif < 0 ? 'mal' : 'baja') : null;
    const tasar = boton(['Tasar', d.plata(costoTasar(e))], () => { if (mirando) return; d.sonar('click', {vol: 0.4}); d.send({t: 'pesca', a: 'tasar', id: c.id}); }); tasar.disabled = !!mirando;
    const vender = boton(['Vender', d.plata(c.valor)], () => { d.sonar('click', {vol: 0.4}); vendo = [c]; d.send({t: 'pesca', a: 'vender', ids: [c.id]}); }, 'primary'); vender.disabled = !queda;
    ficha(e.r + 1, e.n, rasgos(c), [cambio, p(`“${e.txt}”`, 'cita')], [tasar, vender], mirando ? '…' : kgT(c.kg));
    return izq;
  }
  function pintar() {
    if (!abierto()) return; const D = datos(), T = hoja === 'tienda', rueda = $('peIzq').querySelector('.rueda')?.scrollTop || 0;
    $('peTit').textContent = T ? 'La del velo' : 'Pesca'; $('peCuenta').textContent = T ? `${(D.cesta || []).length}/${CESTA}` : '';
    $('peTabs').replaceChildren(...(T ? [] : [['album', 'Álbum', `${Object.keys(D.album).length}/${ESPIRITUS.length}`], ['canas', 'Cañas', `${D.canas.length}/${CANAS.length}`]].map(([k, n, x]) => { const b = nodo('button', 'pes' + (k === hoja ? ' sel' : ''), n, ' ', nodo('small', 'muted', x)); b.type = 'button'; b.onclick = toca(() => { hoja = k; }); return b; })));
    $('peIzq').replaceChildren(...(T ? tienda : hoja === 'canas' ? canas : album)(D)); const r = $('peIzq').querySelector('.rueda'); if (r) r.scrollTop = rueda;
  }
  function anima(t) { // el retrato bajo el agua y, en el puesto, ella y lo que va diciendo
    if (!abierto()) return; requestAnimationFrame(anima); foto.pinta?.(t);
    if (hoja === 'tienda') { d.ella(ella, t); const s = dicho.slice(0, Math.max(0, Math.floor((performance.now() - dichoT) / 28))); if (linea.textContent !== s) linea.textContent = s; }
  }
  return {
    abierto, pintar,
    abrir(k = 'album') {
      const ya = abierto(); hoja = k; sel = null; confirma = false; tasado = null; if (k === 'tienda') di(ahora(Date.now()).luna ? 'luna' : 'hola');
      d.abrir('pesca'); pintar(); if (!ya) requestAnimationFrame(anima);
    },
    llego(m) { // lo que contesta el servidor
      if (m.a === 'vendido') {
        const caro = m.vendidos ? Math.max(0, ...vendo.map((c) => ESPIRITU[c.k]?.r || 0)) : 0; sel = null; vendo = []; tasado = null;
        di(!m.vendidos ? (m.tope ? 'tope' : 'nada') : caro >= 4 ? 'mitico' : caro >= 2 ? 'raro' : m.tope ? 'tope' : 'vendido');
        if (m.monedas) { d.sonar('moneda', {vol: 0.7}); d.toast(`+${m.monedas} monedas`, true); }
      } else if (m.a === 'tasado') {
        const dif = m.despues.valor - m.antes.valor; tasado = {...m, t0: performance.now()}; sel = m.id; d.sonar('brillo', {vol: 0.5}); di('mira');
        setTimeout(() => { if (tasado?.t0 === undefined) return; di(dif > 0 ? 'mejor' : dif < 0 ? 'peor' : 'igual'); d.sonar(dif > 0 ? (ESPIRITU[m.k]?.r >= 2 ? 'epico' : 'raro') : dif < 0 ? 'error' : 'comun', {vol: 0.5}); pintar(); }, TASA);
      }
      pintar();
    },
  };
}
